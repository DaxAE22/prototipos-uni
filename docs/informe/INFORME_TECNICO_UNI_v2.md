# Unificación de los servicios del estudiante en un solo portal

**Informe técnico de prefactibilidad: Comedor UNI, La Burra UNI, INTRALU y Mesa de Partes Virtual**

Para: Universidad Nacional de Ingeniería · Elaborado por: AgentraX · Fecha: 23 de noviembre de 2026

## 1. Resumen para la decisión

**Qué se pidió.** Integrar en uno solo los cuatro servicios del estudiante: los dos prototipos presentados (Comedor UNI y La Burra UNI) y dos sistemas que la universidad ya usa, el portal del alumno INTRALU y la Mesa de Partes Virtual. Si la integración completa no fuera posible, presentar una alternativa.

**Respuesta.** Sí es posible unificar. La unificación se propone en tres niveles. Cada nivel es útil por sí mismo, de modo que la universidad puede empezar sin esperar el siguiente.

| Nivel | Qué ve el estudiante | Qué se necesita de la universidad | Situación |
|---|---|---|---|
| 1. Acceso único | Un portal con los cuatro servicios | Nada | Ya se muestra en el prototipo (sección 2) |
| 2. Misma identidad institucional | El portal, el Comedor y La Burra aceptan la cuenta institucional. La reutilización de la sesión de INTRALU debe ser confirmada por la OTI (la oficina de tecnologías de la información de la universidad) | Registrar la aplicación y confirmar la configuración institucional de identidad | Viable a corto plazo; la sesión única está por confirmar |
| 3. Datos compartidos | Solo reserva quien es alumno activo; el estado de sus trámites aparece como aviso en el portal | Un servicio de consulta del padrón de alumnos (DIRCE, la Dirección de Registro Central y Estadística) y otro, de solo lectura, del estado de los trámites (OTI) | Viable; el plazo depende de la universidad |

**Recomendación.** Empezar por los niveles 1 y 2 junto con la puesta en operación del Comedor y La Burra, y abrir el nivel 3 cuando las oficinas dueñas de los datos entreguen los servicios de consulta. No se recomienda rehacer INTRALU ni la Mesa de Partes dentro del sistema nuevo. Si la universidad no puede abrir servicios de consulta, el padrón se carga por archivo cifrado de forma periódica y la Mesa de Partes se abre por enlace.

**Plazo y costo de operación.** La puesta en marcha completa toma de 14 a 18 semanas, con fases que avanzan en paralelo, siempre que la universidad entregue a tiempo las reglas operativas, los accesos y los servicios de consulta (sección 7). La infraestructura en la nube cuesta entre USD 39 y USD 213 (dólares estadounidenses) al mes para el piloto y la producción básica (sección 8). La producción con alta disponibilidad se dimensiona con la OTI cuando se definan sus requisitos de continuidad.

**Qué se necesita para empezar.** Un responsable técnico por oficina (OTI, DIRCE, Bienestar Universitario y el Área de Transporte), el registro de la aplicación en la cuenta institucional de Google, usuarios y un ambiente de pruebas, las reglas de operación del piloto y la confirmación del Oficial de Datos Personales sobre el lugar de alojamiento (sección 10).

## 2. Lo avanzado: el prototipo presentado

El prototipo es una aplicación web navegable de solo pantalla. Funciona en el navegador, sin servidor ni base de datos, y con datos simulados rotulados en cada pantalla. Ningún dato corresponde a personas reales y no se usan logotipos oficiales. Su propósito es validar los flujos con las oficinas usuarias antes de construir la versión en operación.

El prototipo reúne en un solo portal cuatro servicios: dos módulos nuevos que se pueden recorrer (Comedor UNI y La Burra UNI) y dos sistemas existentes de la universidad que se presentan como integración propuesta (INTRALU y la Mesa de Partes Virtual). Cada módulo tiene vistas por perfil: estudiante, operador de puerta, conductor y administración.

### 2.1 Portal único

- **Portada.** Título «Los servicios del estudiante, en un solo portal» y una franja «Sesión de demostración · cuenta institucional» con un estudiante de muestra. No hay formulario de ingreso: el prototipo representa la sesión ya iniciada con la cuenta institucional.
- **Cuatro tarjetas.** Comedor UNI y La Burra UNI, con el distintivo «Demostración navegable», abren cada módulo. INTRALU y la Mesa de Partes Virtual, con el distintivo «Integración propuesta», abren una ficha que explica cómo se conectan.
- **Bloque «Cómo se unen».** Resume los tres niveles de la sección 4 e indica que el prototipo muestra el nivel 1 y que los niveles 2 y 3 dependen de los accesos que entregue la universidad.

### 2.2 Comedor UNI

- **Reserva (estudiante).** Menú del día con información nutricional de muestra y raciones disponibles. Reserva en tres pasos: modalidad (en el comedor o para llevar, del mismo total de raciones), turno según su capacidad libre y confirmación. Entrega un código QR de la reserva y habilita el carnet de muestra con código de barras.
- **Terminal de puerta (operador).** Lee el carnet o el código de la reserva, con lector o escribiendo el código. Responde «VÁLIDA», con nombre, turno y modalidad, o «YA UTILIZADA» si esa persona ya recibió su ración en el servicio. Muestra en vivo las raciones entregadas, retenidas y disponibles, e ignora las lecturas idénticas repetidas en menos de 0,4 segundos.
- **Centro de control (administración).** Raciones planificadas, retenidas, entregadas, disponibles, canceladas y no recogidas, sobre el mismo total; avance, distribución por horario y modalidad, y bitácora de intentos. Simula el vencimiento de una reserva no recogida, que libera la ración y avisa a los estudiantes, y dos personas que piden la última ración a la vez, de las que solo una la obtiene.
- **Otras pantallas de administración.** Servicios y cupos (servicios del día, turnos y capacidad); analítica ilustrativa rotulada como simulación; menús por fecha (calendario de lunes a sábado con estados «Borrador», «Programado», «Publicado» y «Servido»); y no recogidos (justificación o «Sin justificar», reincidencia del mes y acciones «Aceptar justificación» o «Registrar falta»).

### 2.3 La Burra UNI

