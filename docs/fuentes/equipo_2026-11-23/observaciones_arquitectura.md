# Observaciones de arquitectura para corregir el informe

Informe: Unificación de los servicios del estudiante en un solo portal
Fecha: 23 de noviembre de 2026
Alcance: puntos 1, 2, 3, 4, 7, 8, 10, 15, 16 y 20.

#
## 2. Precisar la operación sin internet

No se puede garantizar que una reserva no se use dos veces cuando varias terminales trabajan desconectadas. Una terminal sin conexión tampoco conoce cancelaciones o entregas posteriores a su última sincronización.

### Corrección requerida

Definir antes del piloto:

- tiempo máximo permitido sin conexión;
- número de terminales que pueden operar desconectadas;
- operaciones permitidas durante el corte;
- frecuencia de actualización de la copia local;
- tratamiento de reservas canceladas;
- procedimiento para resolver conflictos.

Cada lectura debe tener un identificador único para evitar operaciones duplicadas. El QR debe estar firmado, tener vencimiento y no contener datos personales visibles.

### Texto propuesto para la sección 5

> Puerta tolerante a cortes breves de red: la terminal conserva temporalmente las reservas previamente sincronizadas y registra cada entrega con un identificador único. Durante el corte opera en modo degradado, bajo límites acordados con Bienestar Universitario. Al recuperar la conexión, envía las operaciones pendientes y presenta para revisión cualquier conflicto.

### Texto propuesto para la sección 2.5

> La terminal puede atender temporalmente en modo degradado con reservas previamente sincronizadas. Al reconectarse, envía las entregas pendientes y aplica la política de conciliación aprobada para el piloto.

## 3. Aclarar el rastreo desde una aplicación web

Una aplicación web no garantiza el envío continuo de ubicación cuando la pantalla está apagada, la aplicación está cerrada o el sistema operativo suspende el navegador.

El celular del conductor debe presentarse como una alternativa que se validará durante el piloto, no como una solución definitiva garantizada.

### Corrección requerida

- Medir continuidad, precisión, consumo de batería y consumo de datos.
- Definir la frecuencia de envío.
- Mostrar la hora de la última posición recibida.
- Indicar cuándo una posición se considera vencida.
- Mostrar el estado «sin señal» cuando corresponda.
- Utilizar una aplicación móvil o un GPS fijo si se requiere rastreo permanente en segundo plano.

### Texto propuesto para la sección 5

> Seguimiento de buses por etapas: el piloto evaluará el envío de ubicación desde el celular del conductor mientras la aplicación se encuentre activa. Se medirán continuidad, precisión, consumo de batería y consumo de datos. Si la operación requiere rastreo con la pantalla apagada o la aplicación cerrada, se utilizará una aplicación móvil con ubicación en segundo plano o un equipo GPS fijo.

## 4. Corregir el alcance de «un solo ingreso»

Que el portal e INTRALU acepten cuentas institucionales de Google no demuestra que compartan automáticamente la misma sesión.

Hasta que la OTI lo confirme, debe hablarse de misma identidad institucional, no de inicio de sesión único.

### Corrección requerida

- Cambiar el nombre del nivel 2 por «Misma identidad institucional».
- Confirmar si INTRALU y el portal pueden reutilizar una sesión activa.
- Mantener el mecanismo actual de la Mesa de Partes.
- No afirmar que registrar la aplicación nueva habilita automáticamente el inicio único con INTRALU.

### Texto propuesto para la sección 4.2

> El estudiante utiliza su cuenta institucional de Google para ingresar al portal, al Comedor y a La Burra. INTRALU también admite esa identidad, pero la OTI debe confirmar si los sistemas pueden reutilizar una sesión activa o si cada uno solicitará autenticación por separado. La Mesa de Partes conserva su mecanismo actual porque atiende también a personas externas.

### Fila propuesta para la sección 1

| Nivel | Qué ve el estudiante | Qué se necesita de la universidad | Situación |
|---|---|---|---|
| 2. Misma identidad institucional | El portal, el Comedor y La Burra aceptan la cuenta institucional. La reutilización de la sesión de INTRALU debe ser confirmada por la OTI. | Registrar la aplicación y confirmar la configuración institucional de identidad | Viable a corto plazo; la sesión única está por confirmar |

## 7. Corregir «se leen, no se copian»

La carga por archivo, el funcionamiento sin conexión y la validación local requieren conservar una copia mínima de determinados datos.

La garantía correcta es que los sistemas fuente no se modifican.

### Corrección requerida

- Identificar los campos que se conservarán.
- Registrar la fuente y fecha de actualización.
- Definir la frecuencia de actualización.
- Establecer un plazo de retención.
- Eliminar los datos que dejen de ser necesarios.
- No copiar nombres, documentos u otros datos que no sean indispensables.

### Texto propuesto para la sección 4.3

> El sistema nuevo no modifica los sistemas fuente. Consulta el padrón y conserva únicamente una proyección mínima de los datos necesarios para comprobar la condición del alumno y aplicar las reglas del servicio. La universidad aprobará los campos, la frecuencia de actualización, el tiempo de retención y el procedimiento de eliminación.

