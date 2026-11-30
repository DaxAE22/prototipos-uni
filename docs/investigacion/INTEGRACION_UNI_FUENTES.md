# Integración de Comedor UNI y La Burra UNI con los sistemas de la UNI: fuentes

Fecha de consulta de todas las fuentes: 22-11-2026, salvo que se indique otra.
Complementa a `ARQUITECTURA_PROPUESTA.md` y no repite su contenido.

Etiquetas usadas en este documento:

- «verificado en fuente primaria»: se leyó en el documento oficial o se observó directamente en el sistema.
- «fuente secundaria»: prensa, blogs o resúmenes de terceros.
- «no confirmado»: no se encontró respaldo suficiente.

Se omiten nombres y teléfonos del personal de la UNI. Se mencionan solo cargos y oficinas.

---

## 1. INTRALU (alumnos.uni.edu.pe) y portales académicos

### Cómo funciona por dentro

- La pantalla de ingreso se titula «Login | INTRALU - UNI». Pide «Código Uni» y contraseña, y tiene un botón para entrar con Google. «Olvidé mi contraseña» pide código, «Email Uni» y fecha de nacimiento.
  - https://alumnos.uni.edu.pe/login y https://alumnos.uni.edu.pe/forgot-password
  - «verificado en fuente primaria» (observación directa)
- Tecnología observada:
  - Laravel (cookies `XSRF-TOKEN` e `intranet_alumno_session`), plantilla Vuexy, recursos Vite en `/build/assets`, servidor Apache y reCAPTCHA v3.
  - https://alumnos.uni.edu.pe/login
  - «verificado en fuente primaria» (cabeceras y HTML)
- El ingreso con Google usa OAuth2/OpenID Connect. `/redirect-google` devuelve un 302 a accounts.google.com con:
  - un client_id propio (`936710149119-…apps.googleusercontent.com`)
  - `scope=openid profile email`
  - `redirect_uri=http://alumnos.uni.edu.pe/login-google`, es decir, http y no https
  - ningún parámetro `hd=` que limite el ingreso al dominio de la UNI
  - Fuente: https://alumnos.uni.edu.pe/redirect-google · «verificado en fuente primaria» (observación directa)
  - Consecuencia: la UNI ya tiene un proyecto en Google Cloud y un flujo OIDC en marcha. Una app nueva puede usar el mismo patrón, con su propio client_id dentro del mismo Workspace.
- Google advierte que el parámetro `hd` solo ordena la pantalla y no controla el acceso. El servidor debe validar el claim `hd` del ID token y todos los ID token.
  - https://developers.google.com/identity/openid-connect/openid-connect
  - «verificado en fuente primaria»
  - Se aplica tanto a nuestra app como a la observación anterior sobre INTRALU.
- No se encontró ninguna API pública ni documentada de INTRALU. La única vía hacia sus datos es la base de datos o un servicio que exponga DIRCE u OTI. Estado: «no confirmado» (no existe documentación pública).

### Quién la opera

