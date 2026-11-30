# Batería del Comedor UNI en navegador (O1-C3)

Fecha: 22-11-2026. Compilación de producción nueva (`npm run build`) copiada y servida desde el scratchpad en `http://127.0.0.1:4985/` (`scripts/servir-demo.mjs`), sin ventana (headless), en **Edge 158** (`CANAL=msedge`) y **Chrome 157** (`CANAL=chrome`) con Playwright 1.65.1.
Guion de ESPEC §1 recorrido **tres veces seguidas** con «Reiniciar demo» entre recorridos, más robustez, flujo ampliado (A1-C2), las pantallas P1, las correcciones de A1-C3 y A1-C4, los casos nuevos de O1-C (observaciones de Erick), el guion P0 completo **otra vez después de usar las P1**, celular y ocho tamaños de pantalla.
Cada caso falla si aparece **cualquier** error o advertencia en la consola (también los que llegan entre dos casos, que se cuentan en el siguiente, y los que quedan tras el último), o si en pantalla se lee `undefined`, `NaN` u `[object Object]`.

Script: `docs/revision/capturas_comedor/bateria_comedor.cjs` (`node bateria_comedor.cjs <url> <carpetaCapturas> <salida.json>`; con `SOLO=P1` corre las pantallas P1, A1-C3, A1-C4 y O1-C; con `SOLO=O1C` solo O1-C y O1-C2; con `SOLO=O1C2` solo O1-C2).

**Estado: la batería completa en Edge y Chrome sobre el commit O1-C3 queda PENDIENTE para la pasada final del conjunto (V2).** O1-C3 se verificó sin navegador (vitest, lint, tsc y build); los casos nuevos solo pasaron la revisión de sintaxis. Última corrida real (O1-C2, solo Edge): 178 casos, 177 PASA; la falla era una comprobación de la batería demasiado estricta, ya corregida. Chrome no se corrió (memoria del equipo).

O1-C4: con «Editar turno» abierta, la ventana de edición ignora Escape (el Escape es solo de la anidada); cubierto por pruebas unitarias, la verificación en navegador del caso «I/J 1280x720: ventana de edición solo con teclado» la hace la pasada final.

## Cambios de O1-C3 (sin navegador; batería pendiente para V2)

Decisión del coordinador: con el interruptor de la atención convencional apagado, todo rótulo «convencional» se oculta (no se borra; con el interruptor encendido vuelve tal cual). Lógica en `src/comedor/ui/componentes/vistaCanales.ts` (prueba unitaria `vistaCanales.test.ts`).

| Pantalla | Con el interruptor apagado |
|---|---|
| Centro de control, «Canales y modalidad» | Se titula «Modalidad» y muestra «Comer en el comedor» y «Para llevar»: las dos filas suman el total entregado y los porcentajes suman 100 % (el segundo es el complemento exacto del primero). Ocultar solo la fila convencional habría dejado «Reserva digital» por debajo del 100 % sin explicación. |
| Indicador «Entregadas» | Detalle «En comedor X · Para llevar Y» en lugar de «Digital X · Conv. Y» (suma el total). |
| Puerta, «Últimas entregas» | Resumen «En comedor X · Para llevar Y»; sin columna «Canal» ni la palabra «Convencional» en las filas (queda la modalidad). |
| «Bitácora reciente» | Las entregas convencionales de la semilla no se listan (siguen en el registro del dominio). El resumen cuenta solo lo listado. |
| Analítica | No tiene fila ni serie por canal: sin cambios. |

Otros rótulos con «convencional» (ventana de atención convencional, botón de la puerta, resultado «VÁLIDA · CONVENCIONAL», pantalla de Espera) solo aparecen con el interruptor encendido o en pantallas ocultas.

Batería: caso «O1-C3: Interruptor apagado…». Recorre puerta, Centro de control (con la bitácora abierta), Cupos (con el registro abierto), Analítica y estudiante sin hallar «convencional», y comprueba que «Modalidad» suma lo mismo que el detalle del indicador y que los porcentajes dan 100 %. El caso «Menor 3» de O1-C2 ya busca solo la frase «ofrecer atención convencional».

## Correcciones de O1-C2 (auditoría cruzada de O1-C)

Reproducción en Edge sin ventana, contra la compilación de O1-C (antes de corregir), con los casos nuevos (`SOLO=O1C2`): **Importante 1 no se reproduce**: a 390×844 los cuatro atajos miden unos 60 px y caben en su tarjeta de 308 px (la auditoría suponía 266 px); lo único «fuera» era el relleno de la barra de progreso, recortado por su barra (no se ve). Igual se pasa a dos columnas en celular, sin costo. **Importante 2 no se reproduce en el caso real**: a 1280×480 y a 1280×720 al 150 % con el recuadro de bloqueo, la ventana ocupa 47–433 px y «Guardar turno» se ve; el aviso de error del guardado no se puede provocar desde la pantalla (las mismas reglas bloquean el botón antes). **Sí se reproduce en el peor caso** (80 px menos de alto, lo que sumaría ese aviso): la ventana empezaba en 6–8 px, debajo de la franja DEMO; con la corrección pasa. Los tres menores se reproducen (fallan antes, pasan después). Observación fuera de alcance: «Canales y modalidad» (Centro de control) mantiene la fila «Atención convencional» con 0; no se tocó.

