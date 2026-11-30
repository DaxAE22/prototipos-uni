# Demos UNI · Comedor UNI y La Burra UNI

Prototipo de AgentraX · no oficial · todos los datos son simulados.

**Link para verlo:** https://claude.ai/artifact/PiREhbX9Ys1uKvhWZDZcHy

> En la versión del link no aparece el escudo ni el nombre de la universidad. En su lugar hay un símbolo genérico y textos como "Campus" o "cuenta institucional", porque no se publica una página con la identidad de una institución real. La versión local (`demos-uni.html`) sí lleva el escudo y la guinda UNI.

---

## 1. Qué es

Dos softwares que AgentraX propone a la Universidad Nacional de Ingeniería:

1. **Comedor UNI**: reserva de raciones del comedor universitario.
2. **La Burra UNI**: transporte universitario en los buses "La Burra".

Los dos están dentro de un mismo portal. La portada muestra las dos demos. Cada demo se abre dentro del portal, y desde su barra superior se pasa a la otra o se vuelve al inicio sin perder lo que se hizo.

El punto de partida fue el MVP que hizo otro equipo (https://prototipo-uni.vercel.app/). Las demos se rehicieron con las observaciones de la UNI, la identidad institucional y un aspecto de app profesional, fácil de usar.

## 2. Cómo usar la demo

- **Arriba hay un selector de rol.** Lo que hace un rol se ve al instante en los demás, porque comparten los mismos datos.
- **El reloj avanza solo.** Se puede pausar, cambiar la velocidad (×0.25 a ×30) o saltar a una hora clave con "Ir a…". La opción "Simular el día completo" recorre todo el día.
- **Los botones de simulación** provocan casos reales: alta demanda, vencimientos, averías, retrasos, etc.
- **El login es de demostración.** Los campos ya vienen llenos y no se envían credenciales a ningún lado.
- **Las fechas son reales**, nunca "hoy" o "mañana", porque el software se usará durante años.
- Las cifras y gráficos llevan la etiqueta "Simulado" o "Datos de ejemplo".

---

## 3. Comedor UNI

### Roles
**Estudiante** (en un marco de teléfono), **Puerta** (el operador que valida en el ingreso) y **Centro de control** (pantalla completa).

### Reglas principales
- **Solo se reserva en la ventana previa a cada comida.** Abre 1 h 30 min antes y cierra cuando empieza la atención:

  | Servicio | Ventana de reserva |
  |---|---|
  | Desayuno | 05:30 – 07:00 |
  | Almuerzo | 10:30 – 12:00 |
  | Cena | 16:30 – 18:00 |

- **El menú se publica a las 18:00 del día anterior**, durante la cena. Antes de que abra la ventana, el menú solo se puede ver.
- **Cuando la reserva está cerrada, se explica el motivo.** Por ejemplo: "Reservas cerradas a las 07:00 · 18 raciones sin reservar se atienden en puerta".
- **Regla del último turno.** A los 15 min del último turno, las raciones no recogidas pasan a la puerta para alumnos sin reserva y cuentan como no recojo.

### Estudiante
- Ingresa con su usuario de Intralu, que todos tienen por la matrícula.
- Ve los servicios del día. El que tiene reservas abiertas se marca con un punto verde sutil.
- Reserva eligiendo turno y modalidad, y recibe un **QR**.
- Puede cancelar la reserva o justificar por qué no la recogió.

### Puerta
- Valida a cada alumno contra la base de datos de estudiantes de cuatro formas: con el QR, con el carnet, con el código dictado (para quien no tiene carnet) o como alumno sin reserva.
- Está sincronizada con la app del estudiante. Si un alumno olvidó reservar, la puerta lo atiende con las raciones liberadas.

### Centro de control
- Abre y cierra las reservas, y muestra indicadores en vivo, turnos y una bitácora.
- **Menús por fecha**, que es lo más crítico. Los trabajadores publican la comida del día siguiente en un calendario por semanas. Cada menú pasa por estos pasos y cada estado tiene su color:
  1. **Borrador**
  2. **Programado** para las 18:00 del día anterior
  3. **Publicado**
  4. **Servido**
- **No recogidos.** Lista quién reservó, no vino y no canceló, con su justificación y su reincidencia.
- **Proyección e impacto.** Gráficos con datos de ejemplo que muestran el valor del sistema.
- **Simulaciones:** alta demanda, vencimiento de reservas, dos personas a la vez y llegada masiva a la puerta.

---

## 4. La Burra UNI

### Roles
**Estudiante** (teléfono), **Conductor** (teléfono) y **Transporte** (centro de control en pantalla completa).

### Rutas
- **Ruta Norte:** Puente Piedra → Carabayllo → Tungasuca → Belaúnde → Izaguirre → UNI.
- **Ruta Sur:** Villa El Salvador → … → UNI.
- **Ruta Este:** San Juan de Lurigancho → … → UNI.

La UNI es un punto fijo. Las coordenadas son referenciales y se validarán con Transporte.

### Mapa
- El mapa es real y muestra los buses moviéndose en tiempo real. Los trazos siguen las calles.
- Todos los buses avanzan solos con el reloj.
- Solo se muestran etiquetas para el nombre de la ruta, la UNI y el paradero del alumno, para que se vea limpio.
- En Transporte también hay un esquema tipo metro.

### Reglas de reserva
No hay Burra para todos, así que se reserva el asiento.

| Sentido | Cuándo se reserva o cancela |
|---|---|
| **Hacia la UNI** (mañana) | Hasta que sale el bus |
| **De regreso a casa** (salir de la UNI) | Desde 1 h antes de cada salida hasta que sale |

- Cada salida muestra el cupo por unidad, por ejemplo "12 de 40".
- Si la salida está llena, el alumno entra a una **lista de espera automática**.
- El alumno puede fijar un **horario semanal**. El asiento de regreso se le reserva solo apenas abre la ventana.
- El abordaje se valida con **QR**. Aplica la misma regla de no presentados que el Comedor.

### Estudiante
- Ingresa con su usuario y se **inscribe en UNA ruta**. Las demás le aparecen con candado, y el cambio de ruta lo aprueba Transporte.
- Elige el sentido con un selector visible: "Hacia la UNI" o "De regreso a casa".
- Ve el mapa de su ruta con su bus en vivo.
- En "Horarios de tu ruta" ve solo las salidas de **su** ruta y no las que ya partieron.
- Cuando ya tiene asiento, solo ve su viaje y no los demás buses.
- **Comunicación sin chat:** el alumno toca "Estoy en el paradero" o "Estoy llegando". La ubicación es opcional.
- Recibe los avisos del conductor. Al abordar, ve cuánto falta para llegar.

### Conductor
Las unidades cambian de conductor, así que cada turno empieza igual:
1. Login.
2. Elegir la unidad, o escanear el QR del bus.
3. Elegir ruta y sentido.
4. Registrar el horómetro inicial y el nivel de combustible.
5. Hacer el **checklist pre-viaje**. Cada ítem va como OK u Observado con foto. Un ítem crítico bloquea la unidad, y hay un botón "Todo OK".

Durante el viaje:
- Ve los paraderos con un resumen, por ejemplo "Los Postes · 5 esperando · 2 llegando".
- Recibe una alerta al acercarse a cada paradero, que incluye el aviso del alumno.
- Responde con botones grandes predefinidos que llegan a todo el paradero: "Llego en 2 min", "Bus lleno", "Desvío".
- Puede reportar una falla.

Al cerrar el turno registra el horómetro final, el combustible y las novedades.

### Transporte (centro de control)
- **En vivo:** indicadores, mapa de las tres rutas, unidades, incidencias y avisos.
- **Flota y estudio:** ficha por unidad, disponibilidad, costo por unidad y por pasajero, y ranking.
- **Mantenimiento:** preventivos por horómetro con alertas, y correctivos.
- **Combustible:** cargas y consumo por unidad. La unidad con consumo desviado aparece resaltada.
- **Conductores y turnos**, con sus checklists.
- **Rutas e inscripciones**, incluida la aprobación de cambios de ruta.
- **Proyección e impacto:** ocupación por ruta y horario, reservas frente a abordajes, consumo, disponibilidad y puntualidad (datos de ejemplo).
- **Simulaciones:** avería, retraso, pérdida de señal y alta demanda.

---

## 5. Por qué así (referencias)

- La reserva por viaje con QR y lista de espera sigue lo que ya usan York University (app y QR), UNL con TripShot (reserva hasta 1 min antes, QR o Bluetooth) y DU (lista de espera automática).
- No hay chat entre alumno y conductor, para no distraer al que maneja. Solo avisos de un toque y respuestas predefinidas.
- Las fases futuras no se explican con texto, sino con gráficos de ejemplo que muestran por qué conviene contratar el sistema.

## 6. Identidad visual

- Guinda UNI #7A0C0C, con el escudo blanco sobre la barra superior.
- Verde #1E7F55 para los estados abiertos u OK.
- Dorado #B8893B solo para la etiqueta "ejemplo".
- El estudiante y el conductor se ven en un marco de teléfono, con un panel lateral que explica el flujo. La administración va en pantalla completa con navegación lateral.

## 7. Archivos (carpeta del proyecto)

| Archivo | Qué es |
|---|---|
| `demos-uni.html` | Portal local con las dos demos, con escudo UNI |
| `comedor-uni.html` / `burra-uni.html` | Cada demo por separado |
| `publish/demos.html` | Versión del link, sin marca |
| `*.src.html` | Fuentes. Se construye con `node build.js` y `node build-public.js` |
| `OBSERVACIONES.md` | Notas originales y análisis completo |
