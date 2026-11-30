# Revisión de la demo del socio (versión de Renato) frente a nuestro MVP

Fecha: 22-11-2026. Tarea R1 de `docs/PLAN_UNIFICACION.md`.

**Qué se revisó.** Un solo archivo HTML de 466 KB, «Comedor y La Burra». Viene como página publicada: los primeros 43 KB son código del visor de la plataforma donde se publicó y después va el portal. Dentro, las dos demos son dos textos guardados en el mismo archivo, y cada una se carga en un marco interno. No llegaron los archivos fuente (`*.src.html` y `build.js`) ni la versión local con escudo que menciona su resumen.

**Cómo se probó.** El archivo se copió a una carpeta aparte y se sirvió en el equipo (`127.0.0.1`). Se recorrió con un navegador sin ventana (Edge) en cuatro pasadas:

- A: con internet, a 1366×768, todos los roles, pestañas, simulaciones, reloj y reinicio;
- B: sin internet (se bloqueó toda petición externa);
- C: a 390 de ancho;
- D: con la fecha del equipo fijada en domingo 22, lunes 23 y sábado 28 de noviembre.

Se registraron los errores de consola y todas las peticiones externas. Las capturas están en `demo_renato/capturas/`.

Lo marcado **«según el código»** se leyó en el programa, pero no se probó en pantalla.

---

## a) Inventario: qué hace de verdad cada pantalla

### Portada (`01_portada`)

- Banda guinda con un escudo genérico, «Prototipo · AgentraX» y dos tarjetas (Comedor y La Burra), cada una con el botón «Abrir demo».
- Arriba de cada demo hay una barra para pasar a la otra demo o volver al inicio. Al cambiar de demo no se pierde lo hecho: se comprobó que el Comedor conserva su hora y sus datos.
- La Burra no arranca hasta que se abre por primera vez. Desde ese momento, los dos relojes corren por separado: por ejemplo, el Comedor marca 10:50 mientras La Burra marca 06:05.

### Controles comunes de cada demo

- **Reloj en la barra superior.** Arranca en marcha a velocidad ×1, que equivale a **1 minuto simulado por segundo real** (medido: 10 minutos en 10 segundos). Tiene botón de pausa.
- **Velocidades:** Lento (1 min cada 4 s), ×1, ×5, ×15 y ×30.
- **«Ir a…».** Horas fijas:
  - Comedor: 05:40, 07:20, 10:50, 12:25, 13:50, 16:50 y 18:40.
  - La Burra: 06:05, 06:40, 16:40 y 17:40.
- **«Simular el día completo».** Vuelve a cargar los datos iniciales y recorre el día a ×15. En el Comedor, de 05:00 a 21:00 tarda unos 64 segundos.
- **«Reiniciar demo».** Vuelve a los datos iniciales y **cierra la sesión de los tres roles**.
- **Ingreso.** Cada rol tiene su propia pantalla de ingreso, con los campos ya llenos y sin poder editarlos. Hay que pulsar «Ingresar» una vez por rol.

### Comedor

| Rol | Pantalla | Qué hace realmente |
|---|---|---|
| Estudiante (marco de teléfono) | Menú (`03`) | Tira de 7 días (incluye sábado y domingo), tres servicios (desayuno, almuerzo y cena) con su estado, el menú del día, el total de raciones disponibles y el porcentaje reservado. Al lado hay un panel que explica el flujo en 4 pasos. |
| | Reservar (`04`) | Hoja para elegir el turno (4 turnos de 30 min, de 12:00 a 14:00, con 125 cupos cada uno) y la modalidad (salón o para llevar). |
| | Mis reservas (`05`) | Dibujo de QR, código `R-XXXX`, datos de la estudiante, «Cancelar reserva» e historial. Según el código, el QR es un dibujo al azar y no se puede leer con un lector. |
| | Avisos | Muestra cuándo se publica el menú del día siguiente y la regla de la ventana de reserva. |
| Puerta | Terminal (`06`) | Tres formas de identificar: «QR de reserva», «Carnet (código de barras)» y «Código dictado», con una caja de texto y «Validar». Hay atajos de demo (Andrea, Valeria, Diego, código inexistente, 12 llegadas), contadores y la lista «Últimas entregas». El rótulo dice «conectada al padrón de 19,220 estudiantes». |
| | Resultados | «Reserva válida · entregar», «Ya recogió su ración», «Alumno válido · sin reserva» (con «Entregar · en comedor» y «Para llevar») y «Código no encontrado». |
| Administración | Centro de control (`10`) | Interruptor «Reservas abiertas», seis indicadores, avance del servicio, ocupación por turno, regla del último turno, bitácora y 4 simulaciones: alta demanda, vencimiento, dos personas a la vez (`11`) y llegada a la puerta. |
| | Menús por fecha (`12`) | Semana con flujo Borrador → Programado → Publicado → Servido, botón «Programar los 10 borradores» y edición por día y servicio. |
| | No recogidos (`13`) | Lista con justificación, reincidencia y botones para aceptar, rechazar o recordar. Muestra la regla «3 no recojos bloquean 7 días». |
| | Proyección e impacto (`14`) | Cuatro gráficos marcados «Datos de ejemplo». |

