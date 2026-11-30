# Especificación — Prototipo La Burra UNI

Versión 2 · 21-11-2026 · Requiere haber leído `CONTRATO_COMUN.md`.
Alcance base: `docs/fuentes/prototipo_la_burra_uni_2_dias.md` (plan revisado por Erick). Contexto: `docs/fuentes/Requerimientos_App_La_Burra_UNI.md`. Rutas reales: `docs/investigacion/RUTAS_BURRA.md` y `rutas_burra.json`.
Cambios de la versión 2: se aplicó la revisión `docs/revision/REVISION_PECES.md` (interfaz pública, constantes del simulador, reloj con un solo dueño, reglas de ETA, señal, retraso, incidencias, semilla con tabla, conductor mínimo en P0).

## 1. Historia que debe poder contarse en 4 minutos

1. El estudiante elige su ruta (San Juan de Lurigancho) y ve el bus avanzar sobre calles reales de Lima, los paraderos y cuánto falta para su paradero; el tiempo baja a la vista.
2. Cambia al perfil de conductor (Unidad 03, viaje en curso) y pulsa **«Reportar falla»**.
3. De vuelta en el estudiante, la Unidad 03 aparece «Averiada», hay un aviso urgente dentro de la demo y la tarjeta ya muestra el siguiente bus.
4. En el centro de control, Transporte revisa la incidencia, asigna un bus de reemplazo ficticio y publica un aviso.
5. Los indicadores y el historial se actualizan.

## 2. Rutas y roles

Selector de rol: **Estudiante | Conductor | Transporte** (un solo nombre para el rol de coordinación: «Transporte»).

| Ruta | Pantalla | Prioridad |
|---|---|---|
| `/burra/estudiante/` | Pestañas Mapa (con la tarjeta «Mi próximo bus») · Horarios · Avisos | P0 |
| `/burra/admin/` | Centro de control: flota, indicadores, incidencias, avisos | P0 |
| `/burra/conductor/` | **Conductor mínimo**: Unidad 03 preseleccionada, «Viaje en curso», botón «Reportar falla» | P0 |
| `/burra/conductor/` (resto) | Elegir unidad, iniciar y finalizar viaje, SOS deshabilitado | P1 |
| pestaña Horarios (contenido completo) | Fichas mañana / noche, favoritos | P1 (en P0 muestra la lista de paraderos y el rótulo de muestra) |
| sentido de retorno, avisos leídos y su contador | — | P1 |
| ocupación del bus en fichas y tabla | Con espacio / casi lleno / lleno | P2 |
| `/burra/admin/indicadores/` | Gráficos ilustrativos | P2 (solo si sobra tiempo) |

## 3. Modelo del dominio (`src/burra/dominio/`)

Las reglas son **funciones puras**; `aplicacion/` solo las aplica al almacén. El tiempo se mide en **segundos de demostración desde las 00:00** (`number`).

### 3.1 Entidades

- `Ruta` (dato estático, **no** va en el estado): `id` (`carabayllo`, `ves`, `sjl`, `puente-piedra`), `nombre`, `color`, `trazado` (`[lat, lon][]`), `acumulado` (metros acumulados por punto, haversine; se calcula al cargar), `longitud` (L), `paraderos[]` (`id`, `nombre`, `posicion`, `distanciaEnRuta`), `horarios` (`manana[]`, `noche[]`), `recorridoConfirmado` (boolean).
- `Bus`: `id` (`u01`…`u08`, `m09`), `numeroUnidad` («03»), `tipo` (`BUS | MINIBUS`), `rutaId`, `sentido` (`HACIA_UNI | RETORNO`, fijo en la semilla), `estado` guardado (`EN_RUTA | DETENIDO | AVERIADO | FUERA_DE_SERVICIO`), `avance` (metros, `0 ≤ avance < L`, medido desde el origen de su sentido), `transmite` (boolean), `ultimaSenal`, `retrasoRestante` (segundos, 0 por defecto), `viajeIniciado`, `conductor` ficticio, `ocupacion` (`CON_ESPACIO | CASI_LLENO | LLENO`; dato fijo de semilla, solo P2).
- `Incidencia`: `id`, `rutaId`, `busId?` (desvío y cancelación son de la ruta), `tipo` (`AVERIA | RETRASO | DESVIO | CANCELACION`), `estado` (`ABIERTA | EN_REVISION | RESUELTA`), `prioridad` (`NORMAL | URGENTE`), `descripcion`, `busReemplazoId?`, `creadaEn`, `resueltaEn?`.
- `Aviso`: `id`, `titulo`, `texto`, `rutaId` (o `'TODAS'`), `prioridad` (`INFORMATIVA | ADVERTENCIA | URGENTE`), `hora`, `incidenciaId?`, `leido` (P1).
- `Evento` (historial de la sesión): `hora`, `actor` (rol activo), `accion`, `detalle`.