- Opera estos portales la DIRCE (Dirección de Registro Central y Estadística).
  - Su portal (https://www.orce.uni.edu.pe/) enlaza INTRALU, «Intranet estudiantes» (www.academico.uni.edu.pe, que no respondió), intranet de padres (tutoriaspadres.uni.edu.pe), «IntraDoc UNI» = YACHAY (https://docentes.uni.edu.pe/login, «correo UNI o DNI» y botón de Google) e Intranet SIGA.
  - Declara como función el «Desarrollo y mantenimiento del Sistema de Administración Académica UNI», tener certificación ISO 9001 y una mesa de ayuda por correo institucional.
  - «verificado en fuente primaria»
  - Consecuencia: el responsable técnico de los datos académicos (quién está matriculado y en qué facultad) es DIRCE. La Mesa de Partes pertenece a OTI y Secretaría General (ver sección 2).
- El portal DIRCE publica buscadores de alumnos, docentes y trabajadores por identidad.
  - https://www.orce.uni.edu.pe/
  - «verificado en fuente primaria»
  - Importa para la sección 4: ya existe exposición pública de datos personales.

### Fichas oficiales y otras pistas

- Ficha gob.pe «Acceder a intranet para alumnos pregrado»: control de matrícula y récord de notas; requisitos «Código UNI, correo y contraseña institucional»; también se puede entrar con la cuenta Google institucional. Última modificación: 12-09-2023. Aún enlaza al portal antiguo academico.uni.edu.pe.
  - https://www.gob.pe/46609-acceder-a-intranet-para-alumnos-pregrado-de-la-universidad-nacional-de-ingenieria
  - «verificado en fuente primaria»
- Fichas equivalentes para docentes (notas y asistencia; DNI o Google) y para padres:
  - https://www.gob.pe/46610-acceder-a-la-intranet-para-docentes-de-la-universidad-nacional-de-ingenieria
  - https://www.gob.pe/46611-acceder-a-intranet-para-padres-de-la-universidad-nacional-de-ingenieria
  - «verificado en fuente primaria»
- Dominio de correo de los alumnos:
  - Hay indicios de que los estudiantes usan `@uni.pe` y el personal `@uni.edu.pe`, según un directorio estudiantil de 2017: https://www.uni.edu.pe/images/noticias/201705/pdfs/DIRECTORIOAGRUPAUNI-TEUNI.pdf («fuente secundaria»).
  - El dominio exacto que hoy emite Google Workspace para alumnos y la edición contratada quedan «no confirmado».
- La matrícula se hace en un «Portal Web Sistema de Matrícula UNI» a cargo de ORCE (hoy DIRCE).
  - Reglamento de matrícula de una facultad, 2021: https://fc.uni.edu.pe/wp-content/uploads/2021/06/reglamentodematriculajunio.pdf
  - «fuente secundaria»

## 2. Mesa de Partes Virtual / SGDUNI y canales de interoperabilidad del Estado

### SGDUNI

- La Directiva N.° 001-2023-SG/UNI (aprobada por R.R. N.° 2771-2023-UNI, agosto de 2023) regula la Mesa de Partes Virtual.
  - Define el SGDUNI (Sistema de Gestión Documental UNI) y el STDUNI (Sistema de Trámite Documentario, R.R. 0411-2012).
  - Menciona la PIDE.
  - Usuarios con DNI, CE o RUC. Límite de 40 MB por envío. Atención 24/7 con corte a las 16:00. Notificación por correo con autorización expresa.
  - Numeral 8.2: «La OTI de la UNI es responsable de desarrollar y mantener…» el sistema. El proceso es de la Unidad de Trámite Documentario de Secretaría General.
  - Ordena desactivar la mesa anterior en facilita.gob.pe.
  - Base legal citada: D.Leg. 1412, DU 006-2020, Ley 29733 y RSGD 001-2017-PCM/SEGDI.
  - https://cdnuni.uni.edu.pe/dn/laravel/storage/app/archivos_dn/R.R.%20N%C2%B02771-2023-UNI-DN.pdf
  - «verificado en fuente primaria»
- Manual de la MPV (setiembre de 2023):
  - El usuario es «01»+DNI y se valida por correo.
  - Módulos: Registrar Expedientes (categoría, subcategoría, dependencia), Bandeja de Entrada y Salida, trazabilidad gráfica, Acumular y Consultar Trámite STDUNI. El expediente tiene 7 dígitos.
  - Las respuestas por bandeja llegarán «cuando esté implementado el SGD completamente».
  - https://fc.uni.edu.pe/wp-content/uploads/2023/10/MANUAL-MPV-UNI.pdf
  - «verificado en fuente primaria»
- Ficha de Software Público de la PCM: «SGDUNI – Sistema de Gestión de Expedientes y Documentos Digitales», v1.0, 05-07-2024.
  - Lo desarrolló la propia UNI; no es el SGD de la PCM.
  - Funciones: firma digital con Firma Perú, código de verificación digital, «ventanilla digital para usuarios externos», clasificador de más de 600 tipos de trámite e «Interoperar con sistemas de gestión documental».
  - Tecnología: Windows Server 2019, SQL Server 2019, Java y Tomcat 9.0.
  - Ficha: https://www.gob.pe/institucion/pcm/informes-publicaciones/5727362-sgduni-sistema-de-gestion-de-expedientes-y-documentos-digitales
  - PDF: https://cdn.www.gob.pe/uploads/document/file/6582954/5727362-sgduni-sistema-de-gestion-de-expedientes-y-documentos-digitales%282%29.pdf?v=1720214508
  - «verificado en fuente primaria»
  - Consecuencia: es un sistema Java con SQL Server del que no hay API pública documentada. La forma realista de integrarse es crear trámites o expedientes desde nuestra app (por ejemplo, reclamos o solicitudes de beca de comedor) mediante un servicio que OTI tendría que exponer. Otra opción, más simple, es enlazar a la MPV.
- La página pública de seguimiento existe (https://sgduni.uni.edu.pe/consulta/). Un comunicado de Secretaría General de 2024 da el ingreso por `sgduni.uni.edu.pe/sso-Web/login.xhtml` (tecnología JSF) y un correo de mesa de partes.
  - https://portal.uni.edu.pe/images/noticias/202404/pdfs/COMUNICADO_DE_LA_SECRETARA_GENERAL_-_HORARIOS_DE_ATENCION.pdf
  - «fuente secundaria» (leído en el resumen del buscador)
- El SGD de la PCM es otro producto. Se pide a la SGTD por oficio y está pensado para el Poder Ejecutivo y las empresas públicas.
  - https://www.gob.pe/62914-el-sistema-de-gestion-documental-sgd-implementar-el-sistema-de-gestion-documental-sgd
  - «verificado en fuente primaria»

### Canales de interoperabilidad del Estado (D.Leg. 1412, DS 029-2021-PCM, DS 075-2023-PCM)

- DS 029-2021-PCM, Reglamento del D.Leg. 1412 (El Peruano, 19-02-2021):
  - Art. 14: ID GOB.PE autentica por CUI o CUE contra RENIEC y MIGRACIONES; lo gobierna la SGD-PCM. El art. 15 fija niveles de confianza.
  - Art. 87.2: lista los «bloques básicos para la interoperabilidad técnica»: PIDE, PÁGALO.PE, ID GOB.PE, CASILLA ÚNICA PERÚ, MESA DIGITAL PERÚ, PSPP, FIRMA PERÚ y NUBE PERÚ.
  - Art. 87.3: su uso es obligatorio. Art. 87.4: no requiere convenios.
  - Plazos para «Gobiernos regionales y universidades públicas»: 6 meses para Mesa Digital y 18 meses para PIDE, ID GOB.PE y PSPP.
  - Texto: https://faolex.fao.org/docs/pdf/per203423.pdf
  - Ficha oficial: https://www.gob.pe/institucion/pcm/normas-legales/1705101-029-2021-pcm
  - «verificado en fuente primaria» (copia íntegra de El Peruano)
- DS 029-2021-PCM, otros artículos:
  - Art. 92.2: las entidades usan «de forma preferente» infraestructura de proveedores en la nube.
  - Art. 5: los proyectos digitales «de carácter transversal» requieren opinión técnica previa de la SGTD, con un plazo de 15 días hábiles.
  - Misma URL · «verificado en fuente primaria»
  - Consecuencia: la nube es una opción respaldada por la norma. Hay que preguntar si la UNI considera estos dos apps un proyecto transversal; probablemente no lo son, porque son servicios internos.
- DS 075-2023-PCM (20-06-2023):
  - Art. 46: MESA DIGITAL PERÚ forma parte de GOB.PE, atiende 24/7 y se integra con los sistemas de trámite y de gestión documental de las entidades.
  - Art. 55: buzón de notificaciones. Art. 59: la notificación digital va a la Casilla Única y es obligatoria sin consentimiento.
  - Cita la Ley 31170, la Ley 31465 (mesa de partes digital 24/7 obligatoria) y la Ley 31736.
  - https://img.lpderecho.pe/wp-content/uploads/2023/06/Decreto-supremo-075-2023-PCM-LPDerecho.pdf
  - «verificado en fuente primaria» (copia íntegra)
- Qué pasa con nuestras apps:
  - Ningún bloque estatal identifica a un alumno como alumno de la UNI. ID GOB.PE identifica a ciudadanos por DNI. La PIDE intercambia datos entre entidades (RENIEC, SUNEDU, etc.).
  - Para saber si alguien es alumno matriculado de la UNI, la fuente es DIRCE, no el Estado.
  - Estado: «no confirmado» como norma expresa; es una conclusión a partir de los textos citados.

## 3. Patrones de integración

- SSO con Google Workspace:
  - Workspace admite SAML y OIDC: «Workspace supports both SAML and OIDC SSO protocols». Además permite registrar apps SAML propias con «Google as IdP».
  - https://knowledge.workspace.google.com/admin/apps/about-sso y https://knowledge.workspace.google.com/admin/apps/set-up-your-own-custom-saml-app
  - «verificado en fuente primaria»
  - Si la edición Education Fundamentals incluye apps SAML propias queda «no confirmado»; la página no lo dice.
  - Ventaja: INTRALU ya usa el patrón OIDC de Google (sección 1). Es el camino de menor fricción. Solo exige que OTI o el administrador de Workspace cree un client_id o una app SAML, y validar `hd` y el token en el servidor.
- API o servicio de DIRCE o OTI para consultar la matrícula vigente (código, facultad, ciclo): no existe documentación pública. «no confirmado». Hay que pedirlo (ver preguntas).
- Réplica de base de datos o vistas de solo lectura (SQL Server en SGDUNI; INTRALU sobre Laravel, con motor desconocido): técnicamente posible, pero depende de OTI y DIRCE. El motor de base de datos de INTRALU queda «no confirmado».
- Enlace o incrustación: la opción mínima es enlazar a la MPV (sgduni) para reclamos y a INTRALU para datos académicos. No requiere permisos y no ofrece integración real. Es una conclusión propia sin fuente.
- Reemplazo: la UNI ya anunció su propia app de turnos del comedor (sección 6). Un sistema nuevo competiría con ella o la reemplazaría.
- Ejemplos de otras universidades (comedor):
  - UNSJ (Argentina): inscripción en línea; cada reserva genera un QR o un código alfanumérico que se escanea en el mostrador; desarrollado con estudiantes de Informática. https://www.tiempodesanjuan.com/san-juan/atencion-se-actualizo-el-sistema-anotarse-el-comedor-universitario-la-unsj-n368884/amp · «fuente secundaria»
  - UNC (Argentina): «Comedor360», reservas y saldos dentro del portal miUNC, es decir, dentro del portal institucional y no en una app aparte. https://unc.edu.ar/sites/default/files/Nuevo%20Sistema%20de%20Reservas%20y%20Automatizaci%C3%B3n%20de%20saldos%20-%20Comedor%20Modernizacion.pdf · «fuente secundaria» (resumen del buscador; PDF no leído completo)
  - UNL (Argentina): lanzó una app móvil del comedor. https://www.unl.edu.ar/noticias/news/view/se_lanza_la_aplicación_móvil_del_comedor_universitario · «fuente secundaria» (no se abrió la página)
  - UNAP (Iquitos, Perú): registro de comensales con lector de código de barras sobre DNI o carné. https://enlinea.unapiquitos.edu.pe/contenido/noticias/descargas/COMUNICADO-DE-APERTURA-COMEDOR_2024-II.pdf · «fuente secundaria» (resumen del buscador)
  - En Perú no se halló ninguna universidad pública con app de reserva y QR en funcionamiento (UNMSM, UNALM, UNSA). «no confirmado».
- Ejemplos de otras universidades (buses): solo hay tesis o estudios sin contrato.
  - App de ubicación de buses en la Universidad Nacional de Cañete: https://cointeci.undc.edu.pe/index.php/COINTECI/article/download/3/4/10 · «fuente secundaria»
- Por qué el scraping es mala opción:
  - Ley 30096, art. 2 (texto vigente): sanciona a quien «deliberada e ilegítimamente accede a todo o en parte de un sistema informático, o se excede en lo autorizado». Conclusión propia (no es opinión legal): usar credenciales de alumnos para entrar en INTRALU con un robot podría encajar en «se excede en lo autorizado».
    - https://leyes.congreso.gob.pe/Documentos/ExpVirPal/Texto_Consolidado/30096-TXM.pdf
    - «fuente secundaria» (cita tomada del resumen del buscador; el PDF consolidado no se leyó)
  - Pedir y guardar contraseñas de INTRALU sería un tratamiento de datos sin base legal (Ley 29733).
  - En lo técnico: INTRALU tiene reCAPTCHA v3 y token XSRF (sección 1). Cualquier cambio de pantalla rompe el robot. Es una conclusión propia sobre hechos observados.

## 4. Marco legal

### Datos personales: Ley 29733 y DS 016-2024-JUS

- El nuevo Reglamento de la Ley 29733 es el DS 016-2024-JUS.
  - Publicado el 30-11-2024; rige 120 días calendario después, hacia fines de marzo de 2025. Deroga el DS 003-2013-JUS.
  - https://cdn.www.gob.pe/uploads/document/file/7756037/6554453-reglamento-de-la-ley-n-29733.pdf?v=1743779969
  - Ficha: https://www.gob.pe/institucion/anpd/normas-legales/6554453-16-2024-jus
  - «verificado en fuente primaria»
- Art. 37.1.1: el Oficial de Datos Personales es obligatorio cuando trata datos una entidad pública, según el art. 68.6 del DS 029-2021-PCM.
  - Ese rol lo designa la máxima autoridad administrativa y puede recaer en el jefe de asesoría jurídica o en el de OTI.
  - El cronograma progresivo (Primera Disposición Complementaria Final) solo alcanza a empresas privadas (numerales 2 y 3). Para la UNI, como entidad pública, la obligación ya rige.
  - Misma URL y DS 029-2021-PCM · «verificado en fuente primaria»
  - Consecuencia: nuestro interlocutor de privacidad es el Oficial de Datos Personales de la UNI.
- Art. 34.1: hay que notificar a la ANPD un incidente de seguridad «como máximo dentro de las 48 horas» cuando afecta grandes volúmenes o datos sensibles. El art. 108 del DS 029-2021-PCM repite el plazo de 48 h para las entidades públicas.
  - «verificado en fuente primaria»
  - El diseño debe incluir registro de accesos y un procedimiento para incidentes.
- Datos sensibles: los datos biométricos son sensibles (art. 2.6).
  - «verificado en fuente primaria»
  - Consecuencia: el registro biométrico que la UNI anunció para el comedor (sección 6) es tratamiento de datos sensibles. Usar QR o carné evita esa carga.
- Otros artículos del reglamento:
  - Art. 40: la evaluación de impacto es opcional.
  - Art. 42: la inscripción de los bancos de datos es obligatoria para entidades públicas. Comedor y La Burra crearían bancos nuevos (reservas y ubicación).
  - Art. 18: el flujo transfronterizo exige un nivel adecuado de protección o garantías. Importa si se aloja en la nube de EE.UU. o Brasil.
  - «verificado en fuente primaria»

### Seguridad de la información

- DS 029-2021-PCM, art. 105 y 109: toda entidad pública debe implementar un Sistema de Gestión de Seguridad de la Información (SGSI), que como mínimo cubra sus procesos misionales, y comunicar incidentes al Centro Nacional de Seguridad Digital.
  - https://faolex.fao.org/docs/pdf/per203423.pdf
  - «verificado en fuente primaria»
- La R.S. N.° 003-2023-PCM/SGTD, num. 1.1, obliga a usar la «NTP ISO/IEC 27001 vigente». Hoy esa es la NTP-ISO/IEC 27001:2022, 3.ª edición, según la cita de la SUNAT.
  - Resolución SUNAT N.° 000114-2026: https://www.sunat.gob.pe/legislacion/superin/2026/000114-2026.pdf
  - «fuente secundaria» (la resolución de la SGTD no se leyó directamente; la RM 004-2016-PCM fijaba la versión 2014)

### Accesibilidad

- Lineamiento de accesibilidad digital (R.S. N.° 001-2025-PCM/SGTD, junio de 2025): obliga a aplicar WCAG 2.2 como estándar mínimo. Las universidades públicas tienen un plazo «no mayor de 12 meses», es decir, aproximadamente junio de 2026, ya vencido.
  - https://www.gob.pe/institucion/pcm/noticias/1195080-ejecutivo-aprueba-lineamiento-para-garantizar-accesibilidad-a-los-servicios-publicos-digitales
  - Proyecto del texto: https://cdn.www.gob.pe/uploads/document/file/7041470/6060220-lineamiento-para-el-diseno-y-desarrollo-de-servicios-o-plataformas-digitales-accesibles_rev-sgtd_a-f.pdf
  - Resumen oficial: https://www.gob.pe/96953-lineamiento-para-el-diseno-y-desarrollo-de-servicios-o-plataformas-digitales-accesibles
  - «verificado en fuente primaria»
  - Se leyó la nota oficial y el proyecto, no la resolución publicada.
  - Consecuencia: WCAG 2.2 AA debe figurar en los requisitos y en las pruebas.

## 5. Contratación pública (Ley 32069 y su reglamento)

### Contratos menores y fraccionamiento

- Ley 32069, art. 34: los contratos menores de hasta 8 UIT no requieren procedimiento de selección; los supervisa el OECE y se publican en Pladicop.
  - Texto actualizado al 19-07-2026: https://cdn.www.gob.pe/uploads/document/file/9295551/6444155-ley-general-de-contrataciones-publicas-con-modificaciones-posteriores-hasta-el-19-07-2026.pdf?v=1787002595
  - «verificado en fuente primaria»
- Ley 32069, art. 50: está prohibido el fraccionamiento, incluido dividir la contratación en contratos menores para eludir el procedimiento que corresponde.
  - Misma URL · «verificado en fuente primaria»
  - Consecuencia: no se puede partir Comedor y La Burra en varias órdenes de 8 UIT si en conjunto forman una sola necesidad prevista. Cada fase debe ser una necesidad distinta y justificada.
- Ley 32069, art. 54: los procedimientos competitivos son la licitación pública (bienes y obras) y el concurso público (servicios). Las modalidades abreviadas y diferenciadas se fijan en el reglamento.
  - Misma URL · «verificado en fuente primaria»

### Reglamento y trámite de un contrato menor

- Reglamento: DS 009-2025-EF, vigente desde el 22-04-2025 y modificado por los DS 001-2026-EF y 222-2026-EF.
  - Art. 22.2: es obligatoria la inscripción vigente en el RNP.
  - Arts. 226 a 229, trámite del contrato menor:
    1. El área usuaria formula el requerimiento, que debe estar en el Cuadro Multianual de Necesidades.
    2. La dependencia encargada de las contrataciones pide cotizaciones por Pladicop a proveedores con RNP.
    3. Se obtiene la certificación presupuestal.
    4. El contrato se perfecciona con una orden de compra o de servicio, o con un contrato, en Pladicop.
    5. Las penalidades llegan hasta el 10 %.
  - Texto actualizado: https://cdn.www.gob.pe/uploads/document/file/7594705/6444155-reglamento-de-la-ley-general-de-contrataciones-publicas-con-modificaciones-posteriores-hasta-el-09-01-2026.pdf?v=1787002595
  - Colección del OECE: https://www.gob.pe/institucion/oece/colecciones/45029-ley-n-32069-ley-general-de-contrataciones-publicas-y-su-reglamento
  - «verificado en fuente primaria»

### Montos de referencia

- UIT 2026 = S/ 5 500 (DS 301-2025-EF), así que 8 UIT = S/ 44 000.
  - https://busquedas.elperuano.pe/api/visor_html/2469116-1
  - «verificado en fuente primaria»
- UIT 2025 = S/ 5 350 (DS 260-2024-EF), así que 8 UIT = S/ 42 800.
  - https://elperuano.pe/noticia/260098-mef-fija-en-5350-soles-la-uit-para-el-2025-s-200-mas-que-el-2024
  - «fuente secundaria» (nota del diario oficial)
- Según la Opinión del OECE D082-2026, en 2026 los servicios por debajo de S/ 485 000 van por concurso público abreviado (art. 14 de la Ley 32513, de Presupuesto 2026).
  - https://img.lpderecho.pe/wp-content/uploads/2026/09/opinion-d082-2026-oece-dtn_lp_derecho.pdf
  - «verificado en fuente primaria» (copia)
  - El tope para 2027 queda «no confirmado»: depende de la Ley de Presupuesto 2027.
- La UNI publica sus solicitudes de cotización de contratos menores en el portal de su Vicerrectorado de Investigación, por ejemplo https://vri.uni.edu.pe/wp-content/uploads/2025/10/SDC-ALMACENAMIENTO-NAS.pdf.
  - «fuente secundaria»: el PDF es una imagen y no se pudo leer su contenido.

## 6. Dimensionamiento

### Alumnos

- Matrícula de pregrado (estadística DIRCE):
  - 2026-1 = 13 061; 2025-2 = 12 273; 2025-1 = 11 751.
  - 2026-1 por sexo: 2 142 mujeres y 10 903 hombres.
  - Ingresantes 2026-1 = 1 623.
  - 2026-1 por facultad: FIIS 1 949, FIM 1 842, FIEE 1 669, FIC 1 508, FC 1 289, FIGMM 1 050, FIEECS 926, FIA 903, FAUA 824, FIQT 815, FIP 286.
  - https://dirce.uni.edu.pe/estadistica/alumnos (datos por POST a `/estadistica/grafico`)
  - «verificado en fuente primaria»
- Posgrado: no se encontró la cifra. «no confirmado».

### Comedor

- Raciones diarias: 850 desayunos, 2 350 almuerzos y 750 cenas. El servicio tiene certificación ISO.
  - Nota UNI del 16-04-2025: https://www.gob.pe/institucion/uni/noticias/1150609-uni-la-unica-universidad-del-pais-con-certificacion-iso-en-su-servicio-de-comedor-universitario
  - «verificado en fuente primaria»
- La UNI anunció el 21-04-2025 su propia app para separar turnos del comedor.
  - Piloto «el último sábado de abril», luego marcha blanca.
  - Registro biométrico previsto con el Tercio Estudiantil y ACUNI.
  - Idea de unificar turnos como los sábados.
  - «más de 3,950 raciones diarias de lunes a viernes»; ISO 9001:2015.
  - https://www.gob.pe/institucion/uni/noticias/1153154-la-uni-lanzara-app-para-separar-turnos-en-su-comedor-universitario
  - «verificado en fuente primaria»
  - Si se lanzó y si sigue en uso queda «no confirmado».
- En 2024 se citaban 650 cenas y turnos que se separan de 7 a 8 a. m. con carné.
  - https://larepublica.pe/tendencias/2024/07/11/estudiante-de-la-uni-hace-fuerte-revelacion-sobre-el-comedor-de-su-universidad-deben-aumentar-raciones-de-comida-evat-481052
  - «fuente secundaria»
- Carga estimada (cálculo propio):
  - Unas 3 950 reservas al día, concentradas en la franja de reserva.
  - Aunque las 2 350 reservas de almuerzo entren en 10 minutos, son unas 4 por segundo. No justifica infraestructura grande.

### Buses

- Flota: 3 buses nuevos Volkswagen-Modasa a GNV, para un total de 8 buses urbanos y 1 minibús de 32 plazas; 50 sentados y 30 de pie.
  - Nota UNI, diciembre de 2023: https://portal.uni.edu.pe/index.php/rss/item/6669-renuevan-flota-vehicular-de-la-uni-a-ecoamigable-para-cubrir-nuevas-rutas
  - «verificado en fuente primaria»
- Responsable y rutas:
  - Responsable: «Área de Transporte de la Unidad de Servicios Generales».
  - Rutas: Norte-Carabayllo 5:35 (16 paraderos), Puente Piedra 5:15 (11), Este-SJL 5:45 (14), Sur-VES 5:35 (18). Todas llegan a la Puerta 5. Se accede con carné.
  - https://larepublica.pe/sociedad/2024/06/18/uni-renueva-flota-de-buses-y-traslada-a-estudiantes-a-10-distritos-rutas-horarios-y-quienes-acceden-304344
  - «fuente secundaria»
- Carga de GPS (cálculo propio): 9 unidades enviando una posición cada 5 a 10 s son menos de 2 mensajes por segundo. Cualquier plan pequeño lo soporta.

## 7. Costos de infraestructura (USD, consultados el 22-11-2026)

### Hosting

- Railway:
  - Hobby: USD 5/mes con USD 5 de uso incluido. Pro: USD 20/mes por espacio de trabajo con USD 20 incluidos.
  - Uso: unos USD 20 por vCPU/mes, USD 10 por GB de RAM/mes, USD 0,15 por GB de volumen y USD 0,05 por GB de salida. Factura por segundo.
  - No publica regiones en la página.
  - https://railway.com/pricing
  - «verificado en fuente primaria»
- Render:
  - Planes de espacio de trabajo: Hobby USD 0, Pro USD 25/mes, Scale USD 499/mes, más cómputo.
  - Web service: 512 MB por USD 7; 1 CPU y 2 GB por USD 25; 2 CPU y 4 GB por USD 85.
  - Postgres: 256 MB por USD 6; 1 GB por USD 19; 1 CPU y 2 GB por USD 40; 1 CPU y 4 GB por USD 55. Almacenamiento a USD 0,30/GB.
  - Key Value (compatible con Redis): 256 MB por USD 10; 1 GB por USD 20.
  - Disco: USD 0,25/GB. Ancho de banda: Hobby 5 GB y Pro 25 GB incluidos.
  - https://render.com/pricing
  - «verificado en fuente primaria»
- Supabase:
  - Free: USD 0, con 50 000 MAU, 500 MB de base y 5 GB de salida.
  - Pro: desde USD 25/mes con 100 000 MAU, 8 GB de base, 250 GB de salida e USD 10 de crédito de cómputo.
  - Cómputo: Micro USD 10 (1 GB), Small USD 15 (2 GB), Medium USD 60 (4 GB), Large USD 110 (8 GB y 2 vCPU).
  - Realtime en Pro: 500 conexiones y 5 millones de mensajes incluidos.
  - La página no publica regiones; si hay región São Paulo queda «no confirmado».
  - https://supabase.com/pricing
  - «verificado en fuente primaria»
- Google Cloud Run:
  - Capa gratuita mensual, con facturación por instancia: 240 000 vCPU-s y 450 000 GiB-s.
  - Con facturación por solicitud: 180 000 vCPU-s, 360 000 GiB-s y 2 millones de solicitudes.
  - Ofrece las regiones southamerica-east1 (São Paulo) y southamerica-west1 (Santiago).
  - https://cloud.google.com/run/pricing
  - «verificado en fuente primaria»
  - Los precios unitarios por segundo no se pudieron extraer (la página los carga dinámicamente). «no confirmado».
- AWS Lightsail:
  - Instancias Linux: USD 5 (0,5 GB), USD 7 (1 GB), USD 12 (2 GB), USD 24 (4 GB, 2 vCPU, 80 GB SSD).
  - Base de datos gestionada: USD 15 (1 GB, estándar) o USD 30 (alta disponibilidad); USD 30 (2 GB) o USD 60.
  - En São Paulo se incluye la mitad de la transferencia.
  - https://aws.amazon.com/lightsail/pricing/
  - «verificado en fuente primaria»
- Servidor propio de la UNI: no hay precio público. Depende de si OTI tiene capacidad de virtualización. «no confirmado».

### Mapas

- Teselas de OpenStreetMap (tile.openstreetmap.org):
  - Sin acuerdo de nivel de servicio («there is no SLA»). Pueden bloquear «without notice».
  - Exige atribución, un User-Agent propio y caché; prohíbe la descarga masiva y el uso sin conexión.
  - Los servicios comerciales deben estar «especially aware» de que el acceso puede retirarse.
  - https://operations.osmfoundation.org/policies/tiles/
  - «verificado en fuente primaria»
  - Consecuencia: no sirve para producción institucional. Conviene un proveedor o teselas propias.
- MapTiler:
  - Free: USD 0 con 5 000 sesiones de mapa al mes, sin uso comercial y con el servicio en pausa al agotar la cuota.
  - Flex: USD 30/mes con 25 000 sesiones; cada mil sesiones extra cuesta USD 2,50.
  - https://www.maptiler.com/cloud/pricing/
  - «verificado en fuente primaria»
- Mapbox GL JS: 50 000 cargas de mapa gratis al mes; luego USD 5 por cada mil (de 50 001 a 100 000). Directions y Map Matching: 100 000 gratis; luego USD 2 por cada mil.
  - https://www.mapbox.com/pricing
  - «verificado en fuente primaria»
- Google Maps:
  - Dynamic Maps: 10 000 llamadas gratis al mes; luego USD 7 por cada mil. «Maps SDK» (así lo nombra la página): ilimitado y sin costo; si es el SDK móvil queda «no confirmado». Compute Routes Essentials: 10 000 gratis; luego USD 5 por cada mil.
  - Hay suscripciones desde USD 100/mes.
  - https://developers.google.com/maps/billing-and-pricing/pricing y https://mapsplatform.google.com/pricing/
  - «verificado en fuente primaria»
- Estimación (cálculo propio): unas 13 000 personas, de las que solo una parte usa los buses. Si cada una abre el mapa dos veces al día durante 22 días, serían decenas de miles de cargas al mes. Eso cabe en el nivel gratuito de Mapbox o en Flex de MapTiler, pero no siempre en Google Dynamic Maps.

### Mensajería

- Correo:
  - Amazon SES: USD 0,10 por cada mil correos (à la carte). Los nuevos clientes reciben hasta USD 200 de crédito gratuito.
    - https://aws.amazon.com/ses/pricing/
    - «verificado en fuente primaria»
  - Resend: Free con 3 000 al mes (100 al día); Pro USD 20 con 50 000.
    - https://resend.com/pricing
    - «verificado en fuente primaria»
  - También existe el correo institucional de Google Workspace de la UNI, con su costo y sus límites. «no confirmado».
- WhatsApp Business API:
  - Cobra por mensaje desde el 01-07-2025.
  - Desde el 01-10-2026, los mensajes de servicio se cobran (1 000 gratis al mes por número) y las plantillas utility dentro de la ventana de 24 h dejan de ser gratis.
  - Perú es un mercado con tarifa propia y sus tarifas utility y authentication subieron el 01-10-2026.
  - Las entidades gubernamentales elegibles tienen los mensajes de servicio gratis hasta el 31-12-2027.
  - https://developers.facebook.com/docs/whatsapp/pricing
  - «verificado en fuente primaria»
  - La tarifa exacta para Perú queda «no confirmado»: las fuentes secundarias dan entre USD 0,03 y 0,07 por mensaje de marketing y no coinciden (https://kom.pe/whatsapp-business-api-precio-peru/).
- Notificaciones web push: el estándar del navegador no cobra por mensaje. Es conocimiento general sin fuente consultada hoy. «no confirmado».

### GPS en los buses

- Equipos GPS en Perú (precio de tienda, sin plan): rastreadores 4G entre S/ 149 y S/ 208 (Falabella); Teltonika FMC920 4G a S/ 239,70 (MercadoLibre).
  - https://www.falabella.com.pe/falabella-pe/shop/localizador-de-celular
  - https://www.mercadolibre.com.pe/tienda/sinotrack
  - «fuente secundaria» (resumen del buscador; precios variables)
- Instalación por proveedor autorizado de aseguradora: USD 150 a 200 más IGV, para autos y no para buses.
  - https://www.interseguro.pe/vehicular/documentos/proveedores-gps.pdf y https://www.bbva.com.pe/content/dam/public-web/peru/documents/personas/seguros/seguro-vehicular/proveedores-gps-autorizados.pdf
  - «fuente secundaria»
- Planes de datos M2M de Claro, Movistar o Entel: no hay tarifa pública vigente. «no confirmado».
  - Referencia internacional: Telnyx cobra en Perú USD 0,0625 por MB y USD 1 por SIM. https://telnyx.com/sim-cards/peru · «fuente secundaria»
- Celular del conductor frente a equipo fijo:
  - El celular no requiere comprar equipo. Depende de que el conductor tenga batería, la app abierta y datos.
  - El equipo fijo informa aunque nadie lo atienda.
  - Es una conclusión propia, sin fuente.
- La ATU exige que el transporte público envíe datos GPS.
  - https://elperuano.pe/noticia/288157-atu-impulsa-envio-obligatorio-de-datos-gps-a-operadores-para-mejorar-la-frecuencia-del-transporte-publico
  - «fuente secundaria»
  - Si alcanza a la flota institucional de la UNI queda «no confirmado». Probablemente no, porque no es servicio público.

## 8. Casos comparables (SEACE / Pladicop)

- No se encontró en SEACE ni en Pladicop ningún contrato de una universidad peruana para desarrollar una app de reserva de comedor ni de seguimiento GPS de buses universitarios. «no confirmado»: la búsqueda se hizo con el buscador web, no con la consulta interna de SEACE.
- Lo que sí aparece son contratos del servicio de alimentación, no de software:
  - Concurso público de servicios de la Universidad Nacional de Ucayali (CP SER-SM-1-2026-UNU/CS-1), citado en el resumen del buscador sin URL directa. «no confirmado».
  - Contratación directa del servicio de comedor de la UNALM: https://www.lamolina.edu.pe/rectorado/transparencia2/rectorales/2024/marzo/RR-2024-0135.pdf · «fuente secundaria» (no se leyó el PDF).
- Antecedentes de buses: solo trabajos académicos.
  - https://cointeci.undc.edu.pe/index.php/COINTECI/article/download/3/4/10 · «fuente secundaria»

---

## Lo que no se pudo confirmar

- Si la app de turnos del comedor que la UNI anunció en abril de 2025 llegó a lanzarse, quién la hizo (OTI, DIRCE o un tercero) y si sigue en uso.
- Si existe una API o servicio interno de DIRCE para consultar la matrícula vigente, y qué motor de base de datos usa INTRALU.
- El dominio actual del correo de los alumnos (`@uni.pe` o `@uni.edu.pe`) y la edición de Google Workspace de la UNI, incluido si permite apps SAML propias.
- Si SGDUNI expone algún servicio (SOAP o REST) para crear expedientes desde otro sistema.
- La cifra de alumnos de posgrado.
- La tarifa vigente de WhatsApp Business para Perú.
- Los precios unitarios de Cloud Run y las regiones disponibles de Supabase.
- Las tarifas M2M de los operadores peruanos.
- El costo de alojar en servidores de la UNI.
- Si la ATU exige GPS a flotas institucionales.
- El texto publicado de la R.S. 001-2025-PCM/SGTD (se leyó la nota oficial y el proyecto) y el de la R.S. 003-2023-PCM/SGTD (se leyó la cita de SUNAT).
- El tope para el concurso público abreviado en 2027.
- Los contratos comparables reales en SEACE o Pladicop.
- Las páginas bienestaruniversitario.uni.edu.pe, www.academico.uni.edu.pe, ctic.uni.edu.pe y cybertesis.uni.edu.pe no respondieron desde aquí.

## Preguntas que hay que hacerle a la UNI

1. ¿Se lanzó la app de turnos del comedor anunciada en abril de 2025? ¿Quién la mantiene, cuántos la usan y se quiere reemplazar o integrar?
2. ¿Quién es el responsable técnico de cada sistema (DIRCE para INTRALU, OTI para SGDUNI y Workspace) y quién firma la autorización de integración?
3. ¿Pueden crearnos un client_id OIDC o una app SAML en el Google Workspace de la UNI? ¿Qué dominio tienen los alumnos? ¿Se puede filtrar por unidad organizativa (pregrado, posgrado, docentes)?
4. ¿DIRCE puede dar un servicio o una vista de solo lectura con código, facultad, estado de matrícula y ciclo vigente? ¿Con qué frecuencia se actualiza? ¿Hay documentación del modelo de datos?
5. ¿Nos darán usuarios de prueba (alumno, cajero del comedor, conductor, administrador) y un ambiente de pruebas separado del de producción?
6. ¿SGDUNI puede recibir expedientes desde otro sistema? ¿Qué tipos de trámite del clasificador corresponderían (reclamos del comedor, becas)?
7. ¿Quién es el Oficial de Datos Personales de la UNI? ¿Ya están inscritos bancos de datos del comedor o del transporte? ¿Se acepta alojar los datos fuera del Perú?
8. ¿El comedor seguirá con el registro biométrico? Es un dato sensible; ¿basta el QR más el carné?
9. ¿Qué área usuaria haría el requerimiento (Bienestar, Servicios Generales u OTI)? ¿Está en el Cuadro Multianual de Necesidades 2027? ¿Se contrataría como un solo servicio o en fases con necesidades distintas, para no caer en fraccionamiento?
10. ¿La UNI tiene servidores o virtualización disponibles, o prefiere nube?
11. ¿El Área de Transporte acepta usar el celular del conductor, o hay que comprar equipos GPS? ¿Los buses ya tienen algún rastreador instalado (por ejemplo, por el seguro)?
12. ¿Cuál es la cifra actual de raciones por turno y la de usuarios de cada ruta de bus?
