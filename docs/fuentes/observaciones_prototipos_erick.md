# Observaciones UX/UI para corrección de los prototipos

## 1. COMEDOR UNIVERSITARIO

### 1.1. Pantalla: Vista estudiante

**A. Bloque de disponibilidad**

El bloque rojo es demasiado protagonista. Ocupa bastante espacio para comunicar únicamente cuántas raciones quedan disponibles y mostrar dos horarios. Se sugiere reducir su tamaño.

**B. Ubicación del menú**

El menú está demasiado abajo. Si todavía no sé qué van a servir, ¿por qué me pides reservar antes de mostrarme la comida? Se sugiere dar mayor prioridad al menú.

**C. Reloj**

Quitar el reloj, no tiene sentido mantenerlo en esta pantalla.

**D. Botón «Tengo intención de asistir»**

Este botón genera dudas y complica innecesariamente la experiencia. ¿Por qué tendría que indicar que tengo intención de asistir en lugar de simplemente reservar una ración?

Si la universidad necesita estimar la demanda, esta funcionalidad podría conservarse como un mecanismo separado, pero no deberían colocarse dos acciones de asistencia en la misma tarjeta.

**E. Información nutricional**

La información nutricional debe ser desplegable. Es importante conservarla, pero no es necesario que esté visible desde el inicio.

### 1.2. Pantalla: Vista operador

**F. Correcciones de interfaz**

- La opción o mensaje de «Código inválido» está desalineado, lo que puede dar una mala imagen durante la demostración.
- Eliminar el texto final de la tarjeta «Pasa el carnet o escribe el código», específicamente «Excepción: llegó sin reserva», porque genera confusión.
- Agregar una barra de desplazamiento (*scrollbar*) a la sección «Últimas entregas».
- Eliminar la frase «Lector en pausa», porque también puede generar confusión.

### 1.3. Pantalla: Administrador — Centro de control

**G. Botón «Reiniciar demo»**

Eliminar el botón «Reiniciar demo» de la tarjeta. Confunde al visualizador, hace que el sistema parezca más técnico y disminuye la calidad de la experiencia.

**H. Bitácora reciente**

- Agregar una barra de desplazamiento (*scrollbar*) a la bitácora reciente.
- Convertir la bitácora en una sección desplegable.
- No mostrarla expandida desde el inicio, porque contiene información que no es necesaria en la vista principal.

### 1.4. Pantalla: Administrador — Servicios y cupos

**I. Edición mediante popup**

Al presionar «Editar», debe abrirse una ventana emergente (*popup*) con los datos que se pueden modificar.

Actualmente, el usuario tiene que desplazarse hacia abajo para encontrar los campos de edición y no queda claro dónde debe realizar los cambios.

Además, el estado «Editando» permanece incluso después de terminar la edición. Esto también se solucionaría con el popup, ya que se sobreentiende que el usuario está editando mientras la ventana esté abierta.

**J. Tarjeta «Turno de servicio»**

- No queda claro qué servicio se está editando.
- Actualmente no permite cambiar el servicio que se desea modificar.
- Se debe agregar un combobox con la lista de servicios activos para poder seleccionar cuál editar.
- Las tarjetas «Turno de servicio» y «Ajuste de capacidad» deben trasladarse al popup de edición mencionado anteriormente.

**K. Registro de cambios**

La tarjeta «Registro de cambios» está bien, pero debe convertirse en una sección desplegable o mostrarse mediante un botón adicional.

No debería aparecer expandida desde el inicio.

**L. Espera y raciones liberadas**

Se sugiere eliminar esta sección.

No tiene sentido que el administrador tenga que notificar manualmente cuando una reserva ha vencido. El sistema podría detectar automáticamente cuántas raciones no fueron reclamadas.

Realizar este procedimiento manualmente representa trabajo innecesario para el administrador.

---

## 2. LA BURRA — TRANSPORTE UNIVERSITARIO

### 2.1. Mapa y autobuses

**A. Información de autobuses mediante popup**

Al hacer clic sobre un autobús averiado o en movimiento, debería aparecer un popup con su información.

Actualmente, la información aparece debajo del mapa, lo que resulta poco intuitivo.

El popup debe mostrarse directamente sobre el autobús seleccionado en el mapa.

**B. Próximos paraderos**

Agregar una barra de desplazamiento (*scrollbar*) a la lista de próximos paraderos.

### 2.2. Pestaña «Horarios»

**C. Mostrar múltiples horarios**

Mostrar varios horarios para que quede claro que esta sección presenta las horas de salida de todos los autobuses de una ruta, no únicamente un horario.

### 2.3. Ventana de avisos

**D. Ubicación de notificaciones**

La ventana de avisos debe ubicarse en la esquina superior derecha de la pantalla.

Debe quedar claro que se trata de una notificación y mantenerse visible para el usuario.

### 2.4. Simulación de cancelaciones

**E. Botón «Simular cancelación»**

Actualmente, al presionar «Simular cancelación», no sucede nada visualmente, lo que genera la sensación de que el sistema está fallando.

Si la acción consiste en marcar una ruta como cancelada, dicha ruta debe cambiar a color rojo en el mapa para que el resultado de la operación sea evidente.
