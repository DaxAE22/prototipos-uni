# ESPECIFICACIÓN DE REQUERIMIENTOS DE SOFTWARE
## Sistema Inteligente de Gestión del Comedor Universitario – Universidad Nacional de Ingeniería (UNI)

**Código del documento:** ERS-COMEDOR-UNI-001  
**Versión:** 1.0 – Borrador para revisión operativa  
**Dirigido a:** Equipo de Operaciones, Dirección de Bienestar Universitario (DBU) y equipo de desarrollo  
**Estado:** Propuesta inicial; pendiente de validación institucional

---

## 1. Propósito del documento

Este documento define los requerimientos funcionales, no funcionales y operativos para desarrollar una plataforma digital de gestión del comedor de la Universidad Nacional de Ingeniería (UNI).

La solución debe permitir que los beneficiarios consulten el menú, conozcan la disponibilidad de raciones antes de desplazarse, registren su intención de consumo y, cuando corresponda, obtengan una reserva y un horario de recojo. Al mismo tiempo, debe ayudar a la administración a conocer la demanda real, planificar la preparación de alimentos, controlar las raciones, administrar la atención presencial y para llevar, y reducir las colas innecesarias y el desperdicio.

Este documento no establece por sí mismo quién tiene derecho a recibir alimentación, las cantidades oficiales de raciones, los precios, las prioridades ni los horarios vigentes. Esas reglas deberán ser confirmadas por la UNI/DBU.

## 2. Contexto y problema operativo

El comedor universitario dispone de una cantidad limitada de raciones. Esa cantidad no alcanza necesariamente para toda la comunidad universitaria y, además, no todas las personas elegibles acuden al comedor todos los días.

Por ello, el problema principal no es garantizar una ración a toda la población universitaria, sino gestionar correctamente una oferta limitada frente a una demanda variable.

Actualmente, el menú suele publicarse un día antes del servicio. Sin embargo, una persona puede desplazarse al comedor, hacer cola y descubrir que las raciones ya se agotaron. También puede ocurrir que una persona reserve o separe una ración y no la recoja, mientras otras personas continúan buscando alimentos.

La plataforma debe resolver estos problemas sin asumir que toda la comunidad utilizará la aplicación desde el primer día.

### 2.1 Objetivos del sistema

1. Informar la disponibilidad de raciones antes de que el beneficiario se desplace.
2. Reducir las colas ocasionadas por personas que finalmente no alcanzan una ración.
3. Registrar la demanda declarada y la demanda efectiva de desayuno, almuerzo y cena.
4. Identificar a la población que consume habitualmente y diferenciarla de los usuarios ocasionales.
5. Evitar que las raciones no recogidas permanezcan bloqueadas cuando existe demanda pendiente.
6. Gestionar tanto el consumo dentro del comedor como la modalidad para llevar.
7. Mantener un conteo único y actualizado de las raciones, incluyendo las atenciones realizadas convencionalmente por el personal.
8. Mejorar la planificación de compras, inventario y producción.
9. Medir y reducir los sobrantes y desperdicios alimentarios.
10. Administrar menús ordinarios y servicios especiales o festivos.

### 2.2 Alcance

La solución comprenderá:

- Aplicación móvil para beneficiarios.
- Portal web administrativo.
- Interfaz operativa para cocina y personal de atención.
- Motor central de reservas, turnos y control de raciones.
- Módulo de inventario y producción.
- Módulo de indicadores, reportes y predicción de demanda.
- Registro de atenciones digitales y convencionales.
- Gestión de eventos y menús especiales.

## 3. Usuarios, perfiles y permisos

El sistema deberá permitir perfiles diferenciados. La elegibilidad real de cada categoría deberá configurarse de acuerdo con las disposiciones de la UNI/DBU.

| Perfil | Funciones principales |
|---|---|
| Estudiante | Consultar menú, disponibilidad, registrar intención, reservar, elegir modalidad y consultar historial. |
| Docente | Utilizar las funciones habilitadas para su condición institucional. |
| Personal administrativo | Acceder a los servicios que autorice la política institucional. |
| Otro beneficiario autorizado | Utilizar el servicio según su categoría y permisos. |
| Personal de atención | Registrar entregas, validar códigos, atender reservas y registrar atenciones convencionales. |
| Personal de cocina | Consultar producción requerida, registrar preparación y reportar sobrantes. |
| Responsable de almacén | Gestionar insumos, entradas, salidas, vencimientos y existencias. |
| Nutricionista o responsable de menú | Registrar menús, recetas, porciones e información nutricional. |
| Administrador del comedor | Configurar servicios, cupos, horarios, reglas y reportes. |
| Administrador institucional | Gestionar parámetros, perfiles, permisos y auditoría. |

### 3.1 Requerimientos de usuarios y acceso

- **RF-001. Inicio de sesión:** permitir autenticación mediante credenciales institucionales o el mecanismo que autorice la UNI.
- **RF-002. Validación institucional:** verificar identidad, condición y categoría del beneficiario mediante una fuente institucional o un proceso autorizado.
- **RF-003. Perfiles y permisos:** asignar permisos según el rol del usuario.
- **RF-004. Estado de elegibilidad:** permitir estados habilitado, suspendido, pendiente de validación o no habilitado.
- **RF-005. Historial individual:** mostrar reservas, entregas, cancelaciones e inasistencias del usuario.
- **RF-006. Acceso asistido:** permitir que el personal autorizado registre una atención a una persona que todavía no utiliza la aplicación.

## 4. Conceptos y estados que debe manejar el sistema

Para evitar errores de conteo, el software debe distinguir los siguientes conceptos:

