# Contrato de diseño — pantallas de los prototipos UNI

Derivado de lo construido en T0 y ajustado al estilo UNI en T0b (`src/compartido/`). Manda `CONTRATO_COMUN.md`; esto lo concreta. Lista de comprobación obligatoria: `docs/investigacion/REGLAS_UNSLOP.md`.
Las tareas de pantallas **no editan** `src/compartido/**`, `src/app/**`, `package.json` ni la configuración: si algo falta, se reporta como desviación.

## 1. Color (clases de Tailwind; nunca hex ni `text-red-500`)

Tema `granate`, definitivo (CONTRATO §1 y §5), con los valores medidos en los sistemas de la UNI (`docs/investigacion/ESTILO_UNI.md`). Todos los colores viven **solo** en `src/compartido/tema/paleta.css`.

| Token (clase) | Valor | Uso |
|---|---|---|
| `bg-fondo` | `#faf7f5` | Fondo de página (blanco cálido) |
| `bg-superficie` | `#ffffff` | Tarjetas, formularios, barra de la app |
| `bg-hundida` | `#f3eeeb` | Zona hundida: selector de rol, icono de estado vacío, mapa sin teselas |
| `text-texto` | `#1f1a19` | Texto principal |
| `text-texto-suave` | `#5e5553` | Texto secundario y metadatos |
| `border-linea` | `#e3dcd8` | Separadores y bordes de tarjeta (decorativo, 1,36:1) |
| `border-linea-fuerte` | `#8a7f7b` | Borde de campos y controles (`Input`, `Select`): 3,89:1 |
| `bg-acento` / `text-acento` | `#711610` | Botón primario, enlaces, títulos de sección, foco, la cifra que importa |
| `acento-fuerte` | `#5a0f0b` | Hover / presionado; texto de acento sobre `acento-suave` |
| `acento-suave` | `#f7eeec` | Fila, pestaña o enlace seleccionado |
| `acento-borde` | `#dcc3be` | Borde de elementos de acento tenues (derivado; no está en ESTILO_UNI) |
| `text-sobre-acento` | `#ffffff` | Texto e iconos sobre granate |
| `oro` / `oro-suave` | `#e6d9aa` / `#f6efdc` | **Detalle**: cifras o notas sobre granate, filete bajo una banda, banda suave. Nunca un segundo acento ni un color de gráfico |

Estado (fijo en ambos temas), cada uno con `-suave` (fondo), `-texto` (texto), `-borde` y el tono puro (`bg-verde`, para puntos o barras):

| Estado | Puro | Texto | Suave | Borde |
|---|---|---|---|---|
| `verde` correcto / en ruta | `#1d7d3e` | `#085023` | `#e2f9e6` | `#aedbb6` |
| `ambar` advertencia / retraso | `#df911a` | `#804300` | `#fff4d3` | `#f0cb8d` |
| `rojo` incidencia / sin cupo | `#db1643` | `#ba003a` | `#ffe4e7` | `#f7a6ae` |
| `gris` sin señal / inactivo | `#7d8086` | `#4a4d53` | `#f0f2f4` | `#d2d4d7` |

**Rojo ≠ granate.** El rojo de estado es carmesí (matiz OKLCH 16–18, claro y vivo); el granate es oscuro y apagado (matiz 29). Aun así, el rojo va **siempre** con icono y texto (`ChipEstado`). `<Button variant="destructive">` usa el rojo: nunca junto al botón primario sin un rótulo que lo explique. Comprobado lado a lado en `docs/revision/capturas_T0b/05_*.png`.

Contrastes comprobados (WCAG 2.1, fórmula de luminancia relativa; AA = 4,5:1 texto, 3:1 controles y foco):

| Par (texto / fondo) | Contraste |
|---|---|
| `texto` / `fondo` · `superficie` · `hundida` | 16,14 · 17,21 · 14,95 |
| `texto-suave` / `fondo` · `superficie` · `hundida` | 6,79 · 7,24 · 6,29 |
| `acento` / `fondo` · `superficie` · `acento-suave` | 10,79 · 11,51 · 10,08 |
| `acento-fuerte` / `acento-suave` · `hundida` | 12,20 · 12,10 |
| `sobre-acento` / `acento` · `acento-fuerte` | 11,51 · 13,93 |
| `sobre-acento` al 85 % / `acento` (subtítulo de la portada) | 8,64 |
| `oro` / `acento` · `texto` / `oro` · `acento` / `oro-suave` | 8,15 · 12,19 · 10,03 |
| `linea-fuerte` / `superficie` · `fondo` (borde de campo) | 3,89 · 3,64 |
| Foco (`acento`) / `superficie` | 11,51 |
| `verde-texto` / `verde-suave` · `superficie` | 8,67 · 9,62 |
| `ambar-texto` / `ambar-suave` (rótulo DEMO) · `superficie` | 7,03 · 7,72 |
| `rojo-texto` / `rojo-suave` · `superficie` | 5,56 · 6,67 |
| `gris-texto` / `gris-suave` · `superficie` | 7,55 · 8,48 |
| Blanco / `rojo` (botón destructivo) · blanco / `verde` | 4,99 · 5,18 |

