# Batería final V2: después de las observaciones del revisor (Comedor UNI y La Burra UNI)

**Fecha:** 22-11-2026 · **Demo:** lunes 23-11 · **Navegadores:** Edge 158.0.4370.33 y Chrome 157.0.8103.80 (Playwright 1.65.1, sin ventana).
**Compilaciones probadas:**
- **A** = código hasta `961e947` («O1-B2:»; Comedor en `53d11a9`).
- **B (final)** = código hasta `5e612bd` («O1-C4:», que solo toca `src/comedor`). La Burra es idéntica en A y en B.
- Las dos se sirvieron con `scripts/servir-demo.mjs --puerto 4973 --sin-navegador` desde una copia de `out/`.
- Se corrió un solo navegador a la vez y la memoria libre nunca bajó de 3,5 GB.

## 1. Veredicto

**APTA PARA PUBLICAR** sobre la compilación B: no queda ninguna FALLA abierta.

| Módulo | Veredicto | Casos |
|---|---|---|
| Integración (B) | PASA | build, vitest 273/273 (sobre A), lint 0, tsc 0 |
| Comedor UNI | PASA | batería en B: 179/179 en Edge y 179/179 en Chrome. En A, Chrome dio 178/179; la falla se corrigió con O1-C4 (ver §3) |
| La Burra UNI | PASA | batería Chrome 81/81 (A–D 34 + E 2 + F 21 + T6 8 + O 16). Edge ya había dado 81/81 sobre `961e947` (lo corrió el dueño del módulo). 10 min en «Rápido» en Edge: PASA (20/20) |
| Guion literal (B) | PASA | 1366×768, 3 vueltas: Edge 81/81, Chrome 81/81. 1280×720 en Chrome: 27/27. Ritmo de presentador en Edge: 27/27 |
| Huecos (B) | PASA | 15/15 en Edge |
| Capturas finales (B) | Hechas | 30 capturas sin errores de consola |

## 2. Resultados por bloque

| Bloque | Resultado |
|---|---|
| Integración | Sobre A: `npm run build` sin errores, `npx vitest run` 45 archivos / 273 pruebas, `eslint` 0, `tsc --noEmit` 0. Sobre B: build sin errores. |
| Batería Comedor (`capturas_comedor/bateria_comedor.cjs`) | A: Edge 179/179, Chrome 178/179 (Escape en ventanas anidadas, ver §3). B: Chrome 179/179, Edge 179/179. |
| Batería La Burra (`capturas_burra/bateria/correr.cjs`) | A, Chrome: 81/81, todo PASA. |
| 10 min en «Rápido», Edge (`diezmin.cjs`) | PASA: 20 muestras, 0 malas, sin errores de consola. |
| Guion literal (`guion/guion_literal.cjs`) | B, 1366×768, 3 vueltas, «Rápido»: Edge 81/81 y Chrome 81/81; cada vuelta dura unos 12 s en el Comedor y 23 s en La Burra. 1280×720, Chrome: 27/27. Ritmo de presentador (lo que se tarda en decir cada «Qué decir»), Edge: 27/27, con unos 141 s en el Comedor y 159 s en La Burra sin contar los traslados entre pantallas; cabe en los 4–5 minutos por app. |
| Huecos (`huecos/huecos_v1.cjs`) | B, Edge: 15/15. Hay 9 pantallas visibles; `/comedor/admin/espera/` redirige al Centro de control; H12 abre «Editar almuerzo de hoy» y edita los turnos dentro de la ventana. |
| Capturas finales (`capturas_finales/`) | B, Edge: 24 capturas a 1366×768 y 6 a 390×844, sin errores de consola. Nuevas: Modalidad con la bitácora abierta, vencimiento, banda de liberadas del estudiante, ventana «Editar» de cupos, confirmación del reinicio, ventana de la U03, notificación con la campana y cancelación de Carabayllo. `comedor_admin_espera_1366.png` es de V1 y ya no corresponde: la pantalla está oculta. |

## 3. Falla encontrada y corregida

- **Comedor: con teclado, Escape cerraba las dos ventanas.**
  - Pasos: en Cupos, se abre «Editar almuerzo de hoy» con Enter, luego «Editar turno» también con Enter, y se pulsa Escape.
  - Resultado en A: a veces se cerraba también la ventana de edición. Frecuencia: Chrome 6/10 a 1280×720 al 150 % y 2/10 a 1366×768; Edge 3/10 y 2/10.
  - Con el ratón no ocurría (0/20).
  - El dueño del Comedor lo corrigió en `5e612bd` («O1-C4:»).
  - En B, el mismo script (`esc_anidado.cjs`) da 0/10 en los dos tamaños, en Chrome y en Edge.

