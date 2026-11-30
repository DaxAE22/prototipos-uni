# Rutas de «La Burra» (UNI): investigación y geometría para el prototipo

Generado: 2026-11-21. Datos: `rutas_burra.json` (en esta carpeta). Coordenadas en `[lat, lng]`.

## Fuentes halladas (solo dos son útiles)

| # | Fuente | Qué aporta |
|---|---|---|
| F1 | Portal UNI, «Renuevan flota vehicular de la UNI a ecoamigable para cubrir nuevas rutas» (la página muestra «Mié Dic 6», es decir 6-dic-2023): https://portal.uni.edu.pe/index.php/rss/item/6669-renuevan-flota-vehicular-de-la-uni-a-ecoamigable-para-cubrir-nuevas-rutas | Nombre «La burra», las 4 rutas, flota, capacidad, GNV, servicio en mañanas y noches |
| F2 | La República, «UNI renueva flota de buses y traslada a estudiantes a 10 distritos: rutas, horarios y quiénes acceden» (Pablo Zapata, jun-2024): https://larepublica.pe/sociedad/2024/06/18/uni-renueva-flota-de-buses-y-traslada-a-estudiantes-a-10-distritos-rutas-horarios-y-quienes-acceden-304344 | Lista ordenada de paraderos por ruta, hora de salida de la mañana, destino «Puerta 5 UNI» |