`EstadoBurra`: `version`, `reloj`, `reproduciendo`, `factorReloj`, `buses`, `incidencias`, `avisos`, `eventos`, `preferencias` (`rutaId`, `paraderoId`, `favorito`, `sentido`, `turno`), `viajesBase`, `viajesIniciados`, `siguienteId`.

### 3.2 Constantes (`src/burra/dominio/constantes.ts`)

| Constante | Valor | Significado |
|---|---|---|
| `VELOCIDAD_BUS_MPS` | 8 | Velocidad del bus en metros por segundo de demostración (≈29 km/h) |
| `FACTOR_NORMAL` | 15 | Segundos de demostración por segundo real, en «Normal» |
| `FACTOR_RAPIDO` | 60 | Ídem, en «Rápido» |
| `TIC_REAL_MS` | 1000 | Cada cuánto avanza el reloj |
| `PERIODO_SENAL_S` | 10 | Cada cuánto «transmite» un bus |
| `UMBRAL_SIN_SENAL_S` | 120 | Más de 120 s sin transmitir = sin señal (120 exactos todavía no) |
| `RELOJ_INICIAL_S` | 24 000 | 06:40:00 |

Con estos valores, en «Normal» el ETA baja un minuto cada 4 s reales y el bus recorre 120 m por segundo real. Si en la prueba en navegador el movimiento no se aprecia, se ajusta **solo** aquí.

### 3.3 Simulador: `avanzar(estado, s) → estado` (puro y determinista)

- Suma `s` al reloj.
- Por cada bus **EN_RUTA**, con `transmite = true` y cuya ruta no esté cancelada:
  - Si `retrasoRestante ≥ s`: descuenta `s` y no se mueve. Si es menor: lo descuenta entero y avanza con el tiempo que sobra.
  - `avance` aumenta `VELOCIDAD_BUS_MPS × tiempo`; al llegar a L **vuelve a 0 con el mismo sentido** (`avance mod L`): la demostración no se agota. Solo `finalizarViaje` termina un viaje.
- **Señal:** todo bus con `transmite = true` (esté en ruta, detenido, averiado o en una ruta cancelada) actualiza `ultimaSenal` al último múltiplo de `PERIODO_SENAL_S` que sea ≤ reloj. Solo deja de actualizarse si `transmite = false`. Así un bus detenido no pasa a «Sin señal» por estar quieto.
- Los buses DETENIDO, AVERIADO, FUERA_DE_SERVICIO, los que no transmiten y los de una ruta cancelada **no se mueven**.
- `simularRetraso` acota los minutos a un mínimo de 1 (0, negativos o no numéricos cuentan como 1 minuto); `retrasoRestante` nunca es negativo.
- Propiedad exigida: `avanzar(e, a + b)` es igual a `avanzar(avanzar(e, a), b)`.

### 3.4 Posición, ETA y próximo bus

- Posición en el mapa: `posicionEnTrazado(ruta, m)` interpola sobre el trazado. En HACIA_UNI, `m = avance`; en RETORNO, `m = L − avance`.
- Distancia de un paradero en el sentido de marcha: `d = distanciaEnRuta` (HACIA_UNI) o `d = L − distanciaEnRuta` (RETORNO). El paradero está **pendiente** para un bus si `d ≥ avance`.
- `etaSegundos(bus, paradero) = (d − avance) / VELOCIDAD_BUS_MPS + retrasoRestante`. Solo dan ETA los buses EN_RUTA que transmiten.
- `proximoBus(estado, rutaId, paraderoId, sentido)`:
  - `{ tipo: 'SIN_SERVICIO' }` si la ruta está cancelada o no tiene ningún bus EN_RUTA que transmita en ese sentido.
  - `{ tipo: 'YA_PASO' }` si los hay pero ninguno tiene el paradero pendiente.
  - En otro caso, el de menor ETA: `{ tipo: 'EN_CAMINO' | 'RETRASADO', segundos, busId }` (`RETRASADO` si su `retrasoRestante > 0`).
