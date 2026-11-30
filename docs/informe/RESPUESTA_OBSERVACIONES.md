# Respuesta a las observaciones de arquitectura

Informe: Unificación de los servicios del estudiante en un solo portal (versión 2, 23 de noviembre de 2026).

| Obs. | Qué se cambió y dónde | Qué queda abierto |
|---|---|---|
| 1 | No se aplicó: el archivo anuncia el punto 1 pero no trae su texto. | Enviar el contenido del punto 1. |
| 2. Operación sin internet | Sección 5 (viñeta «Puerta tolerante a cortes breves de red», con el texto propuesto) y 2.5 (fila del lector, con el texto propuesto). QR firmado, con vencimiento y sin datos personales visibles, e identificador único por lectura: sección 5 y tabla «Controles técnicos» de la 9. Las seis definiciones previas al piloto: sección 10.1 (Bienestar Universitario), Fase 0 y Fase 1 de la sección 7. Riesgo «Corte de internet» reescrito en la 11. | Los límites concretos los fija Bienestar Universitario antes del piloto. |
| 3. Rastreo desde la aplicación web | El celular del conductor pasa a alternativa que se valida en el piloto: sección 5 (texto propuesto), 2.5, 5.1, figura 5, Fase 2 de la sección 7, fila «Rastreo de buses» de la 8 (piloto: celular; producción: GPS fijo si se requiere rastreo permanente) y riesgo de la 11. Hora de la última posición y posición vencida: 2.5, 11 y 10.1 (Área de Transporte). | Frecuencia de envío y tiempo de vencimiento, a definir con Transporte; métricas del piloto. |
| 4. «Un solo ingreso» | Nivel 2 renombrado «Misma identidad institucional» en la sección 1 (fila propuesta), 4.2 (texto propuesto), 2.4, 2.5, figura 2, Fase 3 de la sección 7, figura 6, riesgos y próximos pasos. Se precisa que registrar la aplicación no habilita por sí solo la sesión compartida con INTRALU. Consulta nueva en la 10.2 y riesgo nuevo en la 11. | La OTI confirma si INTRALU y el portal pueden reutilizar una sesión activa. |
| 7. «Se leen, no se copian» | Sección 4.3 (texto propuesto, más fuente y fecha de actualización de cada dato y no copiar datos no indispensables), pie y contenido de la figura 3 (texto propuesto), figura 4 y sección 4.5. Campo `fecha_actualizacion` en el modelo de datos (5.2) y en la propuesta de contrato (10.3). Aprobación de campos, frecuencia, retención y eliminación: sección 10.1 (DIRCE). | La universidad aprueba los campos y los plazos de retención. |
| 8. Acceso a DIRCE | Orden preferente en la 4.3 (texto propuesto y condiciones de la vista controlada); alternativa nueva en la tabla de la 4.4 (conexión directa a la base, no recomendada); 4.5 como contingencia; 10.1, 10.2 y 10.3 con el mismo orden; propuesta de contrato del servicio de consulta en la 10.3. | DIRCE indica qué opción puede ofrecer y en qué plazo. |
| 10. Respaldo y alta disponibilidad | Sección 6 (texto propuesto, con RPO y RTO explicados). Sección 8: cada costo rotulado como piloto o producción básica; la configuración holgada se declara sin réplica de base de datos; la producción con alta disponibilidad no se costea y se dimensiona con la OTI. Resumen (sección 1) ajustado. Definiciones pendientes en la 10.2 («Disponibilidad y recuperación»). Riesgo nuevo «Falla del servidor en producción». | Disponibilidad mensual, RPO, RTO, responsable de recuperación y frecuencias de copias y pruebas, con la OTI. |
| 15. Bitácora | Sección 9 (texto propuesto) y fila «Bitácora de auditoría» de los controles técnicos (sin contraseñas, credenciales completas ni datos innecesarios). Figura 5 y sección 5 dicen «de solo adición». | Tiempo de retención de la bitácora. |
| 16. Notificaciones web | Secciones 2.5 y 5 (texto propuesto), 5.1, figura 5, fila «Notificaciones web» de la 8 (canal opcional) y riesgo nuevo en la 11. | Preferencias de aviso por usuario, a detallar en la Fase 1. |
| 20. Cabina | Sección 2.3: regla para la versión en operación (texto propuesto), con la precisión de que el prototipo aún no la aplica. Riesgo nuevo «Distracción del conductor» en la 11, redactado con los puntos de la observación. | Qué eventos se generan de forma automática. |

Otros cambios del borrador:

- Se completaron la pila tecnológica (5.1), el modelo de datos (5.2), el despliegue y entornos (5.3), el equipo propuesto (7.1), los controles técnicos (9) y la propuesta de contrato del servicio de consulta (10.3), todos como propuesta de partida que se ajusta con la OTI en la fase 0.
- Los plazos se mantienen: de 14 a 18 semanas, condicionados.
- Se retiró la mención a un documento de arquitectura aparte.
- Las consultas para la visita quedaron como texto «Por confirmar con la OTI» y en la lista de la sección 10.2, que suma «qué oficina opera el comedor», «reutilización de la sesión» y «disponibilidad y recuperación».
- La dirección pública del prototipo no se incluyó: la publicada todavía no muestra el portal único.