### La Burra

| Rol | Pantalla | Qué hace realmente |
|---|---|---|
| Estudiante | Inscripción (`19`) | Elige una de **3 rutas**: Norte (une Puente Piedra y Carabayllo), Sur (Villa El Salvador) y Este (San Juan de Lurigancho). Luego elige su paradero. Las otras dos rutas quedan con candado. |
| | Inicio (`20`, `22`) | Selector «Hacia el campus / De regreso a casa», días hábiles, tarjeta del próximo viaje, mapa de la ruta con el bus en movimiento y horarios con cupo. El mapa tiene trazos sobre calles, pero el fondo está dibujado a mano: sin teselas, con mar, río, avenidas y nombres de distritos. |
| | Reserva de asiento (`21`) | Hacia el campus se reserva hasta la salida; el regreso, desde 1 h antes. Si la salida está llena, ofrece lista de espera; la única llena es la de las 06:50 de la Ruta Este. |
| | «Estoy en el paradero» (`23`) | Aviso de un toque al conductor, con la ubicación como opción. |
| | Mis viajes (`24`) | Boleto con QR, cancelación y horario fijo semanal. |
| | Avisos | Avisos de Transporte y del conductor. |
| Conductor | Inicio de turno, 6 pasos (`25`–`28`) | 1) Unidad, de una lista o con «Escanear QR del bus». 2) Ruta y sentido, con aviso si difiere de la programación. 3) Horómetro, que rechaza un valor menor al último, con foto opcional. 4) Combustible. 5) Checklist de 11 ítems, dos de ellos críticos, con «Todo OK». 6) Resumen. |
| | En viaje (`29`) | Mapa, abordados sobre la capacidad, alerta al acercarse a cada paradero, mensajes rápidos al paradero, lista de paraderos, «Reportar falla» (`30`) y «Cerrar turno». |
| | Ítem crítico (`31`) | Si se marca Frenos como observado, la unidad queda bloqueada y Transporte recibe una incidencia. Funciona. |
| | Cierre de turno | Pide horómetro final, combustible y novedades, y muestra las horas, el consumo y los pasajeros del turno. |
| Transporte | En vivo (`32`–`34`) | Indicadores, mapa o esquema de las 3 rutas, incidencias (con «Asignar reemplazo», «Enviar a taller» y «Cerrar»), publicación de avisos, tabla de unidades y bitácora. Simulaciones: avería, retraso, pérdida de señal y alta demanda. |
| | Flota y estudio (`35`) | Ficha por unidad, disponibilidad, costo por pasajero y ranking. |
| | Mantenimiento | Preventivo cada 250 h de horómetro y correctivos. |
| | Combustible | Cargas, consumo por unidad y la unidad desviada (U-05). |
| | Conductores y turnos | Turnos con su checklist. |
| | Rutas e inscripciones (`36`) | Inscritos por ruta y aprobación de los cambios de ruta. |
| | Proyección e impacto | Seis gráficos de ejemplo. |

---

## b) Lo que dice el resumen frente a lo que hace la demo