- En pantalla: `ceil(segundos / 60)` minutos («Llega en 7 min»); por debajo de 60 s, «Llegando».
- El ETA y la posición salen del mismo estado: nunca se contradicen.

### 3.5 Señal, retraso y estado mostrado

- `sinSenal(bus, reloj)` = `reloj − ultimaSenal > UMBRAL_SIN_SENAL_S`, salvo buses FUERA_DE_SERVICIO. **«Sin señal» no se guarda: se deriva.**
- `estadoMostrado(bus, estado)`, por prioridad: `AVERIADO` → `SIN_SENAL` → `RETRASADO` (`retrasoRestante > 0`) → el estado guardado.
- Una ruta está **cancelada** mientras tenga una incidencia CANCELACION no RESUELTA.

### 3.6 Incidencias

- Transiciones: ABIERTA → EN_REVISION, ABIERTA → RESUELTA, EN_REVISION → RESUELTA. RESUELTA es final. El resto: `TRANSICION_NO_PERMITIDA`.
- Al resolver una AVERIA: el bus pasa a EN_RUTA si `viajeIniciado`; si no, a DETENIDO. Al resolver un RETRASO: `retrasoRestante = 0`. Al resolver una CANCELACION: la ruta vuelve a operar.
- El **reemplazo es una etiqueta** en la incidencia y en el aviso; no mueve ningún bus. Bus disponible para reemplazo = DETENIDO o FUERA_DE_SERVICIO, sin incidencia no resuelta y que no sea ya reemplazo de otra incidencia abierta.

### 3.7 Indicadores (derivados, nunca guardados)

`enRuta`, `detenidas`, `averiadas`, `sinSenal`, `fueraDeServicio` = buses por **estado mostrado** (RETRASADO cuenta como en ruta) · `conIncidencia` = buses con incidencia no RESUELTA · `incidenciasAbiertas` = ABIERTA + EN_REVISION · `rutasActivas` = rutas no canceladas con algún bus EN_RUTA · `viajesDelDia` = `viajesBase + viajesIniciados`.

## 4. Casos de uso

Los rechazos se comprueban en el orden escrito.

| Caso de uso | Pri. | Efecto | Rechazos, en orden |
|---|---|---|---|
| `seleccionarRuta(rutaId)` | P0 | Cambia la ruta; el paradero pasa al favorito si es de esa ruta, o al primero | `NO_EXISTE` |
| `seleccionarParadero(paraderoId)`, `alternarFavorito()` | P0 | Preferencias del estudiante | `NO_EXISTE` |
| `reproducir()` / `pausar()` / `cambiarFactor('NORMAL' \| 'RAPIDO')` | P0 | Controla el reloj. En pausa, `avanzar` no se llama | — |
| `tic()` | P0 | Si está reproduciendo: `avanzar(estado, factorReloj)`. Lo llama **solo** `useRelojBurra` | — |
| `reportarFalla(busId)` | P0 | Bus AVERIADO + incidencia AVERIA ABIERTA URGENTE + aviso URGENTE para su ruta + evento. Todo de una vez | `NO_EXISTE` · `BUS_AVERIADO` · `SIN_VIAJE` (bus sin viaje iniciado) |
| `simularRetraso(busId, minutos)` | P0 | `retrasoRestante += minutos × 60` + incidencia RETRASO NORMAL + aviso ADVERTENCIA | `NO_EXISTE` · `SIN_VIAJE` (bus que no está EN_RUTA) |
| `simularDesvio(rutaId)` | P0 | Incidencia DESVIO + aviso ADVERTENCIA. No cambia el trazado | `NO_EXISTE` |
| `simularCancelacion(rutaId)` | P0 | Incidencia CANCELACION URGENTE + aviso URGENTE; la ruta queda cancelada | `NO_EXISTE` · `TRANSICION_NO_PERMITIDA` (ya cancelada) |
| `simularPerdidaDeSenal(busId)` | P0 | Si transmite: `transmite = false` y `ultimaSenal = reloj − 121` (efecto inmediato). Si no transmite: la restablece (`transmite = true`, `ultimaSenal = reloj`) | `NO_EXISTE` |
| `gestionarIncidencia(id, 'EN_REVISION' \| 'RESUELTA')` | P0 | Cambia el estado y aplica §3.6; evento | `NO_EXISTE` · `TRANSICION_NO_PERMITIDA` |
| `asignarReemplazo(incidenciaId, busId)` | P0 | Guarda `busReemplazoId` y publica un aviso actualizado para la ruta | `NO_EXISTE` · `TRANSICION_NO_PERMITIDA` (incidencia RESUELTA) · `BUS_NO_DISPONIBLE` |
| `publicarAviso(titulo, texto, rutaId, prioridad)` | P0 | Aparece al instante en la bandeja del estudiante | `TEXTO_VACIO` · `NO_EXISTE` |
| `reiniciarDemo()` | P0 | Vuelve a la semilla exacta (reloj incluido, reproduciendo) | — |
| `iniciarViaje(busId)` | P1 | Bus EN_RUTA con `avance = 0`, `viajeIniciado = true`; `viajesIniciados + 1` | `NO_EXISTE` · `BUS_AVERIADO` · `VIAJE_YA_INICIADO` |
| `finalizarViaje(busId)` | P1 | Bus FUERA_DE_SERVICIO, `viajeIniciado = false` | `NO_EXISTE` · `SIN_VIAJE` |
| `cambiarSentido(sentido)`, `cambiarTurno(turno)`, `marcarAvisoLeido(id)` | P1 | Preferencias; `cambiarTurno` solo cambia la ficha de horarios | — |