- **«¿Dónde está mi Burra?» (estudiante).** Cuatro rutas (Carabayllo, Puente Piedra, San Juan de Lurigancho y Villa El Salvador) sobre calles reales de Lima, con buses en movimiento simulado. Próximo bus y tiempo estimado al paradero favorito; avisos con campana (fallas, reemplazos y respuestas del conductor) y avisos de paradero sin chat: «Estoy en el paradero» y «Estoy llegando».
- **Cabina del conductor (conductor).** Botón grande para reportar una falla en dos toques, que abre una incidencia para Transporte y avisa a los estudiantes de la ruta. Bloque «Paraderos» con respuestas de un toque: «Llego en 2 min», «Bus lleno» y «Desvío». Inicio de turno en cuatro pasos y cierre con horómetro, combustible y novedades. La lista de chequeo tiene siete ítems, tres críticos (frenos, luces y llantas): si uno queda observado, la unidad se bloquea con el mensaje «Unidad bloqueada: avisa a Transporte» y no se puede iniciar el viaje.
- **Centro de control (Transporte).** Indicadores, mapa con las cuatro rutas y las nueve unidades, y bandeja de incidencias (abierta, en revisión, resuelta). Asignación de un bus de reemplazo con aviso a los estudiantes, historial con actor y hora, y simulación de retraso, pérdida de señal y suspensión de ruta. Un bus que deja de transmitir más de 120 segundos se muestra «sin señal».
- **Indicadores, y flota y mantenimiento (Transporte).** Indicadores rotulados como simulados y tabla por unidad con horómetro, próximo mantenimiento («Al día», «Vence pronto» o «Vencido»), último chequeo y consumo de combustible, rotulada «Datos de ejemplo», con el filtro «Solo alertas».

**Regla de seguridad de la cabina en la versión en operación.** Por seguridad, las acciones manuales de la cabina se realizan únicamente con la unidad detenida. Durante el movimiento se muestran los datos operativos, pero se bloquean las interacciones que puedan distraer al conductor. Esta regla se incorpora en la versión en operación; el prototipo todavía no la aplica.

### 2.4 INTRALU y Mesa de Partes Virtual: integración propuesta

El prototipo no reproduce las pantallas de estos sistemas ni se conecta con ellos. Cada uno tiene una ficha con el distintivo «Integración propuesta — no es una pantalla del sistema real», que contiene:

- **Vista de muestra**, con el distintivo «Datos simulados · no es la pantalla real del sistema». En INTRALU: la tarjeta del estudiante de muestra con «Condición: alumno activo» y los accesos «Control de matrícula» y «Récord de notas», que se abrirían en INTRALU con la misma identidad institucional. En la Mesa de Partes: tres trámites de muestra con los estados «Recibido», «En evaluación» y «Atendido», como llegarían en forma de aviso al portal.
- **Botón «Ir al sitio oficial»**, que abre el sistema real de la universidad en otra pestaña.
- **Tres bloques**: cómo se entra hoy, qué cambia con el portal único y qué se necesita de la universidad.

### 2.5 Qué es simulado hoy y cómo sería en la versión en operación

- **Datos.** *Prototipo:* Estudiantes, menús, cifras nutricionales, raciones, horarios y unidades de muestra, rotulados como simulados. *Versión en operación:* Datos reales: proyección mínima del padrón de alumnos (sección 4.3), reglas del comedor aprobadas por Bienestar Universitario, y rutas, paraderos y flota entregados por el Área de Transporte.
- **Conteo y concurrencia.** *Prototipo:* El estado se guarda en el navegador de cada equipo. «Dos personas a la vez» se ilustra con una simulación de la regla. *Versión en operación:* Una base de datos central lleva el conteo único de raciones e impide, en operación con conexión, que dos personas obtengan la última ración a la vez o que una persona reciba dos raciones en el mismo servicio.
- **Posición de los buses.** *Prototipo:* recorrido simulado con reloj acelerado; teselas públicas de OpenStreetMap y fondo neutro si no cargan. *Versión en operación:* ubicación desde el celular del conductor, que se valida en el piloto, o desde una aplicación móvil o un equipo GPS fijo si se requiere rastreo permanente (sección 5); el mapa muestra la hora de la última posición y el estado «sin señal» cuando vence; proveedor de mapas con condiciones de servicio.
- **Ingreso.** *Prototipo:* Sin ingreso: sesión de muestra y cambio de perfil con un selector visible. *Versión en operación:* Cuenta institucional de Google (nivel 2), con permisos por perfil revisados en el servidor.
- **Lector de carnet y código de reserva.** *Prototipo:* Carnet de muestra con código de barras y código escrito a mano; el formato del código es una convención de la demostración. *Versión en operación:* Lector de código de barras estándar en la puerta, con el formato oficial del carnet. La terminal puede atender temporalmente en modo degradado con reservas previamente sincronizadas. Al reconectarse, envía las entregas pendientes y aplica la política de conciliación aprobada para el piloto.
- **Avisos.** *Prototipo:* Solo en la pantalla del mismo navegador. *Versión en operación:* Los avisos se muestran siempre en una bandeja interna del portal. Cuando el dispositivo y el navegador lo permitan y el usuario conceda autorización, también se envían como notificación web. Los avisos importantes pueden enviarse por correo institucional como canal alternativo.
- **INTRALU y Mesa de Partes.** *Prototipo:* Ficha y vista de muestra estática; enlace al sitio oficial. *Versión en operación:* Misma identidad institucional para INTRALU (nivel 2), con la reutilización de la sesión por confirmar con la OTI; consulta del padrón y del estado de los trámites (nivel 3). La Mesa de Partes conserva su mecanismo actual de ingreso.

**Base técnica del prototipo.** Está construido con tecnologías web de uso extendido (Next.js y React; los mapas, con Leaflet). Separa las pantallas de las reglas del negocio, y esas reglas tienen pruebas automáticas. En la versión en operación se conservan las pantallas y las reglas, y se reemplazan los datos de muestra por la base de datos central y las conexiones reales (sección 5).

## 3. Qué se unifica: los cuatro servicios hoy

| Servicio | Quién lo opera | Cómo se entra hoy | Estado |
|---|---|---|---|
| Portal del alumno INTRALU (alumnos.uni.edu.pe): matrícula y récord de notas | Dirección de Registro Central y Estadística (DIRCE) | Código UNI y contraseña, o cuenta institucional de Google | En uso |
| Mesa de Partes Virtual (sgduni.uni.edu.pe): trámites y expedientes | La OTI desarrolla y mantiene el sistema; la Unidad de Trámite Documentario de Secretaría General opera el proceso | Usuario con DNI, carné de extranjería o RUC, validado por correo | En uso |
| Comedor UNI: reserva y entrega de raciones | Dirección de Bienestar Universitario (por confirmar) | En el prototipo, sin ingreso; en operación, con la cuenta institucional | Prototipo navegable |
| La Burra UNI: buses en vivo, avisos y fallas | Área de Transporte de la Unidad de Servicios Generales (por confirmar) | En el prototipo, sin ingreso; en operación, con la cuenta institucional | Prototipo navegable |

Por confirmar con la OTI: qué oficina opera el servicio de comedor y será el área usuaria del Comedor UNI, y si es la Dirección de Bienestar Universitario (sección 10.2).

Los dos sistemas existentes tienen valor administrativo propio. La Mesa de Partes Virtual está regulada por la Directiva N.° 001-2023-SG/UNI y ofrece firma digital, código de verificación y expediente digital. INTRALU es la vía oficial de consulta académica del alumno. Por eso la propuesta los conecta y no los sustituye.

## 4. Alternativas de unificación

### 4.1 Nivel 1: acceso único

Un solo portal reúne los cuatro servicios. El Comedor y La Burra se abren dentro del portal; INTRALU y la Mesa de Partes se abren desde él como accesos directos. No exige nada a la universidad y ya se muestra en el prototipo.

