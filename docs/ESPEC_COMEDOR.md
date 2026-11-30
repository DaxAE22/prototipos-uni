# Especificación — Prototipo Comedor UNI

Versión 2 · 21-11-2026 · Requiere haber leído `CONTRATO_COMUN.md`.
Alcance base: `docs/fuentes/prototipo_comedor_uni_2_dias.md` (plan revisado por Erick). Contexto: `docs/fuentes/Requerimientos_Software_Comedor_UNI.md`.
Cambios de la versión 2: se aplicó la revisión `docs/revision/REVISION_PECES.md` (interfaz pública, formatos de código, reloj, estados, semilla con números, prioridades).

## 1. Historia que debe poder contarse en 7 minutos

1. Un estudiante ve el menú y las raciones disponibles antes de ir al comedor.
2. Reserva su almuerzo (modalidad y turno) y recibe un QR; su carnet queda habilitado.
3. En la puerta, el operador **pasa el carnet** (o el código de la reserva) y la entrega queda registrada una sola vez. Un segundo intento se rechaza.
4. El administrador ve en su panel reservas, entregas, disponibilidad e inasistencias, cuadradas con lo anterior.
5. Una reserva vence y su ración se libera (P0); se ofrece a otra persona de la lista de espera (P1).
6. Cierre: «Simular dos personas a la vez». Va **al final** del guion (agota el servicio) o seguido de «Reiniciar demo».

## 2. Rutas y roles

Selector de rol: **Estudiante | Operador | Administrador**.

| Ruta | Pantalla | Prioridad |
|---|---|---|
| `/comedor/estudiante/` | Inicio y menú · reservar · mi reserva | P0 |
| `/comedor/operador/` | Terminal de puerta: validar y atención convencional | P0 |
| `/comedor/admin/` | Centro de control (panel) | P0 |
| `/comedor/admin/cupos/` | Gestión de servicios, turnos y capacidad | P1 |
| `/comedor/admin/espera/` | Lista de espera, vencimientos y raciones liberadas | P1 |
| `/comedor/admin/analitica/` | Analítica ilustrativa | P2 (solo si sobra tiempo) |

## 3. Modelo del dominio (`src/comedor/dominio/`)

**Principio rector: un solo conteo de raciones.** Los contadores **no se guardan**: se calculan siempre a partir de los registros (reservas, entregas, ajustes). Así ninguna pantalla puede mostrar cifras que no cuadren.

Las reglas son **funciones puras** de `dominio/` con la forma `(estado, argumentos) → { estado, resultado }`. `aplicacion/` solo las aplica al almacén.

### 3.1 Entidades

Las horas son **minutos desde las 00:00** (`number`); `formatearHora(min)` da `HH:mm`.

- `Servicio`: `id` (`hoy-desayuno`, `hoy-almuerzo`, `hoy-cena`, `manana-desayuno`, …), `fecha` (`HOY | MANANA`), `tipo` (`DESAYUNO | ALMUERZO | CENA`), `estado` guardado (`PLANIFICADO | ABIERTO | CERRADO`), `planificadas`, `turnos[]`, `menu`, `abreReservas` y `cierraReservas` (texto informativo; no cambian nada por sí solas), `horaServicio`.
- `Turno`: `id` (`hoy-almuerzo-t1`…), `inicio`, `fin`, `capacidad`.
- `Menu`: componentes (entrada, segundo, refresco, postre) y ficha nutricional de muestra (kcal, proteínas, carbohidratos, grasas).
- `Beneficiario`: `codigo` (**código único del estudiante; es lo que lleva el código de barras del carnet**), `nombre` ficticio.
- `Reserva`: `codigo`, `beneficiario` (código), `servicioId`, `modalidad` (`COMEDOR | LLEVAR`), `turnoId`, `estado` (`CONFIRMADA | ENTREGADA | CANCELADA | VENCIDA`), `creadaEn`, `cerradaEn?`, `reasignadaDe?` (código de la reserva vencida que liberó la ración; solo P1).
- `Entrega`: `id`, `servicioId`, `beneficiario?` (ausente = «sin identificar»), `canal` (`DIGITAL | CONVENCIONAL`), `modalidad`, `hora`, `reservaCodigo?`.
- `Intencion`: `beneficiario`, `servicioId`. **No retiene ración.**
- `EntradaEspera`: `beneficiario`, `servicioId`, `orden`, `estado` (`EN_ESPERA | OFERTA_ENVIADA | ACEPTADA`).
- `Ajuste`: `servicioId`, `cantidad` (±), `motivo`, `actor`, `hora`.
- `Evento` (bitácora): `hora`, `actor` (el rol activo, o `Sistema` en la semilla), `tipo`, `detalle`, `servicioId?`, `reservaCodigo?`.

