# Plan: unificación (22-11-2026, noche)

## Qué pidió el cliente

Fuentes en `docs/fuentes/cliente_2026-11-22/` (transcripción del audio, mensajes del socio comercial y resumen de su versión de la demo).

- Le gustó la demostración. Única observación: **quiere que todo se integre en uno solo**. «Hay que demostrarle que de ser posible se hace, y de no ser posible hay que dar una alternativa.»
- «Todo» = lo que ya tenemos (Comedor y La Burra) más dos sistemas que la universidad ya usa: el portal del alumno **INTRALU** (`alumnos.uni.edu.pe`) y la **Mesa de Partes Virtual** (`sgduni.uni.edu.pe`).
- Se necesita el MVP ajustado y un **informe técnico**: cómo se hace, alternativas y costo (tiempo e infraestructura). La universidad dará los accesos que se pidan. Tamaño: 11 000 a 13 000 estudiantes.

## Decisiones de César (22-11, 19:45)

1. La unificación se muestra como **portal único con cuatro módulos**. INTRALU y Mesa de Partes aparecen como accesos rotulados «Integración propuesta», **sin inventar sus pantallas**.
2. La versión del socio se toma como nuestra demo más añadidos; su resumen (`Demos-UNI-resumen.md`) es la especificación de esos añadidos.
3. Sin validación cruzada en cada paso: una sola auditoría al final.

Sigue mandando `docs/PLAN_DEMO_SIN_FALLOS.md`: nada puede fallar al presentar. Lo que no llegue probado se oculta.

## Tareas

| Id | Tarea | Depende de |
|---|---|---|
| R1 | Revisión de la versión del socio frente a la nuestra (documento interno) | — |
| I1 | Investigación con fuentes: integración, normas, contratación, costos (`docs/investigacion/INTEGRACION_UNI_FUENTES.md`) | — |
| U1 | Portal único con cuatro módulos (especificación abajo) | — |
| U2 | Añadidos de la versión del socio que más valor visible dan (lista cerrada tras R1) | R1 |
| T1 | Informe técnico de unificación, con alternativas y costos | I1, R1 |
| V3 | Batería final del conjunto, guion y lista de verificación al día, copia al Drive | U1, U2 |

---

## U1 — Portal único (especificación)

### Objetivo

Que al abrir la demo se entienda en diez segundos: **una sola cuenta, un solo portal, cuatro servicios**. Dos ya funcionan como demostración (Comedor, La Burra); dos son sistemas existentes de la universidad que se conectan (INTRALU, Mesa de Partes).

### Pantallas

**1. Portada `/` (se reescribe `src/app/page.tsx`).**

- Banda granate (se conserva el estilo actual). Rótulo pequeño: «Portal del estudiante · prototipo». Título: «Los servicios del estudiante, en un solo portal». Bajada: «Una sola cuenta institucional para el comedor, el transporte, el portal del alumno y los trámites.»
- Franja de identidad bajo la banda: «Sesión de demostración · cuenta institucional» con el nombre y código del estudiante de muestra que ya usa el Comedor (tomarlo de los datos existentes; no crear otro). Sin formulario de ingreso: no hay nada que pueda fallar.
- Cuatro tarjetas en una rejilla (2×2 en escritorio a 1366 y 1280; una columna en celular), en este orden:

  | Tarjeta | Nota superior | Distintivo | Texto | Botón | Destino |
  |---|---|---|---|---|---|
  | Portal del alumno (INTRALU) | Sistema de la universidad | «Integración propuesta» | «Matrícula, notas y datos del alumno. Se entra con la misma cuenta, sin volver a escribir la clave.» | «Ver cómo se integra» | `/integracion/intralu/` |
  | Mesa de Partes Virtual | Sistema de la universidad | «Integración propuesta» | «Trámites y seguimiento de expedientes. El estado de cada trámite se vería aquí como aviso.» | «Ver cómo se integra» | `/integracion/mesa-de-partes/` |
  | Comedor UNI | Servicio de alimentación | «Demostración navegable» | (texto actual) | «Abrir demo» | `/comedor/estudiante/` |
  | La Burra UNI | Transporte universitario | «Demostración navegable» | (texto actual) | «Abrir demo» | `/burra/estudiante/` |

  Las dos tarjetas de «Integración propuesta» se distinguen sin parecer deshabilitadas (borde y distintivo en tono neutro u oro; las de demostración, con el granate). Las cuatro son enlaces completos, con foco visible.