| Lo que dice el resumen | Qué se comprobó | ¿Cumple? |
|---|---|---|
| «Dos softwares conectados a la misma cuenta institucional» | Cada rol de cada demo tiene su propio ingreso, y las dos demos no comparten sesión ni reloj. Lo único común es el nombre de la estudiante de muestra. | Parcial |
| «Lo que hace un rol se ve al instante en los demás» | Es cierto dentro de cada demo, por ejemplo entre la puerta, la app y el centro de control. | Sí |
| Se pasa a la otra demo «sin perder lo que se hizo» | Es cierto al cambiar de demo. Pero recargar la página (F5) borra todo y cierra todas las sesiones. | Parcial |
| La puerta valida «con el QR, con el carnet, con el código dictado o como alumno sin reserva» | El código de reserva que se ve bajo el QR (`R-5ETN`), escrito en la puerta, da «no está en el padrón» (`07`). El método «QR» en realidad busca el código del alumno. Solo la reserva de Andrea se puede validar: cualquier otro alumno sale «sin reserva» (`09`), aunque el panel muestre 166 reservas. | Parcial |
| «El mapa es real… los trazos siguen las calles» | Los trazos sí siguen las calles: vienen guardados en el archivo. El fondo es un dibujo propio, sin teselas, y el mismo crédito dice «mapa simplificado». Sin internet no hay mapa (`38`). | Parcial |
| Ventanas de reserva (desayuno 05:30–07:00, almuerzo 10:30–12:00, cena 16:30–18:00) | Coinciden con la pantalla. | Sí |
| «El menú se publica a las 18:00 del día anterior» | Lo anuncian la app (Avisos) y el panel de menús. La publicación automática no se vio en pantalla. | Según el código |
| «Regla del último turno: a los 15 min… cuentan como no recojo» | «Simular vencimiento» a las 13:50 libera 18 raciones. Antes de las 12:15, solo muestra un aviso. Según el código, solo el último turno pasa a «no recojo» a las 13:45. | Parcial |
| «Ingresa con su usuario de Intralu» | La pantalla dice «cuenta institucional», con un código ya lleno. No hay referencia a Intralu. | No |
| No recogidos: «3 no recojos bloquean 7 días» | La regla se muestra (`13`), pero según el código no impide reservar. | Según el código |
| La Burra: «inscribirse en UNA ruta», candados y cambio aprobado por Transporte | Funciona (`20`, `36`). | Sí |
| «Lista de espera automática» | Existe. Para demostrarla hay que unirse primero a la salida llena de las 06:50 de la Ruta Este; si no, «Se libera un asiento» solo muestra un aviso. | Sí, con condiciones |
| «Horario semanal: el asiento de regreso se reserva solo» | La pantalla existe (`24`). La reserva automática no se probó. | Según el código |
| Abordaje con QR | Se simula solo al llegar el bus al paradero. Según el código, el QR del boleto es un dibujo al azar. | Parcial |
| Conductor: 5 pasos, el ítem crítico bloquea, botón «Todo OK» | Funciona (`25`–`31`). | Sí |
| Simulaciones de Transporte: avería, retraso, pérdida de señal y alta demanda | Avería, retraso y señal funcionan. «Alta demanda» a las 06:40 responde «No hay salidas con asientos libres». | Parcial |
| «Las fechas son reales» | El lunes 23 las dos demos muestran «lunes 23 de nov». Un sábado, el Comedor muestra «sábado 28» y La Burra «lunes 30». | Parcial |
| Versión local con escudo UNI | No llegó. | No verificado |

---

## c) Defectos

### BLOQUEANTE (rompen la demostración en vivo si no se sabe esquivarlos)

**B1. El reloj corre 1 minuto por segundo desde que se abre.** El Comedor arranca a las 10:50, así que las reservas del almuerzo se cierran unos 70 segundos después de abrir la demo. Si el presentador habla dos minutos, el botón «Reservar ración» desaparece. La Burra arranca a las 06:05 y los buses salen en pocos segundos. Además, el comentario del programa dice «1 minuto cada 4 s», pero no es así.

- Pasos: abrir el Comedor, ingresar como estudiante y esperar 70 s sin tocar nada.
- Capturas: `03` (selector «×1 · 1 min por segundo»), `10`.
- Cómo esquivarlo: pulsar la pausa o elegir «Lento» apenas se abre la demo.

**B2. Recargar la página borra todo.** Los datos se guardan solo mientras la página está abierta. Un F5, un clic en la barra de direcciones o una suspensión del navegador devuelven todo al inicio: las tres sesiones cerradas, 0 reservas y el reloj en la hora inicial.