`EstadoComedor`: `version`, `reloj`, `sesion` (código de la estudiante en sesión), `servicioEnCursoId`, `servicios`, `beneficiarios`, `reservas`, `entregas`, `intenciones`, `espera`, `ajustes`, `eventos`, `siguienteReserva`, `siguienteFicticio`, `avisoLiberadas?` (P1).

### 3.2 Formatos de código (sin azar)

- **Código de reserva:** `R-` + 6 dígitos correlativos (`R-000441`), tomados de `siguienteReserva`. Es lo que codifica el **QR**.
- **Carnet (código del estudiante):** 8 dígitos + 1 letra mayúscula (`20260001B`). Es lo que codifica el **código de barras** (Code 128). La letra es `'ABCDEFGHJK'[correlativo % 10]`.
- Los beneficiarios que crean las simulaciones usan `2027` + 4 dígitos de `siguienteFicticio` + `F` (`20270001F`).
- Lectura de un texto en la puerta: se recorta y se pasa a mayúsculas. `^R-\d{6}$` → código de reserva; `^\d{8}[A-Z]$` → carnet; cualquier otra cosa → `CODIGO_NO_VALIDO`.

### 3.3 Contadores derivados por servicio

- `capacidad` = `planificadas + Σajustes`
- `retenidas` = reservas CONFIRMADA
- `entregadas` = entregas registradas (digitales + convencionales)
- `noShow` = reservas VENCIDA · `canceladas` = reservas CANCELADA
- `disponibles` = `capacidad − retenidas − entregadas`
- `ocupacion(turno)` = reservas CONFIRMADA + ENTREGADA de ese turno. La atención convencional **no** ocupa turno.
- `estadoMostrado`: `COMPLETO` si el estado guardado es ABIERTO y `disponibles = 0`; en otro caso, el estado guardado. **COMPLETO nunca se guarda.**
- `nivelDisponibilidad`: `AGOTADO` (0), `POCAS` (1 a `UMBRAL_POCAS = 20`), `HAY`.

### 3.4 Invariantes (se comprueban en pruebas, no en ejecución)

a. Cada reserva ENTREGADA tiene exactamente una `Entrega` con su `reservaCodigo`, y cada entrega DIGITAL apunta a una reserva ENTREGADA.
b. Por servicio y beneficiario, como máximo una ración (una reserva CONFIRMADA o una entrega; nunca ambas ni dos).
c. Los códigos de reserva son únicos.
d. `ocupacion(turno) ≤ capacidad` del turno.
e. `disponibles ≥ 0`.

### 3.5 Reloj y servicio en curso

- El reloj de demostración vive en el estado y entra al dominio como dato. Nunca la hora real del equipo.
- **El reloj no corre solo.** Cada operación con éxito lo adelanta 1 minuto (las simulaciones en bloque, 1 minuto en total). Las operaciones rechazadas no lo mueven.
- **Ningún estado cambia por la hora**: abrir, cerrar y vencer ocurren solo con sus botones.
- `servicioEnCursoId` es el servicio que atiende la puerta (semilla: `hoy-almuerzo`); se cambia con un selector en la terminal de puerta.

### 3.6 Estados del servicio

