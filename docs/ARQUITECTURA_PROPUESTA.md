# Propuesta de Arquitectura Técnica: Comedor UNI y La Burra UNI

**Institución:** Universidad Nacional de Ingeniería (UNI)  
**Objeto:** Arquitectura de referencia para la licitación y cotización de los sistemas Comedor UNI y La Burra UNI  
**Estado:** Borrador técnico sujeto a validación institucional  

---

## 1. Resumen ejecutivo

Este informe presenta la arquitectura propuesta para implementar dos sistemas operativos para la Universidad Nacional de Ingeniería (UNI): Comedor UNI, destinado a la reserva y control de entrega de raciones, y La Burra UNI, orientado al seguimiento en vivo del transporte universitario y a la gestión de incidencias de flota.

En la operación actual, el comedor depende de registro y colas físicas sin información previa de cupos; el estudiante acude sin saber si alcanzará ración mientras raciones separadas sin recoger permanecen bloqueadas. En el transporte universitario, la comunidad desconoce dónde se encuentra el bus y recibe avisos de averías por canales dispersos, sin registro centralizado para la Oficina de Transporte.

Los prototipos de demostración validan pantallas y reglas en el navegador, sin servidor ni base de datos y con datos simulados. La solución productiva se apoya en cuatro decisiones:

- **Aplicación web única instalable:** todos los perfiles operan desde el navegador o desde el teléfono sin pasar por tiendas de aplicaciones en la primera fase, con reutilización de las pantallas y reglas ya separadas por capas en el prototipo.
- **Conteo central único en el comedor:** las reservas, validaciones en puerta (por carnet universitario o código QR) y atenciones excepcionales sin reserva se registran en una base de datos central que impide duplicados y soporta cortes temporales de red en puerta.
- **Seguimiento por etapas en La Burra:** los buses reportan su ubicación desde un celular en cabina durante el piloto y desde equipos GPS dedicados en la ampliación, con tiempo estimado de llegada por paradero y gestión centralizada de fallas y reemplazos.
- **Despliegue por fases y cumplimiento legal:** la puesta en marcha avanza en piloto, ampliación y consolidación con control de roles, auditoría, respaldos y cumplimiento de la Ley N.° 29733 de Protección de Datos Personales.

El documento sirve de base técnica para la licitación y la cotización; los montos y plazos figuran como `[por definir en la cotización]`.

---

## 2. Problema actual y mejora propuesta

### 2.1 Comedor UNI

El comedor cuenta con una oferta limitada de raciones por servicio (desayuno, almuerzo y cena) frente a una demanda diaria variable que no equivale al total de la matrícula universitaria. Actualmente, el menú se difunde con anticipación, pero el beneficiario desconoce si quedan raciones antes de acudir al local; el registro y la espera ocurren en cola presencial y no existe un mecanismo automático para liberar y reasignar raciones no recogidas.

La solución propuesta reorganiza el servicio en cinco cambios operativos:

- **Reserva previa desde el teléfono o la web:** el beneficiario consulta el menú, la ficha nutricional validada y la disponibilidad vigente antes de desplazarse. Si el servicio está abierto y tiene cupo, selecciona modalidad (consumo en comedor o para llevar) y turno de recojo. El sistema distingue entre intención de consumo (informativa, sin retención) y reserva confirmada (descuenta una ración del stock único).
- **Verificación en puerta sin nuevo registro:** en el ingreso, el operador solo verifica la reserva pasando el carnet universitario (código de barras ligado al código único del estudiante) por un lector o escaneando el código QR de la reserva. Cada código y cada beneficiario reciben una sola entrega por servicio.
- **Atención convencional como excepción de transición gradual:** durante la etapa de adopción, el personal conserva una opción secundaria para registrar entregas a quienes acuden sin reserva. Cada atención convencional descuenta de inmediato del mismo stock central que las reservas digitales, de modo que nunca coexisten dos inventarios paralelos. El retiro de este canal requiere aprobación expresa de la Dirección de Bienestar Universitario (DBU).
- **Vencimiento automático y lista de espera:** al vencer la ventana de recojo más la tolerancia configurada sin entrega validada, el sistema marca la reserva como no recogida (no-show), devuelve la ración al stock disponible y la ofrece según orden de llegada a la lista de espera o a la demanda presencial, conforme a la regla aprobada por la DBU.
- **Control administrativo unificado:** la administración consulta en tiempo real raciones planificadas, retenidas, entregadas (digitales, convencionales y para llevar), disponibles, canceladas y no recogidas, junto con ajustes motivados de capacidad y bitácora de eventos.

### 2.2 La Burra UNI

El servicio de transporte universitario («La Burra») conecta el campus con distintos distritos de Lima en turnos de mañana y noche. Según publicaciones oficiales de la universidad de diciembre de 2023 y prensa de junio de 2024 recopiladas en el levantamiento preliminar, operan cuatro rutas principales (Carabayllo, Villa El Salvador, San Juan de Lurigancho y Puente Piedra) con destino en la Puerta 5 de la UNI y una flota reportada de 8 buses urbanos de 80 pasajeros (50 sentados y 30 de pie) más 1 minibús interurbano de 32 plazas; tanto la flota vigente como los paraderos y horarios exactos deben confirmarse con la Oficina de Transporte.

En la operación actual, los horarios, avisos de fin de servicio y fallas mecánicas se difunden por redes sociales y grupos dispersos de mensajería. El estudiante espera en el paradero sin saber dónde está la unidad ni si ya pasó, y la Oficina de Transporte carece de un registro estructurado de viajes, puntualidad e incidencias.

La mejora propuesta concentra la operación en una plataforma oficial:

- **Ubicación en vivo y ETA por paradero:** el estudiante elige su ruta y paradero favorito para visualizar el trazado, la posición actualizada de los buses en servicio, su sentido de marcha, el estado operativo (en ruta, retrasado, detenido, averiado o sin señal), la antigüedad de la última señal y el tiempo estimado de llegada (ETA).
- **Reporte directo desde la unidad:** el conductor utiliza una pantalla de botones grandes para iniciar o cerrar viajes y reportar una falla mecánica en un toque, acción que actualiza de inmediato el estado del bus y alerta a los suscritos de la ruta.
- **Centro de control de Transporte:** el coordinador visualiza toda la flota en un mapa, revisa alertas de avería o pérdida de señal, tramita incidencias (abierta, en revisión, resuelta), asigna unidades de reemplazo disponibles y publica avisos oficiales por ruta o para toda la comunidad.

