<!-- INICIO DEL BLOQUE PARA QUIEN COMPLETA (se quita entero al compilar el PDF) -->

# Para quien completa este borrador

Versión 2 del informe técnico, en borrador. Se presenta el lunes 23 de noviembre de 2026 en la OTI de la UNI. Quien completa: Erick. Al terminar, avisar a César para compilar el PDF.

**Qué está listo**

- El cuerpo de la versión 1, ya revisado, con ajustes mínimos de coherencia: secciones 1 y 3 a 12 y el anexo de fuentes.
- Sección 2 nueva, «Lo avanzado: el prototipo presentado»: qué muestra hoy el prototipo, comprobado pantalla por pantalla en el repositorio, y qué es simulado.
- Sección 10 ampliada, «Lo que se necesita de la universidad»: consultas para la reunión con la OTI (10.2) y para DIRCE (10.3).

**Qué falta**

- Las partes que requieren criterio de arquitecto: validación de la arquitectura, pila tecnológica, modelo de datos, despliegue y entornos, plazos por fase, equipo propuesto, controles de seguridad, contrato del servicio de consulta del padrón y enlace público del prototipo.
- Los datos que solo se sabrán después de la visita.

**Convención de marcadores** (cada uno en línea propia)

- `> **[COMPLETAR · Erick]** …`: lo completa Erick antes de compilar. El texto dice qué se necesita y en qué formato. Se reemplaza el marcador por el contenido.
- `> **[CONFIRMAR EN LA OTI]** …`: dato que solo se sabrá en la visita. Antes de compilar no se rellena: se borra la línea del marcador, porque la consulta ya figura como texto para el cliente en la sección 10.2 o 10.3. Tras la visita, las respuestas entran en la versión 3.

**Reglas**

- No cambiar los títulos de las secciones. Los subtítulos nuevos 5.1, 5.2, 5.3 y 7.1 se pueden conservar o quitar, pero no renombrar las secciones.
- Numeración: la sección nueva «Lo avanzado» es la 2, así que las secciones de la versión 1 bajaron un número (la arquitectura, que era la 4, ahora es la 5; el plan, la 7; lo que se necesita, la 10). Las referencias internas ya están corregidas. Las figuras conservan su número (1 a 6).
- Documento para el cliente: sin precio de AgentraX ni costos internos; sin críticas a los sistemas de la universidad; sin nombres de herramientas internas; sin datos personales reales; sin logotipos oficiales. Todo dato externo nuevo debe salir de `docs/investigacion/INTEGRACION_UNI_FUENTES.md` y su enlace debe agregarse al anexo.
- Mismo registro: frases cortas, claras, para decisores y técnicos.
- Si cambian los plazos de la sección 7, actualizar también la sección 1 (plazo total), la figura 6 (`diagramas/cronograma.svg`) y la sección 12 si corresponde. Si cambia la arquitectura, revisar la figura 5 (`diagramas/arquitectura.svg`).

**Marcadores pendientes**

| N.º | Sección | Qué se pide | Quién |
|---|---|---|---|
| 1 | 2 (introducción) | Dirección pública vigente del prototipo, en una línea | Erick |
| 2 | 2.5 | Confirmar o corregir la columna «En la versión en operación» frente a la arquitectura | Erick |
| 3 | 3 | Qué oficina opera el comedor | Visita a la OTI |
| 4 | 4.2 | Dominio de correo de los alumnos y quién registra la aplicación en la cuenta institucional de Google | Visita a la OTI |
| 5 | 4.3 | Si DIRCE y la Mesa de Partes pueden ofrecer los servicios de consulta, y en qué plazo | Visita a la OTI |
| 6 | 5 | Validación de la arquitectura contra `docs/ARQUITECTURA_PROPUESTA.md`: conformidad o cambios | Erick |
| 7 | 5.1 | Pila tecnológica: tabla de 5 a 8 filas (componente, tecnología, motivo) | Erick |
| 8 | 5.2 | Modelo de datos: 8 a 12 entidades con sus campos clave y origen del dato | Erick |
| 9 | 5.3 | Despliegue y entornos: tabla de entornos y forma de despliegue en nube o en servidores de la universidad | Erick |
| 10 | 7 | Validar los plazos por fase (semanas) y el total | Erick |
| 11 | 7.1 | Equipo propuesto: tabla de 4 a 6 roles (rol, responsabilidad, fases), sin costos | Erick |
| 12 | 8 | Capacidad de servidores disponible en la OTI (opción B) | Visita a la OTI |
| 13 | 9 | Qué normas o revisiones de seguridad exige la OTI antes de pasar a producción | Visita a la OTI |
| 14 | 9 | Controles de seguridad concretos: tabla de 6 a 10 filas (control, cómo se implementa, fase) | Erick |
| 15 | 10.3 | Propuesta de contrato del servicio de consulta del padrón y del archivo alternativo | Erick |

<!-- FIN DEL BLOQUE PARA QUIEN COMPLETA -->

---

# Unificación de los servicios del estudiante en un solo portal

**Informe técnico: Comedor UNI, La Burra UNI, INTRALU y Mesa de Partes Virtual**

Para: Universidad Nacional de Ingeniería · Elaborado por: AgentraX · Fecha: 23 de noviembre de 2026

## 1. Resumen para la decisión

**Qué se pidió.** Integrar en uno solo los cuatro servicios del estudiante: los dos prototipos presentados (Comedor UNI y La Burra UNI) y dos sistemas que la universidad ya usa, el portal del alumno INTRALU y la Mesa de Partes Virtual. Si la integración completa no fuera posible, presentar una alternativa.

**Respuesta.** Sí es posible unificar. La unificación se propone en tres niveles. Cada nivel es útil por sí mismo, de modo que la universidad puede empezar sin esperar el siguiente.

