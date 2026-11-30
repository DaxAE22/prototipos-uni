# Batería final V1 — integración y «nada falla» (Comedor UNI y La Burra UNI)

**Fecha:** 21-11-2026 · **Demo:** lunes 23-11 · **Navegadores:** Edge 158.0.4370.33 y Chrome 157.0.8103.80 (Playwright, sin ventana)
**Construcción probada:** `da0ed48` («A1-B4:», HEAD `beb5ef9`; desde `c17593b` solo cambió `src/burra`).

## 1. Veredicto global

**APTA PARA PUBLICAR** — ninguna FALLA abierta sobre la compilación de `da0ed48`.

| Módulo | Veredicto | Casos |
|---|---|---|
| Integración | PASA | lint 0, vitest 248/248, typegen, tsc 0, build |
| Comedor UNI | PASA | batería 166/166 Edge y Chrome; guion 4 × 42/42 (src del Comedor sin cambios desde `c17593b`) + vuelta presentador sobre `da0ed48` |
| La Burra UNI | PASA | batería 65/65 Edge y Chrome + 10 min en «Rápido» (20 muestras, 0 malas); guion 4 × 36/36; arrastre sobre marcador PASA Edge y Chrome |
| Huecos §3 | PASA | 15/15 Edge y Chrome sobre da0ed48 |
| Lanzador | PASA (solo `--sin-navegador`) | ver §2 |

## 2. Resultados por bloque

| Bloque | Resultado |
|---|---|
| 1. Integración (lint, vitest, `next typegen`, `tsc --noEmit`, build) | Sobre da0ed48: lint 0; vitest 248/248; typegen ok; tsc 0; build ok. Sobre 1e08a16: lint 0; vitest 243/243; typegen ok; tsc 0; build ok. Sobre c17593b: lint 0; typegen ok; tsc 0; build ok; vitest 247/247 tras ajustar un umbral de tiempo en `p1.test.ts` (ver §6). |
| 2. Batería Comedor | 1e08a16: Edge 166/166 · Chrome 166/166. c17593b: Edge 166/166 · Chrome 166/166 (tras arreglar una espera del guion de prueba, ver §6). |
| 3. Batería La Burra (repetible, en `docs/revision/capturas_burra/bateria/`) | Sobre da0ed48: Edge 65/65 PASA + 10 min en «Rápido» PASA · Chrome 65/65 PASA (A–D 34 + E 2 + F 21 + T6 8). Antes (1e08a16): 56/56. |
| 4. Guion literal | La Burra sobre da0ed48: 3 vueltas a 1366×768 y 1280×720, Edge y Chrome: 4 × 36/36 PASA. Vuelta a ritmo presentador de ambas apps sobre da0ed48: 26/26 PASA. Comedor sobre c17593b: 3 vueltas a 1366×768 y 1280×720, Edge y Chrome: 4 × 42/42 PASA. Sobre 1e08a16, ambas apps: 3 vueltas por app a 1366×768 y 1280×720, Edge y Chrome: 4 × 78/78 PASA. Una vuelta desde el lanzador (127.0.0.1:4723): 26/26 PASA. Ritmo presentador: Comedor 141 s, La Burra 132 s (cabe en 4–5 min por app con introducción y preguntas). |
| 5. Huecos §3 | 1e08a16: 14/15 (FALLA H15, «Zoom in»/«Zoom out» en inglés). c17593b: 15/15 en Edge y en Chrome (los botones del mapa dicen «Acercar»/«Alejar»). |
| 6. Lanzador | Solo con `--sin-navegador` (por orden del usuario): sirve en 4723 con cabecera `X-Demo-UNI`; segunda ejecución con la demo abierta → «La demo ya estaba abierta…», código 0; 404 propio; sin internet (H9, H10) PASA contra 4723. La apertura real del navegador queda como casilla del ensayo del presentador. |
| 7. Capturas finales | `docs/revision/capturas_finales/`: 17 pantallas a 1366×768 y 5 de estudiante a 390×844, sin errores de consola (da0ed48). |
| 8. Arrastre del mapa empezando sobre un marcador | `arrastre_marcador.cjs`, Edge y Chrome PASA: el mapa se mueve, el paradero elegido no cambia, no se selecciona la unidad ni se abre ningún diálogo, sin errores de consola. |

