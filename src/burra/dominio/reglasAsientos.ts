import { crearEvento, fallo, nombreRutaDe } from "./comun";
import type {
  Aviso,
  EstadoBurra,
  ReservaAsiento,
  Resultado,
  Ruta,
  SalidaCupo,
  Sentido,
} from "./tipos";

/** Capacidad referencial por salida de bus (sin lista de espera ni QR de abordaje). */
export const CAPACIDAD_ASIENTOS_REFERENCIAL = 40;

/** Clave determinista de una salida por ruta, sentido y hora. */
export function claveSalida(
  rutaId: string,
  sentido: Sentido,
  hora: string,
): string {
  return `${rutaId}|${sentido}|${hora}`;
}

function segundosDeHora(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return (h ?? 0) * 3600 + (m ?? 0) * 60;
}

function horaDelDia(reloj: number): number {
  return ((Math.floor(reloj) % 86400) + 86400) % 86400;
}

/**
 * Ventana de reserva (B-24): la ida se reserva hasta la hora de salida;
 * el retorno, solo desde 1 h antes de su salida y hasta la salida.
 * Devuelve `null` si se puede reservar, o el motivo para mostrar.
 */
export function motivoFueraDeVentana(reloj: number, sentido: Sentido, hora: string): string | null {
  const ahora = horaDelDia(reloj);
  const salida = segundosDeHora(hora);
  if (ahora > salida) return `La salida de las ${hora} ya salió.`;
  if (sentido === "RETORNO" && ahora < salida - 3600) {
    const desde = salida - 3600;
    const hh = String(Math.floor(desde / 3600)).padStart(2, "0");
    const mm = String(Math.floor((desde % 3600) / 60)).padStart(2, "0");
    return `El asiento de retorno de las ${hora} se reserva desde las ${hh}:${mm} (1 h antes).`;
  }
  return null;
}

function busAsignadoParaRuta(
  estado: EstadoBurra,
  rutaId: string,
): { id: string; numeroUnidad: string } {
  const enRuta = estado.buses.find(
    (b) => b.rutaId === rutaId && b.estado === "EN_RUTA",
  );
  const cualquiera =
    enRuta ??
    estado.buses.find((b) => b.rutaId === rutaId && b.estado !== "AVERIADO") ??
    estado.buses.find((b) => b.rutaId === rutaId) ??
    estado.buses[0];
  return {
    id: cualquiera?.id ?? "u03",
    numeroUnidad: cualquiera?.numeroUnidad ?? "03",
  };
}

function ocupadosDe(estado: EstadoBurra, clave: string): number {
  const raw = estado.ocupacionSalidas[clave];
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 24;
  return Math.max(0, Math.min(CAPACIDAD_ASIENTOS_REFERENCIAL, Math.round(raw)));
}

/** Lista las salidas de una ruta con cupos simulados y marca si el estudiante reservó. */
export function salidasConCupoDeRuta(
  estado: EstadoBurra,
  rutaId: string,
  rutas: Ruta[],
): SalidaCupo[] {
  const ruta = rutas.find((r) => r.id === rutaId);
  if (!ruta) return [];

  const bus = busAsignadoParaRuta(estado, rutaId);
  const activa =
    estado.asientoReservado?.estado === "CONFIRMADA"
      ? estado.asientoReservado
      : null;

  const armar = (sentido: Sentido, horas: string[]): SalidaCupo[] =>
    horas.map((hora) => {
      const clave = claveSalida(ruta.id, sentido, hora);
      const ocupados = ocupadosDe(estado, clave);
      return {
        clave,
        rutaId: ruta.id,
        sentido,
        hora,
        capacidad: CAPACIDAD_ASIENTOS_REFERENCIAL,
        ocupados,
        disponibles: Math.max(0, CAPACIDAD_ASIENTOS_REFERENCIAL - ocupados),
        busId: bus.id,
        busNumero: bus.numeroUnidad,
        reservadoPorMi: activa?.claveSalida === clave,
        reservable: motivoFueraDeVentana(estado.reloj, sentido, hora) === null,
      };
    });

  return [
    ...armar("HACIA_UNI", ruta.horarios.manana),
    ...armar("RETORNO", ruta.horarios.noche),
  ];
}

