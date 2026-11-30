# Plan: observaciones de Erick (22-11-2026)

Fuente: `docs/fuentes/observaciones_prototipos_erick.md` (copia literal del archivo que Erick dejó en el Drive).
Orden de César (22-11, 00:50): ejecutarlas «para tener el mejor resultado». Aclaración de César: **son observaciones a versiones previas; lo que ya esté resuelto en la app actual se ignora.**

Sigue mandando `docs/PLAN_DEMO_SIN_FALLOS.md`: nada puede fallar el lunes. Congelamiento: domingo 22-11 a mediodía.

## Reglas para quien ejecuta

1. **Primero comprobar cada observación contra la app actual** (captura sin ventana). Si ya está resuelta, no se toca y se anota «ya resuelto» con la evidencia.
2. Cada cambio entra con su caso en la batería del módulo. La batería completa debe pasar en Edge y en Chrome, sin avisos de consola, antes del commit. Además: `npx vitest run`, `npm run lint`, `npx tsc --noEmit`, `npm run build`.
3. Lo que se quita de la pantalla **no se borra del dominio**: se oculta (la lógica y sus pruebas quedan). Así se puede reactivar.
4. Diseño: aplicar `docs/DISENO.md`, `docs/investigacion/REGLAS_UNSLOP.md` y las guías de diseño del equipo (`impeccable`, `emil-design-eng` y `better-ui`). Granate `#711610`. Nada de adornos nuevos: los cambios son de jerarquía, orden y claridad.
5. Todo navegador **sin ventana**. Ninguna ventana en la pantalla principal de César.
6. Un módulo por ejecutor. El del Comedor no toca `src/burra` y viceversa. `src/compartido` solo si es indispensable, y se informa.
7. Un solo commit por ejecutor (`O1-C:` Comedor, `O1-B:` La Burra), con `git add <rutas por nombre>`; sin `git add -A`, sin enmendar, sin push. No tocar `docs/ESTADO.md`, `docs/GUION_DEMO.md`, `docs/LISTA_VERIFICACION_PREVIA.md` ni `BarraSimulaciones.tsx` de la raíz.
8. Informe final corto: por cada letra, «hecho / ya resuelto / no hecho y por qué»; resultados de las baterías; **lista exacta de textos y pasos que cambian para el guion del presentador**; lo no verificado.

## Comedor (ejecutor O1-C)

| Letra | Decisión |
|---|---|
| A | Bloque de disponibilidad más compacto: una banda breve con raciones disponibles y horarios, sin dominar la pantalla. |
| B | El menú del día sube: se ve **antes** de la acción de reservar (en celular, primero el menú; en escritorio, menú y reserva a la misma altura como mucho). |
| C | Quitar el reloj de la vista del estudiante. |
| D | Quitar «Tengo intención de asistir» de la tarjeta: una sola acción, reservar. La lógica queda en el dominio, sin botón. |
| E | Información nutricional desplegable, cerrada al inicio. |
| F | Operador: alinear el mensaje «Código inválido»; quitar de la tarjeta «Excepción: llegó sin reserva» (la atención convencional queda en el dominio tras un interruptor `false`, porque los requerimientos RF-053 y RF-080 la piden); barra de desplazamiento en «Últimas entregas» (alto máximo fijo); quitar la frase «Lector en pausa» (si el estado hace falta, decirlo de forma clara o no decir nada). |
| G | Quitar «Reiniciar demo» de la tarjeta del Centro de control. El presentador lo sigue necesitando: dejar una vía discreta fuera de la tarjeta (por ejemplo dentro del distintivo «DEMO» de la cabecera), con confirmación, y conservar `?reiniciar=1`. |
| H | «Bitácora reciente»: desplegable, cerrada al inicio, con barra de desplazamiento dentro. |
| I | «Servicios y cupos»: «Editar» abre una ventana emergente con los datos editables. El rótulo «Editando» desaparece al cerrar. |
| J | Dentro de la ventana: selector con la lista de servicios activos para elegir cuál editar, título que diga qué servicio se edita, y ahí dentro «Turno de servicio» y «Ajuste de capacidad». Se conservan los topes y validaciones actuales (1000 por turno, 2000 por servicio). |
| K | «Registro de cambios»: desplegable o tras un botón, cerrado al inicio. |
| L | Quitar la pantalla «Espera y raciones liberadas» (`/comedor/admin/espera/` a `false` en `src/compartido/rutasVisibles.ts`). La liberación debe verse **automática**: al vencer reservas, el sistema libera las raciones y el aviso al estudiante sale solo, sin botón manual. Si es barato y seguro, el Centro de control muestra cuántas raciones se liberaron por reservas vencidas. |

## La Burra (ejecutor O1-B)

| Letra | Decisión |
|---|---|
| A | Al elegir un autobús (clic, Enter o Espacio) se abre **sobre el autobús**, en el mapa, una ventana con su información: unidad, ruta y sentido, estado, próximo paradero y tiempo estimado. Sigue al autobús, hay una sola a la vez y se cierra con su botón o al elegir otra cosa. Vale para el mapa del estudiante y el de Transporte. La información deja de repetirse debajo del mapa; las acciones de Transporte («Gestionar incidencia», etc.) siguen a mano. No debe reaparecer ninguno de los defectos ya corregidos (clic perdido, rótulos huérfanos, salto de página). |
| B | Barra de desplazamiento en «Próximos paraderos» (alto máximo fijo). |
| C | «Horarios»: mostrar varias horas de salida por ruta y sentido, para que se entienda que son las salidas de todos los autobuses. Rotuladas como referenciales. |
| D | Avisos como notificación en la esquina superior derecha: debe entenderse que es una notificación y quedar visible hasta que el usuario la atienda (por ejemplo, campana con contador arriba a la derecha que abre la lista, y cada aviso nuevo aparece ahí arriba y permanece hasta cerrarlo). |
| E | «Simular cancelación» debe verse: la ruta cancelada pasa a **rojo** en el mapa (trazo y rótulo «Ruta cancelada»), el mapa la muestra aunque no fuera la ruta activa, y hay confirmación en pantalla. |

## Después

1. Auditoría cruzada en solo lectura de cada commit; se corrige lo bloqueante o importante.
2. Pasada final del conjunto (V2): baterías, guion al pie de la letra, guion y lista de verificación corregidos, capturas.
3. Copia al Drive.

## Resultado (22-11-2026, 10:45)

Las 17 observaciones quedaron aplicadas y probadas. Detalle y cifras en `docs/revision/BATERIA_FINAL_V2.md`. Decisiones tomadas al ejecutar:

- **Atención sin reserva (F):** se quitó de la pantalla, pero la función queda apagada tras un interruptor (`src/comedor/ui/componentes/interruptores.ts`) porque los requerimientos RF-053 y RF-080 la piden. Con el interruptor apagado no aparece la palabra «convencional» en ninguna pantalla, y el bloque del Centro de control pasó a llamarse «Modalidad».
- **«Reiniciar demo» (G):** salió de la tarjeta; queda como icono en la barra superior, con confirmación.
- **Espera y raciones liberadas (L):** pantalla oculta; al vencer reservas el aviso al estudiante se publica solo.
- **Simular cancelación (La Burra, E):** ya se puede usar en la demostración; es el paso 11, opcional, del guion.
- **Pendientes menores conocidos de La Burra:** el rótulo del paradero elegido puede tapar la etiqueta de una unidad; en celular la ventana del bus puede tapar en parte «Ver ruta completa»; la etiqueta de la Unidad 09 queda pegada a las de la 03 y la 04.