## 3. Cobertura de huecos de PLAN_DEMO_SIN_FALLOS §3

| Caso | Dónde | Edge | Chrome |
|---|---|---|---|
| Portada y paso entre módulos | huecos H1 | PASA | PASA |
| Rutas visibles por dirección y con F5 (13 rutas, con título) | H2 | PASA | PASA |
| 404 (6 direcciones, salida a la portada) | H3 | PASA | PASA |
| Pantalla oculta | H4 — no queda ninguna: las 10 están visibles en `rutasVisibles.ts` | PASA | PASA |
| Atrás / Adelante cruzando módulos | H5 | PASA | PASA |
| Dos ventanas (módulos distintos, reinicio en una) | H6 | PASA | PASA |
| Ventana privada / incógnito | H7 (contexto sin datos = perfil vacío) | PASA | PASA |
| Datos viejos y corruptos en los dos módulos (4 combinaciones) | H8 | PASA | PASA |
| Sin internet desde el arranque | H9 (también contra el lanzador en 4723) | PASA | PASA |
| Corte de internet a mitad | H10 (también contra 4723) | PASA | PASA |
| Red lenta (3G: teselas a 2,5 s) | H11 | PASA | PASA |
| Zoom real 125 % y 150 % | H13: viewport CSS 1093×614 y 911×512 con escala 1,25 y 1,5 (equivale al zoom del navegador en una pantalla 1366×768); 10 pantallas sin desborde ni basura | PASA | PASA |
| Pestaña en segundo plano 2 min | H14 sin ventana (Playwright la informa «visible») + prueba real con Edge de verdad por CDP: visible → oculta 2 min → visible, el reloj siguió (15 min simulados, más lento por la limitación de temporizadores en segundo plano), sin errores ni basura | PASA (manual, 1 vez) | no repetido |
| 10 min en «Rápido» | `correr.cjs --con-diez-minutos` (da0ed48): 20 muestras, 0 malas | PASA | — |
| Comedor al tope (4 turnos a 1000, servicio a 2000) y dos pestañas | H12 | PASA | PASA |
| §3D contenido de cada pantalla | H15 + lectura manual de `textos_todas_las_pantallas.txt` | PASA en c17593b y da0ed48 (FALLA en 1e08a16: Zoom in/out) | PASA en c17593b y da0ed48 |

## 4. Guion literal paso a paso

Comedor (pasos 1–11, más salidas de emergencia y pantallas adicionales): todos PASA con las cifras exactas del guion en las 13 vueltas: 120/321/59 → 121/320/59 → 121/320/59 → 122/320/58; Administración 500/320/122/58/0/0, «Digital 91 · Conv. 31», «24% servido · 88% comprometido»; vencimiento 319/59/1 con aviso «Reserva R-000353 vencida: 1 ración liberada»; «Disponibles tras el cierre: 0».

La Burra (pasos 1–10, más salidas de emergencia): todos PASA con el guion corregido: «Llega en 7 min» → «Pausar» en 6 min (reloj quieto, botón «Reproducir»); paso 5 «Unidad 04» «Llega en 17 min», Avisos 2, pausa conservada; paso 7 5 / 1 / «1 / 1» / 14 y 9 marcadores; pasos 8–10 con «Unidad 09 (Minibús · San Juan de Lurigancho)» y «Reemplazo: Unidad 09».

Salidas de emergencia (en cada vuelta): F5 conserva el estado; `?reiniciar=1` vuelve a la semilla (Comedor 60 disponibles; La Burra 06:40 y reloj en marcha); botón «Reiniciar demo» con aviso «Demo reiniciada».

## 5. Cambios hechos al guion (`docs/GUION_DEMO.md`) y a la lista previa

