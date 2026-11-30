# Batería de pruebas — La Burra UNI (tareas A1-B a A1-B4)

Fecha: 21-11-2026. Pruebas hechas sobre la copia compilada (`npm run build` → `out/`), servida desde una copia privada en los puertos 4860 a 4866. El navegador fue Microsoft Edge sin ventana, manejado con Playwright. Se vigiló la consola en cada caso; se descartaron solo los errores de red de las teselas que se bloquearon a propósito.

Resultado final: **36 casos de navegador (A 7 · B 15 · C 11 · D 1 · E 2), 36 PASA, 0 FALLA** (cada caso A contiene 3 vueltas del guion de 6 pasos), con la consola sin errores ni advertencias. A eso se suman 51 pruebas unitarias en verde.

## 1. Resultados por caso

### A. Guion de la demo, 3 vueltas seguidas con «Reiniciar demo» entre vueltas

Cada vuelta recorre seis pasos:

1. El estudiante elige SJL: se ve la Unidad 03 y el tiempo de llegada (ETA) va bajando.
2. El conductor reporta la falla.
3. El estudiante ve la unidad averiada, el aviso urgente y el siguiente bus (Unidad 04).
4. Transporte pasa la incidencia a revisión, asigna reemplazo, la resuelve y publica un aviso.
5. Los indicadores y el historial se actualizan.
6. «Reiniciar demo» vuelve todo a la semilla.

En cada tamaño de pantalla se revisa además, en las tres pantallas:

- que no aparezca «undefined», «NaN» ni «null»;
- que no haya desborde horizontal;
- que no haya textos recortados ni en las pantallas ni en el diálogo;
- que se vea el rótulo «SIMULACIÓN — no es GPS en vivo».

| Tamaño | Resultado |
|---|---|
| 390×844 (celular) | PASA |
| 1024×768 | PASA |
| 1280×720 | PASA |
| 1366×768 | PASA |
| 1920×1080 | PASA |
| Zoom 125 % (1366×768) | PASA |
| Zoom 150 % (1366×768) | PASA |

### B. Fuera de guion (1366×768)

| Caso | Resultado | Detalle |
|---|---|---|
| Doble clic y triple clic en las simulaciones | PASA | 1 desvío y 1 avería; ningún aviso de error |
| Cada botón 2–3 veces y en otro orden | PASA | 1 sola cancelación; el botón queda deshabilitado |
| Estudiante con la ruta cancelada | PASA | Muestra «Sin servicio disponible» |
| Resolver todo y volver a reportar (doble clic en «Confirmar») | PASA | Ningún error tras el éxito |
| F5 en cada ruta y con un diálogo abierto | PASA | El estado se conserva y el diálogo no reaparece solo |
| Atrás / Adelante del navegador | PASA | |
| Direcciones directas, incluida la oculta `/burra/admin/indicadores/` | PASA | La oculta redirige al Centro de control |
| «Reiniciar demo» con un diálogo abierto (Escape y `?reiniciar=1`) | PASA | Una avería nueva no abre el diálogo por sí sola |
| Pausar, reanudar y cambiar la velocidad 6 veces | PASA | En pausa el reloj no avanza |
| Simulación en «Rápido»: 90 s, y aparte 10 minutos reales | PASA | Las unidades dan la vuelta. En los 10 minutos hubo 20 muestras, sin valores no finitos y con la consola limpia |
| Perder y recuperar la señal (Unidad 03) | PASA | |
| Las 4 rutas y sus 8 paraderos cada una (32 paraderos) | PASA | Todos dan un ETA válido |
| Cambiar el tamaño de la ventana con el mapa abierto | PASA | |
| Cambiar de rol con el diálogo del conductor abierto | PASA | Cancelar no reporta nada |
| Pestaña en segundo plano 2 minutos | PASA | Ver «Lo que no se verificó» |

### C. Entorno

| Caso | Resultado | Detalle |
|---|---|---|
| Sin internet, a 390 y a 1366 | PASA | Se ven el trazado y los buses, aparece el aviso «Mapa base no disponible sin conexión» y el ETA se calcula |
| Red lenta (teselas con 4 s de retraso), a 390 y a 1366 | PASA | El aviso no parpadea |
| Datos guardados dañados: JSON corrupto, versión anterior, objeto vacío, ruta desconocida, texto vacío | PASA (5 casos) | |
| Navegador que no deja guardar (modo privado estricto) | PASA | |
| Dos ventanas a la vez | PASA | |

