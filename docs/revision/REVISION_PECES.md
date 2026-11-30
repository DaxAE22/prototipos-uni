# Revisión de peces dorados — Prototipos UNI (Comedor y La Burra)

**Fecha:** 21-11-2026
**Documentos revisados:** `docs/CONTRATO_COMUN.md`, `docs/ESPEC_COMEDOR.md`, `docs/ESPEC_BURRA.md` (los tres en versión 1, completos).
**Fuentes de contraste:** `docs/fuentes/prototipo_comedor_uni_2_dias.md` y `docs/fuentes/prototipo_la_burra_uni_2_dias.md` (mandan sobre el alcance); los dos `Requerimientos_*.md` (solo contexto).

## Estado de los revisores

| Revisor (lente) | Estado |
|---|---|
| `egm-design` (diseño y arquitectura) | completado |
| `egm-implementation-readiness` (preparación para implementar) | completado |
| `egm-comprehension` (lector nuevo) | completado |
| `egm-zoom-out` (simplicidad y alcance) | completado |

Cada revisor trabajó sin contexto previo y leyó los tres documentos y las cuatro fuentes. El de estilo de redacción no se lanzó, por indicación.

**Resultado:** 24 hallazgos deduplicados — 5 bloqueantes, 14 importantes, 5 menores.

**Veredicto:** el alcance P0 de los dos planes está cubierto y las cifras cuadran (500 = 60 + 320 + 120; 80 = 50 + 30). Las especificaciones todavía no están listas para repartirse en tareas paralelas: la frontera entre lógica y pantallas no está escrita y varias reglas del dominio admiten dos lecturas que dan implementaciones incompatibles.

**No comprobado:**
- Las tres guías de diseño que cita `CONTRATO_COMUN.md` §5 no se leyeron.
- El reparto de tareas y sus carpetas permitidas no figura en ningún documento, así que no se pudo revisar.
- Lo dicho sobre `persist` de Zustand, Next y Leaflet (hallazgos 15 y 24) es conocimiento general de esas bibliotecas; nadie lo ejecutó.

## Respuesta corta a las cinco preguntas

| Pregunta | Respuesta | Hallazgos |
|---|---|---|
| 1. Contradicciones | Sí. Internas: regla y prueba de `validarEntrega`; estado COMPLETO guardado y derivado; retraso frente a coherencia ETA–mapa; conductor P1 exigido por la historia. Frente a los planes: sincronización entre ventanas y el no-show. | 2, 6, 10, 13, 15, 17 |
| 2. P0 faltante o sobrante | No falta ninguna pantalla P0. Faltan tres detalles menores del plan del Comedor. Sobra lógica P1 exigida sin prioridad y varios añadidos que no piden los planes. | 16, 17, 20, 22 |
| 3. Reglas ambiguas | Sí; es el grueso de la revisión. | 1–14, 18 |
| 4. Pruebas | Las cuentas cuadran. Comedor 5 contradice su regla; Comedor 11, 13 y 15 y Burra 7, 11, 13 y 15 no se pueden escribir sin adivinar. Hay reglas P0 sin prueba y el invariante es una identidad. | 2, 8, 9, 12, 14, 18, 19 |
| 5. Simplificaciones | Ver la tabla del final. | — |

---

## Bloqueantes

### 1. La frontera entre lógica y pantallas no está escrita
- **Lentes:** diseño, preparación, lector nuevo.
- **Dónde:** `CONTRATO_COMUN.md` §3 reglas 3 y 5 (L55, L57) y §6.1–6.2 (L91–92); `ESPEC_COMEDOR.md` §4 (L57–73); `ESPEC_BURRA.md` §4 (L46–60).
- **Problema:** el contrato exige `{ ok: false, motivo: <código>, mensaje }`, pero ningún documento enumera los códigos, ni las firmas de los casos de uso, ni los nombres del almacén y de los selectores, ni los componentes de `src/compartido/`. Tampoco dice qué tarea va primero ni quién es dueño de `src/compartido/**`, `src/app/**` y la configuración; dos ejecutores en paralelo inventarían nombres que no encajan.
- **Cambio propuesto:**
  - En cada especificación, una sección «Interfaz pública de `aplicacion/`»: `src/<app>/aplicacion/index.ts` como única entrada para `ui/`; firmas TypeScript de cada caso de uso con ids `string`; nombre del almacén (`useComedor`, `useBurra`); lista de selectores con su tipo de retorno; tipo cerrado `Motivo`; claves de persistencia (`uni-comedor-v1`, `uni-burra-v1`).
  - Lista cerrada de motivos. Comedor: `SERVICIO_NO_ABIERTO`, `SIN_CUPO`, `TURNO_LLENO`, `YA_TIENE_RACION`, `NO_HABILITADO`, `CODIGO_NO_VALIDO`, `YA_ENTREGADA`, `SIN_RESERVA`, `RESERVA_NO_VIGENTE`, `NO_EXISTE`, `MOTIVO_VACIO`, `BAJO_LO_COMPROMETIDO`, `HORAS_INCOHERENTES`, `TRANSICION_NO_PERMITIDA`, `ESPERA_VACIA`, `YA_EN_ESPERA`. La Burra: `VIAJE_YA_INICIADO`, `BUS_AVERIADO`, `SIN_VIAJE`, `TRANSICION_NO_PERMITIDA`, `BUS_NO_DISPONIBLE`, `TEXTO_VACIO`, `NO_EXISTE`.
  - En el contrato §3: «las reglas son funciones puras de `dominio/`; `aplicacion/` solo las aplica al almacén y persiste», «`ui/` puede hacer `import type` desde `dominio/`», «`compartido/` no importa módulos: `SelectorRol` recibe `roles[]` y `BotonReiniciar` recibe `onReiniciar`», y de dónde sale el `actor` de la bitácora (el rol activo).
  - En el contrato §6, una tabla tarea → fase → carpetas: (0) cimientos: `compartido/`, `app/` y configuración; (1) `dominio/` + `datos/` + `aplicacion/` de cada app; (2) `ui/`, que solo arranca con la interfaz de (1) congelada.