- Pasos: reservar como estudiante, pulsar F5 y volver al Comedor.
- Captura: `16` (la misma pantalla de ingreso que aparece tras recargar o reiniciar).

**B3. El código de reserva no sirve en la puerta.** La app le dice a la estudiante «Muestra el QR en la puerta» y le muestra el código `R-XXXX`. Si ese código se escribe en la puerta, la respuesta es «Código no encontrado… no está en el padrón de estudiantes». Esto contradice RF-050, que pide un QR o un código único por reserva.

- Pasos: reservar, copiar el código bajo el QR, ir a Puerta y validarlo.
- Captura: `07`.

**B4. «Simular dos personas a la vez» deja el almuerzo sin raciones.** Para provocar la «última ración», el botón llena todas las disponibles: se midió que pasan de 333 a 0. Desde ese momento:

- la estudiante ya no puede reservar;
- «Simular alta demanda» deja de tener efecto;
- la puerta muestra «No quedan raciones» a quien llega sin reserva;
- el primer turno queda en **126/125**, por encima de su capacidad.

Solo se recupera con «Reiniciar demo», que además cierra todas las sesiones.

- Pasos: ir a Administración y pulsar «Simular dos personas a la vez».
- Captura: `11` (Disponibles 0; turno 12:00–12:30 en 126/125).

### IMPORTANTE

**I1. La puerta entrega antes de que empiece el servicio.** A las 10:50, con el rótulo «Empieza a las 12:00» a la vista, valida a Andrea con «Reserva válida · entregar» y descuenta la ración. Según el código, la validación no revisa ni la hora ni el turno.

- Pasos: reservar a las 10:50, ir a Puerta y pulsar el atajo «Andrea».
- Captura: `08`.

**I2. Solo una alumna puede tener reserva.** Las 166 reservas del panel son solo cifras. Cualquier alumno distinto de Andrea sale como «sin reserva» y se le ofrece la entrega como si no hubiera reservado.

- Pasos: ir a Puerta y validar el carnet de otro alumno.
- Captura: `09`.

**I3. Tres rutas en lugar de cuatro.** La Ruta Norte junta Puente Piedra y Carabayllo. RF-11 y el plan de Erick piden cuatro rutas: Carabayllo, Villa El Salvador, San Juan de Lurigancho y Puente Piedra. El cliente lo notará.

- Capturas: `19`, `36`.

**I4. Cifra de alumnos inventada.** La puerta dice «conectada al padrón de 19,220 estudiantes», pero la UNI tiene entre 11 000 y 13 000, según el socio. La lista interna tiene 620 alumnos y la cifra sale de multiplicar 620 por 31.

- Captura: `06`.

**I5. Sin internet desaparece el mapa de La Burra.** La librería del mapa se descarga de un servidor externo (cdnjs). Es la única petición externa que se registró: no se pidieron fuentes de Google ni el servicio de trazado de rutas. Sin internet, la app del estudiante muestra una lista vertical de paraderos y Transporte, un esquema tipo metro. No hay errores visibles, pero el bus deja de verse sobre el mapa.

- Pasos: desconectar la red y abrir La Burra.
- Capturas: `38`, `39`.

**I6. Reiniciar obliga a ingresar de nuevo en cada rol.** «Reiniciar demo» cierra las sesiones, y antes de cada rol aparece una pantalla de ingreso. Son tres clics extra por demo y por reinicio. El plan de Erick pide expresamente no simular un ingreso.

- Captura: `16`.

**I7. En celular no se puede usar.** A 390 de ancho, todas las vistas de las dos demos tienen el doble de ancho que la pantalla (867 y 878 px), y los botones de rol se montan sobre el título. Si el cliente abre el enlace en su teléfono, lo verá roto. La portada sí se ve bien.

- Capturas: `40`, `42`.

**I8. «Ir a…» hacia atrás no rehace el estado.** Tras ir a las 18:40 y volver a las 10:50, el almuerzo aparece con «Reservas abiertas», pero las reservas de Andrea siguen como recogidas y «No recogidos» sube de 7 a 10. «Simular el día completo» vuelve a cargar los datos iniciales sin avisar, así que se pierde lo hecho.

- Pasos: ir a las 18:40, después a las 10:50, y revisar el centro de control.

