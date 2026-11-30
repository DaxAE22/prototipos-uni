# Para Erick y Adrián: cómo revisar y aportar

Prototipos de solo pantalla (sin servidor, datos simulados) de **Comedor UNI** y **La Burra UNI**. Se presentan el **lunes 23-11-2026**. La prioridad hasta ese día es una sola: **que nada falle durante la demostración**.

## Novedades del 22-11 (noche): portal único e informe técnico

El cliente vio la demostración y le gustó. Su única observación: **que todo se integre en uno solo**, sumando dos sistemas que la universidad ya usa: INTRALU (`alumnos.uni.edu.pe`) y la Mesa de Partes Virtual (`sgduni.uni.edu.pe`). Lo que pidió está en `docs/fuentes/cliente_2026-11-22/`.

Qué cambió:

- **La portada `/` ahora es el portal único**: una cuenta, cuatro servicios. Comedor UNI y La Burra UNI siguen siendo las demostraciones navegables; INTRALU y Mesa de Partes aparecen como «Integración propuesta» y abren una ficha que explica cómo se conectan (`/integracion/intralu/` y `/integracion/mesa-de-partes/`). No se inventaron pantallas de esos sistemas.
- **Informe técnico para el cliente**: `docs/informe/AGX_UNI_Informe_Tecnico_Unificacion.pdf` (11 páginas; fuente en `INFORME_TECNICO_UNIFICACION.md`). Responde cómo se unifica, con tres niveles, alternativas, plazos y costos de operación.
- **Fuentes del informe**: `docs/investigacion/INTEGRACION_UNI_FUENTES.md` (cada dato con su enlace).
- **Guion**: `docs/GUION_DEMO.md` empieza ahora con la «Parte 0 · Portal UNI».
- Plan y especificación de estos cambios: `docs/PLAN_UNIFICACION.md`.

- **Añadidos demostrativos (22-11, 21:15)**, tomados de la versión del socio comercial; todo en pantallas nuevas, sin cambiar lo aprobado (detalle en `docs/PLAN_ANADIDOS.md`; guion en la «Parte opcional» de `docs/GUION_DEMO.md`):
  - Portal: «Vista de muestra» de INTRALU y de Mesa de Partes (estática, con botón «Ir al sitio oficial»).
  - Comedor (administrador): «Menús por fecha» (`/comedor/admin/menus/`) y «No recogidos» (`/comedor/admin/no-recogidos/`).
  - La Burra: cierre e inicio de turno del conductor con lista de chequeo; «Estoy en el paradero» / «Estoy llegando» con respuestas de un toque; «Flota y mantenimiento» (`/burra/admin/flota/`).
  - Cada pantalla nueva se apaga cambiando su línea a `false` en `src/compartido/rutasVisibles.ts`.

**Para publicar (Erick):** es la misma aplicación de siempre (`npm install`, `npm run build`, salida estática en `out/`). No hay variables ni servicios nuevos. Tras publicar, abrir `/`, las dos fichas de integración y una ruta inexistente (debe salir la página 404 propia).

## Verlo en su equipo

Requisito: Node 24.

```
npm install
npm run build
iniciar_demo.bat        (Windows; abre http://127.0.0.1:4723/)
```

Para desarrollar: `npm run dev`. Más detalle en `README.md`.

## Qué leer primero

| Documento | Para qué |
|---|---|
| `docs/GUION_DEMO.md` | Guion paso a paso de la presentación (borrador en verificación) |
| `docs/LISTA_VERIFICACION_PREVIA.md` | Qué revisar 10 minutos antes de presentar |
| `docs/ESPEC_COMEDOR.md`, `docs/ESPEC_BURRA.md` | Qué hace cada módulo y con qué reglas |
| `docs/CONTRATO_COMUN.md`, `docs/DISENO.md` | Capas del código, estilo y reglas comunes |
| `docs/ARQUITECTURA_PROPUESTA.md` | Borrador de la propuesta técnica para la licitación (sin revisar todavía) |
| `docs/PLAN_DEMO_SIN_FALLOS.md` | Las reglas de estabilidad que mandan hasta el lunes |
| `docs/revision/` | Baterías de pruebas en navegador y sus resultados |

## Cómo aportar sin poner en riesgo la demo

1. **Esta carpeta de Drive es solo para leer y copiar; no la editen aquí.** Copien `prototipos_uni` a su equipo, fuera de Drive (Drive no debe guardar `node_modules` ni la carpeta `out`), y súbanla al repositorio que corresponda. La carpeta no trae historial de git: se inicia con `git init`.
2. **La publicación (Railway, en un proyecto nuevo y aparte del de PERVOR) y la revisión de la propuesta de arquitectura quedan a cargo de Erick.** El servidor de la copia local (`scripts/servir-demo.mjs`) escucha solo en `127.0.0.1`; en Railway hace falta un arranque que escuche en `0.0.0.0` y en el puerto `$PORT`, y comprobar que una ruta inexistente muestre la página 404 propia. Cualquier cambio a las pantallas antes del lunes se coordina con César.
3. **Congelamiento: domingo 22-11 a mediodía.** Desde ese momento solo entran correcciones de fallos comprobados.
4. Antes de proponer un cambio, deben pasar: `npm run lint`, `npx vitest run`, `npx tsc --noEmit`, `npm run build`, y la batería del módulo tocado (`docs/revision/capturas_comedor/bateria_comedor.cjs`; la de La Burra está en `docs/revision/capturas_burra/`).
5. Lo que más ayuda ahora: **usar la demo como lo haría el público** (pulsar fuera del guion, en celular y en laptop) y anotar cualquier cosa rara con los pasos exactos y una captura.
6. Observaciones de contenido (textos, cifras, flujo, lo que diría un estudiante o la oficina de Transporte) también son bienvenidas, del mismo modo.

## Lo que está simulado

Reservas, conteo de raciones, lectura de carnet y posición de los buses son simulaciones rotuladas en pantalla. Las rutas de La Burra siguen calles reales de Lima, pero el recorrido fino y los horarios son referenciales, por validar con Transporte. Ningún dato personal es real.