- Transiciones: PLANIFICADO → ABIERTO, ABIERTO → CERRADO, CERRADO → ABIERTO. El resto: `TRANSICION_NO_PERMITIDA`.
- `reservar`, `unirseAEspera` y las simulaciones de demanda: solo en ABIERTO.
- `validarEntrega`, `atencionConvencional`, `cancelarReserva` y `simularVencimiento`: en ABIERTO y CERRADO; en PLANIFICADO, `SERVICIO_NO_ABIERTO`.
- Cerrar no vence reservas.

## 4. Casos de uso y sus reglas

Los rechazos se comprueban **en el orden escrito**; gana el primero que aplica.

| Caso de uso | Pri. | Efecto correcto | Rechazos, en orden |
|---|---|---|---|
| `registrarIntencion(servicioId, beneficiario)` | P0 | Marca intención (si ya existe, la quita). Contadores intactos | `NO_EXISTE` |
| `reservar(servicioId, beneficiario, modalidad, turnoId)` | P0 | Reserva CONFIRMADA con código nuevo. disponibles −1, retenidas +1. Si estaba en lista de espera, sale de ella | `NO_EXISTE` (servicio, beneficiario o turno) · `SERVICIO_NO_ABIERTO` · `YA_TIENE_RACION` (reserva CONFIRMADA o entrega en ese servicio) · `SIN_CUPO` (disponibles = 0) · `TURNO_LLENO` |
| `cancelarReserva(codigo)` | P0 | CANCELADA. retenidas −1, disponibles +1. Tras cancelar puede volver a reservar | `NO_EXISTE` · `YA_ENTREGADA` · `RESERVA_NO_VIGENTE` (ya cancelada o vencida) |
| `validarEntrega(texto, servicioId)` | P0 | Reserva → ENTREGADA y una `Entrega` DIGITAL. retenidas −1, entregadas +1. Precedencia en §4.1 | ver §4.1 |
| `atencionConvencional(servicioId, modalidad, carnet?)` | P0 | `Entrega` CONVENCIONAL sin reserva. disponibles −1, entregadas +1. Sin carnet: «sin identificar» | `SERVICIO_NO_ABIERTO` · `CODIGO_NO_VALIDO` (carnet con formato incorrecto o desconocido) · `YA_ENTREGADA` (ese carnet ya recibió ración) · `YA_TIENE_RACION` (tiene reserva CONFIRMADA: «Tiene reserva: pasa su carnet») · `SIN_CUPO` |
| `simularVencimiento(servicioId, codigo?)` | P0 | Reserva → VENCIDA. retenidas −1, disponibles +1. Sin `codigo`: vence la reserva CONFIRMADA de menor código del servicio que no sea de la sesión | `SERVICIO_NO_ABIERTO` · `NO_EXISTE` · `RESERVA_NO_VIGENTE` (no está CONFIRMADA) |
| `unirseAEspera(servicioId, beneficiario)` | P0 | Entrada EN_ESPERA al final. No promete ración | `NO_EXISTE` · `SERVICIO_NO_ABIERTO` · `YA_TIENE_RACION` · `YA_EN_ESPERA` |
| `abrirReservas(servicioId)` / `cerrarReservas(servicioId)` | P0 | Cambia el estado guardado | `NO_EXISTE` · `TRANSICION_NO_PERMITIDA` |
| `cambiarServicioEnCurso(servicioId)` | P0 | Cambia `servicioEnCursoId`. No mueve el reloj | `NO_EXISTE` |
| `simularAltaDemanda(servicioId)` | P0 | Crea reservas de beneficiarios ficticios (modalidad COMEDOR, primer turno con sitio) hasta que `disponibles = 5`. Si ya hay 5 o menos, no hace nada y devuelve `ok` con `creadas: 0`. Un solo evento resumen | `SERVICIO_NO_ABIERTO` |
| `simularDosALaVez(servicioId)` | P0 | Crea ficticias hasta `disponibles = 1`; luego procesa, en orden fijo, dos `reservar` de dos ficticios nuevos. Devuelve la confirmada y la rechazada (`SIN_CUPO`). disponibles termina en 0. Un solo evento resumen | `SERVICIO_NO_ABIERTO` · `SIN_CUPO` (ya no queda ninguna) |
| `reiniciarDemo()` | P0 | Vuelve a la semilla exacta | — |
| `aceptarOfertaDeEspera(servicioId)` | P1 | Un solo paso «Ofrecer y aceptar (simulado)»: toma la primera entrada EN_ESPERA, ejecuta `reservar` (COMEDOR, primer turno con sitio), marca la entrada ACEPTADA y pone en `reasignadaDe` la reserva VENCIDA más reciente del servicio aún no enlazada, si existe | `ESPERA_VACIA` · los de `reservar` |
| `ajustarCapacidad(servicioId, cantidad, motivo)` | P1 | Registra un `Ajuste` | `MOTIVO_VACIO` · `BAJO_LO_COMPROMETIDO` (dejaría disponibles < 0) |
| `editarTurno(turnoId, inicio, fin, capacidad)` | P1 | Actualiza el turno | `NO_EXISTE` · `HORAS_INCOHERENTES` (fin ≤ inicio) · `BAJO_LO_COMPROMETIDO` (capacidad < ocupación) |
| `avisarRacionesLiberadas(servicioId)` | P1 | Publica el aviso **simulado** «Hay raciones liberadas» (`avisoLiberadas`); el estudiante lo ve como banda y puede cerrarla | `SIN_CUPO` (no hay disponibles) |