| Nivel | Qué ve el estudiante | Qué se necesita de la universidad | Situación |
|---|---|---|---|
| 1. Acceso único | Un portal con los cuatro servicios | Nada | Ya se muestra en el prototipo (sección 2) |
| 2. Un solo ingreso | Su cuenta institucional de Google abre el portal, el Comedor y La Burra; INTRALU ya admite esa misma cuenta | Registrar la nueva aplicación en la cuenta institucional de Google | Viable a corto plazo |
| 3. Datos compartidos | Solo reserva quien es alumno activo; el estado de sus trámites aparece como aviso en el portal | Un servicio de consulta, de solo lectura, del padrón de alumnos (DIRCE) y otro del estado de los trámites (OTI, la oficina de tecnologías de la información de la universidad) | Viable; el plazo depende de la universidad |

**Recomendación.** Empezar por los niveles 1 y 2 junto con la puesta en operación del Comedor y La Burra, y abrir el nivel 3 cuando las oficinas dueñas de los datos entreguen los servicios de consulta. No se recomienda rehacer INTRALU ni la Mesa de Partes dentro del sistema nuevo. Si la universidad no puede abrir servicios de consulta, el padrón se carga por archivo de forma periódica y la Mesa de Partes se abre por enlace.

**Plazo y costo de operación.** La puesta en marcha completa toma de 14 a 18 semanas, con fases que avanzan en paralelo, siempre que la universidad entregue a tiempo las reglas operativas, los accesos y los servicios de consulta (sección 7). La infraestructura en la nube cuesta entre USD 39 y USD 213 al mes, según la holgura que se contrate (sección 8).

**Qué se necesita para empezar.** Un responsable técnico por oficina (OTI, DIRCE, Bienestar Universitario y el Área de Transporte), el registro de la aplicación en la cuenta institucional de Google, usuarios y un ambiente de pruebas, y la confirmación del Oficial de Datos Personales sobre el lugar de alojamiento (sección 10).

## 2. Lo avanzado: el prototipo presentado

El prototipo es una aplicación web navegable de solo pantalla. Funciona en el navegador, sin servidor ni base de datos, y con datos simulados rotulados en cada pantalla. Ningún dato corresponde a personas reales y no se usan logotipos oficiales. Su propósito es validar los flujos con las oficinas usuarias antes de construir la versión en operación.

> **[COMPLETAR · Erick]** Dirección pública vigente del prototipo, en una línea: «Dirección del prototipo: https://…». Comprobar antes que abren la portada, las dos fichas de integración y una pantalla de cada módulo.

El prototipo reúne en un solo portal cuatro servicios: dos módulos nuevos que se pueden recorrer (Comedor UNI y La Burra UNI) y dos sistemas existentes de la universidad que se presentan como integración propuesta (INTRALU y la Mesa de Partes Virtual). Cada módulo tiene vistas por perfil: estudiante, operador de puerta, conductor y administración.

### 2.1 Portal único

- **Portada.** Título «Los servicios del estudiante, en un solo portal» y una franja «Sesión de demostración · cuenta institucional» con un estudiante de muestra. No hay formulario de ingreso: el prototipo representa la sesión ya iniciada con la cuenta institucional.
- **Cuatro tarjetas.** Comedor UNI y La Burra UNI, con el distintivo «Demostración navegable», abren cada módulo. INTRALU y la Mesa de Partes Virtual, con el distintivo «Integración propuesta», abren una ficha que explica cómo se conectan.
- **Bloque «Cómo se unen».** Resume los tres niveles de la sección 4 e indica que el prototipo muestra el nivel 1 y que los niveles 2 y 3 dependen de los accesos que entregue la universidad.
- **Regreso.** Desde cualquier pantalla del Comedor y de La Burra, el enlace «Portal» de la barra superior vuelve a la portada.

### 2.2 Comedor UNI

| Pantalla (perfil) | Qué hace |
|---|---|
| Reserva (estudiante) | Muestra el menú del día con información nutricional de muestra y las raciones disponibles. La reserva toma tres pasos: modalidad (comer en el comedor o para llevar, ambas del mismo total de raciones), turno según su capacidad libre, y resumen con confirmación. Al confirmar, entrega un código QR de la reserva y habilita el carnet de muestra, con su código de barras. |
| Terminal de puerta (operador) | Lee el carnet o el código de la reserva, con lector de código de barras o escribiendo el código. Responde «VÁLIDA», con el nombre, el turno y la modalidad, o «YA UTILIZADA» si esa persona ya recibió su ración en el servicio. Muestra en vivo las raciones entregadas, retenidas y disponibles. Ignora las lecturas idénticas repetidas en menos de 0,4 segundos, como el rebote de un lector. |
| Centro de control (administración) | Raciones planificadas, retenidas, entregadas (en comedor y para llevar), disponibles, canceladas y no recogidas, todas sobre el mismo total. Avance del servicio, distribución por horario y por modalidad, y bitácora de intentos. Dos simulaciones: el vencimiento de una reserva no recogida, que libera la ración y publica el aviso a los estudiantes sin intervención manual, y dos personas que piden la última ración al mismo tiempo, de las que solo una la obtiene. |
| Servicios y cupos (administración) | Edición de los servicios del día, sus turnos y su capacidad. |
| Analítica (administración) | Gráficos ilustrativos de consumo, rotulados como simulación. |
| Menús por fecha (administración) | Calendario semanal, de lunes a sábado, con desayuno, almuerzo y cena. Cada menú tiene un estado: «Borrador», «Programado», «Publicado» o «Servido». Los menús futuros se editan; los días ya servidos solo se leen. |
| No recogidos (administración) | Lista de quienes reservaron y no recogieron ni cancelaron, con su justificación o «Sin justificar» y la reincidencia del mes. Acciones por fila: «Aceptar justificación» o «Registrar falta». Filtro por servicio. |

### 2.3 La Burra UNI

