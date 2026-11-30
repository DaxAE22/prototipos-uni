# Prototipo demostrativo — Sistema Inteligente de Gestión del Comedor UNI

> **Objetivo:** construir en **2 días** un prototipo web visual e interactivo que permita a los responsables del comedor y de Bienestar Universitario imaginar cómo funcionaría la solución.
>
> **Alcance:** únicamente frontend, con información ficticia y estado local. **Sin backend, base de datos, autenticación real, pasarela de pago, notificaciones reales ni integración con sistemas de la UNI.**
>
> **Importante:** mostrar una leyenda discreta pero visible: **«DEMO — datos simulados, sin reservas reales»**. Los nombres, cifras, menús y políticas son ilustrativos y deben validarse con la institución.

## 1. Concepto para la presentación

El prototipo debe contar una historia completa en menos de **7 minutos**:

1. Un estudiante consulta el menú y los cupos **antes de ir al comedor**.
2. Reserva un almuerzo, selecciona turno y modalidad, y recibe un **QR de demostración**.
3. El operador escanea o valida el código y la entrega se refleja de inmediato en los contadores simulados.
4. El administrador observa en un **dashboard** la demanda, las entregas, la disponibilidad, las inasistencias y la operación del día.
5. Opcionalmente se muestra cómo una reserva vence y su ración se libera para otra persona.

**Mensaje comercial:** «Menos colas innecesarias, control centralizado de raciones y mejores decisiones de producción». Presentarlo como beneficio esperado, no como resultado ya demostrado.

## 2. Módulos prioritarios — los más vistosos e importantes

### Módulo A. Portal del estudiante — prioridad P0

**Pantalla 1: Inicio / menú de hoy**

- Encabezado con identidad visual **inspirada** en la universidad (no presentar logotipos institucionales como aprobación oficial).
- Saludo al estudiante ficticio; tarjeta con fecha y servicio activo: desayuno, almuerzo o cena.
- Menú del día con fotografía o ilustración del plato, componentes e información nutricional de muestra: kcal, proteínas, carbohidratos y grasas.
- Selector de fecha (hoy / mañana) y pestañas para desayuno, almuerzo y cena.
- Indicadores llamativos de **raciones disponibles**, «quedan pocas» o «agotado».
- Botón principal: **«Reservar ración»**.
- Etiquetas claras para distinguir **«Tengo intención de asistir»** de **«Reserva confirmada»**. La intención **no** bloquea cupo.

**Pantalla 2: Flujo de reserva**

- Elegir modalidad: **comer en el comedor** o **para llevar**.
- Elegir una ventana de recojo entre tres o cuatro turnos con disponibilidad simulada.
- Resumen: menú, servicio, fecha, modalidad y turno.
- Botón **«Confirmar reserva»** que modifica el estado local y disminuye un cupo de demostración.
- Estado de éxito con número de reserva ficticio, QR demostrativo y fecha/hora.
- Sección **«Mi reserva»** con opción de cancelar; al cancelar, el cupo vuelve al inventario simulado.
- Evitar segunda reserva activa para el mismo servicio dentro del simulador; mostrar aviso comprensible.
- Estado «Sin cupos»: alternativa de **lista de espera simulada**, sin prometer disponibilidad.

**Impacto visual:** tarjetas de platos, chips de horario, barras de ocupación, estados de color, confirmación con QR grande y microanimaciones suaves.

### Módulo B. Dashboard administrativo — prioridad P0

**Pantalla 3: Centro de control del comedor**

- Tarjetas KPI para cada servicio: **raciones planificadas**, **reservadas/retenidas**, **entregadas**, **disponibles**, **canceladas / no-show**.
- Selector de servicio: desayuno / almuerzo / cena; selector de fecha.
- Gráfico de reservas y entregas por intervalo horario.
- Barra de progreso de consumo de raciones.
- Comparativa entre atención **digital, convencional y para llevar**.
- Tabla de actividad reciente: reservas, entregas, cancelaciones y ajustes simulados.
- Estado de la operación: **planificado, abierto, completo o cerrado**.
- Botones de demostración «Abrir reservas», «Cerrar reservas» y «Simular alta demanda».

**Regla de interfaz:** los indicadores deben provenir de **un solo estado simulado compartido** entre pantallas. No mostrar contadores incongruentes entre el portal, operaciones y dashboard.

