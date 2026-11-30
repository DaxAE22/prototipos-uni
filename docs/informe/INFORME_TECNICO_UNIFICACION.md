# Unificación de los servicios del estudiante en un solo portal

**Informe técnico: Comedor UNI, La Burra UNI, INTRALU y Mesa de Partes Virtual**

Para: Universidad Nacional de Ingeniería · Elaborado por: AgentraX · Fecha: 23 de noviembre de 2026

## 1. Resumen para la decisión

**Qué se pidió.** Integrar en uno solo los cuatro servicios del estudiante: los dos prototipos presentados (Comedor UNI y La Burra UNI) y dos sistemas que la universidad ya usa, el portal del alumno INTRALU y la Mesa de Partes Virtual. Si la integración completa no fuera posible, presentar una alternativa.

**Respuesta.** Sí es posible unificar. La unificación se propone en tres niveles. Cada nivel es útil por sí mismo, de modo que la universidad puede empezar sin esperar el siguiente.

| Nivel | Qué ve el estudiante | Qué se necesita de la universidad | Situación |
|---|---|---|---|
| 1. Acceso único | Un portal con los cuatro servicios | Nada | Ya se muestra en el prototipo |
| 2. Un solo ingreso | Su cuenta institucional de Google abre el portal, el Comedor y La Burra; INTRALU ya admite esa misma cuenta | Registrar la nueva aplicación en la cuenta institucional de Google | Viable a corto plazo |
| 3. Datos compartidos | Solo reserva quien es alumno activo; el estado de sus trámites aparece como aviso en el portal | Un servicio de consulta, de solo lectura, del padrón de alumnos (DIRCE) y otro del estado de los trámites (OTI, la oficina de tecnologías de la información de la universidad) | Viable; el plazo depende de la universidad |

**Recomendación.** Empezar por los niveles 1 y 2 junto con la puesta en operación del Comedor y La Burra, y abrir el nivel 3 cuando las oficinas dueñas de los datos entreguen los servicios de consulta. No se recomienda rehacer INTRALU ni la Mesa de Partes dentro del sistema nuevo. Si la universidad no puede abrir servicios de consulta, el padrón se carga por archivo de forma periódica y la Mesa de Partes se abre por enlace.

**Plazo y costo de operación.** La puesta en marcha completa toma de 14 a 18 semanas, con fases que avanzan en paralelo, siempre que la universidad entregue a tiempo las reglas operativas, los accesos y los servicios de consulta (sección 6). La infraestructura en la nube cuesta entre USD 39 y USD 213 al mes, según la holgura que se contrate (sección 7).

**Qué se necesita para empezar.** Un responsable técnico por oficina (OTI, DIRCE, Bienestar Universitario y el Área de Transporte), el registro de la aplicación en la cuenta institucional de Google, usuarios y un ambiente de pruebas, y la confirmación del Oficial de Datos Personales sobre el lugar de alojamiento (sección 9).

## 2. Qué se unifica: los cuatro servicios hoy

| Servicio | Quién lo opera | Cómo se entra hoy | Estado |
|---|---|---|---|
| Portal del alumno INTRALU (alumnos.uni.edu.pe): matrícula y récord de notas | Dirección de Registro Central y Estadística (DIRCE) | Código UNI y contraseña, o cuenta institucional de Google | En uso |
| Mesa de Partes Virtual (sgduni.uni.edu.pe): trámites y expedientes | La OTI de la universidad desarrolla y mantiene el sistema; la Unidad de Trámite Documentario de Secretaría General opera el proceso | Usuario con DNI, carné de extranjería o RUC, validado por correo | En uso |
| Comedor UNI: reserva y entrega de raciones | Dirección de Bienestar Universitario (por confirmar) | En el prototipo, sin ingreso; en operación, con la cuenta institucional | Prototipo navegable |
| La Burra UNI: buses en vivo, avisos y fallas | Área de Transporte de la Unidad de Servicios Generales | En el prototipo, sin ingreso; en operación, con la cuenta institucional | Prototipo navegable |