### 4.1 Precedencia de `validarEntrega(texto, servicioId)`

0. Servicio PLANIFICADO → `SERVICIO_NO_ABIERTO`. Texto con formato desconocido → `CODIGO_NO_VALIDO`.
1. **Por código de reserva:** inexistente → `CODIGO_NO_VALIDO` · ENTREGADA → `YA_ENTREGADA` · CANCELADA, VENCIDA o de otro servicio → `RESERVA_NO_VIGENTE` · CONFIRMADA → entrega.
2. **Por carnet:** desconocido → `CODIGO_NO_VALIDO` · ya recibió ración en el servicio (por reserva o convencional) → `YA_ENTREGADA` · tiene reserva CONFIRMADA en el servicio → entrega · en otro caso → `SIN_RESERVA`.

Todo rechazo de `validarEntrega` deja un evento `VALIDACION_RECHAZADA` (sirve para mostrar el intento duplicado en la bitácora) sin tocar contadores ni reloj.

### 4.2 Reglas transversales

- **Un beneficiario = como máximo una ración por servicio**, sea por reserva o por atención convencional. Es la regla que evita duplicados.
- **Un código se usa una sola vez.**
- Comer en comedor y para llevar **descuentan del mismo total**.
- Toda operación con éxito deja un evento con actor y hora de demostración.
- `simularDosALaVez` muestra siempre la nota: «Simulación de la regla. La garantía con miles de solicitudes reales la da el servidor de la fase contratada».

## 5. Interfaz pública de `aplicacion/` (congelada; `ui/` solo usa esto)

Única entrada: `src/comedor/aplicacion/index.ts`. Clave de persistencia: `uni-comedor-v2`.