**Impacto visual:** diseño tipo SaaS moderno, gráficos claros, cifras grandes y actualización inmediata al confirmar o validar una reserva.

### Módulo C. Operación y validación de entregas — prioridad P0

**Pantalla 4: Terminal del personal de atención**

- Campo de código de reserva y botón **«Validar entrega»** (no hace falta cámara ni escaneo real).
- Botón **«Usar código de reserva demo»** para presentar el flujo sin errores.
- Tarjeta de resultado: estudiante ficticio, turno, modalidad, estado de reserva.
- Al validar: cambiar **«Confirmada» → «Entregada»**, registrar hora simulada y actualizar dashboard.
- Si intentan validar dos veces el mismo código: mostrar **«Ración ya entregada»**.
- Opción **«Atención convencional»**: registrar entrega sin reserva previa, siempre que haya cupo simulado.
- Señalar la modalidad «para llevar» y un punto de retiro ficticio.

**Impacto visual:** interfaz de uso rápido para tablet, estados grandes «VÁLIDA», «YA UTILIZADA», «SIN CUPO», botones grandes y registro de las últimas entregas.

### Módulo D. Gestión de cupos y turnos — prioridad P1

**Pantalla 5: Administración de servicios**

- Tabla de desayuno, almuerzo y cena con cupos por servicio.
- Editor visual de turnos (hora de inicio, hora de fin y capacidad).
- Ajustar capacidad total con formulario y motivo obligatorio en la demo.
- Ver cupos en salón y para llevar, **compartiendo el mismo total de raciones**.
- Indicador de ocupación por turno.
- Mostrar un registro de cambios simulado con actor, acción, fecha y motivo.
- Deshabilitar ajustes contradictorios (por ejemplo, reducir capacidad debajo de lo ya comprometido y entregado).

**Impacto visual:** barras apiladas, semáforos de disponibilidad y tabla fácil de editar.

### Módulo E. Lista de espera y reasignación — prioridad P1

**Pantalla 6: Simulación de no-show**

- Lista de reservas confirmadas y pendientes.
- Botón de demo **«Simular vencimiento de reserva»**.
- Mostrar cambio de estado a «Vencida / no-show» y liberación de **una** ración.
- Botón **«Ofrecer cupo a lista de espera»** y estado de aceptación simulado.
- Registro visual de trazabilidad: reservado → vencido → liberado → reasignado → entregado.
- Mostrar la distinción entre ración **retenida**, **disponible** y **entregada**.

**Impacto visual:** línea de tiempo del ciclo de la ración y animación simple de liberación de cupo.

### Módulo F. Analítica y planificación — prioridad P2 (solo si hay tiempo)

**Pantalla 7: Insights para Bienestar Universitario**

- Gráfico de consumo por día y por servicio.
- Comparación de raciones preparadas, entregadas y sobrantes.
- Usuarios habituales vs. ocasionales, con criterios **ilustrativos**.
- Tarjeta «Pronóstico de demanda del próximo día» basada en **datos precargados**, etiquetada **«Simulación; no es un modelo de IA entrenado»**.
- Comparativa de modalidades: comedor vs. para llevar.
- Nota de que inventario avanzado, recetas, lotes y predicción real son funcionalidades de **fases futuras**.

**Impacto visual:** dashboard ejecutivo, pero no dedicar tiempo a machine learning real.

## 3. Navegación sugerida

```text
DEMO COMEDOR UNI
├── Vista estudiante
│   ├── Inicio y menú
│   ├── Reservar / elegir turno
│   └── Mi reserva + QR
├── Vista personal del comedor
│   └── Validar código / atención convencional
└── Vista administrativa
    ├── Dashboard
    ├── Gestión de turnos y cupos
    ├── Lista de espera / no-show
    └── Analítica (opcional)
```

Utilizar un selector visible **«Estudiante | Operador | Administrador»** para alternar roles instantáneamente. **No simular un login real**: se trata solo de cambiar la experiencia de presentación.

## 4. Datos de demostración

Estos valores son **ficticios y editables**, no representan estadísticas ni políticas verificadas de la UNI.

