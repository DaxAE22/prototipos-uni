import {
  BUS_DEMO_ID,
  FACTOR_NORMAL,
  ITEMS_CHEQUEO_BASE,
  RELOJ_INICIAL_S,
} from "../dominio/constantes";
import { claveSalida } from "../dominio/reglasAsientos";
import { crearChequeoInicial } from "../dominio/reglasTurno";
import type {
  Aviso,
  Bus,
  CargaCombustible,
  RegistroTurno,
  ConteoParaderoBase,
  EstadoBurra,
  Evento,
  Incidencia,
  RegistroMantenimientoBus,
} from "../dominio/tipos";
import { RUTAS } from "./rutas";
export { RUTAS } from "./rutas";

const FLOTA_INICIAL: Bus[] = [
  {
    id: "u01",
    numeroUnidad: "01",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "carabayllo",
    sentido: "HACIA_UNI",
    estado: "EN_RUTA",
    avance: 4000,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: true,
    conductor: "Carlos Mendoza",
    ocupacion: "CON_ESPACIO",
  },
  {
    id: "u02",
    numeroUnidad: "02",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "carabayllo",
    sentido: "HACIA_UNI",
    estado: "EN_RUTA",
    avance: 15000,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: true,
    conductor: "Luis Paredes",
    ocupacion: "CASI_LLENO",
  },
  {
    id: "u03",
    numeroUnidad: "03",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "sjl",
    sentido: "HACIA_UNI",
    estado: "EN_RUTA",
    avance: 5950,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: true,
    conductor: "Jorge Quispe",
    ocupacion: "CON_ESPACIO",
  },
  {
    id: "u04",
    numeroUnidad: "04",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "sjl",
    sentido: "HACIA_UNI",
    estado: "EN_RUTA",
    avance: 600,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: true,
    conductor: "Miguel Huamán",
    ocupacion: "CON_ESPACIO",
  },
  {
    id: "u05",
    numeroUnidad: "05",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "ves",
    sentido: "HACIA_UNI",
    estado: "EN_RUTA",
    avance: 9500,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: true,
    conductor: "Raúl Salazar",
    ocupacion: "CASI_LLENO",
  },
  {
    id: "u06",
    numeroUnidad: "06",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "ves",
    sentido: "HACIA_UNI",
    estado: "EN_RUTA",
    avance: 22000,
    transmite: false,
    ultimaSenal: RELOJ_INICIAL_S - 300,
    retrasoRestante: 0,
    viajeIniciado: true,
    conductor: "Pedro Chávez",
    ocupacion: "LLENO",
  },
  {
    id: "u07",
    numeroUnidad: "07",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "puente-piedra",
    sentido: "HACIA_UNI",
    estado: "EN_RUTA",
    avance: 8000,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: true,
    conductor: "Víctor Rojas",
    ocupacion: "CON_ESPACIO",
  },
  {
    id: "u08",
    numeroUnidad: "08",
    tipo: "BUS",
    capacidad: 40,
    rutaId: "puente-piedra",
    sentido: "HACIA_UNI",
    estado: "DETENIDO",
    avance: 0,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: false,
    conductor: "Andrés Flores",
    ocupacion: "CON_ESPACIO",
  },
  {
    id: "m09",
    numeroUnidad: "09",
    tipo: "MINIBUS",
    capacidad: 20,
    rutaId: "sjl",
    sentido: "HACIA_UNI",
    estado: "FUERA_DE_SERVICIO",
    avance: 0,
    transmite: true,
    ultimaSenal: RELOJ_INICIAL_S,
    retrasoRestante: 0,
    viajeIniciado: false,
    conductor: "Óscar Vega",
    ocupacion: "CON_ESPACIO",
  },
];

const INCIDENCIAS_INICIALES: Incidencia[] = [
  {
    id: "inc-1",
    rutaId: "ves",
    busId: "u05",
    tipo: "RETRASO",
    estado: "RESUELTA",
    prioridad: "NORMAL",
    descripcion: "Congestión vehicular leve en Av. Pachacútec durante el primer turno.",
    creadaEn: RELOJ_INICIAL_S - 1800,
    resueltaEn: RELOJ_INICIAL_S - 900,
  },
];