### D. Contenido

Se volcaron todos los textos visibles y se revisaron a mano la ortografía, las tildes y las etiquetas DEMO/SIMULACIÓN. Resultado: PASA, después de las correcciones de la sección 2.

### E. Pedidos del orquestador

| Caso | Resultado | Detalle |
|---|---|---|
| F5 inmediato tras cada acción (avería, en revisión, retraso, «Rápido»), con escrituras cada 3 s | PASA | Lo pendiente se guarda al recargar |
| Reinicio desde otra pestaña, y que después se anuncie el aviso nuevo | PASA | En la compilación anterior **FALLA** (no salía ningún anuncio). Se corrigió |

## 2. Lo que se corrigió (lo más grave primero)

1. **Doble clic.** Con doble clic en «Confirmar reporte de falla», en las simulaciones de Transporte, en «Publicar aviso» y en las acciones del diálogo «Gestionar incidencia», salía un aviso de éxito seguido de uno de error, o se creaban incidencias duplicadas. Ahora todas esas acciones usan `useAccionUnica` (una sola ejecución por clic) y se añadieron pruebas unitarias.
2. **Reinicio desde otra ventana.** Si otra ventana reiniciaba la demo, los avisos nuevos reutilizaban los mismos identificadores y el estudiante no recibía el anuncio «Aviso recibido». Ahora `AccionesBarra` detecta que el contador de identificadores baja y olvida los avisos ya vistos. Hay una prueba unitaria y otra en navegador (E2).
3. **Ruta guardada desconocida.** Una ruta guardada desconocida (datos viejos o dañados) rompía la pantalla del estudiante. Ahora se usa la primera ruta.
4. **Diálogo que se reabría solo.** Tras un reinicio, el diálogo «Gestionar incidencia» podía volver a abrirse solo, porque se reutilizaba el id de la incidencia. Corregido.
5. **Celular, «Gestionar incidencia».** El diálogo se salía 18 px por la derecha y cortaba el texto. Ahora encoge bien y se desplaza si no cabe en alto.
6. **Celular, títulos y botones.**
   - El título «Falla reportada — Transporte fue avisado (simulación)» se cortaba con «…».
   - En la rejilla de rutas, la ruta elegida (SJL) quedaba fuera de la vista; ahora la rejilla es de 2×2.
   - El botón «Paradero favorito» se salía de la tarjeta.
7. **Mapa.**
   - Al hacer zoom o cambiar el tamaño, los marcadores se deslizaban.
   - El aviso de «sin teselas» parpadeaba con la red lenta.
   - En el mapa de flota, las etiquetas se encimaban; ahora son compactas.
   - Se añadió el marcador de destino «UNI» en color granate.
   - El encuadre deja libre el botón «Ver ruta completa».
8. **Textos.**
   - Plurales corregidos: «1 unidad con incidencia», «1 detenida».
   - Se quitó el botón «Close» (en inglés) de los diálogos, que ya tienen «Cancelar» o «Cerrar».
   - Se quitaron los rótulos SIMULACIÓN duplicados.
   - Títulos nuevos: «Cabina de conductor», «Mapa de flota», «Tabla de unidades», «Historial de sesión».
   - La prioridad se muestra como texto y no como chip.
9. **Panel de simulación.** Los selectores «Ruta objetivo» y «Unidad objetivo» cortaban el nombre; ahora van uno debajo del otro en el escritorio.

Pruebas nuevas:
- 3 de pantalla: doble clic en Conductor, doble clic en Transporte y reinicio desde otra ventana.
- 1 de ida y vuelta con el almacén real: varias acciones, recarga y el mismo estado. Esta prueba falla si no se guarda lo pendiente al ocultar la página.

## 3. Lo que no se verificó

- **Pestaña en segundo plano de verdad.** Sin ventana, el navegador no frena los temporizadores de una pestaña oculta. Se probaron 2 minutos con otra pestaña al frente, pero hay que repetirlo en un navegador real.
- **Zoom real del navegador.** El zoom de 125 % y 150 % se imitó con la escala de pantalla, no con Ctrl + rueda.
- **Celulares reales.** Se usó la emulación táctil de 390×844; no se probó en un iPhone ni en un Android.
- **Chrome.** En A1-B solo se corrió Edge; en A1-B2 se repitió en Chrome (ver sección 6).
- **Unidades encimadas.** Corregido en A1-B2 (sección 6).
- **Unidad con ruta desconocida.** Corregido en A1-B2: se sanea al hidratar (sección 6).

