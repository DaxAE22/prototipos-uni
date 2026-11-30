# Lista de verificación previa a la demostración

**Presentación:** Lunes 23 de noviembre de 2026  
**Copia local:** `http://127.0.0.1:4723/` (lanzada con `iniciar_demo.bat`; es también el plan B)

---

## 1. El día anterior (domingo 22 de noviembre de 2026)

- [ ] **Cargar la laptop al 100 %** y guardar su cargador (y adaptador de corriente si hace falta) en el maletín.
- [ ] **Probar el proyector o pantalla** con el cable/adaptador HDMI que se usará el lunes; comprobar que la imagen no se corta en los bordes ni queda borrosa.
- [ ] **Comprobar que `iniciar_demo.bat` arranca en un clic** en la misma laptop: al abrirlo debe levantarse la ventana negra de servidor y abrirse el navegador en `http://127.0.0.1:4723/` sin internet. *(Esta casilla la hace quien presenta en su ensayo: en la revisión automática solo se probó el servidor sin abrir navegador.)*
- [ ] **Comprobar a mano la pestaña en segundo plano:** con La Burra abierta, abrir otra pestaña 2 minutos y volver; el reloj y el mapa deben seguir sin errores.
- [ ] **Ensayar el guion completo (`docs/GUION_DEMO.md`) dos veces seguidas con cronómetro**, pulsando `«Reiniciar demo»` entre un ensayo y el siguiente. Objetivo: 1 minuto de portal y 4 a 5 minutos por cada aplicación.
- [ ] **Imprimir dos juegos de este documento y de `docs/GUION_DEMO.md`** (uno para quien presenta y uno de respaldo en la mesa).

---

## 2. Diez minutos antes de empezar (lunes 23 de noviembre de 2026)

### Arranque y prueba de entorno
- [ ] **Conectar la laptop a la corriente y al proyector.**
- [ ] **Abrir la copia local con doble clic en `iniciar_demo.bat`:**
  - *Qué hace:* inicia un servidor local propio dentro del equipo usando la carpeta compilada `out/` (sin internet y sin pedir permisos de red) y abre el navegador en **`http://127.0.0.1:4723/`**.
  - *Importante:* **minimizar la ventana negra, pero NO cerrarla** durante toda la presentación.
- [ ] **Comprobar sin internet:** desconectar brevemente el Wi-Fi (o confirmar en modo avión) que ambas aplicaciones navegan y validan sin errores; en La Burra, si no hay red, deben seguir viéndose el trazado de la ruta, los paraderos y los buses sobre fondo neutro (puede aparecer el aviso `«Mapa base no disponible sin conexión»`). Luego volver a conectar el Wi-Fi si la sala tiene internet estable para mostrar las calles del mapa.

### Estado limpio y orden de pestañas
- [ ] **Cerrar cualquier otra pestaña o ventana de la demo:** trabajar con **una sola ventana del navegador** (especialmente en La Burra UNI, donde tener dos pestañas abiertas a la vez hace que compitan sus relojes y una falla recién reportada puede perderse al cambiar de rol: **una sola pestaña de La Burra**).
- [ ] **Dejar abiertas únicamente las dos pestañas del guion, en orden:**
  1. Pestaña 1: `http://127.0.0.1:4723/comedor/estudiante/` (para reiniciar el Comedor; al final se vuelve al portal, ver abajo)
  2. Pestaña 2: `http://127.0.0.1:4723/burra/estudiante/`
- [ ] **Reiniciar las dos aplicaciones** (en el Comedor: ícono `«Reiniciar demo»` de la barra superior y `«Reiniciar ahora»`; en La Burra: botón `«Reiniciar demo»`; o abrir `http://127.0.0.1:4723/comedor/estudiante/?reiniciar=1` y `http://127.0.0.1:4723/burra/estudiante/?reiniciar=1`):
  - En **Comedor UNI**, verificar que **Almuerzo de hoy** muestra la banda **`60 disponibles`** (`«Reservas abiertas»`), el menú antes del botón `«Reservar ración»` y que **Andrea Torres** no tiene reserva activa.
  - En **La Burra UNI**, verificar que **San Juan de Lurigancho** está marcada, el reloj simulado corre desde **`06:40`**, la campana de avisos marca **`1`** y el marcador `«U03»` se mueve. Luego pulsar **`«Pausar»`** para que no avance mientras se presenta el Comedor; **al empezar la Parte 2, volver a pulsar `«Reiniciar demo»`** (el reloj corre 15 veces más rápido y vuelve a ponerse en marcha con el reinicio).