```ts
export type Motivo =
  | 'NO_EXISTE' | 'SERVICIO_NO_ABIERTO' | 'SIN_CUPO' | 'TURNO_LLENO' | 'YA_TIENE_RACION'
  | 'CODIGO_NO_VALIDO' | 'YA_ENTREGADA' | 'SIN_RESERVA' | 'RESERVA_NO_VIGENTE'
  | 'MOTIVO_VACIO' | 'BAJO_LO_COMPROMETIDO' | 'HORAS_INCOHERENTES'
  | 'TRANSICION_NO_PERMITIDA' | 'ESPERA_VACIA' | 'YA_EN_ESPERA';

export type Resultado<T = object> =
  | ({ ok: true } & T)
  | { ok: false; motivo: Motivo; mensaje: string };

export function useComedor<T>(selector: (e: EstadoComedor) => T): T;   // almacén (Zustand)

export const acciones: {
  registrarIntencion(servicioId: string, beneficiario: string): Resultado;
  reservar(servicioId: string, beneficiario: string, modalidad: Modalidad, turnoId: string): Resultado<{ reserva: Reserva }>;
  cancelarReserva(codigo: string): Resultado;
  validarEntrega(texto: string, servicioId: string): Resultado<{ reserva: Reserva; beneficiario: Beneficiario; turno: Turno }>;
  atencionConvencional(servicioId: string, modalidad: Modalidad, carnet?: string): Resultado<{ entrega: Entrega }>;
  simularVencimiento(servicioId: string, codigo?: string): Resultado<{ reserva: Reserva }>;
  unirseAEspera(servicioId: string, beneficiario: string): Resultado<{ posicion: number }>;
  abrirReservas(servicioId: string): Resultado;
  cerrarReservas(servicioId: string): Resultado;
  cambiarServicioEnCurso(servicioId: string): Resultado;
  simularAltaDemanda(servicioId: string): Resultado<{ creadas: number }>;
  simularDosALaVez(servicioId: string): Resultado<{ confirmada: Reserva; rechazada: { beneficiario: Beneficiario; motivo: 'SIN_CUPO' } }>;
  reiniciarDemo(): void;
  // P1
  aceptarOfertaDeEspera(servicioId: string): Resultado<{ reserva: Reserva }>;
  ajustarCapacidad(servicioId: string, cantidad: number, motivo: string): Resultado;
  editarTurno(turnoId: string, inicio: number, fin: number, capacidad: number): Resultado;
  avisarRacionesLiberadas(servicioId: string): Resultado;
  cerrarAvisoLiberadas(): void;
};

export const selectores: {
  contadores(e: EstadoComedor, servicioId: string): Contadores;
  // Contadores = { planificadas, capacidad, retenidas, entregadas, entregadasDigital,
  //   entregadasConvencional, paraLlevar, disponibles, noShow, canceladas }
  estadoMostrado(e: EstadoComedor, servicioId: string): 'PLANIFICADO' | 'ABIERTO' | 'COMPLETO' | 'CERRADO';
  nivelDisponibilidad(e: EstadoComedor, servicioId: string): 'HAY' | 'POCAS' | 'AGOTADO';
  ocupacionTurnos(e: EstadoComedor, servicioId: string): { turno: Turno; ocupacion: number; libres: number; lleno: boolean }[];
  reservaDe(e: EstadoComedor, servicioId: string, beneficiario: string): Reserva | undefined; // la más reciente
  tieneRacion(e: EstadoComedor, servicioId: string, beneficiario: string): boolean;
  tieneIntencion(e: EstadoComedor, servicioId: string, beneficiario: string): boolean;
  posicionEnEspera(e: EstadoComedor, servicioId: string, beneficiario: string): number | null;
  listaEspera(e: EstadoComedor, servicioId: string): (EntradaEspera & { nombre: string })[];
  ultimasEntregas(e: EstadoComedor, servicioId: string, n: number): (Entrega & { nombre: string })[];
  serieHoraria(e: EstadoComedor, servicioId: string): { intervalo: string; reservas: number; entregas: number }[]; // tramos de 30 min
  bitacora(e: EstadoComedor, n: number): Evento[]; // más recientes primero
  reservasConfirmadas(e: EstadoComedor, servicioId: string): (Reserva & { nombre: string })[];
  lineaDeTiempo(e: EstadoComedor, reservaCodigo: string): Evento[]; // P1
};

export { CODIGO_RESERVA_DEMO, CARNET_DEMO, UMBRAL_POCAS, formatearHora, MENSAJES };
export type { EstadoComedor, Servicio, Turno, Menu, Beneficiario, Reserva, Entrega, Evento, EntradaEspera, Modalidad, Contadores };
```

`MENSAJES: Record<Motivo, string>` da el texto por defecto para el usuario (español del Perú, sin jerga): p. ej. `SIN_CUPO` → «Ya no quedan raciones para este servicio», `YA_ENTREGADA` → «Ración ya entregada», `SIN_RESERVA` → «Sin reserva: ofrecer atención convencional», `RESERVA_NO_VIGENTE` → «Esta reserva fue cancelada o venció», `CODIGO_NO_VALIDO` → «Código no válido».