Los dos sistemas existentes tienen valor administrativo propio. La Mesa de Partes Virtual está regulada por la Directiva N.° 001-2023-SG/UNI y ofrece firma digital, código de verificación y expediente digital. INTRALU es la vía oficial de consulta académica del alumno. Por eso la propuesta los conecta y no los sustituye.

## 3. Alternativas de unificación

### 3.1 Nivel 1: acceso único

Un solo portal reúne los cuatro servicios. El Comedor y La Burra se abren dentro del portal; INTRALU y la Mesa de Partes se abren desde él como accesos directos. No exige nada a la universidad y ya se muestra en el prototipo.

![Figura 1. Nivel 1: un portal con los cuatro servicios. Línea continua: módulo nuevo; línea punteada: enlace a un sistema existente.](diagramas/nivel1.svg)

### 3.2 Nivel 2: un solo ingreso

El estudiante entra al portal, al Comedor y a La Burra con su cuenta institucional de Google, la misma con la que hoy ya puede entrar a INTRALU. Se usa el protocolo OpenID Connect, el estándar con el que Google confirma a otra aplicación la identidad de quien inició sesión, sin que esa aplicación vea la contraseña. La oficina que administra la cuenta institucional de Google registra la aplicación nueva; es un trámite de configuración y no requiere cambiar INTRALU.

El sistema nuevo aceptará solo cuentas del dominio de la universidad y comprobará en su propio servidor cada credencial que reciba de Google, como lo recomienda Google. La Mesa de Partes conserva su propio usuario, porque atiende también a personas externas con DNI o RUC.

![Figura 2. Nivel 2: la cuenta institucional abre el portal y los módulos nuevos.](diagramas/nivel2.svg)

### 3.3 Nivel 3: datos compartidos

El Comedor y La Burra consultan el padrón académico para saber si la persona es alumno activo, su código y su facultad. Así, solo reserva quien está matriculado, y el carnet y el código salen del padrón en lugar de digitarse. El portal consulta además el estado de los trámites del usuario en la Mesa de Partes y lo muestra como aviso.

Para esto, DIRCE y la OTI deben poner a disposición un servicio de consulta, es decir, una conexión técnica por la que un sistema pregunta un dato a otro y recibe solo la respuesta, o una vista de solo lectura de su base de datos. El sistema nuevo solo lee y nunca escribe en los sistemas de la universidad.

![Figura 3. Nivel 3: el padrón y el estado de los trámites se leen, no se copian ni se modifican.](diagramas/nivel3.svg)

### 3.4 Alternativas que no se recomiendan como punto de partida

| Alternativa | Por qué no se recomienda |
|---|---|
| Rehacer INTRALU o la Mesa de Partes dentro del sistema nuevo | Duplicaría sistemas con valor legal (firma digital, expediente, récord académico). El plazo y el riesgo serían altos y la universidad tendría que mantener dos sistemas para lo mismo. |
| Leer las pantallas de INTRALU o de la Mesa de Partes de forma automática, sin un servicio autorizado | Sería frágil: cualquier cambio de pantalla lo detiene. Exigiría manejar contraseñas de los alumnos sin base legal (Ley N.° 29733) y podría exceder el acceso autorizado que sanciona la Ley N.° 30096. |

### 3.5 Alternativa si la universidad no puede abrir servicios de consulta

DIRCE exporta el padrón de alumnos activos en un archivo cifrado, con frecuencia diaria o semanal, y el sistema nuevo lo carga. El Comedor y La Burra cumplen así el nivel 3 con un día o una semana de desfase. La Mesa de Partes se mantiene como enlace desde el portal. Esta alternativa permite iniciar el piloto aunque los servicios de consulta tarden.