| Hallazgo | Corrección | Caso de la batería |
|---|---|---|
| Importante 1: a 390 px los cuatro atajos de capacidad (−25 … +25) se salían de su tarjeta dentro de la ventana de edición | Dos columnas en celular (`grid-cols-2 sm:grid-cols-4`) y relleno `px-3` en los atajos | O1-C2 «Importante 1: 390x844…» (mide que nada desborda en la ventana) |
| Importante 2: «Editar turno» sin alto máximo ni desplazamiento: con poco alto y el bloqueo visible quedaba bajo la franja DEMO y «Guardar turno» podía cortarse | Mismo criterio que la ventana de edición: `top-[calc(50%+1.25rem)] max-h-[calc(100dvh-6rem)] overflow-y-auto` | O1-C2 «Importante 2: 1280x480…» y «1280x720 al 150%…» (bloqueo visible, «Guardar turno» a la vista y guarda) |
| Menor 1: `aria-controls` apuntaba a un cuerpo que no existe con el desplegable cerrado | Solo cuando está abierto | O1-C2 «Menor 1…»; prueba unitaria `Desplegable.test.tsx` |
| Menor 2: en «Bitácora reciente» la columna «Actor» nunca salía como columna (consultas de contenedor sin contenedor); «Últimos 0 registros» | `md:` como en «Registro de cambios»; «Sin registros» con 0 | O1-C2 «Menor 2…»; prueba unitaria |
| Menor 3: con la atención convencional oculta, la bitácora decía «Sin reserva: ofrecer atención convencional» | El mensaje del dominio no cambia; la pantalla muestra «Sin reserva en este servicio» cuando el interruptor está apagado (`textoBitacora.ts`, también en la línea de tiempo de Espera, oculta) | O1-C2 «Menor 3…» (recorre puerta, Centro de control, Cupos, Analítica y estudiante); prueba unitaria `textoBitacora.test.ts` |

## Cambios de O1-C (observaciones de Erick, A–L)

Lo que se quitó de la pantalla queda oculto, no borrado del dominio. Los casos que probaban algo oculto se adaptaron (no se borraron) y se dice qué comprueban ahora.

| Letra | Cambio visible | Caso de la batería |
|---|---|---|
| A, B | Estudiante: banda breve «60 disponibles · Atención 12:00 · Reservas a – b» en vez del bloque granate grande; el menú va antes de «Reservar ración» | O1-C «A/B/C Estudiante…», «B Estudiante: el menú va antes…» |
| C | Sin reloj (12:25) en la vista del estudiante | O1-C «A/B/C Estudiante…» |
| D | Sin «Tengo intención de asistir» ni «No separa ración» (la intención sigue en el dominio) | A1-C2 «Estudiante (O1-C, D)…» (antes: doble clic en la intención) |
| E | «Información nutricional de muestra» en un desplegable cerrado (44 px, teclado) | O1-C «E Estudiante…»  |
| F | Puerta: rechazo en una columna con «Código leído» alineado; «Excepción: llegó sin reserva» y «Atender sin reserva (excepción)» ocultos tras el interruptor `ATENCION_CONVENCIONAL_VISIBLE` (RF-053/RF-080 siguen en el dominio); SIN_RESERVA invita a reservar desde el celular; «Últimas entregas» desplaza en su recuadro; insignia «Lector activo» / «Activar lector» (nunca «Lector en pausa»), mismo ancho | Robustez «Puerta (O1-C, F)…», «Servicio agotado…»; A1-C2 «Puerta: insignia…», «SIN_RESERVA → invita…», «quien ya tiene reserva…», «reserva Para llevar…»; O1-C «F Puerta…» (antes: diálogo de la excepción y entregas convencionales) |
| G | Un solo «Reiniciar demo»: icono de la barra superior con confirmación «Reiniciar la demo» → «Reiniciar ahora»; al confirmar en la puerta el foco vuelve al lector. `?reiniciar=1` sin cambios | Ayudante `reiniciar()` confirma; O1-C «G Reiniciar…»; Robustez «Reiniciar demo con un resultado visible…» |
| H | «Bitácora reciente» cerrada al entrar, con desplazamiento propio | O1-C «H Centro de control…» |
| I, J | Cupos: sin «Editando» ni chip en la cabecera; «Editar» abre una ventana con selector «Servicio a editar», turnos y ajuste; foco atrapado, Escape cierra (también la ventana anidada «Editar turno», con vuelta del foco a su botón) y el foco vuelve a «Editar» | Pantallas P1 «Cupos (O1-C, I/J)…»; O1-C «I/J 1366x768 / 1280x720 / 390x844…»; A1-C3 topes y cambio de servicio dentro de la ventana |
| K | «Registro de cambios» cerrado al entrar, con desplazamiento propio | Pantallas P1 «Cupos (O1-C, K)…» |
| L | Pantalla «Espera y liberadas» oculta (`PANTALLAS_VISIBLES`; su dirección lleva al Centro de control); «Simular vencimiento» con el servicio ABIERTO publica solo el aviso a estudiantes (toast: «Aviso a estudiantes publicado automáticamente (simulado)»); «No recogidas · Liberadas al vencer» | Pantallas P1 «Espera (O1-C, L)…» (4 casos); A1-C3 y A1-C4 «Aviso…» |