### 2.3 Alcance frente a los documentos de requerimientos

Los documentos `Requerimientos_Software_Comedor_UNI.md` (RF-001 a RF-151) y `Requerimientos_App_La_Burra_UNI.md` (RF-01 a RF-41) describen una plataforma multietapa. La arquitectura propuesta cubre el núcleo operativo de ambos sistemas y deja puntos de extensión para evolución futura, pero no incluye en la implementación inicial los siguientes requerimientos de las fuentes:

- **Comedor UNI no cubierto inicialmente:** geolocalización y activación de reservas por proximidad o geocerca en campus (Módulo E, RF-040 a RF-046), excluida en esta etapa por imprecisión en interiores y minimización de datos personales; gestión de almacén, insumos por lote, proveedores, recetas estandarizadas, insumos de empaque y producción de cocina (RF-058, RF-059 y Módulo K, RF-095 a RF-107); modelos predictivos de demanda y recomendación automática de producción (Módulo L, RF-108 a RF-120), que exigen histórico efectivo previo; estimación de tiempo de espera en cola virtual (RF-048, RF-149) y encuestas integradas de satisfacción. Los eventos especiales (Módulo M, RF-121 a RF-132) se atienden como servicios configurables con cupo propio, pero su cálculo de producción especial queda sujeto al Módulo K.
- **La Burra UNI no cubierto inicialmente:** aplicaciones nativas en tiendas de Android e iOS en primera fase (RNF-05 se cubre inicialmente mediante aplicación web progresiva); abordaje por QR del carné digital, conteo de pasajeros y ocupación por sensores (Módulo M6, RF-26 a RF-28); botón de pánico (SOS) enlazado con Seguridad UNI (RF-23), dependiente de protocolo institucional; detección automática de desvío o detención prolongada por geocerca (RF-24); reportes de estudiantes con fotografía (RF-25); checklist de salida y cierre con kilometraje (RF-30, RF-32); módulo de mantenimiento vehicular, repuestos, SOAT y revisión técnica (RF-36); pantallas en campus (RF-38); réplica automática a Facebook y WhatsApp Business API (RF-39); encuestas de satisfacción, preguntas frecuentes y conexión con transporte público de Lima (RF-40, RF-41); y modo oscuro (parte de RNF-10).

---

## 3. Qué demuestra el prototipo y qué está simulado

Los prototipos existentes consisten en una aplicación web estática (Next.js con exportación estática) que guarda su estado en memoria y en `localStorage`. No existen servidores, base de datos, autenticación institucional ni conexión con equipos GPS. Los nombres de personas, códigos de carnet, menús, cifras nutricionales, horarios nocturnos, trazados finos de calles y tiempos de llegada son ficticios o referenciales y muestran avisos permanentes («DEMO — datos simulados, sin reservas reales» y «SIMULACIÓN — no es GPS en vivo»).

El valor real del prototipo reside en tres activos reutilizables: la validación visual y de usabilidad de los flujos por perfil, la verificación automatizada de las reglas de negocio puras y la separación estricta en capas (`dominio/`, `aplicacion/`, `datos/`, `ui/` y `compartido/`), protegida mediante reglas de análisis estático.

| Función | En el prototipo | En la solución real |
|---|---|---|
| Acceso e identidad | Selector visible de rol sin contraseña; beneficiario ficticio fijo. | Inicio de sesión federado con credenciales UNI (`SUPUESTO`) y control de acceso por rol (RBAC). |
| Padrón y elegibilidad | Lista determinista generada en el navegador; todos figuran habilitados. | Sincronización en solo lectura desde sistemas académicos y de bienestar (`SUPUESTO`) con estados de elegibilidad. |
| Conteo de raciones (Comedor) | Contadores derivados en memoria y `localStorage` local de un navegador. | PostgreSQL central como fuente única de verdad con transacciones ACID e integridad referencial. |
| Concurrencia («dos a la vez») | Botón demostrativo que ejecuta secuencialmente dos solicitudes ficticias locales. | Bloqueo de fila o decremento condicional atómico en PostgreSQL, restricción única `(beneficiario, servicio)` y claves de idempotencia. |
| QR de reserva y carnet en puerta | QR correlativo local (`R-000441`) y código de barras Code 128 ficticio validados en memoria. | QR firmado criptográficamente de un solo uso y lectura física de carnet con lector de código de barras HID contra el servidor. |
| Operación sin conexión en puerta | Funciona sin red porque no usa servidor; no sincroniza entre terminales. | Caché local cifrada de reservas vigentes, cola local idempotente de entregas y conciliación automática al reconectar. |
| Atención convencional | Botón secundario en puerta que descuenta del stock local compartido. | Registro asistido contra el stock único en PostgreSQL, con auditoría de operador y tope local en contingencia offline. |
| Vencimientos y lista de espera | Reloj manual (+1 min por acción); vencimiento y oferta activados por botón. | Tareas programadas en servidor con hora oficial, liberación automática de stock y ofertas con plazo límite de aceptación. |
| Menús, nutrición y analítica | Menús de muestra y gráficos rotulados como simulación. | Gestión persistente de menús y fichas nutricionales verificadas; reportes históricos exportables sobre consumo efectivo. |
| Posición de buses (La Burra) | Simulador determinista en navegador (9 unidades a 8 m/s sobre polilíneas estáticas). | Captura real desde aplicación del conductor (fase 1) o GPS vehicular 4G (fase 2), ingesta HTTP/MQTT, Redis e historial en PostGIS. |
| ETA, señal y retrasos | Fórmula lineal sobre reloj acelerado; señal y retrasos disparados manualmente. | Proyección sobre trazado oficial, velocidades históricas por tramo y reglas automáticas de «sin señal» (> 120 s) y retraso. |
| Incidencias, reemplazos y avisos | Estado en memoria dentro de una sola sesión; avisos solo en pantalla local. | Persistencia central, difusión en vivo por SSE o WebSocket, notificaciones Web Push y correo institucional. |
| Mapa base | Teselas públicas de OpenStreetMap con fondo neutro si falla la red. | Servidor propio de teselas OSM o proveedor gestionado con cuota garantizada, con el mismo respaldo visual degradado. |
| Auditoría y respaldos | Bitácora efímera de sesión y botón «Reiniciar demo». | Bitácora inmutable de auditoría, copias diarias con recuperación a un punto en el tiempo y retención conforme a Ley N.° 29733. |

