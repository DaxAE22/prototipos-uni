"use client";

import { CheckCircle2, ShieldAlert } from "lucide-react";
import type { ItemChequeo, Sentido } from "@/burra/aplicacion";
import { ChipEstado } from "@/compartido/componentes/ChipEstado";
import { Button } from "@/compartido/ui/button";
import { ETIQUETA_SENTIDO, nombreRutaPorId } from "./presentacion";

type PropsBloqueo = {
  numeroUnidad: string;
  motivos: string[];
  alElegirOtraUnidad: () => void;
  alCancelar: () => void;
};

/** Vista dedicada cuando un ítem crítico bloquea la unidad antes de iniciar turno. */
export function PantallaUnidadBloqueada({
  numeroUnidad,
  motivos,
  alElegirOtraUnidad,
  alCancelar,
}: PropsBloqueo) {
  return (
    <section
      aria-label="Unidad bloqueada por chequeo"
      className="space-y-4 rounded-tarjeta border border-rojo-borde bg-superficie p-5 shadow-1"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-control bg-rojo-suave text-rojo-texto">
          <ShieldAlert aria-hidden className="size-5" strokeWidth={2} />
        </span>
        <div className="space-y-1">
          <h2 className="font-display text-titulo font-bold leading-tight text-rojo-texto">
            Unidad bloqueada — Transporte recibió la alerta
          </h2>
          <p className="text-cuerpo-sm text-texto">
            La <strong>Unidad {numeroUnidad}</strong> quedó bloqueada y fuera de
            servicio hasta que Transporte levante el bloqueo (simulación).
          </p>
        </div>
      </div>

      {motivos.length > 0 && (
        <div className="space-y-1 rounded-control border border-rojo-borde bg-rojo-suave/40 p-3 text-cuerpo-sm">
          <p className="text-nota font-semibold text-rojo-texto">
            Ítem crítico observado
          </p>
          <ul className="list-disc pl-5 text-texto">
            {motivos.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-2 pt-2">
        <Button
          type="button"
          size="lg"
          onClick={alElegirOtraUnidad}
          className="w-full"
        >
          Elegir otra unidad
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={alCancelar}
          className="w-full"
        >
          Volver a cabina
        </Button>
      </div>
    </section>
  );
}

type PropsResumen = {
  numeroUnidad: string;
  esMinibus: boolean;
  rutaId: string;
  sentido: Sentido;
  horometro: string;
  combustible: number;
  chequeo: ItemChequeo[];
};

/** Paso 6 del asistente de inicio de turno: resumen antes de «Iniciar viaje». */
export function ResumenInicioTurno({
  numeroUnidad,
  esMinibus,
  rutaId,
  sentido,
  horometro,
  combustible,
  chequeo,
}: PropsResumen) {
  const observaciones = chequeo.filter((i) => i.estado === "OBSERVADO").length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-cuerpo-sm font-semibold text-texto">
          6. Resumen · Todo listo para salir
        </p>
        <ChipEstado
          tono={observaciones > 0 ? "ambar" : "verde"}
          texto={
            observaciones > 0
              ? `${chequeo.length} de ${chequeo.length} · ${observaciones} obs.`
              : `${chequeo.length} de ${chequeo.length} · Todo OK`
          }
        />
      </div>

      <dl className="space-y-2.5 rounded-control border border-linea bg-fondo p-4 text-cuerpo-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-texto-suave">Unidad</dt>
          <dd className="cifras font-semibold text-texto">
            Unidad {numeroUnidad}
            {esMinibus ? " (Minibús)" : ""}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-texto-suave">Ruta y sentido</dt>
          <dd className="text-right font-semibold text-texto">
            {nombreRutaPorId(rutaId)} · {ETIQUETA_SENTIDO[sentido]}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-texto-suave">Horómetro inicial</dt>
          <dd className="cifras font-semibold text-texto">{horometro} h</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-texto-suave">Combustible</dt>
          <dd className="cifras font-semibold text-texto">{combustible} %</dd>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-linea pt-2.5">
          <dt className="flex items-center gap-1.5 text-texto-suave">
            <CheckCircle2 aria-hidden className="size-4 text-verde-texto" strokeWidth={1.75} />
            Chequeo previo
          </dt>
          <dd className="cifras font-semibold text-texto">
            {observaciones === 0
              ? "Sin observaciones (simulación)"
              : observaciones === 1
                ? "1 observación leve"
                : `${observaciones} observaciones leves`}
          </dd>
        </div>
      </dl>
    </div>
  );
}