## 4. Cambios pedidos fuera de `src/burra/ui`

- **`src/compartido/estado`:** no expone públicamente una forma de guardar ya lo pendiente (`volcarPendientes` es interna). Se pide exportarla para llamarla tras las acciones explícitas (reportar, resolver, simular). Así, otra ventana que recargue no verá durante 3 s el estado anterior.
- **`src/compartido/ui/dialog.tsx`:** el texto oculto del botón de cerrar dice «Close»; debería decir «Cerrar».
- **`src/compartido/ui/alert.tsx`:** `AlertTitle` lleva `line-clamp-1`, que corta los títulos largos en celular.
- **`MarcoPanel`:** en las capturas de página completa, el fondo de la barra lateral termina a los 768 px.
- **`src/burra/aplicacion`:**
  - `selectores.ruta(id)` lanza un error con un id desconocido; convendría devolver `undefined`.
  - `TIC_REAL_MS` y el factor «Rápido» no se exportan, por eso la interfaz repite 1000 ms y el límite `> 15`.
- **`src/burra/aplicacion/almacen.ts`:** la opción `guardarCadaMs: 3000` es del agente T0d y se conserva sin cambios. No va en este commit.

## 5. Capturas (`capturas_burra/`)

| Archivo | Contenido |
|---|---|
| 01, 02 | Estudiante en celular (pantalla visible y página completa) |
| 03, 04, 05 | Conductor en celular: inicio, confirmar y falla reportada |
| 06 | Estudiante después de la falla (U03 averiada, U04 como siguiente) |
| 07, 08, 09 | Transporte a 1366×768: mapa de flota, inicio y «Gestionar incidencia» |
| 10, 11 | Mapa sin conexión (celular y Transporte) |
| 12, 13 | Indicadores de flota tras fallas y simulaciones (1366×768 y celular) |
| 14 | Mapa de flota: M09 estacionada bajo su punto, sin tapar ni quedar tapada |
| 15 | Paraderos del estudiante con zona táctil de 44 px (celular) |

## 6. Segunda pasada (A1-B2, auditoría cruzada)

Copia compilada servida en los puertos 4867 a 4869. Edge y Chrome (`channel: "chrome"`), Playwright sin ventana.

### Hallazgos de la auditoría y lo hecho

| Hallazgo | ¿Real? | Corrección |
|---|---|---|
| Unidad con ruta desconocida o preferencias inválidas | Sí | `sanearEstado` al terminar cada hidratación: flota incoherente → semilla; ruta, paradero o favorito imposibles → se corrigen solo esos campos |
| Retraso o pérdida de señal sobre una unidad incompatible | Sí | El botón se desactiva y explica por qué («La Unidad 06 está «Sin señal»…»); el retraso ya no salta en silencio a otra unidad |
| «Asignar reemplazo» repetido | Sí | Asignado el reemplazo, el botón desaparece y se explica; la acción ignora un segundo intento |
| Paraderos de 15 px y Normal/Rápido de 36 px | Sí | Paraderos como marcador de 44×44 px (punto de 14 px); Normal/Rápido `min-h-11` |
| Oyentes del mapa reenganchados en cada tic | Sí | `eventHandlers`, `pathOptions` y el manejador de buses memorizados |
| Aislar la hora del reloj para no redibujar la pantalla | No como se plantea | Con el reloj en marcha los buses y el ETA cambian en el mismo tic; aislar la hora no evita ningún redibujado. Lo que sí costaba (reenganche de oyentes) se corrigió |
| Doble parada de tabulación en buses | Sí | El div interior ya no lleva `role`/`tabindex`; el nombre accesible va en el elemento que Leaflet hace enfocable (Enter selecciona) |
| Filas de la tabla sin teclado | Sí | Botón «Unidad N» con `aria-pressed` en la primera celda |
| Simulaciones sin `disabled` mientras están ocupadas | Sí | `disabled={*.ocupado}` en retraso, desvío y señal |
| «Guardar paradero» sin `useAccionUnica` | Sí | Envuelto |
| Filtros y selección de Transporte tras «Reiniciar demo» | Sí | Se limpian cuando bajan `siguienteId` o el reloj (aquí o desde otra ventana) |
| M09 tapada por U04 | Sí | En el mapa de flota las unidades estacionadas se dibujan bajo su punto y por debajo de las que circulan (M09 visible al 80 %) |