- Un solo acento usado con medida: acción primaria, selección y la cifra que importa. Superficies casi neutras.
- **Banda granate** = el «momento» de color de una pantalla (REGLAS_UNSLOP, choque 3). La portada la usa; la barra de cada app es blanca con filete granate arriba, para que cada pantalla pueda tener su propio momento (carnet, mapa o una banda granate con cifras en oro). Máximo una banda granate por pantalla; entonces el resto queda neutro.
- Sin degradados (salvo el velo de un solo tono sobre foto en una pantalla de acceso), sin brillos ni sombras de color.
- Los componentes de shadcn ya siguen el tema (`primary` = acento, `ring` = acento, `destructive` = rojo, `input` = `linea-fuerte`).
- Gráficos (Recharts): lo que importa en `var(--acento)`, lo demás en grises (`var(--estado-gris)`, `var(--linea-fuerte)`); estados con `var(--estado-verde)`, etc. Rejilla `var(--linea)`, ejes `var(--texto-suave)`.
- Solo modo claro. El tema `azul` sigue en `paleta.css` **sin selector en la interfaz**: para verlo, poner `data-tema="azul"` en `<html>` con las herramientas del navegador o cambiar `TEMA_POR_DEFECTO` en `src/compartido/tema/temas.ts`. No se recuerda en `localStorage` (así un tema viejo no aparece el día de la demo).

## 2. Tipografía

- **Texto e interfaz**: Source Sans 3 (`font-sans`, por defecto; la del SGD de la UNI). Pesos 400 cuerpo, 600 énfasis, etiquetas y botones.
- **Títulos, marca y cifras clave**: Barlow Semi Condensed (`font-display`; la del portal UNI), cortes 600 y 700. Peso **700 solo en títulos**; 600 en cifras.
- Ambas autoalojadas (woff2 en `src/compartido/tema/fuentes/`, licencia OFL, subconjunto latino con tildes, ñ, ¿ y ¡): funcionan sin internet.
- **Mayúsculas condensadas** (utilidad `titulo-seccion` = Barlow 700 + mayúsculas) solo en títulos de sección cortos (≤ 3 palabras: «ADMINISTRACIÓN», «MENÚ DE HOY») y en la marca («COMEDOR UNI»). Rótulos, botones, navegación y cuerpo van en tipo oración. Títulos largos: `font-display font-bold`, sin mayúsculas.
- Escala: `text-nota` 13 (mínimo del proyecto) · `text-cuerpo-sm` 14 · `text-cuerpo` 16 · `text-subtitulo` 18 · `text-titulo` 24 · `text-titulo-xl` 36 · `text-cifra` 40 · `text-cifra-xl` 56 (px; cada una trae su interlineado). Nada por debajo de 13 px.
- Cifras, horas, contadores y tablas: añadir `cifras` (números tabulares; Barlow y Source Sans 3 los tienen, comprobado en navegador). `Indicador` ya lo hace.
- Sin pesos 800/900, sin cursiva para enfatizar, sin texto con degradado, sin espaciado amplio en rótulos pequeños. Sin punto final en títulos, rótulos y botones.

## 3. Espaciado, radios y sombras

