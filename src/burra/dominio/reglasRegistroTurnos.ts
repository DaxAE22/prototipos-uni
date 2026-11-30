import type {
  Bus,
  EstadoBurra,
  ItemChequeo,
  RegistroTurno,
  ResultadoChequeoFlota,
  ResumenTurnos,
  Sentido,
} from "./tipos";

type DatosNuevoRegistro = {
  bus: Bus;
  rutaId: string;
  sentido: Sentido;
  horometroInicial: number;
  combustibleInicial: number;
  chequeo: readonly ItemChequeo[];
  resultadoChequeo: ResultadoChequeoFlota;
  observaciones: string;
  estado: "EN_CURSO" | "NO_INICIO";
};

/** Siguiente identificador libre de registro de turno (no depende de `siguienteId`). */
function siguienteIdTurno(turnos: readonly RegistroTurno[]): string {
  const maximo = turnos.reduce((max, t) => {
    const n = Number(t.id.replace(/^tur-/, ""));
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return `tur-${maximo + 1}`;
}

/** Agrega al inicio del registro un turno iniciado o un intento bloqueado por chequeo. */
export function agregarRegistroTurno(
  estado: EstadoBurra,
  datos: DatosNuevoRegistro,
): RegistroTurno[] {
  const registro: RegistroTurno = {
    id: siguienteIdTurno(estado.turnos),
    busId: datos.bus.id,
    numeroUnidad: datos.bus.numeroUnidad,
    conductor: datos.bus.conductor,
    rutaId: datos.rutaId,
    sentido: datos.sentido,
    horaInicio: estado.reloj,
    horometroInicial: datos.horometroInicial,
    horometroFinal: null,
    combustibleInicial: datos.combustibleInicial,
    combustibleFinal: null,
    resultadoChequeo: datos.resultadoChequeo,
    itemsRevisados: datos.chequeo.filter((i) => i.estado !== "PENDIENTE").length,
    itemsObservados: datos.chequeo.filter((i) => i.estado === "OBSERVADO").length,
    observaciones: datos.observaciones,
    estado: datos.estado,
    horaCierre: null,
  };
  return [registro, ...estado.turnos];
}

/** Cierra el turno en curso más reciente de la unidad con el horómetro y combustible finales. */
export function cerrarRegistroTurno(
  turnos: readonly RegistroTurno[],
  busId: string,
  cierre: { horometroFinal: number; combustibleFinal: number; novedades: string; hora: number },
): RegistroTurno[] {
  const idx = turnos.findIndex((t) => t.busId === busId && t.estado === "EN_CURSO");
  if (idx < 0) return [...turnos];
  return turnos.map((t, i) =>
    i === idx
      ? {
          ...t,
          estado: "CERRADO",
          horometroFinal: cierre.horometroFinal,
          combustibleFinal: cierre.combustibleFinal,
          horaCierre: cierre.hora,
          observaciones: cierre.novedades
            ? t.observaciones
              ? `${t.observaciones} · Novedades: ${cierre.novedades}`
              : `Novedades: ${cierre.novedades}`
            : t.observaciones,
        }
      : t,
  );
}

/**
 * Cierra todo turno EN_CURSO de las unidades indicadas sin datos de cierre del conductor
 * (relevo al iniciar otro turno o bloqueo en el chequeo previo). El horómetro final es el
 * último registrado para la unidad; el combustible final queda sin dato.
 */
export function cerrarRegistrosEnCurso(
  turnos: readonly RegistroTurno[],
  busIds: readonly string[],
  hora: number,
  horometroDe: (busId: string) => number | undefined,
  nota: string,
): RegistroTurno[] {
  if (!turnos.some((t) => t.estado === "EN_CURSO" && busIds.includes(t.busId))) {
    return [...turnos];
  }
  return turnos.map((t) => {
    if (t.estado !== "EN_CURSO" || !busIds.includes(t.busId)) return t;
    const horometro = horometroDe(t.busId);
    return {
      ...t,
      estado: "CERRADO",
      horometroFinal:
        horometro !== undefined && horometro >= t.horometroInicial ? horometro : t.horometroInicial,
      horaCierre: hora,
      observaciones: t.observaciones ? `${t.observaciones} · ${nota}` : nota,
    };
  });
}

/** Indicadores del registro de turnos: total, chequeo OK, con observaciones y bloqueados. */
export function resumenTurnos(turnos: readonly RegistroTurno[]): ResumenTurnos {
  let chequeoCompleto = 0;
  let conObservaciones = 0;
  let unidadesBloqueadas = 0;
  let enCurso = 0;
  for (const t of turnos) {
    if (t.resultadoChequeo === "OK") chequeoCompleto++;
    else if (t.resultadoChequeo === "CON_OBSERVACIONES") conObservaciones++;
    else unidadesBloqueadas++;
    if (t.estado === "EN_CURSO") enCurso++;
  }
  return { total: turnos.length, chequeoCompleto, conObservaciones, unidadesBloqueadas, enCurso };
}
