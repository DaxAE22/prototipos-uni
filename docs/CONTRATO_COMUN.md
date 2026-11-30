# Contrato común — Prototipos UNI (Comedor y La Burra)

Versión 2 · 21-11-2026 · Redacta: AgentraX · Aprueba: César
La versión 2 aplica una revisión interna de las especificaciones.
Lectura obligatoria para todo ejecutor antes de cualquier tarea. Si choca con una especificación de módulo, manda este archivo.

## 1. Qué se construye y para cuándo

Dos prototipos comerciales **solo de pantalla** (sin servidor, sin base de datos, sin acceso real) para presentar el **lunes 23-11-2026** a responsables de la UNI:

1. **Comedor UNI** — especificación en `ESPEC_COMEDOR.md`.
2. **La Burra UNI** — especificación en `ESPEC_BURRA.md`.

Fuentes (solo lectura, en `docs/fuentes/`): los dos planes de 2 días revisados por Erick **mandan sobre el alcance**; los dos documentos de requerimientos sirven de contexto y vocabulario. Decisiones de César del 21-11:

- El plan de Erick se respeta. Añadido mínimo: **en la puerta del comedor se ingresa pasando el carnet** (código de barras).
- Duplicados, dos personas a la vez y GPS se muestran **simulados y rotulados**. La solución real se explica en un documento de arquitectura aparte (no es tarea de los ejecutores de pantallas).
- Publicación: enlace en Railway rotulado DEMO + copia compilada en la laptop.
- Colores (actualizado 21-11, tarde): **granate, definitivo**. La estética debe seguir la de los sistemas de la UNI (portal, Intralu, SGD); los valores medidos y los rasgos a imitar están en `docs/investigacion/ESTILO_UNI.md` y mandan sobre cualquier tono provisional. El tema `azul` queda en el código pero **sin selector visible**.
- La Burra se muestra con rutas simuladas **sobre calles reales de Lima** (ver `docs/investigacion/RUTAS_BURRA.md` y `rutas_burra.json`).
- Prioridad: 90 % del esfuerzo en que el MVP se vea terminado y vistoso el lunes. Erick y Adrián lo refinarán después desde el repositorio: el código debe quedar legible y fácil de modificar por terceros.

## 2. Pila técnica (cerrada; no añadir otras bibliotecas sin autorización)

- Next.js (App Router) + TypeScript estricto + Tailwind CSS + shadcn/ui + Lucide.
- Estado: Zustand con `persist` en `localStorage`.
- Gráficos: Recharts. Mapa: Leaflet + react-leaflet con teselas de OpenStreetMap (con atribución). Una sola biblioteca de mapas.
- QR: `qrcode.react`. Código de barras: `react-barcode` (ya instalado; usa jsbarcode por dentro), formato Code 128.
- Pruebas: Vitest (+ Testing Library para componentes). Pruebas de recorrido en navegador: las hace la IA al cierre.
- Compilación estática: `output: 'export'` con `trailingSlash: true`. La carpeta `out/` debe abrirse con un servidor estático cualquiera y **funcionar sin internet** (salvo las teselas del mapa).
- Gestor: npm. Node 24.

## 3. Estructura y capas (arquitectura limpia, sin plantilla)

```
uni_prototipos/
  docs/                         especificaciones y fuentes (no se compilan)
  src/
    app/                        rutas: solo componen pantallas, sin lógica
      page.tsx                  portada con dos tarjetas: Comedor / La Burra
      comedor/…                 ver ESPEC_COMEDOR
      burra/…                   ver ESPEC_BURRA
    compartido/                 tema UNI, componentes base (shadcn), rótulo DEMO,
                                selector de rol, botón de reinicio, utilidades
    comedor/
      dominio/                  tipos y funciones puras. Reglas del negocio.
      aplicacion/               casos de uso + almacén (Zustand) + persistencia
      datos/                    datos de demostración (semilla)
      ui/                       pantallas y componentes del módulo
    burra/
      dominio/  aplicacion/  datos/  ui/
```

Reglas de dependencia (se revisan en auditoría):