- Bloque «Cómo se unen» (sustituye a «Cómo recorrer la demo», cuyos tres pasos pasan a una línea compacta debajo): tres niveles, de menor a mayor esfuerzo, como lista numerada horizontal:
  1. **Acceso único** — «Un portal con los cuatro servicios.»
  2. **Un solo ingreso** — «La misma cuenta institucional abre los cuatro.»
  3. **Datos compartidos** — «El comedor y el transporte leen del sistema académico quién es alumno activo.»
  Con la nota: «El prototipo muestra el nivel 1. Los niveles 2 y 3 dependen de los accesos que entregue la universidad.»
- Se conserva el párrafo final de «solo de pantalla… no se usan logotipos oficiales…», ajustando «ni conexión con sistemas de la universidad» para que siga siendo cierto.

**2. Páginas de integración `/integracion/intralu/` y `/integracion/mesa-de-partes/`** (nuevas; un solo componente compartido con dos fichas de datos).

Cada una, con la misma cabecera del portal y un enlace «Volver al portal»:

- Título: nombre del sistema. Distintivo «Integración propuesta — no es una pantalla del sistema real».
- Tres columnas (apiladas en celular):
  - **Hoy**: dónde está (dirección escrita como texto) y cómo se entra hoy (INTRALU: código UNI y contraseña, o cuenta de Google institucional; Mesa de Partes: usuario y contraseña con registro previo).
  - **Con el portal único**: qué cambia para el estudiante (un solo ingreso; acceso desde el portal; avisos en un solo lugar).
  - **Qué se necesita de la universidad**: lista corta (INTRALU: validar la cuenta institucional y consultar si el alumno está activo, su facultad y su código; Mesa de Partes: consultar el estado de los trámites del usuario; en ambos: un responsable técnico y un ambiente de pruebas).
- Para INTRALU, un recuadro «Para qué sirve en Comedor y La Burra»: «Solo reserva quien es alumno activo; el carnet y el código salen del padrón, no se digitan.»
- Un enlace secundario «Abrir el sitio actual» (nueva pestaña, `rel="noopener noreferrer"`), claramente externo. La página debe verse completa sin internet.
- **No** se dibujan pantallas, tablas de notas ni expedientes de muestra. **No** se usan logotipos ni escudos.

**3. Regreso al portal.** Desde cualquier pantalla de Comedor y La Burra debe haber una forma visible de volver a `/` (si la barra superior ya la tiene, comprobar que diga «Portal» o equivalente y no «Prototipos»; cambiar solo el texto).

### Reglas

- Diseño: `docs/DISENO.md` y `docs/investigacion/REGLAS_UNSLOP.md`. Granate `#711610`. Sin adornos nuevos, sin iconos decorativos de relleno, sin degradados.
- Archivos permitidos: `src/app/page.tsx`, `src/app/integracion/**` (nuevo), `src/compartido/componentes/**` (solo si hace falta un componente compartido o cambiar el texto del enlace de regreso), `src/compartido/rutasVisibles.ts` (añadir las dos rutas nuevas como visibles) y sus pruebas. **No tocar** `src/comedor/**` ni `src/burra/**` salvo el texto del enlace de regreso, ni `docs/ESTADO.md`, `docs/GUION_DEMO.md`, `docs/LISTA_VERIFICACION_PREVIA.md`, ni las baterías de `docs/revision/`.
- Pruebas exigidas: una prueba de componente de la portada (cuatro tarjetas, destinos correctos, distintivos) y otra de las páginas de integración (título, tres bloques, enlace de regreso). `npx vitest run`, `npm run lint`, `npx tsc --noEmit` y `npm run build` limpios; `out/integracion/intralu/index.html` y `out/integracion/mesa-de-partes/index.html` deben existir.
- **Sin navegador**: la comprobación en navegador la hace la batería final (V3).
- Git: un solo commit `U1: portal único con cuatro módulos`, con `git add <rutas por nombre>`; nunca `-A`, sin enmendar, sin push. No tocar `BarraSimulaciones.tsx` de la raíz.
- Informe final (máx. 25 líneas): archivos cambiados, salida literal de las cuatro verificaciones, textos exactos de la portada (para el guion) y desviaciones con su motivo.