| Concepto | Definición |
|---|---|
| Población elegible | Personas que, según las reglas institucionales, pueden acceder al servicio. |
| Población habitual | Beneficiarios que presentan un patrón recurrente de consumo, medido a partir de atenciones reales en un periodo configurable. |
| Usuario ocasional | Beneficiario que consume de manera esporádica o no presenta todavía un patrón recurrente. |
| Intención de consumo | Declaración no garantizada de que una persona desea consumir un servicio. No descuenta ni bloquea una ración, salvo que una regla aprobada lo indique expresamente. |
| Reserva confirmada | Asignación de una ración a un usuario para un servicio y ventana de recojo determinados. |
| Ración disponible | Ración que todavía puede ser asignada. |
| Ración retenida | Ración temporalmente asignada a una reserva confirmada. |
| Ración entregada | Ración cuya entrega fue validada y registrada. |
| Reserva vencida / no-show | Reserva cuyo plazo de recojo terminó sin que el usuario recogiera la ración. |
| Ración liberada | Ración que vuelve al inventario disponible para ser asignada a otra persona. |
| Sobrante | Alimento preparado que no fue entregado al cierre o corte operativo. |
| Desperdicio | Alimento que, según el procedimiento sanitario y operativo, debe descartarse. |

### 4.1 Estados de una intención o reserva

El sistema deberá soportar, como mínimo, estos estados:

1. Intención registrada.
2. En espera de disponibilidad o activación.
3. Reserva confirmada.
4. Lista para recojo.
5. Entregada.
6. Cancelada por el usuario.
7. Vencida / no-show.
8. Liberada y reasignada.
9. Rechazada por falta de disponibilidad.

Los cambios de estado deben registrar fecha, hora, usuario o proceso que realizó la operación y motivo cuando corresponda.

## 5. Requerimientos funcionales

### Módulo A. Menú diario y publicación anticipada

El menú suele difundirse un día antes. El sistema debe permitir cargarlo con anticipación, publicarlo y asociarlo a cada servicio.

- **RF-007. Registro de menú:** registrar los platos y componentes de desayuno, almuerzo y cena.
- **RF-008. Publicación programada:** permitir que el menú se publique en una fecha y hora configurables.
- **RF-009. Consulta del menú:** mostrar al beneficiario el menú disponible para cada fecha y servicio.
- **RF-010. Modificación del menú:** permitir cambios autorizados, conservando un historial de modificaciones y notificando a los usuarios afectados.
- **RF-011. Estado del servicio:** mostrar si el servicio está planificado, abierto, completo, cerrado o cancelado.
- **RF-012. Menú por modalidad:** indicar si el menú puede solicitarse para consumo en comedor, para llevar o ambas modalidades.

### Módulo B. Información nutricional

La pieza de menú compartida como referencia presenta desayuno, almuerzo y cena, y muestra energía en kcal, lípidos, proteínas y carbohidratos. La aplicación debe contemplar esos campos.

- **RF-013. Energía:** mostrar kilocalorías por plato y por ración o menú completo, según la ficha nutricional aprobada.
- **RF-014. Macronutrientes:** mostrar lípidos, proteínas y carbohidratos en gramos.
- **RF-015. Ingredientes:** mostrar ingredientes y componentes del menú.
- **RF-016. Alérgenos y restricciones:** permitir registrar y visualizar información de alérgenos cuando la institución disponga de datos validados.
- **RF-017. Fuente nutricional:** permitir que el responsable autorizado registre la fuente, receta, porción y fecha de actualización de la información.
- **RF-018. Historial nutricional:** permitir consultar la información nutricional de menús anteriores.

**Regla:** los valores nutricionales deben proceder de fichas técnicas, recetas y porciones verificadas por el responsable correspondiente. No deben generarse valores ficticios mediante IA.

### Módulo C. Intención de consumo, reservas y disponibilidad

Este módulo es el núcleo de la experiencia del beneficiario.

- **RF-019. Selección de servicio:** permitir seleccionar desayuno, almuerzo o cena.
- **RF-020. Intención anticipada:** permitir que el usuario manifieste su intención de consumir luego de conocer el menú publicado.
- **RF-021. Disponibilidad visible:** mostrar raciones disponibles, reservas confirmadas y estado de disponibilidad, de acuerdo con la política de publicación aprobada.
- **RF-022. Reserva confirmada:** asignar una ración únicamente cuando exista disponibilidad y se cumplan las reglas del servicio.
- **RF-023. Horario de recojo:** asignar o permitir seleccionar una ventana de recojo según la capacidad operativa.
- **RF-024. Límite de reservas:** aplicar límites por persona, servicio y periodo, configurables por la administración.
- **RF-025. Prevención de duplicados:** impedir que una misma persona obtenga reservas duplicadas para el mismo servicio, salvo autorización explícita.
- **RF-026. Lista de espera:** permitir que los usuarios sin ración confirmada ingresen a una lista de espera cuando la administración habilite esa función.
- **RF-027. Cancelación:** permitir cancelar una reserva hasta el límite establecido.
- **RF-028. Consulta de estado:** informar claramente si la persona tiene intención registrada, reserva confirmada, lista de espera o no tiene disponibilidad.
- **RF-029. Cierre de reservas:** cerrar la posibilidad de reservar en el horario configurado para cada servicio.
- **RF-030. Notificación de agotamiento:** informar que las raciones se agotaron y evitar que el usuario interprete una intención como una reserva garantizada.

### Módulo D. Identificación de población habitual y demanda recurrente

La administración necesita conocer cuántas personas consumen regularmente, sin confundir esa población con el total de estudiantes, docentes o beneficiarios registrados.

- **RF-031. Registro histórico individual:** consolidar las entregas efectivas por usuario, fecha, servicio y modalidad.
- **RF-032. Clasificación de recurrencia:** clasificar usuarios como habituales, ocasionales o nuevos mediante criterios configurables.
- **RF-033. Parámetros de habitualidad:** permitir configurar el periodo de observación y el umbral de frecuencia que define a un usuario habitual.
- **RF-034. Población habitual por servicio:** calcular por separado la recurrencia de desayuno, almuerzo y cena.
- **RF-035. Población habitual por modalidad:** distinguir patrones de consumo en comedor y para llevar.
- **RF-036. Tendencia de consumo:** mostrar altas, bajas y cambios en la población recurrente.
- **RF-037. Usuarios inactivos:** identificar usuarios que antes consumían habitualmente y dejaron de hacerlo.
- **RF-038. Demanda real:** calcular demanda a partir de entregas efectivas, diferenciándola de intenciones y reservas.
- **RF-039. Reporte de recurrencia:** generar reportes por periodo, categoría institucional, servicio y modalidad, respetando permisos y privacidad.