1. `dominio/` no importa React, Next, Zustand, `window`, `localStorage`, `Date.now()` ni `Math.random()`. La hora y cualquier azar entran como parámetro. Todo es determinista.
2. `aplicacion/` importa `dominio/` y `datos/`. Es el **único** lugar que cambia el estado.
3. `ui/` importa `aplicacion/` y `compartido/`. Nunca calcula contadores por su cuenta: los lee de selectores de `aplicacion/`.
4. `comedor/` y `burra/` no se importan entre sí.
5. Toda operación de `aplicacion/` devuelve un resultado explícito: `{ ok: true, … }` o `{ ok: false, motivo: <código>, mensaje: <texto para el usuario> }`. Nada de errores silenciados ni excepciones para casos de negocio. La lista cerrada de motivos está en cada especificación.
6. Las reglas son **funciones puras de `dominio/`**; `aplicacion/` solo las aplica al almacén y persiste.
7. `ui/` entra a la lógica **solo** por `src/<módulo>/aplicacion/index.ts` (la «interfaz pública», §5 de cada especificación). Puede hacer `import type` de lo que ese archivo reexporta. Si a una pantalla le falta un dato, se reporta como desviación; no se calcula en la pantalla.
8. `compartido/` no importa `comedor/` ni `burra/`: sus componentes reciben lo que necesitan por propiedades (`roles[]`, `onReiniciar`, texto del rótulo).
9. El `actor` de la bitácora es el rol activo.

## 4. Reglas de producto que aplican a las dos apps

1. **Rótulo visible en todas las vistas**, fijo, discreto pero legible:
   - Comedor: «DEMO — datos simulados, sin reservas reales».
   - La Burra: «SIMULACIÓN — no es GPS en vivo».
2. **Selector de rol** siempre visible (sin pantalla de acceso, sin contraseñas). Cambiar de rol no reinicia el estado.
3. **Botón «Reiniciar demo»** en un clic: vuelve a la semilla. Debe dejar todo listo para repetir la presentación.
4. **Un solo estado compartido por app**: lo que hace un rol se ve al instante en los otros, y sobrevive a recargar la página (`persist`). **La presentación se hace en una sola ventana** con el selector de rol. La actualización entre dos ventanas del mismo navegador es opcional (P1) y **solo para Comedor**; La Burra no se sincroniza entre ventanas (cada ventana movería el reloj). No prometer sincronización entre equipos distintos.
5. **Datos ficticios**: ningún dato real de personas. Todo gráfico, cifra, horario, ETA o valor nutricional lleva su rótulo de «simulado / de muestra».
6. **Sin logotipos oficiales** de la UNI. Marca en texto: «Comedor UNI» y «La Burra UNI», con la nota «Prototipo — no oficial».
7. **Idioma**: español del Perú, trato de «tú», sin jerga técnica en pantalla («transacción», «base de datos», «backend» están prohibidas en la interfaz). Tildes y signos de apertura correctos.
8. **No afirmar** en ningún texto que la demo garantiza seguridad, concurrencia real, avisos reales al teléfono, GPS real ni integración con sistemas de la UNI.
9. **Estados que no pueden faltar**: cargando («Cargando demo…» hasta recuperar el estado guardado), vacío, éxito, error comprensible; en Comedor, sin cupos y código no válido; en La Burra, sin servicio y sin señal.
   «Reiniciar demo» está en la barra común de todas las vistas y no cambia el rol.
10. **Accesibilidad básica**: contraste AA, foco visible, objetivos táctiles ≥ 44 px, el color nunca es la única señal (siempre texto o icono), respeto a `prefers-reduced-motion`.
11. **Adaptable**: vistas de estudiante y conductor pensadas para celular (390×844); operador para tableta; administración para escritorio. Ninguna vista se rompe en el otro tamaño.

## 5. Identidad visual

- Carácter: institucional, sobrio y moderno; software de calidad, no plantilla genérica.
- Tema por variables CSS en `src/compartido/tema/`, aplicado con `data-tema` en `<html>`:
  - `granate` (por defecto y definitivo): valores y tipografías de `docs/investigacion/ESTILO_UNI.md`.
  - `azul`: queda en el código como variante, **sin selector visible** en la interfaz.
  Cambiar el color de toda la app debe requerir editar **un solo archivo**.
- Lista de comprobación contra patrones genéricos de IA: `docs/investigacion/REGLAS_UNSLOP.md` (obligatoria en tareas de pantallas y en la auditoría de diseño).
- Colores de estado fijos en ambos temas: verde = correcto / en ruta, ámbar = advertencia / retraso, rojo = incidencia / sin cupo, gris = sin señal / inactivo.
- Antes de cualquier tarea de pantallas, el ejecutor lee y aplica estas guías de diseño (solo lectura):
  - `impeccable`
  - `emil-design-eng`
  - `better-ui`
- Movimiento: microanimaciones suaves y con propósito (confirmación, cambio de contador, liberación de cupo, avance del bus). Nada decorativo que distraiga.

## 6. Forma de trabajo de los ejecutores