### 2. `validarEntrega`: la regla y la prueba 5 se contradicen, y los códigos no tienen formato
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §4 (L62), §5 (L95), §6.4 (L112), §7 pruebas 4–6 (L131–133), §8 (L153).
- **Problema:** la regla dice que un carnet sin reserva activa da «Sin reserva», pero la prueba 5 exige por carnet el «mismo efecto que el punto 4», que incluye «segundo intento → ya entregada»; en el segundo pase el carnet ya no tiene reserva activa. Además no hay formato que distinga código de reserva de código de carnet, ni se dice qué codifican el QR y el código de barras, y el rechazo «reserva cancelada/vencida» no tiene resultado en la pantalla 6.4.
- **Cambio propuesto:**
  - Formato: código de reserva = `R-` + 6 dígitos correlativos de un contador del estado (sin azar); carnet = 8 dígitos. El QR codifica el código de reserva; el código de barras, el carnet.
  - Precedencia por código de reserva: inexistente → `CODIGO_NO_VALIDO`; ENTREGADA → `YA_ENTREGADA`; CANCELADA, VENCIDA o de otro servicio → `RESERVA_NO_VIGENTE`; CONFIRMADA → entrega.
  - Precedencia por carnet: desconocido → `CODIGO_NO_VALIDO`; ya recibió ración en el servicio (por reserva o convencional) → `YA_ENTREGADA`; tiene reserva CONFIRMADA → entrega; en otro caso → `SIN_RESERVA`.
  - Añadir a 6.4 el resultado «RESERVA NO VIGENTE» y fijar en `datos/`, como constantes exportadas, el código de reserva demo y el carnet demo (de dos beneficiarios distintos; ninguno es Andrea).

### 3. El reloj del Comedor nunca avanza y «servicio en curso» no está definido
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §3 (L53), §4 (L62), §5 (L89, L92), §6.1 (L103), §6.4 (L112), §6.5 (L115).
- **Problema:** el reloj arranca a las 11:40 y ningún caso de uso lo mueve, así que un ejecutor lo dejará fijo, otro pondrá un temporizador y otro abrirá la cena sola a las 14:30; con el reloj fijo, la bitácora y el gráfico por intervalo horario salen planos. «Servicio en curso» y «servicio activo» se usan sin definir y `validarEntrega(texto)` no recibe servicio.
- **Cambio propuesto:** escribir en §3: «El reloj no corre solo. Cada operación con éxito lo adelanta 1 minuto (las simulaciones en bloque, 1 minuto en total). Ningún estado cambia por la hora: abrir, cerrar y vencer ocurren solo con sus botones; las horas de apertura y cierre son texto informativo. `reiniciarDemo` lo devuelve a 11:40.» Y: «`servicioEnCursoId` es un campo del estado (semilla: almuerzo de hoy), cambiable con un selector en la terminal de puerta.» Firma: `validarEntrega(texto, servicioId)`.

