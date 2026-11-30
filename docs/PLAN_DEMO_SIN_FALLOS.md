# Plan «nada falla en la demostración»

21-11-2026 · Orden de César: la prioridad número uno es que **nada falle el lunes**; todo lo que pueda pasar durante la demostración debe salir bien. Este documento manda sobre cualquier deseo de añadir funciones.

## 1. Reglas

1. **Estabilidad antes que funciones.** Lo P1 y P2 solo entra si pasa la misma batería que lo P0. Lo que no esté terminado y probado **se oculta** (sin enlace, sin pestaña, sin botón); nunca se muestra una pantalla «en construcción» ni un botón que no hace nada.
2. **Nunca una pantalla en blanco.** Cualquier error inesperado cae en una pantalla de recuperación con el botón «Reiniciar demo».
3. **Ninguna acción sin respuesta.** Todo botón, en cualquier estado, hace algo visible o está deshabilitado con su explicación. Todo rechazo muestra un mensaje claro.
4. **Sin callejones.** Desde cualquier estado se puede volver al inicio con «Reiniciar demo» y repetir el guion.
5. **Cero errores en la consola del navegador** durante toda la batería.
6. **Congelamiento:** desde el domingo 22-11 a mediodía solo se corrigen fallos; no entra nada nuevo.

## 2. Red de seguridad (tarea T0c)

- Pantalla de recuperación global (`error.tsx` y `global-error.tsx` de Next) con «Reiniciar demo» y «Volver a la portada», en el estilo UNI.
- Estado guardado a prueba de daños: si lo guardado en el navegador está corrupto, es de otra versión, está vacío o el navegador no permite guardar (modo privado, cuota llena), la app arranca con la semilla y sigue funcionando.
- Página 404 propia con salida a la portada.
- Navegación: solo aparecen enlaces a pantallas terminadas (lista única configurable en un archivo).
- Reinicio de emergencia por dirección: abrir cualquier ruta con `?reiniciar=1` borra lo guardado y deja la semilla.

## 3. Batería de pruebas en navegador (tarea V1, puerta obligatoria antes de publicar)

Se ejecuta sobre la copia compilada (`out/`) y se repite sobre el enlace de Railway. Cada caso se anota como PASA / FALLA con captura; un solo FALLA bloquea la publicación.

### A. Guion (camino feliz)
- Guion completo del Comedor (ESPEC_COMEDOR §1) y de La Burra (ESPEC_BURRA §1), **tres veces seguidas** con «Reiniciar demo» entre una y otra.
- El mismo guion en celular (390×844), tableta (1024×768), laptop de proyector (1280×720 y 1366×768) y escritorio (1920×1080); con zoom del navegador al 125 % y 150 %.

### B. Fuera de guion (lo que hará alguien del público o un nervio del presentador)
- Doble clic y clics muy rápidos en cada botón principal («Confirmar reserva», «Reportar falla», validar en puerta, simulaciones).
- Cada botón de demostración pulsado dos y tres veces seguidas, y en orden distinto al del guion.
- F5 (recargar) en cada ruta y en mitad de cada flujo; botón Atrás y Adelante del navegador; abrir cada ruta directamente por su dirección; cambiar de rol a mitad de un flujo.
- «Reiniciar demo» en cualquier momento, también con un diálogo abierto.
- Comedor: campo de la puerta con texto vacío, espacios, minúsculas, texto larguísimo, símbolos; el mismo carnet y el mismo código dos y tres veces; atención convencional hasta agotar; reservar con el servicio cerrado, agotado y planificado; cancelar y volver a reservar; «dos a la vez» y «alta demanda» repetidos y combinados; cambiar de servicio y de día en cada vista.
- La Burra: pausar, reanudar y cambiar velocidad repetidamente; dejar correr 10 minutos (los buses dan la vuelta); reportar falla dos veces; resolver y volver a reportar; cancelar una ruta y seleccionarla; perder y recuperar señal; recorrer las cuatro rutas y todos los paraderos; dejar la pestaña en segundo plano 2 minutos y volver; cambiar el tamaño de la ventana con el mapa abierto.

### C. Entorno
- Sin internet: todo funciona; el mapa muestra trazado, paraderos y buses sobre fondo neutro.
- Red lenta: el mapa no bloquea el resto de la pantalla.
- Navegador con datos viejos de una versión anterior, con datos corruptos y en modo privado.
- Chrome y Edge en Windows; Chrome en Android y Safari en iPhone si se va a mostrar en un teléfono real.
- Dos ventanas abiertas a la vez (por si alguien lo hace): no se rompe nada.

### D. Contenido
- Ortografía, tildes y signos de apertura en todas las pantallas; ningún texto cortado ni desbordado; ningún `undefined`, `NaN`, `null` ni código interno a la vista.
- Rótulos de DEMO / SIMULACIÓN presentes en todas las vistas.

## 4. Plan B para el día de la presentación

1. **Copia local** en la laptop con un archivo de un clic (`iniciar_demo.bat`) que la sirve y abre el navegador; probada sin internet.
2. **Enlace de Railway** como segunda vía (y para compartir después).
3. **Video grabado** del guion completo de las dos apps (2–3 min cada uno) como último recurso.
4. **Lista de verificación de 10 minutos antes**: abrir la copia local, «Reiniciar demo» en las dos apps, comprobar que el mapa carga, dejar abiertas las pestañas del guion, brillo y zoom del proyector.
5. **Guion impreso** con los pasos exactos y qué decir si algo se ve raro («es una simulación; reinicio y continúo»).