1. **La Burra, reloj 15×:** sin pausa, la Unidad 03 pasa por Los Postes a los ~30 s y a los ~2 min la tarjeta dice «Ya pasó por tu paradero»; las cifras de los pasos 1, 2 y 5 nunca coincidían a ritmo de presentador (se midió «Llega en 3 min» en el paso 5 en lugar de ~18). Ahora: paso 1 pulsa «Pausar» a los 5 s; aviso de que el reinicio de La Burra se hace al empezar la Parte 2 (el reloj corre aunque su pestaña esté detrás).
2. **Paso 5:** la cifra queda entre «Llega en 17 min» y «Llega en 19 min» según el segundo exacto de la pausa (medido 17 en las 4 pasadas finales).
3. **Paso 2:** la U06 de Villa El Salvador se ve en gris, sin rótulo escrito «Sin señal»; la tarjeta puede decir «Ya pasó por tu paradero».
4. **Paso 7:** «Indicadores» visible en el menú de Transporte.
5. **Qué NO tocar (La Burra):** la Unidad 09 queda pegada a la 03 y la 04 en la vista general (antes decía que compartía punto con la 04); tras la avería, «Simular retraso» y «Simular pérdida de señal» se desactivan hasta elegir otra «Unidad objetivo» (p. ej. Unidad 04); la pausa sigue activa hasta «Reproducir» o «Reiniciar demo».
6. **Comedor, paso 7 y Qué NO tocar:** se quitó la alternativa «usar dos veces «Usar carnet demo»»: ese botón lee el carnet 20260128J (otro estudiante) y cambia los contadores; se indica volver a escribir 20260001B.
7. **Comedor, paso 10:** texto exacto del aviso «Reserva R-000353 vencida: 1 ración liberada».
8. **Plan B sin enlace público ni video (decisión de César, 21-11):** se quitaron del guion y de la lista los huecos «enlace público» y «video de respaldo»; la salida de emergencia final es volver a lanzar `iniciar_demo.bat`.
9. **Lista previa:** pausar La Burra tras comprobarla y reiniciarla al empezar la Parte 2; la apertura real con `iniciar_demo.bat` y la pestaña en segundo plano quedan como casillas del ensayo del presentador.
10. **Mapa de La Burra (A1-B4):** en «Qué NO tocar» se añadió que el mapa se mueve con el ratón (`«Acercar»`/`«Alejar»`, rueda, arrastrar), que las flechas y `+`/`−` no hacen nada, que se elige un paradero con un clic (solo el elegido lleva rótulo fijo; los demás muestran su nombre al pasar el ratón), y que no se use «Simular cancelación» durante el guion (la ruta pasa a «Sin servicio» y en Indicadores a «Servicio suspendido (3 unidades asignadas)», comprobado). El guion literal no usa ninguna tecla sobre el mapa: solo clics.

## 6. Fallas y estado

| Falla | Dónde | Estado |
|---|---|---|
| Guion de La Burra no coincidía con la app (reloj 15×) | `docs/GUION_DEMO.md` | Corregida (§5) y verificada en 13 vueltas. |
| Guion del Comedor: alternativa «Usar carnet demo» incorrecta | `docs/GUION_DEMO.md` | Corregida. |
| «Zoom in» / «Zoom out» en inglés en los mapas de La Burra | `src/burra` (no se toca) | Corregida por su dueño en A1-B3 («Acercar»/«Alejar»); H15 PASA. |
| Observación: «Averiado» en Transporte frente a «Averiada» en conductor | `src/burra` | Corregida en A1-B3 (estados en femenino). |
| Batería Comedor en Chrome: 3 FALLA en A1-C4 una vez (no reproducible) | `bateria_comedor.cjs`: esperaba el texto «Centro de control», que también está en el menú de Espera, y pulsaba «Simular vencimiento» antes de cambiar de pantalla | Arreglada la espera (dirección + título); 166/166 en Edge y Chrome. No era fallo de la app. |
| `p1.test.ts` (Comedor): umbral de 400 ms fallaba con la suite en paralelo (500–700 ms por carga del equipo; en serie pasa) | `src/comedor/aplicacion/pruebas/p1.test.ts` | Umbral a 1500 ms con comentario; 247/247 dos veces en paralelo. No es fallo de la app. |
| Ventana de Edge repetida en la pantalla principal durante la prueba H14 | scripts de V1 | Causa y arreglo en §7. |