### 4. La Burra: nadie es dueño del reloj y faltan todas las constantes del simulador
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_BURRA.md` §3 (L35–42), §4 `reproducir / pausar / cambiarVelocidad` (L49), §5 (L66), §6.2 (L82); `CONTRATO_COMUN.md` §4.4 (L66).
- **Problema:** existe `avanzar(estado, segundosDeDemo)`, pero no se dice quién lo llama ni cada cuánto, cuántos segundos de demostración vale un segundo real, cuánto vale la «velocidad de demostración» (término que además se usa para la velocidad del bus y para el multiplicador ×1/×10), ni si la app arranca reproduciendo. Con valores realistas el bus casi no se mueve en los 40 s del guion y «Llega en 7 min» no baja.
- **Cambio propuesto:**
  - Renombrar: `VELOCIDAD_BUS_MPS` (velocidad del bus) y `factorReloj` (multiplicador).
  - Fijar constantes en `src/burra/dominio/constantes.ts`. Valores de ejemplo, que pueden ajustarse pero deben quedar escritos: `VELOCIDAD_BUS_MPS = 8`; 1 s real = 30 s de demostración en velocidad normal; `TIC_REAL_MS = 1000`; `PERIODO_SENAL_S = 10`. Criterio para ajustarlos: que el ETA baje a la vista durante el guion.
  - Un único temporizador (`useRelojBurra()` en `src/burra/aplicacion/`), montado una vez en `src/app/burra/layout.tsx`; corre con cualquier rol. Cada tic llama a `avanzar(estado, 1 × factorReloj)` si está reproduciendo.
  - Semilla: reloj inicial fijado (p. ej. 06:40) y en reproducción.
  - Prueba nueva: `avanzar(e, a + b)` da lo mismo que `avanzar(avanzar(e, a), b)`; en pausa el estado no cambia.

### 5. La Burra: sentido, fin de trazado, «próximo bus» y ETA admiten varias lecturas
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_BURRA.md` §3 (L29–30, L37, L40), §6.2 (L82), §7 pruebas 2, 3, 10 y 12.
- **Problema:** «al llegar al final invierte el sentido o termina el viaje» deja la decisión al ejecutor; no se dice cómo se comparan `avance` y `distanciaEnRuta` en RETORNO (de eso depende «Ya pasó»), qué bus cuenta cuando la ruta tiene varios, qué estados son «en servicio», ni el redondeo del ETA.
- **Cambio propuesto** (la variante más simple; dos revisores propusieron invertir el sentido, que también vale si se escribe):
  - Cada bus tiene un `sentido` fijo en la semilla. `avance ∈ [0, L]` se mide desde el origen de ese sentido; al llegar a L vuelve a 0 con el mismo sentido (la demostración no se agota). Solo `finalizarViaje` termina un viaje.
  - Posición de un paradero en el sentido de marcha: `d = distanciaEnRuta` en HACIA_UNI y `d = L − distanciaEnRuta` en RETORNO. El paradero está pendiente si `d ≥ avance`.
  - `etaSegundos(bus, paradero) = (d − avance) / VELOCIDAD_BUS_MPS + retrasoRestante`. Solo los buses EN_RUTA dan ETA.
  - `proximoBus(rutaId, paraderoId)` = el bus EN_RUTA de la ruta y sentido elegidos con el paradero pendiente y menor ETA. Devuelve `{ tipo: 'EN_CAMINO' | 'RETRASADO', segundos, busId } | { tipo: 'YA_PASO' } | { tipo: 'SIN_SERVICIO' }`: `YA_PASO` si hay buses EN_RUTA pero ninguno con el paradero pendiente; `SIN_SERVICIO` si no hay ninguno EN_RUTA o la ruta está cancelada.
  - En pantalla: `ceil(segundos / 60)` minutos; por debajo de 60 s, «Llegando».

---

## Importantes

### 6. El estado del servicio se guarda y se deriva a la vez, sin tabla de transiciones
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §3 (L29, L33), §4 (L60, L68), reglas transversales (L79).
- **Problema:** `estado` se guarda con el valor COMPLETO, pero «pasa solo a COMPLETO cuando `disponibles = 0`» lo hace derivado, contra el principio de no guardar lo derivado. Con el servicio COMPLETO, `reservar` puede rechazar por «servicio no ABIERTO» en vez de «sin cupos», que es el estado P0 que ofrece la lista de espera; y no se dice qué se puede hacer en CERRADO.
- **Cambio propuesto:** guardar solo `PLANIFICADO | ABIERTO | CERRADO`; COMPLETO se calcula en un selector (`ABIERTO` y `disponibles = 0`). Transiciones: PLANIFICADO → ABIERTO, ABIERTO → CERRADO, CERRADO → ABIERTO; el resto, `TRANSICION_NO_PERMITIDA`. `reservar` y `unirseAEspera` solo en ABIERTO; con 0 disponibles el motivo es `SIN_CUPO`. Validar, atención convencional y cancelar funcionan en ABIERTO y CERRADO, no en PLANIFICADO. Cerrar no vence reservas. Orden de comprobación en `reservar`: no habilitado → servicio no abierto → ya tiene ración → sin cupos → turno lleno.

### 7. «Una ración por beneficiario» tiene huecos en las listas de rechazos
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §4 (L60, L63), regla transversal (L77), §7 prueba 8 (L135).
- **Problema:** `reservar` solo rechaza «ya tiene reserva activa», así que quien ya recibió ración puede reservar otra vez. `atencionConvencional` solo rechaza «ese carnet ya recibió ración», así que un carnet con reserva CONFIRMADA recibe la convencional y luego valida su reserva: dos raciones.
- **Cambio propuesto:** `reservar` rechaza con `YA_TIENE_RACION` si el beneficiario tiene reserva CONFIRMADA o cualquier entrega en ese servicio; tras CANCELADA o VENCIDA sí puede volver a reservar. `atencionConvencional` con carnet rechaza con `YA_TIENE_RACION` si tiene entrega o reserva CONFIRMADA (mensaje «Tiene reserva: pasa su carnet»), y con `CODIGO_NO_VALIDO` si el carnet no existe; sin carnet, la entrega es «sin identificar» y solo exige `disponibles > 0`. Una prueba por caso.

