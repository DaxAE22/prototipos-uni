## Veredicto: APTO CON CORRECCIONES

Auditoría en **solo lectura** de [INFORME_TECNICO_UNI_v2.md](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md) y sus diagramas en `docs/informe/diagramas_v2/`, contrastados contra [lista_auditoria.md](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/revision/lista_auditoria.md), [INTEGRACION_UNI_FUENTES.md](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/investigacion/INTEGRACION_UNI_FUENTES.md), [PLAN_INFORME_V2.md](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/PLAN_INFORME_V2.md) y [observaciones_arquitectura.md](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/fuentes/equipo_2026-11-23/observaciones_arquitectura.md). No se leyó `docs/interno/` ni se editó ningún archivo.

---

### BLOQUEANTE

Sin hallazgos bloqueantes. No hay filtraciones de precios/horas internas ni de herramientas, los totales aritméticos y el cronograma cuadran, no quedan marcadores `[COMPLETAR]`/`[CONFIRMAR]`, y las nueve observaciones de arquitectura están incorporadas en lo esencial.

---

### IMPORTANTE

1. **Garantía absoluta de no duplicación que contradice la Observación 2 (modo degradado)** — [INFORME_TECNICO_UNI_v2.md#L64](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L64) y [INFORME_TECNICO_UNI_v2.md#L137](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L137)
   - Cita (L64): «Una base de datos central lleva el conteo único de raciones e impide que dos personas obtengan la última ración a la vez o que una persona reciba dos raciones en el mismo servicio.»
   - Cita (L137): «- **Una base de datos central** que lleva el conteo único de raciones. Impide que dos personas obtengan la última ración a la vez y que una persona reciba dos raciones en el mismo servicio.»
   - Error: Promete sin salvedad que una persona no puede recibir dos raciones en el mismo servicio, lo que contradice la Observación 2 y la propia sección 11 (L348: «Con varias terminales desconectadas no se puede garantizar que una reserva no se use dos veces»). Debe acotarse a la operación en línea.
   - Corrección (L64): `Una base de datos central lleva el conteo único de raciones e impide, en operación con conexión, que dos personas obtengan la última ración a la vez o que una persona reciba dos raciones en el mismo servicio.`
   - Corrección (L137): `- **Una base de datos central** que lleva el conteo único de raciones. En operación con conexión, impide que dos personas obtengan la última ración a la vez y que una persona reciba dos raciones en el mismo servicio.`

2. **Dependencia de Fase 1 («equipos y red en la puerta») ausente en la sección 10 (Eje 3)** — [INFORME_TECNICO_UNI_v2.md#L211](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L211) frente a [INFORME_TECNICO_UNI_v2.md#L291-L293](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L291-L293)
   - Cita (L211): «Reglas aprobadas por Bienestar Universitario, incluidas las de operación sin conexión; equipos y red en la puerta»
   - Error: La tabla de fases exige a la universidad «equipos y red en la puerta» (terminal, lector de código de barras y conexión de red en el acceso del comedor) para iniciar la Fase 1, pero ese requerimiento no figura en la sección 10.1 (ni en OTI ni en Bienestar Universitario) ni en la 10.2.
   - Corrección (añadir al final de [INFORME_TECNICO_UNI_v2.md#L293](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L293)): `Disponer de los equipos de atención (terminal y lector de código de barras) y de la conexión de red en la puerta del comedor, en coordinación con la OTI.`

3. **Flecha continua hacia servicio externo y módulo `Avisos` incompleto en Figura 5 (Eje 4)** — [arquitectura.svg#L25](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/diagramas_v2/arquitectura.svg#L25) y [arquitectura.svg#L37-L45](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/diagramas_v2/arquitectura.svg#L37-L45)
   - Cita (L25): «`<line x1="420" y1="106" x2="458" y2="106" stroke="#222" marker-end="url(#f5)"/>`»
   - Error: (a) La caja `Cuenta institucional de Google` (L22) tiene borde punteado y la leyenda (pie L146 y L47 del SVG) asigna línea punteada a servicios externos/de la universidad, pero la flecha de conexión en L25 es continua (a diferencia de L18 y L51-L54). (b) En el texto (L140, L176), `Comedor UNI` y `La Burra UNI` generan avisos y el módulo `Avisos` persiste la bandeja interna y preferencias en la base de datos central, pero en el diagrama `Avisos` solo recibe una flecha desde `Portal del estudiante` (L30) y no tiene conexión hacia `Base de datos central` (L43).
   - Corrección (L25): `<line x1="420" y1="106" x2="458" y2="106" stroke="#222" stroke-dasharray="4 3" marker-end="url(#f5)"/>`
   - Corrección (agregar tras L42 en `arquitectura.svg`): `<line x1="520" y1="196" x2="520" y2="214" stroke="#222" marker-end="url(#f5)"/>`

4. **Fuentes secundarias tratadas como hecho sin advertencia de validación (Eje 1)** — [INFORME_TECNICO_UNI_v2.md#L80](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L80), [INFORME_TECNICO_UNI_v2.md#L198](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L198) y [INFORME_TECNICO_UNI_v2.md#L395](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L395)
   - Cita (L80): «`| La Burra UNI: buses en vivo, avisos y fallas | Área de Transporte de la Unidad de Servicios Generales | En el prototipo, sin ingreso; en operación, con la cuenta institucional | Prototipo navegable |`»
   - Cita (L198): «`| Rutas | 4 (Carabayllo, Puente Piedra, San Juan de Lurigancho y Villa El Salvador), todas hacia la Puerta 5 | Prensa, junio de 2024 |`»
   - Cita (L395): «`- Ley N.° 30096, Ley de Delitos Informáticos (art. 2): https://leyes.congreso.gob.pe/Documentos/ExpVirPal/Texto_Consolidado/30096-TXM.pdf`»
   - Error: En [INTEGRACION_UNI_FUENTES.md#L280-L284](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/investigacion/INTEGRACION_UNI_FUENTES.md#L280-L284) tanto el nombre de la unidad responsable de buses como las 4 rutas proceden solo de prensa («fuente secundaria»), pero en L80 se afirma sin `(por confirmar)` (a diferencia de L79) y en L198 no se marca como dato por validar. En [INTEGRACION_UNI_FUENTES.md#L149-L151](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/investigacion/INTEGRACION_UNI_FUENTES.md#L149-L151), la Ley N.° 30096 está marcada como «fuente secundaria (cita tomada del resumen del buscador; el PDF consolidado no se leyó)», pero en el anexo L395 se presenta como lectura directa del texto consolidado.
   - Corrección (L80): `| La Burra UNI: buses en vivo, avisos y fallas | Área de Transporte de la Unidad de Servicios Generales (por confirmar) | En el prototipo, sin ingreso; en operación, con la cuenta institucional | Prototipo navegable |`
   - Corrección (L198): `| Rutas | 4 (Carabayllo, Puente Piedra, San Juan de Lurigancho y Villa El Salvador), todas hacia la Puerta 5 (por validar con Transporte) | Prensa, junio de 2024 (fuente secundaria) |`
   - Corrección (L395): `- Ley N.° 30096, Ley de Delitos Informáticos (art. 2; referencia secundaria por verificar en el texto consolidado): https://leyes.congreso.gob.pe/Documentos/ExpVirPal/Texto_Consolidado/30096-TXM.pdf`

5. **Campos de la proyección mínima de `Persona` incompletos frente a la Observación 7 y la sección 10.3** — [INFORME_TECNICO_UNI_v2.md#L169](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L169) y [INFORME_TECNICO_UNI_v2.md#L264](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L264)
   - Cita (L169): «`| Persona | Código universitario, correo institucional, categoría, condición de alumno activo, fecha de actualización | Proyección mínima del padrón (DIRCE) y cuenta institucional | Sí |`»
   - Cita (L264): «Se guarda solo lo necesario: código, categoría y movimientos de reserva y entrega.»
   - Error: La Observación 7 y la sección 4.3 (L108, L110) exigen conservar `facultad`, `fuente` y `fecha de actualización`, y el contrato de consulta en 10.3 (L328-L334) agrega además `ciclo_vigente`. La tabla 5.2 (L169) omite `facultad`, `ciclo vigente` y `fuente`, mientras que L264 enumera una lista aún más corta que diverge de 5.2 y 10.3.
   - Corrección (L169): `| Persona | Código universitario, correo institucional, categoría, facultad, ciclo vigente, condición de alumno activo, fuente y fecha de actualización | Proyección mínima del padrón (DIRCE) y cuenta institucional | Sí |`
   - Corrección (L264, fragmento): `Se guarda solo la proyección mínima autorizada (sección 5.2) y los movimientos de reserva y entrega.`

6. **Siglas y términos técnicos sin explicar en su primera mención (Eje 7)** — [INFORME_TECNICO_UNI_v2.md#L17](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L17), [INFORME_TECNICO_UNI_v2.md#L155](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L155) y [nivel3.svg#L9](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/diagramas_v2/nivel3.svg#L9)
   - Cita (L17): «Un servicio de consulta del padrón de alumnos (DIRCE) y otro, de solo lectura, del estado de los trámites (OTI)»
   - Cita (L155): «`| Servicios del servidor | Un servicio del Comedor y otro de La Burra, por HTTPS; el lenguaje se fija con la OTI | Separa el pico del almuerzo del flujo de posiciones |`»
   - Cita (`nivel3.svg#L9`): «`<text x="110" y="142" text-anchor="middle" font-weight="bold">Trámites (SGDUNI, OTI)</text>`»
   - Error: `DIRCE` aparece en la página 1 (L17 y L23) sin explicación y recién se expande en la sección 3 (L77). `HTTPS` aparece sin explicación en 5.1 (L155) y recién se explica en la sección 9 (L278). `SGDUNI` figura en la Figura 3 (`nivel3.svg#L9`) sin haber sido presentado ni explicado en ningún lugar del cuerpo del informe.
   - Corrección (L17): `Un servicio de consulta del padrón de alumnos (DIRCE, la Dirección de Registro Central y Estadística) y otro, de solo lectura, del estado de los trámites (OTI)`
   - Corrección (L155): `| Servicios del servidor | Un servicio del Comedor y otro de La Burra, sobre conexiones cifradas por internet (HTTPS); el lenguaje se fija con la OTI | Separa el pico del almuerzo del flujo de posiciones |`
   - Corrección (`nivel3.svg#L9`): `<text x="110" y="142" text-anchor="middle" font-weight="bold">Mesa de Partes (OTI)</text>`

7. **Mitigaciones en riesgos que exigen aprobación o contratación del cliente sin condicionarlo (Eje 5)** — [INFORME_TECNICO_UNI_v2.md#L345](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L345), [INFORME_TECNICO_UNI_v2.md#L346](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L346) y [INFORME_TECNICO_UNI_v2.md#L351](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L351)
   - Cita (L345): «Se usa un ingreso transitorio con correo institucional y código del alumno, preparado para pasar al ingreso con la cuenta institucional sin cambiar el resto del sistema.»
   - Cita (L346): «El mapa muestra la hora de la última posición y marca el bus «sin señal» a los 120 segundos, sin mostrar una posición falsa. El piloto mide la continuidad; si la operación requiere rastreo permanente, se pasa a una aplicación móvil con ubicación en segundo plano o a equipos GPS fijos, previa compra e instalación por la universidad.»
   - Cita (L351): «Se usa un proveedor de mapas con condiciones de servicio; si falla, el mapa muestra un fondo neutro con las rutas, los paraderos y los buses.»
   - Error: En L345 el ingreso transitorio requiere aprobación de la OTI; en L351 contratar un proveedor de mapas con condiciones de servicio (hasta USD 30/mes) requiere contratación por la universidad; en L346 pasar a una aplicación móvil nativa tampoco está en el alcance actual sin acuerdo previo, y además fija «a los 120 segundos» cuando en L294 se pide a Transporte definir el tiempo de vencimiento.
   - Corrección (L345): `Si la OTI lo aprueba, se usa un ingreso transitorio con correo institucional y código del alumno, preparado para pasar al ingreso con la cuenta institucional sin cambiar el resto del sistema.`
   - Corrección (L346): `El mapa muestra la hora de la última posición y marca el bus «sin señal» al vencer el plazo acordado con Transporte (120 segundos en el prototipo), sin mostrar una posición falsa. El piloto mide la continuidad; si la operación requiere rastreo permanente, se acuerda incorporar una aplicación móvil con ubicación en segundo plano o se pasa a equipos GPS fijos, previa compra e instalación por la universidad.`
   - Corrección (L351): `Previa contratación por la universidad, se usa un proveedor de mapas con condiciones de servicio; si falla, el mapa muestra un fondo neutro con las rutas, los paraderos y los buses.`

---

### MENOR

1. **Rótulo de rastreo en Figura 5 omite la aplicación móvil (Observación 3)** — [arquitectura.svg#L49](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/diagramas_v2/arquitectura.svg#L49)
   - Cita: «`<text x="310" y="322" text-anchor="middle" font-size="10">(se valida en el piloto) o GPS fijo</text>`»
   - Error: La Observación 3 y la sección 5 (L139) contemplan tres opciones: celular del conductor (piloto), aplicación móvil con ubicación en segundo plano o equipo GPS fijo. El diagrama omite la aplicación móvil.
   - Corrección: `<text x="310" y="322" text-anchor="middle" font-size="10">(piloto), app móvil o GPS fijo</text>`

2. **Flecha demasiado corta entre `Mesa de Partes (OTI)` y el portal (Eje 4)** — [arquitectura.svg#L18](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/diagramas_v2/arquitectura.svg#L18)
   - Cita: «`<line x1="110" y1="106" x2="123" y2="106" stroke="#222" stroke-dasharray="4 3" marker-end="url(#f5)"/>`»
   - Error: Mide solo 13 px (la punta de flecha consume ~7 px), por lo que el trazo punteado casi no se distingue en impresión.
   - Corrección: Reducir el ancho de `Portal del estudiante` (L19) de `295` a `280` desplazándolo a `x="140"` (centro `x="280"`) y alargar la flecha a `<line x1="110" y1="106" x2="138" y2="106" stroke="#222" stroke-dasharray="4 3" marker-end="url(#f5)"/>`.

3. **Redondeo en el costo máximo de rastreadores GPS y carácter referencial (Ejes 1 y 2)** — [INFORME_TECNICO_UNI_v2.md#L250](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L250)
   - Cita: «Los rastreadores 4G se venden en Perú entre S/ 149 y S/ 239,70 por unidad (precios de tienda, variables): de S/ 1 341 a S/ 2 157 para 9 vehículos, más la instalación, que debe cotizarse para buses.»
   - Error: `9 × 239,70 = 2 157,30` (redondeado a `2 157` sin indicar «unos»); además, en `INTEGRACION_UNI_FUENTES.md#L374-L377` son precios de fuente secundaria que también deben cotizarse formalmente. (Nota aritmética: en L241 `9 × (1 + 20 × 0,0625) = USD 20,25`, donde sí se aclara «unos 20»).
   - Corrección: `Los rastreadores 4G figuran en tiendas en Perú entre S/ 149 y S/ 239,70 por unidad (precios referenciales de fuente secundaria, variables): de S/ 1 341 a S/ 2 157,30 para 9 vehículos, que deben cotizarse junto con la instalación para buses.`

4. **Fila `Dirección web` sin etiqueta de nivel de despliegue (Observación 10)** — [INFORME_TECNICO_UNI_v2.md#L242](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L242)
   - Cita: «`| Dirección web | Supuesto: una dirección propia dentro de uni.edu.pe (subdominio), sin costo adicional | 0 |`»
   - Error: La Observación 10 pide rotular cada costo de la sección 8 por nivel; esta fila es la única de la tabla sin el prefijo «Piloto y producción».
   - Corrección: `| Dirección web | Piloto y producción. Supuesto: una dirección propia dentro de uni.edu.pe (subdominio), sin costo adicional | 0 |`

5. **Siglas `USD`, `SGTD` y `NTP-ISO/IEC 27001` sin explicar en primera mención (Eje 7)** — [INFORME_TECNICO_UNI_v2.md#L21](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L21) y [INFORME_TECNICO_UNI_v2.md#L267](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/INFORME_TECNICO_UNI_v2.md#L267)
   - Cita (L21): «La infraestructura en la nube cuesta entre USD 39 y USD 213 al mes para el piloto y la producción básica (sección 8).»
   - Cita (L267): «conforme a la NTP-ISO/IEC 27001 vigente (R.S. N.° 003-2023-PCM/SGTD, num. 1.1)»
   - Error: `USD` se explica recién en L231 («dólares estadounidenses»); `SGTD` se explica recién en L308 («Secretaría de Gobierno y Transformación Digital»); `NTP-ISO/IEC 27001` no se glosa brevemente.
   - Corrección (L21): `La infraestructura en la nube cuesta entre USD 39 y USD 213 (dólares estadounidenses) al mes para el piloto y la producción básica (sección 8).`
   - Corrección (L267, fragmento): `conforme a la norma técnica peruana de seguridad de la información NTP-ISO/IEC 27001 vigente (R.S. N.° 003-2023-PCM/SGTD —Secretaría de Gobierno y Transformación Digital—, num. 1.1)`

6. **Extensión del PDF en 19 páginas por 5 líneas huérfanas (Eje 7)** — [AGX_UNI_Informe_Tecnico_Unificacion_v2.pdf](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/informe/AGX_UNI_Informe_Tecnico_Unificacion_v2.pdf) (pág. 19)
   - Cita (pág. 19): «Rastreadores GPS (tiendas en Perú): https://www.falabella.com.pe/falabella-pe/shop/localizador-de-celular · https://www.mercadolibre.com.pe/tienda/sinotrack»
   - Error: [PLAN_INFORME_V2.md#L54](file:///C:/Agentrax/.agx/trabajo/uni_prototipos/docs/PLAN_INFORME_V2.md#L54) fija una extensión orientativa de 14 a 18 páginas. El PDF compilado llega a 19 páginas solo por el último ítem del anexo (5 líneas / 288 caracteres).
   - Corrección: Compactar 2–3 líneas en las descripciones del Anexo (L367-L403) antes de recompilar para cerrar en 18 páginas exactas.

---

### Resumen por ejes de auditoría

- **Eje 1 (Fuentes y normas):** Con hallazgos (Importante #4 y Menor #3). Todas las atribuciones de artículos/numerales normativos son correctas y la cita de segunda mano de la R.S. 003-2023-PCM/SGTD vía SUNAT sí está correctamente indicada en el anexo (L394).
- **Eje 2 (Cifras que cuadran):** Solo un redondeo menor (Menor #3). Todas las sumas y productos principales cuadran (`24+15=39`; `25+50+55+20=150`; `39+30+13=82`; `150+30+13+20=213`; `30+13+20=63`; `850+2350+750=3950`; `149×9=1341`; orden en paréntesis exacto; resumen idéntico a secciones 7 y 8).
- **Eje 3 (Plazos coherentes):** Con un hallazgo (Importante #2). Las duraciones y barras medidas en `cronograma.svg` (23,5 px/semana: F0 sem 1–2, F1 sem 3–8/10, F2 sem 5–10/12, F3 sem 3–5/6, F4 sem 11–14/18) cuadran con exactitud con la tabla y el texto (14 a 18 semanas).
- **Eje 4 (Diagramas):** Con hallazgos en `arquitectura.svg` y `nivel3.svg` (Importante #3, Importante #6, Menor #1 y Menor #2). Sin cajas sueltas ni desbordes de texto medidos en los 6 SVG; legibles en blanco y negro.
- **Eje 5 (Promesas condicionadas):** Con un hallazgo en mitigaciones de la sección 11 (Importante #7). Plazos del resumen bien condicionados, obligaciones legales presentadas como propias de la universidad y prototipo descrito sin promesas falsas.
- **Eje 6 (Lo que no debe estar):** Sin hallazgos.
- **Eje 7 (Lectura para un directivo no técnico):** Con hallazgos (Importante #6, Menor #5 y Menor #6). Respuesta en la primera página, registro impersonal y frases claras.

---

### Comprobación de las nueve observaciones de arquitectura

| Obs. | Estado | Verificación en texto y diagramas |
|---|---|---|
| **2 (sin internet)** | Aplicada con contradicción parcial | Textos propuestos aplicados en 2.5 (L67), 5 (L138), 9 (L280), 10.1 (L293, 6 definiciones) y 11 (L348). **Pendiente corregir L64 y L137** (Importante #1). |
| **3 (rastreo web)** | Aplicada (ajuste menor en SVG y riesgo) | Texto propuesto aplicado en 2.5 (L65), 5 (L139), 7 (L212), 8 (L241), 10.1 (L294) y 11 (L346). Ajustar «app móvil» en `arquitectura.svg#L49` (Menor #1) y plazo de 120 s / alcance de app móvil en L346 (Importante #7). |
| **4 (misma identidad institucional)** | Aplicada sin contradicciones | Renombrado en todo el texto (L16, L57, L69, L94-L104, L213, L302, L343, L359), en `nivel2.svg` y en `cronograma.svg`. Sin apariciones residuales de «un solo ingreso» ni «una sola vez». |
| **7 («se leen, no se copian»)** | Aplicada (ajuste de campos en 5.2 y 9) | Texto propuesto aplicado en 4.3 (L110), pie y texto de `nivel3.svg`, `alternativa.svg` y 10.1 (L292); cero menciones a «no se copian». **Alinear campos de `Persona` en L169 y L264** con L108/L110/10.3 (Importante #5). |
| **8 (acceso a DIRCE)** | Aplicada sin contradicciones | Orden preferente (1. API, 2. vista controlada con los 6 resguardos, 3. archivo cifrado) consistente en 4.3 (L112), 4.4 (L124), 4.5 (L128), 10.1–10.3, `nivel3.svg` y `arquitectura.svg`. |
| **10 (respaldo ≠ alta disponibilidad)** | Aplicada (ajuste menor en 1 fila de sec. 8) | Texto en 6 (L202) con explicación de RPO/RTO, costos separados por nivel en 8 (sin inventar precios de HA), 6 definiciones en 10.2 (L306) y coherente en 1, 7, 11 y `arquitectura.svg`. Agregar etiqueta de nivel en L242 (Menor #4). |
| **15 (bitácora)** | Aplicada sin contradicciones | Texto propuesto aplicado en 5 (L141), 9 (L266, L281) y `arquitectura.svg` (L45). Cero menciones a «inalterable» o «no se puede alterar». |
| **16 (notificaciones web)** | Aplicada sin contradicciones | Texto propuesto literal en 2.5 (L68) y 5 (L140); coherente en 5.1 (L159), 5.2 (L176), 8 (L240), 11 (L349) y `arquitectura.svg` (L39). |
| **20 (cabina)** | Aplicada sin contradicciones | Regla de operación en 2.3 (L51) con aclaración explícita de que el prototipo aún no la aplica; riesgo redactado con las 6 medidas en 11 (L347). |
