# Batería final V3: portal único (U1) en navegador

**Fecha:** 22-11-2026 · **Demo:** lunes 23-11 · **Navegadores:** Edge 158.0.4370.33 y Chrome (Playwright 1.65.1, sin ventana).
**Compilación probada:** código de `3ec67de` («U1:») más los ajustes de diseño de esta ronda (§3). Se sirvió con `scripts/servir-demo.mjs --sin-navegador` desde una copia de `out/`. Se corrió un solo navegador a la vez.
**Alcance:** se recortó por orden del supervisor para entregar esta noche. La §2 dice qué se corrió completo y qué no.

## 1. Veredicto

**APTA PARA PRESENTAR.** No queda ninguna FALLA abierta en lo que se corrió.

| Bloque | Resultado |
|---|---|
| Integración | `npx vitest run` 47 archivos / 279 pruebas, `npm run lint` 0, `npx tsc --noEmit` 0, `npm run build` sin errores (`out/` final compilado) |
| Portal (nuevo, `portal/bateria_portal.cjs`) | Edge 33/33, Chrome 33/33 |
| Comedor UNI (`capturas_comedor/bateria_comedor.cjs`) | Edge 179/179, Chrome 179/179 |
| La Burra UNI | **No corrida** (ver §2) |
| Guion literal, Parte 0 · Portal | 1366×768, 3 vueltas, Edge: 12/12 |
| Capturas finales | 7 capturas `portal_*` sin errores de consola |

## 2. Qué se corrió completo y qué no

- **Completo:** batería del portal en Edge y en Chrome; batería del Comedor en Edge y en Chrome (los 179 casos, sobre la compilación con el portal nuevo).
- **No corrido:**
  - La batería de La Burra: se lanzó en Edge y se detuvo a mitad de la parte A por el recorte de alcance, sin resultados. No se corrió en Chrome. U1 no toca `src/burra/**`; solo cambia el texto del enlace de regreso de la barra («Otras demos» → «Portal»). La batería del portal comprueba ese enlace en Conductor, Estudiante y Transporte, y la ida y vuelta portal → La Burra → portal.
  - El guion literal completo (Comedor y La Burra) en Edge y Chrome: solo se corrió la Parte 0 · Portal, en Edge. El script ya incluye la Parte 0 antes de cada vuelta del Comedor (`--app ambas`).
  - El lanzador `iniciar_demo.bat` y una pestaña oculta de verdad (con ventana).

## 3. Batería del portal: qué comprueba

| Grupo | Qué comprueba |
|---|---|
| P1 | Título, sesión de demostración y las cuatro tarjetas en orden, con su destino, distintivo y botón |
| P2 | Cada tarjeta abre su destino y se vuelve al portal |
| P3 | Fichas: distintivo, tres bloques, recuadro solo en INTRALU, `target="_blank"` y `rel="noopener noreferrer"` |
| P4 | Sin red, las tres pantallas se ven completas. «Abrir el sitio actual» abre otra pestaña (de error) y la ficha no cambia |
| P5 | El enlace «Portal» de las seis pantallas de rol lleva a `/` y ya no dice «Otras demos» |
| P6 | Ida y vuelta encadenada |
| P7 | 1366×768, 1280×720 y 390×844: sin desborde horizontal, sin texto cortado, sin peticiones externas. Rejilla 2×2 con tarjetas de igual altura y botones alineados; a 1366×768 la cuarta tarjeta termina en 764 px |
| P8 | Teclado: Tab recorre las cuatro tarjetas en orden con foco visible y Enter abre; «Volver al portal» y «Abrir el sitio actual» también tienen foco visible |
| P9 | F5 y `?reiniciar=1` (en `/`, y en el Comedor y La Burra abiertos desde el portal) |
| P10 | 404 propio con código 404 y «Volver a la portada» |

Todos los casos exigen consola limpia. Solo se ignora la línea del navegador que anota el código 404 de la página pedida en P10.

## 4. Defectos de U1 encontrados y corregidos

**A 1366×768 la portada no entraba en pantalla.** La segunda fila de tarjetas terminaba en 981 px, 213 px por debajo del borde, y los botones «Abrir demo» no se veían sin desplazar.

Ajustes, solo de espaciado y sin elementos nuevos:
- Título a la escala de la marca (`text-titulo-xl`, en vez de 3rem fuera de escala).
- Bajada en una línea.
- Banda granate, franja de sesión y tarjetas más compactas (`p-5`, `gap-3`, separación de rejilla 16 px).

Resultado: termina en 764 px. Las fichas también se ajustaron (`pt-6`, `gap-6`, `pb-10`) y entran en 768 px.

Archivos: `src/app/page.tsx`, `src/compartido/componentes/CabeceraPortal.tsx` y `src/app/integracion/FichaIntegracion.tsx`.

No hizo falta tocar ningún caso de las baterías anteriores: ninguno dependía de textos de la portada antigua.

## 5. Observaciones abiertas (no bloquean)

- **1280×720:** los botones de la segunda fila quedan 23 px por debajo del borde. Con las barras del navegador visibles pasa lo mismo a 1366×768. La lista de verificación pide `F11` o bajar con la rueda.
- **390 px:** en las tarjetas del Comedor y de La Burra el botón baja a otra línea, porque el pie es más largo; en las de integración queda al lado.
- **404:** el texto dice «Desde la portada puedes abrir el Comedor UNI o La Burra UNI». Sigue siendo cierto; no se cambió porque no es un archivo de U1.
- **Captura antigua:** `capturas_finales/portada_1366.png` se reemplazó por la portada nueva.

## 6. Guion y lista

- **`docs/GUION_DEMO.md`:** nueva «Parte 0 · Portal UNI (1 minuto)», con los pasos P1 a P4: portal, ficha de INTRALU, ficha de Mesa de Partes, «Cómo se unen» y «Abrir demo» del Comedor. Usa los textos exactos de la app. Incluye «Qué NO tocar» («Abrir el sitio actual») y la respuesta 4 del jurado.
- **`docs/LISTA_VERIFICACION_PREVIA.md`:** la pestaña 1 queda en el portal, no se usa `?reiniciar=1` en el portal después de pausar La Burra, `F11` para ver las cuatro tarjetas, y el ensayo del portal.