**Regla esencial:** identificar a la población habitual sirve para conocer y pronosticar la demanda, no significa reservar automáticamente raciones fijas para esas personas ni excluir a usuarios ocasionales. Cualquier prioridad, cupo protegido o regla de asignación requiere aprobación expresa de la UNI/DBU.

### Módulo E. Geolocalización y activación por proximidad

La geolocalización puede ayudar a reducir reservas que luego no se recogen, pero no debe ser el único mecanismo de acceso.

- **RF-040. Consentimiento de ubicación:** solicitar autorización clara antes de acceder a la ubicación.
- **RF-041. Geocerca:** permitir configurar una zona geográfica del campus o del comedor.
- **RF-042. Detección de proximidad:** detectar, cuando el usuario lo autorice y el dispositivo lo permita, que se encuentra dentro de la zona definida.
- **RF-043. Activación condicionada:** utilizar la proximidad como señal para activar o confirmar una reserva únicamente si existe stock y se cumplen las reglas.
- **RF-044. Alternativa manual:** permitir confirmar presencia mediante QR, código o validación del personal.
- **RF-045. Manejo de precisión:** contemplar errores de GPS y evitar que una lectura imprecisa genere una reserva o pérdida automática de derechos.
- **RF-046. Privacidad de ubicación:** no mantener un historial continuo de movimientos; conservar solo los datos estrictamente necesarios para la operación y durante el periodo aprobado.

**Regla:** la intención anticipada no debe descontar una ración por defecto. La institución debe definir si la confirmación se produce por proximidad, por acción del usuario, por validación en el comedor o por una combinación. La reserva confirmada debe quedar claramente diferenciada de la intención.

### Módulo F. Turnos, colas y entrega

- **RF-047. Gestión de turnos:** asignar turnos o ventanas de recojo según capacidad de atención.
- **RF-048. Cola virtual:** mostrar el estado del turno y el tiempo estimado de espera cuando existan datos suficientes.
- **RF-049. Capacidad por intervalo:** configurar el número máximo de personas que pueden ser atendidas en cada intervalo.
- **RF-050. Código de recojo:** generar QR o código único para cada reserva confirmada.
- **RF-051. Validación de entrega:** verificar el código y registrar la entrega una sola vez.
- **RF-052. Control de duplicidad:** impedir que un mismo código se utilice para recoger más de una ración.
- **RF-053. Atención sin aplicación:** permitir que el personal registre y valide una entrega convencional.
- **RF-054. Registro de incidencias:** registrar fallas de código, reclamos, cambios autorizados y excepciones.

### Módulo G. Modalidad para llevar (Take Away)

La modalidad para llevar puede incrementar significativamente la demanda total. Por eso no debe habilitarse como una opción ilimitada ni tratarse como si no consumiera capacidad de producción.

- **RF-055. Selección de modalidad:** permitir elegir entre consumo dentro del comedor y para llevar.
- **RF-056. Cupos por modalidad:** configurar cupos o porcentajes para cada modalidad y servicio.
- **RF-057. Stock compartido:** descontar ambas modalidades de un inventario autoritativo común de raciones, salvo que la DBU apruebe asignaciones separadas.
- **RF-058. Capacidad de empaquetado:** considerar la capacidad de preparación y entrega de pedidos para llevar.
- **RF-059. Insumos de empaque:** registrar envases, cubiertos, bolsas y otros materiales utilizados.
- **RF-060. Tiempo de recojo:** asignar ventanas de recojo diferenciadas si la operación lo requiere.
- **RF-061. Punto de entrega:** configurar ventanillas o puntos específicos para recojo.
- **RF-062. Registro de entrega para llevar:** confirmar mediante QR, código o validación manual.
- **RF-063. Reporte por modalidad:** mostrar raciones solicitadas, confirmadas y entregadas por modalidad.
- **RF-064. Proyección de demanda adicional:** estimar el incremento de demanda asociado a la habilitación o ampliación del servicio para llevar.

**Regla:** cada ración entregada para llevar debe descontarse del mismo conteo de alimentos disponibles. Los empaques deben controlarse como insumos adicionales. La administración debe decidir los cupos iniciales de esta modalidad y revisarlos con datos reales.

### Módulo H. Vencimiento de reservas, inasistencias y reasignación

El sistema debe impedir que una ración permanezca bloqueada cuando la persona no llega y existe otra persona que la necesita.

- **RF-065. Plazo de recojo:** configurar una hora límite o ventana de tolerancia por servicio y turno.
- **RF-066. Detección de no-show:** marcar automáticamente una reserva como vencida cuando termine el plazo sin entrega registrada.
- **RF-067. Liberación de ración:** devolver la ración al stock disponible al vencer la reserva, según la regla operativa configurada.
- **RF-068. Reasignación:** ofrecer la ración liberada a la siguiente persona de la lista de espera o a la demanda presencial, según el orden aprobado.
- **RF-069. Confirmación de reasignación:** registrar quién recibió finalmente la ración liberada.
- **RF-070. Sin demanda pendiente:** si no existe lista de espera ni otra demanda, la ración vuelve a la disponibilidad ordinaria y se gestiona conforme al procedimiento normal del comedor.
- **RF-071. Historial de reasignación:** conservar la reserva original, el vencimiento, la liberación, la persona reasignada y la entrega final.
- **RF-072. Control de conteo:** impedir que una misma ración figure como entregada a dos personas.
- **RF-073. Reporte de inasistencias:** mostrar tasas de no-show por servicio, horario y modalidad.

**Regla crítica:** una ración no recogida no se registra como entregada. Solo se considera consumo efectivo cuando existe una validación de entrega. La penalización por inasistencias reiteradas, si se desea aplicar, debe ser una política aprobada y configurable; no debe inventarse en el desarrollo.

### Módulo I. Atención convencional y transición gradual

Al inicio, una parte de la comunidad no utilizará la aplicación. El comedor debe poder operar de forma híbrida, sin obligar a todos a descargarla desde el primer día.