const AVISOS_INICIALES: Aviso[] = [
  {
    id: "avi-2",
    titulo: "Tránsito lento en Panamericana Sur",
    texto: "Demora referencial de pocos minutos en el tramo Atocongo – Jockey Plaza.",
    rutaId: "ves",
    prioridad: "ADVERTENCIA",
    hora: RELOJ_INICIAL_S - 600,
    leido: false,
  },
  {
    id: "avi-1",
    titulo: "Servicio matutino en operación (simulación)",
    texto: "Horarios y recorridos de demostración sujetos a validación con la oficina de Transporte.",
    rutaId: "TODAS",
    prioridad: "INFORMATIVA",
    hora: RELOJ_INICIAL_S - 1200,
    leido: false,
  },
];

const EVENTOS_INICIALES: Evento[] = [
  {
    hora: RELOJ_INICIAL_S - 900,
    actor: "Transporte",
    accion: "Resolver incidencia",
    detalle: "Retraso de la Unidad 05 resuelto antes del inicio de la demostración.",
  },
];

/** Cifras de ejemplo base por paradero (esperando / llegando) para la cabina del conductor. */
export const BASE_ESPERA_PARADEROS: Readonly<Record<string, ConteoParaderoBase>> = {
  // San Juan de Lurigancho (Los Postes coincide con el ejemplo del plan: 5 esperando · 2 llegando)
  "sjl-1": { esperando: 1, llegando: 0 },
  "sjl-2": { esperando: 2, llegando: 1 },
  "sjl-3": { esperando: 3, llegando: 1 },
  "sjl-4": { esperando: 2, llegando: 0 },
  "sjl-5": { esperando: 4, llegando: 1 },
  "sjl-6": { esperando: 5, llegando: 2 },
  "sjl-7": { esperando: 3, llegando: 2 },
  "sjl-8": { esperando: 0, llegando: 0 },
  // Carabayllo
  "carabayllo-1": { esperando: 2, llegando: 0 },
  "carabayllo-2": { esperando: 3, llegando: 1 },
  "carabayllo-3": { esperando: 4, llegando: 1 },
  "carabayllo-4": { esperando: 3, llegando: 2 },
  "carabayllo-5": { esperando: 5, llegando: 1 },
  "carabayllo-6": { esperando: 2, llegando: 1 },
  "carabayllo-7": { esperando: 1, llegando: 0 },
  "carabayllo-8": { esperando: 0, llegando: 0 },
  // Villa El Salvador
  "ves-1": { esperando: 2, llegando: 1 },
  "ves-2": { esperando: 4, llegando: 1 },
  "ves-3": { esperando: 3, llegando: 0 },
  "ves-4": { esperando: 4, llegando: 2 },
  "ves-5": { esperando: 5, llegando: 1 },
  "ves-6": { esperando: 2, llegando: 1 },
  "ves-7": { esperando: 1, llegando: 0 },
  "ves-8": { esperando: 0, llegando: 0 },
  // Puente Piedra
  "puente-piedra-1": { esperando: 1, llegando: 0 },
  "puente-piedra-2": { esperando: 3, llegando: 1 },
  "puente-piedra-3": { esperando: 2, llegando: 1 },
  "puente-piedra-4": { esperando: 4, llegando: 2 },
  "puente-piedra-5": { esperando: 3, llegando: 1 },
  "puente-piedra-6": { esperando: 2, llegando: 0 },
  "puente-piedra-7": { esperando: 3, llegando: 1 },
  "puente-piedra-8": { esperando: 0, llegando: 0 },
};