- Espaciado: escala por defecto de Tailwind (4 px). Ritmo: 1–2 (4–8 px) dentro de un grupo, 3–4 (12–16 px) entre controles, 6–8 (24–32 px) entre secciones. Más aire arriba de un título que abajo. Relleno de tarjeta 20–24 px.
- Radios (ESTILO_UNI): `rounded-sm` 6 px (chips y etiquetas) · `rounded-control` 10 px (botones, campos) · `rounded-tarjeta` 12 px · `rounded-panel` 16 px (diálogos). Nada en forma de píldora salvo puntos de estado. Si una tarjeta anida otra superficie con relleno uniforme, radio exterior = interior + relleno.
- Sombras: `shadow-1` tarjeta en reposo · `shadow-2` al pasar o elevada · `shadow-3` flotantes (menús, diálogos, hojas). Bordes para estructura (tablas, separadores, campos); sombras para elevación. No apilar tarjetas dentro de tarjetas.
- Táctil: todo objetivo ≥ 44 px. `Button`, `Input`, `Select`, `Toggle` y las pestañas de `Tabs` ya miden 44 px por defecto (`size="sm"` = 36 px, solo en escritorio denso; `Button size="xs"` no se usa en celular ni tableta). `Switch` (24 px) y `RadioGroup` (16 px) van **siempre** dentro de una fila con su `Label` de ≥ 44 px de alto. Los elementos de `DropdownMenu` y `Select` (≈ 32 px) son de escritorio. Terminal del operador: 48 px o más (`size="lg"`).
- Foco visible: contorno de 2 px en granate en todo elemento enfocable con teclado (ya está en el tema).

## 4. Componentes compartidos (`@/compartido/componentes/...`)

| Necesitas | Usa |
|---|---|
| Cifra grande con etiqueta (tarjetas del panel, «Llega en 7 min») | `Indicador` — cifra en Barlow 600 tabular; sello «Simulado» activado por defecto; `textoSello="Indicadores simulados"` para cambiar el texto; `simulado={false}` solo si el dato no es inventado; `tono` para colorear la cifra |
| Cualquier estado (CONFIRMADA, EN_RUTA, SIN_SENAL, «Sin cupo»…) | `ChipEstado tono texto` — siempre lleva icono + texto; `tamano="grande"` para la terminal de puerta |
| Lista vacía, sin reserva, sin servicio, sin avisos | `EstadoVacio icono titulo descripcion accion` |
| Mientras se recupera la demo guardada | `CargandoDemo` (texto «Cargando demo…»; `texto` para cambiarlo). Ver §7 |
| Reinicio de la demo | `BotonReiniciarDemo alReiniciar` (ya muestra el aviso «Demo reiniciada»; tolera doble clic sin apilar avisos) |
| Botón que no debe ejecutarse dos veces («Confirmar reserva», «Reportar falla», validar en puerta) | `useAccionUnica` de `@/compartido/estado`. Ver §10 |
| Avisos breves («Reserva confirmada», «Aviso recibido (simulación)») | `toast` de `sonner` (el `Toaster` ya está montado arriba al centro) |
| Base: botones, pestañas, tablas, diálogos, hojas, selects… | `@/compartido/ui/<componente>` (shadcn, ya con el estilo UNI) |

Ya resueltos por los layouts (no repetirlos en las pantallas): `RotuloDemo`, `BarraApp` (marca en mayúsculas condensadas + «Prototipo — no oficial» + `SelectorRol` + acciones; en una fila desde 1024 px, debajo el selector pasa a su propia fila), `MarcoCelular`, `MarcoTableta`, `MarcoPanel` con su navegación, y la redirección de `/comedor/` y `/burra/`.

Iconos: solo Lucide, 16–18 px (20–24 en celular/tableta), con el color de su texto; ningún emoji como icono.

## 5. Marcos y tamaños

- **`MarcoCelular`** (estudiante del comedor, estudiante y conductor de La Burra): en escritorio la vista mide 390 px. Dentro, usar variantes de contenedor `@sm:` / `@md:`, **nunca** `md:` / `lg:` (miden la ventana, no la vista). Barras inferiores con `sticky bottom-0`, no `fixed`. Los diálogos y hojas de Radix salen del marco en escritorio: es aceptable.
- **`MarcoTableta`** (operador): hasta 1180 px, contenido `@container`.
- **`MarcoPanel`** (administración): barra lateral a partir de `lg`; debajo, la navegación pasa arriba y se desplaza en horizontal. Aquí sí se usan `md:` / `lg:` / `xl:`.
- Toda vista debe verse bien también en el otro tamaño (CONTRATO §4.11). Todos los `href` terminan en `/`.

## 6. Movimiento