### 8. Turnos: la ocupación no está definida y la semilla no tiene números
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §3 (L34), §4 `reservar` y `editarTurno` (L60, L71), §5 (L90), §7 pruebas 10 y 13 (L137, L140).
- **Problema:** «turno lleno» no dice si cuentan las reservas ENTREGADA ni si la atención convencional ocupa turno, y la semilla dice «el de 11:30 aparece lleno» sin capacidades ni reparto. Si el cupo libre de los turnos suma menos que las 60 disponibles, hay raciones que no se pueden reservar y fallan las dos simulaciones de demanda.
- **Cambio propuesto:**
  - Regla: `ocupacion(turno)` = reservas CONFIRMADA + ENTREGADA de ese turno; la atención convencional no ocupa turno.
  - Semilla del almuerzo, coherente con 500 = 60 + 320 + 120: capacidad 125 por turno. 11:30: 90 ENTREGADA + 35 CONFIRMADA (125/125, lleno). 12:00: 110 CONFIRMADA. 12:30: 100 CONFIRMADA. 13:00: 75 CONFIRMADA. Más 30 entregas convencionales. Total: 320 confirmadas, 120 entregadas, 90 sitios libres en turnos (cubre las 60 disponibles).
  - Fijar la proporción «para llevar» (p. ej. 1 de cada 5, por orden) y repartir las horas de la semilla antes de las 11:40.
  - Prueba de semilla: cupo libre de turnos ≥ disponibles.

### 9. `simularAltaDemanda` y `simularDosALaVez` no son deterministas tal como están
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §4 (L69, L72), §6.1 (L103), §7 prueba 11 (L138).
- **Problema:** «hasta dejar pocas raciones» no da número y choca con «pasa a COMPLETO si llega a 0»; «deja una ración» no dice cómo, y con 0 disponibles la prueba 11 («exactamente una confirmada») no se cumple, pero la columna de rechazos es «—». Además `simularDosALaVez` agota el servicio: si se pulsa antes en el guion, Andrea ya no puede reservar.
- **Cambio propuesto:** `UMBRAL_POCAS = 20` (constante, no «configurable»). `simularAltaDemanda` crea reservas ficticias (beneficiarios `F-0001…` de un contador del estado, modalidad COMEDOR, primer turno con cupo) hasta `disponibles = 5`; si ya hay 5 o menos, no hace nada y devuelve `ok`. `simularDosALaVez`: rechaza con `SERVICIO_NO_ABIERTO` o `SIN_CUPO`; si no, crea ficticias hasta `disponibles = 1`, procesa en orden fijo dos `reservar` y devuelve `{ ok: true, confirmada, rechazada }`. Ambas dejan un solo evento resumen. Anotar en §1 que «dos a la vez» va al final del guion o seguido de «Reiniciar demo».

### 10. La Burra: el retraso sumado al ETA contradice la regla de coherencia con el mapa
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_BURRA.md` §3 (L30, L40–41), §4 `simularRetraso` (L53), §6.2 (L82), §7 prueba 11 (L111).
- **Problema:** «ETA = distancia ÷ velocidad, más el retraso simulado» choca con «el ETA mostrado y la posición del bus… nunca se contradicen»: el bus llegaría al paradero en el mapa con la tarjeta marcando aún N minutos. `Bus` no tiene campo para el retraso ni existe el estado del que salga «Bus retrasado».
- **Cambio propuesto:** añadir `Bus.retrasoRestante` (segundos de demostración, 0 por defecto). `simularRetraso(bus, minutos)` suma `minutos × 60`; en `avanzar`, mientras sea mayor que 0 el bus no se mueve y el valor se descuenta. «Bus retrasado» se deriva de `retrasoRestante > 0`; resolver la incidencia lo pone en 0. La prueba 11 se conserva (ETA sube `minutos × 60`) y se añade «con retraso pendiente el bus no avanza».

### 11. La Burra: «sin señal» es a la vez estado guardado y estado derivado
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_BURRA.md` §3 (L30, L38–39), §4 `simularPerdidaDeSenal` (L55), §5 (L68), §7 prueba 5 (L105).
- **Problema:** SIN_SENAL está en `Bus.estado`, pero «pasa a mostrarse SIN_SENAL» al superar 120 s lo trata como derivado; falta un campo que diga si el bus transmite, no se dice si ese bus sigue avanzando y ningún caso de uso recupera la señal. Con 1 s real = 1 s de demostración, el botón no mostraría nada durante 2 minutos de una demo de 4.
- **Cambio propuesto:** quitar SIN_SENAL de `Bus.estado` y añadir `transmite: boolean`. `sinSenal(bus, ahora)` = `ahora − ultimaSenal > 120` (120 exactos todavía no), salvo buses FUERA_DE_SERVICIO. Un bus que no transmite queda quieto en su última posición y no entra en `proximoBus`. `simularPerdidaDeSenal` fija `transmite = false` y `ultimaSenal = ahora − 121` (efecto inmediato); una segunda pulsación restablece la señal. Semilla: el bus sin señal tiene `ultimaSenal` = reloj inicial − 300 s.

