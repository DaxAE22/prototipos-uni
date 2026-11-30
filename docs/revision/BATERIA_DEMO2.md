# Batería Demo2 (28-11-2026)

Verificación de cierre del encargo `docs/ENCARGO_MVP_DEMO2_2026-11-28.md` (D2-1 a D2-7). Todo se corrió sin ventana (headless, Edge), con un solo navegador y un solo servidor a la vez, sobre la copia compilada `out/` servida con `node scripts/servir-demo.mjs --puerto 4973 --raiz out --sin-navegador`. La compilación es posterior al último cambio de código (53cfb03).

## Puertas de código

| Puerta | Resultado |
|---|---|
| `npx vitest run` | 56 archivos, 332 pruebas: todas PASAN |
| `npx tsc --noEmit` | 0 errores |
| `npm run lint` | 0 errores (`video/**` excluido en c6c24da: son guiones de grabación, no código de la app) |
| `npm run build` | PASA; `/burra/admin/turnos/` prerenderizada; postbuild copió 19 archivos |

## Escenas del video (tomas t01–t22 de `video/voz_d.py`)

Guion: `docs/revision/capturas_demo2/escenas_demo2.cjs <base> msedge`. Una captura por toma en `docs/revision/capturas_demo2/`. Resultado: **23/23 PASA** (t00 portada + t01–t22), sin errores de consola.

| Toma | Qué se comprueba |
|---|---|
| t00 | Portada con dos tarjetas: Comedor UNI y La Burra UNI |
| t01 | Turno del conductor en 6 pasos (unidad, ruta, horómetro, combustible, chequeo, salida) |
| t02 | Chequeo de 11 puntos; «Frenos» observado muestra «Unidad bloqueada: avisa a Transporte» |
| t03 | «Registrar bloqueo y avisar a Transporte», pantalla de unidad bloqueada |
| t04 | «Elegir otra unidad»: U-03 deshabilitada; U-07 en San Juan de Lurigancho con «Todo OK» |
| t05 | Paso 6, «Iniciar viaje», «Viaje en curso» con Unidad 07 |
| t06 | Estudiante: reserva de asiento y mapa (salida futura 06:45, ver D2-fix 53cfb03) |
| t07 | «Estoy en el paradero» llega al conductor en «Paraderos» |
| t08 | Respuesta rápida «Llego en…» llega a Avisos del estudiante |
| t09 | Falla de neumáticos del conductor llega a Transporte |
| t10 | Ficha de la Unidad 05: capacidad, horómetro, sin montos en soles |
| t11 | Preventivo por horómetro: U-05 primero (vencida), «Registrar preventivo» la deja «Al día» (+ captura `t11_preventivo_antes.png`) |
| t12 | Combustible: alerta «Consumo desviado del promedio», línea de promedio, «Registrar carga» aparece en la tabla |
| t13 | Conductores y turnos: U-03 «Bloqueó la unidad / No inició», U-07 «En curso» |
| t14–t16 | Comedor: menú y raciones, turno y modalidad, reserva confirmada con QR y código de barras |
| t17–t18 | Puerta: VÁLIDA y luego YA UTILIZADA |
| t19 | Centro de control: «En comedor 97 · Para llevar 24» |
| t20 | «Bitácora reciente» abierta al entrar (D2-2) con el intento rechazado |
| t21–t22 | Menús por fecha y No recogidos |

## Baterías existentes (una a la vez)

| Batería | Comando | Resultado |
|---|---|---|
| La Burra | `node docs/revision/capturas_burra/bateria/correr.cjs http://127.0.0.1:4973 msedge` | **todo PASA**: bateria 34/34, e 2/2, f 21/21, t6 8/8, o 16/16 (81 casos) |
| Comedor | `CANAL=msedge node docs/revision/capturas_comedor/bateria_comedor.cjs <base> <capturas> <salida>` | 1.ª corrida 177/179; tras el ajuste de diseño **179/179** |
| Portal | `CANAL=msedge node docs/revision/portal/bateria_portal.cjs <base>` | 1.ª corrida 8/33 (portada de 4 tarjetas); tras el ajuste de diseño **22/22** |
| Guion literal | `node docs/revision/guion/guion_literal.cjs <base> --canal msedge --ancho 1366 --alto 768 --vueltas 3` | **93/93 PASA** |

### Comprobaciones ajustadas por diseño (no son fallas)