| Pantalla (perfil) | Qué hace |
|---|---|
| «¿Dónde está mi Burra?» (estudiante) | Cuatro rutas (Carabayllo, Puente Piedra, San Juan de Lurigancho y Villa El Salvador) trazadas sobre calles reales de Lima, con los buses en movimiento simulado. Muestra el próximo bus y el tiempo estimado hasta el paradero favorito; al tocar un bus, su estado y su próximo paradero. Avisos con campana: fallas, reemplazos y respuestas del conductor. Avisos de paradero, sin chat: «Estoy en el paradero» y «Estoy llegando». |
| Cabina del conductor (conductor) | Botón grande para reportar una falla en dos toques; la falla abre una incidencia para Transporte y avisa a los estudiantes de la ruta. Bloque «Paraderos» con cuántos esperan o están llegando, y tres respuestas de un toque: «Llego en 2 min», «Bus lleno» y «Desvío». Turno del conductor: el cierre registra el horómetro final, el nivel de combustible y las novedades; el inicio sigue cuatro pasos (unidad; ruta y sentido; horómetro y combustible; lista de chequeo). La lista de chequeo tiene siete ítems, tres de ellos críticos (frenos, luces y llantas): si un ítem crítico queda observado, la unidad se bloquea con el mensaje «Unidad bloqueada: avisa a Transporte» y no se puede iniciar el viaje. |
| Centro de control (Transporte) | Indicadores de la flota, mapa con las cuatro rutas y las nueve unidades, y bandeja de incidencias con sus estados (abierta, en revisión, resuelta). Asignación de un bus de reemplazo, que publica el aviso a los estudiantes. Historial de la sesión con actor y hora. Simulación de eventos: retraso, pérdida de señal y suspensión de una ruta. Un bus que deja de transmitir más de 120 segundos se muestra «sin señal». |
| Indicadores (Transporte) | Indicadores operativos de la flota, rotulados como simulados. |
| Flota y mantenimiento (Transporte) | Tabla por unidad con horómetro, próximo mantenimiento preventivo («Al día», «Vence pronto» o «Vencido»), resultado del último chequeo y consumo de combustible, rotulada «Datos de ejemplo». El filtro «Solo alertas» deja las unidades que requieren atención. El horómetro y la lista de chequeo del turno del conductor se reflejan aquí. |

### 2.4 INTRALU y Mesa de Partes Virtual: integración propuesta

El prototipo no reproduce las pantallas de estos sistemas ni se conecta con ellos. Cada uno tiene una ficha con el distintivo «Integración propuesta — no es una pantalla del sistema real», que contiene:

- **Vista de muestra**, con el distintivo «Datos simulados · no es la pantalla real del sistema». En INTRALU: la tarjeta del estudiante de muestra con «Condición: alumno activo» y los accesos «Control de matrícula» y «Récord de notas», que se abrirían en INTRALU con la misma cuenta. En la Mesa de Partes: tres trámites de muestra con los estados «Recibido», «En evaluación» y «Atendido», como llegarían en forma de aviso al portal.
- **Botón «Ir al sitio oficial»**, que abre el sistema real de la universidad en otra pestaña.
- **Tres bloques**: cómo se entra hoy, qué cambia con el portal único y qué se necesita de la universidad.

### 2.5 Qué es simulado hoy y cómo sería en la versión en operación

| Aspecto | En el prototipo | En la versión en operación |
|---|---|---|
| Datos | Estudiantes, menús, cifras nutricionales, raciones, horarios y unidades de muestra, rotulados como simulados | Datos reales: padrón de alumnos (sección 4.3), reglas del comedor aprobadas por Bienestar Universitario, y rutas, paraderos y flota entregados por el Área de Transporte |
| Conteo y concurrencia | El estado se guarda en el navegador de cada equipo. «Dos personas a la vez» se ilustra con una simulación de la regla | Una base de datos central lleva el conteo único de raciones e impide que dos personas obtengan la última ración a la vez o que una persona reciba dos raciones en el mismo servicio |
| Posición de los buses | Recorrido simulado sobre las rutas; reloj acelerado. Mapa con teselas públicas de OpenStreetMap y fondo neutro si no cargan | Posición real enviada primero por el celular del conductor y, si la universidad lo decide, por equipos GPS fijos. Proveedor de mapas con condiciones de servicio |
| Ingreso | Sin ingreso: sesión de muestra y cambio de perfil con un selector visible | Cuenta institucional de Google (nivel 2), con permisos por perfil revisados en el servidor |
| Lector de carnet | Carnet de muestra con código de barras y código escrito a mano; el formato del código es una convención de la demostración | Lector de código de barras estándar en la puerta, con el formato oficial del carnet; la terminal sigue atendiendo sin internet y concilia al reconectarse |
| Avisos | Solo en la pantalla del mismo navegador | Notificación en el celular y correo |
| INTRALU y Mesa de Partes | Ficha y vista de muestra estática; enlace al sitio oficial | Ingreso con la misma cuenta (nivel 2) y consulta de solo lectura del padrón y del estado de los trámites (nivel 3) |

> **[COMPLETAR · Erick]** Confirmar o corregir, fila por fila, la columna «En la versión en operación» frente a la arquitectura que se valide en la sección 5. Mantener el mismo nivel de detalle, sin nombres de productos (los nombres van en la sección 5.1).

**Base técnica del prototipo.** Está construido con tecnologías web de uso extendido (Next.js y React; los mapas, con Leaflet). Separa las pantallas de las reglas del negocio, y esas reglas tienen pruebas automáticas. En la versión en operación se conservan las pantallas y las reglas, y se reemplazan los datos de muestra por la base de datos central y las conexiones reales (sección 5).

## 3. Qué se unifica: los cuatro servicios hoy