## 5. Interfaz pública de `aplicacion/` (congelada; `ui/` solo usa esto)

Única entrada: `src/burra/aplicacion/index.ts`. Clave de persistencia: `uni-burra-v2`. Los trazados no se guardan en el estado. La Burra **no** se sincroniza entre ventanas.

```ts
export type Motivo =
  | 'NO_EXISTE' | 'BUS_AVERIADO' | 'SIN_VIAJE' | 'VIAJE_YA_INICIADO'
  | 'TRANSICION_NO_PERMITIDA' | 'BUS_NO_DISPONIBLE' | 'TEXTO_VACIO';

export type Resultado<T = object> =
  | ({ ok: true } & T)
  | { ok: false; motivo: Motivo; mensaje: string };

export function useBurra<T>(selector: (e: EstadoBurra) => T): T;   // almacén (Zustand)
export function useRelojBurra(): void;   // único temporizador; se monta UNA vez en src/burra/ui/AccionesBarra.tsx

export const RUTAS: Ruta[];              // las cuatro rutas, ya con `acumulado` y `longitud`
export const ATRIBUCION_MAPA: string;    // «© colaboradores de OpenStreetMap»
export const BUS_DEMO_ID: 'u03';

export const acciones: {
  seleccionarRuta(rutaId: string): Resultado;
  seleccionarParadero(paraderoId: string): Resultado;
  alternarFavorito(): void;
  reproducir(): void;
  pausar(): void;
  cambiarFactor(f: 'NORMAL' | 'RAPIDO'): void;
  tic(): void;
  reportarFalla(busId: string): Resultado<{ incidencia: Incidencia; aviso: Aviso }>;
  simularRetraso(busId: string, minutos: number): Resultado<{ incidencia: Incidencia }>;
  simularDesvio(rutaId: string): Resultado<{ incidencia: Incidencia }>;
  simularCancelacion(rutaId: string): Resultado<{ incidencia: Incidencia }>;
  simularPerdidaDeSenal(busId: string): Resultado<{ transmite: boolean }>;
  gestionarIncidencia(id: string, a: 'EN_REVISION' | 'RESUELTA'): Resultado;
  asignarReemplazo(incidenciaId: string, busId: string): Resultado<{ aviso: Aviso }>;
  publicarAviso(titulo: string, texto: string, rutaId: string | 'TODAS', prioridad: PrioridadAviso): Resultado<{ aviso: Aviso }>;
  reiniciarDemo(): void;
  // P1
  iniciarViaje(busId: string): Resultado;
  finalizarViaje(busId: string): Resultado;
  cambiarSentido(s: Sentido): void;
  cambiarTurno(t: 'MANANA' | 'NOCHE'): void;
  marcarAvisoLeido(id: string): void;
};

export const selectores: {
  ruta(rutaId: string): Ruta;
  busesDeRuta(e: EstadoBurra, rutaId: string): BusEnMapa[];
  flota(e: EstadoBurra): BusEnMapa[];
  // BusEnMapa = Bus & { posicion: [number, number]; estadoMostrado: EstadoMostrado;
  //   segundosDesdeSenal: number; nombreRuta: string }
  proximoBus(e: EstadoBurra, rutaId: string, paraderoId: string, sentido: Sentido): ProximoBus;
  etaPorParadero(e: EstadoBurra, busId: string): { paradero: Paradero; segundos: number | null }[]; // null = ya pasó
  rutaCancelada(e: EstadoBurra, rutaId: string): boolean;
  avisosDeRuta(e: EstadoBurra, rutaId: string): Aviso[];        // incluye los de 'TODAS'; más recientes primero
  incidencias(e: EstadoBurra, filtro: 'ABIERTAS' | 'CERRADAS' | 'TODAS'): Incidencia[];
  busesDisponiblesParaReemplazo(e: EstadoBurra): Bus[];
  indicadores(e: EstadoBurra): Indicadores;
  historial(e: EstadoBurra, n: number): Evento[];
  horaReloj(e: EstadoBurra): string;                              // 'HH:mm:ss'
};

export { formatearEta, MENSAJES };   // formatearEta(segundos) → 'Llegando' | 'Llega en 7 min'
export type { EstadoBurra, Ruta, Paradero, Bus, BusEnMapa, EstadoMostrado, Incidencia, Aviso, Evento, Sentido, ProximoBus, Indicadores, PrioridadAviso };
```