Las acciones se pueden llamar fuera de React. El almacén se crea con `crearAlmacen('uni-comedor-v2', …)` de `@/compartido/estado` y se exporta también como `almacen` (lo necesita `ui/AccionesBarra.tsx` para `useAlmacenSincronizado`).

El rol activo es la ruta, no un dato guardado. Por eso `aplicacion/` exporta además `fijarActor(etiqueta: string): void`, que guarda el actor en una variable del módulo (fuera del estado persistido; por defecto `'Sistema'`). `ui/AccionesBarra.tsx` lo llama con el rol de la ruta actual. Cada evento toma de ahí su `actor`.

## 6. Datos de demostración (`src/comedor/datos/`)

Semilla determinista (misma salida siempre), construida por una función `crearSemilla()`; nombres ficticios combinando listas de nombres y apellidos por índice.

- Estudiante en sesión: **Andrea Torres — `20260001B`**, sin reserva ni intención.
- Reloj inicial: **12:25**. Servicio en curso: `hoy-almuerzo`.
- **Almuerzo de hoy** (ABIERTO), 500 planificadas = **60 disponibles + 320 retenidas + 120 entregadas**. Reservas abren 07:00 (informativo). Cuatro turnos de 30 min con capacidad **125**:

| Turno | ENTREGADA | CONFIRMADA | Ocupación | Sitios libres |
|---|---|---|---|---|
| 12:00 | 90 | 35 | 125 (lleno) | 0 |
| 12:30 | 0 | 110 | 110 | 15 |
| 13:00 | 0 | 100 | 100 | 25 |
| 13:30 | 0 | 75 | 75 | 50 |

  Además, **30 entregas convencionales** (20 con carnet, 10 sin identificar). Total: 320 confirmadas, 120 entregadas (90 digitales + 30 convencionales), 90 sitios libres en turnos (cubren las 60 disponibles). Una de cada cinco reservas es `LLEVAR` (las de índice 4, 9, 14…). Horas: las reservas se crearon entre 07:00 y 11:30; las entregas, entre 12:00 y 12:25.
- **Desayuno de hoy** (CERRADO), 300 planificadas: 250 entregas digitales + 32 convencionales, 12 reservas VENCIDA (no recogidas), 18 disponibles (300 − 282; las vencidas liberan su ración). Un turno único 06:00–08:00 con capacidad 300.
- **Cena de hoy** (PLANIFICADO), 400 planificadas, sin reservas; abre 14:30 (informativo). Turnos 17:30, 18:00 y 18:30 con capacidad 140.
- **Mañana**: los tres servicios PLANIFICADOS, con menú publicado y sin reservas.
- Lista de espera del almuerzo: 3 personas ficticias EN_ESPERA.
- Constantes exportadas: `CODIGO_RESERVA_DEMO` (reserva CONFIRMADA del turno 12:30) y `CARNET_DEMO` (carnet de **otro** beneficiario con reserva CONFIRMADA en el turno 12:30). Ninguno es Andrea.
- Bitácora inicial: los 12 últimos hechos de la semilla (para que el panel no arranque vacío).
- Menús: usar como muestra los del Anexo A de los requerimientos, con el rótulo **«Información nutricional de muestra»**.
- Horarios de referencia: desayuno 6:00, almuerzo 12:00, cena 17:30 (ilustrativos).
- `siguienteReserva` arranca después del último código de la semilla; `siguienteFicticio`, en 1.
- Medir el tamaño de la semilla persistida y anotarlo en la respuesta de la tarea (debe quedar muy por debajo de 1 MB).

## 7. Pantallas

### 7.1 Estudiante — Inicio y menú (P0, celular)
Encabezado con fecha y servicio (sin saludos ni exclamaciones) · pestañas Desayuno / Almuerzo / Cena · selector Hoy / Mañana · tarjeta del menú con componentes, ilustración genérica del plato (icono, sin fotos reales) y ficha nutricional de muestra · indicador de raciones: disponibles, «Quedan pocas» o «Agotado» · estado del servicio · botón principal **«Reservar ración»** · acción secundaria «Tengo intención de asistir», claramente distinta de la reserva y con el texto «No separa ración» · (P1) banda de aviso cuando hay raciones liberadas (simulado).

