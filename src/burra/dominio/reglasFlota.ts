import { crearEvento, fallo, nombreRutaDe } from "./comun";
import {
  INTERVALO_MANTENIMIENTO_H,
  UMBRAL_DESVIO_CONSUMO_PCT,
  UMBRAL_VENCE_PRONTO_H,
} from "./constantes";
import { estadoMostrado } from "./simulador";
import type {
  CargaCombustible,
  EstadoBurra,
  EstadoMantenimiento,
  FilaFlotaMantenimiento,
  Resultado,
  ResumenFlotaMantenimiento,
  Ruta,
} from "./tipos";

function redondear1(valor: number): number {
  return Math.round(valor * 10) / 10;
}

/** Clasifica el mantenimiento preventivo según las horas restantes hasta el próximo hito. */
export function clasificarMantenimiento(horasRestantes: number): EstadoMantenimiento {
  if (horasRestantes <= 0) return "VENCIDO";
  if (horasRestantes <= UMBRAL_VENCE_PRONTO_H) return "VENCE_PRONTO";
  return "AL_DIA";
}

/** Calcula la tabla y métricas de Flota y mantenimiento a partir del estado vivo y los registros. */
export function resumenFlotaMantenimiento(
  estado: EstadoBurra,
  rutas: Ruta[],
): ResumenFlotaMantenimiento {
  const porBus = new Map(estado.mantenimientoFlota.map((r) => [r.busId, r]));
  const consumosValidos = estado.buses
    .map((b) => porBus.get(b.id)?.consumoGalHora)
    .filter((c): c is number => typeof c === "number" && Number.isFinite(c) && c > 0);

  const promedioRaw =
    consumosValidos.length > 0
      ? consumosValidos.reduce((acc, c) => acc + c, 0) / consumosValidos.length
      : 0;
  const promedioConsumoGalHora = redondear1(promedioRaw);

  let vencidos = 0;
  let vencePronto = 0;
  let chequeoOk = 0;
  let unidadesDesviadas = 0;

  const filas: FilaFlotaMantenimiento[] = estado.buses.map((bus) => {
    const reg = porBus.get(bus.id);
    const horometro = reg ? redondear1(reg.horometro) : 0;
    const ultimoMantenimientoH = reg ? redondear1(reg.ultimoMantenimientoH) : 0;
    const proximoMantenimientoH = redondear1(
      ultimoMantenimientoH + INTERVALO_MANTENIMIENTO_H,
    );
    const horasParaMantenimiento = redondear1(proximoMantenimientoH - horometro);
    const horasDesdeUltimo = Math.max(0, horometro - ultimoMantenimientoH);
    const avancePreventivoPct = Math.max(
      0,
      Math.min(100, Math.round((horasDesdeUltimo / INTERVALO_MANTENIMIENTO_H) * 100)),
    );
    const estadoMantenimiento = clasificarMantenimiento(horasParaMantenimiento);
    const ultimoChequeo = reg?.ultimoChequeo ?? "OK";
    const consumoGalHora = reg ? redondear1(reg.consumoGalHora) : 0;
    const desvioConsumoPct =
      promedioRaw > 0
        ? Math.round(((consumoGalHora - promedioRaw) / promedioRaw) * 100)
        : 0;
    const consumoDesviado = desvioConsumoPct >= UMBRAL_DESVIO_CONSUMO_PCT;

    if (estadoMantenimiento === "VENCIDO") vencidos += 1;
    if (estadoMantenimiento === "VENCE_PRONTO") vencePronto += 1;
    if (ultimoChequeo === "OK") chequeoOk += 1;
    if (consumoDesviado) unidadesDesviadas += 1;

    return {
      busId: bus.id,
      numeroUnidad: bus.numeroUnidad,
      tipo: bus.tipo,
      capacidad: bus.capacidad,
      rutaId: bus.rutaId,
      nombreRuta: nombreRutaDe(rutas, bus.rutaId),
      conductor: bus.conductor,
      estadoMostrado: estadoMostrado(bus, estado),
      horometro,
      ultimoMantenimientoH,
      proximoMantenimientoH,
      horasParaMantenimiento,
      avancePreventivoPct,
      estadoMantenimiento,
      ultimoChequeo,
      chequeoObservaciones: reg?.chequeoObservaciones ?? 0,
      chequeoNota: reg?.chequeoNota ?? "",
      horaChequeo: reg?.horaChequeo ?? estado.reloj,
      consumoGalHora,
      desvioConsumoPct,
      consumoDesviado,
    };
  });

  return {
    filas,
    promedioConsumoGalHora,
    vencidos,
    vencePronto,
    chequeoOk,
    unidadesDesviadas,
  };
}