- **RF-074. Registro manual:** permitir que personal autorizado registre a beneficiarios que acuden sin utilizar la aplicación.
- **RF-075. Búsqueda institucional:** permitir buscar por código universitario, documento o identificador institucional autorizado.
- **RF-076. Registro asistido:** permitir que el personal registre la atención desde una computadora, tablet o terminal del comedor.
- **RF-077. Identificación alternativa:** permitir escanear una credencial institucional o código autorizado, cuando exista.
- **RF-078. Contingencia en papel:** definir un procedimiento temporal de registro manual en papel cuando no haya conectividad o sistema disponible.
- **RF-079. Digitalización de contingencia:** permitir registrar posteriormente en el sistema las atenciones anotadas durante una contingencia, identificándolas como carga posterior.
- **RF-080. Stock compartido:** toda atención convencional debe descontar inmediatamente la misma disponibilidad central que utilizan las reservas digitales.
- **RF-081. Control de concurrencia:** evitar que una ración sea asignada al mismo tiempo a una reserva digital y a una persona atendida convencionalmente.
- **RF-082. Datos de atención:** registrar usuario o identificador, categoría, servicio, modalidad, fecha, hora, cantidad y resultado.
- **RF-083. Conciliación diaria:** comparar reservas, entregas digitales, entregas convencionales, anulaciones, sobrantes y stock final.
- **RF-084. Indicador de adopción:** medir cuántas atenciones se realizan mediante la app y cuántas por el canal convencional.
- **RF-085. Capacitación:** permitir registrar personal capacitado y materiales de apoyo operativo.

**Regla crítica:** debe existir un único conteo de raciones. No se deben manejar inventarios independientes para la aplicación y para la atención presencial. Cada entrega, sea digital o convencional, debe actualizar el mismo stock.

### Módulo J. Administración de servicios y capacidad

- **RF-086. Configuración de servicios:** administrar desayuno, almuerzo y cena como servicios independientes.
- **RF-087. Capacidad diaria:** registrar la cantidad de raciones disponibles para cada servicio.
- **RF-088. Capacidad por intervalo:** definir capacidad de atención por horario.
- **RF-089. Cupos por categoría:** permitir configurar reglas por tipo de beneficiario solo cuando exista una política institucional aprobada.
- **RF-090. Cupos por modalidad:** administrar cupos para consumo en comedor y para llevar.
- **RF-091. Apertura y cierre:** configurar fechas y horas de apertura y cierre de reservas y atención.
- **RF-092. Ajustes de stock:** registrar ajustes autorizados, motivo, responsable y fecha.
- **RF-093. Panel en tiempo real:** visualizar raciones disponibles, retenidas, entregadas y liberadas.
- **RF-094. Bitácora:** conservar un registro auditable de cambios de configuración y movimientos de raciones.

### Módulo K. Inventario, recetas y producción

- **RF-095. Catálogo de insumos:** registrar ingredientes, unidad de medida, proveedor y características.
- **RF-096. Existencias:** consultar stock por insumo y almacén.
- **RF-097. Entradas y salidas:** registrar compras, recepciones, consumos, mermas y ajustes.
- **RF-098. Recetas estandarizadas:** asociar cada plato con ingredientes y cantidades por porción.
- **RF-099. Cálculo de requerimientos:** calcular insumos necesarios según raciones planificadas y recetas.
- **RF-100. Plan de producción:** generar una propuesta de preparación para cada servicio.
- **RF-101. Producción real:** registrar cantidades efectivamente preparadas.
- **RF-102. Vencimientos:** alertar sobre insumos próximos a vencer.
- **RF-103. Trazabilidad:** registrar lote, proveedor y fecha de recepción cuando corresponda.
- **RF-104. Costo por ración:** estimar el costo de ingredientes y materiales por menú.
- **RF-105. Sobrantes:** registrar alimentos preparados no entregados.
- **RF-106. Desperdicio:** registrar cantidades descartadas y su causa.
- **RF-107. Conciliación de producción:** comparar raciones planificadas, preparadas, entregadas y sobrantes.

### Módulo L. Predicción y analítica de demanda

La predicción debe basarse en consumo real, no en asumir que toda la matrícula universitaria acudirá al comedor.

- **RF-108. Histórico de demanda:** analizar entregas efectivas por fecha, día de semana, servicio y modalidad.
- **RF-109. Demanda habitual:** utilizar la población recurrente como una variable de planificación, sin convertirla automáticamente en cupo reservado.
- **RF-110. Demanda ocasional:** estimar la contribución de usuarios ocasionales y nuevos.
- **RF-111. Reservas e intenciones:** considerar por separado intenciones, reservas confirmadas y entregas efectivas.
- **RF-112. Variables de calendario:** considerar días lectivos, vacaciones, feriados, evaluaciones y eventos universitarios cuando la información esté disponible.
- **RF-113. Variables de menú:** analizar si determinados menús generan cambios en la demanda.
- **RF-114. Predicción por servicio:** estimar demanda de desayuno, almuerzo y cena por separado.
- **RF-115. Predicción por modalidad:** estimar demanda presencial y para llevar por separado.
- **RF-116. Recomendación de producción:** sugerir cantidades de preparación con márgenes configurables y explicables.
- **RF-117. Alertas de riesgo:** advertir sobre riesgo de agotamiento o excedente.
- **RF-118. Medición de precisión:** comparar predicción con demanda efectiva y medir el error.
- **RF-119. Reentrenamiento:** actualizar los modelos con datos nuevos y controlar versiones.
- **RF-120. Explicabilidad:** mostrar las principales variables que influyeron en una predicción.

La predicción será una recomendación para el responsable operativo. La cantidad final de producción debe poder ser aprobada o ajustada por personal autorizado.

### Módulo M. Menús especiales y eventos institucionales

Además de los menús ordinarios, durante el año pueden existir almuerzos especiales, por ejemplo:

- Fiestas Patrias o menú patriótico.
- Navidad.
- Año Nuevo.
- Día de la Canción Criolla.
- Otras celebraciones o actividades institucionales.