- Solo con propósito: confirmar, cambio de contador, liberación de cupo, avance del bus. Nada decorativo.
- **Una sola curva** para toda la app: `cubic-bezier(0.22, 1, 0.36, 1)` (`--curva`). Las clases `ease-out`, `ease-in-out`, `ease-salida` y `ease-movimiento` y la transición por defecto apuntan todas a ella. Nunca `ease-in` ni curvas escritas a mano.
- Interacciones frecuentes (pestañas, filas, teclas, escaneo en la puerta): respuesta inmediata o ≤ 150 ms en color/opacidad. El resultado de validar en la puerta aparece **sin animación de entrada**.
- Duraciones: `duration-150` (pulsación, hover), `duration-200` (menús, aparecer), `duration-300` (hojas y entradas); máx. 320 ms.
- Nombrar propiedades: `transition-colors`, `transition-[opacity,scale]`; nunca `transition-all`. Entradas desde `scale-95` + opacidad, nunca desde 0. Hover = color o superficie (nada de `hover:scale` en tarjetas).
- Prohibidos `animate-pulse` y `animate-ping` (el `Skeleton` ya es estático). Excepción: un punto «en vivo» del bus o del lector.
- Desplazamientos y escalas solo bajo `motion-safe:`; el tema ya reduce todo bajo `prefers-reduced-motion`.
- `Button` ya escala a 0.96 al presionar. Hover en `hover:` (Tailwind 4 ya lo limita a punteros con hover).
- Todo cambio animado deja también una señal fija (texto, icono o color).

## 7. Estado y datos en la UI

- `ui/` lee el estado con los ganchos/selectores que exporta `aplicacion/`; no importa `zustand`, `datos/` ni funciones de `dominio/` (solo `import type`). Lo hace cumplir `npm run lint`.
- Hidratación: `src/<módulo>/ui/AccionesBarra.tsx` llama una vez a `useAlmacenSincronizado(almacen, opciones?)`:
  - Comedor: `useAlmacenSincronizado(almacen)` (escucha también otras ventanas del mismo navegador, P1).
  - **La Burra: `useAlmacenSincronizado(almacen, { sincronizarVentanas: false })`**: no se sincroniza entre ventanas (cada ventana movería el reloj; CONTRATO §4.4).
- Estado «Cargando demo…»: una pantalla que lea el almacén llama también al gancho (con las mismas opciones de su módulo) y, mientras devuelva `false`, muestra el componente compartido:

  ```tsx
  const listo = useAlmacenSincronizado(almacen, { sincronizarVentanas: false }); // Comedor: sin opciones
  if (!listo) return <CargandoDemo />;
  ```

  `CargandoDemo` aparece tras 300 ms, así no destella cuando el estado se recupera al instante. No usar `Skeleton` para esto.
- Nada de `Date.now()`, `new Date()` ni `Math.random()` para datos de la demo: la hora es el reloj de demostración del estado.

## 8. Mapa (La Burra)

- Componente de mapa con `dynamic(() => import("./Mapa"), { ssr: false })`; dentro, `import "leaflet/dist/leaflet.css"`.
- Los iconos por defecto de Leaflet se rompen con el empaquetador: usar `L.divIcon` con HTML propio (número de unidad + color de estado + icono o texto).
- Teselas de OpenStreetMap con atribución visible, fondo desaturado; la ruta o los buses en el acento y lo demás callado. Si no cargan (evento `tileerror` o sin conexión): fondo neutro `bg-hundida`, trazado, paraderos y buses visibles, y el aviso «Mapa base no disponible sin conexión».

## 9. Registrar una pantalla

1. Las rutas ya existen. Reemplaza el contenido del marcador en `src/<módulo>/ui/pantallas/<Nombre>.tsx` **conservando el nombre exportado** (`PantallaEstudiante`, `PantallaOperador`, `PantallaAdmin`, `PantallaAdminCupos`, `PantallaAdminEspera`, `PantallaAdminAnalitica`; en La Burra `PantallaEstudiante`, `PantallaConductor`, `PantallaAdmin`, `PantallaAdminIndicadores`).
2. Si usa estado o eventos, la primera línea es `"use client";`.
3. Subcomponentes en `src/<módulo>/ui/componentes/` (un componente por archivo, < 300 líneas).
4. Una ruta nueva requiere tocar `src/app/**`: no se hace; se reporta como desviación.
5. Antes de entregar: recorrer `REGLAS_UNSLOP.md` y correr `npm run lint`, `npm run test`, `npm run build`.

## 10. Red de seguridad para la demostración (T0c)

Manda `docs/PLAN_DEMO_SIN_FALLOS.md`. Ya resuelto en `src/compartido/` y `src/app/`; las pantallas no lo repiten.