| Servicio | Quién lo opera | Cómo se entra hoy | Estado |
|---|---|---|---|
| Portal del alumno INTRALU (alumnos.uni.edu.pe): matrícula y récord de notas | Dirección de Registro Central y Estadística (DIRCE) | Código UNI y contraseña, o cuenta institucional de Google | En uso |
| Mesa de Partes Virtual (sgduni.uni.edu.pe): trámites y expedientes | La OTI de la universidad desarrolla y mantiene el sistema; la Unidad de Trámite Documentario de Secretaría General opera el proceso | Usuario con DNI, carné de extranjería o RUC, validado por correo | En uso |
| Comedor UNI: reserva y entrega de raciones | Dirección de Bienestar Universitario (por confirmar) | En el prototipo, sin ingreso; en operación, con la cuenta institucional | Prototipo navegable |
| La Burra UNI: buses en vivo, avisos y fallas | Área de Transporte de la Unidad de Servicios Generales | En el prototipo, sin ingreso; en operación, con la cuenta institucional | Prototipo navegable |

> **[CONFIRMAR EN LA OTI]** ¿Qué oficina opera el servicio de comedor y será el área usuaria del Comedor UNI? ¿Es la Dirección de Bienestar Universitario?

Los dos sistemas existentes tienen valor administrativo propio. La Mesa de Partes Virtual está regulada por la Directiva N.° 001-2023-SG/UNI y ofrece firma digital, código de verificación y expediente digital. INTRALU es la vía oficial de consulta académica del alumno. Por eso la propuesta los conecta y no los sustituye.

## 4. Alternativas de unificación

### 4.1 Nivel 1: acceso único

Un solo portal reúne los cuatro servicios. El Comedor y La Burra se abren dentro del portal; INTRALU y la Mesa de Partes se abren desde él como accesos directos. No exige nada a la universidad y ya se muestra en el prototipo.

![Figura 1. Nivel 1: un portal con los cuatro servicios. Línea continua: módulo nuevo; línea punteada: enlace a un sistema existente.](diagramas/nivel1.svg)

### 4.2 Nivel 2: un solo ingreso

El estudiante entra al portal, al Comedor y a La Burra con su cuenta institucional de Google, la misma con la que hoy ya puede entrar a INTRALU. Se usa el protocolo OpenID Connect, el estándar con el que Google confirma a otra aplicación la identidad de quien inició sesión, sin que esa aplicación vea la contraseña. La oficina que administra la cuenta institucional de Google registra la aplicación nueva; es un trámite de configuración y no requiere cambiar INTRALU.

El sistema nuevo aceptará solo cuentas del dominio de la universidad y comprobará en su propio servidor cada credencial que reciba de Google, como lo recomienda Google. La Mesa de Partes conserva su propio usuario, porque atiende también a personas externas con DNI o RUC.

> **[CONFIRMAR EN LA OTI]** ¿Qué oficina administra la cuenta institucional de Google y puede registrar la aplicación nueva? ¿Qué dominio de correo tienen hoy los alumnos y se puede distinguir pregrado, posgrado y docentes?

![Figura 2. Nivel 2: la cuenta institucional abre el portal y los módulos nuevos.](diagramas/nivel2.svg)

### 4.3 Nivel 3: datos compartidos

El Comedor y La Burra consultan el padrón académico para saber si la persona es alumno activo, su código y su facultad. Así, solo reserva quien está matriculado, y el carnet y el código salen del padrón en lugar de digitarse. El portal consulta además el estado de los trámites del usuario en la Mesa de Partes y lo muestra como aviso.

Para esto, DIRCE y la OTI deben poner a disposición un servicio de consulta, es decir, una conexión técnica por la que un sistema pregunta un dato a otro y recibe solo la respuesta, o una vista de solo lectura de su base de datos. El sistema nuevo solo lee y nunca escribe en los sistemas de la universidad.

> **[CONFIRMAR EN LA OTI]** ¿DIRCE puede ofrecer un servicio de consulta o una vista de solo lectura del padrón, y la Mesa de Partes una consulta del estado de los trámites de un usuario? ¿En qué plazo? De la respuesta depende el inicio de la Fase 4 (sección 7).

![Figura 3. Nivel 3: el padrón y el estado de los trámites se leen, no se copian ni se modifican.](diagramas/nivel3.svg)

### 4.4 Alternativas que no se recomiendan como punto de partida

| Alternativa | Por qué no se recomienda |
|---|---|
| Rehacer INTRALU o la Mesa de Partes dentro del sistema nuevo | Duplicaría sistemas con valor legal (firma digital, expediente, récord académico). El plazo y el riesgo serían altos y la universidad tendría que mantener dos sistemas para lo mismo. |
| Leer las pantallas de INTRALU o de la Mesa de Partes de forma automática, sin un servicio autorizado | Sería frágil: cualquier cambio de pantalla lo detiene. Exigiría manejar contraseñas de los alumnos sin base legal (Ley N.° 29733) y podría exceder el acceso autorizado que sanciona la Ley N.° 30096. |

### 4.5 Alternativa si la universidad no puede abrir servicios de consulta

DIRCE exporta el padrón de alumnos activos en un archivo cifrado, con frecuencia diaria o semanal, y el sistema nuevo lo carga. El Comedor y La Burra cumplen así el nivel 3 con un día o una semana de desfase. La Mesa de Partes se mantiene como enlace desde el portal. Esta alternativa permite iniciar el piloto aunque los servicios de consulta tarden.

![Figura 4. Alternativa sin servicios de consulta: carga periódica del padrón por archivo.](diagramas/alternativa.svg)

## 5. Arquitectura propuesta

La arquitectura detallada del Comedor y La Burra se describe en el documento «Propuesta de arquitectura técnica». En síntesis:

> **[COMPLETAR · Erick]** Validar esta sección contra `docs/ARQUITECTURA_PROPUESTA.md` (borrador pendiente de tu revisión). Formato: si estás conforme, no cambies nada y anota «conforme» en tu aviso a César; si no, corrige las viñetas (máximo 7, una o dos líneas cada una, sin nombres de productos) y, si cambia el conjunto, indica qué cambiar en la figura 5. Confirmar también si la «Propuesta de arquitectura técnica» se entrega como documento aparte o se retira esa mención.

