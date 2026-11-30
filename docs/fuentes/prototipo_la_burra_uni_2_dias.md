# Prototipo comercial de La Burra UNI — Plan de 2 días

> **Objetivo:** construir una demostración visual, navegable e interactiva para presentar a la oficina de transporte de la UNI. **No es una plataforma operativa**: no habrá backend, base de datos, GPS físico, autenticación real ni notificaciones push reales.
>
> **Fuente:** documento «Requerimientos — App La Burra UNI», 21 de noviembre de 2026. Las rutas y funcionalidades reflejan ese documento; los horarios, posiciones, ETA, incidentes, pasajeros y métricas mostrados durante la demo serán **datos ficticios ilustrativos**, no información oficial ni en vivo.

## 1. Concepto de venta

**Mensaje principal:** «El estudiante ya no tiene que buscar avisos dispersos: sabe dónde está La Burra, cuánto falta y si ocurre una incidencia. Transporte puede monitorear y comunicarlo desde un solo lugar».

**Historia que se mostrará en 3–5 minutos:**
1. El estudiante entra y elige su ruta, por ejemplo *San Juan de Lurigancho*.
2. Ve un **mapa con bus animado**, paraderos, dirección y ETA ilustrativo de su paradero favorito.
3. Cambia al perfil conductor y pulsa **Reportar avería** (simulación).
4. Al volver al estudiante, el bus aparece con estado «Averiado» y un aviso urgente **dentro de la demo**.
5. En el panel de transporte, un coordinador revisa el incidente, marca un bus de reemplazo simulado y publica un aviso.
6. En el panel, los indicadores y el historial de incidencias se actualizan **en memoria**.

**Clave:** la demostración debe parecer un producto integrado, no una colección de pantallas desconectadas.

## 2. Alcance estricto (prioridades)

| Pri. | Pantalla/módulo | Funcionalidades para la demo | Qué NO construir ahora |
|---|---|---|---|
| **P0** | **Mapa del estudiante** | Selector de ruta, bus animado, trazado de ruta, paraderos, etiqueta de dirección, estado «en ruta/detenido/averiado», «última señal», ficha de bus | GPS real, seguimiento en segundo plano, cálculo de rutas real |
| **P0** | **Próximas llegadas** | Paradero favorito, próximas llegadas con ETA y horarios *simulados*, estado «ya pasó» y «sin servicio» | Motor ETA con tráfico y rutas oficiales verificadas |
| **P0** | **Panel de transporte** | Flota sobre mapa, resumen de unidades, viajes del día, incidencias abiertas, filtro por ruta/estado | CRUD persistente, auditoría real, exportaciones |
| **P0** | **Avisos e incidencias** | Simular avería, retraso, desvío y cancelación; prioridad, fecha, estado y actualización visible en estudiante/panel | Push FCM, SMS, WhatsApp/Facebook, SOS real |
| **P1** | **Vista del conductor** | Iniciar/finalizar viaje y reportar avería con botones grandes; estado sincronizado con las otras vistas | Transmisión GPS, permisos laborales, integración vehicular |
| **P1** | **Rutas y horarios** | Rutas del documento, paraderos ilustrativos, fichas de mañana/noche, favoritos | Horarios exactos sin validar por UNI |
| **P2** | **Ocupación** | Estados «con espacio / casi lleno / lleno», cifras ilustrativas | Conteo mediante QR, hardware o sensores |
| **P2** | **Reportes visuales** | Gráficos con puntualidad, viajes e incidencias *ficticios* | Analítica estadística, mantenimiento completo |

### Qué eliminar explícitamente del prototipo

- Registro real con correo UNI, DNI o integración institucional.
- Instalación de equipos GPS 4G, WebSockets, PostGIS, ingesta de telemetría y servidores.
- Notificaciones push a teléfonos, publicación automática en redes y contacto de seguridad.
- SOS real, detección automática de anomalías, QR de abordaje efectivo, registros personales.
- Integración con transporte público, pagos, mantenimiento completo y navegación del conductor.
- Promesas verificables de latencia, precisión ETA o cobertura basadas en datos reales.