Además: las acciones explícitas llaman a `volcarPendientes` (T0f, `346878e`); el tic no. Un F5 justo después de una acción ya no espera 3 s.

### Batería F (casos nuevos, `f.cjs`)

| Caso | Edge | Chrome |
|---|---|---|
| Estado guardado corrupto ×3 (ruta de unidad, preferencias, paradero de otra ruta): ETA válido y cambio de paradero | PASA | PASA |
| Simulaciones sobre la 06 (sin señal) y la 09 (fuera de servicio) | PASA | PASA |
| «Asignar reemplazo» con doble clic espaciado (> 500 ms) | PASA | PASA |
| Filtros y selección se limpian al reiniciar (misma y otra ventana) + fila con teclado | PASA | PASA |
| Marcadores de bus: una parada de tabulación, Enter selecciona, M09 visible | PASA | PASA |
| Paraderos de 44 px en celular y el toque selecciona | PASA | PASA |
| Se pierde internet a mitad de sesión (ruta y zoom) | PASA | PASA |
| Ida y vuelta `/burra/estudiante/` → `/` → atrás: 1 temporizador | PASA | PASA |
| 15 ciclos Mapa/Horarios/Avisos: 1 mapa, 1 temporizador | PASA | PASA |
| F5 conserva el favorito y Reiniciar lo devuelve a la semilla | PASA | PASA |

### Baterías anteriores sobre la nueva compilación

| Batería | Edge | Chrome |
|---|---|---|
| A guion ×3 en 7 tamaños | 7/7 | 7/7 |
| B fuera de guion | 15/15 | 15/15 |
| C entorno (sin internet, red lenta, datos corruptos, modo privado, dos ventanas) | 11/11 | 11/11 |
| D volcado de textos | 1/1 | 1/1 |
| E F5 inmediato y reinicio desde otra pestaña | 2/2 | 2/2 |
| F casos nuevos | 12/12 | 12/12 |
| 10 minutos en «Rápido» con el mapa nuevo | PASA (20 muestras, 0 malas) | no se repitió |

Total A–F: 48/48 en Edge y 48/48 en Chrome, consola sin errores ni advertencias. Pruebas unitarias: `vitest src/burra src/compartido` 164/164.

Ajustes de los guiones (no de la app): los marcadores se buscan por `aria-label` en el elemento externo; E1 elige la Unidad 05 para el retraso (la 03 averiada ya no lo admite); B «pausar…» espera 1,5 s más porque el guardado del tic llega hasta ~4 s después de una acción; se ignora el aviso intencional de compartido «El navegador no permite guardar la demo» en modo privado.

### Pantalla de indicadores (T6, `2a6dd5c`)

Auditoría: selectores memorizados (sin objetos nuevos por render), sin temporizador propio, Recharts sin animación, sin NaN ni división entre cero (cuentas por estado mostrado; suman la flota), sello «Indicadores simulados» en cada bloque. Batería `t6.cjs`:

| Caso | Edge | Chrome |
|---|---|---|
| Carga a 1366×768 y 390×844 (sin desborde, sin recortes, 2 gráficos, sellos) | PASA | PASA |
| Tras avería, desvío, cancelación y señal desde el Centro de control | PASA | PASA |
| F5 y «Reiniciar demo» (incidencias abiertas vuelven a 0) | PASA | PASA |
| Reloj en «Rápido» 5 min (escritorio) y 1 min (celular): 1 temporizador, hora avanza, 0 muestras malas | PASA | PASA |

Se activó en `src/compartido/rutasVisibles.ts` (`/burra/admin/indicadores/`: `true`) y se ajustó su prueba.

### Lo que no se verificó en A1-B2

- Celular y pestaña en segundo plano reales, zoom real del navegador (igual que en A1-B).
- Dos ventanas de Transporte abiertas a la vez: las pantallas de Transporte no se sincronizan entre ventanas (`sincronizarVentanas: false`) y la última que guarda gana. Es diseño previo, no se cambió.

## 7. Tarea A1-B3 (auditoría cruzada sobre `b46b95f` y hallazgos de la batería final)

Compilación final (con el arreglo de Enter) servida desde copias privadas con un servidor estático de Python en los puertos 4876 (Edge y corrida de 10 minutos) y 4877 (Chrome); `serve` se había caído por demasiados archivos abiertos. Todas las pruebas sin ventana (headless) en Edge y Chrome.