---

## 4. Arquitectura propuesta

### 4.1 Diagrama de conjunto

Ambos sistemas comparten la aplicación web progresiva modular, la capa de identidad y roles, el servicio de notificaciones, la bitácora de auditoría y la plataforma de observabilidad. Sus servicios de negocio y bases de datos se mantienen separados por dominio para aislar los picos de demanda del almuerzo respecto de la telemetría continua del transporte.

```mermaid
flowchart TB
    subgraph Clientes["Capa cliente: PWA única instalable"]
        C1["Estudiante / Beneficiario (Móvil o web)"]
        C2["Terminal puerta Comedor (Tableta + lector HID)"]
        C3["Conductor La Burra (Celular Fase 1)"]
        C4["Administración Comedor y Transporte (Web)"]
    end

    subgraph Campo["Hardware vehicular (Fase 2)"]
        GPS["Equipos GPS 4G en flota de buses"]
    end

    subgraph Borde["Entrada y acceso"]
        GW["Proxy inverso HTTPS / WAF y balanceador"]
        AUTH["Servicio de identidad y RBAC"]
    end

    subgraph Servicios["Servicios centrales"]
        API_C["Servicio Comedor UNI"]
        API_B["Servicio La Burra UNI"]
        NOTIF["Servicio de notificaciones (Web Push y correo)"]
    end

    subgraph Datos["Persistencia y memoria"]
        PG_C[("PostgreSQL: Esquema Comedor")]
        PG_B[("PostgreSQL + PostGIS: Esquema La Burra")]
        REDIS[("Redis: Estado vivo GPS, caché y colas")]
    end

    subgraph Externos["Entorno UNI (SUPUESTO) y mapas"]
        IDP["Proveedor de identidad UNI (OIDC / SAML)"]
        PADRON["Sistemas académicos y DBU (Solo lectura)"]
        OSM["Teselas OpenStreetMap (Propias o proveedor)"]
    end

    subgraph Transversal["Soporte transversal"]
        OBS["Observabilidad (Registros, métricas, alertas)"]
        AUD["Bitácora de auditoría y copias de seguridad"]
    end

    C1 --> GW
    C2 --> GW
    C3 --> GW
    C4 --> GW
    GPS --> GW

    GW --> AUTH
    GW --> API_C
    GW --> API_B

    AUTH -. "Federación" .-> IDP
    API_C -. "Padrón solo lectura" .-> PADRON
    C1 -. "Mapa base" .-> OSM
    C4 -. "Mapa base" .-> OSM

    API_C --> PG_C
    API_C --> REDIS
    API_C --> NOTIF

    API_B --> REDIS
    API_B --> PG_B
    API_B --> NOTIF

    API_C --> AUD
    API_B --> AUD
    API_C --> OBS
    API_B --> OBS
```

### 4.2 Diagrama de arquitectura: Comedor UNI

El servicio de Comedor UNI centraliza el ciclo de vida de cada servicio diario y garantiza la identidad contable `capacidad = disponibles + retenidas + entregadas` (con ajustes motivados registrados).

```mermaid
flowchart LR
    subgraph Clientes["Clientes PWA"]
        EST["Estudiante (Menú, reserva, QR y carnet)"]
        OP["Operador puerta (Lector HID y caché IndexedDB)"]
        ADM["Administración DBU (Panel, cupos y espera)"]
    end

    subgraph Backend["Servicio Comedor UNI"]
        API["API REST HTTPS (RBAC e idempotencia)"]
        DOM["Dominio (Validación, firma QR, conciliación)"]
        JOBS["Tareas programadas (Vencimiento y lista de espera)"]
        SYNC["Conector de padrón (Solo lectura)"]
    end

    subgraph Datos["Datos y avisos"]
        PG[("PostgreSQL ACID: bloqueo de fila y restricción única")]
        COLA["Cola de notificaciones (Web Push y correo)"]
    end

    subgraph UNI["Sistemas UNI (SUPUESTO)"]
        IDP["Identidad UNI"]
        SIS["Sistemas académicos / DBU"]
    end

    EST --> API
    OP --> API
    ADM --> API

    API --> DOM
    DOM --> PG
    API -. "Sesión federada" .-> IDP

    JOBS --> PG
    JOBS --> COLA
    DOM --> COLA

    SIS -. "Lectura programada" .-> SYNC
    SYNC --> PG
```

### 4.3 Diagrama de arquitectura: La Burra UNI

El servicio de La Burra separa la ingesta de posiciones vehiculares respecto de la lectura masiva de estudiantes, de modo que las consultas simultáneas en hora punta se sirven desde memoria sin bloquear el registro de telemetría.

```mermaid
flowchart LR
    subgraph Fuentes["Origen de telemetría"]
        APP_C["PWA Conductor (Fase 1: HTTPS y reporte de falla)"]
        GPS["GPS vehicular 4G (Fase 2: MQTT / TCP con búfer)"]
    end

    subgraph Proceso["Ingesta y lógica"]
        ING["Pasarela de telemetría (Autenticación y filtro)"]
        MOTOR["Motor de proyección, ETA y reglas de señal"]
        API_B["API de gestión (Flota, incidencias y avisos)"]
    end

    subgraph Estado["Memoria, historial y difusión"]
        REDIS[("Redis: Última posición y Pub/Sub")]
        POSTGIS[("PostgreSQL + PostGIS: Rutas e historial")]
        STREAM["Difusión en vivo (SSE / WebSocket)"]
        NOTIF["Avisos Web Push y correo"]
    end

    subgraph Usuarios["Clientes PWA"]
        EST["Estudiante (Mapa, ETA y avisos)"]
        TRANS["Oficina de Transporte (Centro de control)"]
        TILES["Teselas OpenStreetMap"]
    end

    APP_C --> ING
    APP_C --> API_B
    GPS --> ING

    ING --> MOTOR
    MOTOR --> REDIS
    MOTOR --> POSTGIS
    MOTOR --> NOTIF

    API_B --> POSTGIS
    API_B --> REDIS
    API_B --> NOTIF

    REDIS --> STREAM
    STREAM --> EST
    STREAM --> TRANS
    API_B --> TRANS
    API_B --> EST

    TILES -. "Mapa base" .-> EST
    TILES -. "Mapa base" .-> TRANS
```

