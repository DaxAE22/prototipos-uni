# Lista de comprobación para el auditor del informe técnico

Auditoría en **solo lectura**: no se edita nada. Insumos: el informe MD, sus `diagramas/*.svg`, el documento de fuentes y la especificación del encargo. Si hay costeo interno, se revisa solo que no se filtre al informe.

## Formato de salida

```
## Veredicto: APTO | APTO CON CORRECCIONES | NO APTO
### BLOQUEANTE  (no se entrega sin corregir)
1. **Título corto** — archivo#línea
   - Cita: «texto literal»
   - Error: qué está mal y por qué (con la cuenta, si es aritmético)
   - Corrección: texto de reemplazo exacto
### IMPORTANTE
### MENOR
```

Cada hallazgo lleva cita literal y corrección lista para pegar. Sin hallazgos en un eje: decirlo en una línea.

## Eje 1. Fuentes y normas

- [ ] Cada cifra externa (precios, población, flota, normas) figura en el anexo con URL y fecha de consulta.
- [ ] Cada norma se atribuye a la disposición que realmente lo dice (número, artículo, numeral). Error típico: atribuir a un reglamento un requisito que viene de una resolución posterior.
- [ ] Lo marcado «no confirmado» o «fuente secundaria» en el documento de fuentes no aparece como hecho: va como supuesto por validar o no va.
- [ ] Una fuente citada de segunda mano se dice así («según la cita en …»).
- [ ] Contratación con el Estado (umbral de 8 UIT, prohibición de fraccionar): solo si se pidió, con el valor de la UIT del año vigente y fuente oficial. Nunca como consejo legal.

## Eje 2. Cifras que cuadran

- [ ] Rehacer cada suma y cada multiplicación (p. ej. 24 + 15 = 39, no 40; 130 000 × 0,10 / 1 000 = 13).
- [ ] El total de cada tabla = suma de mínimos y suma de máximos de sus filas.
- [ ] No hay filas excluyentes (opción A **o** B) sumadas en la misma columna: se funden en una fila «0, o X con …».
- [ ] El orden de los importes entre paréntesis coincide con el orden de los conceptos del texto.
- [ ] Las cifras del resumen (plazo, costo) son idénticas a las de sus secciones.

## Eje 3. Plazos coherentes

- [ ] Plazo total = tabla de fases = cronograma SVG (medir barras: inicio y ancho por semana).
- [ ] Cada fase que «empieza desde la semana N» con duración D termina donde dice el total, en el caso más rápido y en el más lento.
- [ ] Las dependencias de cada fase coinciden con lo que se pide al cliente en la sección 9.

## Eje 4. Diagramas

- [ ] Cada diagrama muestra lo que dice el texto: mismos componentes, mismas flechas (si el texto dice que A y B leen el padrón, ambos tienen flecha).
- [ ] Ninguna caja queda suelta sin conexión.
- [ ] La leyenda (continua / punteada) se cumple en todas las cajas y flechas.
- [ ] Legible en blanco y negro y a tamaño de página.

## Eje 5. Promesas condicionadas

- [ ] Todo plazo del resumen va condicionado a lo que el cliente entregue («siempre que …»).
- [ ] Toda mitigación que exige compra o aprobación del cliente lo dice («si [área] lo aprueba», «previa compra por …»).
- [ ] Las obligaciones legales del cliente (notificar incidentes, sistema de gestión de seguridad, inscribir bancos de datos) se presentan como suyas; el sistema «aporta» controles, no «cumple» por él.
- [ ] No se promete sobre el prototipo algo que exige un servidor o una integración que aún no existe.

## Eje 6. Lo que no debe estar

- [ ] Sin precio de AgentraX ni tarifas, horas o márgenes (eso va en `docs/interno/`).
- [ ] Sin críticas ni debilidades expuestas de los sistemas del cliente; lo observado se redacta como medida propia.
- [ ] Sin mencionar herramientas internas, modelos de IA ni cómo se elaboró el informe.
- [ ] Sin datos personales reales (nombres, DNI, teléfonos) salvo los que el cliente autorizó; sin logotipos ni escudos oficiales.
- [ ] Sin marcadores `[COMPLETAR` o `[CONFIRMAR` en la versión final.

## Eje 7. Lectura para un directivo no técnico

- [ ] Cada sigla y término técnico se explica en su primera mención (OTI, HTTPS, WCAG, subdominio, OpenID Connect…).
- [ ] Frases cortas, registro impersonal, sin muletillas; la respuesta está en la primera página.
- [ ] Longitud dentro de lo pedido (normalmente 8 a 12 páginas).