No se encontraron publicaciones de la página de Facebook «La Burra UNI» citadas en otros sitios, ni foros con el recorrido, ni horarios de noche. Las búsquedas sobre el boletín UNINFORMA 27-2024 (https://portal.uni.edu.pe/images//Uninforma/UNINFORMA-27-2024.pdf) solo confirman la compra de ómnibus ecoamigables; el PDF no pudo leerse (más de 10 MB). Todo es de 2023-2024: las rutas pueden haber cambiado.

## Datos generales

- **Confirmado (F1):** el servicio se llama «La burra». Tiene 4 rutas principales: Lima Norte hasta Carabayllo, sur hasta Villa El Salvador, este hasta San Juan de Lurigancho y Puente Piedra. Se evaluarían rutas nuevas.
- **Confirmado (F1):** hay 3 buses urbanos nuevos desde el periodo 2024-I y uno más previsto para el primer semestre del año siguiente. Con ellos la flota sería de 8 buses urbanos más 1 minibús interurbano de 32 plazas. La compra anterior fue en 2010.
- **Confirmado (F1, F2):** cada bus lleva 80 pasajeros (50 sentados y 30 de pie). Son Volkswagen con carrocería Modasa, a GNV, con aire acondicionado y audio y video.
- **Confirmado (F1):** recojo y traslado en las mañanas y en las noches.
- **Confirmado (F2):** el servicio es gratuito con carné universitario. F2 cifra en 960 los estudiantes transportados al día (eso equivale a unos 12 viajes de 80, cifra que no cuadra con los 8 buses de F1). F2 habla de «más de 10 distritos».
- **Puertas del campus (F2):** todas las rutas terminan en «Puerta 5 UNI». En la ruta Sur aparece también «Puerta Santa Anita». No se halló dónde queda la Puerta 5: no figura en OpenStreetMap. **Supuesto:** el final de todas las rutas se puso en el punto que OSM da para la UNI sobre la Av. Túpac Amaru (Rímac/SMP), en −12.02038, −77.04817.

## Qué es confirmado y qué es supuesto en el JSON

- `confirmado.existeRuta = true` en las 4 rutas (F1).
- `confirmado.paraderos = true`: los **nombres** y su **orden** vienen de F2. De la lista de F2 se tomaron 8 paraderos por ruta. Su **posición** NO viene de la fuente: se geocodificó con Nominatim y se ajustó al trazado (supuesto). Cada paradero lleva `confirmado: true` porque su nombre está en F2.
- `confirmado.recorrido = false`: F2 no nombra avenidas. El recorrido se dedujo de los paraderos y se trazó con OSRM.
- `horarios.manana`: la hora de salida desde el primer paradero es de F2 (`mananaConfirmado: true`). `horarios.noche` es una **muestra** (21:30 y 22:30) y `horarios.confirmado` vale `false`.

## Ruta `carabayllo`: Carabayllo, Ruta Norte (salida 05:35, F2)

Lista completa en F2: Torre Blanca, Manuel Prado, Ciro Alegría, Municipalidad de Carabayllo, San Felipe, Collique, Velazco, Pascana, Belaúnde, Santa Rosa, Puno, España, Correo, Politécnico, La Merced, Puerta 5 UNI.
Recorrido supuesto: toda la Av. Túpac Amaru, de Torre Blanca hasta la UNI. Es muy verosímil, porque los paraderos geocodificados caen sobre ella. **Longitud: 23 343 m (163 puntos).**

| Paradero | Distancia en ruta (m) | Nota |
|---|---|---|
| Torre Blanca | 0 | origen |
| Municipalidad de Carabayllo | 6 430 | |
| San Felipe | 9 083 | aprox.: cruce estimado (punto de Av. San Felipe a 780 m) |
| Pascana | 12 222 | |
| Belaúnde | 12 612 | aprox.: cruce con Av. Belaúnde Este |
| Puno | 14 181 | aprox.: cruce con Av. Puno |
| La Merced | 16 705 | |
| Puerta 5 UNI | 23 343 | posición supuesta |

## Ruta `ves`: Villa El Salvador, Ruta Sur (salida 05:35, F2)

Lista completa en F2: José Gálvez, La «G», Tottus VES, El Sol, Entrada VES, Real Plaza, Pesquero, Villa María, María Auxiliadora, Grifo, Ciudad, Atocongo, Tottus Atocongo, Puente Benavides, Puente Primavera, Jockey Plaza, Puerta Santa Anita, Puerta 5 UNI.
Recorrido supuesto: José Gálvez (Villa María del Triunfo, que limita con VES) → Av. Lima → Av. Pachacútec (Real Plaza y Terminal Pesquero) → Av. Los Héroes (Ciudad de Dios, Atocongo) → Panamericana Sur (Benavides, Primavera) → Vía de Evitamiento (pasa junto al Jockey Plaza y por Santa Anita) → Av. Caquetá → Av. Túpac Amaru.
Se descartaron Tottus VES, El Sol y Entrada VES como puntos de paso porque forzaban zigzags. Por eso el tramo VES interior es el menos fiel. **Longitud: 36 627 m (210 puntos).**

| Paradero | Distancia (m) | Nota |
|---|---|---|
| José Gálvez | 0 | origen (Villa Poeta José Gálvez, según OSM) |
| Real Plaza | 8 010 | Real Plaza de Av. Pachacútec |
| Pesquero | 9 034 | Terminal Pesquero de VMT |
| María Auxiliadora | 10 941 | hospital, a 180 m del trazado |
| Atocongo | 13 491 | |
| Jockey Plaza | 21 624 | sobre la Evitamiento, a unos 480 m del centro comercial |
| Puerta Santa Anita | 26 592 | posición supuesta (Evitamiento a la altura de Santa Anita) |
| Puerta 5 UNI | 36 627 | posición supuesta |

## Ruta `sjl`: San Juan de Lurigancho, Ruta Este (salida 05:45, F2)

Lista completa en F2: Portón, Grifo, Cruce de Motupe, Paradero 7, Paradero 5, Bayóvar, Santa Rosa, San Martín, Metro 8, San Carlos, Los Postes, Los Jardines, Fe y Alegría, Puerta 5 UNI.
Recorrido supuesto: Av. Fernando Wiese (OSM la escribe «Wiesse»), desde el paradero «Portón de Jicamarca», que existe en OSM → Av. Próceres de la Independencia (eje de la Línea 1) → Av. Lima → Av. Prolongación Tacna → Av. Samuel Alcázar → Av. Morro de Arica → Av. Túpac Amaru. **Longitud: 19 466 m (126 puntos).**

| Paradero | Distancia (m) |
|---|---|
| Portón (de Jicamarca) | 0 |
| Cruce de Motupe | 1 194 |
| Bayóvar | 4 154 |
| San Martín | 6 337 |
| San Carlos | 7 759 |
| Los Postes | 9 277 |
| Los Jardines | 10 597 |
| Puerta 5 UNI | 19 466 (supuesta) |

## Ruta `puente-piedra`: Puente Piedra (salida 05:15, F2)

Lista completa en F2: Arco Santa Rosa, Villa Estela, Hogar de Niñas, Fundición, Cruce Ventanilla, Óvalo Zapallal, Grifo El Norteño, Hospital de Puente Piedra, Rosa Luz, Plaza Vea de Pro, Puerta 5 UNI.
Recorrido supuesto: Panamericana Norte desde Santa Rosa → Av. Alfredo Mendiola → Av. Tomás Valle → Av. Túpac Amaru. El «Arco Santa Rosa» no figura en OSM, así que el origen se puso en la Panamericana Norte, dentro del distrito de Santa Rosa (posición supuesta). **Longitud: 31 241 m (131 puntos).**

| Paradero | Distancia (m) |
|---|---|
| Arco Santa Rosa | 0 (supuesta) |
| Villa Estela | 3 089 |
| Cruce Ventanilla | 6 520 |
| Óvalo Zapallal | 7 666 |
| Hospital de Puente Piedra | 10 888 |
| Rosa Luz | 13 353 |
| Plaza Vea de Pro | 20 134 |
| Puerta 5 UNI | 31 241 (supuesta) |

## Método y verificación

- Geocodificación con Nominatim (1 petición por segundo, con User-Agent propio). Trazado con el OSRM público (perfil de auto), con 4 a 7 puntos de paso por ruta. Se quitaron los puntos de paso que provocaban vueltas en U.
- Simplificación con Douglas-Peucker a 3 m de tolerancia, con puntos intermedios en las rectas largas para que ningún salto pase de 450 m. Resultado: de 111 a 210 puntos por ruta, con una desviación máxima de 3 m respecto del trazado OSRM. Paraderos proyectados sobre el trazado, con su distancia acumulada.
- Script de verificación (fuera del proyecto) con resultado TODO OK. Comprueba que cada ruta empieza a menos de 15 m de su origen y termina a 22 m del punto UNI. También que no hay saltos de más de 600 m (el máximo es 448 m), que todo cae dentro de lat −12.35/−11.75 y lng −77.20/−76.80, que las distancias de paraderos crecen estrictamente, que los paraderos quedan sobre el trazado (a menos de 0,1 m) y que no hay tramos de ida y vuelta.

## Atribución obligatoria en el prototipo

Mostrar en el mapa: **«© colaboradores de OpenStreetMap»**, con enlace a https://www.openstreetmap.org/copyright (licencia ODbL). Se recomienda añadir «Rutas calculadas con OSRM». El JSON lleva el campo `atribucion`.

## Advertencias

- Las rutas son **simuladas**. Los nombres y el orden de los paraderos son reales según F2 (2024), pero las avenidas exactas, las posiciones y la Puerta 5 son supuestos.
- F1 y F2 no coinciden en el tamaño de la flota (8 buses frente a 960 pasajeros al día). No hay horarios de noche publicados.
- No llamar en vivo a OSRM ni a Nominatim desde el prototipo: son servicios de demostración. Usar el JSON estático.