Los selectores que devuelven listas u objetos están **memorizados por estado** (mismo estado y mismos argumentos → el mismo resultado, por identidad), para que `useBurra(e => selectores.flota(e))` funcione sin bucles de renderizado. Lo mismo vale en Comedor.

`MENSAJES: Record<Motivo, string>` da el texto por defecto para el usuario. Las acciones se pueden llamar fuera de React. El almacén se crea con `crearAlmacen('uni-burra-v2', …)` de `@/compartido/estado` y se exporta también como `almacen`.

`useRelojBurra()` se monta una sola vez en `src/burra/ui/AccionesBarra.tsx` (ese componente está en todas las vistas de La Burra y sobrevive al cambio de rol); `src/app/**` no importa `aplicacion/`.

El rol activo es la ruta, no un dato guardado. Por eso `aplicacion/` exporta además `fijarActor(etiqueta: string): void`, que guarda el actor en una variable del módulo (fuera del estado persistido; por defecto `'Sistema'`). `ui/AccionesBarra.tsx` lo llama con el rol de la ruta actual. Cada evento toma de ahí su `actor`.

## 6. Datos de demostración (`src/burra/datos/`)

- Copiar `docs/investigacion/rutas_burra.json` a `src/burra/datos/rutas_burra.json` **sin modificarlo** y cargarlo desde ahí. No inventar coordenadas. Cuatro rutas, 8 paraderos cada una, todas terminan en «Puerta 5 UNI».
- Nombres en pantalla: Carabayllo · Villa El Salvador (Ruta Sur) · San Juan de Lurigancho · Puente Piedra. Un color por ruta, distinto de los colores de estado y del granate.
- Rótulos: donde `confirmado.recorrido` es falso, «Recorrido referencial, por validar con Transporte». Horarios: «Horarios de muestra, por validar con Transporte» (las salidas de la mañana vienen de prensa de 2024; las de la noche son de muestra). Atribución del mapa visible.
- Reloj inicial 06:40:00, **reproduciendo**, factor Normal. Preferencias: ruta `sjl`, paradero favorito **Los Postes**, sentido HACIA_UNI, turno MAÑANA. `viajesBase = 14`.
- Flota (8 buses + 1 minibús; conductores con nombres ficticios):

| Unidad | Ruta | Estado | Avance (m) | Transmite | Viaje iniciado | Nota |
|---|---|---|---|---|---|---|
| 01 | carabayllo | EN_RUTA | 4 000 | sí | sí | |
| 02 | carabayllo | EN_RUTA | 15 000 | sí | sí | |
| 03 | sjl | EN_RUTA | 5 950 | sí | sí | A unos 7 min de Los Postes. Es el bus del guion |
| 04 | sjl | EN_RUTA | 600 | sí | sí | Siguiente bus tras la 03 (≈18 min) |
| 05 | ves | EN_RUTA | 9 500 | sí | sí | |
| 06 | ves | EN_RUTA | 22 000 | **no** | sí | `ultimaSenal = reloj inicial − 300` → se ve «Sin señal» |
| 07 | puente-piedra | EN_RUTA | 8 000 | sí | sí | |
| 08 | puente-piedra | DETENIDO | 0 | sí | no | Disponible como reemplazo |
| 09 (minibús) | sjl | FUERA_DE_SERVICIO | 0 | sí | no | Disponible como reemplazo |

  Todos con sentido HACIA_UNI. Ninguno averiado al inicio.