![Figura 4. Alternativa sin servicios de consulta: carga periódica del padrón por archivo.](diagramas/alternativa.svg)

## 4. Arquitectura propuesta

La arquitectura detallada del Comedor y La Burra se entregó por separado («Propuesta de arquitectura técnica»). En síntesis:

- **Una sola aplicación web instalable** para todos los perfiles: estudiante, puerta del comedor, conductor, Bienestar Universitario y Transporte. Se abre desde el navegador o se instala en el celular sin pasar por tiendas de aplicaciones.
- **Una base de datos central** que lleva el conteo único de raciones. Impide que dos personas obtengan la última ración a la vez y que una persona reciba dos raciones en el mismo servicio.
- **Puerta del comedor tolerante a cortes de red**: la terminal guarda las reservas vigentes y sigue atendiendo sin internet; al volver la conexión, concilia lo entregado.
- **Seguimiento de buses por etapas**: primero con el celular del conductor en cabina; después, si la universidad lo decide, con equipos GPS fijos en cada bus.
- **Avisos** por notificación en el celular y por correo, y **bitácora de accesos** con copias de seguridad diarias.
- **Alojamiento flexible**: la misma solución funciona en la nube o en servidores de la universidad.

El prototipo ya separa las pantallas de las reglas del negocio. En la versión en operación se conservan las pantallas y las reglas, y se reemplazan los datos de muestra por la base de datos central y las conexiones reales.

![Figura 5. Arquitectura de conjunto.](diagramas/arquitectura.svg)

## 5. Dimensionamiento

| Dato | Cifra | Fuente |
|---|---|---|
| Alumnos de pregrado matriculados | 13 061 en 2026-1 (11 751 en 2025-1) | Estadística DIRCE |
| Raciones diarias del comedor | 850 desayunos, 2 350 almuerzos y 750 cenas; más de 3 950 raciones de lunes a viernes | Notas oficiales de la UNI, abril de 2025 |
| Flota de buses | 8 buses urbanos y 1 minibús de 32 plazas; los buses llevan 50 pasajeros sentados y 30 de pie | Nota oficial de la UNI, diciembre de 2023 |
| Rutas | 4 (Carabayllo, Puente Piedra, San Juan de Lurigancho y Villa El Salvador), todas hacia la Puerta 5 | Prensa, junio de 2024 |

**Picos de uso (cálculo propio).** Si las 2 350 reservas de almuerzo se hicieran en solo 10 minutos, el sistema recibiría unas 4 reservas por segundo. Los 9 vehículos, enviando su posición cada 5 a 10 segundos, generan menos de 2 mensajes por segundo.

**Consecuencia.** La carga es baja para cualquier servidor actual. Basta una infraestructura pequeña, con un segundo servidor de respaldo para no interrumpir el servicio en las horas punta. No se justifica comprar servidores dedicados ni contratar planes grandes.

## 6. Plan por fases

| Fase | Contenido | Semanas | Inicio previsto | Depende de |
|---|---|---|---|---|
| 0. Levantamiento y accesos | Reglas del comedor, rutas y paraderos, cuentas de prueba, responsables técnicos | 2 | Semana 1 | Que cada oficina designe a su responsable |
| 1. Comedor en operación, con piloto | Reserva, puerta con carnet o código, cupos, avisos; piloto en un servicio | 6 a 8 | Semana 3 | Reglas aprobadas por Bienestar Universitario; equipos y red en la puerta |
| 2. La Burra en operación, con piloto | Buses en vivo, avisos, fallas y reemplazos; piloto en una ruta | 6 a 8 | Semana 5 (en paralelo) | Trazados y paraderos oficiales del Área de Transporte; decisión entre celular o GPS |
| 3. Portal e ingreso único (niveles 1 y 2) | Portal definitivo e ingreso con la cuenta institucional | 3 a 4 | Semana 3 (junto con la Fase 1) | Registro de la aplicación en la cuenta institucional de Google |
| 4. Datos compartidos (nivel 3) | Consulta del padrón y del estado de los trámites | 4 a 6 | Al cierre de la Fase 2 (semana 11 a 13) | Que DIRCE y la OTI entreguen los servicios de consulta o el archivo del padrón |