![Figura 1. Nivel 1: un portal con los cuatro servicios. Línea continua: módulo nuevo; línea punteada: enlace a un sistema existente.](diagramas_v2/nivel1.svg)

### 4.2 Nivel 2: misma identidad institucional

El estudiante utiliza su cuenta institucional de Google para ingresar al portal, al Comedor y a La Burra. INTRALU también admite esa identidad, pero la OTI debe confirmar si los sistemas pueden reutilizar una sesión activa o si cada uno solicitará autenticación por separado. La Mesa de Partes conserva su mecanismo actual porque atiende también a personas externas, con DNI o RUC.

Se usa el protocolo OpenID Connect, el estándar con el que Google confirma a otra aplicación la identidad de quien inició sesión, sin que esa aplicación vea la contraseña. La oficina que administra la cuenta institucional de Google registra la aplicación nueva y confirma la configuración institucional de identidad. Ese registro no cambia INTRALU ni habilita por sí solo una sesión compartida con INTRALU.

El sistema nuevo aceptará solo cuentas del dominio de la universidad y comprobará en su propio servidor cada credencial que reciba de Google, como lo recomienda Google.

Por confirmar con la OTI: qué oficina administra la cuenta institucional de Google y puede registrar la aplicación nueva; qué dominio de correo tienen hoy los alumnos y si se puede distinguir pregrado, posgrado y docentes; y si INTRALU y el portal pueden reutilizar una sesión activa (sección 10.2).

![Figura 2. Nivel 2: la misma identidad institucional da acceso al portal y a los módulos nuevos; la sesión compartida con INTRALU está por confirmar.](diagramas_v2/nivel2.svg)

### 4.3 Nivel 3: datos compartidos

El Comedor y La Burra consultan el padrón académico para saber si la persona es alumno activo, su código y su facultad. Así, solo reserva quien está matriculado, y el carnet y el código salen del padrón en lugar de digitarse. El portal consulta además el estado de los trámites del usuario en la Mesa de Partes y lo muestra como aviso.

El sistema nuevo no modifica los sistemas fuente. Consulta el padrón y conserva únicamente una proyección mínima de los datos necesarios para comprobar la condición del alumno y aplicar las reglas del servicio. La universidad aprobará los campos, la frecuencia de actualización, el tiempo de retención y el procedimiento de eliminación. Cada dato conservado registra su fuente y su fecha de actualización, y no se copian nombres, documentos ni otros datos que no sean indispensables.

Un servicio de consulta es una conexión técnica por la que un sistema pregunta un dato a otro y recibe solo la respuesta. La opción preferente es un servicio de consulta institucional, autenticado y versionado. Si DIRCE no puede ofrecerlo, podrá evaluarse una réplica o vista controlada de solo lectura, limitada a los campos autorizados y accesible mediante una cuenta técnica exclusiva, con restricción de red, registro de consultas, sin permisos de escritura y con un responsable institucional definido. Como alternativa de contingencia se utilizará un archivo cifrado (sección 4.5).

Por confirmar con la OTI: si DIRCE puede ofrecer el servicio de consulta del padrón, o en su defecto la réplica o vista controlada, y si la Mesa de Partes puede ofrecer una consulta del estado de los trámites de un usuario, y en qué plazo. De la respuesta depende el inicio de la Fase 4 (sección 7).

![Figura 3. Nivel 3: los sistemas fuente no se modifican. El portal conserva solo los datos mínimos autorizados y registra cuándo fueron actualizados.](diagramas_v2/nivel3.svg)

### 4.4 Alternativas que no se recomiendan como punto de partida

| Alternativa | Por qué no se recomienda |
|---|---|
| Rehacer INTRALU o la Mesa de Partes dentro del sistema nuevo | Duplicaría sistemas con valor legal (firma digital, expediente, récord académico). El plazo y el riesgo serían altos y la universidad tendría que mantener dos sistemas para lo mismo. |
| Leer las pantallas de INTRALU o de la Mesa de Partes de forma automática, sin un servicio autorizado | Sería frágil: cualquier cambio de pantalla lo detiene. Exigiría manejar contraseñas de los alumnos sin base legal (Ley N.° 29733) y podría exceder el acceso autorizado que sanciona la Ley N.° 30096. |
| Conectarse directamente a la base de datos de DIRCE | Acoplaría el sistema nuevo a la estructura interna de esa base y aumentaría el impacto de cualquier cambio en ella. Por eso la vista controlada solo se evalúa si no hay servicio de consulta (sección 4.3). |

### 4.5 Alternativa si la universidad no puede abrir servicios de consulta

DIRCE exporta el padrón de alumnos activos en un archivo cifrado, con frecuencia diaria o semanal, y el sistema nuevo lo carga con los campos autorizados. El Comedor y La Burra cumplen así el nivel 3 con un día o una semana de desfase. La Mesa de Partes se mantiene como enlace desde el portal. Esta alternativa permite iniciar el piloto aunque los servicios de consulta tarden.

![Figura 4. Alternativa sin servicios de consulta: carga periódica del padrón por archivo cifrado.](diagramas_v2/alternativa.svg)

## 5. Arquitectura propuesta

La arquitectura del Comedor y La Burra se resume en siete decisiones:

- **Una sola aplicación web instalable** para todos los perfiles: estudiante, puerta del comedor, conductor, Bienestar Universitario y Transporte. Se abre desde el navegador o se instala en el celular sin pasar por tiendas de aplicaciones.
- **Una base de datos central** que lleva el conteo único de raciones. En operación con conexión, impide que dos personas obtengan la última ración a la vez y que una persona reciba dos raciones en el mismo servicio.
- **Puerta tolerante a cortes breves de red**: la terminal conserva temporalmente las reservas previamente sincronizadas y registra cada entrega con un identificador único. Durante el corte opera en modo degradado, bajo límites acordados con Bienestar Universitario. Al recuperar la conexión, envía las operaciones pendientes y presenta para revisión cualquier conflicto. El código QR de la reserva va firmado, tiene vencimiento y no contiene datos personales visibles.
- **Seguimiento de buses por etapas**: el piloto evaluará el envío de ubicación desde el celular del conductor mientras la aplicación se encuentre activa. Se medirán continuidad, precisión, consumo de batería y consumo de datos. Si la operación requiere rastreo con la pantalla apagada o la aplicación cerrada, se utilizará una aplicación móvil con ubicación en segundo plano o un equipo GPS fijo.
- **Avisos**: se muestran siempre en una bandeja interna del portal. Cuando el dispositivo y el navegador lo permitan y el usuario conceda autorización, también se envían como notificación web. Los avisos importantes pueden enviarse por correo institucional como canal alternativo.
- **Bitácora y copias de seguridad**: bitácora centralizada y de solo adición desde la aplicación, y copias de seguridad verificadas con pruebas de restauración.
- **Alojamiento flexible**: la misma solución funciona en la nube o en servidores de la universidad.