- [ ] **Comprobar que el mapa de La Burra carga completo** antes de pasar a la Pestaña 1 para iniciar la presentación.
- [ ] **Dejar la Pestaña 1 en el portal:** en el Comedor, pulsar `«Portal»` en la barra superior (o abrir `http://127.0.0.1:4723/`). Debe verse `«Los servicios del estudiante, en un solo portal»` y las cuatro tarjetas (`«Portal del alumno (INTRALU)»`, `«Mesa de Partes Virtual»`, `«Comedor UNI»`, `«La Burra UNI»`). La presentación empieza aquí (Parte 0 del guion). **No usar `?reiniciar=1` en el portal** a partir de este punto: borra también lo de La Burra y le quita la pausa.
- [ ] **Ver el portal entero sin desplazar:** a 1366×768 las cuatro tarjetas entran justo en la pantalla solo si el navegador está en **pantalla completa (`F11`)**; con las barras del navegador visibles hay que bajar un poco para ver los botones de la segunda fila. Si se presenta sin `F11`, bajar con la rueda antes de señalar `«Comedor UNI»` y `«La Burra UNI»`.
- [ ] **Probar el mapa con el ratón:** `«Acercar»`/`«Alejar»`, rueda y arrastrar mueven el mapa; un clic en un paradero lo elige (solo ese queda con rótulo fijo). Las flechas y `+`/`−` del teclado no hacen nada sobre el mapa: no usarlas. Un clic en `«U03»` abre su ventana sobre el bus; cerrarla con su `X` antes de seguir.
- [ ] **Ensayar una vez las piezas nuevas y reiniciar después** (no quedan cambios si se reinicia):
  - Portal: pulsar `«Ver cómo se integra»` en INTRALU y en Mesa de Partes, y volver con `«Volver al portal»` (el portal no guarda nada; no hace falta reiniciarlo). No pulsar `«Abrir el sitio actual»`.
  - Comedor: abrir y cerrar `«Información nutricional de muestra»`; en Administrador, abrir `«Bitácora reciente»` y pulsar `«Simular vencimiento»` (aviso «vencida: 1 ración liberada»); en Estudiante debe verse `«Raciones liberadas (simulado)»`. Reiniciar con el ícono y `«Reiniciar ahora»`.
  - La Burra: en Conductor, `«Reportar falla»`; en Estudiante, la campana pasa a **`2`** y aparece `«Aviso recibido (simulación)»` con `«Falla en Unidad 03»`; pulsar la campana abre `«Avisos»`. Si se va a mostrar el paso opcional, en Transporte elegir `«Carabayllo»` en `«Ruta objetivo»` y pulsar `«Simular cancelación»` (ruta roja discontinua `«Ruta cancelada · Carabayllo»`). Terminar con `«Reiniciar demo»`.

### Proyector, pantalla y respaldos a mano
- [ ] **Zoom del navegador al 100 %** en ambas pestañas (pulsar `Ctrl + 0` para asegurarlo).
- [ ] **Brillo al máximo y resolución cómoda del proyector** (por ejemplo 1366×768 o 1280×720, o 1920×1080 legible desde la mesa del jurado).
- [ ] **Activar «No molestar» en Windows** (para que no salten avisos de correo o mensajería sobre la demo).
- [ ] **Celular en silencio** (modo silencio o avión, sin vibración sobre la mesa).
- [ ] **Tener a la mano:** el **guion impreso (`docs/GUION_DEMO.md`)** sobre la mesa.