### 4.4 Desarrollo y justificación de los lineamientos arquitectónicos

#### (a) Aplicación web progresiva única y reutilización del prototipo por capas

Una aplicación web progresiva (PWA) única cubre a estudiantes, operadores de puerta, administración del comedor, conductores y Oficina de Transporte. La instalación se realiza desde el navegador mediante manifiesto web y Service Worker, sin publicación en tiendas de aplicaciones en la primera fase. Esta decisión evita mantener dos aplicaciones nativas separadas (Android e iOS), suprime tiempos de revisión de tiendas y permite distribuir correcciones operativas de manera inmediata.

La estructura actual del prototipo facilita esta transición porque el código está dividido en capas aisladas, cuyo cumplimiento se verifica de forma automática con `eslint.config.mjs`:

- `src/comedor/dominio/` y `src/burra/dominio/`: tipos y reglas puras deterministas, sin dependencias de React, Next.js, Zustand, `window`, `localStorage`, reloj local ni azar.
- `src/comedor/aplicacion/` y `src/burra/aplicacion/`: casos de uso, selectores memorizados y acceso al estado tras una interfaz pública única (`index.ts`).
- `src/comedor/datos/` y `src/burra/datos/`: semillas de demostración y geometrías estáticas.
- `src/comedor/ui/` y `src/burra/ui/`: pantallas que solo leen y disparan acciones a través de `aplicacion/index.ts`.
- `src/compartido/`: tema institucional, tipografías autoalojadas y componentes accesibles reutilizables, desacoplados de ambos dominios.

Las reglas estáticas prohíben además que `comedor/` y `burra/` se importen entre sí. En producción se conservan `ui/`, `compartido/` y el núcleo de reglas de `dominio/`, mientras la capa `datos/` y el almacén local de `aplicacion/` se sustituyen por adaptadores hacia las API reales y canales en vivo.

**Matiz técnico sobre PWA en iOS y conducción:** en Safari para iOS, las notificaciones Web Push exigen que el usuario instale la PWA en su pantalla de inicio (iOS 16.4 o superior), y los navegadores móviles limitan la captura continua de GPS cuando la pestaña pasa a segundo plano. Para el estudiante esto no impide consultar mapa ni ETA; para el conductor se mitiga en fase 1 con el teléfono fijo en soporte con cargador y pantalla activa (Wake Lock API), y se resuelve en fase 2 con equipos GPS vehiculares dedicados. Si en una etapa posterior la UNI requiere distribución en tiendas, las mismas API permiten envolver la interfaz sin rehacer el servidor.

#### (b) Servicio central y PostgreSQL como fuente única de verdad del comedor

PostgreSQL actúa como única fuente de verdad del inventario de raciones. El esquema relacional modela servicios diarios, turnos con capacidad, reservas, entregas (digitales y convencionales), ajustes motivados de capacidad y lista de espera. La disponibilidad vigente surge de la operación transaccional del servidor; ninguna pantalla mantiene un conteo paralelo autoritativo.

El caso crítico «dos personas piden la última ración a la vez», que el prototipo solo ilustra de manera secuencial, se resuelve en producción mediante tres mecanismos combinados dentro de transacciones ACID:

1. **Bloqueo de fila o decremento condicional atómico:** cada solicitud de reserva o entrega convencional adquiere bloqueo sobre la fila del servicio y del turno (`SELECT ... FOR UPDATE`) o ejecuta una actualización condicional (`UPDATE ... SET retenidas = retenidas + 1 WHERE disponibles > 0`). Ante solicitudes simultáneas sobre la última ración, PostgreSQL serializa el acceso: la primera transacción confirma y deja el saldo en cero; la segunda comprueba saldo cero y retorna `SIN_CUPO`.
2. **Restricción única `(beneficiario, servicio)`:** un índice único parcial impide a nivel de motor de base de datos que una persona tenga más de una reserva confirmada o entrega registrada en el mismo servicio, sea digital o convencional.
3. **Claves de idempotencia:** toda operación de escritura envía una cabecera `Idempotency-Key` única por intento. Ante reintentos causados por red inestable o doble toque, el servidor devuelve el resultado ya persistido sin volver a descontar cupo.

#### (c) Código QR firmado, lectura de carnet y tolerancia a cortes de red en puerta

El control de acceso en puerta combina rapidez de atención con prevención de fraude y continuidad operativa:

- **Código QR firmado de un solo uso:** al confirmar la reserva, el servidor genera un identificador opaco y lo firma criptográficamente (HMAC-SHA256 o firma asimétrica Ed25519) junto con el identificador del servicio y su expiración, sin incluir datos personales legibles. En puerta, la validación verifica la firma y cambia el estado de `CONFIRMADA` a `ENTREGADA` en una sola transacción; cualquier reescaneo posterior se rechaza con `YA_ENTREGADA` y queda anotado en auditoría.
- **Lector de código de barras del carnet universitario:** la terminal de puerta (tableta o computadora) utiliza un lector USB o Bluetooth configurado como teclado (HID). La pantalla del operador del prototipo ya conserva el campo único enfocado y filtra rebotes consecutivos del mismo código; al pasar el carnet, el sistema consulta la reserva confirmada del servicio en curso o detecta si la ración ya fue entregada.
- **Regla de operación sin conexión en puerta:** antes de abrir la entrega, la terminal descarga en almacenamiento local seguro del navegador (IndexedDB) la lista vigente de reservas confirmadas del servicio (hash de carnet, código de reserva, turno, modalidad y clave pública de verificación del QR). Si cae internet, la interfaz muestra una banda fija de «Modo sin conexión» y aplica tres reglas claras:
  1. Las reservas presentes en la copia local se validan y se marcan localmente como entregadas dentro de una cola persistente (`outbox`) con clave de idempotencia y hora local, lo que impide reutilizar el código en esa misma terminal.
  2. Las atenciones convencionales sin reserva quedan limitadas a un cupo local de contingencia preasignado a esa puerta por la DBU, para no exceder la producción de cocina. Las reservas creadas en el servidor después del corte no constan en la copia local y se atienden según el protocolo de contingencia que apruebe la DBU.
  3. Al restablecerse la red, la cola se sincroniza en orden cronológico. El servidor aplica las entregas pendientes y clasifica cualquier conflicto (por ejemplo, doble consumo entre dos puertas desconectadas entre sí) en un reporte de conciliación para revisión administrativa, sin descartar evidencia.