---

## Resultado de R1 e I1 (22-11, 21:00) y decisiones del orquestador

- **R1**: la versión del socio es una maqueta de interfaz hecha sobre nuestra demo publicada; sirve como referencia de funciones y de aspecto, no como base de código. **La demostración se hace con nuestro MVP**, que ya tiene el portal único. Traer sus seis añadidos más visibles se estima en 57–81 horas: no entra esta noche.
- **U2 queda para después del lunes**, en este orden: turno del conductor (horómetro, combustible, lista de chequeo; RF-29 a RF-32), menús por fecha (RF-008), «Estoy en el paradero». Flota, mantenimiento y combustible (RF-36, RF-37) como fase siguiente. La reserva de asiento no la pide ningún requisito: se consulta al cliente antes de hacerla.
- **I1** (`docs/investigacion/INTEGRACION_UNI_FUENTES.md`): base de hechos del informe técnico.

## T1 — Informe técnico de unificación (especificación)

### Entregables

1. `docs/informe/INFORME_TECNICO_UNIFICACION.md` y su PDF `docs/informe/AGX_UNI_Informe_Tecnico_Unificacion.pdf` — **para el cliente** (lo leerá una autoridad de la universidad, no técnica). 8 a 12 páginas.
2. `docs/interno/COSTEO_INTERNO_UNIFICACION.md` — **solo interno** (no va al cliente ni al Drive compartido): esfuerzo, costo, ruta de contratación y escenarios de precio.

### Tesis del informe (decidida)

**Sí es posible unificar.** Se propone por niveles, cada uno útil por sí mismo, de modo que la universidad no dependa del nivel siguiente para empezar:

| Nivel | Qué ve el estudiante | Qué exige de la universidad | Situación |
|---|---|---|---|
| 1. Acceso único | Un portal con los cuatro servicios | Nada | Ya mostrado en el prototipo |
| 2. Un solo ingreso | La cuenta institucional de Google abre el portal, el Comedor y La Burra; INTRALU ya admite esa misma cuenta | Registrar la aplicación en la cuenta institucional de Google (la oficina que la administre) | Viable a corto plazo |
| 3. Datos compartidos | Solo reserva quien es alumno activo; el estado de sus trámites aparece como aviso en el portal | Un servicio o vista de solo lectura del padrón (DIRCE) y otro del estado de trámites (OTI, SGDUNI) | Viable; el plazo depende de la universidad |

Alternativas que se explican y por qué no se recomiendan como punto de partida: (a) rehacer INTRALU o la Mesa de Partes dentro del sistema nuevo (duplica sistemas con valor legal —firma digital, expediente—, plazo y riesgo altos); (b) leer sus pantallas de forma automática sin servicio oficial (frágil, sin sustento de seguridad ni de datos personales). **Alternativa si la universidad no puede abrir servicios:** carga periódica del padrón por archivo (diaria o semanal) para el nivel 3 del Comedor y La Burra, y acceso por enlace a la Mesa de Partes.

### Índice