- **RF-121. Registro de evento:** crear un evento especial con nombre, descripción, fecha y responsable.
- **RF-122. Menú especial:** asociar uno o varios menús al evento.
- **RF-123. Servicio especial:** definir si el evento corresponde a desayuno, almuerzo, cena u otro servicio autorizado.
- **RF-124. Cupo especial:** configurar cantidad de raciones disponibles para el evento.
- **RF-125. Elegibilidad del evento:** establecer qué categorías pueden participar, según aprobación institucional.
- **RF-126. Ventana de reserva:** definir apertura y cierre de reservas específicas del evento.
- **RF-127. Modalidad:** habilitar consumo en comedor, para llevar o ambas, según la operación.
- **RF-128. Turnos especiales:** configurar horarios, puntos de entrega y capacidad específica.
- **RF-129. Comunicación:** publicar avisos y enviar notificaciones a los grupos habilitados.
- **RF-130. Producción especial:** calcular insumos y producción a partir de las reservas, demanda esperada y margen aprobado.
- **RF-131. Reporte de evento:** comparar cupo, reservas, asistencia, entregas, no-shows y sobrantes.
- **RF-132. Histórico de eventos:** conservar resultados para planificar celebraciones futuras.

**Regla:** los eventos especiales deben gestionarse como servicios configurables. No se deben codificar fechas, cantidades ni beneficios fijos dentro del software. La DBU debe poder crear, modificar o cancelar un evento sin requerir cambios de programación.

### Módulo N. Notificaciones y comunicación

- **RF-133. Publicación de menú:** notificar cuando se publique el menú del día siguiente.
- **RF-134. Confirmación:** notificar cuando una reserva sea confirmada.
- **RF-135. Recordatorio:** recordar al usuario su ventana de recojo.
- **RF-136. Cambio de estado:** notificar cancelaciones, vencimientos, liberaciones o cambios de horario.
- **RF-137. Lista de espera:** notificar cuando exista una ración disponible para el siguiente usuario, con un tiempo limitado de aceptación configurable.
- **RF-138. Agotamiento:** informar cuando el servicio alcance su capacidad.
- **RF-139. Eventos:** enviar avisos de menús y servicios especiales.
- **RF-140. Preferencias:** permitir administrar canales y preferencias de notificación.

### Módulo O. Reportes y dashboard

- **RF-141. Dashboard diario:** mostrar estado de desayuno, almuerzo y cena.
- **RF-142. Demanda por categoría:** mostrar consumo por categoría institucional, de acuerdo con permisos.
- **RF-143. Habitualidad:** mostrar población recurrente, ocasional y nueva.
- **RF-144. Modalidad:** comparar consumo en comedor y para llevar.
- **RF-145. Reservas:** mostrar intenciones, confirmaciones, cancelaciones y no-shows.
- **RF-146. Reasignaciones:** mostrar raciones liberadas y entregadas a otras personas.
- **RF-147. Producción:** mostrar raciones planificadas, preparadas y entregadas.
- **RF-148. Sobrantes y desperdicio:** mostrar cantidad, porcentaje y costo estimado.
- **RF-149. Colas:** mostrar tiempo de espera y demanda por intervalo cuando se cuente con datos.
- **RF-150. Exportación:** permitir exportar reportes autorizados a formatos comunes.
- **RF-151. Reportes históricos:** consultar tendencias por día, semana, mes, ciclo académico y evento.

## 6. Reglas de negocio críticas

Las siguientes reglas deben validarse con Operaciones y DBU antes de la puesta en producción.

1. **Oferta limitada:** el sistema nunca debe prometer una ración que no esté disponible o que no haya sido asignada conforme a las reglas vigentes.
2. **Demanda real:** la población total UNI no equivale a la demanda del comedor.
3. **Población habitual:** se calcula a partir de consumos efectivos y sirve para pronosticar; no implica reserva automática ni prioridad por defecto.
4. **Intención no es reserva:** manifestar interés no garantiza comida.
5. **Stock único:** la aplicación, el personal de atención y la modalidad para llevar descuentan del mismo inventario de raciones.
6. **Entrega efectiva:** una ración solo se considera entregada después de validar el recojo.
7. **No-show:** vencido el plazo, la reserva se libera según las reglas aprobadas.
8. **Reasignación:** una ración liberada puede ofrecerse a lista de espera o demanda presencial conforme al orden establecido.
9. **Sin demanda pendiente:** la ración vuelve a la disponibilidad ordinaria y se maneja según el procedimiento del comedor.
10. **Take Away:** debe tener capacidad y cupos configurables; no es una oferta ilimitada.
11. **Atención convencional:** cada entrega manual actualiza el stock central inmediatamente.
12. **Eventos especiales:** sus cupos, elegibilidad, fechas y horarios son configurables y requieren aprobación institucional.
13. **Excepciones:** cualquier ajuste manual de stock debe registrar responsable, fecha, hora y motivo.
14. **Sin doble entrega:** una ración no puede contabilizarse como entregada a más de una persona.

## 7. Flujos operativos principales

### 7.1 Flujo de menú ordinario

1. El responsable registra el menú de desayuno, almuerzo y cena.
2. Registra información nutricional validada.
3. Programa su publicación, generalmente el día anterior.
4. El sistema notifica a los usuarios habilitados.
5. Los usuarios consultan menú y disponibilidad.
6. Los usuarios registran intención o solicitan reserva según la configuración.
7. El sistema actualiza reservas y disponibilidad.
8. El personal atiende y valida las entregas.
9. Se cierra el servicio y se concilian raciones.

### 7.2 Flujo de reserva y recojo

1. El usuario inicia sesión.
2. Selecciona fecha, servicio y modalidad.
3. Consulta disponibilidad.
4. Registra intención o solicita reserva.
5. Si cumple las reglas y existe stock, el sistema confirma la reserva y asigna una ventana.
6. El usuario recibe su código de recojo.
7. Al llegar, presenta el código o utiliza el mecanismo alternativo autorizado.
8. El personal valida y registra la entrega.
9. El sistema descuenta la ración del stock y registra el consumo efectivo.