| Hallazgo | Corrección | Prueba |
|---|---|---|
| IMPORTANTE: el rótulo fijo y el orden quedaban pegados al paradero anterior | Un solo marcador por paradero (icono y orden según la selección); el rótulo se remonta con una clave por estado | F11: 3 cambios por el mapa + 3 por el selector + «Ver ruta completa»: siempre un solo rótulo fijo y es el del paradero elegido (antes fallaba) |
| «Simular retraso» activo en una ruta cancelada | Desactivado, con «La ruta de la Unidad N está sin servicio: el retraso solo se simula en una ruta activa…» | F13 y prueba unitaria |
| Redacción de las explicaciones | «La Unidad N figura como «…»: el retraso solo se simula en una unidad en ruta…» y «La Unidad N no está en servicio, así que no se simula su pérdida de señal…» | F2 y pruebas unitarias |
| Estado en masculino («Averiado») frente a «Averiada» en la cabina | Estados en femenino en todas las pantallas: «Averiada», «Retrasada», «Detenida» (los demás ya eran neutros) | F14: Transporte, Conductor y nombre accesible del marcador; prueba unitaria |
| Indicadores: «33%» sobre barra vacía en ruta cancelada | El rótulo dice «Sin servicio» | F13 |
| Zoom y créditos del mapa en inglés | Botones «Acercar»/«Alejar»; crédito «Leaflet» sin bandera ni título en inglés | F12 (Estudiante y Transporte) |
| Bordes: `null` en la flota; reemplazo con unidad inexistente | El saneamiento vuelve a la semilla con un `null`; un reemplazo inexistente se borra (la incidencia queda sin reemplazo) | F1 (2 casos nuevos) y 2 pruebas unitarias |
| Hallazgo propio: Enter sobre un marcador enfocado (bus o paradero) no hacía nada; Leaflet lo hace enfocable pero no convierte Enter en clic (la prueba F5 de A1-B2 daba un falso positivo) | Enter o Espacio sobre el marcador lo eligen | F5 reforzado: Enter en el marcador de la Unidad 05 la selecciona y Enter en «San Martín» lo elige |
| Menor 4: paraderos vecinos superpuestos con el mapa alejado | Gana el paradero más cercano al punto tocado (dentro de 22 px); con teclado se elige el paradero enfocado | F15 (celular, Carabayllo: Pascana y Belaúnde, a 4 px) |

Resultados en la compilación final:

| Batería | Edge | Chrome |
|---|---|---|
| A–D (guion, consola, privado, rendimiento) | 34/34 | 34/34 |
| E | 2/2 | 2/2 |
| F (19 casos, con F11–F15 nuevos) | 19/19 | 19/19 |
| T6 Indicadores | 8/8 | 8/8 |
| 10 minutos en «Rápido» | PASA (20 muestras, 0 malas) | — |

Verificación de código: eslint de `src/burra`, `npx vitest run` completo (247/247), `next typegen` + `tsc` y `npm run build` limpios.

### Lo que no se verificó en A1-B3

- Celular, toque y zoom reales (el toque se simuló con Playwright).
- El guion impreso (`docs/GUION_DEMO.md`) no se tocó: ya dice «Averiada» en el paso 4; las notas que pide la auditoría (Menor 1) quedan para quien lleve el guion.

## 8. Tarea A1-B4 (auditoría cruzada sobre `c17593b`)

Cada hallazgo importante se reprodujo primero en la compilación de `c17593b` (sin ventana, Edge).

