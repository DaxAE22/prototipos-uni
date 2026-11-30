import { describe, expect, it } from "vitest";
import { FACTOR_NORMAL, RELOJ_INICIAL_S } from "./constantes";
import {
  aplicarCancelarAsiento,
  aplicarReservarAsiento,
  aplicarSimularNoPresentacionAsiento,
  claveSalida,
  salidasConCupoDeRuta,
} from "./reglasAsientos";
import { crearChequeoInicial } from "./reglasTurno";
import type { Bus, EstadoBurra, Ruta } from "./tipos";

/** 05:50: antes de las salidas de ida de la ruta de prueba (06:00 y 06:30). */
const RELOJ_ASIENTOS = 5 * 3600 + 50 * 60;

const RUTAS_PRUEBA: Ruta[] = [
  {
    id: "sjl",
    nombre: "San Juan de Lurigancho",
    color: "#7C3AED",
    trazado: [
      [-12.0, -77.0],
      [-12.02, -77.04],
    ],
    acumulado: [0, 5000],
    longitud: 5000,
    paraderos: [
      { id: "sjl-5", nombre: "San Carlos", posicion: [-12.0, -77.0], distanciaEnRuta: 2000 },
      { id: "sjl-6", nombre: "Los Postes", posicion: [-12.01, -77.02], distanciaEnRuta: 3500 },
    ],
    horarios: { manana: ["06:00", "06:30"], noche: ["18:00", "21:00"] },
    recorridoConfirmado: true,
  },
];

function crearEstadoAsientos(): EstadoBurra {
  const bus: Bus = {
    id: "u03",
    numeroUnidad: "03",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "sjl",
    sentido: "HACIA_UNI",
    estado: "EN_RUTA",
    avance: 1000,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: true,
    conductor: "Jorge Quispe",
    ocupacion: "CON_ESPACIO",
  };
  return {
    version: 3,
    reloj: RELOJ_ASIENTOS,
    reproduciendo: true,
    factorReloj: FACTOR_NORMAL,
    buses: [bus],
    incidencias: [],
    avisos: [],
    eventos: [],
    preferencias: {
      rutaId: "sjl",
      paraderoId: "sjl-6",
      favorito: "sjl-6",
      sentido: "HACIA_UNI",
      turno: "MANANA",
    },
    viajesBase: 14,
    viajesIniciados: 0,
    siguienteId: 3,
    turnoConductor: {
      estado: "INICIADO",
      busId: "u03",
      rutaId: "sjl",
      sentido: "HACIA_UNI",
      horometroInicial: 1468.5,
      combustibleInicial: 75,
      horaInicio: RELOJ_INICIAL_S - 1200,
      chequeo: crearChequeoInicial("OK"),
      ultimoCierre: null,
    },
    avisoParadero: null,
    mantenimientoFlota: [
      {
        busId: "u03",
        horometro: 1468.5,
        ultimoMantenimientoH: 1250,
        consumoGalHora: 3.4,
        ultimoChequeo: "OK",
        chequeoObservaciones: 0,
        chequeoNota: "",
        horaChequeo: RELOJ_INICIAL_S - 1200,
      },
    ],
    asientoReservado: null,
    ocupacionSalidas: {
      [claveSalida("sjl", "HACIA_UNI", "06:00")]: 40,
      [claveSalida("sjl", "HACIA_UNI", "06:30")]: 27,
      [claveSalida("sjl", "RETORNO", "18:00")]: 18,
    },
    cargasCombustible: [],
    turnos: [],
  };
}