### 7.3 Flujo de no-show y reasignación

1. Existe una reserva confirmada.
2. Finaliza la ventana de recojo y la tolerancia configurada.
3. No existe validación de entrega.
4. El sistema marca la reserva como vencida/no-show.
5. Libera la ración.
6. Consulta la lista de espera o demanda presencial.
7. Ofrece o asigna la ración según la política aprobada.
8. Registra la nueva asignación y la entrega final.
9. Si no existe demanda, la ración permanece en la disponibilidad ordinaria o se gestiona conforme al procedimiento de cierre.
10. El reporte distingue la reserva inicial de la entrega final.

### 7.4 Flujo de atención convencional

1. El beneficiario se presenta sin utilizar la aplicación.
2. El personal lo identifica mediante credencial, código o búsqueda autorizada.
3. El sistema consulta la disponibilidad central.
4. Si existe ración y cumple las condiciones, registra la atención.
5. Descuenta inmediatamente una ración.
6. Emite comprobante o confirmación interna.
7. La atención aparece en el mismo reporte que las reservas digitales.

### 7.5 Flujo para llevar

1. El usuario selecciona la modalidad para llevar.
2. El sistema consulta el cupo y stock común.
3. Si existe disponibilidad, confirma la reserva.
4. Cocina considera la preparación y los empaques requeridos.
5. El usuario recoge en el punto y horario asignados.
6. El personal valida el código y registra la entrega.
7. Se descuenta una ración y los materiales de empaque utilizados.

### 7.6 Flujo de evento especial

1. La administración crea el evento.
2. Define fecha, servicio, menú, cupos, elegibilidad y modalidades.
3. Publica el evento.
4. Los usuarios habilitados registran intención o reserva.
5. El sistema controla cupos y turnos.
6. Cocina consulta la producción prevista.
7. Se realizan las entregas.
8. Se genera un reporte específico del evento.

## 8. Requerimientos no funcionales

- **RNF-001. Rendimiento:** las operaciones comunes deben responder en un tiempo objetivo de hasta 3 segundos bajo carga normal, sujeto a pruebas de rendimiento.
- **RNF-002. Disponibilidad:** establecer un objetivo inicial de disponibilidad mensual de 99.5%, sujeto a infraestructura y presupuesto.
- **RNF-003. Seguridad:** cifrar comunicaciones y proteger credenciales y datos sensibles.
- **RNF-004. Privacidad:** recolectar únicamente datos necesarios y aplicar consentimiento para ubicación.
- **RNF-005. Control de acceso:** aplicar permisos por rol y principio de mínimo privilegio.
- **RNF-006. Auditoría:** registrar operaciones de reservas, entregas, stock, cambios y excepciones.
- **RNF-007. Integridad transaccional:** impedir sobreasignación de raciones bajo solicitudes simultáneas.
- **RNF-008. Escalabilidad:** soportar incrementos de usuarios y transacciones.
- **RNF-009. Compatibilidad:** ofrecer aplicación móvil y portal web adaptable a computadoras y tablets.
- **RNF-010. Accesibilidad:** utilizar interfaces claras y accesibles.
- **RNF-011. Continuidad operativa:** disponer de procedimientos de contingencia ante fallas de internet o plataforma.
- **RNF-012. Respaldo:** realizar copias de seguridad y probar su recuperación.
- **RNF-013. Mantenibilidad:** documentar APIs, reglas de negocio y configuración.
- **RNF-014. Protección de datos:** definir plazos de conservación, acceso y eliminación conforme a la normativa aplicable.
- **RNF-015. Consistencia:** las operaciones digitales y manuales deben reflejarse en una fuente central de stock.

## 9. Datos principales que debe almacenar el sistema

Como mínimo, se deben considerar las siguientes entidades:

| Entidad | Datos principales |
|---|---|
| Usuario | Identificador, código institucional, categoría, estado y permisos. |
| Servicio | Fecha, tipo (desayuno/almuerzo/cena), horario y estado. |
| Menú | Servicio, platos, componentes y versión. |
| Ficha nutricional | Energía, lípidos, proteínas, carbohidratos, porción y fuente. |
| Modalidad | Consumo en comedor o para llevar. |
| Cupo | Servicio, modalidad, cantidad y regla de asignación. |
| Intención | Usuario, servicio, modalidad, fecha y estado. |
| Reserva | Código, usuario, servicio, modalidad, turno, estado y vencimiento. |
| Entrega | Reserva o atención manual, usuario, fecha, hora y responsable. |
| Movimiento de ración | Entrada, retención, liberación, entrega, ajuste y motivo. |
| Lista de espera | Usuario, servicio, modalidad, orden y estado. |
| Atención convencional | Usuario, categoría, servicio, modalidad, fecha, hora y operador. |
| Evento especial | Nombre, fecha, servicio, menú, cupos y reglas. |
| Insumo | Nombre, unidad, stock, lote, vencimiento y proveedor. |
| Receta | Plato, ingredientes y cantidades por porción. |
| Producción | Cantidad planificada, preparada, entregada y sobrante. |
| Desperdicio | Tipo, cantidad, causa y costo estimado. |
| Auditoría | Actor, acción, fecha, hora, valor anterior y nuevo valor. |

## 10. Indicadores clave de rendimiento (KPI)

Los indicadores deben permitir medir el resultado operativo y no limitarse al número de descargas de la aplicación.