| Hallazgo | ¿Se reprodujo? | Corrección | Prueba |
|---|---|---|---|
| IMPORTANTE 1: el rótulo del paradero elegido se cerraba al perder el foco | Sí: tras elegir con Enter o clic y luego «Ver ruta completa», clic en el fondo o Tab, el mapa quedaba sin rótulo (y una vez con el del paradero anterior) | Solo el paradero elegido lleva rótulo, siempre fijo; los demás muestran su nombre al pasar el ratón (`title`) | F16: clic y Enter × 3 formas de quitar el foco: el rótulo sigue y nunca hay dos |
| IMPORTANTE 2: Espacio sobre un marcador desplazaba la página | Sí: en Transporte, Espacio sobre la Unidad 05 bajó la página de 565 a 1090 px | Se escucha `keydown` y se cancela la acción del navegador en Enter y Espacio | F17: Estudiante y Transporte, Espacio y Enter: sin desplazamiento y con selección |
| Hallazgo propio al reproducir: un clic con ratón sobre un paradero o unidad podía perderse | Sí: con el mapa no del todo visible en el panel, Leaflet enfocaba el mapa al pulsar, el panel se desplazaba 39 px antes de soltar y el clic caía fuera (F11 no lo detectaba porque no comprobaba que el clic cambiara el paradero) | Se apagó el manejador de teclado del mapa de Leaflet (flechas y +/−); los marcadores siguen con Tab y Enter y el zoom con «Acercar»/«Alejar» | F11 reforzado: cada clic en el mapa debe cambiar el paradero |
| MENOR 1: «2 de 3 unidades en ruta» junto a «Sin servicio» | — | En ruta cancelada: «Servicio suspendido (3 unidades asignadas)» | F13 |
| MENOR 2: elementos nulos en incidencias o avisos | — | El saneamiento los descarta | Prueba unitaria nueva |

Resultados en la compilación final (servidor estático de Python, puertos 4884 y 4885):

| Batería | Edge | Chrome |
|---|---|---|
| A–D | 34/34 | 34/34 |
| E | 2/2 | 2/2 |
| F (21 casos, con F16 y F17 nuevos) | 21/21 | 21/21 |
| T6 Indicadores | 8/8 | 8/8 |
| 10 minutos en «Rápido» | PASA (20 muestras, 0 malas) | — |

Verificación de código: eslint de `src/burra`, `npx vitest run` completo (248/248), `next typegen` + `tsc` y `npm run build` limpios.

No verificado: ratón, teclado y celular reales (todo con Playwright sin ventana).

## 9. Tarea O1-B (observaciones de interfaz del revisor)

Antes de cambiar nada se tomaron capturas sin ventana del estado de `antes_observaciones_erick` (1366×768, 1280×720 y 390×844) y se comprobó cada letra:

| Letra | Estado previo | Lo hecho | Caso nuevo (`o.cjs`) |
|---|---|---|---|
| A. Información de la unidad sobre el mapa | Se mostraba debajo del mapa | Ventana sobre la unidad (`VentanaBusMapa`), en el mapa del estudiante y en el de Transporte: unidad, estado, ruta y sentido, próximo paradero y tiempo estimado (en Transporte, además, la última señal simulada). Sigue a la unidad, una sola a la vez, se cierra con su botón, con Escape, al tocar el fondo del mapa o al elegir otro paradero, ruta, pestaña o «Reiniciar demo». Se coloca arriba o abajo de la unidad sin tapar «Acercar»/«Alejar» ni la unidad, siempre dentro del mapa; se oculta si la unidad sale del encuadre. Abierta con teclado, el foco entra en ella; Escape lo devuelve a la unidad | A1 (×3 tamaños y Transporte a 390), A2, A3, A4 |
| B. «Próximos paraderos» | Lista sin límite de alto | Alto máximo con barra; la lista es enfocable y el paradero elegido queda a la vista | B1 |
| C. Horarios | Una sola salida | Cuatro salidas de ida y tres de retorno por ruta, rotuladas «Confirmada» (la primera de ida) o «Referencial» | C1 |
| D. Avisos arriba a la derecha | Contador en la pestaña Avisos y mensaje que desaparecía solo | Campana arriba a la derecha con el contador; el aviso nuevo queda como notificación bajo la cabecera hasta cerrarla o abrir la lista | D1 (×2 tamaños), D2 |
| E. Cancelación visible | Solo el mensaje de confirmación | Además: trazado rojo discontinuo con el rótulo «Ruta cancelada» aunque no sea la ruta elegida o filtrada, y el botón de la ruta lo indica. Vuelve a su color al resolver o reiniciar | E1 |

Ajuste en baterías anteriores: E2 (`e.cjs`) busca ahora la notificación (`[data-aviso-nuevo]`) en lugar del mensaje efímero.

Resultados (servidor `scripts/servir-demo.mjs`, puerto 4991, sin ventana):