### MENOR

- **M1. El reinicio no restaura los inscritos de La Burra.** Tras una pasada, la Ruta Norte pasó de 212 a 211 y la Este de 236 a 238 (`36`). Las cifras cambian en cada reinicio.
- **M2. Simulaciones que solo responden a ciertas horas, con un aviso pequeño:**
  - vencimiento, desde las 12:15;
  - llegada a la puerta, solo de 12:00 a 14:00;
  - alta demanda de La Burra: a las 06:40 no hace nada;
  - «Se libera un asiento», solo después de unirse a una lista de espera.

  El presentador tiene que saberse las horas.
- **M3. Fechas distintas en fin de semana.** Un sábado, el Comedor muestra sábado y La Burra el lunes siguiente. El lunes 23 coinciden.
- **M4. Cifras incoherentes al cerrar el turno del conductor.** Un turno de 33 minutos se cierra con «2.4 h de uso» y 6.3 gal/h de consumo, cuando el promedio de la flota es 3.5 gal/h.
- **M5. El Comedor tiene servicio en domingo.** El historial muestra «Almuerzo · dom 22 nov · Recogida» y la tira de días incluye sábado y domingo.
- **M6. Un error 404 en la consola, sin efecto visible.** No se identificó qué recurso falta.
- **M7. Según el código, el QR de la reserva y el del boleto son dibujos al azar.** No se pueden leer con un lector real.
- **M8. El archivo depende del visor de la plataforma donde se publicó** (los primeros 43 KB). Para servirlo como página propia, hay que quitarlo.

---

## d) Comparación con nuestro MVP

### Lo que tiene la versión de Renato y no tenemos

| Módulo | Funcionalidad | Comentario |
|---|---|---|
| Comedor | Desayuno, almuerzo y cena con ventana de reserva propia | Nosotros mostramos sobre todo el almuerzo. |
| Comedor | Menús por fecha (Borrador → Programado → Publicado → Servido) | Responde a RF-008. Es lo más visible que falta. |
| Comedor | No recogidos con justificación y reincidencia | Responde a RF-065 a RF-068 en la parte de seguimiento. |
| Comedor | Simulación «dos personas a la vez» | Es buena idea, pero tiene el defecto B4. |
| Ambos | Reloj con «Ir a…», velocidades y «Simular el día completo» | Útil para contar el día entero, pero es la causa de B1 e I8. |
| Ambos | Panel lateral que explica el flujo junto al marco de teléfono | Ayuda a que el cliente se ubique solo. |
| La Burra | Inicio de turno del conductor: unidad o QR del bus, horómetro, combustible y checklist con ítems críticos que bloquean | Responde a RF-29 a RF-32. Nosotros no tenemos iniciar ni terminar viaje en pantalla. |
| La Burra | Cierre de turno con horómetro, combustible y novedades | Responde a RF-32. |
| La Burra | «Estoy en el paradero» y respuestas rápidas del conductor | No tiene requisito; es un añadido de valor. |
| La Burra | Inscripción en una ruta y aprobación de cambios por Transporte | No tiene requisito explícito. |
| La Burra | Reserva de asiento, lista de espera y horario fijo | Fuera del alcance del plan de Erick y sin requisito (ver la tabla de contradicciones). |
| La Burra | Transporte: flota, mantenimiento por horómetro, combustible y turnos | Responde a RF-36 (prioridad media) y RF-37 (reportes). |
| Ambos | Gráficos «Proyección e impacto» | Nosotros tenemos analítica e indicadores, más sobrios. |

### Lo que tenemos y no tiene la versión de Renato