**Regla cambiada (A1-C4):** antes, tras agotar el servicio, un vencimiento no traía de vuelta el aviso (el aviso era manual). Ahora cada vencimiento con el servicio abierto publica su propio aviso con la hora de ese vencimiento; con el servicio cerrado no publica nada, y reabrir no resucita un aviso viejo. Prueba de lógica `acciones.test.ts` y caso A1-C4 «Aviso: al agotar se borra; un vencimiento posterior publica uno nuevo».

**Casos de la pantalla oculta:** la paginación, la búsqueda y «Ofrecer y aceptar» de Espera ya no se alcanzan en el navegador; siguen cubiertos por las pruebas unitarias de `PantallaAdminEspera` (`pantallasP1.test.tsx`). En la batería se cambiaron por casos equivalentes en el Centro de control (lista corta de 21 reservas, vencimientos y cuenta).

**Tamaños:** `/comedor/admin/espera/` sale de la lista (redirige); quedan 5 rutas × 8 tamaños.

## Correcciones de A1-C4 (auditoría de A1-C3)

| Hallazgo | Corrección | Comprobación en navegador |
|---|---|---|
| Importante: Espera decía «Aviso simulado activo» junto al botón deshabilitado con el servicio cerrado o agotado, y la banda vieja del estudiante reaparecía al reabrir o tras un vencimiento | Un solo criterio de vigencia (`selectores.avisoLiberadasVigente`: servicio ABIERTO y con disponibles) en las dos pantallas; tras cada operación el aviso que deja de estar vigente se borra (`avisoLiberadas: null`) y no resucita | Casos «Aviso» de A1-C4 |
| `reservasConfirmadas` buscaba el nombre de cada fila recorriendo todos los beneficiarios | Índice `Map` de nombres (la escritura en el almacenamiento sigue inmediata) | Prueba de lógica: mismos nombres y menos de 100 ms con el servicio al máximo |
| Tras vencer la única fila de la última página, al crecer la lista la tabla saltaba sola de página | La página queda fijada en la que se ve cuando la lista se encoge | Caso «Paginación» de A1-C4 |
| Plurales con 1 y −1 («1 disponibles», «1 retenidas», «1 reservas nuevas», «(-1 raciones)») | Ayudante único `plural` en el dominio (singular con valor absoluto 1), usado por la bitácora y por las pantallas | Casos «Singular» de A1-C4 |

## Correcciones de A1-C3 (auditoría de A1-C2)

| Hallazgo | Corrección | Comprobación en navegador |
|---|---|---|
| Bloqueante: capacidad de turno y ajuste de capacidad sin tope (100000 congelaba las simulaciones) | Topes en el dominio, solo enteros: 1000 sitios por turno y 2000 raciones por servicio; rechazo con mensaje claro; `max` y nota en ambos formularios | Casos «Topes»: 100000 bloqueado sin cambios; cuatro turnos a 1000 y capacidad 2000 aceptados; alta demanda, vencimiento y dos a la vez con todo al máximo, medidos |
| «Anterior» no respondía tras vaciar la última página de «Reservas confirmadas» | Los botones parten de la página segura | Caso «Paginación» |
| «Avisar raciones liberadas» en servicios no abiertos; banda del estudiante junto a «Agotado» | Solo con el servicio ABIERTO y cupos (también en la lógica); la banda se oculta si el servicio ya no está abierto o tiene 0 | Casos «Aviso de liberadas» |
| Alerta y textos del servicio anterior al cambiar de servicio o fecha | `key` por servicio en el ajuste y en la lista de turnos | Caso «Cambio de servicio» |
| Plurales con 1, «multi-día», ejemplo de código sin eventos, botón Editar que cambiaba de ancho | Ayudante único `plural`, «de varios días», ejemplo tomado de la bitácora, `min-w-24` | Caso «Singular» |

## Qué falló en las pasadas de A1-C2 y cómo se corrigió