## 3. Pantallas prioritarias — especificación visual

### Pantalla 1 — «¿Dónde está mi Burra?» (P0, estrella)

**Diseño:** vista móvil 390×844, mapa protagonista (aprox. 60% de pantalla), barra superior «La Burra UNI», selector de ruta y estado del servicio; tarjeta inferior con próximo bus.

**Elementos:**
- Tabs **Mapa / Horarios / Avisos**.
- Selector con las cuatro rutas citadas en el documento: **Carabayllo, Villa El Salvador, San Juan de Lurigancho y Puente Piedra**.
- Línea dibujada sobre el mapa y paraderos de ejemplo (usar coordenadas de demostración claramente identificadas como ficticias, o geometrías públicas verificadas si se desea realismo).
- Marcador de bus con número de unidad, sentido, estado y última señal.
- Animación suave recorriendo una polilínea predeterminada; tiempo acelerado opcional con controles «Reproducir/Pausar/Reiniciar».
- Al tocar un marcador: tarjeta «Unidad 03 · En ruta · Última señal: hace 8 s» **simulado**.
- Botón «Guardar ruta» que cambia favorito dentro de la sesión.
- Chip «MODO DEMO · ubicaciones simuladas» siempre visible.

**Interacción obligatoria:** al escoger otra ruta, cambian trazado, bus, lista de paraderos y ETA.

### Pantalla 2 — «Mi próximo bus» (P0)

**Diseño:** tarjeta principal muy visible con «Llega en 7 min» como dato ilustrativo; debajo lista de próximos paraderos y horarios.

**Elementos:**
- Ruta seleccionada y sentido «Hacia UNI / Retorno».
- Paradero favorito y selector de paradero.
- Cuenta regresiva o avance **simulado**, con actualización coherente con la animación del mapa.
- Estados «Bus en camino», «Bus retrasado», «Ya pasó» y «Sin servicio».
- Opción para cambiar mañana/noche sin inventar un calendario oficial.
- Aviso «ETA de demostración; no representa tráfico ni ubicación reales».

### Pantalla 3 — «Centro de control UNI» (P0)

**Diseño:** dashboard de escritorio con sidebar, mapa de flota grande y tarjetas KPI.

**Indicadores simulados:** unidades en ruta, detenidas, con incidencia, rutas activas, viajes del día.

**Componentes:**
- Mapa con las unidades de la demo y colores por estado.
- Tabla de unidades: ID, ruta, conductor ficticio, estado, última señal.
- Bandeja de incidentes abierta/cerrada.
- Filtros por ruta y estado.
- Acción «Gestionar incidencia»: marcar «En revisión», «Resuelta» o «Bus de reemplazo asignado».
- Historial visual de cambios de estado de la sesión.
- Sello «Indicadores simulados».

### Pantalla 4 — «Avisos e incidencias» (P0)

**Diseño:** tarjetas de avisos con prioridad: informativa, advertencia, urgente. Que aparezcan en la vista del estudiante y en el panel.

**Acciones de demo:**
- Crear aviso desde el panel (título, texto, ruta, prioridad) y visualizarlo instantáneamente en la bandeja del estudiante.
- «Simular avería unidad 03» → cambia a «Averiado» y genera aviso.
- «Simular retraso» → cambia estado y ETA ficticio.
- «Resolver incidente» → actualiza estado y agrega entrada al historial.
- Banner/Toast local «Aviso recibido (simulación)».

**No afirmar:** que se ha enviado un push real ni que se ha contactado a la UNI o emergencias.

### Pantalla 5 — «Conductor» (P1)

**Diseño:** móvil, botones grandes y pocos controles. Estado inicial «Viaje no iniciado».