![Figura 6. Cronograma por semanas. La Fase 2 empieza dos semanas después de la Fase 1 porque usa la base común que esta construye. La Fase 4 empieza al cierre de la Fase 2: semana 11 en el caso más rápido (termina en la 14) y 13 en el más lento (termina en la 18).](diagramas/cronograma.svg)

**Total: de 14 a 18 semanas.** El plazo total supone que la universidad entregue a tiempo las reglas, los accesos y, al cierre de la Fase 2 (semana 11 en el caso más rápido y 13 en el más lento), los servicios de consulta de la Fase 4. Si los entrega después, la Fase 4 empieza más tarde y el total se corre en la misma medida; las Fases 1 a 3 no se afectan y el Comedor y La Burra pueden operar con la carga del padrón por archivo (sección 3.5).

## 7. Infraestructura y costos de operación mensuales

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

**Lugar de alojamiento.** La norma de gobierno digital indica que las entidades usen de forma preferente infraestructura en la nube (DS N.° 029-2021-PCM, art. 92.2). Hay proveedores con centros de datos en São Paulo y en Santiago. Alojar datos personales fuera del Perú es un flujo transfronterizo, que exige un nivel adecuado de protección (DS N.° 016-2024-JUS, art. 18); la decisión corresponde al Oficial de Datos Personales de la universidad.

## 8. Seguridad, datos personales y accesibilidad

| Lo que exige la norma | Qué aporta el sistema |
|---|---|
| Ley N.° 29733 y su reglamento (DS N.° 016-2024-JUS): la entidad pública cuenta con un Oficial de Datos Personales (art. 37.1.1) e inscribe sus bancos de datos (art. 42) | El Comedor y La Burra crean bancos de datos nuevos (reservas y ubicación de los buses). Se entregará la información para su inscripción y se trabajará con el Oficial de Datos Personales. Se guarda solo lo necesario: código, categoría y movimientos de reserva y entrega. La ubicación del estudiante, si la usa para ubicarse en el mapa, no sale de su celular. |
| Los datos biométricos son datos sensibles (art. 2.6) | La entrada al comedor se valida con el carnet o con el código de la reserva, sin huella ni rostro. |
| La universidad notifica a la Autoridad Nacional de Protección de Datos Personales, en un máximo de 48 horas, un incidente que afecte grandes volúmenes o datos sensibles (art. 34.1; DS N.° 029-2021-PCM, art. 108) | Bitácora de accesos que no se puede alterar, alertas automáticas y una propuesta de procedimiento de respuesta, para que la universidad pueda notificar a tiempo. |
| La universidad mantiene un sistema de gestión de seguridad de la información (DS N.° 029-2021-PCM, arts. 105 y 109) conforme a la NTP-ISO/IEC 27001 vigente (R.S. N.° 003-2023-PCM/SGTD, num. 1.1) | Controles técnicos alineados con ese sistema institucional: conexiones cifradas por internet (HTTPS); datos y copias de seguridad cifrados; permisos por perfil revisados en el servidor; copias diarias con pruebas de restauración. El sistema validará el dominio de cada cuenta y cada credencial recibida de Google. |
| Accesibilidad digital: las pautas internacionales de accesibilidad web WCAG 2.2 como estándar mínimo (R.S. N.° 001-2025-PCM/SGTD) | Las pautas WCAG 2.2, en su nivel intermedio AA, figuran en los requisitos y en las pruebas de aceptación: contraste suficiente, botones de tamaño amplio, navegación con teclado y textos que no dependen solo del color. |

## 9. Lo que se necesita de la universidad