El prototipo ya separa las pantallas de las reglas del negocio. En la versión en operación se conservan las pantallas y las reglas, y se reemplazan los datos de muestra por la base de datos central y las conexiones reales. Las tablas de las secciones 5.1 a 5.3 son una propuesta de partida, que se ajusta con la OTI en la fase 0.

![Figura 5. Arquitectura de conjunto. Línea continua: componente nuevo; línea punteada: sistema de la universidad o servicio externo.](diagramas_v2/arquitectura.svg)

### 5.1 Pila tecnológica de la versión en operación

Propuesta de partida, que se ajusta con la OTI en la fase 0. Todos los componentes funcionan tanto en la nube como en servidores de la universidad.

| Componente | Tecnología propuesta | Motivo |
|---|---|---|
| Aplicación web instalable | Next.js y React, del prototipo, como aplicación web progresiva | Conserva pantallas y reglas ya probadas |
| Servicios del servidor | Un servicio del Comedor y otro de La Burra, sobre conexiones cifradas por internet (HTTPS); el lenguaje se fija con la OTI | Separa el pico del almuerzo del flujo de posiciones |
| Base de datos | PostgreSQL, con la extensión PostGIS para rutas y paraderos | Conteo único de raciones con transacciones; consultas geográficas para el tiempo estimado de llegada |
| Memoria de apoyo y difusión en vivo | Redis para la última posición; envío en vivo por eventos del servidor (SSE) | Atiende el mapa sin cargar la base de datos |
| Mapas | Leaflet, del prototipo, con teselas de un proveedor con condiciones de servicio o propias | Las teselas públicas no garantizan el servicio |
| Avisos | Bandeja interna, notificación web y correo institucional | La bandeja siempre funciona; los otros canales complementan |
| Ingreso con la cuenta institucional | OpenID Connect con la cuenta institucional de Google; SAML (otro estándar de inicio de sesión) como alternativa | Es el patrón que la universidad ya usa en INTRALU |
| Empaquetado y monitoreo | Contenedores (paquetes que corren igual en cualquier servidor); registros, métricas y alertas | Misma instalación en la nube o en la OTI |

### 5.2 Modelo de datos

Propuesta de partida, que se ajusta con la OTI en la fase 0. La columna «Dato personal» sirve para la inscripción de bancos de datos (sección 9).

| Entidad | Campos clave | Origen | Dato personal |
|---|---|---|---|
| Persona | Código universitario, correo institucional, categoría, facultad, ciclo vigente, condición de alumno activo, fuente y fecha de actualización | Proyección mínima del padrón (DIRCE) y cuenta institucional | Sí |
| Servicio y turno del comedor | Fecha, tipo de comida, capacidad, estado del menú; horario y tolerancia del turno | Propio, con reglas de Bienestar Universitario | No |
| Reserva | Persona, servicio, turno, modalidad, estado, código QR firmado con vencimiento | Propio | Sí |
| Entrega | Identificador único de lectura, reserva o persona, terminal, hora, origen (en línea o modo degradado) | Propio | Sí |
| Ruta, paradero y unidad | Trazado, sentido y paraderos ordenados; número de unidad, capacidad, horómetro y mantenimiento | Área de Transporte | No |
| Viaje y posición | Unidad, ruta, conductor, inicio y cierre; posiciones con su hora de recepción | Propio (celular del conductor o GPS fijo) | Sí, por el conductor asociado |
| Incidencia | Unidad, viaje, tipo, estado (abierta, en revisión, resuelta), responsable, horas | Propio | Sí, por el conductor asociado |
| Aviso | Destinatarios (ruta, servicio o persona), texto, canal, preferencias del usuario | Propio | Sí, cuando es personal |
| Registro de auditoría | Actor, acción, entidad afectada, hora, motivo | Propio | Sí |

### 5.3 Despliegue y entornos

Propuesta de partida, que se ajusta con la OTI en la fase 0.

| Entorno | Propósito | Quién accede |
|---|---|---|
| Desarrollo | Construir y probar cada cambio, solo con datos ficticios | Equipo de desarrollo |
| Pruebas | Validar cada versión con las oficinas usuarias antes de publicarla; usuarios de prueba por perfil, separado de producción | Equipo del proyecto y responsables designados por la universidad |
| Producción | Operación real con datos personales | Usuarios finales según su perfil; acceso administrativo restringido y registrado |

Cada versión se empaqueta en contenedores y se publica primero en pruebas; pasa a producción solo con la conformidad de la oficina usuaria. En la nube gestionada, los contenedores y la base de datos corren en los servicios del proveedor elegido; en los servidores de la universidad, en la plataforma de virtualización que indique la OTI, con el mismo empaquetado. Las copias de seguridad se guardan en una ubicación independiente, con la frecuencia y las pruebas de restauración que se acuerden con la OTI. El monitoreo registra errores, tiempos de respuesta y antigüedad de las posiciones de los buses, y alerta antes de las horas punta.

## 6. Dimensionamiento

| Dato | Cifra | Fuente |
|---|---|---|
| Alumnos de pregrado matriculados | 13 061 en 2026-1 (11 751 en 2025-1) | Estadística DIRCE |
| Raciones diarias del comedor | 850 desayunos, 2 350 almuerzos y 750 cenas; más de 3 950 raciones de lunes a viernes | Notas oficiales de la UNI, abril de 2025 |
| Flota de buses | 8 buses urbanos y 1 minibús de 32 plazas; los buses llevan 50 pasajeros sentados y 30 de pie | Nota oficial de la UNI, diciembre de 2023 |
| Rutas | 4 (Carabayllo, Puente Piedra, San Juan de Lurigancho y Villa El Salvador), todas hacia la Puerta 5 (por validar con Transporte) | Prensa, junio de 2024 (fuente secundaria) |

**Picos de uso (cálculo propio).** Si las 2 350 reservas de almuerzo se hicieran en solo 10 minutos, el sistema recibiría unas 4 reservas por segundo. Los 9 vehículos, enviando su posición cada 5 a 10 segundos, generan menos de 2 mensajes por segundo.

**Consecuencia.** La carga prevista permite utilizar infraestructura pequeña. Para el piloto puede emplearse una instancia de aplicación con copias de seguridad verificadas; puede haber una interrupción mientras se recupera el servicio. Para producción, el nivel de redundancia se definirá con la OTI según la disponibilidad, el RPO y el RTO requeridos. El RPO es la cantidad máxima de datos que se puede perder ante una falla, y el RTO, el tiempo máximo para restablecer el servicio. Las copias de seguridad no sustituyen la alta disponibilidad: las copias permiten recuperar datos, y la alta disponibilidad requiere dos o más instancias de aplicación, distribución del tráfico, supervisión y una base de datos con réplica o recuperación automática.

## 7. Plan por fases

![Figura 6. Cronograma por semanas. La Fase 2 empieza dos semanas después de la Fase 1 porque usa la base común que esta construye. La Fase 4 empieza al cierre de la Fase 2: semana 11 en el caso más rápido (termina en la 14) y 13 en el más lento (termina en la 18).](diagramas_v2/cronograma.svg)