1. Cada tarea tiene una lista de **carpetas permitidas**. No tocar nada fuera de ella. Fases y dueños:

   | Fase | Tarea | Carpetas permitidas |
   |---|---|---|
   | 0 | Cimientos y tema | `src/compartido/**`, `src/app/**`, configuración, `package.json` |
   | 1 | Lógica de un módulo | `src/<módulo>/dominio/**`, `aplicacion/**`, `datos/**` |
   | 2 | Pantallas de un módulo | `src/<módulo>/ui/**` (reemplaza `ui/pantallas/Pantalla*.tsx` y `ui/AccionesBarra.tsx` conservando los nombres exportados; no toca `src/app/**`) |

   Cimientos ya entregados (commit `6fca474`): leer `docs/DISENO.md` y `README.md` antes de empezar. El almacén de cada módulo se crea con `crearAlmacen(clave, creador)` de `@/compartido/estado`; `ui/` no importa `zustand`, `datos/` ni funciones de `dominio/` (lo vigila ESLint).

   La fase 2 arranca cuando la interfaz pública de la fase 1 está entregada y verificada. Las tareas de lógica y de pantallas **no modifican** `src/compartido/**`, `package.json` ni la configuración; si falta algo, se reporta como desviación.
2. Lógica (`dominio/`, `aplicacion/`): primero la prueba que falla, luego el código. Las pruebas exigidas y su prioridad están en cada especificación: **primero todo lo P0**; lo P1 va después, y solo si lo P0 está en verde.
3. Verificación obligatoria antes de responder, con salida literal. Como puede haber dos ejecutores a la vez sobre la misma carpeta, cada uno verifica **lo suyo**:
   `npx eslint src/<módulo>` · `npx vitest run src/<módulo>` · `npx next typegen` y luego `npx tsc --noEmit`
   Si `tsc` falla por archivos de otra carpeta, se reporta y no se toca. `npm run lint`, `npm run test` y `npm run build` completos los corre el orquestador en cada integración (y el ejecutor, cuando es el único trabajando).
4. Git local: un commit por tarea, añadiendo solo las rutas propias (`git add <rutas>`), mensaje en español. No reescribir historial, no `git add -A`.
5. Respuesta final en español: archivos tocados, resultado literal de las tres verificaciones, desviaciones con su motivo y lo que quedó sin hacer. Sin adornos.
6. Archivos de menos de ~300 líneas; un componente por archivo; nombres del dominio en español (`reserva`, `turno`, `racion`, `paradero`).
7. Prohibido: datos personales reales, llaves o secretos en el código, llamadas a servicios externos distintos de las teselas del mapa.

## 7. Glosario (un término por concepto)

- **Ración disponible**: ración que aún se puede reservar o entregar. «Sin cupos» = 0 raciones disponibles.
- **Retenida**: ración con reserva confirmada, aún no entregada.
- **Entregada**: ración ya servida, por reserva (digital) o por atención convencional.
- **No recogida**: reserva vencida (el estudiante no llegó). En el código, `VENCIDA`.
- **Capacidad**: total de raciones del servicio (planificadas más ajustes). **Sitios del turno**: cuántas reservas admite un turno.
- **Atención convencional**: entrega en la puerta a quien no reservó.
- **Carnet**: código único del estudiante, en el código de barras. **Código de reserva**: el del QR.
- **Transporte**: rol que coordina la flota de La Burra (vive en `/burra/admin/`).
- **Estado mostrado**: lo que ve el usuario cuando se deriva de varios datos (p. ej. «Completo», «Sin señal»); nunca se guarda.
- Las salidas justificadas del plan del Comedor valen 0 en la demostración.

## 8. Riesgos técnicos y quién los cubre

- **Mapa con exportación estática**: Leaflet se carga solo en el navegador (`dynamic(..., { ssr: false })`), con marcadores `divIcon` (sin imágenes externas). Lo cubre la tarea de pantallas de La Burra.
- **Sin internet**: fondo neutro siempre presente bajo las teselas; el trazado y los buses se ven igual.
- **Estado guardado**: patrón único de recuperación (`skipHydration`, recuperar en un componente del navegador y pantalla «Cargando demo…»); la `version` del estado guardado cambia con la semilla para descartar estados viejos. Lo cubre la tarea de cimientos.
- **Tamaño de la semilla del Comedor** en `localStorage`: se mide en la tarea de lógica.
- **Dos ejecutores a la vez**: carpetas disjuntas, verificación limitada a lo propio (§6.3) e integración a cargo del orquestador.

## 9. Criterio de «terminado» del conjunto

Se cumplen todos los criterios de aceptación de `ESPEC_COMEDOR.md` §9 y `ESPEC_BURRA.md` §9, comprobados en navegador (celular y laptop), con `lint`, `test` y `build` en verde, la demo publicada y la copia local probada sin internet.