## 7. Ventana repetida en la pantalla principal (H14)

Causa: para comprobar una pestaña realmente oculta lancé Edge a mano con ventana (`--start-maximized`) y lo traje al frente con la API de Windows varias veces; cada reintento abría otra ventana maximizada en la pantalla principal y le quitaba el foco al usuario, y el guion cerraba solo el PID del lanzador, no todos los procesos de Edge. Arreglo: `fondo_real.mjs` ahora es sin ventana por defecto; la ventana visible exige `--con-ventana` y va a la pantalla secundaria (x=-1900, 1280×720, sin maximizar ni robar el foco), con cierre garantizado (`finally` + tiempo máximo) de todos los procesos de su perfil temporal. `guion_literal.cjs` y `huecos_v1.cjs` con `--con-ventana` también abren solo en la pantalla secundaria. Tras cada prueba se comprobó que no quedaba ningún Edge con perfil `edge_h14_*`.

## 8. Construcción final y veredicto

Commit `da0ed48` («A1-B4: rótulo fijo estable, teclado sin desplazar y clic fiable en el mapa»), compilado sobre HEAD `beb5ef9` y servido desde una copia de `out` en 127.0.0.1:4973. Desde `c17593b` solo cambiaron 5 archivos de `src/burra`, así que los resultados del Comedor sobre `c17593b` siguen valiendo para esta compilación.

- Integración: lint 0, vitest 248/248, typegen, tsc 0, build ok.
- La Burra: batería 65/65 en Edge con los 10 minutos en «Rápido» y 65/65 en Chrome; guion literal 4 × 36/36; arrastre sobre marcador PASA.
- Huecos: H15 PASA en Edge y Chrome; pasada completa H1–H15: 15/15 en Edge y 15/15 en Chrome.
- Capturas finales regeneradas (22 PNG).

Veredicto: **APTA PARA PUBLICAR**.

## 9. Lo que NO se verificó

- Apertura real del navegador con `iniciar_demo.bat` (retirada por el usuario): casilla del ensayo.
- Pestaña oculta de verdad de forma repetible: solo una corrida manual válida; sin ventana y en la pantalla secundaria `fondo_real.mjs` informa «no verificado» (la pestaña no llega a ocultarse). Casilla del ensayo.
- Zoom con Ctrl + rueda en un navegador real: se emuló con viewport y escala equivalentes.
- Proyector, Wi-Fi real cortado (se simuló bloqueando la red en el navegador), Firefox y Safari, equipo distinto a esta laptop.
- Ortografía: lectura manual del volcado de textos, sin corrector automático.

## 10. Un comando por batería

Servir una copia: `node scripts/servir-demo.mjs --puerto 4970 --raiz <copia de out> --sin-navegador`

- Integración: `npm run lint && npx vitest run && npx next typegen && npx tsc --noEmit && npm run build`
- Comedor: `CANAL=msedge node docs/revision/capturas_comedor/bateria_comedor.cjs http://127.0.0.1:4970 <carpetaCapturas> <salida.json>` (y `CANAL=chrome`)
- La Burra: `node docs/revision/capturas_burra/bateria/correr.cjs http://127.0.0.1:4970 msedge --con-diez-minutos` (y `chrome`)
- Guion literal: `node docs/revision/guion/guion_literal.cjs http://127.0.0.1:4970 --canal msedge --vueltas 3 --ancho 1366 --alto 768` (también `--ancho 1280 --alto 720`, `--canal chrome`, `--ritmo presentador`)
- Huecos §3: `node docs/revision/huecos/huecos_v1.cjs http://127.0.0.1:4970 msedge` (y `chrome`); pestaña oculta real: `node docs/revision/huecos/fondo_real.mjs http://127.0.0.1:4970 120`; arrastre sobre marcador: `node docs/revision/huecos/arrastre_marcador.cjs http://127.0.0.1:4970 msedge` (y `chrome`)
- Capturas finales: `node docs/revision/capturas_finales/capturas_finales.cjs http://127.0.0.1:4970`
