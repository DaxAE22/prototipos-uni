Tipos y funciones puras con las reglas del negocio: sin React, Next, Zustand, `window`, `localStorage`, `Date.now()` ni `Math.random()`.

## Decisiones de la auditoría A1-C (21-11-2026)

- **Turnos y raciones siempre cuadran.** `editarTurno` rechaza con `BAJO_LO_COMPROMETIDO` (mensaje propio: «los turnos quedarían con menos sitios libres que raciones disponibles») cualquier cambio que deje la suma de sitios libres de los turnos del servicio por debajo de las raciones disponibles. Es la misma propiedad que la prueba 1 exige a la semilla. Así `simularAltaDemanda` siempre llega a 5 y `simularDosALaVez` a 0, y ninguna ración queda «disponible» sin turno donde reservarla. Si aun así llegara un estado con todos los turnos llenos (p. ej. guardado de otra forma), `simularDosALaVez` responde `TURNO_LLENO` con el texto «Todos los turnos están llenos: amplía un turno para simular».
- Pendiente (fuera del encargo): `ajustarCapacidad` con cantidad positiva puede romper esa propiedad por el otro lado (más raciones que sitios). En la demo no es alcanzable: la pantalla P1 de cupos no está publicada.
- Quien recibe una ración (reserva o atención convencional con carnet) sale de la lista de espera; `aceptarOfertaDeEspera` salta a quien ya tiene ración.
- `cancelarReserva` lee el código como la puerta (recortado y en mayúsculas). `ultimasEntregas` y `bitacora` con `n ≤ 0` devuelven `[]`. `cerrarAvisoLiberadas` sin aviso devuelve el mismo estado. La bitácora guarda acortado (24 caracteres) el texto leído en un rechazo de la puerta.