| Elemento | Datos de ejemplo |
|---|---|
| Beneficiario | Andrea Torres — 20260001 |
| Fecha | Un día de demostración configurable |
| Servicios | Desayuno / Almuerzo / Cena |
| Raciones almuerzo | 500 planificadas |
| Raciones retenidas | 320 |
| Raciones entregadas | 120 |
| Raciones disponibles | 60 |
| Modalidad | Comedor / Para llevar |
| Turnos de almuerzo | 11:30, 12:00, 12:30, 13:00 |
| Estado inicial del estudiante | Sin reserva |

**Invariante del simulador:** `planificadas + ajustes = disponibles + retenidas + entregadas + salidas_justificadas`. Si se muestran categorías adicionales, deben cuadrar. Para la demo inicial, 500 = 60 + 320 + 120.

Menús de ejemplo: usar platos ilustrativos y un aviso **«Información nutricional de muestra»**. No generar datos nutricionales inventados presentándolos como verificados.

## 5. Interacciones imprescindibles para convencer al cliente

El prototipo no debe ser una colección de pantallas estáticas. Estas acciones deben funcionar **en memoria o con localStorage**:

1. **Confirmar una reserva**: aparece el QR demo, baja en 1 el disponible y sube en 1 la retenida.
2. **Cancelar reserva**: baja en 1 la retenida y sube en 1 la disponible.
3. **Validar una entrega**: baja en 1 la retenida y sube en 1 la entregada; segundo intento se bloquea.
4. **Registrar atención convencional**: baja en 1 la disponible y sube en 1 la entregada.
5. **Simular no-show**: baja en 1 la retenida y sube en 1 la disponible; se registra evento.
6. **Cambiar vista de rol**: los mismos contadores aparecen actualizados en la vista correspondiente.
7. **Reiniciar demo**: vuelve a los datos iniciales en un clic para poder repetir la presentación.

**No afirmar que estas interacciones prueban concurrencia, seguridad o reservas reales.** Sin backend, los estados son locales; si dos personas abren la web en equipos diferentes, los datos no se sincronizan.

## 6. Diseño visual recomendado

- Estética **moderna, profesional e institucional**, similar a software SaaS de calidad.
- Diseño **mobile-first** para estudiante y diseño de escritorio/tablet para administración y atención.
- Paleta sobria: rojo oscuro como acento, blanco, grises y verde exclusivamente para estados positivos; usar colores con contraste accesible.
- Tipografía legible, tarjetas limpias, íconos consistentes y gráficas sencillas.
- Cuidar especialmente **estados vacíos, cargando, sin cupos, reserva exitosa y código inválido**.
- Evitar textos técnicos como «transacción» o «base de datos» en la presentación comercial.
- Incluir un botón destacado **«Probar recorrido»** o instrucciones breves de uso.
- Todos los datos deben estar marcados como ficticios; no usar información real de estudiantes.

## 7. Tecnología mínima para construirlo en 2 días

**Recomendación:** Next.js + TypeScript + Tailwind CSS + biblioteca de componentes (por ejemplo, shadcn/ui) + biblioteca de gráficos (Recharts) + íconos Lucide.

- Sin API ni servidor de aplicaciones propio.
- Sin Supabase, Railway DB, PostgreSQL, Prisma ni autenticación real.
- Datos mock en `src/data/demo.ts`.
- Estado compartido con React Context, Zustand o una solución simple equivalente.
- `localStorage` opcional para conservar la demo al recargar.
- QR visual generado a partir de un código ficticio; puede validarse escribiendo el código manualmente.
- Desplegar el frontend donde el equipo ya se sienta cómodo (por ejemplo, Vercel o Railway), siempre como **demo pública sin datos reales**.

**Nota:** si no hay tiempo para siete pantallas, dar prioridad a las cuatro primeras y al recorrido completo; la calidad del flujo vale más que el número de módulos.

## 8. Plan realista de 2 días para 2 personas

### Día 1 — Diseño y flujo principal

**Persona 1: experiencia estudiante**
- Layout, navegación y sistema visual.
- Pantalla de menú y disponibilidad.
- Selección de servicio/turno/modalidad.
- Confirmación de reserva y QR demo.

**Persona 2: experiencia administrativa**
- Estado mock compartido y datos consistentes.
- Dashboard y métricas.
- Terminal de validación y atención convencional.
- Integración de acciones de reserva/entrega con el estado local.

**Meta al cierre:** recorrido estudiante → reserva → operador → entrega → dashboard funcionando.

### Día 2 — Acabado y presentación

**Persona 1**
- Estados sin cupos y reserva cancelada.
- Adaptación móvil, responsive y pulido visual.
- Textos comerciales y estados de error.