/** Reserva un asiento para el estudiante (máximo 1 activo; cambia si ya tenía otro). */
export function aplicarReservarAsiento(
  estado: EstadoBurra,
  rutaId: string,
  sentido: Sentido,
  hora: string,
  paraderoId: string,
  actor: string,
  rutas: Ruta[],
): Resultado<{ estado: EstadoBurra; reserva: ReservaAsiento }> {
  const ruta = rutas.find((r) => r.id === rutaId);
  if (!ruta) return fallo("NO_EXISTE");

  const horasSentido =
    sentido === "HACIA_UNI" ? ruta.horarios.manana : ruta.horarios.noche;
  if (!horasSentido.includes(hora)) return fallo("NO_EXISTE");

  const fueraDeVentana = motivoFueraDeVentana(estado.reloj, sentido, hora);
  if (fueraDeVentana) {
    return { ok: false, motivo: "TRANSICION_NO_PERMITIDA", mensaje: fueraDeVentana };
  }

  const paradero =
    ruta.paraderos.find((p) => p.id === paraderoId) ?? ruta.paraderos[0];
  if (!paradero) return fallo("NO_EXISTE");

  const claveNueva = claveSalida(ruta.id, sentido, hora);
  const actual =
    estado.asientoReservado?.estado === "CONFIRMADA"
      ? estado.asientoReservado
      : null;

  if (actual && actual.claveSalida === claveNueva) {
    return {
      ok: false,
      motivo: "TRANSICION_NO_PERMITIDA",
      mensaje: "Ya tienes un asiento reservado en esta salida.",
    };
  }

  const ocupadosNuevo = ocupadosDe(estado, claveNueva);
  if (ocupadosNuevo >= CAPACIDAD_ASIENTOS_REFERENCIAL) {
    return {
      ok: false,
      motivo: "DATO_INVALIDO",
      mensaje: "No quedan asientos disponibles en esta salida.",
    };
  }

  const nuevaOcupacion: Record<string, number> = { ...estado.ocupacionSalidas };
  if (actual) {
    nuevaOcupacion[actual.claveSalida] = Math.max(
      0,
      ocupadosDe(estado, actual.claveSalida) - 1,
    );
  }
  nuevaOcupacion[claveNueva] = Math.min(
    CAPACIDAD_ASIENTOS_REFERENCIAL,
    ocupadosNuevo + 1,
  );

  const bus = busAsignadoParaRuta(estado, ruta.id);
  const reserva: ReservaAsiento = {
    id: `asi-${estado.siguienteId}`,
    claveSalida: claveNueva,
    rutaId: ruta.id,
    sentido,
    hora,
    paraderoId: paradero.id,
    busId: bus.id,
    numeroUnidad: bus.numeroUnidad,
    reservadaEn: estado.reloj,
    estado: "CONFIRMADA",
  };

  const etiquetaSentido = sentido === "HACIA_UNI" ? "Hacia la UNI" : "Retorno";
  const evento = crearEvento(
    estado.reloj,
    actor,
    "Reservar asiento",
    `Asiento reservado en ${ruta.nombre} (${etiquetaSentido}, salida ${hora}, Unidad ${bus.numeroUnidad}, paradero ${paradero.nombre}).`,
  );

  return {
    ok: true,
    reserva,
    estado: {
      ...estado,
      asientoReservado: reserva,
      ocupacionSalidas: nuevaOcupacion,
      eventos: [evento, ...estado.eventos],
      siguienteId: estado.siguienteId + 1,
    },
  };
}

/** Cancela la reserva de asiento activa del estudiante y devuelve el cupo. */
export function aplicarCancelarAsiento(
  estado: EstadoBurra,
  actor: string,
  rutas: Ruta[],
): Resultado<{ estado: EstadoBurra }> {
  const actual = estado.asientoReservado;
  if (!actual || actual.estado !== "CONFIRMADA") {
    return fallo("TRANSICION_NO_PERMITIDA");
  }

  const nuevaOcupacion: Record<string, number> = {
    ...estado.ocupacionSalidas,
    [actual.claveSalida]: Math.max(
      0,
      ocupadosDe(estado, actual.claveSalida) - 1,
    ),
  };

  const rutaNombre = nombreRutaDe(rutas, actual.rutaId);
  const evento = crearEvento(
    estado.reloj,
    actor,
    "Cancelar asiento",
    `Asiento cancelado en ${rutaNombre} (salida ${actual.hora}); cupo liberado.`,
  );

  return {
    ok: true,
    estado: {
      ...estado,
      asientoReservado: null,
      ocupacionSalidas: nuevaOcupacion,
      eventos: [evento, ...estado.eventos],
    },
  };
}

/**
 * Simula la liberación automática del asiento cuando el estudiante no se presenta
 * al abordar (sin sanciones ni lista de espera).
 */
export function aplicarSimularNoPresentacionAsiento(
  estado: EstadoBurra,
  actor: string,
  rutas: Ruta[],
): Resultado<{ estado: EstadoBurra; aviso: Aviso }> {
  const actual = estado.asientoReservado;
  if (!actual || actual.estado !== "CONFIRMADA") {
    return fallo("TRANSICION_NO_PERMITIDA");
  }

  const nuevaOcupacion: Record<string, number> = {
    ...estado.ocupacionSalidas,
    [actual.claveSalida]: Math.max(
      0,
      ocupadosDe(estado, actual.claveSalida) - 1,
    ),
  };

  const rutaNombre = nombreRutaDe(rutas, actual.rutaId);
  const aviso: Aviso = {
    id: `avi-${estado.siguienteId}`,
    titulo: `Asiento liberado (${actual.hora})`,
    texto: `Tu asiento en ${rutaNombre} (salida ${actual.hora}, Unidad ${actual.numeroUnidad}) fue liberado por no presentación (simulación).`,
    rutaId: actual.rutaId,
    prioridad: "INFORMATIVA",
    hora: estado.reloj,
    leido: false,
  };

  const evento = crearEvento(
    estado.reloj,
    actor,
    "Liberar asiento por no presentación",
    `Asiento de salida ${actual.hora} (${rutaNombre}) liberado automáticamente por no presentación (simulación).`,
  );

  return {
    ok: true,
    aviso,
    estado: {
      ...estado,
      asientoReservado: {
        ...actual,
        estado: "LIBERADA_NO_PRESENTACION",
      },
      ocupacionSalidas: nuevaOcupacion,
      avisos: [aviso, ...estado.avisos],
      eventos: [evento, ...estado.eventos],
      siguienteId: estado.siguienteId + 1,
    },
  };
}