**Acciones:** seleccionar unidad/ruta ficticia; «Iniciar viaje»; «Reportar falla»; «Finalizar viaje». El cambio impacta el mapa y panel dentro de la demo.

**Seguridad:** vista demostrativa para uso estacionado; no simular un botón SOS operativo. Si se enseña, mostrarlo deshabilitado con la leyenda «Solo demostración; no envía alertas a seguridad».

### Pantalla 6 — «Rutas y horarios» (P1)

**Diseño:** listado de rutas con identidad visual distinta y fichas de horarios mañana/noche.

**Datos:** rutas mencionadas en requerimientos; paraderos, tiempos, secuencias y salidas deben ser simulados si no están confirmados. No usar horarios ficticios sin rotularlos como tales.

### Pantalla 7 — «Indicadores y flota» (P2, solo si sobra tiempo)

**Gráficos:** viajes por ruta, incidencias por tipo, puntualidad media, tendencia semanal. Poner «Datos ficticios para demostración» en todos los gráficos.

## 4. Arquitectura SIN backend ni base de datos

**Recomendación:** Next.js + TypeScript + Tailwind CSS + shadcn/ui + Leaflet/React Leaflet (o MapLibre GL JS si prefieren). Para los gráficos, Recharts. Elija **una** librería de mapas; no intenten integrar varias.

- **Una única app web responsive** con rutas `/demo/estudiante`, `/demo/conductor`, `/demo/admin`. No construir apps nativas ahora.
- **Estado global** en Zustand o Context para mantener flota, incidencias, ruta seleccionada y viajes sincronizados entre vistas **dentro de una misma sesión/pestaña**.
- **Datos de ejemplo** en `src/data/mock.ts` con buses, rutas, paraderos, avisos, conductores ficticios y estadísticas.
- **Simulador** en `src/lib/simulator.ts`: cada 5–10 s de demo mueve marcadores a lo largo de una polilínea precargada y actualiza la marca de última señal. No utiliza GPS físico ni conexiones en vivo.
- **Persistencia opcional:** `localStorage` solo para favoritos y estado de demo en el navegador. Un botón «Restablecer demostración» devuelve los datos iniciales. No almacenen información personal real.
- **Mapa:** puede requerir internet para cargar teselas, aunque el resto del prototipo funciona localmente. Respetar condiciones de uso y atribución del proveedor de mapas.
- **Sin APIs privadas, secretos ni llaves personales** incrustadas en el cliente. Si alguna demo depende de una clave pública de mapas, revisar límites y restricciones.

**Nota de consistencia:** cambios entre pestañas distintas o equipos distintos **no se sincronizan** sin infraestructura adicional. Para la presentación, alternar las vistas del conductor, estudiante y admin en una misma sesión, o usar BroadcastChannel/localStorage con una prueba previa si quieren varias pestañas del mismo navegador. No prometer sincronización real.

### Modelo de datos simulado

```ts
// Tipos ilustrativos, no entidades de producción
interface Bus {
  id: string;
  routeId: string;
  tripDirection: 'HACIA_UNI' | 'RETORNO';
  state: 'EN_RUTA' | 'DETENIDO' | 'AVERIADO' | 'SIN_SENAL';
  positionIndex: number; // índice en la polilínea de DEMO
  lastSignalAt: number;
  occupancy: 'DISPONIBLE' | 'CASI_LLENO' | 'LLENO';
}
interface Route {
  id: string;
  name: string;
  color: string;
  path: [number, number][]; // recorrido ficticio o verificado
  stops: { id: string; name: string; position: [number, number] }[];
}
interface Incident {
  id: string;
  busId: string;
  routeId: string;
  type: 'AVERIA' | 'RETRASO' | 'DESVIO' | 'CANCELACION';
  status: 'ABIERTA' | 'EN_REVISION' | 'RESUELTA';
  priority: 'NORMAL' | 'URGENTE';
  description: string;
  createdAt: number;
}
```