#### (d) Identidad institucional y padrón de beneficiarios

La integración con los sistemas de la universidad evita duplicar cuentas y contraseñas, sujeta a validación en Fase 0:

- **Inicio de sesión federado (SUPUESTO):** conexión por OpenID Connect (OIDC) o SAML 2.0 con el proveedor de identidad institucional de la UNI. Si dicho proveedor no está habilitado al inicio, se implementa un módulo de acceso transitorio con correo `@uni.pe` y código único detrás de la misma interfaz de autenticación para migrar después sin afectar los servicios de negocio.
- **Padrón en solo lectura (SUPUESTO):** sincronización programada o consulta de solo lectura desde los sistemas académicos y de bienestar de la UNI (API interna, vista autorizada o lote cifrado) para obtener código único, categoría y estado de elegibilidad (habilitado, suspendido o no habilitado). La plataforma nunca escribe en los sistemas académicos de origen.

#### (e) Liberación de reservas no recogidas, lista de espera y avisos

Un planificador de tareas en el servidor ejecuta los cierres y reasignaciones según la hora oficial sincronizada:

- Al concluir un turno más la tolerancia configurada, el proceso vence atómicamente las reservas `CONFIRMADA` sin entrega y libera las raciones al stock común.
- Si existe lista de espera activa, el servidor emite una oferta al siguiente beneficiario en orden con una ventana limitada de aceptación configurable; si expira sin respuesta, la oferta pasa al siguiente en cola o vuelve a disponibilidad abierta conforme a la política de la DBU.
- Los avisos (publicación de menú, confirmación, recordatorio de turno, vencimiento, oferta de lista de espera y raciones liberadas) se despachan mediante cola asíncrona por Web Push (VAPID) y correo institucional, con preferencias administrables por usuario.

#### (f) Telemetría, posicionamiento, ETA y mapas de La Burra UNI

La arquitectura del transporte separa la captura de posición respecto del cálculo de llegadas y de la consulta estudiantil:

- **Captura de posición por etapas:** en fase 1, la PWA del conductor envía coordenadas desde el teléfono fijado en cabina cada 5 a 10 s vía HTTPS autenticado por unidad y viaje. En fase 2, se instalan equipos GPS vehiculares 4G con batería de respaldo y almacenamiento local de tramas ante pérdida temporal de cobertura, mientras la app del conductor queda como respaldo y canal de reporte de fallas.
- **Ingestión y almacenamiento dual:** una pasarela recibe las tramas por HTTPS o MQTT/TCP, valida la identidad del dispositivo y filtra lecturas anómalas. La última posición, sentido, velocidad y marca temporal se guardan en Redis en memoria para absorber consultas masivas sin sobrecargar la base relacional; en paralelo, los recorridos, trazados oficiales, incidencias y avisos se persisten en PostgreSQL con PostGIS (con tablas particionadas por periodo para reportes históricos).
- **Cálculo de ETA:** cada ruta oficial se almacena como geometría lineal en PostGIS con sus paraderos proyectados por distancia acumulada. El motor proyecta la posición recibida sobre el trazado vigente en el sentido activo (`ST_LineLocatePoint`), identifica los paraderos pendientes y estima el tiempo restante con las velocidades de cada tramo (valores de referencia calibrados al inicio y promedios históricos por tramo y franja horaria conforme se acumulan viajes reales).
- **Difusión en vivo y mapas base:** el servidor transmite posiciones y avisos a los clientes conectados mediante Server-Sent Events (SSE) sobre HTTPS estándar (o WebSocket si se requiere bidireccionalidad), coordinado con Redis Pub/Sub entre instancias. El mapa utiliza Leaflet con teselas de OpenStreetMap provistas por una instancia propia para Lima o por un proveedor gestionado con acuerdo de servicio; ante fallas de carga, el cliente conserva el fondo neutro con trazado, paraderos y buses visibles.
- **Reglas de «sin señal» y retraso:** un evaluador periódico en servidor aplica las mismas reglas validadas en el prototipo. Si una unidad con viaje activo supera 120 s (configurable) sin transmitir, su estado mostrado pasa a `SIN_SENAL` sin borrar su última posición conocida y alerta a Transporte. El estado `RETRASADO` se activa por reporte operativo o cuando el avance real cae bajo el umbral esperado del tramo.

#### (g) Transversales, despliegue y cumplimiento de la Ley N.° 29733

- **Roles y permisos (RBAC):** autorización verificada en el servidor para cada perfil (beneficiario, operador de puerta, administrador del comedor, conductor, coordinador de Transporte y administrador institucional).
- **Bitácora de auditoría:** registro de solo anexado con actor, marca de tiempo sincronizada por NTP, acción, entidad afectada, valores previo y nuevo, y motivo obligatorio en ajustes manuales.
- **Copias de seguridad:** respaldo diario completo de PostgreSQL más archivado continuo de registros de transacciones (WAL) para recuperación a un punto en el tiempo, almacenado en ubicación independiente y validado mediante pruebas periódicas de restauración.
- **Observabilidad:** registros estructurados en JSON con identificador de traza, métricas operativas (latencia, errores, reservas por segundo, antigüedad de telemetría GPS) y alertas automáticas previas a horas punta.
- **Pruebas automatizadas:** el prototipo incluye 40 archivos de pruebas unitarias y de componentes en Vitest (dominio, aplicación y compartido) más baterías automatizadas en navegador sobre múltiples resoluciones y escenarios degradados. La implementación real suma pruebas de integración contra PostgreSQL y Redis, pruebas de carga y concurrencia en hora punta y verificación de seguridad.
- **Despliegue flexible:** servicios empaquetados en contenedores replicables para operar tanto en nube pública con región sudamericana de baja latencia (por ejemplo, São Paulo) como en infraestructura propia de la UNI, según decida la universidad.
- **Ley N.° 29733 (Protección de Datos Personales):** el diseño aplica minimización de atributos (solo código institucional, categoría y movimientos operativos), limitación de finalidad y resguardo técnico. La ubicación personal del estudiante, si se activa en el mapa para ubicarse respecto del paradero, se procesa solo en el dispositivo y nunca se envía ni guarda en el servidor. Los registros nominados de consumo y auditoría se conservan durante el plazo que fije la UNI, tras el cual se anonimizan para retener únicamente estadísticas agregadas; los recorridos vehiculares (activos institucionales) se conservan según política operativa (referencia de 2 años en requerimientos).