**Persona 2**
- Gestión visual de turnos/cupos.
- Simulación de no-show y registro de actividad (si alcanza el tiempo).
- Pruebas de consistencia y botón «Reiniciar demo».

**Ambos**
- Ensayar la presentación de 5–7 minutos.
- Verificar que todo funcione con datos precargados y sin internet (si está compilado localmente).
- Corregir errores visibles antes de mostrarlo.

## 9. Guion de presentación de 5–7 minutos

| Momento | Qué mostrar | Mensaje |
|---|---|---|
| 0:00–1:00 | Menú y disponibilidad | «El estudiante sabe si hay raciones antes de desplazarse». |
| 1:00–2:15 | Reserva, turno, modalidad y QR | «Puede organizar su recojo». |
| 2:15–3:15 | Validación en terminal | «La entrega queda registrada una sola vez». |
| 3:15–4:30 | Dashboard | «La administración ve reservas, entregas y disponibilidad». |
| 4:30–5:30 | Atención convencional | «También se contempla a quien no utiliza la app». |
| 5:30–7:00 | No-show o analítica opcional | «El sistema abre posibilidades para optimizar la operación». |

**Cierre sugerido:** «Este es un prototipo interactivo que ilustra la experiencia propuesta. La lógica de producción, integración institucional, seguridad, concurrencia y auditoría se implementarán y validarán en las fases contratadas».

## 10. Fuera de alcance en estos 2 días

No intentar implementar:

- Autenticación institucional real, permisos seguros ni conexión a datos personales.
- Base de datos, API, sincronización entre usuarios o concurrencia real.
- Gestión real de inventario por lotes, proveedores, vencimientos y recetas.
- Sistema real de notificaciones push, correo o SMS.
- Geolocalización de usuarios o geocercas activas.
- IA predictiva entrenada y recomendaciones operativas reales.
- Pagos, integraciones con sistemas universitarios o despliegue en servidores de la UNI.
- Auditoría legal/técnica de producción, respaldos o garantías de disponibilidad.

## 11. Criterios de finalización del prototipo

- [ ] En menos de 30 segundos se entiende el problema que resuelve.
- [ ] Se puede reservar una ración desde la vista estudiante.
- [ ] Aparece una confirmación y QR visual de demostración.
- [ ] Un operador puede marcar la reserva como entregada.
- [ ] El dashboard refleja esa acción sin inconsistencias.
- [ ] No se permite usar dos veces el mismo código de demostración.
- [ ] La atención convencional modifica el mismo stock local.
- [ ] Hay estados «sin cupos» y «reserva cancelada».
- [ ] Existe el botón «Reiniciar demo».
- [ ] Funciona bien en celular y laptop.
- [ ] Se muestra «DEMO — datos simulados» en todas las vistas.
- [ ] No se afirma tener integraciones, seguridad ni predicción real.

## 12. Prompt listo para pegar en un asistente de programación

> Construye un prototipo **solo frontend**, moderno e interactivo, del «Sistema de Gestión del Comedor Universitario» para una presentación comercial. Usa Next.js, TypeScript, Tailwind CSS, componentes visuales profesionales e íconos. **No crees backend ni base de datos.** Implementa tres vistas con selector de rol: estudiante, operador del comedor y administrador. La vista estudiante debe mostrar menú, datos nutricionales etiquetados como simulados, cupos, selección de modalidad (comedor / para llevar), turnos, confirmación y QR demo. La vista de operador debe permitir validar un código ficticio y registrar atención convencional. El dashboard debe mostrar KPIs, gráficos, cupos retenidos, entregados y disponibles. Utiliza un único estado mock compartido y asegúrate de que reservar, cancelar y entregar actualice los contadores sin inconsistencias. Añade un botón «Reiniciar demo», estados vacíos y errores, diseño responsive y marca visible «DEMO — datos simulados, sin reservas reales». Prioriza un flujo completamente navegable y visualmente convincente sobre módulos secundarios. No utilices datos personales reales, APIs institucionales, autenticación real ni afirmes que el prototipo garantiza concurrencia o seguridad de producción.

---

**Base del alcance:** ERS-COMEDOR-UNI-001, versión 1.0, borrador. Priorización adaptada específicamente para una **demostración comercial de 2 días**, no para la entrega operativa final.