## 5. Demo guionizada (4 minutos)

| Momento | Acción | Mensaje para el cliente |
|---|---|---|
| 0:00–0:40 | Mostrar estudiante, ruta habitual y próximo bus | «Ahora sabe qué unidad viene y dónde esperar» |
| 0:40–1:15 | Mostrar bus avanzando, paraderos y ETA | «Puede seguir el trayecto y recibir información más clara» |
| 1:15–1:50 | Conductor reporta avería | «Una falla ya no depende de mensajes dispersos» |
| 1:50–2:40 | Regresar a estudiante y mostrar alerta | «Todos los canales de la solución comparten el mismo estado» |
| 2:40–3:30 | Panel gestiona incidente y reemplazo ficticio | «Transporte puede coordinar desde un panel central» |
| 3:30–4:00 | Mostrar KPIs y cerrar con propuesta piloto | «Después validaríamos GPS, ETA y operación en una ruta real» |

**Antes de presentar:** pulsar «Restablecer demostración»; verificar que todas las pantallas parten de estados coherentes y que la animación reproduce la secuencia esperada.

## 6. Plan de 2 días con 2 desarrolladores

**Supuesto:** 2 personas con jornada intensa durante 2 días (aprox. 12–16 horas de equipo por día). Si solo tienen 2 horas cada uno por día, no es realista completar este alcance: priorizar mapa estudiante, ETA y panel simple.

### Día 1 — Producto visual y datos

| Bloque | Persona A | Persona B |
|---|---|---|
| Inicio | Inicializar Next.js, UI kit, navegación, identidad visual | Preparar `mock.ts`: 4 rutas, buses, incidentes, paraderos ficticios |
| Medio | Vista estudiante y selector de ruta | Mapa, polilíneas, paraderos, marcadores de bus |
| Tarde | Tarjetas ETA, rutas favoritas, avisos | Simulador de movimiento y estado global |
| Cierre | Integración UI móvil y responsive | Conexión mapa + ETA + ruta seleccionada |

**Entregable:** el estudiante puede elegir una ruta, ver el bus simulado y consultar un ETA coherente con la demo.

### Día 2 — Interacción, panel y presentación

| Bloque | Persona A | Persona B |
|---|---|---|
| Inicio | Panel administrador y KPIs | Vista conductor con iniciar viaje/reportar avería |
| Medio | Lista de incidentes, filtros, avisos | Sincronizar estados y simulación de avería/retraso |
| Tarde | Pulido visual, responsive, accesibilidad básica | Prueba de demo, manejo de errores, reinicio de escenario |
| Cierre | Ensayar discurso, capturas, recorrido | Corregir errores y desplegar demo estática |

**Entregable:** demo completa de 4 minutos, ejecutable en laptop y móvil, más enlace público opcional claramente etiquetado como demo.

### Criterios de aceptación del prototipo

- [ ] Cambio de ruta modifica mapa, buses, paraderos y tiempos ilustrativos.
- [ ] Marcador del bus se mueve automáticamente y permite pausar/reiniciar.
- [ ] El estado «sin señal» o «averiado» se refleja visualmente.
- [ ] Un reporte de avería genera una incidencia en panel y aviso en estudiante dentro de la misma sesión.
- [ ] Coordinación puede resolver una incidencia en la simulación.
- [ ] Todos los datos inventados aparecen etiquetados como «simulados / demo».
- [ ] Navegación entre perfiles sin credenciales reales.
- [ ] Funciona en pantalla móvil y de escritorio.
- [ ] Botón de reinicio deja el escenario listo para otra presentación.
- [ ] No hay acciones de emergencia reales ni captación de GPS de estudiantes.

## 7. Diseño visual recomendado