### 12. La Burra: incidencias, cancelación, reemplazo e indicadores con reglas incompletas
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_BURRA.md` §3 `Incidencia` (L31), §4 (L54, L56–57, L62), §7 pruebas 7, 8 y 13 (L107–108, L113).
- **Problema:** «transición no permitida» no tiene tabla; «el bus vuelve a EN_RUTA o DETENIDO» no dice cuál; `busId` es obligatorio aunque desvío y cancelación son por ruta; «bus no disponible» no está definido; y los indicadores «con incidencia», «rutas activas» y «viajes del día» no tienen fórmula. Las pruebas 7 y 13 no se pueden escribir así.
- **Cambio propuesto:**
  - Transiciones: ABIERTA → EN_REVISION, ABIERTA → RESUELTA, EN_REVISION → RESUELTA; RESUELTA es final.
  - Al resolver una avería: EN_RUTA si `viajeIniciado`; si no, DETENIDO.
  - `busId?` opcional. Una ruta está cancelada mientras tenga una incidencia CANCELACION no resuelta; sus buses no avanzan hasta que se resuelve. El desvío solo crea incidencia y aviso.
  - El reemplazo es una etiqueta en la incidencia y en el aviso; no mueve ningún bus. Disponible = bus DETENIDO o FUERA_DE_SERVICIO sin incidencia abierta; la semilla incluye al menos uno.
  - Fórmulas: en ruta / detenidas / sin señal = buses por estado mostrado; con incidencia = buses con incidencia no RESUELTA; incidencias abiertas = ABIERTA + EN_REVISION; rutas activas = rutas no canceladas con algún bus EN_RUTA; viajes del día = constante de semilla + `iniciarViaje` con éxito.

### 13. La Burra: el conductor es P1, pero la historia y el criterio de terminado lo exigen; la semilla no fija el guion
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_BURRA.md` §1 punto 2 (L9), §2 (L22), §4 `iniciarViaje` (L50), §5 (L68), §6.4 (L88), §6.5 (L91), §8 (L122); `CONTRATO_COMUN.md` §7 (L102).
- **Problema:** `/burra/conductor/` es P1, pero la historia dice «cambia al perfil de conductor y pulsa Reportar falla» y el criterio pide «un reporte de falla del conductor»; el plan decía solo «un reporte de avería». Además la pantalla arranca en «Viaje no iniciado» mientras los buses de la semilla ya circulan (`iniciarViaje` se rechazaría), y nada fija que la Unidad 03 del botón «Simular avería unidad 03» esté en San Juan de Lurigancho.
- **Cambio propuesto:** declarar P0 un conductor mínimo: Unidad 03 preseleccionada, «Viaje en curso» y el botón «Reportar falla»; elegir unidad y ruta, iniciar, finalizar y el SOS deshabilitado quedan en P1. Añadir a §5 una tabla de semilla unidad → ruta, estado, sentido, avance inicial, `transmite`, `viajeIniciado`; la Unidad 03 va en San Juan de Lurigancho, EN_RUTA, HACIA_UNI, a unos 7 minutos del paradero favorito. Alternativa si no se quiere subir la prioridad: redactar el criterio como «un reporte de falla (del conductor o del botón del panel)».

### 14. La Burra: los trazados no se entregan y la prueba 15 no tiene tolerancia
- **Lentes:** preparación, lector nuevo, simplicidad.
- **Dónde:** `ESPEC_BURRA.md` §3 `Ruta` (L29), §5 (L66–67), §7 prueba 15 (L115).
- **Problema:** el ejecutor tendría que inventar las coordenadas «sobre avenidas reconocibles», y «todo paradero cae sobre su trazado» no fija margen: con coordenadas aproximadas la prueba falla o cada quien elige su tolerancia.
- **Cambio propuesto:** definir cada paradero solo con `distanciaEnRuta`; su `posicion` se obtiene interpolando sobre el trazado, y la longitud se calcula con haversine acumulado. Así la prueba 15 es cierta por construcción. Dar de 6 a 10 puntos de referencia por ruta o declarar aceptables polilíneas esquemáticas, en una tarea temprana de datos con revisión visual de César.

### 15. La sincronización entre dos ventanas pasa de opcional a regla, y choca con el reloj de La Burra
- **Lentes:** los cuatro.
- **Dónde:** `CONTRATO_COMUN.md` §2 (L23, L27) y §4.4 (L66); plan de La Burra L124, L127 y L131.
- **Problema:** el contrato afirma que «con `persist` y el evento `storage`, dos ventanas… también se actualizan entre sí», mientras el plan de La Burra habla de «una misma sesión/pestaña» y deja las varias pestañas como opcional «con una prueba previa». En La Burra, dos ventanas con temporizador avanzarían el reloj cada una y se sobrescribirían (bus a saltos o al doble); y `persist` no escucha `storage` por sí solo.
- **Cambio propuesto:** sustituir §4.4 por: «La presentación se hace en una sola ventana con el selector de rol. La actualización entre dos ventanas es opcional y solo para Comedor (un único `addEventListener('storage', …)` que rehidrata, en `aplicacion/`); La Burra no se sincroniza entre ventanas y no persiste en cada tic.» Fijar el patrón de hidratación en la tarea de cimientos: `skipHydration`, `rehydrate()` en un componente cliente del layout, `version` igual a la de la semilla (descarta estado viejo) y una pantalla «Cargando demo…» hasta rehidratar.