- **Una sola aplicación web instalable** para todos los perfiles: estudiante, puerta del comedor, conductor, Bienestar Universitario y Transporte. Se abre desde el navegador o se instala en el celular sin pasar por tiendas de aplicaciones.
- **Una base de datos central** que lleva el conteo único de raciones. Impide que dos personas obtengan la última ración a la vez y que una persona reciba dos raciones en el mismo servicio.
- **Puerta del comedor tolerante a cortes de red**: la terminal guarda las reservas vigentes y sigue atendiendo sin internet; al volver la conexión, concilia lo entregado.
- **Seguimiento de buses por etapas**: primero con el celular del conductor en cabina; después, si la universidad lo decide, con equipos GPS fijos en cada bus.
- **Avisos** por notificación en el celular y por correo, y **bitácora de accesos** con copias de seguridad diarias.
- **Alojamiento flexible**: la misma solución funciona en la nube o en servidores de la universidad.

El prototipo ya separa las pantallas de las reglas del negocio. En la versión en operación se conservan las pantallas y las reglas, y se reemplazan los datos de muestra por la base de datos central y las conexiones reales.

![Figura 5. Arquitectura de conjunto.](diagramas/arquitectura.svg)

### 5.1 Pila tecnológica de la versión en operación

> **[COMPLETAR · Erick]** Tabla de 5 a 8 filas con tres columnas: componente (aplicación web, servicios del servidor, base de datos, memoria de apoyo y difusión en vivo, mapas, avisos, ingreso con la cuenta institucional, registros y monitoreo), tecnología concreta y motivo de la elección en una frase. Indicar qué se reutiliza del prototipo. Debe funcionar tanto en la nube como en servidores de la universidad.

### 5.2 Modelo de datos

> **[COMPLETAR · Erick]** Lista o tabla de 8 a 12 entidades principales (por ejemplo: persona, servicio del comedor, turno, reserva, entrega, ruta, paradero, unidad, viaje, incidencia, aviso, registro de auditoría), con sus campos clave y el origen de cada dato (propio del sistema o leído del padrón). Marcar qué datos son personales, para la sección 9. Si se incluye un diagrama, guardarlo en `diagramas/` y enlazarlo como figura 7.

### 5.3 Despliegue y entornos

> **[COMPLETAR · Erick]** Tabla de entornos (desarrollo, pruebas, producción) con su propósito y quién accede, y un párrafo de 4 a 6 líneas sobre cómo se despliega en cada opción de la sección 8 (nube gestionada o servidores de la universidad): empaquetado, publicación de versiones, copias de seguridad y monitoreo. Sin precios.

## 6. Dimensionamiento

| Dato | Cifra | Fuente |
|---|---|---|
| Alumnos de pregrado matriculados | 13 061 en 2026-1 (11 751 en 2025-1) | Estadística DIRCE |
| Raciones diarias del comedor | 850 desayunos, 2 350 almuerzos y 750 cenas; más de 3 950 raciones de lunes a viernes | Notas oficiales de la UNI, abril de 2025 |
| Flota de buses | 8 buses urbanos y 1 minibús de 32 plazas; los buses llevan 50 pasajeros sentados y 30 de pie | Nota oficial de la UNI, diciembre de 2023 |
| Rutas | 4 (Carabayllo, Puente Piedra, San Juan de Lurigancho y Villa El Salvador), todas hacia la Puerta 5 | Prensa, junio de 2024 |

**Picos de uso (cálculo propio).** Si las 2 350 reservas de almuerzo se hicieran en solo 10 minutos, el sistema recibiría unas 4 reservas por segundo. Los 9 vehículos, enviando su posición cada 5 a 10 segundos, generan menos de 2 mensajes por segundo.

**Consecuencia.** La carga es baja para cualquier servidor actual. Basta una infraestructura pequeña, con un segundo servidor de respaldo para no interrumpir el servicio en las horas punta. No se justifica comprar servidores dedicados ni contratar planes grandes.

## 7. Plan por fases

| Fase | Contenido | Semanas | Inicio previsto | Depende de |
|---|---|---|---|---|
| 0. Levantamiento y accesos | Reglas del comedor, rutas y paraderos, cuentas de prueba, responsables técnicos | 2 | Semana 1 | Que cada oficina designe a su responsable |
| 1. Comedor en operación, con piloto | Reserva, puerta con carnet o código, cupos, avisos; piloto en un servicio | 6 a 8 | Semana 3 | Reglas aprobadas por Bienestar Universitario; equipos y red en la puerta |
| 2. La Burra en operación, con piloto | Buses en vivo, avisos, fallas y reemplazos; piloto en una ruta | 6 a 8 | Semana 5 (en paralelo) | Trazados y paraderos oficiales del Área de Transporte; decisión entre celular o GPS |
| 3. Portal e ingreso único (niveles 1 y 2) | Portal definitivo e ingreso con la cuenta institucional | 3 a 4 | Semana 3 (junto con la Fase 1) | Registro de la aplicación en la cuenta institucional de Google |
| 4. Datos compartidos (nivel 3) | Consulta del padrón y del estado de los trámites | 4 a 6 | Al cierre de la Fase 2 (semana 11 a 13) | Que DIRCE y la OTI entreguen los servicios de consulta o el archivo del padrón |

> **[COMPLETAR · Erick]** Validar las semanas de cada fase y el total de 14 a 18 semanas con el equipo y la pila que propongas. Formato: si cambian, corregir la tabla, la figura 6, el párrafo «Total» de abajo y el plazo de la sección 1; si no cambian, anotar «plazos conformes» en tu aviso a César. Indicar en una línea qué incluye cada fase del contenido funcional de la sección 2 (por ejemplo, si «Menús por fecha», «No recogidos», el turno del conductor y «Flota y mantenimiento» entran en las Fases 1 y 2).