| Módulo | Funcionalidad | Comentario |
|---|---|---|
| Ambos | **Los datos se mantienen al recargar** | Su falta es el defecto B2. |
| Ambos | «Reiniciar demo» con confirmación, sin cerrar sesión, y `?reiniciar=1` | Su versión obliga a ingresar de nuevo en cada rol. |
| Ambos | Selector de rol sin pantalla de ingreso | Es lo que pide el plan de Erick. |
| Comedor | La puerta acepta el código de reserva o el carnet (código de barras Code 128 dibujado de verdad) | Su versión rechaza el código de reserva (B3). |
| Comedor | La puerta rechaza si el servicio no está abierto | Su versión entrega antes de hora (I1). |
| Comedor | Cualquier alumno con reserva se valida, no solo la alumna de muestra | Su versión tiene el defecto I2. |
| Comedor | Una sola ración por alumno y por servicio, comprobada en las reglas | |
| Comedor | Intención frente a reserva, lista de espera y edición de cupos con topes | La lista de espera está oculta por decisión de Erick. |
| Comedor | Cifras fijas y coherentes para el guion (500 = 60 + 320 + 120) | |
| La Burra | **4 rutas**, como piden RF-11 y el plan | |
| La Burra | Mapa con calles reales de Lima, con conexión | Sin conexión queda un fondo neutro. |
| La Burra | Ventana sobre el bus, notificaciones con campana y ruta cancelada en rojo | Observaciones de Erick ya aplicadas. |
| La Burra | Flujo guiado de avería → incidencia → reemplazo U09 | Su versión también tiene reemplazo, pero sin guion fijo. |
| Ambos | Pruebas automáticas y baterías en navegador, sin errores de consola | |
| Ambos | Probado en celular (6 capturas a 390×844 en la batería final) | Su versión se rompe a 390 (I7). |
| Ambos | Se sirve en el equipo sin depender de un visor externo | |

### Reglas que se contradicen

| Tema | Renato | Nuestro MVP | Qué dicen las fuentes | Cuál encaja mejor |
|---|---|---|---|---|
| Identificación en la puerta | QR (en realidad, el código del alumno), carnet y código dictado; el código de reserva no funciona | Código de reserva o carnet con código de barras (decisión de César, 21-11) | RF-050 (QR o código único por reserva), RF-075 (búsqueda por código universitario), RF-077 (leer la credencial institucional) | **Nuestro MVP**: cumple RF-050 y RF-077. A Renato le falla RF-050. |
| Ingreso | Pantalla de ingreso por rol, con campos fijos | Selector de rol, sin ingreso | RF-001 pide ingreso institucional en el producto; el plan de 2 días dice «no simular un login real» | **Nuestro MVP**, para la demo. El ingreso real va en la integración con INTRALU. |
| Número de rutas | 3 (Norte une Carabayllo y Puente Piedra) | 4 | RF-11: catálogo de 4 rutas | **Nuestro MVP** |
| Turnos del almuerzo | 12:00, 12:30, 13:00 y 13:30 (atención de 12:00 a 14:00) | 11:30, 12:00, 12:30 y 13:00 | El plan del Comedor fija 11:30, 12:00, 12:30 y 13:00 | **Nuestro MVP** |
| Ventana de reserva | Abre 1 h 30 min antes y cierra al empezar la atención | Abre a las 07:00 (solo informativo) | RF-029: cierre a una hora configurable; no fija cuál | Ninguna está respaldada: **se debe confirmar con la UNI**. |
| Atención sin reserva | Visible en la puerta, descontando del total | Existe, pero oculta tras un interruptor apagado por pedido de Erick | RF-053 y RF-080 la piden | **Renato** cumple el requisito y nosotros, el pedido de Erick. Hay que decidir si se muestra. |
| Reserva de asiento en el bus y lista de espera | Es el centro de su app del estudiante | No existe | Ningún requisito de La Burra la pide; el plan de Erick la deja fuera | **Nuestro MVP**, salvo que la UNI la pida. Si se muestra, rotularla como propuesta. |
| QR de abordaje | Boleto con QR por viaje | No | RF-03 y RF-26: QR del carné para abordar, prioridad media, fase 2; el plan excluye el «QR de abordaje efectivo» | Ninguna del todo. Si se muestra, que sea el carné y no un boleto por viaje. |
| Capacidad del bus | 40 a 45 asientos por unidad | Ocupación en tres niveles (con espacio, casi lleno, lleno) | RF-27: ocupación, capacidad 80 | Ninguna usa 80. La nuestra no muestra una cifra que contradiga. |
| Horarios | Ida de 05:40 a 06:50 y regreso de 17:30 a 20:00 | Horarios de mañana y noche, referenciales | RF-13: mañana y noche | Empate |
| Iniciar y terminar viaje | Sí, con checklist (RF-30, prioridad media) | No | RF-29 a RF-32; el plan lo pone en P1 | **Renato** |
| Mantenimiento y reportes de flota | Sí, con datos de ejemplo | No | RF-36 (media) y RF-37 | **Renato** (fase siguiente) |
| Funcionar sin conexión | Sin internet, sin mapa; el resto funciona | Sin internet, mapa sin calles; el resto funciona | RF-15; el plan acepta que las teselas necesiten red | Empate |
| Persistencia | No guarda nada | Guarda cada aplicación por separado | El contrato común pide estado persistido por aplicación | **Nuestro MVP** |