### 7.2 Estudiante — Reservar (P0)
Pasos cortos: modalidad (comer en el comedor / para llevar) → turno (chips con ocupación; los llenos deshabilitados) → resumen → **«Confirmar reserva»**. Éxito: número de reserva, **QR grande** (código de reserva) y **carnet con código de barras** (código del estudiante) con el texto «Tu carnet queda habilitado: pásalo en la puerta», fecha y hora. Sin raciones: estado claro y opción de lista de espera, sin prometer ración. Segunda reserva en el mismo servicio: aviso comprensible.

### 7.3 Estudiante — Mi reserva (P0)
Estado actual (confirmada / entregada / cancelada / vencida), QR y carnet, botón «Cancelar reserva» con confirmación. Estado vacío cuando no hay reserva.

### 7.4 Operador — Terminal de puerta (P0, tableta)
Selector del servicio en curso · campo único siempre enfocado con el texto **«Pasa el carnet o escribe el código»**; acepta un lector de código de barras de tipo teclado (escribe y pulsa Enter) y escritura manual · botones «Usar código de reserva demo» y «Usar carnet demo» · resultado a pantalla grande, con color **y** texto: **VÁLIDA** (nombre ficticio, turno, modalidad, punto de retiro si es para llevar), **YA UTILIZADA**, **CÓDIGO NO VÁLIDO**, **SIN RESERVA**, **RESERVA NO VIGENTE**, **SIN CUPO** · botón **«Atención convencional»** (modalidad; carnet opcional) · contador del servicio en curso · lista de las últimas entregas.

### 7.5 Administrador — Centro de control (P0, escritorio)
Selector de servicio y fecha · tarjetas: planificadas, retenidas, entregadas, disponibles, canceladas y no recogidas · barra de avance de consumo · un gráfico principal de reservas y entregas por tramo de 30 minutos · comparativa digital / convencional / para llevar · estado de la operación · actividad reciente (bitácora) · botones de demostración: «Abrir reservas», «Cerrar reservas», «Simular alta demanda», **«Simular vencimiento»** (vence una reserva y libera su ración), **«Simular dos personas a la vez»** (con su nota) y «Reiniciar demo».

### 7.6 Administrador — Servicios, turnos y capacidad (P1)
Tabla de los tres servicios · editor de turnos (inicio, fin, capacidad) con ocupación por turno · ajuste de capacidad con motivo obligatorio · vista de comedor y para llevar compartiendo el mismo total · registro de cambios (actor, acción, hora, motivo) · los ajustes contradictorios se muestran deshabilitados con su explicación.

### 7.7 Administrador — Espera, vencimientos y raciones liberadas (P1)
Lista de reservas confirmadas con «Simular vencimiento» por fila · «Ofrecer y aceptar (simulado)» para la lista de espera · «Avisar raciones liberadas» · línea de tiempo de la ración: reservada → vencida → liberada → reasignada → entregada · diferencia visible entre retenida, disponible y entregada.

### 7.8 Administrador — Analítica (P2)
Consumo por día y servicio · preparadas / entregadas / sobrantes · habituales frente a ocasionales (criterio ilustrativo) · tarjeta «Pronóstico del próximo día» con el rótulo **«Simulación; no es un modelo de IA entrenado»** · nota de funciones de fases futuras.

## 8. Pruebas exigidas de la lógica (Vitest)

P0 (obligatorias antes de entregar la interfaz a las pantallas):