### 16. La lógica P1 está en la ruta crítica: casos de uso y pruebas no llevan prioridad
- **Lentes:** diseño, simplicidad.
- **Dónde:** `ESPEC_COMEDOR.md` §4 (L57–73) y §7 (L126–145); `ESPEC_BURRA.md` §4 (L44–62) y §7 (L99–115); `CONTRATO_COMUN.md` §6.2 (L92).
- **Problema:** solo las pantallas tienen prioridad; el contrato dice «las pruebas exigidas están listadas en cada especificación», así que el ejecutor de dominio implementará los 17 casos de uso y las 18 pruebas del Comedor antes de que exista una pantalla P0. `avisarRacionesLiberadas` y su banda en 6.1 no están en el plan de 2 días (vienen solo de los Requerimientos).
- **Cambio propuesto:** añadir columna de prioridad a §4 y §7 y entregar primero la lógica P0.
  - Comedor P0: `reservar`, `cancelarReserva`, `validarEntrega`, `atencionConvencional`, `registrarIntencion`, `unirseAEspera`, `abrirReservas` / `cerrarReservas`, `simularAltaDemanda`, `simularDosALaVez`, `simularVencimiento`, `reiniciarDemo`; pruebas 1–9, 11, 13, 14 y 17.
  - Comedor P1: `ofrecerAEspera` / `aceptarOferta`, `ajustarCapacidad`, `editarTurno`; pruebas 12 y 15.
  - Comedor, quitar o pasar a P1: `avisarRacionesLiberadas` y la banda de aviso.
  - La Burra P1: `iniciarViaje`, `finalizarViaje`, selección de unidad.

### 17. El no-show está en la historia como paso fijo, pero su único botón vive en una pantalla P1
- **Lentes:** diseño, simplicidad.
- **Dónde:** `ESPEC_COMEDOR.md` §1 punto 5 (L12), §2 (L24), §6.5 (L115), §6.7 (L121); plan del Comedor §1.5 (L17) y §5.5 (L167).
- **Problema:** la especificación convierte en paso fijo lo que el plan marca «Opcionalmente», y a la vez el plan lista «Simular no-show» entre las interacciones imprescindibles; el botón queda solo en `/comedor/admin/espera/`, que es P1.
- **Cambio propuesto:** poner «Simular vencimiento» en el centro de control P0 (6.5), aplicado a una reserva fija de la semilla. Reescribir el punto 5 como «Una reserva vence y su ración se libera (P0); se ofrece a otra persona (P1, si alcanza)».

### 18. Lista de espera y trazabilidad (P1): la prueba 15 no se puede implementar con el modelo escrito
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §3 `EntradaEspera` y `Evento` (L40, L42), §4 (L65–66), §5 (L94), §6.7 (L121), §7 prueba 15 (L142).
- **Problema:** las raciones no tienen identidad (son contadores derivados), pero la prueba pide que la oferta aceptada «conserva la trazabilidad con la reserva vencida» y ningún campo enlaza las dos reservas; con las 60 disponibles de la semilla ni siquiera hay una vencida que enlazar. `aceptarOferta` no tiene firma, rechazos, modalidad ni turno; no se dice si la oferta retiene la ración; y nada lleva una entrada a EXPIRADA.
- **Cambio propuesto:** añadir `Reserva.reasignadaDe?: string`. `ofrecerAEspera(servicioId)` marca OFERTA_ENVIADA al primero EN_ESPERA, sin retener ración. `aceptarOferta(servicioId, beneficiario)` ejecuta `reservar` (COMEDOR, primer turno con cupo; puede dar `SIN_CUPO`) y pone en `reasignadaDe` la reserva VENCIDA más reciente del servicio aún no enlazada, si existe. Eliminar EXPIRADA. Simplificación adicional: un solo botón «Ofrecer y aceptar (simulado)».