| Oficina | Qué se necesita |
|---|---|
| Autoridad que patrocina el proyecto | Designar a un responsable por oficina y a quien firma la autorización de cada integración. Indicar el área usuaria que formula el requerimiento. |
| OTI | Registrar la aplicación nueva en la cuenta institucional de Google y confirmar el dominio de correo de los alumnos y si se puede distinguir pregrado, posgrado y docentes. Indicar si la Mesa de Partes puede ofrecer la consulta del estado de los trámites de un usuario y si, más adelante, podría recibir trámites desde otro sistema. Indicar si se prefiere nube o servidores propios y autorizar el envío de correos desde un subdominio institucional. |
| DIRCE | Un servicio o vista de solo lectura con código, facultad, estado de matrícula y ciclo vigente, con su frecuencia de actualización y la descripción de los datos. Si no es posible, el archivo periódico del padrón. |
| Bienestar Universitario | Capacidad real por servicio y por turno, horarios de reserva y tolerancias. Confirmar si la aplicación de turnos del comedor anunciada en abril de 2025 está en uso, quién la mantiene y cuántos la usan: si existe, se integra con ella o se le da continuidad. Indicar si el comedor mantendrá el registro biométrico previsto o si basta el carnet con el código de la reserva. |
| Área de Transporte | Rutas, paraderos con su ubicación, horarios y flota vigentes; usuarios por ruta. Indicar si acepta el celular del conductor para el piloto y si algún bus ya tiene rastreador instalado. |
| Oficial de Datos Personales | Confirmar qué bancos de datos del comedor y del transporte ya están inscritos y si se acepta alojar los datos fuera del Perú. |
| Todas | Usuarios de prueba (alumno, operador de puerta, conductor y administrador) y un ambiente de pruebas separado del de producción. |

## 10. Riesgos y cómo se manejan

| Riesgo | Cómo se maneja |
|---|---|
| Los servicios de consulta de DIRCE o de la OTI tardan en estar disponibles | Los niveles 1 y 2 funcionan sin ellos. El nivel 3 arranca con la carga del padrón por archivo (sección 3.5). |
| Ya existe una aplicación de turnos del comedor | Se confirma en la Fase 0. Si existe, se integra con ella o se le da continuidad, en lugar de crear una paralela. |
| La configuración de la cuenta institucional de Google no admite la aplicación nueva | Se usa un ingreso transitorio con correo institucional y código del alumno, preparado para pasar al ingreso único sin cambiar el resto del sistema. |
| El celular del conductor se apaga o pierde señal | El mapa marca el bus «sin señal» a los 120 segundos, sin mostrar una posición falsa. Si se repite, se recomienda pasar a equipos GPS fijos, previa compra e instalación por la universidad. |
| Corte de internet en la puerta del comedor | La terminal sigue atendiendo con la lista de reservas guardada y concilia al reconectarse. |
| Baja adopción inicial de la reserva | Si Bienestar Universitario lo aprueba, durante la transición la puerta atiende también a quien llega sin reserva, descontando del mismo conteo de raciones. |
| El mapa gratuito deja de estar disponible | Se usa un proveedor de mapas con condiciones de servicio; si falla, el mapa muestra un fondo neutro con las rutas, los paraderos y los buses. |
| Exposición de datos personales | Se guarda lo mínimo, se cifra, se controla por perfil y se registra cada acceso (sección 8). |

## 11. Próximos pasos

1. Presentar este informe y definir el patrocinio y los responsables de cada oficina.
2. Reunión de la Fase 0 con OTI, DIRCE, Bienestar Universitario, el Área de Transporte y el Oficial de Datos Personales, con la lista de la sección 9.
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

- DS N.° 029-2021-PCM, Reglamento del D. Leg. N.° 1412 (arts. 92.2, 105, 108 y 109): https://faolex.fao.org/docs/pdf/per203423.pdf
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