1. La semilla cumple los invariantes a–e, da 500 = 60 + 320 + 120 en el almuerzo, y los sitios libres de los turnos son ≥ disponibles.
2. Reservar: disponibles −1, retenidas +1; el reloj avanza 1 minuto.
3. Cancelar: retenidas −1, disponibles +1; después puede volver a reservar.
4. Validar por código de reserva: retenidas −1, entregadas +1; segundo intento → `YA_ENTREGADA`, contadores y reloj intactos, evento `VALIDACION_RECHAZADA`.
5. Validar por carnet con reserva CONFIRMADA: mismo efecto que la 4; segundo pase del mismo carnet → `YA_ENTREGADA`.
6. Validar carnet sin reserva → `SIN_RESERVA`; texto con formato desconocido y código inexistente → `CODIGO_NO_VALIDO`; reserva cancelada o vencida → `RESERVA_NO_VIGENTE`.
7. Atención convencional: disponibles −1, entregadas +1; con 0 disponibles → `SIN_CUPO`; para llevar descuenta del mismo total.
8. Una ración por persona: quien tiene reserva CONFIRMADA no reserva otra (`YA_TIENE_RACION`); quien ya recibió ración no reserva (`YA_TIENE_RACION`) ni recibe convencional (`YA_ENTREGADA`); quien tiene reserva CONFIRMADA no recibe convencional (`YA_TIENE_RACION`).
9. Vencimiento: retenidas −1, disponibles +1, evento registrado; libera **una** sola ración.
10. Con 2 raciones disponibles, la tercera reserva se rechaza con `SIN_CUPO`; `estadoMostrado` pasa a COMPLETO y vuelve a ABIERTO al cancelar una.
11. `simularDosALaVez`: exactamente una confirmada y una rechazada; disponibles termina en 0; con 0 disponibles → `SIN_CUPO`.
12. `simularAltaDemanda`: deja `disponibles = 5`; segunda pulsación no cambia nada.
13. Turno lleno → `TURNO_LLENO` aunque el servicio tenga raciones.
14. Intención no cambia ningún contador.
15. Estados: PLANIFICADO → reservar da `SERVICIO_NO_ABIERTO`; abrir y cerrar siguen la tabla; transición inválida → `TRANSICION_NO_PERMITIDA`; en CERRADO se puede validar pero no reservar.
16. Los servicios de hoy y de mañana tienen conteos independientes.
17. `reiniciarDemo` deja el estado idéntico a la semilla.
18. Secuencia fija de unas 20 operaciones válidas e inválidas: tras cada una se cumplen los invariantes a–e.

P1 (con sus casos de uso):

19. Ajuste de capacidad sin motivo → `MOTIVO_VACIO`; reducción por debajo de lo comprometido → `BAJO_LO_COMPROMETIDO`.
20. `aceptarOfertaDeEspera`: crea la reserva, marca ACEPTADA y enlaza `reasignadaDe` con la reserva vencida más reciente; lista vacía → `ESPERA_VACIA`.
21. `editarTurno`: horas incoherentes y capacidad menor que la ocupación → rechazados.

## 9. Criterios de aceptación (comprobados en navegador)

- [ ] En menos de 30 segundos se entiende qué problema resuelve.
- [ ] Se reserva una ración desde la vista de estudiante y aparecen confirmación, QR y carnet.
- [ ] El operador marca la reserva como entregada pasando el carnet o el código.
- [ ] El panel refleja la acción sin cifras incongruentes.
- [ ] El mismo código o carnet no sirve dos veces.
- [ ] La atención convencional descuenta del mismo total.
- [ ] Existen los estados «sin cupos» y «reserva cancelada».
- [ ] «Simular vencimiento» libera una ración y el panel lo refleja.
- [ ] «Simular dos personas a la vez» muestra una confirmada y una rechazada, con su nota.
- [ ] «Reiniciar demo» deja todo como al inicio.
- [ ] Funciona bien en celular y en laptop.
- [ ] El rótulo «DEMO — datos simulados, sin reservas reales» está en todas las vistas.
- [ ] Ningún texto afirma integraciones, seguridad ni predicción reales.

## 10. Fuera de alcance

Acceso institucional real, servidor, base de datos, sincronización entre equipos, inventario de insumos, avisos reales al teléfono, geolocalización, predicción con IA, pagos e integraciones con sistemas de la UNI. Tampoco: estudiantes «no habilitados» (todos los de la demo lo están).