### 19. El invariante es una identidad y hay reglas P0 sin prueba
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §3 (L49–51) y §7 pruebas 10, 16 y 18 (L137, L143, L145); `ESPEC_BURRA.md` §7.
- **Problema:** `disponibles` se define como `planificadas + Σajustes − retenidas − entregadas`, así que el invariante se cumple por definición y las pruebas 1, 2 y 18 solo comprueban que nada sea negativo. Quedan sin prueba reglas P0: código inexistente, validar una reserva cancelada o vencida, servicio no abierto, transiciones de abrir y cerrar, paso a COMPLETO y vuelta, «para llevar descuenta del mismo total»; y en La Burra, fin de trazado, próximo bus con varios buses, pausa y factor de velocidad.
- **Cambio propuesto:**
  - Sustituir el invariante comprobado por cuatro estructurales: (a) cada reserva ENTREGADA tiene exactamente una `Entrega` con su `reservaCodigo`, y viceversa; (b) por servicio y beneficiario, como máximo una ración; (c) códigos de reserva únicos; (d) `ocupacion(turno) ≤ capacidad`; más `disponibles ≥ 0`. Aclarar que se comprueba en pruebas, no en ejecución.
  - Prueba 18: bastan unas 10–20 operaciones en secuencia fija; la versión de 200 al azar, solo si sobra tiempo.
  - Prueba 10: fijar que los turnos suman al menos la capacidad del caso, o reducirla a «con 2 raciones, la tercera se rechaza con `SIN_CUPO`».
  - Prueba 16: «los servicios de hoy y de mañana tienen conteos independientes» (la semilla tiene seis, no tres).
  - Añadir una prueba por cada regla P0 de la lista de arriba.

---

## Menores

### 20. Detalles P0 de los planes que las especificaciones omiten
- **Lentes:** los cuatro.
- **Dónde:** `ESPEC_COMEDOR.md` §6.1 (L103) y §8 (L149); plan del Comedor L29, L179 y L181; plan de La Burra §8 (README).
- **Problema:** faltan la «fotografía o ilustración del plato», el botón «Probar recorrido» o instrucciones breves (lo único que sostiene el criterio de «en menos de 30 segundos se entiende») y el estado «cargando». En La Burra falta el README con guion y limitaciones.
- **Cambio propuesto:** añadir a 6.1 «ilustración genérica del plato, con icono, sin fotos reales»; una tarjeta «Cómo recorrer la demo» de tres líneas en la portada; el estado «Cargando demo…» del hallazgo 15; y un README breve como parte de la tarea de cimientos.

### 21. Elementos de pantalla sin ubicación o con dos lecturas
- **Lentes:** preparación, lector nuevo, simplicidad.
- **Dónde:** `ESPEC_BURRA.md` §2 (L20, L23), §4 `cambiarTurno` (L48), §6.1 (L77), §6.2 (L82), §8 (L120); `CONTRATO_COMUN.md` §4.1 y §4.3 (L61–65).
- **Problema:** «Mi próximo bus» (P0) no tiene pestaña ni ruta; la pestaña Horarios es P0 pero su contenido es P1; «Reiniciar» en el mapa puede ser la animación o `reiniciarDemo`; no se dice en qué vistas va «Reiniciar demo» ni si reinicia rol y tema; `cambiarTurno` no dice qué cambia; y el «chip fijo de simulación» no tiene texto (el contrato dice «SIMULACIÓN — no es GPS en vivo», el plan «MODO DEMO · ubicaciones simuladas»).
- **Cambio propuesto:** «Mi próximo bus» es la tarjeta inferior desplegable de la pestaña Mapa. Horarios muestra la lista de paraderos y el rótulo de muestra mientras sea P0. «Reiniciar» del mapa ejecuta `reiniciarDemo`. «Reiniciar demo» va en la barra común de todas las vistas y no cambia rol ni tema. `cambiarTurno` solo cambia la ficha de horarios. El chip usa el texto del contrato.

### 22. Añadidos que no piden los planes y que conviene recortar o fijar
- **Lentes:** diseño, lector nuevo, simplicidad.
- **Dónde:** `ESPEC_COMEDOR.md` §3 (L36), §4 (L60), §6.1 (L103); `ESPEC_BURRA.md` §3 (L30, L32), §4 (L49, L59), §6.4 (L88); `CONTRATO_COMUN.md` §2 (L25), §4.9 (L71) y §5 (L78–81).
- **Problema:** hay piezas que vienen solo de los Requerimientos o de ninguna fuente y que suman trabajo sin aportar a la historia: `Beneficiario.estado` NO_HABILITADO (ninguna pantalla lo usa), `pasajeros` 50+30 y la columna «ocupación» en la tabla P0 (la ocupación es P2), `Aviso.leido` con su contador, y «`jsbarcode` (o `react-barcode`)», que deja la elección al ejecutor. El contrato §4.9 pide «código inválido» y «sin señal» a las dos apps, y cada uno aplica a una sola.
- **Cambio propuesto:** dejar NO_HABILITADO fuera o en P1; `pasajeros` y la columna de ocupación en P2; `Aviso.leido` y el contador de no leídos en P1; elegir `jsbarcode`; en §4.9, indicar a qué app aplica cada estado. El selector de tema y el tema azul son decisión de César: se señalan solo por su coste (verificar contraste AA dos veces); basta conservar las variables en un archivo y dejar el selector para «si sobra tiempo».

