# Reglas «unslop»: lista de comprobación de diseño (I3)

Fuente: repositorio `heydamir/unslop`, commit `620163eedb3529d9cd23a3994ed8d287d06f760d` (15-11-2026), de Damir Sokolovsky (@heydamir), licencia **CC BY 4.0**: se puede adaptar, incluso con fines comerciales, citando autor y enlace (https://github.com/heydamir/unslop). Destilado y adaptado el 21-11-2026; solo se leyó, no se instaló ni ejecutó nada. Donde una regla choque con `ESTILO_UNI.md`, manda la sección final.

**Cómo usarla.** Quien construye: aplicar en este orden (espaciado → color → iconos → textos → tipografía → composición → detalles → gráficos → movimiento) y terminar cada paso en toda la pantalla antes del siguiente. Quien audita: recorrer cada regla, anotar «cumple / no cumple + dónde» y exigir la corrección. Formato: ✗ patrón de IA a evitar → ✓ qué hacer.

## 0. Dirección (antes de dibujar)
- [ ] ✗ Pantalla limpia pero intercambiable con cualquier otro producto → ✓ escribir 5 líneas por app: producto (qué y para quién), carácter (2–3 palabras concretas; prohibidas «moderno, limpio, minimalista, premium»), mundo (comedor universitario, bus y ruta, oficina de bienestar), momentos (1–2 lugares con color y detalle) y un detalle firma usado siempre igual.
- [ ] ✗ Riqueza repartida por botones, bordes, fondos → ✓ cromo (navegación, botones, texto) callado; la riqueza va en 1–2 momentos de contenido (el carné con su código, el mapa con la ruta, el gráfico principal).
- [ ] Prueba de plantilla (auditor): si se cambia «Comedor UNI» por otro nombre y la pantalla sigue sirviendo, falta dirección en textos, momento y detalle firma.

## 1. Composición y espaciado
- [ ] ✗ Valores sueltos (`mt-[13px]`, `h-[31px]`) → ✓ todo en múltiplos de 4 (escala 4, 8, 12, 16, 20, 24, 32, 40, 48, 64). Se permite 2 px dentro de controles pequeños.
- [ ] ✗ Filas de una lista con alturas o separaciones distintas; tarjetas hermanas con relleno distinto → ✓ lo igual mide igual.
- [ ] ✗ Un grupo más cerca del vecino que de sus propios elementos → ✓ espacio dentro del grupo menor que entre grupos (ej. 24 arriba de un rótulo de sección, 8 abajo).
- [ ] ✗ Iconos, rótulos o cifras corridos fuera de su columna → ✓ iconos en una columna, rótulos que empiezan en la misma línea, cifras alineadas a la derecha.
- [ ] Relleno según densidad: paneles y barras laterales 16; tarjetas 20–24; borde de página 24–32 (celular 16).
- [ ] Panel admin: barra lateral 240–280, contenido fluido con tope ~1440–1600, cabecera 56–64; filas de navegación 32–36 con 2–4 entre ellas. ✗ Encoger la app en una columna centrada estrecha.
- [ ] Celular y tableta: altura táctil 40–44 mínimo (terminal del operador: 48 o más). En celular todo se apila en orden de lectura; una vista densa se simplifica (menos filas/columnas), no se achica. Ningún texto < 11 px (en este proyecto, mínimo 13 px).
- [ ] ✗ Grilla de tarjetas iguales, cada una con el mismo contenido («bento») → ✓ ritmo con tamaños distintos: 3–4 indicadores compactos arriba y un bloque ancho (mapa o gráfico) debajo, o gráfico ancho junto a una lista estrecha.
- [ ] Una acción primaria y como máximo una secundaria por bloque. ✗ Tres botones o chips apilados bajo el titular.

## 2. Color
- [ ] ✗ Degradados de un tono a otro (violeta→azul, granate→rosa) en fondos, tarjetas, botones o ítem activo → ✓ superficie plana; solo se tolera un cambio leve dentro de un mismo neutro.
- [ ] ✗ Texto con degradado, brillos de color (`shadow-[0_0_20px_…]`), sombras de color, manchas difusas o «blobs» detrás del contenido, bordes neón → ✓ eliminarlos.
- [ ] ✗ Cinco tonos casi iguales para el texto → ✓ tres papeles: principal, secundario, atenuado (este último solo para metadatos, con ≥4,5:1).
- [ ] ✗ Todo resaltado, nada destaca → ✓ un solo acento (granate) usado poco: acción primaria, selección y la cifra que importa. Cubre pocos por ciento de la pantalla.
- [ ] En apps y paneles las superficies se mantienen casi neutras; el «mundo» se nota en el acento, el gráfico y los momentos, no en el fondo. ✗ Fondo que se lee como color.
- [ ] Contraste: texto sobre acento ≥4,5:1; acento usado como texto sobre fondo claro también ≥4,5:1.
- [ ] Colores semánticos (verde bien, rojo error, ámbar aviso) solo con significado y bajados de tono para convivir con la paleta. ✗ Rojo de error que compita con el granate: usar un rojo distinto y siempre con icono o texto.
- [ ] Bordes: línea fina con el color del texto al 6–10 %. Sombras en tema claro: neutras, pequeñas y suaves (`0 1px 2px rgba(0,0,0,.05)`; flotantes `0 8px 24px rgba(0,0,0,.06)`). ✗ Tarjetas de vidrio con reflejo blanco y sombra de color.

## 3. Tipografía
- [ ] ✗ Titulares en peso 800–900 → ✓ jerarquía por tamaño y color; pesos 400 y 500, 600 para énfasis raro.
- [ ] ✗ Demasiados tamaños y pesos en una pantalla → ✓ pocos tamaños de una escala (12 meta, 13–14 secundario, 14–16 cuerpo, 28–32 cifras de tarjeta, 28–36 título de página).
- [ ] ✗ Rótulos en MAYÚSCULAS con espaciado amplio («PAGADO ESTE MES») → ✓ tipo oración («Pagado este mes»). Excepción UNI: ver sección final.
- [ ] ✗ Espaciado negativo en texto pequeño → ✓ 0 bajo 16 px; negativo solo en titulares grandes (≥40 px).
- [ ] ✗ Cifras en formatos mezclados (S/ 4 210 junto a S/ 12,860.40; «07») → ✓ un solo formato y `tabular-nums` en toda cifra que se compare.
- [ ] ✗ Cursiva para enfatizar → ✓ color o peso.
- [ ] Una familia para la interfaz + como máximo una compañera (condensada para titulares cortos, o monoespaciada para códigos y metadatos).

## 4. Componentes y detalles
- [ ] ✗ Todo en forma de píldora (buscador, botones, tarjetas) → ✓ radio según tamaño: etiqueta 4–6, botón y campo 8–10, tarjeta 12–16, panel 14–20.
- [ ] Radio anidado: interior = exterior − relleno, nunca < 4 (tarjeta de 16 con relleno 8 → elementos de 8).
- [ ] ✗ Píldoras brillantes para contadores, estados o atajos → ✓ texto discreto (a menudo mono y atenuado) o un punto de estado pequeño.
- [ ] ✗ Insignias «PRO», «Nuevo ✨», «Beta 🚀» → ✓ quitarlas; si de verdad hacen falta, texto discreto.
- [ ] ✗ Ítem activo con degradado y brillo → ✓ un escalón de superficie (`--accent-soft`) y línea fina.
- [ ] Estados hover, foco y presionado existen y quedan dentro de la paleta; anillo de foco visible para teclado.
- [ ] Tablas: cabecera, fila en uso, fila seleccionada y foco de teclado se distinguen entre sí.
- [ ] Marca: nombre del producto en texto con la familia principal. ✗ Logotipo en loseta degradada con chispa, esfera brillante o punto luminoso.

## 5. Textos de interfaz
- [ ] ✗ Saludo como titular («¡Bienvenido de nuevo, Ana! 👋») → ✓ el titular nombra el contexto: «Menú de hoy · viernes 21», «Ruta 3 · en servicio», «Noviembre 2026».
- [ ] ✗ Signos de exclamación (y «¡¡ !!») → ✓ enunciado llano. Mensajes de éxito incluidos: «Reserva confirmada».
- [ ] ✗ Marcadores largos («Busca lo que quieras…») → ✓ «Buscar».
- [ ] ✗ Variaciones sin referencia («+12 %!!») → ✓ «+12 % vs. semana anterior», «38 raciones menos que ayer».
- [ ] ✗ Punto final en titulares, rótulos, botones y leyendas → ✓ sin punto; solo los párrafos de varias oraciones llevan puntos.
- [ ] ✗ Palabras de humo («potencia», «sin fricción», «revoluciona», «con IA» en todo) → ✓ decir lo que hace.
- [ ] ✗ Afirmaciones no comprobables («usado por 10 000 alumnos») → ✓ quitarlas o volverlas concretas si son verdad.
- [ ] ✗ Datos de relleno falsos («123 456», «[X]», «Lorem») → ✓ datos ficticios verosímiles (códigos tipo 20231234A, horarios reales de comedor, nombres de paraderos plausibles), marcados como ficticios donde corresponda.

## 6. Gráficos, indicadores y mapa (panel admin)
- [ ] ✗ Tarjetas de indicador con minigráficos, iconos o barritas de relleno → ✓ rótulo + cifra grande + variación con su referencia. Nada más.
- [ ] ✗ Dos o más gráficos del mismo tamaño compitiendo → ✓ un gráfico principal claramente el más grande (≥2/3 del ancho, 280–360 de alto); lo demás es más pequeño y de otro tipo (lista ordenada con barras finas, tabla corta).
- [ ] Tipo según dato: tendencia = línea; comparación = barras; proporción = una barra apilada o lista con barras; meta única = barra de progreso.
- [ ] ✗ Barras arcoíris dentro de una misma serie, barras brillantes o redondeadas en píldora, días en mayúsculas → ✓ cuadrícula atenuada, etiquetas pequeñas y atenuadas (mono), una o dos series.
- [ ] Un acento por gráfico: lo que importa (hoy, la ruta seguida, la meta) en granate; el resto en escalones de gris. Varios tonos solo si hay que distinguir series, y aun así uno manda.
- [ ] Mapa: es el «momento» del panel; fondo de mapa desaturado, la ruta o los buses en el acento y lo demás callado. ✗ Marcadores de colores sin significado.
- [ ] ✗ Gráfico de relleno sin mensaje → ✓ datos que cuenten algo (ocupación por hora, raciones vs. capacidad).

## 7. Movimiento
- [ ] ✗ `animate-pulse` / `animate-ping` / brillos que respiran en cosas que no están en vivo → ✓ estático. Excepción válida: un punto «en vivo» del bus o del lector (detalle firma), solo ahí.
- [ ] ✗ `transition-all`, `hover:scale` en tarjetas, rebotes, desplazamientos de más de unos px al pasar el cursor → ✓ hover = cambio de color o superficie; presionar = escala 0,97–0,98.
- [ ] Animar solo color, fondo, borde, opacidad y transform (`transition-colors`, `transition-[transform,opacity]`). ✗ Animar width, height, top, left, márgenes o desenfoques grandes (se traban en equipos modestos: importante para la tableta).
- [ ] Una sola curva (`cubic-bezier(0.22,1,0.36,1)`) y pocas duraciones: 120–180 ms respuesta; 160–220 menús; 300–500 entradas y hojas; escalonado 40–60 ms, máx. 6 elementos.
- [ ] Como máximo una entrada al cargar (aparecer y subir 6–12 px). ✗ Cada tarjeta entrando desde un lado distinto, parallax, elementos flotando.
- [ ] Una cifra que cambia puede interpolarse (contador de raciones, asientos libres).

## 8. Iconos e imágenes
- [ ] ✗ Emoji como iconos, en rótulos, estados o contadores (🏠 🚌 🍽️ ⚠️ «18 👤») → ✓ iconos de línea de un solo juego (lucide, ya incluido con shadcn/ui) o nada.
- [ ] Un tamaño y un trazo: 16 o 18 px, trazo 1,5 (en celular/tableta se admite 20–24 para objetivos táctiles, mismo trazo).
- [ ] Los iconos toman el color de su texto (secundario o atenuado). ✗ Iconos de colores propios.
- [ ] Caja de icono de ancho fijo y separación fija al rótulo (8–10) para que los rótulos alineen.
- [ ] ✗ Icono que no aporta (uno en cada título de tarjeta) → ✓ quitarlo; categorías que necesiten color = punto pequeño.
- [ ] ✗ ✨ para todo lo «inteligente», robots, cerebros, circuitos, esferas 3D, nebulosas → ✓ eliminar. Apps y paneles casi nunca necesitan imágenes generadas; solo estados vacíos o bienvenida.
- [ ] ✗ Texto, botones o logos dentro de una imagen; imagen con borde duro de otro color → ✓ texto real en la página; bordes fundidos al fondo.

## Choques con `ESTILO_UNI.md` y cómo resolverlos (manda la estética UNI)
`DISENO.md` no existe aún. Choques con `ESTILO_UNI.md`:
1. **Mayúsculas condensadas y antetítulo espaciado** (UNI) vs. «tipo oración siempre» (unslop): se permiten solo en títulos de sección cortos (≤3 palabras) y en la marca «COMEDOR UNI»; rótulos, botones, navegación y cuerpo van en tipo oración. Antetítulo en mayúsculas: máximo uno por pantalla (acceso).
2. **Pesos 700–800 en titulares** (UNI) vs. 400–600: Barlow Semi Condensed 600–700 solo en esos títulos y cifras clave; la interfaz (Source Sans 3) en 400/600.
3. **Franja granate de cabecera y banda granate con cifras en oro** (UNI) vs. «cromo callado, acento escaso»: la banda granate cuenta como el «momento» de esa pantalla (una por pantalla); entonces el resto queda neutro y no se añade otro bloque de color.
4. **Velo degradado granate sobre foto** (acceso tipo SGD) vs. «sin degradados»: válido porque es un solo tono variando opacidad, no tono a tono; solo en la pantalla de acceso. Nunca granate→rosa.
5. **Fondo cálido #faf7f5** vs. superficies neutras: se mantiene (saturación muy baja, no se lee como color).
6. **Oro #e6d9aa como segundo color**: en paneles y gráficos es un detalle, no un segundo acento; los gráficos siguen con un solo acento granate.