![Figura 6. Cronograma por semanas. La Fase 2 empieza dos semanas después de la Fase 1 porque usa la base común que esta construye. La Fase 4 empieza al cierre de la Fase 2: semana 11 en el caso más rápido (termina en la 14) y 13 en el más lento (termina en la 18).](diagramas/cronograma.svg)

**Total: de 14 a 18 semanas.** El plazo total supone que la universidad entregue a tiempo las reglas, los accesos y, al cierre de la Fase 2 (semana 11 en el caso más rápido y 13 en el más lento), los servicios de consulta de la Fase 4. Si los entrega después, la Fase 4 empieza más tarde y el total se corre en la misma medida; las Fases 1 a 3 no se afectan y el Comedor y La Burra pueden operar con la carga del padrón por archivo (sección 4.5).

### 7.1 Equipo propuesto

> **[COMPLETAR · Erick]** Tabla de 4 a 6 filas con tres columnas: rol (por ejemplo: jefe de proyecto, arquitecto, desarrollo, pruebas y calidad, despliegue y soporte), responsabilidad principal y fases en las que participa. Sin costos ni tarifas. Si se ponen nombres, solo con la autorización de César.

## 8. Infraestructura y costos de operación mensuales

Precios de lista en dólares estadounidenses, consultados el 22 de noviembre de 2026 en las páginas de cada proveedor o tienda (anexo). No incluyen impuestos. Se convertirán al tipo de cambio del día de la contratación.

### Opción A: nube gestionada

| Componente | Configuración | Rango mensual (USD) |
|---|---|---|
| Alojamiento y base de datos | Mínima: un servidor de 2 procesadores y 4 GB de memoria (USD 24) más una base de datos gestionada de 1 GB (USD 15). Holgada: plan profesional (USD 25), dos servicios web de 1 procesador y 2 GB de memoria (USD 50), base de datos de 4 GB (USD 55) y memoria rápida de apoyo de 1 GB (USD 20) | 39 a 150 |
| Mapas | Depende de cuántos usan los buses (dato por confirmar). Hasta 50 000 cargas de mapa al mes caben en el nivel gratuito de un proveedor; el plan pagado de otro cuesta USD 30 por 25 000 sesiones | 0 a 30 |
| Avisos por correo | USD 0,10 por cada mil correos. Supuesto: 10 correos al mes a cada uno de 13 061 alumnos, unos 130 000 correos (USD 13). Puede ser 0 con el correo institucional o con el crédito inicial que ofrece el proveedor | 0 a 13 |
| Avisos en el celular | Notificaciones del navegador; se asume que no tienen costo por mensaje (supuesto por validar) | 0 |
| Rastreo de buses | Celular del conductor: no requiere equipos (0). O equipo GPS fijo: una línea de datos por bus; referencia internacional de USD 1 por línea más USD 0,0625 por MB, con el supuesto de 20 MB por bus al mes y 9 buses (unos 20); tarifas locales por confirmar | 0, o unos 20 con GPS fijo |
| Dirección web | Supuesto: una dirección propia dentro de uni.edu.pe (subdominio), sin costo adicional | 0 |
| **Total opción A** | | **39 a 213** |

**Costo de arranque, solo si se eligen equipos GPS fijos.** Los rastreadores 4G se venden en Perú entre S/ 149 y S/ 239,70 por unidad (precios de tienda, variables): de S/ 1 341 a S/ 2 157 para 9 vehículos, más la instalación, que debe cotizarse para buses.

### Opción B: servidores de la universidad

El alojamiento y la base de datos corren en los servidores de la OTI. Su costo depende de la capacidad que la universidad tenga disponible y no es público. Los demás componentes (mapas, correo y rastreo) cuestan lo mismo que en la opción A: de USD 0 a USD 63 al mes.

> **[CONFIRMAR EN LA OTI]** ¿La OTI tiene capacidad de servidores o de virtualización disponible para alojar el sistema? ¿Con qué sistema operativo, base de datos y política de copias de seguridad trabaja?

**Lugar de alojamiento.** La norma de gobierno digital indica que las entidades usen de forma preferente infraestructura en la nube (DS N.° 029-2021-PCM, art. 92.2). Hay proveedores con centros de datos en São Paulo y en Santiago. Alojar datos personales fuera del Perú es un flujo transfronterizo, que exige un nivel adecuado de protección (DS N.° 016-2024-JUS, art. 18); la decisión corresponde al Oficial de Datos Personales de la universidad.

## 9. Seguridad, datos personales y accesibilidad

| Lo que exige la norma | Qué aporta el sistema |
|---|---|
| Ley N.° 29733 y su reglamento (DS N.° 016-2024-JUS): la entidad pública cuenta con un Oficial de Datos Personales (art. 37.1.1) e inscribe sus bancos de datos (art. 42) | El Comedor y La Burra crean bancos de datos nuevos (reservas y ubicación de los buses). Se entregará la información para su inscripción y se trabajará con el Oficial de Datos Personales. Se guarda solo lo necesario: código, categoría y movimientos de reserva y entrega. La ubicación del estudiante, si la usa para ubicarse en el mapa, no sale de su celular. |
| Los datos biométricos son datos sensibles (art. 2.6) | La entrada al comedor se valida con el carnet o con el código de la reserva, sin huella ni rostro. |
| La universidad notifica a la Autoridad Nacional de Protección de Datos Personales, en un máximo de 48 horas, un incidente que afecte grandes volúmenes o datos sensibles (art. 34.1; DS N.° 029-2021-PCM, art. 108) | Bitácora de accesos que no se puede alterar, alertas automáticas y una propuesta de procedimiento de respuesta, para que la universidad pueda notificar a tiempo. |
| La universidad mantiene un sistema de gestión de seguridad de la información (DS N.° 029-2021-PCM, arts. 105 y 109) conforme a la NTP-ISO/IEC 27001 vigente (R.S. N.° 003-2023-PCM/SGTD, num. 1.1) | Controles técnicos alineados con ese sistema institucional: conexiones cifradas por internet (HTTPS); datos y copias de seguridad cifrados; permisos por perfil revisados en el servidor; copias diarias con pruebas de restauración. El sistema validará el dominio de cada cuenta y cada credencial recibida de Google. |
| Accesibilidad digital: las pautas internacionales de accesibilidad web WCAG 2.2 como estándar mínimo (R.S. N.° 001-2025-PCM/SGTD) | Las pautas WCAG 2.2, en su nivel intermedio AA, figuran en los requisitos y en las pruebas de aceptación: contraste suficiente, botones de tamaño amplio, navegación con teclado y textos que no dependen solo del color. |

