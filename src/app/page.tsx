import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CabeceraPortal } from "@/compartido/componentes/CabeceraPortal";
import { RotuloDemo } from "@/compartido/componentes/RotuloDemo";
import { soloVisibles } from "@/compartido/rutasVisibles";

type ModuloPortal = {
  ruta: string;
  titulo: string;
  notaSuperior: string;
  distintivo: "Integración propuesta · etapa siguiente" | "Demostración navegable";
  esDemo: boolean;
  texto: string;
  pie: string;
  boton: string;
};

/** Mismo estudiante de muestra que usa la semilla de Comedor (`src/comedor/datos/semilla.ts`). */
const ESTUDIANTE_DEMO = {
  nombre: "Andrea Torres",
  codigo: "20260001B",
} as const;

const MODULOS: readonly ModuloPortal[] = [
  {
    ruta: "/integracion/intralu/",
    titulo: "Portal del alumno (INTRALU)",
    notaSuperior: "Sistema de la universidad",
    distintivo: "Integración propuesta · etapa siguiente",
    esDemo: false,
    texto: "Matrícula, notas y datos del alumno. También admite la cuenta institucional.",
    pie: "alumnos.uni.edu.pe",
    boton: "Ver cómo se integra",
  },
  {
    ruta: "/integracion/mesa-de-partes/",
    titulo: "Mesa de Partes Virtual",
    notaSuperior: "Sistema de la universidad",
    distintivo: "Integración propuesta · etapa siguiente",
    esDemo: false,
    texto: "Trámites y seguimiento de expedientes. El estado de cada trámite se vería aquí como aviso.",
    pie: "sgduni.uni.edu.pe",
    boton: "Ver cómo se integra",
  },
  {
    ruta: "/comedor/estudiante/",
    titulo: "Comedor UNI",
    notaSuperior: "Servicio de alimentación",
    distintivo: "Demostración navegable",
    esDemo: true,
    texto: "Reserva de raciones con cupos a la vista, ingreso pasando el carnet y un panel donde las cifras siempre cuadran.",
    pie: "Estudiante · Operador · Administrador",
    boton: "Abrir demo",
  },
  {
    ruta: "/burra/estudiante/",
    titulo: "La Burra UNI",
    notaSuperior: "Transporte universitario",
    distintivo: "Demostración navegable",
    esDemo: true,
    texto: "Reserva de asiento, seguimiento simulado de los buses por ruta, tiempo estimado al paradero y avisos cuando algo falla.",
    pie: "Estudiante · Conductor · Transporte",
    boton: "Abrir demo",
  },
];

const PASOS_DEMO = [
  {
    titulo: "Abre cualquiera de las dos aplicaciones",
    descripcion: "Comedor UNI y La Burra UNI funcionan de forma independiente; ambas inician en vista de estudiante.",
  },
  {
    titulo: "Cambia de rol desde la barra superior",
    descripcion: "Lo que registras en un rol se refleja al instante en los otros roles de esa misma aplicación.",
  },
  {
    titulo: "Reinicia en un clic cuando quieras",
    descripcion: "«Reiniciar demo» devuelve los datos de ejemplo a su estado inicial sin cambiar el rol activo.",
  },
] as const;

export default function Portada() {
  const modulosVisibles = soloVisibles(MODULOS);

  return (
    <div className="flex min-h-dvh flex-col pt-[var(--alto-rotulo)]">
      <RotuloDemo texto="Prototipos de demostración — datos simulados, no oficiales" />

      <CabeceraPortal>
        <div className="flex max-w-4xl flex-col gap-2">
          <h1 className="font-display text-titulo-xl font-bold">
            Comedor UNI y La Burra UNI
          </h1>
          <p className="text-subtitulo text-sobre-acento/85">
            Dos aplicaciones independientes para los servicios universitarios; comparten el ingreso con la cuenta institucional.
          </p>
        </div>
      </CabeceraPortal>

      <section aria-label="Sesión de demostración" className="border-b border-linea bg-superficie">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 md:px-8">
          <p className="text-nota text-texto-suave">Sesión de demostración · cuenta institucional</p>
          <p className="text-cuerpo-sm font-semibold text-texto">
            {ESTUDIANTE_DEMO.nombre}{" "}
            <span className="cifras font-normal text-texto-suave">· Código UNI {ESTUDIANTE_DEMO.codigo}</span>
          </p>
        </div>
      </section>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pt-6 pb-16 md:px-8">
        <ul className="grid gap-4 md:grid-cols-2">
          {modulosVisibles.map(({ ruta, titulo, notaSuperior, distintivo, esDemo, texto, pie, boton }) => (
            <li key={ruta}>
              <Link
                href={ruta}
                className={
                  esDemo
                    ? "group flex h-full flex-col gap-3 rounded-tarjeta border border-acento-borde bg-superficie p-5 shadow-1 transition-[box-shadow,border-color] duration-200 hover:border-acento hover:shadow-2"
                    : "group flex h-full flex-col gap-3 rounded-tarjeta border border-linea bg-superficie p-5 shadow-1 transition-[box-shadow,border-color] duration-200 hover:border-linea-fuerte hover:shadow-2"
                }
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-nota text-texto-suave">{notaSuperior}</p>
                  <span
                    className={
                      esDemo
                        ? "inline-flex items-center rounded-sm border border-acento-borde bg-acento-suave px-2.5 py-0.5 text-nota font-semibold text-acento-fuerte"
                        : "inline-flex items-center rounded-sm border border-oro bg-oro-suave px-2.5 py-0.5 text-nota font-semibold text-texto"
                    }
                  >
                    {distintivo}
                  </span>
                </div>

                <h2
                  className={
                    esDemo
                      ? "font-display text-titulo font-bold text-acento"
                      : "font-display text-titulo font-bold text-texto"
                  }
                >
                  {titulo}
                </h2>

                <p className="text-cuerpo text-texto">{texto}</p>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-linea pt-3">
                  <p className="text-nota text-texto-suave">{pie}</p>
                  <span
                    className={
                      esDemo
                        ? "inline-flex h-11 items-center gap-2 rounded-control border border-acento px-4 text-cuerpo-sm font-semibold text-acento transition-colors duration-150 group-hover:bg-acento group-hover:text-sobre-acento"
                        : "inline-flex h-11 items-center gap-2 rounded-control border border-linea-fuerte px-4 text-cuerpo-sm font-semibold text-texto transition-colors duration-150 group-hover:bg-hundida"
                    }
                  >
                    {boton}
                    <ArrowRight aria-hidden className="size-4" strokeWidth={1.75} />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <section aria-labelledby="como-recorrer" className="rounded-tarjeta border border-linea bg-superficie p-6">
          <h2 id="como-recorrer" className="text-subtitulo font-semibold text-texto">
            Cómo recorrer las demos
          </h2>
          <ol className="mt-4 flex flex-col gap-4 md:flex-row md:gap-8">
            {PASOS_DEMO.map(({ titulo, descripcion }, i) => (
              <li key={titulo} className="flex flex-1 gap-3 text-cuerpo-sm text-texto">
                <span aria-hidden className="cifras font-display text-subtitulo leading-[1.375rem] font-semibold text-acento">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <p className="font-semibold text-texto">{titulo}</p>
                  <p className="text-texto-suave">{descripcion}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <p className="max-w-[70ch] text-nota text-texto-suave">
          Prototipos solo de pantalla: no hay reservas reales ni GPS en vivo. No se usan logotipos oficiales y ningún dato
          corresponde a personas reales.
        </p>
      </main>
    </div>
  );
}