| Prueba | Resultado |
|---|---|
| Batería O en Edge (13 casos) | 11/13 en la última pasada completa; las 2 fallas (A1 a 1280 y 1366) eran roces de menos de 1 px con la etiqueta, el caso se ajustó y A1 pasó 4/4 en Chrome |
| Batería completa (A–D, E, F, T6, O) en Edge y Chrome y 10 minutos en «Rápido» | **No corrida**: el sistema la detuvo por falta de memoria al empezar |
| `npx vitest run` | 258/258 |
| `npm run lint`, `tsc`, `npm run build` | limpios |

No verificado: la batería completa en ambos navegadores y los 10 minutos; lectores de pantalla reales; celular, toque y ratón reales.

### O1-B2 (auditoría cruzada sobre `fb6a53e` y batería completa)

Cada hallazgo se reprodujo antes de corregirlo (prueba unitaria que fallaba sin el arreglo y pasa con él):

| Hallazgo | Lo hecho | Caso |
|---|---|---|
| I1. La ventana seguía abierta al cambiar «Tu paradero» (estudiante) o «Filtrar por ruta» (Transporte) | Ambos cambios cierran la ventana | unitaria + O A6 |
| I2. Los avisos pendientes contaban avisos de otras rutas y abrir la lista los daba por vistos todos | Pendientes y «vistos» solo de la ruta del estudiante; abrir «Avisos» atiende solo los visibles | unitaria + O D3 |
| I3. El cierre al tocar el mapa se volvía a registrar en cada dibujo | Manejador estable (`useMemo`) | unitaria (`CerrarVentanaAlTocarMapa.test.tsx`) |
| M1. «Reiniciar demo» antes del primer paso no cerraba la ventana ni limpiaba filtros | Contador de reinicios compartido; estudiante y Transporte cierran y limpian al cambiar | unitaria |
| M2. El paradero largo se cortaba con «…» | Se parte en líneas | unitaria |
| M3. Abrir otra unidad con teclado no movía el foco | El foco entra en la ventana en cada apertura con teclado | unitaria |

Otros cambios: «Última señal» solo en la ventana de Transporte; el subtítulo ya no repite «Bus ·»; la ventana se coloca más cerca de la unidad (aire mínimo de 4 px con su etiqueta, sin cruzarla) y se oculta cuando el centro de la unidad sale del mapa (O A5: se arrastra el mapa hasta sacar la unidad y vuelve con «Ver ruta completa»). A1 exige ahora al menos 2 px entre ventana y etiqueta y guarda la captura del momento más cercano (`O_A1_mas_cerca_*`) a 1366, 1280 y 390.

Ajustes de pruebas: E2 espera 3,5 s tras reportar la falla antes de cambiar de pestaña. Sin esa espera la falla se pierde por una carrera entre dos pestañas que ya existía en `antes_observaciones_erick` (se reprodujo allí); no es de esta tarea y queda anotada. F16 toca la parte visible del paradero cuando una unidad pasa justo encima (antes el clic caía sobre la unidad).

Observaciones que quedan: el rótulo del paradero elegido («Los Postes») puede tapar la etiqueta de una unidad; a 390 la ventana puede tapar en parte «Ver ruta completa» (peso bajo a propósito para no alejarla de la unidad).

Resultados sobre el código de este commit (compilación estática servida con `scripts/servir-demo.mjs --sin-navegador`, puerto 4991, Edge sin ventana, una prueba a la vez):

| Prueba | Resultado |
|---|---|
| A–D (`bateria.cjs todo msedge`) | 34/34 |
| E (`e.cjs`) | 2/2 |
| F (`f.cjs msedge`) | 21/21 (en la primera pasada F16 falló 1/21 por el clic tapado por la unidad; tras ajustar el caso, F completa 21/21) |
| T6 (`t6.cjs msedge`) | 8/8 |
| O (`o.cjs msedge`, 16 casos con A5, A6 y D3) | 16/16 |
| `npx vitest run` | 273/273 (45 archivos) |
| `npm run lint`, `npx tsc --noEmit`, `npm run build` | limpios |

La batería queda en `capturas_burra/bateria/` sin rutas de este equipo: Playwright se toma de `PLAYWRIGHT` (ruta del paquete) o del instalado junto al proyecto; `BASE`, `CANAL` y `SALIDA` como en `correr.cjs`.

Pendiente para la pasada final del conjunto: la batería completa en Chrome (A–D, E, F, T6, O) y los 10 minutos en «Rápido» (`diezmin.cjs`); no se corrieron en esta tarea por el plazo. Tampoco se verificaron lectores de pantalla reales ni celular, toque y ratón reales; I3 solo tiene prueba unitaria.