1. Resumen para la decisión (media página: qué se pidió, respuesta, recomendación, qué se necesita de la universidad).
2. Qué se unifica: los cuatro servicios hoy (tabla: servicio, quién lo opera, cómo se entra, estado).
3. Alternativas de unificación (los tres niveles + las descartadas + la alternativa sin servicios), con un diagrama por nivel.
4. Arquitectura propuesta (resumen de `docs/ARQUITECTURA_PROPUESTA.md`, sin repetirla: un diagrama de conjunto con el portal, la cuenta institucional, los dos módulos nuevos y los dos sistemas existentes).
5. Dimensionamiento (alumnos, raciones, vehículos, picos) y su consecuencia: infraestructura pequeña.
6. Plan por fases con plazos en semanas (tabla): Fase 0 levantamiento y accesos (2); Fase 1 Comedor en operación con piloto (6–8); Fase 2 La Burra en operación (6–8, puede ir en paralelo); Fase 3 portal e ingreso único (3–4, puede adelantarse con la Fase 1); Fase 4 datos compartidos (4–6 desde que la universidad entregue los servicios). Total en paralelo: 14–18 semanas. Decir de qué depende cada plazo.
7. Infraestructura y costos de operación mensuales (rangos, con la fuente y la fecha de cada precio tomadas de I1): alojamiento y base de datos, mapas, avisos, rastreo de buses (celular del conductor frente a equipo GPS), dominio. Dos opciones: nube gestionada o servidores de la universidad.
8. Seguridad, datos personales y accesibilidad (lo que la norma exige y cómo se cumple), en una página.
9. Lo que se necesita de la universidad (lista concreta por oficina; salir de las «Preguntas que hay que hacerle a la UNI» de I1). Incluir la consulta sobre la aplicación de turnos del comedor anunciada en abril de 2025: si existe, se integra o se le da continuidad.
10. Riesgos y cómo se manejan.
11. Próximos pasos.
Anexo: fuentes (URL) de cada cifra y norma citada.

### Reglas de redacción

- Solo hechos de `docs/investigacion/INTEGRACION_UNI_FUENTES.md`; lo marcado «no confirmado» se escribe como supuesto por validar o no se usa. Nada inventado. Cada cifra con su fuente en el anexo.
- Registro formal e impersonal, frases cortas, sin muletillas, sin jerga; cada término técnico se explica la primera vez. **Sin mencionar herramientas de inteligencia artificial ni cómo se elaboró.**
- **No criticar los sistemas de la universidad** ni exponer debilidades suyas: lo observado en INTRALU o SGDUNI se redacta como medida propia («el sistema nuevo validará el dominio de la cuenta»).
- Sin logotipos ni escudo de la universidad. Autor: AgentraX. Fecha: 23 de noviembre de 2026.
- El informe al cliente **no lleva nuestro precio**; sí los costos de operación (infraestructura) y los plazos.
- Diagramas: sencillos (Mermaid o SVG), legibles en blanco y negro y en el PDF.

### Costeo interno (contenido)

1. Esfuerzo por fase en semanas-persona (supuestos explícitos: tamaño del equipo, reutilización del prototipo).
2. Costo interno = semanas-persona × tarifa; presentar tres tarifas hipotéticas, sin elegir (la tarifa la fija César).
3. Infraestructura y terceros (mensual y de arranque).
4. Ruta de contratación según I1: tope de 8 UIT (S/ 44 000 en 2026), prohibición de fraccionar, concurso público abreviado, RNP, Pladicop. Qué fases podrían ser necesidades distintas y cuáles no; marcar que esto requiere confirmación de quien lleve lo legal.
5. Tres escenarios de precio como **hipótesis de trabajo** (no decisión): solo Comedor bajo el tope; proyecto completo por concurso; proyecto completo más operación mensual. Con margen resultante en cada tarifa.
6. Riesgos comerciales (la aplicación de comedor que la universidad anunció en 2025; dos oficinas dueñas de los datos; plazos de la universidad).

### Git

Un solo commit `T1: informe técnico de unificación y costeo interno`, con `git add docs/informe docs/interno`; nunca `-A`, sin enmendar, sin push.

## Ajuste de alcance (César, 22-11, 20:15)

- El MVP ya tiene el visto bueno: **no se invierte más en baterías de pruebas ni en pulido fino**; eso corresponde a la etapa de arquitectura y construcción.
- Para el lunes: los módulos, simulados, en una sola página (el portal), publicada por Erick desde la copia del Drive. Más el informe técnico.
- Reunión a las 10 para decidir el detalle de lo que sigue.