---

## e) Solidez para presentar en vivo

| Aspecto | Renato | Nuestro MVP |
|---|---|---|
| Persistencia | Ninguna. Un F5 lo borra todo (B2). | Se guarda en el navegador y se mantiene al recargar. |
| Reinicio | Borra y cierra las sesiones (I6). Los inscritos de La Burra no vuelven a su valor (M1). | Reinicio con confirmación y `?reiniciar=1`, probado en la batería. |
| Reloj | En marcha a 1 min/s desde el inicio (B1). Hay que pausarlo de inmediato. | Ritmo pensado para el guion (×15 en La Burra). |
| Simulaciones | Algunas dejan el estado roto (B4) o solo responden a ciertas horas (M2). | Guion con cifras exactas y probado paso a paso. |
| Mapa sin internet | Desaparece; queda un esquema o una lista (I5). | Queda el fondo neutro con los buses y las rutas. |
| Tamaño de pantalla | Bien a 1366×768; roto a 390 (I7). | Probado a 1366×768 y a 390×844. |
| Errores de consola | Un 404 sin identificar. | Ninguno en la batería final. |
| Dependencias externas | Librería del mapa en cdnjs y visor externo de 43 KB. | Teselas de OpenStreetMap; el resto, local. |

Si de todos modos hubiera que presentar la versión de Renato:

1. Pausar el reloj apenas se abre, o ponerlo en «Lento».
2. No recargar la página.
3. No escribir el código de reserva en la puerta: usar el atajo «Andrea».
4. No pulsar «dos personas a la vez» antes de terminar el flujo del estudiante.
5. Tener internet para el mapa.
6. No abrirla en un celular.

---

## f) Esfuerzo para unificar: portal único, una cuenta y cuatro módulos

Alcance común de las dos opciones:

- portal con cuatro tarjetas: INTRALU y Mesa de Partes como «Integración propuesta» (solo enlace o página de muestra, sin inventar pantallas), Comedor y La Burra navegables;
- una sola sesión de demostración visible en todo el portal;
- volver al portal desde cualquier pantalla;
- probado en navegador a 1366 y a 390.

### (i) Sobre el HTML de Renato, sin archivos fuente

Supuestos:

- Se trabaja sobre el único archivo de 466 KB.
- Hay que extraer las dos demos (son textos dentro de otro texto), editarlas y volver a empaquetarlas sin romper los caracteres especiales.
- Hay que quitar los 43 KB del visor externo.
- No hay pruebas automáticas: hay que crear una batería en navegador desde cero.

| Bloque | Horas |
|---|---|
| Separar el archivo en piezas editables y armar un proceso para volver a empaquetarlas | 4–6 |
| Portal con 4 tarjetas y 2 páginas de integración | 5–8 |
| Una sola sesión para los dos módulos: quitar los 6 ingresos y compartir la identidad entre los dos marcos | 5–8 |
| **Solo la cáscara del portal (subtotal)** | **14–22** |
| Arreglar los bloqueantes: guardar los datos al recargar (B2), reloj pausado o lento (B1), código de reserva en la puerta (B3), simulación de «dos personas» (B4) | 10–16 |
| Arreglar los importantes: hora de servicio en la puerta, reservas de otros alumnos, 4 rutas con trazos nuevos, cifra del padrón, mapa sin internet (librería dentro del archivo), reinicio sin cerrar sesión, «Ir a…» hacia atrás | 18–28 |
| Adaptar a celular (390) | 8–12 |
| Batería de pruebas en navegador desde cero | 8–12 |
| **Total (i), portal más defectos corregidos** | **58–90** |

Si Renato entrega sus archivos fuente (`*.src.html` y `build.js`), se ahorran unas 4–8 h del primer bloque y baja el riesgo de romper el archivo, pero sigue sin haber pruebas.