| Fase | Contenido | Semanas | Inicio previsto | Depende de |
|---|---|---|---|---|
| 0. Levantamiento y accesos | Reglas del comedor, rutas y paraderos, cuentas de prueba, responsables técnicos, reglas de operación sin conexión y requisitos de disponibilidad | 2 | Semana 1 | Que cada oficina designe a su responsable |
| 1. Comedor en operación, con piloto | Reserva, puerta con carnet o código, cupos, menús por fecha, no recogidos, avisos; piloto en un servicio | 6 a 8 | Semana 3 | Reglas aprobadas por Bienestar Universitario, incluidas las de operación sin conexión; equipos y red en la puerta |
| 2. La Burra en operación, con piloto | Buses en vivo, avisos, fallas y reemplazos, turno del conductor, flota y mantenimiento; piloto en una ruta | 6 a 8 | Semana 5 (en paralelo) | Trazados y paraderos oficiales del Área de Transporte; acuerdo para validar el celular del conductor en el piloto |
| 3. Portal y misma identidad institucional (niveles 1 y 2) | Portal definitivo e ingreso con la cuenta institucional | 3 a 4 | Semana 3 (junto con la Fase 1) | Registro de la aplicación en la cuenta institucional de Google |
| 4. Datos compartidos (nivel 3) | Consulta del padrón y del estado de los trámites | 4 a 6 | Al cierre de la Fase 2 (semana 11 a 13) | Que DIRCE y la OTI entreguen los servicios de consulta o el archivo del padrón |


**Total: de 14 a 18 semanas.** El plazo total supone que la universidad entregue a tiempo las reglas, los accesos y, al cierre de la Fase 2 (semana 11 en el caso más rápido y 13 en el más lento), los servicios de consulta de la Fase 4. Si los entrega después, la Fase 4 empieza más tarde y el total se corre en la misma medida; las Fases 1 a 3 no se afectan y el Comedor y La Burra pueden operar con la carga del padrón por archivo (sección 4.5). El plazo no incluye la producción con alta disponibilidad, que se dimensiona con la OTI.

### 7.1 Equipo propuesto

| Rol | Responsabilidad principal | Fases |
|---|---|---|
| Jefe de proyecto | Planificación, coordinación con las oficinas de la universidad y seguimiento de los acuerdos | 0 a 4 |
| Arquitecto de la solución | Diseño técnico, integración con la cuenta institucional y con los servicios de consulta, criterios de seguridad | 0 a 4 |
| Desarrollo | Aplicación web, servicios del servidor y base de datos | 1 a 4 |
| Pruebas y calidad | Pruebas funcionales, de concurrencia, de accesibilidad y de seguridad; acompañamiento de los pilotos | 1 a 4 |
| Despliegue y soporte | Entornos, publicación de versiones, copias de seguridad, monitoreo y soporte en los pilotos | 1 a 4 |

## 8. Infraestructura y costos de operación mensuales

Precios de lista en dólares estadounidenses, consultados el 22 de noviembre de 2026 en las páginas de cada proveedor o tienda (anexo). No incluyen impuestos. Se convertirán al tipo de cambio del día de la contratación. Cada costo indica si corresponde al piloto, a la producción básica o a la producción con alta disponibilidad.

### Opción A: nube gestionada

| Componente | Configuración y nivel | Rango mensual (USD) |
|---|---|---|
| Alojamiento y base de datos | Mínima, para piloto o producción básica: USD 39. Holgada, para producción básica con dos instancias de aplicación: USD 150 (detalle debajo de la tabla) | 39 o 150 |
| Mapas | Piloto y producción. Depende de cuántos usan los buses (dato por confirmar). Hasta 50 000 cargas de mapa al mes caben en el nivel gratuito de un proveedor; el plan pagado de otro cuesta USD 30 por 25 000 sesiones | 0 a 30 |
| Avisos por correo | Piloto y producción. USD 0,10 por cada mil correos. Supuesto: 10 correos al mes a cada uno de 13 061 alumnos, unos 130 000 correos (USD 13). Puede ser 0 con el correo institucional o con el crédito inicial que ofrece el proveedor | 0 a 13 |
| Notificaciones web | Piloto y producción. Canal opcional del navegador; se asume que no tiene costo por mensaje (supuesto por validar) | 0 |
| Rastreo de buses | Piloto: celular del conductor, sin equipos (0). Producción, si se requiere rastreo permanente con equipo GPS fijo: una línea de datos por bus; referencia internacional de USD 1 por línea más USD 0,0625 por MB, con el supuesto de 20 MB por bus al mes y 9 buses (unos 20); tarifas locales por confirmar | 0, o unos 20 con GPS fijo |
| Dirección web | Piloto y producción. Supuesto: una dirección propia dentro de uni.edu.pe (subdominio), sin costo adicional | 0 |
| **Total opción A (piloto y producción básica)** | | **39 a 213** |
| Producción con alta disponibilidad | Dos o más instancias, distribución del tráfico, supervisión y base de datos con réplica o recuperación automática | Se dimensiona con la OTI al definir disponibilidad, RPO y RTO |

**Detalle del alojamiento.** Mínima (una instancia de aplicación y copias verificadas): un servidor de 2 procesadores y 4 GB de memoria (USD 24) más una base de datos gestionada de 1 GB (USD 15), en total USD 39. Holgada: plan profesional (USD 25), dos servicios web de 1 procesador y 2 GB de memoria (USD 50), base de datos de 4 GB (USD 55) y memoria rápida de apoyo de 1 GB (USD 20), en total USD 150. La base de datos de la configuración holgada no tiene réplica, por lo que no es alta disponibilidad.

**Lectura por nivel.** Piloto, con la configuración mínima y el celular del conductor: de USD 39 a USD 82 al mes (39 + 30 + 13 en el máximo). Producción básica con la configuración holgada: de USD 150 a USD 213 al mes (150 + 30 + 13 + 20 en el máximo).

**Costo de arranque, solo si se eligen equipos GPS fijos.** Los rastreadores 4G figuran en tiendas en Perú entre S/ 149 y S/ 239,70 por unidad (precios referenciales, variables): de S/ 1 341 a unos S/ 2 157 para 9 vehículos, que deben cotizarse junto con la instalación para buses.

### Opción B: servidores de la universidad

El alojamiento y la base de datos corren en los servidores de la OTI. Su costo depende de la capacidad que la universidad tenga disponible y no es público. Los demás componentes (mapas, correo y rastreo) cuestan lo mismo que en la opción A: de USD 0 a USD 63 al mes (30 + 13 + 20 en el máximo). La alta disponibilidad, si se requiere, también se dimensiona con la OTI.

Por confirmar con la OTI: si tiene capacidad de servidores o de virtualización disponible para alojar el sistema, y con qué sistema operativo, base de datos y política de copias de seguridad trabaja (sección 10.2).