/** Registros de ejemplo para Flota y mantenimiento (Unidad 05 con consumo desviado y preventivo vencido). */
const MANTENIMIENTO_INICIAL: RegistroMantenimientoBus[] = [
  {
    busId: "u01",
    horometro: 1210.5,
    ultimoMantenimientoH: 1000,
    consumoGalHora: 3.4,
    ultimoChequeo: "OK",
    chequeoObservaciones: 0,
    chequeoNota: "",
    horaChequeo: RELOJ_INICIAL_S - 1800,
  },
  {
    busId: "u02",
    horometro: 1486.0,
    ultimoMantenimientoH: 1250,
    consumoGalHora: 3.5,
    ultimoChequeo: "OK",
    chequeoObservaciones: 0,
    chequeoNota: "",
    horaChequeo: RELOJ_INICIAL_S - 1500,
  },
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
  {
    busId: "u04",
    horometro: 1130.0,
    ultimoMantenimientoH: 1000,
    consumoGalHora: 3.3,
    ultimoChequeo: "OK",
    chequeoObservaciones: 0,
    chequeoNota: "",
    horaChequeo: RELOJ_INICIAL_S - 1200,
  },
  {
    busId: "u05",
    horometro: 1512.4,
    ultimoMantenimientoH: 1250,
    consumoGalHora: 4.9,
    ultimoChequeo: "CON_OBSERVACIONES",
    chequeoObservaciones: 1,
    chequeoNota: "Puertas de ingreso y salida: cierre lento en puerta posterior",
    horaChequeo: RELOJ_INICIAL_S - 1500,
  },
  {
    busId: "u06",
    horometro: 1742.0,
    ultimoMantenimientoH: 1500,
    consumoGalHora: 3.6,
    ultimoChequeo: "OK",
    chequeoObservaciones: 0,
    chequeoNota: "",
    horaChequeo: RELOJ_INICIAL_S - 1800,
  },
  {
    busId: "u07",
    horometro: 980.2,
    ultimoMantenimientoH: 750,
    consumoGalHora: 3.5,
    ultimoChequeo: "OK",
    chequeoObservaciones: 0,
    chequeoNota: "",
    horaChequeo: RELOJ_INICIAL_S - 1500,
  },
  {
    busId: "u08",
    horometro: 890.0,
    ultimoMantenimientoH: 750,
    consumoGalHora: 3.4,
    ultimoChequeo: "OK",
    chequeoObservaciones: 0,
    chequeoNota: "",
    horaChequeo: RELOJ_INICIAL_S - 2400,
  },
  {
    busId: "m09",
    horometro: 640.5,
    ultimoMantenimientoH: 500,
    consumoGalHora: 2.6,
    ultimoChequeo: "OK",
    chequeoObservaciones: 0,
    chequeoNota: "",
    horaChequeo: RELOJ_INICIAL_S - 2700,
  },
];

/** Cargas recientes de combustible de ejemplo (sin montos en soles). */
const CARGAS_COMBUSTIBLE_INICIALES: CargaCombustible[] = [
  {
    id: "car-0",
    busId: "u05",
    numeroUnidad: "05",
    galones: 42.0,
    horometro: 1512.4,
    estacion: "Grifo Panamericana Sur",
    hora: RELOJ_INICIAL_S - 2100,
  },
  {
    id: "car-0b",
    busId: "u03",
    numeroUnidad: "03",
    galones: 28.5,
    horometro: 1468.5,
    estacion: "Grifo Av. Túpac Amaru",
    hora: RELOJ_INICIAL_S - 2700,
  },
  {
    id: "car-0c",
    busId: "u02",
    numeroUnidad: "02",
    galones: 30.0,
    horometro: 1486.0,
    estacion: "Grifo Av. Túpac Amaru",
    hora: RELOJ_INICIAL_S - 3300,
  },
  {
    id: "car-0d",
    busId: "u06",
    numeroUnidad: "06",
    galones: 31.2,
    horometro: 1742.0,
    estacion: "Grifo Panamericana Sur",
    hora: RELOJ_INICIAL_S - 3900,
  },
  {
    id: "car-0e",
    busId: "u07",
    numeroUnidad: "07",
    galones: 27.0,
    horometro: 980.2,
    estacion: "Grifo Puente Piedra",
    hora: RELOJ_INICIAL_S - 4500,
  },
  {
    id: "car-0f",
    busId: "u01",
    numeroUnidad: "01",
    galones: 29.0,
    horometro: 1210.5,
    estacion: "Grifo Carabayllo",
    hora: RELOJ_INICIAL_S - 5100,
  },
];