> **[CONFIRMAR EN LA OTI]** ¿Qué políticas de seguridad de la información debe cumplir el sistema nuevo y qué revisiones exige la OTI antes de pasar a producción (por ejemplo, aprobación de la arquitectura o pruebas de seguridad)?

> **[COMPLETAR · Erick]** Tabla de 6 a 10 filas con tres columnas: control de seguridad (ingreso y sesiones, permisos por perfil, cifrado en tránsito y en reposo, manejo de claves y secretos, bitácora de auditoría, copias de seguridad y restauración, límites contra abuso, pruebas de seguridad), cómo se implementa en la pila de la sección 5.1 y fase en que se entrega. Va debajo de la tabla anterior, con el título «Controles técnicos».

## 10. Lo que se necesita de la universidad

### 10.1 Por oficina

| Oficina | Qué se necesita |
|---|---|
| Autoridad que patrocina el proyecto | Designar a un responsable por oficina y a quien firma la autorización de cada integración. Indicar el área usuaria que formula el requerimiento. |
| OTI | Registrar la aplicación nueva en la cuenta institucional de Google y confirmar el dominio de correo de los alumnos y si se puede distinguir pregrado, posgrado y docentes. Indicar si la Mesa de Partes puede ofrecer la consulta del estado de los trámites de un usuario y si, más adelante, podría recibir trámites desde otro sistema. Indicar si se prefiere nube o servidores propios y autorizar el envío de correos desde un subdominio institucional. |
| DIRCE | Un servicio o vista de solo lectura con código, facultad, estado de matrícula y ciclo vigente, con su frecuencia de actualización y la descripción de los datos. Si no es posible, el archivo periódico del padrón. |
| Bienestar Universitario | Capacidad real por servicio y por turno, horarios de reserva y tolerancias. Confirmar si la aplicación de turnos del comedor anunciada en abril de 2025 está en uso, quién la mantiene y cuántos la usan: si existe, se integra con ella o se le da continuidad. Indicar si el comedor mantendrá el registro biométrico previsto o si basta el carnet con el código de la reserva. |
| Área de Transporte | Rutas, paraderos con su ubicación, horarios y flota vigentes; usuarios por ruta. Indicar si acepta el celular del conductor para el piloto y si algún bus ya tiene rastreador instalado. |
| Oficial de Datos Personales | Confirmar qué bancos de datos del comedor y del transporte ya están inscritos y si se acepta alojar los datos fuera del Perú. |
| Todas | Usuarios de prueba (alumno, operador de puerta, conductor y administrador) y un ambiente de pruebas separado del de producción. |

### 10.2 Consultas para la reunión con la OTI

| Tema | Qué se consulta | Base de la consulta |
|---|---|---|
| Ingreso con la cuenta institucional | Qué oficina administra la cuenta institucional de Google y si puede registrar la aplicación nueva, con OpenID Connect o con SAML (otro estándar de ingreso único). Qué dominio de correo tienen los alumnos y si se puede distinguir pregrado, posgrado y docentes. | INTRALU ya admite el ingreso con la cuenta institucional de Google. Google Workspace admite el ingreso único con SAML y con OpenID Connect. |
| Estado de los trámites | Si la Mesa de Partes Virtual puede ofrecer una consulta, de solo lectura, del estado de los trámites de un usuario. Si más adelante podría recibir trámites desde otro sistema y qué tipos de trámite corresponderían (por ejemplo, reclamos del comedor). | La OTI desarrolla y mantiene el sistema (Directiva N.° 001-2023-SG/UNI, num. 8.2). Su ficha de software público incluye la función de interoperar con sistemas de gestión documental. |
| Padrón de alumnos | Si la OTI participa con DIRCE en el servicio de consulta o en la carga periódica del padrón (sección 10.3) y quién la autoriza. | DIRCE opera INTRALU y tiene a su cargo el desarrollo y mantenimiento del Sistema de Administración Académica. |
| Alojamiento | Si la universidad prefiere nube o servidores propios. Si hay capacidad de servidores o de virtualización disponible. Requisitos de red, dirección web y certificados. Si se puede usar un subdominio de uni.edu.pe y enviar correos desde él. | La norma pide usar de forma preferente la nube (DS N.° 029-2021-PCM, art. 92.2). Alojar fuera del Perú es un flujo transfronterizo (DS N.° 016-2024-JUS, art. 18). |
| Normas de seguridad | Qué políticas del sistema de gestión de seguridad de la información debe cumplir el sistema nuevo y qué revisiones se exigen antes de pasar a producción. | DS N.° 029-2021-PCM, arts. 105 y 109; NTP-ISO/IEC 27001 vigente. |
| Opinión técnica previa | Si la universidad considera que el portal es un proyecto digital de carácter transversal, que requiere la opinión técnica previa de la Secretaría de Gobierno y Transformación Digital (SGTD). | DS N.° 029-2021-PCM, art. 5: plazo de 15 días hábiles para esa opinión. |
| Responsables | Responsable técnico de cada sistema y quién firma la autorización de cada integración. Quién es el Oficial de Datos Personales de la universidad. | El Oficial de Datos Personales es obligatorio en las entidades públicas y puede recaer en el jefe de asesoría jurídica o en el de la OTI (DS N.° 016-2024-JUS, art. 37.1.1). |
| Ambiente de pruebas | Usuarios de prueba por perfil y un ambiente de pruebas separado del de producción. | Necesario para la Fase 0 (sección 7). |
| Aplicación de turnos del comedor | En abril de 2025 la universidad anunció una aplicación para separar turnos del comedor. Se consulta si está en uso, qué oficina la mantiene y cuántos la usan, para integrarse con ella o darle continuidad. | Nota oficial de la UNI del 21 de abril de 2025. |