- **Pantalla de recuperación**: `src/app/error.tsx` (errores en páginas y en los layouts de Comedor y La Burra) y `src/app/global-error.tsx` (error en el layout raíz) muestran `PantallaRecuperacion`: «Reiniciar demo» borra lo guardado de las dos apps (todas las claves `uni-*`) y recarga la portada; «Volver a la portada» recarga sin borrar. Solo atrapa errores **de renderizado**: un error dentro de un `onClick` no llega ahí, así que los manejadores no deben lanzar (las acciones de `aplicacion/` devuelven `{ ok: false, mensaje }`; mostrar el mensaje con `toast`).
- **Estado guardado a prueba de daños** (`crearAlmacen`): si lo guardado no es JSON, es de otra `version`, no es un objeto, le falta un campo de datos del estado inicial, un campo cambió de tipo o trae `null` donde el estado inicial no lo tiene, se descarta (y se borra) y se arranca de la semilla, sin errores en la consola. Un campo que en la semilla vale `null` acepta cualquier valor. Si el navegador no deja leer o escribir (modo privado, cuota llena), la demo sigue en memoria y no reintenta escribir durante 30 s. **Si cambia la forma del estado, sube la `version`** del almacén.
  - `guardarCadaMs` (opcional): escribe en el navegador a lo sumo cada tantos ms; lo pendiente se escribe siempre al ocultar, recargar o cerrar la página, y una nueva hidratación lo ve. La Burra usa 3000 (su reloj cambia cada segundo).
  - **Dos ventanas**: un reinicio hecho en otra ventana devuelve el almacén a la semilla aunque use `sincronizarVentanas: false` (borrado de su clave con `?reiniciar=1` o la recuperación; clave `uni-reinicio` que escribe `BotonReiniciarDemo` con los almacenes que esa ventana tenía abiertos). Varios componentes con el mismo almacén comparten un solo oyente `storage`.
- **Reinicio de emergencia**: cualquier ruta con `?reiniciar=1` (p. ej. `/comedor/admin/?reiniciar=1`) borra las claves `uni-*` y recarga la misma ruta sin el parámetro, con la semilla. Lo hace `ReinicioPorDireccion`, montado en `src/app/layout.tsx`. Para reiniciar desde código con recarga completa: `reiniciarYRecargar(destino)` de `@/compartido/estado`.
- **404 propio**: `src/app/not-found.tsx`, con «Volver a la portada».
- **Navegación solo a lo terminado**: la lista única es `src/compartido/rutasVisibles.ts` (`PANTALLAS_VISIBLES`). Por defecto solo las P0: Comedor estudiante, operador y admin; La Burra estudiante, conductor y admin. `MarcoPanel`, `SelectorRol` y los layouts de administración enlazan solo las visibles. Las páginas ocultables (`cupos/`, `espera/`, `analitica/`, `indicadores/`) van envueltas en `PantallaSiVisible`: si alguien entra por la dirección, va a la pantalla principal del rol (nunca ve «en construcción»).
  - **Activar una pantalla** = cambiar su `false` por `true` en `PANTALLAS_VISIBLES` y volver a compilar. Nada más.
  - **Enlaces dentro de una pantalla** (p. ej. «Ver lista de espera» en el panel): solo a rutas visibles. Usa `esRutaVisible(ruta)` de `@/compartido/rutasVisibles` antes de pintar el enlace, o enlaza solo a las P0.
- **Doble clic**: para acciones que no deben repetirse, `useAccionUnica`:

  ```tsx
  const { ejecutar, ocupado } = useAccionUnica(() => {
    const r = acciones.confirmarReserva(/* … */);
    if (r.ok) toast.success("Reserva confirmada");
    else toast.error(r.mensaje);
  });
  <Button onClick={() => ejecutar()} disabled={ocupado}>Confirmar reserva</Button>
  ```

  Ignora clics repetidos durante 500 ms (`{ esperaMs }` para cambiarlo) o hasta que termine la promesa que devuelva la acción (como mucho 10 s, `{ maxEsperaMs }`); frena también dos clics en el mismo instante. Nunca deja el botón bloqueado: se libera si la acción lanza, si la promesa no termina a tiempo y al desmontar. Los avisos repetibles pueden llevar `id` en `toast(…, { id })` para no apilarse.
- **Copia local**: `iniciar_demo.bat` en la raíz, que lanza `scripts/servir-demo.mjs` (servidor propio con `node:http`, sin dependencias ni internet; ver `README.md`).
- **Fuentes**: autoalojadas con `next/font/local`, sin `preload` y con `display: "fallback"` (`src/compartido/tema/fuentes.ts`): así Chromium no avisa «preloaded but not used» al recargar en la misma pestaña, y en local la fuente llega antes del primer pintado (sin cambio visible).