- **Estudiante:** enfoque móvil, mapa amplio, ETA grande, tarjetas limpias, detalles de ruta a dos toques.
- **Administrador:** aspecto de centro de control: KPI arriba, mapa a la izquierda, alertas y tabla de flota a la derecha.
- **Conductor:** botones muy grandes, estados claros, interacción mínima.
- Usar identidad visual inspirada en movilidad universitaria, sin atribuir carácter oficial al prototipo ni usar logotipos oficiales sin autorización.
- Emplear colores con significado estable: verde = en ruta, ámbar = retraso, rojo = incidencia, gris = sin señal. Añadir texto e iconos, no depender solo del color.
- Mostrar estado vacío y caída de señal, no solo el «caso ideal».

## 8. Prompt listo para IA de programación

```text
Actúa como arquitecto frontend senior y diseñador de producto.
Construye un prototipo comercial 100% frontend de "La Burra UNI" usando Next.js (App Router), TypeScript, Tailwind y shadcn/ui. Usa Leaflet o MapLibre (elige uno) para el mapa y Recharts opcional para reportes.

Objetivo: demo interactiva de 4 minutos para posibles responsables de transporte universitario. NO crear backend, BD, autenticación real, GPS real, WebSockets, push real ni integraciones externas de WhatsApp/Facebook o servicios de emergencia.

Rutas del DEMO: Carabayllo, Villa El Salvador, San Juan de Lurigancho y Puente Piedra. Emplea datos ficticios coherentes de unidades, paraderos, trazados, horarios y ETA; identifícalos visualmente como simulados. No inventes cifras oficiales.

Vistas:
1. /demo/estudiante: mapa grande, rutas seleccionables, buses animados sobre polilíneas, paraderos, sentido, estado, última señal, ETA ilustrativo, favoritos, pestaña avisos.
2. /demo/admin: flota sobre mapa, KPIs simulados, incidentes, filtros, acción para resolver o asignar reemplazo ficticio, creación de avisos locales.
3. /demo/conductor: selección de unidad, iniciar/finalizar viaje y reportar avería en modo demostración; botones grandes.

Crea estado compartido para que una avería de conductor cambie estado de bus, KPI de panel y avisos visibles al estudiante en una misma sesión del navegador. Añade un simulador determinista que mueva buses por una polilínea cada 5–10 s, controle escenarios de retraso y sin señal y mantenga ETA consistente con la progresión de la demo. Añade controles pausa, reproducir y restablecer demo.

Prioriza una UI profesional en móvil, transiciones suaves, accesibilidad, estados vacíos y manejo de errores. Mantén componentes claros, tipos estrictos y datos mock separados de lógica. Añade README con instrucciones de ejecución, guion de demo y lista de limitaciones. La etiqueta "SIMULACIÓN — NO ES GPS EN VIVO" debe ser visible. Nunca presentes SOS, notificaciones ni geolocalización como servicios reales.

Primero implementa los cuatro P0: mapa estudiante, ETA, panel y alertas. Después conductor. Deja ocupación y reportes avanzados como opcionales solo si sobra tiempo.
```

## 9. Propuesta para cerrar la reunión

**No vender la simulación como si ya existiera el servicio en vivo.** Presentarla como validación del diseño y del flujo de comunicación. Proponer un **piloto posterior en una sola ruta**, sujeto a validación de horarios y paraderos con Transporte, revisión de dispositivos GPS, acceso a datos y condiciones de conectividad.

**Preguntas que conviene llevar:**
1. ¿La UNI ya tiene GPS instalados? ¿Qué proveedor/protocolo usan?
2. ¿Quién actualizaría horarios y avisos oficiales?
3. ¿Cuáles son las rutas, paraderos y turnos vigentes?
4. ¿Qué equipos y conectividad pueden tener los conductores?
5. ¿Cuál sería una ruta piloto y cómo medirían éxito?

---

*Documento de propuesta para prototipo comercial, no especificación de producción ni oferta contractual. Preparado a partir del documento de requerimientos proporcionado.*