| KPI | Definición |
|---|---|
| Demanda efectiva | Número de raciones realmente entregadas por servicio. |
| Población habitual | Usuarios que cumplen el umbral de recurrencia configurado. |
| Participación habitual | Usuarios habituales que consumieron en el periodo / población habitual identificada. |
| Usuarios ocasionales | Usuarios con consumo no recurrente en el periodo. |
| Tasa de ocupación de raciones | Raciones entregadas / raciones disponibles para el servicio. |
| Tasa de no-show | Reservas vencidas sin recojo / reservas confirmadas. |
| Tasa de reasignación | Raciones liberadas que fueron reasignadas / raciones liberadas. |
| Tiempo promedio de espera | Tiempo promedio entre llegada o validación y entrega, según el método de medición. |
| Atención digital | Entregas registradas mediante reserva digital. |
| Atención convencional | Entregas registradas por personal sin reserva en app. |
| Adopción digital | Beneficiarios activos en la aplicación / beneficiarios que utilizaron el comedor en el periodo. |
| Participación Take Away | Raciones para llevar / total de raciones entregadas. |
| Error de predicción | Diferencia entre demanda prevista y demanda efectiva. |
| Sobrante porcentual | Raciones sobrantes / raciones preparadas. |
| Costo de desperdicio | Costo estimado de alimentos descartados o desperdiciados. |
| Satisfacción | Resultado de encuestas de usuarios. |

Las fórmulas y denominadores deben quedar documentados para que los reportes sean comparables entre periodos.

## 11. Criterios de aceptación y pruebas mínimas

El sistema no debe pasar a producción sin superar pruebas como las siguientes:

1. **Stock limitado:** configurar un servicio con 100 raciones. Al confirmar 100 reservas, la número 101 no debe ser confirmada.
2. **Concurrencia:** enviar solicitudes simultáneas cuando queda una sola ración. Solo una debe obtener confirmación.
3. **Intención no confirmada:** registrar una intención sin stock. El sistema debe mostrar que no garantiza una ración.
4. **No-show:** dejar vencer una reserva sin recojo. Debe marcarse como vencida y liberar una sola ración.
5. **Reasignación:** liberar una ración y asignarla al siguiente usuario elegible. Debe conservarse la trazabilidad de ambas reservas y una sola entrega final.
6. **Sin demanda:** liberar una ración sin usuarios en espera. Debe quedar disponible conforme a la política del servicio y no aparecer como entregada.
7. **Take Away:** entregar raciones para llevar y verificar que descuentan el mismo stock de alimentos que el consumo presencial.
8. **Empaques:** verificar que cada entrega para llevar descuenta los materiales de empaque correspondientes.
9. **Atención convencional:** registrar una entrega manual y comprobar que disminuye inmediatamente la disponibilidad visible en la app.
10. **Convivencia de canales:** intentar reservar digitalmente una ración que acaba de entregarse convencionalmente. El sistema no debe permitir doble asignación.
11. **Población habitual:** comprobar que el sistema clasifica recurrencia usando entregas efectivas y parámetros configurados, sin usar el total de matrícula como demanda.
12. **Tres servicios:** verificar que desayuno, almuerzo y cena tienen stocks, turnos y reportes independientes.
13. **Menú nutricional:** mostrar kcal, lípidos, proteínas y carbohidratos vinculados a la ficha correcta.
14. **Evento especial:** crear un menú patriótico o navideño con cupo y fechas configurables sin modificar el código.
15. **Geolocalización denegada:** comprobar que el usuario puede utilizar un método alternativo de validación.
16. **Auditoría:** verificar que un ajuste de stock registre responsable, fecha, hora y motivo.
17. **Conciliación:** al cierre, comprobar que el stock inicial más ajustes y liberaciones, menos entregas y otras salidas justificadas, coincide con el saldo final.

## 12. Transición gradual: convivencia entre aplicación y atención convencional

La implementación debe reconocer que al inicio muchos beneficiarios todavía no utilizarán el software. No se debe imponer un modelo exclusivamente digital desde el primer día.

### Etapa 1. Preparación operativa

- Depurar y validar los registros de usuarios que la UNI autorice utilizar.
- Definir categorías, elegibilidad y reglas de atención.
- Levantar el proceso actual de entrega y conteo de raciones.
- Configurar terminales, tablets o computadoras para el personal.
- Capacitar a los operadores y responsables.
- Realizar pruebas de stock, reservas y atención manual.

### Etapa 2. Operación híbrida

- Publicar el menú en la aplicación y mantener los canales convencionales de comunicación definidos por la UNI.
- Permitir que el usuario se registre y utilice la aplicación voluntariamente.
- Mantener atención convencional para quienes no tengan cuenta o no utilicen la app.
- Registrar todas las entregas digitales y manuales en el sistema central.
- Supervisar diariamente la conciliación de raciones.
- Recoger incidencias y comentarios del personal y beneficiarios.

### Etapa 3. Adopción progresiva

- Difundir tutoriales y material de orientación.
- Facilitar registro asistido en el comedor.
- Medir la proporción de atenciones digitales y convencionales.
- Identificar barreras de uso y mejorar la experiencia.
- Ajustar los turnos y cupos usando información real.

### Etapa 4. Optimización

- Incorporar predicción de demanda cuando exista un histórico suficientemente confiable.
- Ajustar cupos de Take Away según capacidad y consumo real.
- Evaluar tiempos de espera, no-shows y desperdicio.
- Revisar periódicamente las reglas con Operaciones y DBU.

**Condición de salida de la transición:** no se debe retirar el canal convencional hasta que la UNI/DBU apruebe expresamente su sustitución y se demuestre que existe una alternativa accesible y operativamente segura.

## 13. Riesgos y controles

| Riesgo | Consecuencia | Control propuesto |
|---|---|---|
| Datos de stock desactualizados | Sobreasignación o rechazo incorrecto | Stock central, transacciones atómicas y conciliación. |
| Baja adopción inicial | Registros incompletos | Atención híbrida y registro asistido. |
| Registro manual tardío | Diferencia entre stock físico y digital | Registro inmediato y contingencia controlada. |
| No-show elevado | Raciones bloqueadas | Vencimiento automático y reasignación. |
| Crecimiento de Take Away | Demanda mayor a la capacidad | Cupos configurables y evaluación gradual. |
| Clasificación incorrecta de habituales | Pronóstico sesgado | Umbrales configurables y validación de datos. |
| GPS impreciso | Activaciones o bloqueos erróneos | QR y validación manual alternativa. |
| Información nutricional incorrecta | Información engañosa | Fichas verificadas y control de versiones. |
| Caída de internet | Interrupción de atención | Procedimiento offline y conciliación posterior. |
| Cambios de política institucional | Reglas desactualizadas | Parámetros administrables y aprobación formal. |
| Eventos especiales no previstos | Falta o exceso de producción | Módulo de eventos configurable. |