### 10.3 Consultas para DIRCE

Si en la reunión con la OTI no se puede atender, se pide que oriente sobre el contacto en DIRCE.

| Tema | Qué se consulta |
|---|---|
| Servicio de consulta del padrón | Si DIRCE puede ofrecer un servicio de consulta o una vista de solo lectura con código, facultad, estado de matrícula y ciclo vigente. Con qué frecuencia se actualiza y si existe una descripción de los datos. |
| Archivo periódico | Si no es posible, si puede entregar el padrón de alumnos activos en un archivo cifrado, con frecuencia diaria o semanal; en qué formato y por qué medio. |
| Categorías | Si el padrón distingue pregrado y posgrado, y qué estados de matrícula maneja. |
| Carnet | Qué oficina emite el carnet universitario y cuál es el formato oficial de su código de barras. |
| Responsable | Responsable técnico de la integración y quién la autoriza. |

> **[COMPLETAR · Erick]** Propuesta de contrato del servicio de consulta, para llevar a la visita: tabla de 5 a 8 campos (nombre del campo, tipo, ejemplo ficticio, obligatorio sí o no) con lo que el sistema necesita leer del padrón; forma de consulta propuesta (por ejemplo, consulta por código o lote completo), autenticación entre sistemas y frecuencia. Para el archivo alternativo, formato, cifrado y frecuencia, en 3 o 4 líneas.

## 11. Riesgos y cómo se manejan

| Riesgo | Cómo se maneja |
|---|---|
| Los servicios de consulta de DIRCE o de la OTI tardan en estar disponibles | Los niveles 1 y 2 funcionan sin ellos. El nivel 3 arranca con la carga del padrón por archivo (sección 4.5). |
| Ya existe una aplicación de turnos del comedor | Se confirma en la Fase 0. Si existe, se integra con ella o se le da continuidad, en lugar de crear una paralela. |
| La configuración de la cuenta institucional de Google no admite la aplicación nueva | Se usa un ingreso transitorio con correo institucional y código del alumno, preparado para pasar al ingreso único sin cambiar el resto del sistema. |
| El celular del conductor se apaga o pierde señal | El mapa marca el bus «sin señal» a los 120 segundos, sin mostrar una posición falsa. Si se repite, se recomienda pasar a equipos GPS fijos, previa compra e instalación por la universidad. |
| Corte de internet en la puerta del comedor | La terminal sigue atendiendo con la lista de reservas guardada y concilia al reconectarse. |
| Baja adopción inicial de la reserva | Si Bienestar Universitario lo aprueba, durante la transición la puerta atiende también a quien llega sin reserva, descontando del mismo conteo de raciones. |
| El mapa gratuito deja de estar disponible | Se usa un proveedor de mapas con condiciones de servicio; si falla, el mapa muestra un fondo neutro con las rutas, los paraderos y los buses. |
| Exposición de datos personales | Se guarda lo mínimo, se cifra, se controla por perfil y se registra cada acceso (sección 9). |

## 12. Próximos pasos

1. Presentar este informe y definir el patrocinio y los responsables de cada oficina.
2. Reunión de la Fase 0 con OTI, DIRCE, Bienestar Universitario, el Área de Transporte y el Oficial de Datos Personales, con la lista de la sección 10.
3. Registrar la aplicación en la cuenta institucional de Google, para habilitar el nivel 2 cuando se instale el servidor del portal (Fase 3).
4. Elegir la opción de alojamiento y el servicio y la ruta del piloto.
5. Iniciar la Fase 1 y la Fase 3.

## Anexo: fuentes

Todas las fuentes se consultaron el 22 de noviembre de 2026.

**Sistemas de la universidad**

- INTRALU, ingreso: https://alumnos.uni.edu.pe/login
- Ficha «Acceder a intranet para alumnos pregrado»: https://www.gob.pe/46609-acceder-a-intranet-para-alumnos-pregrado-de-la-universidad-nacional-de-ingenieria
- Portal de DIRCE (funciones y sistemas): https://www.orce.uni.edu.pe/
- Directiva N.° 001-2023-SG/UNI, Mesa de Partes Virtual (R.R. N.° 2771-2023-UNI): https://cdnuni.uni.edu.pe/dn/laravel/storage/app/archivos_dn/R.R.%20N%C2%B02771-2023-UNI-DN.pdf
- Manual de la Mesa de Partes Virtual (2023): https://fc.uni.edu.pe/wp-content/uploads/2023/10/MANUAL-MPV-UNI.pdf
- Ficha de software público SGDUNI (PCM): https://www.gob.pe/institucion/pcm/informes-publicaciones/5727362-sgduni-sistema-de-gestion-de-expedientes-y-documentos-digitales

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
- Ley N.° 30096, Ley de Delitos Informáticos (art. 2): https://leyes.congreso.gob.pe/Documentos/ExpVirPal/Texto_Consolidado/30096-TXM.pdf

**Precios de infraestructura**

- Alojamiento: https://aws.amazon.com/lightsail/pricing/ · https://render.com/pricing · https://cloud.google.com/run/pricing (regiones)
- Mapas: https://www.mapbox.com/pricing · https://www.maptiler.com/cloud/pricing/ · https://operations.osmfoundation.org/policies/tiles/
- Correo: https://aws.amazon.com/ses/pricing/
- Línea de datos por bus (referencia internacional): https://telnyx.com/sim-cards/peru
- Rastreadores GPS en Perú (precios de tienda): https://www.falabella.com.pe/falabella-pe/shop/localizador-de-celular · https://www.mercadolibre.com.pe/tienda/sinotrack