**Lugar de alojamiento.** La norma de gobierno digital indica que las entidades usen de forma preferente infraestructura en la nube (DS N.° 029-2021-PCM, art. 92.2). Hay proveedores con centros de datos en São Paulo y en Santiago. Alojar datos personales fuera del Perú es un flujo transfronterizo, que exige un nivel adecuado de protección (DS N.° 016-2024-JUS, art. 18); la decisión corresponde al Oficial de Datos Personales de la universidad.

## 9. Seguridad, datos personales y accesibilidad

| Lo que exige la norma | Qué aporta el sistema |
|---|---|
| Ley N.° 29733 y su reglamento (DS N.° 016-2024-JUS): la entidad pública cuenta con un Oficial de Datos Personales (art. 37.1.1) e inscribe sus bancos de datos (art. 42) | El Comedor y La Burra crean bancos de datos nuevos (reservas y ubicación de los buses). Se entregará la información para su inscripción (sección 5.2) y se trabajará con el Oficial de Datos Personales. Se guarda solo la proyección mínima autorizada (sección 5.2) y los movimientos de reserva y entrega. La ubicación del estudiante, si la usa para ubicarse en el mapa, no sale de su celular. |
| Los datos biométricos son datos sensibles (art. 2.6) | La entrada al comedor se valida con el carnet o con el código de la reserva, sin huella ni rostro. |
| La universidad notifica a la Autoridad Nacional de Protección de Datos Personales, en un máximo de 48 horas, un incidente que afecte grandes volúmenes o datos sensibles (art. 34.1; DS N.° 029-2021-PCM, art. 108) | Bitácora centralizada y de solo adición desde la aplicación, con acceso restringido, conservación definida y mecanismos para detectar modificaciones o eliminaciones no autorizadas; alertas automáticas y una propuesta de procedimiento de respuesta, para que la universidad pueda notificar a tiempo. |
| La universidad mantiene un sistema de gestión de seguridad de la información (DS N.° 029-2021-PCM, arts. 105 y 109) conforme a la norma técnica peruana de seguridad de la información NTP-ISO/IEC 27001 vigente (R.S. N.° 003-2023-PCM/SGTD, de la Secretaría de Gobierno y Transformación Digital, num. 1.1) | Controles técnicos alineados con ese sistema institucional (tabla siguiente). |
| Accesibilidad digital: las pautas internacionales de accesibilidad web WCAG 2.2 como estándar mínimo (R.S. N.° 001-2025-PCM/SGTD) | Las pautas WCAG 2.2, en su nivel intermedio AA, figuran en los requisitos y en las pruebas de aceptación: contraste suficiente, botones de tamaño amplio, navegación con teclado y textos que no dependen solo del color. |

Por confirmar con la OTI: qué políticas de seguridad de la información debe cumplir el sistema nuevo y qué revisiones exige antes de pasar a producción, por ejemplo aprobación de la arquitectura o pruebas de seguridad (sección 10.2).

**Controles técnicos.** Propuesta de partida, que se ajusta con la OTI en la fase 0.

| Control | Cómo se implementa | Fase |
|---|---|---|
| Ingreso y sesiones | OpenID Connect con la cuenta institucional; el servidor valida el dominio y cada credencial recibida de Google; sesiones de duración limitada | 1 y 3 |
| Permisos por perfil | Cada acción se autoriza en el servidor según el perfil (estudiante, operador, conductor, Bienestar, Transporte, administración) | 1 y 2 |
| Cifrado | Conexiones cifradas por internet (HTTPS); base de datos y copias de seguridad cifradas | 1 |
| Claves y secretos | Guardados fuera del código, con acceso restringido y cambio periódico; nunca en la bitácora | 1 |
| Código QR y lectura en puerta | QR firmado, con vencimiento y sin datos personales visibles; cada lectura con un identificador único para evitar operaciones duplicadas | 1 |
| Bitácora de auditoría | Solo adición desde la aplicación; registra accesos, cambios administrativos y operaciones críticas; sin contraseñas, credenciales completas ni datos personales innecesarios | 1 |
| Copias de seguridad y restauración | Copias cifradas en ubicación independiente, con la frecuencia y las pruebas de restauración que se acuerden con la OTI según el RPO y el RTO | 1 |
| Límites contra abuso | Límite de solicitudes por usuario y por terminal, y validación de todos los datos que llegan al servidor | 1 y 2 |
| Pruebas de seguridad | Revisión de seguridad antes de cada paso a producción, con las revisiones que exija la OTI | Cierre de las fases 1, 2 y 4 |

## 10. Lo que se necesita de la universidad

### 10.1 Por oficina

- **Autoridad que patrocina el proyecto.** Designar a un responsable por oficina y a quien firma la autorización de cada integración. Indicar el área usuaria que formula el requerimiento.
- **OTI.** Registrar la aplicación nueva en la cuenta institucional de Google y atender las consultas de la sección 10.2: identidad y sesión, estado de los trámites, alojamiento, disponibilidad (RPO y RTO) y normas de seguridad. Autorizar el envío de correos desde un subdominio institucional.
- **DIRCE.** El acceso al padrón en el orden de la sección 4.3 (servicio de consulta, vista controlada o archivo cifrado), con las precisiones de la sección 10.3. Aprobar los campos que se conservan, su frecuencia de actualización, el tiempo de retención y el procedimiento de eliminación.
- **Bienestar Universitario.** Capacidad real por servicio y por turno, horarios de reserva y tolerancias. Antes del piloto, las reglas de operación sin conexión: tiempo máximo permitido sin conexión, número de terminales que pueden operar desconectadas, operaciones permitidas durante el corte, frecuencia de actualización de la copia local, tratamiento de reservas canceladas y procedimiento para resolver conflictos. Confirmar si la aplicación de turnos del comedor anunciada en abril de 2025 está en uso, quién la mantiene y cuántos la usan: si existe, se integra con ella o se le da continuidad. Indicar si el comedor mantendrá el registro biométrico previsto o si basta el carnet con el código de la reserva. Disponer de los equipos de atención (terminal y lector de código de barras) y de la conexión de red en la puerta del comedor, en coordinación con la OTI.
- **Área de Transporte.** Rutas, paraderos con su ubicación, horarios y flota vigentes; usuarios por ruta. Indicar si acepta validar el celular del conductor en el piloto, la frecuencia de envío de la posición y el tiempo a partir del cual una posición se considera vencida, y si algún bus ya tiene rastreador instalado.
- **Oficial de Datos Personales.** Confirmar qué bancos de datos del comedor y del transporte ya están inscritos y si se acepta alojar los datos fuera del Perú.
- **Todas.** Usuarios de prueba (alumno, operador de puerta, conductor y administrador) y un ambiente de pruebas separado del de producción.

### 10.2 Consultas para la reunión con la OTI

