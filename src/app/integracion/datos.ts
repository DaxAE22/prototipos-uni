export type FichaIntegracionDatos = {
  ruta: string;
  titulo: string;
  hoy: {
    direccionTexto: string;
    comoSeEntra: string;
  };
  conPortalUnico: readonly string[];
  queSeNecesita: readonly string[];
  usoEnServicios?: {
    titulo: string;
    texto: string;
  };
  urlExterna: string;
};

/** Mismo estudiante de muestra que usa la portada (`src/app/page.tsx`). */
export const ESTUDIANTE_MUESTRA = {
  nombre: "Andrea Torres",
  codigo: "20260001B",
} as const;

export type AccesoIntraluMuestra = {
  id: string;
  titulo: string;
  nota: string;
};

/** Funciones de INTRALU confirmadas en `docs/investigacion/INTEGRACION_UNI_FUENTES.md` §1. */
export const ACCESOS_INTRALU: readonly AccesoIntraluMuestra[] = [
  {
    id: "matricula",
    titulo: "Control de matrícula",
    nota: "Se abre en INTRALU, que también admite la cuenta institucional",
  },
  {
    id: "notas",
    titulo: "Récord de notas",
    nota: "Se abre en INTRALU, que también admite la cuenta institucional",
  },
] as const;

export type EstadoTramiteMuestra = "Recibido" | "En evaluación" | "Atendido";

export type TramiteMuestra = {
  numero: string;
  asunto: string;
  diasAtras: number;
  estado: EstadoTramiteMuestra;
  tono: "gris" | "ambar" | "verde";
};

export const TRAMITES_MUESTRA: readonly TramiteMuestra[] = [
  {
    numero: "Exp. 0041825",
    asunto: "Solicitud de constancia de estudios",
    diasAtras: 1,
    estado: "Recibido",
    tono: "gris",
  },
  {
    numero: "Exp. 0041690",
    asunto: "Solicitud de beca de comedor universitario",
    diasAtras: 3,
    estado: "En evaluación",
    tono: "ambar",
  },
  {
    numero: "Exp. 0041312",
    asunto: "Actualización de datos en padrón universitario",
    diasAtras: 6,
    estado: "Atendido",
    tono: "verde",
  },
] as const;

const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;

/** Formatea una fecha real de hace `diasAtras` días respecto a `base` (sin depender de la configuración regional). */
export function formatearFechaRelativa(base: Date, diasAtras: number): string {
  const fecha = new Date(base.getFullYear(), base.getMonth(), base.getDate() - diasAtras);
  const dia = String(fecha.getDate()).padStart(2, "0");
  const mes = MESES_CORTOS[fecha.getMonth()];
  return `${dia} ${mes} ${fecha.getFullYear()}`;
}

export const FICHAS_INTEGRACION = {
  intralu: {
    ruta: "/integracion/intralu/",
    titulo: "Portal del alumno (INTRALU)",
    hoy: {
      direccionTexto: "alumnos.uni.edu.pe/login",
      comoSeEntra: "Se ingresa con código UNI y contraseña, o con la cuenta de Google institucional.",
    },
    conPortalUnico: [
      "Misma cuenta institucional: INTRALU también la admite.",
      "Acceso directo desde el portal; reutilizar la sesión, por confirmar con la OTI.",
      "Avisos académicos y de servicios reunidos en un solo lugar.",
    ],
    queSeNecesita: [
      "Validar la cuenta institucional del estudiante.",
      "Consultar si el alumno está activo, su facultad y su código UNI.",
      "Un responsable técnico de la universidad y un ambiente de pruebas.",
    ],
    usoEnServicios: {
      titulo: "Para qué sirve en Comedor y La Burra",
      texto: "Solo reserva quien es alumno activo; el carnet y el código salen del padrón, no se digitan.",
    },
    urlExterna: "https://alumnos.uni.edu.pe/login",
  },
  mesaDePartes: {
    ruta: "/integracion/mesa-de-partes/",
    titulo: "Mesa de Partes Virtual",
    hoy: {
      direccionTexto: "sgduni.uni.edu.pe/portal-Web/",
      comoSeEntra: "Se ingresa con usuario y contraseña propios del sistema, tras un registro previo.",
    },
    conPortalUnico: [
      "Conserva su propio usuario y contraseña.",
      "Acceso directo desde el portal a trámites y seguimiento de expedientes.",
      "El estado de cada trámite visible aquí como aviso en un solo lugar.",
    ],
    queSeNecesita: [
      "Consultar el estado de los trámites del usuario.",
      "Un responsable técnico de la universidad y un ambiente de pruebas.",
    ],
    urlExterna: "https://sgduni.uni.edu.pe/portal-Web/",
  },
} as const satisfies Record<string, FichaIntegracionDatos>;
