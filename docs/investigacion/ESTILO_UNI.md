# Estilo visual de los sistemas web de la UNI (I2)

Medido el 21-11-2026 con navegador automatizado (Playwright, Chromium), leyendo estilos calculados (`getComputedStyle`) y fuentes cargadas (`document.fonts`). Capturas en `capturas\` (escritorio 1440 px, celular 390 px). Solo páginas públicas; no se inició sesión ni se envió ningún formulario.

## Páginas revisadas

| Sitio | URL | Estado |
|---|---|---|
| Portal institucional | https://portal.uni.edu.pe/ | OK (Joomla, plantilla `gk_university`) |
| www.uni.edu.pe | https://www.uni.edu.pe/ | No abre: certificado inválido (`ERR_CERT_COMMON_NAME_INVALID`), 2 intentos |
| Intralu (alumnos) | https://intralu.uni.edu.pe → redirige a https://alumnos.uni.edu.pe/login | OK (pantalla de acceso) |
| SGD / Mesa de partes virtual | https://sgduni.uni.edu.pe/sso-Web/login.xhtml | OK (PrimeFaces, rediseñado) |
| Mesa de partes (página del portal) | https://portal.uni.edu.pe/index.php/accesos/mesa-de-partes-virtual | OK |
| Bienestar Universitario | https://portal.uni.edu.pe/index.php/bienestar-universitario | OK |
| Comedor (Servicio de Alimentación) | https://portal.uni.edu.pe/index.php/servicios/122-servicio-de-alimentacion-comedor-universitario | OK (solo texto y fotos; sin horarios ni menú) |
| Buses de la UNI | https://portal.uni.edu.pe/index.php/servicios/212-buses-de-la-uni | OK, pero la página es una imagen sin texto útil |
| Carné universitario | — | No hay página pública de la UNI con el formato; el carné lo emite SUNEDU (modelo 2025: código de barras + QR de validación) |

## Colores medidos

| Sitio | Hex | Dónde se usa |
|---|---|---|
| Portal | **#711610** | Franja de estadísticas (fondo), títulos de sección «Noticias/Agenda» (texto 40 px), barra de progreso del carrusel |
| Portal | #711610 al 89 % | Barra superior de accesos rápidos (APPS UNI, ADMISIÓN…), 50 px de alto |
| Portal | #e6d9aa (oro/arena) | Botón «Más noticias», texto sobre granate en estadísticas, borde de fechas de agenda; al 15–40 % como fondo de bandas (Facultades, Destacados) |
| Portal | #401817 | Fondo oscuro detrás del carrusel principal |
| Portal | #fa7252 (coral) | Enlaces de contenido y botón «Archivo de noticias» (herencia de la plantilla comprada; contraste 2,77:1 sobre blanco, **no cumple AA**) |
| Portal | #333333 / #666666 / #999999 | Texto de cuerpo / pie de página / metadatos |
| Intralu | **#711610** | Botón primario «Ingresar», borde del campo con foco, enlace «¿Olvidaste tu contraseña?» |
| Intralu | #f8f7fa, #ffffff, #e2e2e2 | Panel de ilustración, fondo de formulario, fondo de página |
| Intralu | #5d596c / #6f6b7d | Título / texto (gris violáceo de la plantilla Vuexy) |
| SGD | #5a1020 | Fondo de página; capa degradada `rgba(92,12,28,.72→.45)` sobre foto del campus |
| SGD | #99020b | Botón «Ingresar», enlace de recuperación |
| SGD | #f3a0b5 | Resalte rosado de la palabra «SGD» en el titular |
| SGD | #1c2434 / #667085 / #98a2b3 | Texto de tarjeta / texto secundario / iconos |

**Granate institucional dominante: `#711610`** (rgb 113, 22, 16). Es el mismo valor exacto en el portal y en Intralu; el SGD usa una variante más fría y oscura (#5a1020) y un rojo más vivo para el botón (#99020b). El complemento propio de la UNI es el **oro/arena #e6d9aa**.

## Tipografías medidas