### Cambio propuesto para la figura 3

Reemplazar:

> Los datos se leen, no se copian ni se modifican.

Por:

> Los sistemas fuente no se modifican. El portal conserva solo los datos mínimos autorizados y registra cuándo fueron actualizados.

## 8. Evitar el acceso directo a la base de DIRCE

Una vista directa sobre la base de datos de DIRCE genera acoplamiento, expone su estructura interna y aumenta el impacto de los cambios.

### Orden recomendado

1. API institucional autenticada y versionada.
2. Réplica o vista controlada de solo lectura.
3. Archivo cifrado como alternativa.

Si se utiliza una vista, debe contar con:

- cuenta técnica exclusiva;
- acceso solo a las columnas autorizadas;
- restricción de red;
- registro de consultas;
- ausencia de permisos de escritura;
- responsable institucional definido.

### Texto propuesto para la sección 4.3

> La opción preferente es un servicio de consulta institucional, autenticado y versionado. Si DIRCE no puede ofrecerlo, podrá evaluarse una réplica o vista controlada de solo lectura, limitada a los campos autorizados y accesible mediante una cuenta técnica exclusiva. Como alternativa de contingencia se utilizará un archivo cifrado.

## 10. Separar respaldo de alta disponibilidad

Un segundo servidor no garantiza continuidad por sí solo.

Las copias de seguridad permiten recuperar datos. La alta disponibilidad requiere redundancia, supervisión, distribución del tráfico y recuperación de la base de datos.

### Niveles propuestos

- Piloto o disponibilidad básica: una instancia de aplicación y copias de seguridad verificadas. Puede existir una interrupción mientras se recupera el servicio.
- Producción con alta disponibilidad: dos o más instancias de aplicación, balanceo, supervisión y una base de datos con réplica o recuperación automática.

### Definiciones pendientes con la OTI

- disponibilidad mensual requerida;
- RPO: cantidad máxima de datos que se puede perder;
- RTO: tiempo máximo para restablecer el servicio;
- responsable de recuperación;
- frecuencia de las copias;
- frecuencia de las pruebas de restauración.

### Texto propuesto para la sección 6

> La carga prevista permite utilizar infraestructura pequeña. Para el piloto puede emplearse una instancia de aplicación con copias de seguridad verificadas. Para producción, el nivel de redundancia se definirá con la OTI según la disponibilidad, el RPO y el RTO requeridos. Las copias de seguridad no sustituyen la alta disponibilidad.

En la sección 8, cada costo debe identificarse como correspondiente a piloto, producción básica o producción con alta disponibilidad.

## 15. Corregir la promesa de bitácora inalterable

No debe afirmarse que la bitácora «no se puede alterar». Los administradores de infraestructura pueden tener capacidad técnica para modificar información.

La arquitectura debe restringir esa capacidad y permitir detectar alteraciones.

### Corrección requerida

- Utilizar registros de solo adición desde la aplicación.
- Restringir los permisos de modificación y eliminación.
- Centralizar los registros.
- Definir su tiempo de retención.
- Registrar accesos, cambios administrativos y operaciones críticas.
- Detectar modificaciones o eliminaciones no autorizadas.
- No guardar contraseñas, tokens completos ni datos personales innecesarios.

### Texto propuesto para la sección 9

> Bitácora centralizada y de solo adición desde la aplicación, con acceso restringido, conservación definida y mecanismos para detectar modificaciones o eliminaciones no autorizadas.

## 16. Aclarar las condiciones de las notificaciones web

Las notificaciones dependen del navegador, dispositivo, instalación de la aplicación y autorización del usuario. No pueden ser el único canal para comunicar información importante.

### Corrección requerida

- Mantener una bandeja interna de avisos.
- Considerar las notificaciones web como un canal opcional.
- Utilizar correo institucional para avisos importantes.
- Registrar las preferencias del usuario.
- No asumir que todos los dispositivos pueden recibir notificaciones.

### Texto propuesto para las secciones 2.5 y 5

> Los avisos se muestran siempre en una bandeja interna del portal. Cuando el dispositivo y el navegador lo permitan y el usuario conceda autorización, también se envían como notificación web. Los avisos importantes pueden enviarse por correo institucional como canal alternativo.

## 20. Incorporar una regla de seguridad para la cabina

La aplicación no debe incentivar el uso de la pantalla mientras el conductor maneja.

### Corrección requerida

- Habilitar las acciones manuales únicamente con la unidad detenida.
- Mostrar una advertencia al iniciar el turno.
- Utilizar botones grandes y respuestas predeterminadas.
- Evitar el ingreso de texto libre durante el viaje.
- Registrar unidad, viaje, conductor y hora de cada acción.
- Evaluar la generación automática de determinados eventos.

### Texto propuesto para la sección 2.3

> Por seguridad, las acciones manuales de la cabina se realizan únicamente con la unidad detenida. Durante el movimiento se muestran los datos operativos, pero se bloquean las interacciones que puedan distraer al conductor.

### Riesgo propuesto para la sección 11