| Hallazgo en el navegador | Corrección |
|---|---|
| «Usar carnet demo» no hacía nada con el mouse: al presionar, el lector perdía el foco, la insignia cambiaba a «Lector en pausa · toca aquí», el rótulo saltaba de línea y el botón se movía bajo el puntero (el clic se perdía) | La insignia tiene ancho fijo y el rótulo ya no salta de línea; el texto quedó «Lector en pausa». Además, la insignia se sincroniza con el foco real al montar (el `autoFocus` llegaba antes que React) |
| Tabla de analítica más ancha que la pantalla a 390 px | En celular, el estado y las cifras secundarias van bajo el nombre del servicio; el porcentaje bajo las entregadas |
| Botón de la insignia de 36 px de alto (objetivo táctil chico) | 44 px |
| La batería contaba como «cortado» el menú lateral de Administración a 390 px | Es una tira con desplazamiento horizontal a propósito (`MarcoPanel`, en `compartido`): la regla ahora la exime |
| Casos mal escritos de la propia batería: `return` en vez de `throw` (línea 379), reserva «de otro servicio» ya entregada, dos `section[aria-live]`, suponer que un rechazo no se anota en la bitácora, recarga antes de terminar la navegación, avisos de Chromium sin red | Corregidos en el script |


## Tabla PASA/FALLA (última corrida real: Edge, compilación con O1-C2; sin los cambios de O1-C3 ni Chrome)