- 2 avisos iniciales (uno informativo para todas las rutas, uno de advertencia para una ruta) y 1 incidencia RESUELTA en el historial.
- Datos de gráficos (P2) con el rótulo «Datos ficticios para demostración».

## 7. Pantallas

### 7.1 Estudiante — Mapa «¿Dónde está mi Burra?» (P0, celular)
Barra superior «La Burra UNI» y estado del servicio · pestañas Mapa / Horarios / Avisos · selector de las cuatro rutas · mapa protagonista (≈60 % de la pantalla) con trazado, paraderos y buses · vista inicial encuadrada entre el próximo bus y el paradero elegido, con botón «Ver ruta completa» · marcador del bus con número de unidad y color de estado (más icono o texto) · al tocar un bus: ficha «Unidad 03 · En ruta · Última señal: hace 8 s (simulado)» · controles Reproducir / Pausar, velocidad Normal / Rápido · «Guardar paradero» como favorito · chip fijo con el texto del contrato · atribución de OpenStreetMap.
**Obligatorio:** al cambiar de ruta cambian trazado, buses, paraderos y ETA.
El mapa tiene siempre un fondo neutro bajo las teselas: si no cargan (sin internet), trazado, paraderos y buses se siguen viendo. El aviso «Mapa base no disponible sin conexión» es P2.
El marcador se desplaza con una transición lineal de la misma duración que el tic; cuando el bus vuelve al inicio del recorrido, salta sin animación.

### 7.2 Estudiante — tarjeta «Mi próximo bus» (P0; tarjeta inferior de la pestaña Mapa)
Dato grande «Llega en 7 min» o «Llegando» · unidad, ruta y sentido · paradero elegido y selector de paradero · lista de próximos paraderos con su ETA · estados «Bus en camino», «Bus retrasado», «Ya pasó», «Sin servicio» · nota «ETA de demostración; no representa tráfico ni ubicación reales». El ETA baja a medida que el bus avanza en el mapa.

### 7.3 Estudiante — Avisos (P0)
Tarjetas por prioridad (informativa, advertencia, urgente) con ruta, hora y estado de la incidencia asociada · estado vacío · mensaje local «Aviso recibido (simulación)» al llegar un aviso nuevo, en cualquier pestaña · (P1) contador de no leídos.

### 7.4 Estudiante — Horarios (P0 mínimo, P1 completo)
P0: lista de paraderos de la ruta en orden y salidas de la mañana, con el rótulo de muestra. P1: fichas mañana / noche, lista de rutas con su color y favoritos.

### 7.5 Transporte — Centro de control (P0, escritorio)
Barra lateral · tarjetas de indicadores con el sello «Indicadores simulados» · mapa grande de toda la flota con colores por estado · tabla de unidades (número, ruta, conductor ficticio, estado, última señal) · filtros por ruta y estado · bandeja de incidencias abiertas y cerradas · «Gestionar incidencia»: En revisión, Resuelta, Asignar bus de reemplazo · formulario «Publicar aviso» · botones de demostración: «Simular avería unidad 03», «Simular retraso», «Simular desvío», «Simular cancelación», «Simular pérdida de señal», «Reiniciar demo» · historial de cambios de la sesión.

### 7.6 Conductor (celular)
P0: Unidad 03 preseleccionada con «Viaje en curso» y su ruta · botón muy grande **«Reportar falla»** con confirmación de lo reportado · tras reportar, estado «Falla reportada — Transporte fue avisado (simulación)».
P1: elegir unidad · **Iniciar viaje** y **Finalizar viaje** · botón SOS **deshabilitado** con la leyenda «Solo demostración; no envía alertas a seguridad».

### 7.7 Indicadores (P2)
Viajes por ruta, incidencias por tipo, puntualidad media y tendencia semanal, todos rotulados como ficticios.