## 14. Fases recomendadas de desarrollo

### Fase 0. Levantamiento y validación operativa

- Visita y observación del proceso actual.
- Conteo de capacidad por servicio.
- Levantamiento de horarios y puntos de atención.
- Identificación de categorías beneficiarias.
- Análisis de históricos disponibles.
- Validación de reglas de reserva, no-show y atención convencional.

### Fase 1. MVP – Control y atención

- Usuarios y validación institucional.
- Menú diario y publicación anticipada.
- Disponibilidad de raciones.
- Intención y reserva.
- Turnos y código de recojo.
- Consumo presencial y para llevar.
- Registro convencional.
- Stock único y conciliación.
- Dashboard operativo básico.

### Fase 2. Gestión integral

- Población habitual y ocasional.
- Lista de espera y reasignación de no-shows.
- Información nutricional completa.
- Inventario, recetas y producción.
- Control de empaques, sobrantes y desperdicio.
- Eventos y menús especiales.
- Reportes históricos y KPI.

### Fase 3. Analítica e inteligencia

- Predicción de demanda por servicio y modalidad.
- Recomendación de producción.
- Análisis de recurrencia.
- Alertas de riesgo de agotamiento y excedentes.
- Evaluación de escenarios.
- Optimización basada en resultados históricos.

## 15. Decisiones pendientes de validación por UNI/DBU

Estas preguntas deben resolverse durante el levantamiento operativo. El equipo de desarrollo no debe asumir respuestas.

1. ¿Qué categorías institucionales tienen derecho al servicio y bajo qué condiciones?
2. ¿Docentes, estudiantes y personal administrativo tienen las mismas reglas o beneficios diferenciados?
3. ¿Cuántas raciones se ofrecen actualmente en desayuno, almuerzo y cena? ¿La capacidad varía por día?
4. ¿Cuáles son los horarios de atención y las ventanas reales de recojo?
5. ¿El menú se publica siempre un día antes? ¿Quién lo registra y aprueba?
6. ¿La reserva debe confirmarse al solicitarla, al acercarse al campus o al validar presencia en el comedor?
7. ¿Qué porcentaje o cantidad de raciones se permitirá para Take Away inicialmente?
8. ¿Se permitirá reservar más de un servicio por día?
9. ¿Cuál será el plazo de tolerancia para recoger una reserva?
10. ¿La ración vencida se ofrecerá primero a una lista de espera o a la demanda presencial?
11. ¿Qué orden se utilizará para asignar raciones liberadas?
12. ¿Se aplicarán restricciones por inasistencias reiteradas? ¿Cuáles y con qué procedimiento?
13. ¿Qué identificación institucional puede consultar el personal para registrar atenciones convencionales?
14. ¿Qué procedimiento se utilizará cuando no haya internet?
15. ¿Qué históricos de atenciones, producción, inventario y desperdicio existen y desde qué fecha?
16. ¿Qué criterio institucional definirá a un usuario habitual?
17. ¿Quién valida la información nutricional y las porciones?
18. ¿Qué celebraciones y eventos especiales deben contemplarse en el calendario anual?
19. ¿Los eventos especiales tendrán cupos, elegibilidad o modalidades diferentes?
20. ¿Qué infraestructura tecnológica y conectividad existe en los comedores?

## 16. Recomendación final para el equipo de Operaciones

Antes de iniciar la programación, el equipo debe documentar el proceso real de un día normal y de un día especial. Es importante medir, al menos:

- Raciones preparadas por servicio.
- Raciones entregadas efectivamente.
- Personas que consumen de forma recurrente.
- Personas ocasionales.
- Personas que llegan y no encuentran ración.
- Reservas no recogidas, cuando exista algún mecanismo actual para identificarlas.
- Cantidad de consumo presencial y para llevar.
- Sobrantes y desperdicios.
- Tiempo de atención y longitud de cola por intervalos.

El dato más importante no es la cantidad total de estudiantes de la UNI, sino la demanda efectiva por servicio y cómo cambia según el día, el menú, la modalidad y los eventos.

**Principio rector del proyecto:** una sola fuente de verdad para las raciones, atención digital y convencional integrada, disponibilidad transparente para el beneficiario y planificación basada en consumo real.

---

## ANEXO A. Referencia del menú publicado

Se recibió una imagen de referencia del menú del comedor UNI con fecha **07/10/2026**. La pieza presenta los tres servicios y su aporte nutricional:

| Servicio | Componentes del menú mostrados | Energía | Lípidos | Proteínas | Carbohidratos |
|---|---|---:|---:|---:|---:|
| Desayuno | Quinua con manzana; pan de yema con tortilla española; fruta | 583.86 kcal | 16.81 g | 12.8 g | 79.48 g |
| Almuerzo | Sopa de munición; locro de zapallo con pavita al horno; arroz; infusión de cebada; fruta | 1134.42 kcal | 32.88 g | 27.09 g | 179.27 g |
| Cena | Arroz con pollo; infusión de linaza; fruta | 991.16 kcal | 16.84 g | 38.99 g | 155.47 g |

Estos valores se transcriben de la imagen proporcionada únicamente como ejemplo del formato de información que debe soportar el sistema. No constituyen una validación nutricional independiente.

## ANEXO B. Glosario

- **DBU:** Dirección de Bienestar Universitario.
- **Ración:** unidad de alimento destinada a una persona para un servicio.
- **Take Away:** modalidad de recojo para consumir fuera del comedor.
- **No-show:** reserva confirmada que no fue recogida dentro del plazo.
- **Geocerca:** perímetro geográfico virtual utilizado para detectar proximidad.
- **KPI:** indicador clave de rendimiento.
- **MVP:** producto mínimo viable; primera versión funcional con alcance controlado.
- **Stock único:** registro central de disponibilidad que se actualiza con todas las entregas, sean digitales o convencionales.

---

**Fin del documento.**  
**Documento de trabajo sujeto a validación de Operaciones y aprobación de la UNI/DBU.**