| Grupo | Caso | Resultado | Detalle |
|---|---|---|---|
| Guion 1 | Estudiante ve menú y disponibles (60) | PASA |  |
| Guion 1 | Reserva (modalidad y turno) con doble clic en Confirmar: una sola reserva | PASA |  |
| Guion 1 | QR y código de barras se pintan (trazo oscuro, no vacío) | PASA | QR rgb(31, 26, 25), barras rgb(31, 26, 25) |
| Guion 1 | Operador: carnet demo → VÁLIDA, foco en el lector | PASA |  |
| Guion 1 | Doble clic en «Usar carnet demo» no tapa la VÁLIDA | PASA |  |
| Guion 1 | Segundo intento real → YA UTILIZADA; contadores sin cambio | PASA |  |
| Guion 1 | La reserva de la estudiante (carnet 20260001B en minúsculas) → VÁLIDA | PASA |  |
| Guion 1 | Panel admin cuadra: entregadas 122, retenidas 319, disponibles 59 | PASA |  |
| Guion 1 | Simular vencimiento (doble clic) libera una sola ración: 60 | PASA | disponibles calculado 60 |
| Guion 1 | Cierre: alta demanda y dos a la vez → resultado y 0 disponibles | PASA |  |
| Guion 1 | Estudiante: 0 disponibles y su ración ya recibida | PASA |  |
| Guion 1 | Reiniciar demo deja la semilla (60 disponibles, sin reserva propia) | PASA |  |
| Guion 2 | Estudiante ve menú y disponibles (60) | PASA |  |
| Guion 2 | Reserva (modalidad y turno) con doble clic en Confirmar: una sola reserva | PASA |  |
| Guion 2 | QR y código de barras se pintan (trazo oscuro, no vacío) | PASA | QR rgb(31, 26, 25), barras rgb(31, 26, 25) |
| Guion 2 | Operador: carnet demo → VÁLIDA, foco en el lector | PASA |  |
| Guion 2 | Doble clic en «Usar carnet demo» no tapa la VÁLIDA | PASA |  |
| Guion 2 | Segundo intento real → YA UTILIZADA; contadores sin cambio | PASA |  |
| Guion 2 | La reserva de la estudiante (carnet 20260001B en minúsculas) → VÁLIDA | PASA |  |
| Guion 2 | Panel admin cuadra: entregadas 122, retenidas 319, disponibles 59 | PASA |  |
| Guion 2 | Simular vencimiento (doble clic) libera una sola ración: 60 | PASA | disponibles calculado 60 |
| Guion 2 | Cierre: alta demanda y dos a la vez → resultado y 0 disponibles | PASA |  |
| Guion 2 | Estudiante: 0 disponibles y su ración ya recibida | PASA |  |
| Guion 2 | Reiniciar demo deja la semilla (60 disponibles, sin reserva propia) | PASA |  |
| Guion 3 | Estudiante ve menú y disponibles (60) | PASA |  |
| Guion 3 | Reserva (modalidad y turno) con doble clic en Confirmar: una sola reserva | PASA |  |
| Guion 3 | QR y código de barras se pintan (trazo oscuro, no vacío) | PASA | QR rgb(31, 26, 25), barras rgb(31, 26, 25) |
| Guion 3 | Operador: carnet demo → VÁLIDA, foco en el lector | PASA |  |
| Guion 3 | Doble clic en «Usar carnet demo» no tapa la VÁLIDA | PASA |  |
| Guion 3 | Segundo intento real → YA UTILIZADA; contadores sin cambio | PASA |  |
| Guion 3 | La reserva de la estudiante (carnet 20260001B en minúsculas) → VÁLIDA | PASA |  |
| Guion 3 | Panel admin cuadra: entregadas 122, retenidas 319, disponibles 59 | PASA |  |
| Guion 3 | Simular vencimiento (doble clic) libera una sola ración: 60 | PASA | disponibles calculado 60 |
| Guion 3 | Cierre: alta demanda y dos a la vez → resultado y 0 disponibles | PASA |  |
| Guion 3 | Estudiante: 0 disponibles y su ración ya recibida | PASA |  |
| Guion 3 | Reiniciar demo deja la semilla (60 disponibles, sin reserva propia) | PASA |  |
| Robustez | F5 a mitad de la reserva: vuelve al menú, sin reserva fantasma | PASA |  |
| Robustez | Atrás / Adelante entre roles | PASA |  |
| Robustez | Cambiar de rol a mitad del flujo y volver: menú limpio | PASA |  |
| Robustez | Cancelar y volver a reservar | PASA |  |
| Robustez | Desayuno CERRADO y cena PLANIFICADO: sin botón de reservar, con explicación | PASA | cerradas /  |
| Robustez | Puerta: vacío y espacios no cambian nada; foco se queda | PASA |  |
| Robustez | Puerta: texto larguísimo y símbolos → CÓDIGO NO VÁLIDO sin desbordar | PASA | campo acepta 32 caracteres |
| Robustez | Puerta: mismo carnet tres veces → VÁLIDA, YA UTILIZADA, YA UTILIZADA | PASA |  |
| Robustez | Puerta (O1-C, F): sin «Excepción: llegó sin reserva»; SIN_RESERVA explica sin ofrecer excepción y el foco sigue en el lector | PASA | 20260001B |
| Robustez | Puerta: cambiar servicio en curso devuelve el foco al lector y limpia el resultado | PASA |  |
| Robustez | Servicio agotado (alta demanda + dos a la vez): la puerta valida reservas y no registra entregas convencionales | PASA | VÁLIDA 20260092C · SIN RESERVA 20260001B |
| Robustez | Reiniciar demo desde otra pestaña con un diálogo abierto | PASA | ventana y resultado se limpian |
| Robustez | Reiniciar demo con un resultado visible lo limpia (misma pestaña) | PASA |  |
| Robustez | Simulaciones repetidas en cualquier orden: sin errores ni pantalla rara | PASA | dos personas:  Ya no quedan raciones para este servicio |
| Robustez | Reiniciar demo limpia el resultado de «dos a la vez» | PASA |  |
| Robustez | Admin: cambiar día y servicio en todas las combinaciones | PASA |  |
| Flujo y robustez (A1-C2) | Barra: cambiar de rol con clic, sin recargar la página | PASA |  |
| Flujo y robustez (A1-C2) | Estudiante: reservar en la app y verificar en la puerta (textos del camino normal) | PASA | validar 436x48; sin excepción |
| Flujo y robustez (A1-C2) | Puerta: insignia «Lector activo» sigue al foco; sin foco dice «Activar lector» (nunca «Lector en pausa») y un clic lo reactiva | PASA | Ej. 20260128J o R-000388 |
| Flujo y robustez (A1-C2) | Puerta: segundo clic deliberado (0,6 s) en «Usar carnet demo» → YA UTILIZADA | PASA |  |
| Flujo y robustez (A1-C2) | Puerta: dos carnets distintos en menos de 0,4 s → dos VÁLIDAS | PASA | 20260092C y 20260093D en 22 ms |
| Flujo y robustez (A1-C2) | Puerta: SIN_RESERVA → invita a reservar, sin excepción ni entrega (O1-C, F) | PASA | 20260001B |
| Flujo y robustez (A1-C2) | Puerta: quien ya tiene reserva pasa su carnet → VÁLIDA, una sola entrega digital | PASA | 20260099K |
| Flujo y robustez (A1-C2) | Puerta: reserva de otro servicio → RESERVA NO VIGENTE con explicación | PASA | R-000021 |
| Flujo y robustez (A1-C2) | Puerta: servicio no abierto (cena) → explicación, nunca subtítulo vacío | PASA | SERVICIO PLANIFICADO Este servicio no está abierto Este servicio aún no abre. Elige el servicio en curso o abr |
| Flujo y robustez (A1-C2) | Puerta: reserva «Para llevar» descuenta del total y queda como LLEVAR | PASA | 60+315+125=500 |
| Flujo y robustez (A1-C2) | Identidad disponibles + retenidas + entregadas = capacidad tras cada simulación y repetición | PASA | 60+320+120=500 · 61+319+120=500 · 5+375+120=500 · 0+380+120=500 · 1+379+120=500 · 0+380+120=500 · 0+380+120=500 · 1+379+120=500 · 2+378+120=500 · 0+380+120=500 · 0+380+120=500 |
| Flujo y robustez (A1-C2) | «Disponibles tras el cierre» no queda obsoleto tras otra simulación | PASA | recuadro retirado al vencer |
| Flujo y robustez (A1-C2) | Cerrar reservas: Estudiante sin «Reservar» y Puerta sigue validando; Abrir lo devuelve | PASA |  |
| Flujo y robustez (A1-C2) | Estudiante (O1-C, D): sin «Tengo intención de asistir»; una sola acción, reservar | PASA |  |
| Flujo y robustez (A1-C2) | «Simular vencimiento» sin reservas confirmadas → aviso claro, sin cambios | PASA |  |
| Flujo y robustez (A1-C2) | Reinicio desde otra pestaña con la bitácora en su tamaño de semilla cierra la ventana abierta | PASA | bitácora 12 eventos antes y después; ventana cerrada |
| Flujo y robustez (A1-C2) | ?reiniciar=1 vuelve a la semilla | PASA | /comedor/admin/ |
| Flujo y robustez (A1-C2) | Estado guardado corrupto («{mal») → semilla, sin errores | PASA |  |
| Flujo y robustez (A1-C2) | Estado guardado de una versión vieja → semilla, sin errores | PASA |  |
| Flujo y robustez (A1-C2) | Sin internet: cambiar de rol, validar y reservar siguen funcionando | PASA | 5 precargas sin red (aviso de Chromium, ignorado) |
| Pantallas P1 | Menú lateral: Servicios y cupos y Analítica enlazadas sin recarga; «Espera y liberadas» ya no aparece (O1-C, L) | PASA | Centro · de · control · Servicios · y · cupos · Analítica |
| Pantallas P1 | Cupos (O1-C, I): sin «Editando» ni chip en la cabecera; la tabla ofrece «Editar» por servicio | PASA | Servicios, turnos y cupos Hora demo: 12:25 · Servicios de hoy Fecha Hoy |
| Pantallas P1 | Cupos (O1-C, J): «Editar» abre la ventana con título, selector, turnos y ajuste | PASA | foco inicial en servicio-a-editar |
| Pantallas P1 | Cupos: ajuste sin motivo → aviso, sin cambios | PASA |  |
| Pantallas P1 | Cupos: +10 con doble clic en «Aplicar ajuste» registra uno solo | PASA |  |
| Pantallas P1 | Cupos: ampliar más que los sitios libres de los turnos se bloquea con explicación | PASA |  |
| Pantallas P1 | Cupos: reducir por debajo de lo comprometido se bloquea; −25 vale | PASA |  |
| Pantallas P1 | Cupos: editar turno (ampliar) y el registro muestra el horario, no el identificador | PASA | Turno 12:30–13:00: capacidad 140 |
| Pantallas P1 | Cupos: reducir un turno por debajo de lo necesario se bloquea con explicación | PASA |  |
| Pantallas P1 | Cupos (O1-C, J): el selector de la ventana cambia de servicio sin cerrarla | PASA | Editar almuerzo de hoy |
| Pantallas P1 | Cupos (O1-C, K): «Registro de cambios» cerrado al entrar; al abrirlo muestra los ajustes y desplaza | PASA | alto 188 de 188 |
| Pantallas P1 | Cupos: elegir cada servicio de hoy y de mañana, sin texto raro | PASA |  |
| Pantallas P1 | Cupos → Centro de control: identidad y simulaciones de cierre siguen cuadrando | PASA | 65+320+120=505 · 5+380+120=505 · 0+385+120=505 · 1+384+120=505 · 0+385+120=505 |
| Pantallas P1 | Cupos: F5 conserva los cambios y la pantalla carga bien | PASA | capacidad 505 tras F5 |
| Pantallas P1 | Espera (O1-C, L): la dirección /comedor/admin/espera/ lleva al Centro de control | PASA | /comedor/admin/ |
| Pantallas P1 | Espera (O1-C, L): «Simular vencimiento» libera una ración y publica solo el aviso a estudiantes | PASA | disponibles 60→61 · no recogidas 1 |
| Pantallas P1 | Espera (O1-C, L): al agotar, cerrar o reabrir el servicio el aviso no reaparece | PASA |  |
| Pantallas P1 | Espera (O1-C, L): con las reservas cerradas, vencer no publica aviso | PASA |  |
| Pantallas P1 | Analítica: gráfico, filtros y rótulos de simulación | PASA |  |
| Pantallas P1 | Analítica: refleja cambios del Centro de control y F5 | PASA | sobrantes hoy 423 |
| Pantallas P1 | P0 sin reiniciar tras usar las P1: puerta, estudiante y simulaciones sin errores | PASA |  |
| A1-C3 | Topes: 100000 en el ajuste y en un turno se bloquean con explicación, sin cambios | PASA |  |
| A1-C3 | Topes: los cuatro turnos a 1000 y la capacidad al máximo (2000) se aceptan | PASA | capacidad 2000 |
| A1-C3 | Topes: con todo al máximo, alta demanda, vencimiento y dos a la vez responden rápido | PASA | alta demanda 199 ms, vencimiento 99 ms, dos personas 44 ms · tarea más larga 169 ms · estado 541 KB |
| A1-C3 | Cambio de servicio con la alerta visible: la alerta no pasa al nuevo servicio | PASA |  |
| A1-C3 | Lista corta (21 reservas): vencer desde el Centro de control libera una y la pantalla de Espera sigue oculta | PASA | confirmadas 21→20 |
| A1-C3 | Singular: nada de «1 libres/registros» en las pantallas visibles | PASA |  |
| A1-C3 | Aviso de liberadas: en un servicio no abierto vencer no publica aviso | PASA | Cena: botón deshabilitado · Desayuno: botón deshabilitado |
| A1-C3 | Aviso de liberadas: tras agotar el almuerzo la banda del estudiante desaparece | PASA |  |
| A1-C4 | Aviso: al cerrar el servicio la banda se va y al reabrir no resucita | PASA |  |
| A1-C4 | Aviso: al agotar se borra; un vencimiento posterior publica uno nuevo (regla O1-C) | PASA |  |
| A1-C4 | Singular: «1 disponible» en la reserva de la estudiante; nada de «1 retenidas/entregadas» en el Centro de control | PASA |  |
| A1-C4 | Singular: ajuste −1 → «(-1 ración)» y alta demanda con 6 libres → «1 reserva nueva» | PASA |  |
| A1-C4 | Lista corta: tras dos vencimientos y una reserva nueva la cuenta cuadra (antes: paginación de Espera) | PASA |  |
| O1-C | A/B/C Estudiante: banda breve de disponibilidad, sin reloj 12:25 ni bloque granate grande | PASA | 60 disponibles Atención 12:00 · Reservas 07:00 – 11:30 Reservas abiert · 100 px · fondo rgba(0, 0, 0, 0) |
| O1-C | B Estudiante: el menú va antes de «Reservar ración» | PASA |  |
| O1-C | E Estudiante: «Información nutricional de muestra» cerrada; se abre y cierra con teclado | PASA |  |
| O1-C | G Reiniciar: un solo «Reiniciar demo» (icono de la barra) que pide confirmación; Cancelar y Escape no reinician | PASA | disponibles 5 → 60 |
| O1-C | H Centro de control: «Bitácora reciente» cerrada al entrar; al abrirla desplaza dentro de su recuadro | PASA | alto 318 px |
| O1-C | L Centro de control: «No recogidas» explica «Liberadas al vencer» en una línea | PASA |  |
| O1-C | F Puerta: código inválido con el texto y el código leído alineados a la izquierda | PASA | x=621 |
| O1-C | F Puerta: «Últimas entregas» desplaza dentro de su recuadro (no alarga la página) | PASA | alto 286 de 336 |
| O1-C | I/J 1366x768: ventana de edición solo con teclado (foco atrapado, Escape dos veces, vuelve a «Editar») | PASA | ventana 68–740 px (rótulo hasta 32) |
| O1-C | I/J 1280x720: ventana de edición solo con teclado (foco atrapado, Escape dos veces, vuelve a «Editar») | PASA | ventana 68–692 px (rótulo hasta 32) |
| O1-C | I/J 390x844: ventana de edición solo con teclado (foco atrapado, Escape dos veces, vuelve a «Editar») | PASA | ventana 68–816 px (rótulo hasta 32) |
| O1-C2 | Menor 3: SIN_RESERVA en la bitácora con texto neutro; «atención convencional» no se lee en ninguna pantalla | FALLA (comprobación demasiado estricta, ya corregida; re-correr) | se lee «atención convencional» en /comedor/admin/ |
| O1-C2 | Menor 2: «Bitácora reciente» muestra «Actor» como columna en escritorio (1366 px) | PASA |  |
| O1-C2 | Menor 1: los desplegables solo llevan aria-controls cuando están abiertos y apuntan a un cuerpo que existe | PASA |  |
| O1-C2 | Importante 1: 390x844, nada desborda dentro de la ventana de edición (atajos −25 … +25 dentro de su tarjeta) | PASA | 4 atajos dentro · ventana 356 px |
| O1-C2 | Importante 2: 1280x480, «Editar turno» bajo la franja DEMO y «Guardar turno» alcanzable con el bloqueo visible | PASA | ventana 71–449 px (rótulo hasta 32, desplazamiento auto) |
| O1-C2 | Importante 2: 1280x720 al 150%, «Editar turno» bajo la franja DEMO y «Guardar turno» alcanzable con el bloqueo visible | PASA | ventana 70–450 px (rótulo hasta 32, desplazamiento auto) |
| O1-C2 | Importante 2: 1280x720 al 150%, peor caso (−80 px), «Editar turno» bajo la franja DEMO y «Guardar turno» alcanzable con el bloqueo visible | PASA | ventana 70–370 px (rótulo hasta 32, desplazamiento auto) |
| Guion P0 tras P1 | Estudiante ve menú y disponibles (60) | PASA |  |
| Guion P0 tras P1 | Reserva (modalidad y turno) con doble clic en Confirmar: una sola reserva | PASA |  |
| Guion P0 tras P1 | QR y código de barras se pintan (trazo oscuro, no vacío) | PASA | QR rgb(31, 26, 25), barras rgb(31, 26, 25) |
| Guion P0 tras P1 | Operador: carnet demo → VÁLIDA, foco en el lector | PASA |  |
| Guion P0 tras P1 | Doble clic en «Usar carnet demo» no tapa la VÁLIDA | PASA |  |
| Guion P0 tras P1 | Segundo intento real → YA UTILIZADA; contadores sin cambio | PASA |  |
| Guion P0 tras P1 | La reserva de la estudiante (carnet 20260001B en minúsculas) → VÁLIDA | PASA |  |
| Guion P0 tras P1 | Panel admin cuadra: entregadas 122, retenidas 319, disponibles 59 | PASA |  |
| Guion P0 tras P1 | Simular vencimiento (doble clic) libera una sola ración: 60 | PASA | disponibles calculado 60 |
| Guion P0 tras P1 | Cierre: alta demanda y dos a la vez → resultado y 0 disponibles | PASA |  |
| Guion P0 tras P1 | Estudiante: 0 disponibles y su ración ya recibida | PASA |  |
| Guion P0 tras P1 | Reiniciar demo deja la semilla (60 disponibles, sin reserva propia) | PASA |  |
| Celular | Estudiante 390x844: reserva con QR | PASA |  |
| Celular | Estudiante 390x844: sin cupos → lista de espera | PASA |  |
| Tamaños | 390x844 /comedor/estudiante/ | PASA |  |
| Tamaños | 390x844 /comedor/operador/ | PASA |  |
| Tamaños | 390x844 /comedor/admin/ | PASA |  |
| Tamaños | 390x844 /comedor/admin/cupos/ | PASA |  |
| Tamaños | 390x844 /comedor/admin/analitica/ | PASA |  |
| Tamaños | 1024x768 /comedor/estudiante/ | PASA |  |
| Tamaños | 1024x768 /comedor/operador/ | PASA |  |
| Tamaños | 1024x768 /comedor/admin/ | PASA |  |
| Tamaños | 1024x768 /comedor/admin/cupos/ | PASA |  |
| Tamaños | 1024x768 /comedor/admin/analitica/ | PASA |  |
| Tamaños | 1280x720 /comedor/estudiante/ | PASA |  |
| Tamaños | 1280x720 /comedor/operador/ | PASA |  |
| Tamaños | 1280x720 /comedor/admin/ | PASA |  |
| Tamaños | 1280x720 /comedor/admin/cupos/ | PASA |  |
| Tamaños | 1280x720 /comedor/admin/analitica/ | PASA |  |
| Tamaños | 1366x768 /comedor/estudiante/ | PASA |  |
| Tamaños | 1366x768 /comedor/operador/ | PASA |  |
| Tamaños | 1366x768 /comedor/admin/ | PASA |  |
| Tamaños | 1366x768 /comedor/admin/cupos/ | PASA |  |
| Tamaños | 1366x768 /comedor/admin/analitica/ | PASA |  |
| Tamaños | 1920x1080 /comedor/estudiante/ | PASA |  |
| Tamaños | 1920x1080 /comedor/operador/ | PASA |  |
| Tamaños | 1920x1080 /comedor/admin/ | PASA |  |
| Tamaños | 1920x1080 /comedor/admin/cupos/ | PASA |  |
| Tamaños | 1920x1080 /comedor/admin/analitica/ | PASA |  |
| Tamaños | 1366x768 al 125% /comedor/estudiante/ | PASA |  |
| Tamaños | 1366x768 al 125% /comedor/operador/ | PASA |  |
| Tamaños | 1366x768 al 125% /comedor/admin/ | PASA |  |
| Tamaños | 1366x768 al 125% /comedor/admin/cupos/ | PASA |  |
| Tamaños | 1366x768 al 125% /comedor/admin/analitica/ | PASA |  |
| Tamaños | 1366x768 al 150% /comedor/estudiante/ | PASA |  |
| Tamaños | 1366x768 al 150% /comedor/operador/ | PASA |  |
| Tamaños | 1366x768 al 150% /comedor/admin/ | PASA |  |
| Tamaños | 1366x768 al 150% /comedor/admin/cupos/ | PASA |  |
| Tamaños | 1366x768 al 150% /comedor/admin/analitica/ | PASA |  |
| Tamaños | 1280x720 al 150% /comedor/estudiante/ | PASA |  |
| Tamaños | 1280x720 al 150% /comedor/operador/ | PASA |  |
| Tamaños | 1280x720 al 150% /comedor/admin/ | PASA |  |
| Tamaños | 1280x720 al 150% /comedor/admin/cupos/ | PASA |  |
| Tamaños | 1280x720 al 150% /comedor/admin/analitica/ | PASA |  |