- **D2-2 · bitácora de la puerta abierta al entrar.** Antes, O1-C H exigía que «Bitácora reciente» empezara cerrada. Ahora se exige abierta, y la batería además comprueba que se pliega y vuelve a abrir. El cambio está en `bateria_comedor.cjs` (caso H), en `guion_literal.cjs` (paso 8 del Comedor), y en `capturas_finales.cjs`, que solo la abre si estuviera cerrada.
- **D2-1 · portada con dos apps independientes.** El portal pasó de 4 tarjetas a 2, sin INTRALU ni Mesa de Partes en la portada. Las rutas `/integracion/intralu/` y `/integracion/mesa-de-partes/` están ocultas y llevan a `/`.
  - `bateria_portal.cjs`:
    - P1, P4, P7 y P8 cuentan 2 tarjetas.
    - P3 comprueba que las rutas ocultas redirigen a la portada.
    - Se retiraron las comprobaciones de fichas de integración y de enlaces externos, porque esas pantallas ya no se muestran.
    - P6 deja de pasar por INTRALU.
    - El portal tiene 22 casos (antes 33).
  - `guion_literal.cjs` Parte 0:
    - P1: portada de dos tarjetas.
    - P2 y P3: las rutas ocultas llevan a `/`.
    - P4: «Cómo recorrer las demos», luego «Abrir demo» del Comedor.

### Fallas investigadas

- **Comedor P1 «Cupos: reducir un turno por debajo de lo necesario se bloquea»** falló una vez en la 1.ª corrida completa, con el diálogo mostrando 110 reservas en el turno. Pasó en la corrida aislada (`SOLO=P1`) y en la 2.ª corrida completa.
  - El código de cupos del Comedor y su semilla no cambiaron desde V2. Solo A2 tocó la semilla, con campos ajenos a los cupos.
  - Se clasifica como intermitente por tiempo: la ocupación depende del reloj de la demo en el momento del caso.
  - No se ajustó la comprobación. Queda anotada.

## Cambios de código durante la verificación

- **53cfb03 D2-fix (reserva de asiento dentro de su ventana, B-24).** La escena t06 mostró que a las 06:40 de la demo la tarjeta sugería la salida de las 05:45, que ya había salido. Horarios también permitía reservar salidas pasadas y retornos de la noche. La regla de la auditoría §2.3 no estaba implementada.
  - Ahora el dominio rechaza la reserva con un motivo legible: la ida se reserva hasta la hora de salida y el retorno solo desde 1 h antes.
  - `salidasConCupo` marca `reservable`.
  - La tarjeta solo sugiere salidas reservables.
  - Horarios muestra «Ya salió» o «Desde 1 h antes».
  - Se hizo con TDD: la prueba se escribió primero y falló.

## No verificado

- Chrome (solo se usó Edge), otros tamaños del guion literal (solo 1366×768) y el ritmo de presentador.
- `capturas_finales.cjs` se ajustó pero no se corrió.
- La batería larga de 10 minutos de La Burra (`--con-diez-minutos`).
- Revisión visual de todas las capturas: se miraron t06, t07 y t12.

## Correcciones tras auditoría de Hydrogen

Auditoría de solo lectura: `docs/revision/AUDITORIA_MVP_DEMO2_HYDROGEN_2026-11-28.md` (veredicto APTO CON CORRECCIONES: 6 importantes, 5 menores, 0 bloqueantes). Antes de corregir, cada hallazgo se comprobó en el código. Las pruebas de dominio y aplicación se escribieron primero y fallaron antes del cambio (TDD).

### Importantes

| # | Hallazgo | Comprobado en | Corrección | Commit |
|---|---|---|---|---|
| 1 | Al bloquear la U-03 sin cerrar su turno e iniciar la U-07, U-07 quedaba con dos turnos «En curso» y U-03 con uno huérfano. Además, «Volver a cabina» mostraba una avería en ruta | `reglasTurno.ts` (`aplicarIniciarTurno`, `aplicarBloquearUnidadChequeo`), `PantallaConductor.tsx` | Iniciar turno cierra el turno en curso de la unidad elegida y el turno abierto del conductor (relevo). Bloquear cierra el turno en curso de esa unidad y, si era la del conductor, deja su turno CERRADO. Bloquear otra unidad no cierra el turno del conductor. La escena t13 ahora cuenta las filas en lugar de usar `.first()` | 3255c1e |
| 2 | La U-09 en taller figuraba «Disponible» y se podía elegir | `FlujoIniciarTurno.tsx` (`esNoDisponible`), `aplicarIniciarTurno` | El dominio la rechaza con el motivo `BUS_NO_DISPONIBLE` y el mensaje «está en taller». En el paso 1 aparece deshabilitada, con el rótulo «En taller» | 3255c1e |
| 3 | La tarjeta de asiento mostraba un paradero de otra ruta al cambiar de ruta en el mapa | `TarjetaAsientoReservado.tsx` | `nombreParaderoDe` (`dominio/comun.ts`) busca el paradero en la ruta de la reserva | 6395148 |
| 4 | Un `localStorage` alterado en `turnos` hacía caer Conductores y turnos con TypeError | `saneamiento.ts` (`turnosOk`, `asientoOk`, `cargasOk`) | Se validan todos los campos que usa la pantalla. La reserva exige que el paradero pertenezca a su ruta | d8cc133 |
| 5 | «Reiniciar demo» no cerraba el asistente ni la pantalla de bloqueo del conductor | `PantallaConductor.tsx` | Mismo patrón que Estudiante y Transporte: época de reinicio, más el retroceso del reloj o del contador de ids | 5719164 |
| 6 | Faltaba la verificación móvil (390×844) | `escenas_demo2.cjs` | Variables `ANCHO`, `ALTO` y `SALIDA`. En móvil, cada toma además falla si la página se desborda a lo ancho. Ver el resultado abajo | (este commit) |