---

## 5. Requisitos no funcionales y cómo se cumplen

| Atributo | Meta de referencia | Cumplimiento arquitectónico |
|---|---|---|
| Concurrencia en hora punta | Picos de reserva y puerta al mediodía en Comedor; meta referencial de hasta 5 000 usuarios simultáneos en La Burra (RNF-04, sujeta a validación). | Nodos API sin estado detrás de balanceador; lecturas de menú, disponibilidad y posiciones en caché Redis; escrituras de Comedor serializadas por fila en PostgreSQL con pool de conexiones; difusión SSE/WebSocket vía Redis Pub/Sub. |
| Disponibilidad | 99,5 % mensual en horarios de servicio (RNF-002 Comedor y RNF-03 La Burra), según infraestructura contratada. | Mínimo dos instancias activas por servicio, base de datos con respaldo automatizado, actualizaciones sin corte y mantenimientos fuera de franjas de comedor y transporte. |
| Tiempos de respuesta | Operaciones comunes del comedor < 3 s (RNF-001); validación en puerta < 500 ms en operación normal; posición GPS visible < 10 s (RNF-01); alertas < 60 s (RNF-02); mapa < 5 MB/h (RNF-06). | Índices relacionales sobre `(servicio_id, beneficiario_id)` y códigos de reserva; mensajes incrementales compactos sin reenviar polilíneas; compresión HTTP y caché de activos PWA. |
| Seguridad | Cifrado en tránsito y en reposo, mínimo privilegio, códigos no falsificables y auditoría (RNF-003, RNF-005, RNF-006, RNF-08). | TLS 1.3 obligatorio, cifrado de volúmenes y respaldos, sesiones de vida corta, firma criptográfica de QR de un solo uso, limitación de tasa (rate limiting), validación estricta de entradas y gestión aislada de secretos. |
| Accesibilidad y usabilidad | WCAG 2.1 nivel AA; consulta del próximo bus en máximo 2 toques (RNF-010, RNF-10). | Herencia del sistema de diseño del prototipo: contrastes verificados (> 4,5:1 en texto y > 3:1 en controles), objetivos táctiles ≥ 44 px (≥ 48 px en puerta), foco visible, señalización con texto e icono además del color y respeto a `prefers-reduced-motion`. |
| Operación sin conexión | Continuidad del reparto en puerta ante cortes de red (RNF-011) y consulta básica de rutas sin señal (RNF-07). | En Comedor: caché cifrada de reservas vigentes en IndexedDB, validación offline con marca local, tope de contingencia para atención convencional y cola idempotente conciliada al reconectar. En La Burra: rutas y horarios en Service Worker, mapa degradado sin teselas y búfer interno en GPS de fase 2. |

---

## 6. Integraciones y supuestos por validar con la UNI

Cada punto siguiente constituye un supuesto técnico u operativo que debe confirmarse con la UNI durante la Fase 0, dado que no figura definido en la documentación de fuentes.

1. **SUPUESTO:** Proveedor de identidad institucional. Se asume que la oficina de tecnologías de la UNI puede habilitar inicio de sesión federado (OIDC o SAML 2.0) ligado a las cuentas institucionales (`@uni.pe` o código único); de no existir, se acordará un mecanismo transitorio de activación controlada.
2. **SUPUESTO:** Padrón de beneficiarios y formato del carnet. Se asume acceso en solo lectura al padrón de estudiantes, docentes y personal elegibles desde los sistemas académicos y la DBU, junto con la especificación oficial del código de barras del carnet universitario (el formato de 8 dígitos y 1 letra usado en el prototipo es una convención no confirmada).
3. **SUPUESTO:** Volúmenes y reglas operativas del comedor. Se asume que la DBU confirmará las capacidades reales de desayuno, almuerzo y cena, horarios de apertura y cierre de reservas, duración de turnos, tolerancia de no-show, orden de reasignación de raciones liberadas, cupos de modalidad para llevar y eventuales reglas ante inasistencias reiteradas. Las cantidades del prototipo (500 almuerzos, 300 desayunos, 400 cenas) son ficticias.
4. **SUPUESTO:** Equipamiento y conectividad en puertas del comedor. Se asume disponibilidad de energía eléctrica y red cableada o Wi-Fi en los puntos de atención, y definición institucional sobre cuántos accesos operarán en paralelo y si las tabletas y lectores de código de barras HID serán provistos por la UNI o incluidos en la cotización.
5. **SUPUESTO:** Regla de contingencia sin internet. Se asume aprobación formal de la DBU sobre el cupo máximo local de atención convencional durante cortes de red y el procedimiento administrativo ante eventuales duplicados detectados en la conciliación posterior.
6. **SUPUESTO:** Trazados oficiales, paraderos, horarios y flota de La Burra. Se asume que la Oficina de Transporte entregará el inventario vigente de buses y conductores, las coordenadas exactas de todos los paraderos (incluida la ubicación real de la Puerta 5 UNI), las avenidas autorizadas de ida y retorno y los horarios oficiales de mañana y noche.
7. **SUPUESTO:** Hardware GPS y conectividad celular. Se asume que la UNI confirmará si existen rastreadores GPS ya instalados (marca, protocolo y propiedad de datos) o si se iniciará con teléfonos de conductores en fase 1 y adquisición o alquiler de equipos GPS 4G con chips M2M en fase 2.
8. **SUPUESTO:** Modalidad de alojamiento y administración. Se asume que la universidad decidirá entre despliegue en nube pública en región cercana o en infraestructura propia de la UNI, con definición de dominios, certificados TLS, ventanas de mantenimiento y equipo responsable de soporte.
9. **SUPUESTO:** Correo institucional y canales externos. Se asume autorización de la oficina de tecnologías para enviar correos transaccionales desde un subdominio institucional verificado (SPF/DKIM) y definición posterior sobre la conveniencia de habilitar réplicas hacia redes sociales.
10. **SUPUESTO:** Titularidad y plazos bajo la Ley N.° 29733. Se asume que la UNI, como titular del banco de datos personales, aprobará las políticas de privacidad, los plazos de conservación y anonimización de consumos y bitácoras, y los perfiles con facultad de auditoría.