### 23. Vocabulario con varios nombres para lo mismo
- **Lente:** lector nuevo.
- **Dónde:** `ESPEC_COMEDOR.md` §3 (L46–51), §6.5 (L115); `ESPEC_BURRA.md` §2 (L16, L21); plan del Comedor L155.
- **Problema:** no-show = «no recogidas» = «inasistencias» = VENCIDA; retenidas = «reservadas» = «comprometido»; «cupo» vale para ración disponible y para sitio en un turno; «capacidad», para el total del servicio y para el turno; el rol «Transporte» vive en `/burra/admin/` y también se llama «coordinador». El invariante omite el término `salidas_justificadas` del plan sin decirlo.
- **Cambio propuesto:** añadir al contrato un glosario de 8 a 10 líneas con un término por concepto y la frase «`salidas_justificadas` = 0 en la demostración».

### 24. Riesgos técnicos sin dueño
- **Lentes:** diseño, preparación, simplicidad.
- **Dónde:** `CONTRATO_COMUN.md` §2 (L24, L27) y §6.3 (L93–94); `ESPEC_BURRA.md` §6.1 (L79); `ESPEC_COMEDOR.md` §5 (L90–91).
- **Problema:** nadie tiene asignado que Leaflet debe cargarse solo en cliente con exportación estática, cómo se detecta que las teselas no cargan para mostrar «Mapa base no disponible sin conexión» (requisito que el plan no pide), ni el tamaño en `localStorage` de una semilla con más de 700 reservas y entregas materializadas. Tampoco se dice cómo se aíslan las tareas paralelas: con `lint`, `test` y `build` obligatorios por tarea sobre una carpeta compartida, el código a medias de un ejecutor puede poner en rojo a otro.
- **Cambio propuesto:** añadir al contrato una sección «Riesgos y mitigaciones» de cinco líneas: mapa con `dynamic(..., { ssr: false })` y marcadores `divIcon`; fondo neutro siempre presente bajo las teselas, con el aviso disparado por `tileerror` (o bajar el aviso a P2); medir la semilla persistida en la tarea de datos; y la regla de aislamiento (un árbol de trabajo por tarea, o verificación limitada a las rutas propias hasta la integración).

---

## Simplificaciones que reducen riesgo sin perder la historia

| Se quita o se fija | Hallazgo | Historia que queda intacta |
|---|---|---|
| Interfaz de `aplicacion/` escrita y tareas por fases | 1 | Todo: es la condición para paralelizar |
| Tabla de precedencia de `validarEntrega` | 2 | «El mismo código o carnet no sirve dos veces» |
| Reloj del Comedor que avanza por operación, sin temporizador | 3 | Bitácora y gráfico horario con horas creíbles |
| Un solo temporizador y constantes fijas en La Burra | 4 | Bus que avanza y ETA que baja a la vista |
| Bucle de un solo sentido por bus | 5 | Mapa, sentido y «Ya pasó» |
| COMPLETO y «sin señal» derivados, no guardados | 6, 11 | «Sin cupos» y «sin señal» distinguibles |
| Retraso como bus detenido (`retrasoRestante`) | 10 | «Bus retrasado» coherente con el mapa |
| Reemplazo como etiqueta, sin mover flota | 12 | «Transporte asigna reemplazo y avisa» |
| Conductor mínimo con la Unidad 03 lista | 13 | «El conductor reporta la falla» en un toque |
| Paraderos definidos por distancia sobre el trazado | 14 | Mapa con paraderos; prueba 15 cierta por construcción |
| Presentar en una sola ventana; dos ventanas opcional y solo Comedor | 15 | Conductor → estudiante → panel en la misma sesión |
| Prioridad en casos de uso y pruebas; fuera `avisarRacionesLiberadas` | 16 | Menú → reserva → puerta → panel, completa |
| «Simular vencimiento» en el panel P0 | 17 | «Una reserva vence y la ración se libera» |
| Espera en un paso con `reasignadaDe`; fuera EXPIRADA | 18 | Línea de tiempo de la ración reasignada |

## Desacuerdos entre revisores y cómo se resolvieron aquí

- **Fin de trazado (hallazgo 5):** dos revisores propusieron bucle en el mismo sentido y dos, invertir el sentido. Se recomienda el bucle por ser lo más simple; cualquiera vale si queda escrito.
- **«Sin señal» (hallazgo 11):** tres revisores lo quieren derivado y uno, guardado. Se recomienda derivado, en línea con el principio de no guardar lo que se calcula.
- **Atención convencional a quien tiene reserva (hallazgo 7):** tres proponen rechazar con mensaje y uno, convertirla en validación. Se recomienda rechazar: es una sola regla y no mezcla dos casos de uso.
- **Bus al resolver una avería (hallazgo 12):** se recomienda «EN_RUTA si `viajeIniciado`; si no, DETENIDO», que respeta el texto actual; hubo propuestas de «siempre EN_RUTA» y de «FUERA_DE_SERVICIO».
- **Reemplazo (hallazgo 12):** tres proponen etiqueta y uno, que el bus empiece a circular. Se recomienda la etiqueta.
- **Gravedad:** el revisor de simplicidad no calificó nada como bloqueante (su criterio era «falta un P0 o un exceso tumba el plazo»). Los cinco bloqueantes de este informe lo son por el otro criterio: dos ejecutores producirían piezas incompatibles o la demostración no funcionaría.