### (ii) Sobre nuestro Next.js

Supuestos:

- La tarea U1 ya está especificada en `PLAN_UNIFICACION.md`.
- El proyecto ya tiene pruebas, baterías, persistencia, reinicio y funciona en celular.

| Bloque | Horas |
|---|---|
| U1: portada con 4 tarjetas, 2 páginas de integración, enlace de regreso y sus pruebas | 8–12 |
| Una sola sesión de demostración visible en todo el portal (nombre y código del estudiante de muestra) | 2–4 |
| Batería en navegador del conjunto | 3–5 |
| **Total (ii)** | **13–21** |

### Traer a nuestro MVP lo más visible de la versión de Renato

Cada cifra incluye pruebas y su caso en la batería.

| # | Funcionalidad | Horas | Recomendación |
|---|---|---|---|
| 1 | Inicio de turno del conductor (unidad o QR del bus, horómetro, combustible, checklist con ítem crítico que bloquea) y cierre de turno | 16–22 | Sí. Cubre RF-29 a RF-32, que hoy nos faltan. |
| 2 | Menús por fecha (semana; Borrador → Programado → Publicado) | 12–16 | Sí. Cubre RF-008. |
| 3 | «Estoy en el paradero» y respuestas rápidas del conductor | 6–9 | Sí. Se ve mucho y es barato. |
| 4 | No recogidos con justificación y reincidencia | 7–10 | Sí. |
| 5 | Panel lateral de «cómo recorrer» junto a cada vista | 4–6 | Sí. Ayuda al cliente sin guía. |
| 6 | Transporte: flota, mantenimiento por horómetro y combustible, con datos de ejemplo | 12–18 | Sí, rotulado como fase siguiente. |
| 7 | Gráficos «Proyección e impacto» rotulados como ejemplo | 5–8 | Opcional: ya tenemos analítica. |
| 8 | Reserva de asiento con lista de espera | 16–24 | No por ahora: fuera de requisitos y del plan. Se muestra solo si la UNI lo pide. |
| | **Subtotal de 1 a 6** | **57–81** | |
| | **Subtotal de 1 a 7** | **62–89** | |

**Conclusión de esfuerzo.** Unificar sobre nuestro MVP cuesta entre 13 y 21 h. Hacerlo sobre el HTML de Renato cuesta entre 58 y 90 h para llegar a la misma solidez, y aun así quedaría sin una base de pruebas reutilizable. Con las 45–70 h de diferencia alcanza para traer los seis añadidos más visibles de su versión.

---

## g) Recomendación

1. El lunes se presenta con **nuestro MVP como base**: guarda los datos, se reinicia sin sorpresas, cumple las 4 rutas, el carnet con código de barras y la validación por código de reserva, y está probado en Edge y Chrome a 1366 y a 390.
2. Primero se termina **U1** (portal con cuatro módulos y una sola sesión), que es lo único que pidió el cliente: 13 a 21 h.
3. La versión de Renato no se presenta en vivo: tiene 4 bloqueantes (reloj a 1 min/s, F5 borra todo, el código de reserva no sirve y «dos personas» agota el stock), que dejarían en evidencia la demo frente al cliente.
4. De su versión se toman las ideas, no el archivo. Después del lunes, en este orden: inicio y cierre de turno del conductor, menús por fecha y «Estoy en el paradero».
5. Si el lunes se quiere mostrar la amplitud de su propuesta (flota, mantenimiento, combustible), conviene llevarla como capturas en el informe técnico y rotularla como fase siguiente, no como demo navegable.
6. Antes de mostrar cualquier cifra hay que corregir la de los estudiantes de la UNI: entre 11 000 y 13 000, no 19 220.
7. La reserva de asiento en el bus no se muestra como funcionalidad mientras ningún requisito ni el plan de Erick la pida.
8. Hay que pedir a la UNI que confirme dos reglas: la ventana de reserva del comedor (1 h 30 min antes o desde las 07:00) y si la atención sin reserva debe verse en la puerta.
9. Si Renato quiere seguir aportando, conviene pedirle sus archivos fuente y que trabaje sobre el repositorio de Next.js, para no mantener dos versiones.
10. El rótulo «19,220 estudiantes» y las 3 rutas no deben aparecer en ningún material que vea el cliente.