---

## 7. Riesgos y mitigaciones

| Riesgo | Sistema | Impacto | Mitigación |
|---|---|---|---|
| Sobreasignación o doble entrega en hora punta | Comedor | Quiebre de stock y desconfianza en las reservas | Transacciones ACID con bloqueo de fila o decremento condicional, índice único `(beneficiario, servicio)`, idempotencia y pruebas de carga previas. |
| Caída de red o energía durante la entrega en puerta | Comedor | Congestión en el ingreso y pérdida de control | Caché local de reservas en la terminal, cola offline idempotente, tope local de atención convencional, baterías/UPS y conciliación automática. |
| Demora en habilitar integraciones con sistemas UNI | Ambos | Retraso en el inicio del piloto | Desacoplar identidad y padrón tras adaptadores estándar; iniciar el piloto con padrón autorizado cargado por lote y migrar luego a sincronización automática. |
| Baja adopción inicial de la reserva digital | Comedor | Persistencia de colas físicas y registros incompletos | Mantener atención convencional sobre el mismo stock único, difusión en campus, registro asistido y seguimiento diario del indicador de adopción. |
| Apagado o descarga del teléfono del conductor en fase 1 | La Burra | Posición detenida o información engañosa en el mapa | Soporte con cargador en cabina, regla automática de «sin señal» a los 120 s visible para todos, capacitación y migración a GPS vehicular 4G en fase 2. |
| Restricciones de PWA en iOS (Web Push y segundo plano) | Ambos | Menor recepción de avisos si el usuario no instala la PWA | Guía de instalación en dos pasos dentro de la web, respaldo por correo para alertas críticas y uso de GPS dedicado en los buses en fase 2. |
| Saturación o bloqueo de teselas de mapas gratuitos | La Burra | Mapa base en blanco durante picos de consulta | Usar proveedor gestionado con cuota garantizada o servidor propio de teselas OSM para Lima; mantener fondo neutro con trazado y buses visibles. |
| Desfase entre rutas u horarios reales y configurados | La Burra | Errores de ETA y reclamos de estudiantes | Validación en campo en Fase 0, edición versionada desde el panel de Transporte y ajuste progresivo del ETA con velocidades históricas reales. |
| Exposición indebida de datos personales | Ambos | Incumplimiento de la Ley N.° 29733 | Minimización de atributos, no almacenamiento de ubicación del estudiante en servidor, QR opaco firmado, cifrado y control estricto de auditoría. |
| Retrasos en compra pública de lectores o equipos GPS | Ambos | Bloqueo del arranque si el software depende de hardware nuevo | Piloto operativo con equipamiento mínimo (lectura estándar en una puerta y teléfono en cabina en una ruta) mientras tramita la adquisición de fase 2. |

---

## 8. Plan por fases y componentes a cotizar

### 8.1 Plan de implementación por fases

#### Fase 0: Levantamiento técnico, operativo y validación de supuestos
- **Plazo y costo:** `[por definir en la cotización]`.
- **Entregables:** acta de reglas operativas validadas por la DBU y la Oficina de Transporte; especificación técnica de integración con la oficina de tecnologías de la UNI; geometrías oficiales de rutas y paraderos; arquitectura de despliegue y política de privacidad bajo Ley N.° 29733 aprobadas.
- **Criterios de aceptación:** conformidad escrita de las tres áreas institucionales sobre los 10 supuestos de la sección 6 y aprobación del diseño físico de datos e infraestructura.

#### Fase 1: Piloto controlado (un servicio del comedor y una ruta de La Burra)
- **Plazo y costo:** `[por definir en la cotización]`.
- **Alcance:** puesta en producción acotada a un servicio del comedor (por ejemplo, almuerzo) y una ruta de La Burra (por ejemplo, San Juan de Lurigancho, con aplicación del conductor en cabina). Incluye PWA adaptada, servicios centrales de ambos sistemas, PostgreSQL con PostGIS, Redis, validación en puerta con lector HID y QR firmado, modo sin conexión, vencimiento automático, lista de espera, Web Push y correo, auditoría y monitoreo.
- **Entregables:** plataforma instalada en el entorno aprobado; manuales de operación; capacitación a operadores, administradores, conductores y Transporte; informe de operación y conciliación del piloto.
- **Criterios de aceptación:**
  1. Prueba de concurrencia superada: ráfagas simultáneas sobre la última ración confirman exactamente una reserva y rechazan las demás con `SIN_CUPO`.
  2. Conciliación diaria exacta en el comedor (`planificadas + ajustes = disponibles + retenidas + entregadas`) con entregas digitales y convencionales.
  3. Simulacro de corte de red en puerta superado sin pérdida de registros y con conciliación automática al reconectar.
  4. En la ruta piloto de La Burra, posiciones visibles en menos de 10 s bajo cobertura móvil normal, detección automática de «sin señal» tras 120 s y alertas de falla entregadas en menos de 60 s.
  5. Trazabilidad completa verificable en la bitácora de auditoría.

#### Fase 2: Ampliación operativa completa
- **Plazo y costo:** `[por definir en la cotización]`.
- **Alcance:** extensión a los tres servicios del comedor (desayuno, almuerzo y cena) en todas las puertas de atención; incorporación de las cuatro rutas principales de La Burra (y rutas adicionales aprobadas) en mañana y noche; instalación de equipos GPS 4G dedicados en la flota; activación de integración productiva con identidad y padrón institucional según lo acordado en Fase 0.
- **Entregables:** cobertura completa de ambos sistemas en producción; flota equipada y verificada con telemetría GPS dedicada; tableros de seguimiento de adopción y puntualidad; pruebas documentadas de restauración de respaldos.
- **Criterios de aceptación:** disponibilidad medida ≥ 99,5 % en horarios operativos, conciliación sin brechas en todos los servicios del comedor, transmisión estable de toda la flota equipada y restauración verificada de copias de seguridad.