## 4. Punto de riesgo: ¿se pierde la falla reportada en La Burra?

Se probó en la compilación A, sin ventana, en Edge.

| Situación | Resultado |
|---|---|
| Una pestaña: Conductor, «Reportar falla» y paso inmediato a Estudiante | 6/6 conservan la falla |
| Una pestaña: igual, pero paso inmediato a Transporte | 6/6 |
| Una pestaña: F5 inmediato después de la falla | 4/4 |
| Dos pestañas de La Burra (la otra en Estudiante, corriendo), cambio inmediato y a los 4 s | 8/8 |
| Dos pestañas, la otra pulsó «Reiniciar demo» (en Conductor, Estudiante o Transporte) y se cambia de rol enseguida | 15/16: **una falla se perdió** (con la otra en Estudiante) |

**Conclusión:** no es bloqueante.
- Con **una sola pestaña** la falla nunca se perdió. La app lee primero lo pendiente de guardar en la propia pestaña.
- Con **dos pestañas** de La Burra, cada una guarda su propio estado cada 3 s y pisa lo de la otra. Por eso la falla puede perderse.
- El guion («Qué NO tocar») y la lista de verificación dicen: **una sola pestaña de La Burra**.

## 5. Dudas de la fase 1, resueltas en la app real (B)

**Comedor**

| Duda | Valor real |
|---|---|
| Modalidad | «Comer en el comedor 97 (80%)» y «Para llevar 24 (20%)». Cuadran con Entregadas 121 «En comedor 97 · Para llevar 24». Retenidas 320, Disponibles 59, «24% servido · 88% comprometido». El texto del panel: «Comer en salón y para llevar descuentan del mismo total. Datos simulados.» |
| Cabecera del operador | «Hora demo: 12:26 · Almuerzo de hoy» y «Lector activo», al llegar por el enlace de rol. |
| Vencimiento | Aviso «Reserva R-000353 vencida: 1 ración liberada» con la descripción «Aviso a estudiantes publicado automáticamente (simulado)». El estudiante ve después «Raciones liberadas (simulado)» / «Hay cupos liberados en almuerzo de hoy.» |
| Bitácora | Empieza cerrada. Al abrirla («Últimos 9 registros») aparece «Validación rechazada…». |
| Reinicio | «Reiniciar ahora» aparece a tiempo, y `?reiniciar=1` sigue mostrando «Demo reiniciada». |

**La Burra**

| Duda | Valor real |
|---|---|
| Ventana de la U03 tras la pausa | «Unidad 03», «En ruta», «San Juan de Lurigancho · Hacia la UNI», «Próximo paradero: San Carlos», «Tiempo estimado: Llega en N min». |
| Notificación de la falla | «Aviso recibido (simulación) · 06:41», con la campana en 2. |
| Notificación del reemplazo | Tras «En revisión» y el reemplazo, al pasar a Estudiante llega «Reemplazo asignado: Unidad 09» («Informativo») y la campana marca **3**. |
| Cancelación de Carabayllo en Transporte (filtro por defecto) | Se dibuja 1 trazo rojo discontinuo con el rótulo «Ruta cancelada · Carabayllo», y vuelve a su color con «Reiniciar demo». |
| Ventana del bus en el celular (390) | Se abre con un toque. No tapa «Ver ruta completa» en la captura. |

## 6. Lo no verificado

- La batería de La Burra en Edge no se repitió sobre B; Edge 81/81 lo corrió el dueño del módulo sobre `961e947`, que es el mismo código de La Burra.
- Huecos solo en Edge, no en Chrome.
- Scripts de esta ronda, copiados en `docs/revision/huecos/`: `v2_escape_anidado.cjs` (Escape en ventanas anidadas), `v2_riesgo_falla.cjs` y `v2_riesgo_reinicio.cjs` (punto de riesgo de §4).
- El guion a 1280×720 solo en Chrome y con 1 vuelta.
- Lanzador `iniciar_demo.bat`: sin cambios desde V1; no se volvió a probar.
- Pestaña oculta de verdad (con ventana): no se probó, porque todo corrió sin ventana.
- Observaciones de La Burra anotadas sin corregir (no son fallas de la batería):
  - el rótulo del paradero elegido puede tapar la etiqueta de una unidad;
  - a 390 px la ventana del bus puede tapar en parte «Ver ruta completa»;
  - en el mapa de flota, la etiqueta de la U09 sigue pegada a la U03 y la U04.