- **Oficina del comedor.** Qué oficina opera el servicio de comedor y será el área usuaria del Comedor UNI; si es la Dirección de Bienestar Universitario. *Base:* Necesario para fijar quién aprueba las reglas de la Fase 1.
- **Ingreso con la cuenta institucional.** Qué oficina administra la cuenta institucional de Google y si puede registrar la aplicación nueva, con OpenID Connect o con SAML. Qué dominio de correo tienen los alumnos y si se puede distinguir pregrado, posgrado y docentes. *Base:* INTRALU ya admite el ingreso con la cuenta institucional de Google. Google Workspace admite el ingreso único con SAML y con OpenID Connect.
- **Reutilización de la sesión.** Si INTRALU y el portal pueden reutilizar una sesión activa o si cada uno solicitará autenticación por separado.
- **Estado de los trámites.** Si la Mesa de Partes Virtual puede ofrecer una consulta, de solo lectura, del estado de los trámites de un usuario, y en qué plazo. Si más adelante podría recibir trámites desde otro sistema y qué tipos de trámite corresponderían (por ejemplo, reclamos del comedor). *Base:* La OTI desarrolla y mantiene el sistema (Directiva N.° 001-2023-SG/UNI, num. 8.2). Su ficha de software público incluye la función de interoperar con sistemas de gestión documental.
- **Padrón de alumnos.** Si la OTI participa con DIRCE en el servicio de consulta, en la vista controlada o en la carga periódica del padrón (sección 10.3), en qué plazo y quién la autoriza. *Base:* DIRCE opera INTRALU y tiene a su cargo el desarrollo y mantenimiento del Sistema de Administración Académica.
- **Alojamiento.** Si la universidad prefiere nube o servidores propios. Si hay capacidad de servidores o de virtualización disponible, y con qué sistema operativo, base de datos y política de copias trabaja. Requisitos de red, dirección web y certificados. Si se puede usar un subdominio de uni.edu.pe y enviar correos desde él. *Base:* La norma pide usar de forma preferente la nube (DS N.° 029-2021-PCM, art. 92.2). Alojar fuera del Perú es un flujo transfronterizo (DS N.° 016-2024-JUS, art. 18).
- **Disponibilidad y recuperación.** Disponibilidad mensual requerida, RPO, RTO, responsable de la recuperación, frecuencia de las copias y de las pruebas de restauración.
- **Normas de seguridad.** Qué políticas del sistema de gestión de seguridad de la información debe cumplir el sistema nuevo y qué revisiones se exigen antes de pasar a producción. *Base:* DS N.° 029-2021-PCM, arts. 105 y 109; NTP-ISO/IEC 27001 vigente.
- **Opinión técnica previa.** Si la universidad considera que el portal es un proyecto digital de carácter transversal, que requiere la opinión técnica previa de la Secretaría de Gobierno y Transformación Digital (SGTD). *Base:* DS N.° 029-2021-PCM, art. 5: plazo de 15 días hábiles para esa opinión.
- **Responsables.** Responsable técnico de cada sistema y quién firma la autorización de cada integración. Quién es el Oficial de Datos Personales de la universidad. *Base:* El Oficial de Datos Personales es obligatorio en las entidades públicas y puede recaer en el jefe de asesoría jurídica o en el de la OTI (DS N.° 016-2024-JUS, art. 37.1.1).
- **Ambiente de pruebas.** Usuarios de prueba por perfil y un ambiente de pruebas separado del de producción.
- **Aplicación de turnos del comedor.** En abril de 2025 la universidad anunció una aplicación para separar turnos del comedor. Se consulta si está en uso, qué oficina la mantiene y cuántos la usan, para integrarse con ella o darle continuidad. *Base:* Nota oficial de la UNI del 21 de abril de 2025.

### 10.3 Consultas para DIRCE

Si la OTI no puede atenderlas, se pide que oriente sobre el contacto en DIRCE.

- **Servicio de consulta del padrón.** Si DIRCE puede ofrecer un servicio de consulta institucional, autenticado y versionado, con código, facultad, estado de matrícula y ciclo vigente. Con qué frecuencia se actualiza y si existe una descripción de los datos.
- **Vista controlada.** Si no hay servicio de consulta, si puede ofrecer una réplica o vista de solo lectura limitada a los campos autorizados, con cuenta técnica exclusiva, restricción de red, registro de consultas, sin permisos de escritura y con un responsable definido.
- **Archivo periódico.** Como contingencia, si puede entregar el padrón de alumnos activos en un archivo cifrado, con frecuencia diaria o semanal; en qué formato y por qué medio.
- **Categorías.** Si el padrón distingue pregrado y posgrado, y qué estados de matrícula maneja.
- **Carnet.** Qué oficina emite el carnet universitario y cuál es el formato oficial de su código de barras.
- **Responsable.** Responsable técnico de la integración y quién la autoriza.

**Propuesta de contrato del servicio de consulta.** Propuesta de partida, que se ajusta con la OTI y DIRCE en la fase 0. Los ejemplos son ficticios.

| Campo | Tipo | Ejemplo ficticio | Obligatorio |
|---|---|---|---|
| codigo_universitario | Texto | 20279999Z | Sí |
| correo_institucional | Texto | estudiante.prueba@dominio-institucional | Sí |
| condicion | Lista: activo o inactivo | activo | Sí |
| categoria | Lista: pregrado o posgrado | pregrado | Sí |
| facultad | Texto | Facultad de prueba | Sí |
| ciclo_vigente | Texto | 2027-1 | Sí |
| fecha_actualizacion | Fecha y hora | 2027-03-15 06:00 | Sí |

Forma de consulta propuesta: consulta por código universitario, para comprobar a una persona al ingresar, y consulta de los cambios desde una fecha, para actualizar la proyección mínima una vez al día. La conexión entre sistemas se autentica con credenciales propias del sistema nuevo, emitidas por la universidad, sobre HTTPS y con restricción de red. El servicio lleva número de versión, para que un cambio no interrumpa a quien ya lo usa.

Archivo alternativo: los mismos campos en un archivo de texto delimitado, cifrado antes del envío, con frecuencia diaria o semanal y entregado por el medio seguro que indique la OTI. Cada carga reemplaza a la anterior, que se elimina.

## 11. Riesgos y cómo se manejan