/** Combustible declarado al iniciar el turno del día (%), por unidad (datos de ejemplo). */
const COMBUSTIBLE_INICIO_TURNO: Readonly<Record<string, number>> = {
  u01: 100,
  u02: 75,
  u03: 75,
  u04: 100,
  u05: 75,
  u06: 100,
  u07: 75,
  u08: 100,
};

/** Turnos del día coherentes con la flota y el último chequeo (m09 en taller no salió). */
function crearTurnosIniciales(): RegistroTurno[] {
  const turnos: RegistroTurno[] = [];
  for (const bus of FLOTA_INICIAL) {
    const reg = MANTENIMIENTO_INICIAL.find((m) => m.busId === bus.id);
    const combustible = COMBUSTIBLE_INICIO_TURNO[bus.id];
    if (!reg || combustible === undefined) continue;
    const cerrado = bus.estado === "DETENIDO";
    const horometroInicial = cerrado ? Math.round((reg.horometro - 3.5) * 10) / 10 : reg.horometro;
    turnos.push({
      id: "",
      busId: bus.id,
      numeroUnidad: bus.numeroUnidad,
      conductor: bus.conductor,
      rutaId: bus.rutaId,
      sentido: bus.sentido,
      horaInicio: reg.horaChequeo,
      horometroInicial,
      horometroFinal: cerrado ? reg.horometro : null,
      combustibleInicial: combustible,
      combustibleFinal: cerrado ? 50 : null,
      resultadoChequeo: reg.ultimoChequeo,
      itemsRevisados: ITEMS_CHEQUEO_BASE.length,
      itemsObservados: reg.chequeoObservaciones,
      observaciones: reg.chequeoNota,
      estado: cerrado ? "CERRADO" : "EN_CURSO",
      horaCierre: cerrado ? RELOJ_INICIAL_S - 600 : null,
    });
  }
  turnos.sort((a, b) => b.horaInicio - a.horaInicio || a.numeroUnidad.localeCompare(b.numeroUnidad));
  return turnos.map((t, i) => ({ ...t, id: `tur-${turnos.length - i}` }));
}

/** Ocupación inicial determinista por salida (sobre 40 asientos referenciales). */
function crearOcupacionSalidasInicial(): Record<string, number> {
  const mapa: Record<string, number> = {};
  const patronesManana = [27, 32, 24, 29];
  const patronesNoche = [22, 28, 19, 25];
  for (const ruta of RUTAS) {
    ruta.horarios.manana.forEach((hora, idx) => {
      mapa[claveSalida(ruta.id, "HACIA_UNI", hora)] =
        patronesManana[idx % patronesManana.length];
    });
    ruta.horarios.noche.forEach((hora, idx) => {
      mapa[claveSalida(ruta.id, "RETORNO", hora)] =
        patronesNoche[idx % patronesNoche.length];
    });
  }
  return mapa;
}

/** Crea una copia fresca del estado inicial determinista de la demostración. */
export function crearEstadoInicial(): EstadoBurra {
  return {
    version: 3,
    reloj: RELOJ_INICIAL_S,
    reproduciendo: true,
    factorReloj: FACTOR_NORMAL,
    buses: FLOTA_INICIAL.map((b) => ({ ...b })),
    incidencias: INCIDENCIAS_INICIALES.map((i) => ({ ...i })),
    avisos: AVISOS_INICIALES.map((a) => ({ ...a })),
    eventos: EVENTOS_INICIALES.map((e) => ({ ...e })),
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
      busId: BUS_DEMO_ID,
      rutaId: "sjl",
      sentido: "HACIA_UNI",
      horometroInicial: 1468.5,
      combustibleInicial: 75,
      horaInicio: RELOJ_INICIAL_S - 1200,
      chequeo: crearChequeoInicial("OK"),
      ultimoCierre: null,
    },
    avisoParadero: null,
    mantenimientoFlota: MANTENIMIENTO_INICIAL.map((r) => ({ ...r })),
    asientoReservado: null,
    ocupacionSalidas: crearOcupacionSalidasInicial(),
    cargasCombustible: CARGAS_COMBUSTIBLE_INICIALES.map((c) => ({ ...c })),
    turnos: crearTurnosIniciales(),
  };
}
