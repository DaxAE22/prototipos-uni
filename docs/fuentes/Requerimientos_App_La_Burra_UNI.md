# Requerimientos — App La Burra UNI

21 de noviembre de 2026

## Resumen ejecutivo

La app La Burra UNI reúne en un solo lugar la ubicación en vivo de cada bus, sus rutas, horarios y avisos de fallas, que hoy están repartidos entre Facebook y grupos de WhatsApp. El estudiante abre la app, elige su ruta y ve dónde está el bus, cuánto falta para que llegue a su paradero y si hay alguna incidencia.

**Objetivos del proyecto**

1. **Una sola fuente oficial**: rutas, horarios, avisos y cambios publicados solo desde la app; Facebook y WhatsApp pasan a replicar, no a originar.
2. **Bus en tiempo real**: posición GPS cada 5 a 10 segundos y tiempo estimado de llegada (ETA) por paradero.
3. **Alertas inmediatas**: si un bus se malogra, se desvía o se cancela, todos los suscritos a esa ruta reciben un aviso push en menos de 1 minuto.
4. **Todo registrado**: cada viaje, incidencia, falla mecánica y abordaje queda guardado para gestión y reportes.

**Alcance**: app móvil para estudiantes (Android y iOS), app para conductores, panel web para la oficina de transporte de la UNI y GPS instalado en cada unidad.

## Diagnóstico de la situación actual

El servicio funciona, pero la información vive en varios canales que nadie integra, y el estudiante no sabe dónde está el bus ni si viene. Lo que se conoce del servicio:

- **Qué es**: la página [La Burra UNI](https://www.facebook.com/BurraUNI/) lo presenta como el servicio de bus que moviliza a estudiantes, trabajadores y público; los avisos de fin de servicio por conos se publican allí.
- **Rutas a los conos**: según la [UNI](https://portal.uni.edu.pe/index.php/rss/item/6669-renuevan-flota-vehicular-de-la-uni-a-ecoamigable-para-cubrir-nuevas-rutas), Carabayllo (Lima Norte), Villa El Salvador (sur), San Juan de Lurigancho (este) y Puente Piedra, con recojo y retorno en turnos de mañana y noche.
- **Flota**: con la renovación iniciada en 2024, 8 buses urbanos y un minibús interprovincial de 32 plazas; los buses nuevos llevan 50 sentados y 30 de pie, a GNV.
- **Fallas mecánicas**: la flota anterior era de 2010; las averías se avisan de forma informal.
- **Paros de transportistas**: la UNI emite comunicados en su gaceta cuando hay paros, otro aviso que hoy no llega por el mismo canal que las rutas.

| Problema hoy | Consecuencia para el estudiante | Lo que resuelve la app |
| --- | --- | --- |
| Rutas y horarios en grupos de Facebook y WhatsApp separados | No sabe cuál es la versión vigente | Rutas y horarios oficiales en la app, versionados |
| No hay ubicación del bus | Espera en el paradero sin saber si el bus ya pasó | Mapa en vivo + ETA por paradero |
| Fallas avisadas tarde por WhatsApp | Pierde el bus o llega tarde a clase | Alerta push automática a los suscritos de la ruta |
| Mensajes que se pierden entre cientos de chats | Avisos importantes no se leen | Bandeja de avisos con prioridad y confirmación de lectura |
| Sin registro de viajes ni incidencias | La UNI no puede medir ni mejorar | Historial y reportes en el panel web |

La página de Facebook no permite lectura automática, así que el número de grupos de WhatsApp, sus administradores y los horarios exactos deben confirmarse con la oficina de transporte.

## Benchmark: mejores apps de movilidad estudiantil

Las apps líderes coinciden en cuatro cosas: bus en vivo, ETA, alertas push y datos para el operador; la app de La Burra debe tener las cuatro desde el MVP.

| App | Dónde se usa | Lo mejor que tiene | Qué tomamos |
| --- | --- | --- | --- |
| [Passio GO](https://safety-security.uchicago.edu/news-alerts/2024-03-21-passio-go-for-ugo-shuttle-tracking) | U. de Chicago, U. de Rochester | Mapa de rutas, horarios, ETA y alertas de desvíos o retrasos por banner y push; elegir solo tu ruta | Alertas por ruta suscrita y filtro "mis rutas" |
| [TransLoc](https://transloc.com/campus/) | Muchas universidades de EE. UU. | Rastreo en vivo, viajes a demanda (Safe Ride), panel de datos para el operador; pantallas en edificios | Panel de gestión y pantalla del campus con próximos buses |
| [DoubleMap](https://sjsu.edu/parking/apps/doublemap.php) | San José State, Indiana U. | ETA por paradero y solo muestra rutas en servicio | Ocultar rutas fuera de turno para no confundir |
| [Tori Bus](https://apps.apple.com/app/id6756631466) | U. Nacional Toribio Rodríguez de Mendoza (Perú) | Rastreo en vivo, QR para registrar el abordaje, aviso cuando el bus está cerca, historial de viajes | Abordaje por QR con carné UNI e historial |
| Citymapper | U. de Chicago (2026) | Integra bus universitario con transporte público | Conexión con Metropolitano y corredores (fase 3) |

Lecciones de los fracasos: en Chicago, las [reseñas de Passio GO fueron negativas](https://chicagomaroon.com/x66p) por datos poco fiables y falta de integración con buses públicos, y la universidad terminó sumando Citymapper tras una encuesta de insatisfacción. Por eso la app debe priorizar un GPS confiable y un indicador de "última señal hace X s", y no solo funciones.

Función diferencial sugerida en otros proyectos: indicador de ocupación del bus (lleno / con espacio), que ya prueba la Universidad de Pamplona.

## Actores y perfiles de usuario

Cinco perfiles usan el sistema; cada uno ve solo lo que necesita.

| Perfil | Quién es | Qué hace en el sistema | Canal |
| --- | --- | --- | --- |
| Estudiante | Alumno UNI con carné vigente | Ve buses en vivo, suscribe rutas, recibe alertas, registra abordaje, reporta incidencias | App móvil |
| Trabajador / docente | Personal UNI que usa La Burra | Igual que el estudiante, con su código de personal | App móvil |
| Conductor | Chofer asignado a una unidad | Inicia y cierra el viaje, marca paraderos, reporta falla con un botón | App conductor (tablet o celular fijo) |
| Coordinador de transporte | Oficina de transporte UNI | Publica avisos, asigna buses y conductores, gestiona incidencias, ve el mapa de toda la flota | Panel web |
| Administrador / mantenimiento | Responsable de flota | Registra mantenimientos, revisiones técnicas, SOAT, kilometraje; saca reportes | Panel web |

## Requerimientos funcionales

Son 9 módulos; la prioridad indica qué entra en el MVP (Alta) y qué llega después.

### M1. Acceso y perfil

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-01 | Registro e inicio de sesión con correo institucional @uni.pe (o código UNI + DNI) | Alta |
| RF-02 | Perfil con facultad, ruta habitual y paradero favorito | Alta |
| RF-03 | Carné digital con código QR para abordar | Media |
| RF-04 | Roles: estudiante, personal, conductor, coordinador, administrador | Alta |

### M2. Mapa en tiempo real

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-05 | Mapa con la posición de cada bus en servicio, actualizada cada 5 a 10 s | Alta |
| RF-06 | Icono del bus con número de unidad, ruta, sentido (ida al campus / retorno) y estado (en ruta, detenido, averiado) | Alta |
| RF-07 | Indicador "última señal hace X s"; si pasa de 2 min, el bus se muestra en gris como "sin señal" | Alta |
| RF-08 | Mostrar solo rutas en servicio según el turno; las demás, ocultas | Alta |
| RF-09 | Trazado de la ruta y paraderos sobre el mapa, con la ubicación del usuario | Alta |
| RF-10 | Seguir un bus: la cámara acompaña a la unidad elegida | Media |

### M3. Rutas, paraderos y horarios

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-11 | Catálogo de rutas oficiales (Carabayllo, Villa El Salvador, San Juan de Lurigancho, Puente Piedra y las que se agreguen) | Alta |
| RF-12 | Lista de paraderos por ruta con referencia y foto | Alta |
| RF-13 | Horarios por turno (mañana / noche) y calendario académico (sin servicio en feriados y vacaciones) | Alta |
| RF-14 | Historial de cambios de ruta u horario con fecha de vigencia | Media |
| RF-15 | Funciona sin internet: última versión de rutas y horarios guardada en el teléfono | Media |

### M4. Tiempo estimado de llegada (ETA)

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-16 | ETA del próximo bus a cada paradero, recalculado con la posición real y el tráfico | Alta |
| RF-17 | Aviso "el bus está a 10 / 5 min de tu paradero" configurable | Alta |
| RF-18 | Aviso "el bus ya pasó tu paradero" | Media |

### M5. Alertas e incidencias

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-19 | Botón de "falla mecánica" en la app del conductor: un toque marca el bus como averiado, guarda la ubicación y notifica a coordinación y a los suscritos de la ruta | Alta |
| RF-20 | Tipos de incidencia: falla mecánica, llanta, accidente, desvío, tráfico, retraso, cancelación, paro de transportistas, emergencia | Alta |
| RF-21 | Coordinación confirma la incidencia, indica bus de reemplazo y hora estimada; la alerta se actualiza para todos | Alta |
| RF-22 | Avisos generales del servicio (fin de servicio por ciclo, cambios, comunicados de paro) con prioridad normal / urgente | Alta |
| RF-23 | Botón de pánico (SOS) del conductor que envía ubicación a coordinación y seguridad UNI | Alta |
| RF-24 | Detección automática: bus detenido más de 10 min fuera de paradero o fuera de su ruta (geocerca) genera alerta a coordinación | Media |
| RF-25 | El estudiante puede reportar algo (bus no pasó, bus lleno, conducta) con foto; coordinación lo revisa | Media |

### M6. Abordaje y ocupación

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-26 | Registro de abordaje escaneando el QR del carné digital (o QR del bus) | Media |
| RF-27 | Indicador de ocupación: con espacio / casi lleno / lleno, según abordajes o marcado por el conductor (capacidad 80: 50 sentados y 30 de pie) | Media |
| RF-28 | Historial de viajes del usuario | Baja |

### M7. App del conductor

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-29 | Inicio de viaje: elige unidad y ruta; empieza a transmitir GPS (respaldo si falla el GPS de la unidad) | Alta |
| RF-30 | Checklist previo a la salida (llantas, luces, frenos, combustible/GNV) | Media |
| RF-31 | Botones grandes, uso mínimo mientras maneja; alertas por voz | Alta |
| RF-32 | Cierre del viaje con kilometraje y observaciones | Media |

### M8. Panel web de gestión

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-33 | Mapa de toda la flota en vivo con estado de cada unidad | Alta |
| RF-34 | CRUD de rutas, paraderos, horarios, buses y conductores | Alta |
| RF-35 | Publicar avisos y gestionar incidencias de inicio a cierre | Alta |
| RF-36 | Registro de mantenimiento: preventivo y correctivo, repuestos, costos, próxima revisión, SOAT y revisión técnica con alertas de vencimiento | Media |
| RF-37 | Reportes: puntualidad por ruta, viajes, pasajeros por turno, fallas por unidad, tiempo de respuesta a incidencias | Media |
| RF-38 | Pantalla "próximos buses" para televisores en el campus (puerta principal, comedor) | Baja |

### M9. Comunicación y canales

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-39 | Cada aviso publicado en la app se replica automáticamente a la página de Facebook y a un canal de WhatsApp oficial con enlace a la app | Media |
| RF-40 | Encuesta breve de satisfacción tras el viaje (1 a 5 estrellas) | Baja |
| RF-41 | Preguntas frecuentes y contacto de la oficina de transporte | Baja |

## Requerimientos no funcionales

| ID | Atributo | Requerimiento |
| --- | --- | --- |
| RNF-01 | Latencia | Posición del bus visible en la app en menos de 10 s desde que se captura |
| RNF-02 | Alertas | Push de falla o cancelación entregada en menos de 60 s |
| RNF-03 | Disponibilidad | 99,5 % en horario de servicio (turnos mañana y noche) |
| RNF-04 | Escalabilidad | Soportar 5 000 usuarios simultáneos en hora punta sin degradarse |
| RNF-05 | Plataformas | Android 9+ e iOS 15+; panel web en Chrome, Edge y Firefox |
| RNF-06 | Consumo | App del estudiante con poco consumo de datos (menos de 5 MB por hora de mapa abierto) y batería |
| RNF-07 | Conectividad | Funcionamiento degradado sin internet: rutas y horarios guardados; GPS del bus almacena y reenvía posiciones si pierde señal |
| RNF-08 | Seguridad | HTTPS/TLS, autenticación con token, roles con permisos mínimos, registro de auditoría en el panel |
| RNF-09 | Privacidad | Cumplir la Ley 29733 de Protección de Datos Personales; la ubicación del estudiante no se guarda en el servidor; consentimiento explícito |
| RNF-10 | Usabilidad | Ver el próximo bus de su ruta en 2 toques o menos; modo oscuro; diseño accesible (WCAG 2.1 AA) |
| RNF-11 | Retención | Historial de recorridos e incidencias guardado al menos 2 años para reportes |
| RNF-12 | Mantenibilidad | API documentada (OpenAPI), integración futura con sistemas UNI (matrícula, correo) |

## Hardware GPS y arquitectura propuesta

Cada bus lleva un GPS vehicular con chip 4G; el servidor calcula ETA y alertas y las reparte a la app, al panel y a las redes.

```mermaid
flowchart LR
    GPS["GPS en cada bus<br/>posición cada 5-10 s (4G)"] --> ING
    COND["App del conductor<br/>falla, SOS, inicio de viaje"] --> MOT
    subgraph NUBE["Servidor en la nube"]
        ING["Ingesta GPS<br/>recibe y valida posiciones"] --> MOT["Motor de ETA y alertas<br/>calcula llegadas y avisa"]
        MOT --> BD["Base de datos<br/>viajes, fallas, historial"]
    end
    MOT --> EST["App del estudiante<br/>mapa en vivo, ETA, push"]
    MOT --> PAN["Panel web UNI<br/>flota, avisos, reportes"]
    MOT --> RED["Facebook y WhatsApp<br/>réplica de avisos oficiales"]
```

El celular del conductor sirve de respaldo si el equipo GPS pierde señal; Facebook y WhatsApp solo reciben copia de lo publicado en la app.

| Componente | Opción recomendada | Notas |
| --- | --- | --- |
| GPS vehicular | Rastreador con 4G, batería de respaldo, entrada de encendido y botón SOS (tipo Teltonika o similar) | Uno por bus (8 urbanos + 1 minibús); plan de datos M2M |
| Respaldo | App del conductor transmitiendo con el GPS del celular | Se activa si el equipo deja de reportar |
| Sensor opcional | Contador de pasajeros en puerta | Fase 3, para ocupación exacta |
| Apps móviles | Flutter o React Native (una base para Android e iOS) | Mapas con Google Maps u OpenStreetMap |
| Backend | API + WebSockets para tiempo real; cola de mensajes para posiciones | Nube (AWS, GCP o Azure) |
| Base de datos | PostgreSQL con PostGIS (rutas, geocercas) + base de series de tiempo para posiciones | Copias diarias |
| Notificaciones | Firebase Cloud Messaging; API de WhatsApp Business para el canal oficial | Push segmentado por ruta |

## Fases, métricas y riesgos

El MVP entra en 10 a 12 semanas con una ruta piloto; las fases siguientes agregan abordaje, mantenimiento e integraciones.

1. **Fase 0, Levantamiento (2 semanas)**: reunión con la oficina de transporte, inventario de buses y conductores, rutas y paraderos georreferenciados, revisión de los grupos de WhatsApp actuales.
2. **Fase 1, MVP (8 a 10 semanas)**: GPS en las unidades, mapa en vivo, rutas y horarios, ETA, botón de falla y SOS, avisos push, panel web básico. Piloto en una ruta (por ejemplo, San Juan de Lurigancho) y luego las cuatro.
3. **Fase 2, Operación (6 semanas)**: QR de abordaje, ocupación, módulo de mantenimiento, reportes, réplica automática a Facebook y WhatsApp.
4. **Fase 3, Integración (continua)**: pantallas en el campus, conexión con transporte público de Lima, detección automática de anomalías, ETA con historial.

**Métricas de éxito (primer ciclo)**

| Métrica | Meta |
| --- | --- |
| Usuarios de La Burra con la app instalada | 70 % |
| Viajes con GPS transmitiendo todo el recorrido | 95 % |
| Error medio del ETA | Menos de 3 min |
| Tiempo desde la falla hasta la alerta a estudiantes | Menos de 2 min |
| Avisos publicados primero en la app y no en WhatsApp | 100 % |
| Satisfacción promedio | 4 de 5 o más |

**Riesgos**

| Riesgo | Mitigación |
| --- | --- |
| Los estudiantes siguen usando solo WhatsApp | Publicar en WhatsApp solo el enlace a la app; lanzamiento con delegados y TEUNI |
| GPS sin señal o apagado | Doble fuente (equipo + celular del conductor) e indicador "sin señal" |
| Conductores no usan la app | App de un solo toque, capacitación, inicio de viaje automático al encender el motor |
| Presupuesto y compras públicas lentas | Piloto con pocas unidades; comparar compra frente a alquiler de GPS |
| Robo de buses o seguridad del conductor | Botón SOS y geocercas; no publicar la posición en abierto, solo a usuarios UNI |

**Preguntas abiertas**: cuántos grupos de WhatsApp hay y quién los administra; horarios exactos por turno; si la UNI ya tiene GPS en alguna unidad; quién operará el panel; presupuesto disponible.