## 8. Pruebas exigidas de la lógica (Vitest)

P0:

1. El simulador es determinista, y `avanzar(e, a + b)` da lo mismo que `avanzar(avanzar(e, a), b)` (también con retraso pendiente y al dar la vuelta al trazado).
2. Un bus EN_RUTA avanza `8 × s` metros y su ETA al paradero siguiente disminuye; nunca es negativo.
3. Bus que superó un paradero → ese paradero ya no está pendiente; con un solo bus en la ruta, `proximoBus` da `YA_PASO`.
4. Con dos buses en la ruta, `proximoBus` devuelve el de menor ETA con el paradero pendiente.
5. Al llegar a L el bus vuelve a 0 con el mismo sentido.
6. Bus AVERIADO, DETENIDO, FUERA_DE_SERVICIO o sin transmitir no avanza.
7. Señal: 120 s exactos sin transmitir todavía no es «sin señal»; 121 s, sí. `simularPerdidaDeSenal` tiene efecto inmediato y una segunda pulsación la restablece.
8. `reportarFalla`: bus AVERIADO, incidencia ABIERTA URGENTE, aviso URGENTE de esa ruta y evento, todo a la vez; segundo reporte → `BUS_AVERIADO`. El bus averiado deja de contar para `proximoBus`.
9. `gestionarIncidencia`: transiciones de §3.6; al resolver la avería el bus vuelve a EN_RUTA; desde RESUELTA todo se rechaza.
10. `asignarReemplazo` guarda el bus en la incidencia y publica aviso; bus EN_RUTA → `BUS_NO_DISPONIBLE`.
11. `publicarAviso` aparece en `avisosDeRuta` de la ruta indicada (y los de `TODAS`, en todas); título o texto vacío → `TEXTO_VACIO`.
12. `simularCancelacion` → `proximoBus` da `SIN_SERVICIO` y los buses de esa ruta no avanzan; al resolver, vuelven a avanzar.
13. `simularRetraso(bus, m)`: el ETA sube `m × 60` s, `estadoMostrado` es RETRASADO y el bus no avanza mientras quede retraso.
14. Cambiar de ruta devuelve solo buses, paraderos y ETA de esa ruta.
15. `indicadores` coincide con el recuento directo de buses e incidencias en la semilla y tras `reportarFalla`, `simularPerdidaDeSenal` y `gestionarIncidencia`.
16. `reiniciarDemo` deja el estado idéntico a la semilla. En pausa, `tic` no cambia nada.
17. Semilla coherente: todo bus pertenece a una ruta existente y `0 ≤ avance < L`; `distanciaEnRuta` es creciente; la posición de cada paradero está a menos de 30 m de `posicionEnTrazado(ruta, distanciaEnRuta)`; la Unidad 03 queda entre 6 y 8 minutos de Los Postes.
18. RETORNO: posición y paradero pendiente se calculan con `L − …` (una prueba con un bus de prueba).

P1: `iniciarViaje` y `finalizarViaje` con sus rechazos; `viajesDelDia` sube al iniciar.

## 9. Criterios de aceptación (comprobados en navegador)

- [ ] Cambiar de ruta modifica mapa, buses, paraderos y tiempos.
- [ ] El bus se mueve solo, a la vista, sobre calles reales; se puede pausar y reiniciar.
- [ ] El ETA baja mientras el bus avanza y nunca contradice al mapa.
- [ ] «Sin señal» y «averiado» se distinguen a la vista (color más texto o icono).
- [ ] Un reporte de falla del conductor genera incidencia en el centro de control y aviso en el estudiante, en la misma sesión.
- [ ] Transporte puede resolver la incidencia y asignar reemplazo.
- [ ] Todo dato inventado lleva su rótulo de simulado o de muestra.
- [ ] Se cambia de perfil sin credenciales.
- [ ] Funciona en celular y en escritorio.
- [ ] «Reiniciar demo» deja el escenario listo para otra presentación.
- [ ] No hay acciones de emergencia reales ni se capta la ubicación del estudiante.

## 10. Fuera de alcance

GPS físico, servidor, comunicación en vivo, avisos reales al teléfono, réplica en Facebook o WhatsApp, SOS real, abordaje con QR, registro con correo UNI, mantenimiento de flota, cálculo real de rutas y tráfico, apps nativas, conteo de pasajeros.