describe("Reglas D2-5 — Reserva de asiento del estudiante", () => {
  it("reserva asiento, descuenta cupo, rechaza salida llena o duplicada y reemplaza al cambiar de salida", () => {
    const inicial = crearEstadoAsientos();

    const llena = aplicarReservarAsiento(
      inicial,
      "sjl",
      "HACIA_UNI",
      "06:00",
      "sjl-6",
      "Estudiante",
      RUTAS_PRUEBA,
    );
    expect(llena.ok).toBe(false);
    if (!llena.ok) expect(llena.motivo).toBe("DATO_INVALIDO");

    const r1 = aplicarReservarAsiento(
      inicial,
      "sjl",
      "HACIA_UNI",
      "06:30",
      "sjl-6",
      "Estudiante",
      RUTAS_PRUEBA,
    );
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    expect(r1.reserva.hora).toBe("06:30");
    expect(r1.reserva.numeroUnidad).toBe("03");
    expect(r1.reserva.estado).toBe("CONFIRMADA");

    const cuposTras1 = salidasConCupoDeRuta(r1.estado, "sjl", RUTAS_PRUEBA);
    const s0630 = cuposTras1.find((s) => s.hora === "06:30" && s.sentido === "HACIA_UNI")!;
    expect(s0630.disponibles).toBe(12);
    expect(s0630.reservadoPorMi).toBe(true);

    // Duplicada misma salida -> rechazada
    const dup = aplicarReservarAsiento(
      r1.estado,
      "sjl",
      "HACIA_UNI",
      "06:30",
      "sjl-6",
      "Estudiante",
      RUTAS_PRUEBA,
    );
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.motivo).toBe("TRANSICION_NO_PERMITIDA");

    // Reservar otra salida libera el asiento previo (1 asiento activo a la vez)
    const r2 = aplicarReservarAsiento(
      { ...r1.estado, reloj: 17 * 3600 + 30 * 60 },
      "sjl",
      "RETORNO",
      "18:00",
      "sjl-6",
      "Estudiante",
      RUTAS_PRUEBA,
    );
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    const cuposTras2 = salidasConCupoDeRuta(r2.estado, "sjl", RUTAS_PRUEBA);
    expect(cuposTras2.find((s) => s.hora === "06:30")?.disponibles).toBe(13);
    expect(cuposTras2.find((s) => s.hora === "18:00")?.disponibles).toBe(21);
  });

  it("ida reservable hasta la salida; retorno solo desde 1 h antes (B-24); salidasConCupo lo marca", () => {
    const base = crearEstadoAsientos();
    const a0640 = { ...base, reloj: RELOJ_INICIAL_S };
    const pasada = aplicarReservarAsiento(a0640, "sjl", "HACIA_UNI", "06:30", "sjl-6", "Estudiante", RUTAS_PRUEBA);
    expect(pasada.ok).toBe(false);
    if (!pasada.ok) expect(pasada.mensaje).toMatch(/ya sali/i);

    const temprano = aplicarReservarAsiento(base, "sjl", "RETORNO", "18:00", "sjl-6", "Estudiante", RUTAS_PRUEBA);
    expect(temprano.ok).toBe(false);
    if (!temprano.ok) expect(temprano.mensaje).toMatch(/17:00/);

    const cupos = salidasConCupoDeRuta(a0640, "sjl", RUTAS_PRUEBA);
    expect(cupos.find((c) => c.hora === "06:30")?.reservable).toBe(false);
    expect(cupos.find((c) => c.hora === "18:00")?.reservable).toBe(false);
    const cuposTemprano = salidasConCupoDeRuta(base, "sjl", RUTAS_PRUEBA);
    expect(cuposTemprano.find((c) => c.hora === "06:30")?.reservable).toBe(true);
    const cuposTarde = salidasConCupoDeRuta({ ...base, reloj: 20 * 3600 }, "sjl", RUTAS_PRUEBA);
    expect(cuposTarde.find((c) => c.hora === "21:00")?.reservable).toBe(true);
  });

  it("permite cancelar asiento o simular liberación por no presentación devolviendo el cupo", () => {
    const inicial = crearEstadoAsientos();
    const sinReserva = aplicarCancelarAsiento(inicial, "Estudiante", RUTAS_PRUEBA);
    expect(sinReserva.ok).toBe(false);

    const res = aplicarReservarAsiento(
      inicial,
      "sjl",
      "HACIA_UNI",
      "06:30",
      "sjl-6",
      "Estudiante",
      RUTAS_PRUEBA,
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const cancelada = aplicarCancelarAsiento(res.estado, "Estudiante", RUTAS_PRUEBA);
    expect(cancelada.ok).toBe(true);
    if (!cancelada.ok) return;
    expect(cancelada.estado.asientoReservado).toBeNull();
    expect(
      salidasConCupoDeRuta(cancelada.estado, "sjl", RUTAS_PRUEBA).find((s) => s.hora === "06:30")
        ?.disponibles,
    ).toBe(13);

    // Simular liberación por no presentación
    const res2 = aplicarReservarAsiento(
      cancelada.estado,
      "sjl",
      "HACIA_UNI",
      "06:30",
      "sjl-6",
      "Estudiante",
      RUTAS_PRUEBA,
    );
    expect(res2.ok).toBe(true);
    if (!res2.ok) return;

    const liberada = aplicarSimularNoPresentacionAsiento(
      res2.estado,
      "Estudiante",
      RUTAS_PRUEBA,
    );
    expect(liberada.ok).toBe(true);
    if (!liberada.ok) return;
    expect(liberada.estado.asientoReservado?.estado).toBe("LIBERADA_NO_PRESENTACION");
    expect(
      salidasConCupoDeRuta(liberada.estado, "sjl", RUTAS_PRUEBA).find((s) => s.hora === "06:30")
        ?.disponibles,
    ).toBe(13);
    expect(liberada.estado.avisos[0]?.titulo).toContain("Asiento liberado");
  });
});