#### Fase 3: Consolidación y extensiones evolutivas
- **Plazo y costo:** `[por definir en la cotización]`.
- **Alcance:** calibración del motor de ETA mediante velocidades históricas por tramo y franja horaria; reportes históricos de población habitual y ocasional, tasas de no-show, adopción digital y puntualidad; evaluación e implementación priorizada de módulos diferidos de los requerimientos (inventario y recetas de cocina, mantenimiento vehicular, abordaje QR, botón SOS integrado, pantallas en campus o réplica a redes).
- **Entregables:** motor de ETA calibrado con histórico; módulo de reportes gerenciales exportables; documentación técnica final y plan de soporte evolutivo.
- **Criterios de aceptación:** mejora verificable en la precisión del ETA frente a la línea base de la Fase 1, validación de reportes por DBU y Oficina de Transporte, y cierre formal de transferencia documental.

### 8.2 Componentes a cotizar

| Componente | Descripción técnica | Fase | Monto y plazo |
|---|---|---|---|
| Levantamiento y diseño detallado | Talleres con DBU, Transporte y TI UNI; cierre de supuestos, levantamiento geoespacial y diseño físico | Fase 0 | `[por definir en la cotización]` |
| Adaptación de PWA sobre base existente | Integración de clientes API/SSE, Service Worker, instalación móvil, modo contingencia en puerta y autenticación | Fase 1 | `[por definir en la cotización]` |
| Servicio central Comedor UNI | API REST, transacciones de stock único, firma y validación de QR/carnet, conciliación offline, vencimientos, lista de espera y auditoría | Fase 1 | `[por definir en la cotización]` |
| Servicio central La Burra UNI | Pasarela HTTP/MQTT, estado vivo en Redis, persistencia PostGIS, proyección y ETA, gestión de incidencias/avisos y SSE/WebSocket | Fase 1 y 2 | `[por definir en la cotización]` |
| Conectores de identidad y padrón UNI | Integración OIDC/SAML y sincronización de solo lectura con sistemas académicos y de bienestar | Fase 1 o 2 | `[por definir en la cotización]` |
| Servicio de notificaciones | Envío asíncrono por Web Push (VAPID) y correo institucional con preferencias | Fase 1 | `[por definir en la cotización]` |
| Infraestructura y alojamiento | Contenedores, balanceador/WAF, PostgreSQL con PostGIS, Redis, respaldos y observabilidad (nube o infraestructura UNI) | Fase 1 a 3 | `[por definir en la cotización]` |
| Teselas de mapas OpenStreetMap | Servidor propio de teselas para Lima o suscripción gestionada con cuota garantizada | Fase 1 a 3 | `[por definir en la cotización]` |
| Hardware de puerta Comedor (opcional) | Lectores de código de barras USB/Bluetooth HID y tabletas o terminales para puntos de control | Fase 1 y 2 | `[por definir en la cotización]` |
| Hardware GPS vehicular y datos M2M | Rastreadores GPS 4G con batería de respaldo, instalación en unidades y planes de datos M2M | Fase 2 | `[por definir en la cotización]` |
| Aseguramiento de calidad y seguridad | Pruebas de integración, concurrencia, carga en hora punta, seguridad y restauración de respaldos | Fase 1 y 2 | `[por definir en la cotización]` |
| Capacitación, despliegue y soporte | Talleres por rol, manuales, acompañamiento en piloto y soporte posproducción | Fase 1 a 3 | `[por definir en la cotización]` |
| Módulos diferidos (opcionales) | Inventario/recetas de cocina, predicción de demanda, mantenimiento de flota, abordaje QR, SOS integrado, pantallas en campus o réplica a redes | Fase 3 o posterior | `[por definir en la cotización]` |

---

## 9. Glosario breve

- **Aplicación web progresiva (PWA):** aplicación web accesible desde el navegador que puede instalarse en el dispositivo, operar parcialmente con recursos en caché y recibir notificaciones web sin tiendas de aplicaciones.
- **Atención convencional:** entrega de ración registrada por el operador en puerta para un beneficiario sin reserva digital previa; descuenta del mismo stock único central.
- **Carnet:** credencial universitaria cuyo código de barras identifica el código único del estudiante para validar su reserva o atención excepcional en puerta.
- **Clave de idempotencia:** identificador único enviado por el cliente en cada intento de escritura para evitar que los reintentos por red inestable ejecuten dos veces la misma operación.
- **Código de reserva (QR):** código bidimensional firmado criptográficamente y de un solo uso generado al confirmarse una reserva del comedor.
- **Estado mostrado:** estado calculado dinámicamente a partir de reglas y marcas de tiempo (como «Completo» o «Sin señal»), sin sobrescribir el estado base persistido.
- **ETA (Tiempo Estimado de Llegada):** estimación en minutos hasta la llegada del próximo bus a un paradero, obtenida al proyectar su ubicación sobre el trazado oficial de la ruta.
- **Intención de consumo:** registro previo de interés en un servicio del comedor que aporta señal de demanda sin retener ni garantizar ración.
- **No-show (reserva no recogida):** reserva confirmada cuyo plazo de recojo más la tolerancia venció sin entrega validada, lo que habilita la liberación de la ración.
- **PostGIS:** extensión espacial de PostgreSQL empleada para almacenar y consultar geometrías de rutas, paraderos y recorridos históricos.
- **Ración disponible / retenida / entregada / liberada:** estados contables del stock único: disponible (asignable), retenida (asignada a reserva confirmada), entregada (servida por canal digital o convencional) y liberada (devuelta al inventario por cancelación o vencimiento).
- **RBAC (Control de Acceso Basado en Roles):** esquema de seguridad que restringe cada acción al rol institucional autorizado.
- **SSE (Server-Sent Events):** protocolo sobre HTTPS para enviar actualizaciones continuas en vivo desde el servidor hacia los clientes conectados.
- **Stock único:** conteo central de raciones compartido simultáneamente por reservas digitales, modalidad para llevar y atención convencional.
- **Transacción atómica:** conjunto indivisible de lecturas y escrituras en base de datos que se completa íntegramente o se revierte para preservar la consistencia ante solicitudes concurrentes.