/** Registra un mantenimiento preventivo completado: fija `ultimoMantenimientoH = horometro` (ciclo de 250 h). */
export function aplicarRegistrarPreventivo(
  estado: EstadoBurra,
  busId: string,
  actor: string,
  rutas: Ruta[],
): Resultado<{ estado: EstadoBurra }> {
  const bus = estado.buses.find((b) => b.id === busId);
  const reg = estado.mantenimientoFlota.find((m) => m.busId === busId);
  if (!bus || !reg) return fallo("NO_EXISTE");

  const nuevoUltimo = redondear1(reg.horometro);
  const proximo = redondear1(nuevoUltimo + INTERVALO_MANTENIMIENTO_H);
  const rutaNombre = nombreRutaDe(rutas, bus.rutaId);
  const evento = crearEvento(
    estado.reloj,
    actor,
    "Registrar preventivo",
    `Mantenimiento preventivo registrado en Unidad ${bus.numeroUnidad} (${rutaNombre}) a las ${nuevoUltimo} h; próximo en ${proximo} h.`,
  );

  return {
    ok: true,
    estado: {
      ...estado,
      mantenimientoFlota: estado.mantenimientoFlota.map((m) =>
        m.busId === busId ? { ...m, ultimoMantenimientoH: nuevoUltimo } : m,
      ),
      eventos: [evento, ...estado.eventos],
    },
  };
}

export type DatosCargaCombustible = {
  busId: string;
  galones: number;
  horometro: number;
  estacion: string;
};

/** Registra una carga de combustible (solo galones y horómetro, sin montos en soles). */
export function aplicarRegistrarCargaCombustible(
  estado: EstadoBurra,
  datos: DatosCargaCombustible,
  actor: string,
  rutas: Ruta[],
): Resultado<{ estado: EstadoBurra; carga: CargaCombustible }> {
  const bus = estado.buses.find((b) => b.id === datos.busId);
  const reg = estado.mantenimientoFlota.find((m) => m.busId === datos.busId);
  if (!bus || !reg) return fallo("NO_EXISTE");

  if (!Number.isFinite(datos.galones) || datos.galones <= 0 || datos.galones > 200) {
    return {
      ok: false,
      motivo: "DATO_INVALIDO",
      mensaje: "Ingresa una cantidad de galones válida (entre 0,1 y 200 gal).",
    };
  }

  if (!Number.isFinite(datos.horometro) || datos.horometro < reg.horometro) {
    return {
      ok: false,
      motivo: "DATO_INVALIDO",
      mensaje: `El horómetro debe ser mayor o igual al último registrado (${reg.horometro} h).`,
    };
  }

  const galones = redondear1(datos.galones);
  const horometro = redondear1(datos.horometro);
  const deltaH = horometro - reg.horometro;
  const nuevoConsumo =
    deltaH > 0 ? redondear1(galones / deltaH) : reg.consumoGalHora;
  const estacion = datos.estacion.trim() || "Estación de servicio (referencial)";

  const carga: CargaCombustible = {
    id: `car-${estado.siguienteId}`,
    busId: bus.id,
    numeroUnidad: bus.numeroUnidad,
    galones,
    horometro,
    estacion,
    hora: estado.reloj,
  };

  const rutaNombre = nombreRutaDe(rutas, bus.rutaId);
  const evento = crearEvento(
    estado.reloj,
    actor,
    "Registrar carga de combustible",
    `Carga de ${galones} gal en Unidad ${bus.numeroUnidad} (${rutaNombre}) con horómetro ${horometro} h (${estacion}).`,
  );

  return {
    ok: true,
    carga,
    estado: {
      ...estado,
      mantenimientoFlota: estado.mantenimientoFlota.map((m) =>
        m.busId === bus.id
          ? { ...m, horometro, consumoGalHora: nuevoConsumo }
          : m,
      ),
      cargasCombustible: [carga, ...estado.cargasCombustible],
      eventos: [evento, ...estado.eventos],
      siguienteId: estado.siguienteId + 1,
    },
  };
}

/** Envía una unidad a taller (`FUERA_DE_SERVICIO`) o la vuelve a dejar disponible (`DETENIDO`). */
export function aplicarCambiarEstadoTaller(
  estado: EstadoBurra,
  busId: string,
  aTaller: boolean,
  actor: string,
  rutas: Ruta[],
): Resultado<{ estado: EstadoBurra }> {
  const bus = estado.buses.find((b) => b.id === busId);
  if (!bus) return fallo("NO_EXISTE");

  const nuevoEstado = aTaller ? "FUERA_DE_SERVICIO" : "DETENIDO";
  if (bus.estado === nuevoEstado) return fallo("TRANSICION_NO_PERMITIDA");

  const rutaNombre = nombreRutaDe(rutas, bus.rutaId);
  const evento = crearEvento(
    estado.reloj,
    actor,
    aTaller ? "Enviar a taller" : "Habilitar unidad",
    aTaller
      ? `Unidad ${bus.numeroUnidad} (${rutaNombre}) enviada a taller (fuera de servicio).`
      : `Unidad ${bus.numeroUnidad} (${rutaNombre}) habilitada como disponible.`,
  );

  return {
    ok: true,
    estado: {
      ...estado,
      buses: estado.buses.map((b) =>
        b.id === busId
          ? { ...b, estado: nuevoEstado, viajeIniciado: false, retrasoRestante: 0 }
          : b,
      ),
      eventos: [evento, ...estado.eventos],
    },
  };
}