### Menores

| # | Hallazgo | Decisión |
|---|---|---|
| 1 | Capacidad en el paso 1 | **Aplicado** (3255c1e): «40 asientos» / «20 asientos» |
| 2 | Plural: «2 observación leve», «2 unidad con consumo desviado» | **Aplicado** (af68d90) en `PasosCierreInicioTurno.tsx` y `PantallaAdminFlota.tsx` |
| 3 | Versión del almacén sin subir (`version: 3`) | **No aplicado.** Esta corrección no cambia la forma del estado. `unirSiValido` (`compartido/estado/almacen.ts:67-78`) ya descarta cualquier estado guardado al que le falten `turnos`, `ocupacionSalidas` o `cargasCombustible`, y lo reemplaza por la semilla. `sanearEstado` repara los daños parciales. Subir la versión no cambia el comportamiento |
| 4 | Capacidad fija de 40 en los cupos de salida | **No aplicado: no es trivial.** `busAsignadoParaRuta` (`reglasAsientos.ts:50-66`) puede elegir la U-09 (SJL, 20 asientos), y la semilla de SJL tiene 27 y 32 ocupados. Si una unidad de SJL se avería, SJL pasaría a «Lleno» en plena demo. Requiere recalibrar la semilla de ocupación |
| 5 | Desviaciones acotadas (nombre «Jorge» frente a «Julio», t06 asigna la U-04, barras verticales, «Entregada») | **No aplicado.** Son decisiones previas de diseño (AUDITORIA §1, §2.3 y §4) o del guion de voz, no defectos |

### Verificación tras las correcciones

Todo se corrió sin ventana (Edge headless), con un solo servidor (`servir-demo.mjs --puerto 4973 --raiz out --sin-navegador`) y un navegador a la vez, sobre una compilación posterior a af68d90.

| Puerta | Resultado |
|---|---|
| `npx vitest run` | 57 archivos, 342 pruebas: todas PASAN (antes 56 y 332) |
| `npx tsc --noEmit` | 0 errores |
| `npm run lint` | 0 errores |
| `npm run build` | PASA; postbuild copió 19 archivos |
| Escenas, escritorio 1366×768 | **23/23 PASA**. t13 verifica una sola fila U-07 «En curso» y ninguna de U-03 |
| Escenas, móvil 390×844 (`ANCHO=390 ALTO=844 SALIDA=docs/revision/capturas_demo2/movil_390x844`) | **23/23 PASA**, sin desborde horizontal en ninguna toma. Capturas en `capturas_demo2/movil_390x844/` |
| Comprobación puntual de los hallazgos 1, 2 y 5 en 390×844 (guion temporal, fuera del repositorio) | **9/9 PASA**. La U-09 aparece deshabilitada como «En taller», con «20 asientos». Con el asistente abierto y con la pantalla «Unidad bloqueada», el reinicio vuelve a «Viaje en curso». «Volver a cabina» tras el bloqueo muestra «Turno cerrado», sin aviso de avería |
| Batería La Burra | **todo PASA**: bateria 34/34, e 2/2, f 21/21, t6 8/8, o 16/16 (81 casos) |
| Batería Comedor | **179/179 PASA** (1.ª corrida, sin la falla intermitente de P1) |

Revisión visual en móvil: se revisaron t01, t03 y t06, más el paso 1 y «Volver a cabina» de la comprobación puntual. No hay desbordes ni textos cortados. Detalle cosmético: el aviso flotante (toast) tapa por unos segundos la franja «SIMULACIÓN» de la cabecera.

### No verificado tras las correcciones

- Chrome (solo Edge), el guion literal y el portal (no se volvieron a correr; las correcciones no tocan la portada ni el Comedor).
- `capturas_finales.cjs` y la batería de 10 minutos de La Burra.
- En móvil, las pantallas de Transporte (t10–t13) y del Comedor pasan las comprobaciones, pero solo se revisaron a ojo las capturas citadas.