| Sitio | Títulos | Texto | Observación |
|---|---|---|---|
| Portal | Barlow Semi Condensed 600–700, mayúsculas; H2 carrusel 48 px, títulos de sección 40 px, menú 22 px | Jost 300 (se cargó solo el corte 400), 14 px, interlineado amplio | Pie 12 px #666 |
| Intralu | Public Sans 500, 22 px | Public Sans 400, 15 px | Plantilla Vuexy (Bootstrap 5) recoloreada |
| SGD | Source Sans Pro 800, 40 px (titular), 28 px (tarjeta) | Source Sans 3 400–700, 14–16 px | Etiquetas en Segoe UI 10 px (demasiado pequeñas); antetítulo 12 px, mayúsculas, espaciado 2,16 px |

## Rasgos de composición que se repiten

- **Cabecera**: escudo circular blanco a la izquierda + «UNIVERSIDAD NACIONAL DE INGENIERÍA» en 2–3 líneas, mayúsculas, peso fuerte, blanco. En el SGD se añade el lema «Ciencia, Tecnología y Desarrollo para un mejor país» separado por una línea vertical.
- **Fotografía del campus o de la comunidad** a pantalla completa con velo granate o negro (portal: carrusel; SGD: pabellón central con degradado granate a la izquierda).
- **Franjas de color a todo el ancho**: barra superior granate traslúcida; banda granate con cifras (11 facultades, 30 carreras…) en oro; bandas arena suaves para listados.
- **Títulos de sección centrados, granate, condensados y en mayúsculas** («NOTICIAS», «AGENDA», «FACULTADES»).
- **Tarjetas**: en el portal son planas (radio 0, borde #eee 0,8 px), salvo las imágenes de noticias (radio 12 px); siglas de facultad grandes en arena (FIGMM, FIC…). En el SGD la tarjeta de acceso tiene radio 22 px y sombra `0 18px 48px rgba(28,36,52,.18)`.
- **Formularios de acceso**: tarjeta blanca a la derecha sobre foto (SGD) o ilustración a la izquierda + formulario a la derecha (Intralu). Botón primario a todo el ancho, granate, 38–46 px de alto, radio 6–12 px; campos de 38–46 px.
- **Pie**: texto gris pequeño (12 px #666), dirección «Av. Túpac Amaru 210, Rímac», iconos sociales circulares con borde, enlaces de interés en 5 columnas con encabezado granate.
- **Escudo** omnipresente (cabecera, sello circular de 52 px en el SGD).

## Qué tomar (para que un producto nuevo se sienta «de la UNI»)

1. Granate #711610 como color de marca: botón primario, enlaces, títulos de sección y una franja de cabecera.
2. Oro/arena #e6d9aa como segundo color: detalles, chips, cifras sobre granate, bandas suaves (#f6efdc).
3. Títulos condensados en mayúsculas para encabezados cortos (equivalente libre de Barlow Semi Condensed) y una sans humanista para el texto.
4. Marca en texto: «UNI» + nombre del servicio, en 2 líneas, mayúsculas, peso 700–800, como hace la cabecera oficial.
5. Antetítulo pequeño en mayúsculas con espaciado amplio sobre el titular (patrón SGD «BIENVENIDO»).
6. Banda granate con cifras clave en oro (útil para «raciones de hoy», «buses en ruta»).
7. Pantalla de acceso tipo SGD: velo granate degradado sobre foto propia + tarjeta blanca redondeada con un solo botón a todo el ancho.
8. Fecha en bloque cuadrado (día de la semana + día) con borde, como la agenda del portal: sirve para menús por día y horarios.
9. Usar «Código UNI» como rótulo del campo de usuario (es el término que usa Intralu).

## Qué NO copiar

- El coral #fa7252 de la plantilla del portal: no es institucional y no cumple contraste (2,77:1).
- Texto de cuerpo Jost 300 a 14 px y metadatos #999 (2,85:1): se lee mal, sobre todo en celular.
- Textos con sombra pesada sobre fotos (menú del portal) y titulares de carrusel de 17 px en celular.
- Etiquetas de formulario de 10 px (SGD) y emoji en el saludo (Intralu «👋»).
- El gris violáceo y la ilustración genérica de la plantilla Vuexy (Intralu): delatan plantilla comprada.
- Páginas de servicio que solo son una imagen (Buses) o texto corrido sin datos útiles (Comedor: sin horario ni menú).
- Tarjetas planas sin jerarquía y listas de 5 columnas de enlaces densos.
- Mezcla de tres granates distintos (#711610, #5a1020, #99020b): fijar uno solo y derivar el resto.

## Propuesta de variables del tema `granate`

Contrastes WCAG 2.1 calculados con la fórmula de luminancia relativa (script en Python).

| Variable | Valor | Uso | Contraste comprobado |
|---|---|---|---|
| `--accent` | `#711610` | Botón primario, enlaces, títulos de sección | blanco sobre él 11,51:1; sobre `--bg` 10,79:1 |
| `--accent-strong` | `#5a0f0b` | Hover / activo / presionado | blanco sobre él 13,93:1 |
| `--accent-soft` | `#f7eeec` | Fondos de chips, filas seleccionadas, avisos | `--accent` sobre él 10,08:1 |
| `--on-accent` | `#ffffff` | Texto e iconos sobre granate | 11,51:1 |
| `--gold` | `#e6d9aa` | Detalles, cifras sobre granate | sobre `--accent` 8,15:1; `--text` sobre él 12,19:1 |
| `--gold-soft` | `#f6efdc` | Bandas suaves | `--accent` sobre él 10,03:1 |
| `--bg` | `#faf7f5` | Fondo de página (blanco cálido) | `--text` 16,14:1 |
| `--surface` | `#ffffff` | Tarjetas, formularios | `--text` 17,21:1 |
| `--border` | `#e3dcd8` | Separadores decorativos | 1,36:1 (solo decorativo) |
| `--border-strong` | `#8a7f7b` | Borde de campos y controles | 3,89:1 (cumple 3:1 de componentes) |
| `--text` | `#1f1a19` | Texto principal | 17,21:1 sobre blanco |
| `--text-muted` | `#5e5553` | Texto secundario, metadatos | 7,24:1 sobre blanco; 6,79:1 sobre `--bg` |

Radios sugeridos: 12 px tarjetas, 10 px botones y campos (punto medio entre Intralu 6 px y SGD 12–22 px). Sombra de tarjeta: `0 1px 2px rgba(31,26,25,.06), 0 8px 24px rgba(31,26,25,.08)`. Foco visible: anillo de 3 px `rgba(113,22,16,.35)`.

**Tipografía recomendada (licencia OFL, autoalojable con woff2):**
- Títulos: **Barlow Semi Condensed** 600/700 (es la misma que usa el portal; libre en Google Fonts/Fontsource), solo para encabezados cortos y cifras.
- Texto e interfaz: **Source Sans 3** 400/600/700 (la del SGD; muy legible en celular, cifras tabulares). Alternativa: Public Sans (la de Intralu).
- Mínimos: cuerpo 16 px en celular, etiquetas 13–14 px peso 600.

## Nota legal

Los prototipos **no deben usar el escudo, el sello ni logotipos oficiales de la UNI**, ni fotos tomadas de sus sitios: solo marca en texto (p. ej. «Comedor UNI», «La Burra UNI») y fotografías propias o libres. El escudo es un signo institucional cuyo uso requiere autorización de la universidad; usarlo en un prototipo no oficial puede hacerlo pasar por sistema oficial.

## Datos de referencia (sin datos reales de personas)

- El usuario de Intralu se rotula «Código Uni». Formato habitual del código de alumno: 8 dígitos + 1 letra (año de ingreso + correlativo + letra, p. ej. `20231234A`); **no verificado en fuente oficial**, usar solo como ejemplo ficticio.
- El carné universitario lo emite SUNEDU (modelo 2025 con código de barras y QR de validación en línea); la UNI no publica su diseño. Para el prototipo, simular un código de barras Code 128 del código de alumno ficticio.
