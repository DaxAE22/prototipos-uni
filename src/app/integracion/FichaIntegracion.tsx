import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { CabeceraPortal } from "@/compartido/componentes/CabeceraPortal";
import { RotuloDemo } from "@/compartido/componentes/RotuloDemo";
import { buttonVariants } from "@/compartido/ui/button";
import { cn } from "@/compartido/utilidades/cn";
import type { FichaIntegracionDatos } from "./datos";

type Props = {
  ficha: FichaIntegracionDatos;
  vistaMuestra: ReactNode;
};

/**
 * Ficha compartida para los sistemas existentes de la universidad propuestos
 * para unificarse con el portal (INTRALU y Mesa de Partes Virtual).
 */
export function FichaIntegracion({ ficha, vistaMuestra }: Props) {
  return (
    <div className="flex min-h-dvh flex-col pt-[var(--alto-rotulo)]">
      <RotuloDemo texto="Prototipos de demostración — datos simulados, no oficiales" />

      <CabeceraPortal mostrarVolver />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pt-6 pb-10 md:px-8">
        <div className="flex flex-col gap-3">
          <p className="inline-flex self-start rounded-sm border border-oro bg-oro-suave px-2.5 py-0.5 text-nota font-semibold text-texto">
            Integración propuesta — no es una pantalla del sistema real
          </p>
          <h1 className="font-display text-titulo-xl font-bold text-texto">{ficha.titulo}</h1>
        </div>

        <section
          aria-labelledby="vista-muestra-titulo"
          className="flex flex-col gap-5 rounded-tarjeta border border-linea bg-superficie p-5 shadow-1 md:p-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="vista-muestra-titulo" className="font-display text-titulo font-bold text-texto">
                Vista de muestra
              </h2>
              <span className="inline-flex items-center rounded-sm border border-oro bg-oro-suave px-2.5 py-0.5 text-nota font-semibold text-texto">
                Datos simulados · no es la pantalla real del sistema
              </span>
            </div>
            <a
              href={ficha.urlExterna}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "default", size: "default" }), "w-full sm:w-auto")}
            >
              Ir al sitio oficial
              <ExternalLink aria-hidden className="size-4" strokeWidth={1.75} />
            </a>
          </div>

          {vistaMuestra}
        </section>

        <section aria-label="Detalles de integración" className="grid gap-4 md:grid-cols-3 md:gap-6">
          <article className="flex flex-col gap-3 rounded-tarjeta border border-linea bg-superficie p-6 shadow-1">
            <h2 className="text-subtitulo font-semibold text-texto">Hoy</h2>
            <p className="text-nota font-semibold text-texto-suave">Dirección actual</p>
            <p className="rounded-sm bg-hundida px-3 py-2 font-mono text-cuerpo-sm break-all text-texto">
              {ficha.hoy.direccionTexto}
            </p>
            <p className="text-cuerpo-sm text-texto">{ficha.hoy.comoSeEntra}</p>
          </article>

          <article className="flex flex-col gap-3 rounded-tarjeta border border-linea bg-superficie p-6 shadow-1">
            <h2 className="text-subtitulo font-semibold text-texto">Con el portal único</h2>
            <ul className="flex flex-col gap-2 text-cuerpo-sm text-texto">
              {ficha.conPortalUnico.map((punto) => (
                <li key={punto} className="flex gap-2">
                  <span aria-hidden className="text-acento">·</span>
                  <span>{punto}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="flex flex-col gap-3 rounded-tarjeta border border-linea bg-superficie p-6 shadow-1">
            <h2 className="text-subtitulo font-semibold text-texto">Qué se necesita de la universidad</h2>
            <ul className="flex flex-col gap-2 text-cuerpo-sm text-texto">
              {ficha.queSeNecesita.map((requisito) => (
                <li key={requisito} className="flex gap-2">
                  <span aria-hidden className="text-acento">·</span>
                  <span>{requisito}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>

        {ficha.usoEnServicios && (
          <section
            aria-labelledby="uso-en-servicios"
            className="rounded-tarjeta border border-acento-borde bg-acento-suave p-6"
          >
            <h2 id="uso-en-servicios" className="text-subtitulo font-semibold text-acento-fuerte">
              {ficha.usoEnServicios.titulo}
            </h2>
            <p className="mt-2 text-cuerpo text-texto">{ficha.usoEnServicios.texto}</p>
          </section>
        )}
      </main>
    </div>
  );
}