- **Los servicios de consulta de DIRCE o de la OTI tardan en estar disponibles.** Los niveles 1 y 2 funcionan sin ellos. El nivel 3 arranca con la carga del padrón por archivo cifrado (sección 4.5).
- **INTRALU y el portal no pueden compartir la sesión.** El nivel 2 mantiene su valor: la misma cuenta institucional sirve en todos, aunque cada sistema pida autenticarse por separado.
- **Ya existe una aplicación de turnos del comedor.** Se confirma en la Fase 0. Si existe, se integra con ella o se le da continuidad, en lugar de crear una paralela.
- **La configuración de la cuenta institucional de Google no admite la aplicación nueva.** Si la OTI lo aprueba, se usa un ingreso transitorio con correo institucional y código del alumno, preparado para pasar al ingreso con la cuenta institucional sin cambiar el resto del sistema.
- **El celular del conductor deja de enviar la posición (pantalla apagada, aplicación cerrada, batería o señal).** El mapa muestra la hora de la última posición y marca el bus «sin señal» al vencer el plazo acordado con Transporte (120 segundos en el prototipo), sin mostrar una posición falsa. El piloto mide la continuidad; si la operación requiere rastreo permanente, se acuerda incorporar una aplicación móvil con ubicación en segundo plano o a equipos GPS fijos, previa compra e instalación por la universidad.
- **Distracción del conductor al usar la pantalla mientras maneja.** Las acciones manuales se habilitan únicamente con la unidad detenida. Se muestra una advertencia al iniciar el turno. Botones grandes y respuestas predeterminadas, sin ingreso de texto libre durante el viaje. Cada acción registra unidad, viaje, conductor y hora. Se evaluará generar de forma automática determinados eventos.
- **Corte de internet en la puerta del comedor.** La terminal atiende temporalmente en modo degradado con las reservas previamente sincronizadas, dentro de los límites aprobados por Bienestar Universitario. Al reconectarse, envía las entregas pendientes y presenta los conflictos para revisión. Con varias terminales desconectadas no se puede garantizar que una reserva no se use dos veces; por eso los límites se fijan antes del piloto.
- **Las notificaciones web no llegan en algunos dispositivos.** La bandeja interna del portal muestra siempre todos los avisos; los importantes pueden enviarse también por correo institucional.
- **Baja adopción inicial de la reserva.** Si Bienestar Universitario lo aprueba, durante la transición la puerta atiende también a quien llega sin reserva, descontando del mismo conteo de raciones.
- **El mapa gratuito deja de estar disponible.** Previa contratación por la universidad, se usa un proveedor de mapas con condiciones de servicio; si falla, el mapa muestra un fondo neutro con las rutas, los paraderos y los buses.
- **Falla del servidor en producción.** En el piloto, el servicio se recupera desde copias verificadas, con una interrupción posible. Para producción, la redundancia se define con la OTI según la disponibilidad, el RPO y el RTO (sección 6).
- **Exposición de datos personales.** Se guarda lo mínimo, se cifra, se controla por perfil y se registra cada acceso en la bitácora (sección 9).

## 12. Próximos pasos

1. Presentar este informe y definir el patrocinio y los responsables de cada oficina.
2. Reunión de la Fase 0 con OTI, DIRCE, Bienestar Universitario, el Área de Transporte y el Oficial de Datos Personales, con la lista de la sección 10.
3. Registrar la aplicación en la cuenta institucional de Google y confirmar si INTRALU y el portal pueden compartir la sesión, para habilitar el nivel 2 cuando se instale el servidor del portal (Fase 3).
4. Elegir la opción de alojamiento, el servicio y la ruta del piloto, y aprobar las reglas de operación sin conexión; iniciar las Fases 1 y 3.

## Anexo: fuentes

Fuentes consultadas el 22 de noviembre de 2026.

**Sistemas de la universidad**

- INTRALU, ingreso: https://alumnos.uni.edu.pe/login
- Ficha de la intranet de pregrado: https://www.gob.pe/46609-acceder-a-intranet-para-alumnos-pregrado-de-la-universidad-nacional-de-ingenieria
- Portal de DIRCE: https://www.orce.uni.edu.pe/
- Directiva N.° 001-2023-SG/UNI, Mesa de Partes Virtual (R.R. N.° 2771-2023-UNI): https://cdnuni.uni.edu.pe/dn/laravel/storage/app/archivos_dn/R.R.%20N%C2%B02771-2023-UNI-DN.pdf
- Manual de la Mesa de Partes Virtual (2023): https://fc.uni.edu.pe/wp-content/uploads/2023/10/MANUAL-MPV-UNI.pdf
- Ficha SGDUNI (PCM): https://www.gob.pe/institucion/pcm/informes-publicaciones/5727362-sgduni-sistema-de-gestion-de-expedientes-y-documentos-digitales

**Ingreso con la cuenta institucional**

- Google, OpenID Connect (validación del dominio y de las credenciales): https://developers.google.com/identity/openid-connect/openid-connect
- Google Workspace, ingreso único con los protocolos SAML y OpenID Connect: https://knowledge.workspace.google.com/admin/apps/about-sso

**Dimensionamiento**

- Estadística de alumnos, DIRCE: https://dirce.uni.edu.pe/estadistica/alumnos
- Comedor con certificación ISO, raciones diarias (16-04-2025): https://www.gob.pe/institucion/uni/noticias/1150609-uni-la-unica-universidad-del-pais-con-certificacion-iso-en-su-servicio-de-comedor-universitario
- Aplicación de turnos del comedor (21-04-2025): https://www.gob.pe/institucion/uni/noticias/1153154-la-uni-lanzara-app-para-separar-turnos-en-su-comedor-universitario
- Renovación de la flota (diciembre de 2023): https://portal.uni.edu.pe/index.php/rss/item/6669-renuevan-flota-vehicular-de-la-uni-a-ecoamigable-para-cubrir-nuevas-rutas
- Rutas y horarios (prensa, junio de 2024): https://larepublica.pe/sociedad/2024/06/18/uni-renueva-flota-de-buses-y-traslada-a-estudiantes-a-10-distritos-rutas-horarios-y-quienes-acceden-304344

**Normas**

- DS N.° 029-2021-PCM, Reglamento del D. Leg. N.° 1412 (arts. 5, 92.2, 105, 108 y 109): https://faolex.fao.org/docs/pdf/per203423.pdf
- DS N.° 016-2024-JUS, Reglamento de la Ley N.° 29733 (arts. 2.6, 18, 34.1, 37.1.1 y 42): https://cdn.www.gob.pe/uploads/document/file/7756037/6554453-reglamento-de-la-ley-n-29733.pdf?v=1743779969
- Lineamiento de accesibilidad digital, R.S. N.° 001-2025-PCM/SGTD: https://www.gob.pe/institucion/pcm/noticias/1195080-ejecutivo-aprueba-lineamiento-para-garantizar-accesibilidad-a-los-servicios-publicos-digitales
- R.S. N.° 003-2023-PCM/SGTD, num. 1.1 (NTP-ISO/IEC 27001 vigente, según la cita en la Resolución SUNAT N.° 000114-2026): https://www.sunat.gob.pe/legislacion/superin/2026/000114-2026.pdf
- Ley N.° 30096, Ley de Delitos Informáticos (art. 2; cita tomada de fuente secundaria, por verificar en el texto consolidado): https://leyes.congreso.gob.pe/Documentos/ExpVirPal/Texto_Consolidado/30096-TXM.pdf

**Precios de infraestructura**

- Alojamiento: https://aws.amazon.com/lightsail/pricing/ · https://render.com/pricing · https://cloud.google.com/run/pricing (regiones)
- Mapas: https://www.mapbox.com/pricing · https://www.maptiler.com/cloud/pricing/ · https://operations.osmfoundation.org/policies/tiles/
- Correo, datos por bus y GPS: https://aws.amazon.com/ses/pricing/ · https://telnyx.com/sim-cards/peru · https://www.falabella.com.pe/falabella-pe/shop/localizador-de-celular · https://www.mercadolibre.com.pe/tienda/sinotrack
