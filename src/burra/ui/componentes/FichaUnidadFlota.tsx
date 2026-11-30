"use client";

import { useMemo } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import {
  INTERVALO_MANTENIMIENTO_H,
  acciones,
  useBurra,
  type FilaFlotaMantenimiento,
} from "@/burra/aplicacion";
import { Button } from "@/compartido/ui/button";
import { Progress } from "@/compartido/ui/progress";
import { ETIQUETA_ESTADO_BUS, formatearHoraSimulada } from "./presentacion";

type Props = {
  fila: FilaFlotaMantenimiento;
  alCerrar: () => void;
};


function horas(h: number): string {
  return `${h.toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} h`;
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-nota text-texto-suave">{etiqueta}</dt>
      <dd className="cifras font-semibold text-texto">{valor}</dd>
    </div>
  );
}

/** Ficha individual de una unidad (B-30): datos, preventivo, chequeo, acciones y últimos eventos. Sin montos. */
export function FichaUnidadFlota({ fila, alCerrar }: Props) {
  const eventos = useBurra((e) => e.eventos);
  const propios = useMemo(
    () => eventos.filter((ev) => ev.detalle.includes(`Unidad ${fila.numeroUnidad}`)).slice(0, 5),
    [eventos, fila.numeroUnidad],
  );

  const bloqueada = fila.ultimoChequeo === "BLOQUEADA";
  const enTaller = fila.estadoMostrado === "FUERA_DE_SERVICIO";

  const ejecutar = (res: { ok: boolean; mensaje?: string }, exito: string) => {
    if (res.ok) toast.success(exito);
    else toast.error(res.mensaje ?? "No se pudo completar la acción.");
  };

  return (
    <section
      aria-label={`Ficha de la Unidad ${fila.numeroUnidad}`}
      className="space-y-4 rounded-tarjeta border border-acento/30 bg-superficie p-5 shadow-1"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="titulo-seccion text-subtitulo text-acento">
            Ficha de la Unidad {fila.numeroUnidad}
          </h3>
          <p className="text-nota text-texto-suave">Datos de ejemplo (simulación)</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={alCerrar} aria-label="Cerrar ficha">
          <X aria-hidden />
        </Button>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
        <Dato etiqueta="Código" valor={`U-${fila.numeroUnidad}`} />
        <Dato etiqueta="Tipo" valor={fila.tipo === "MINIBUS" ? "Minibús" : "Bus"} />
        <Dato etiqueta="Capacidad" valor={`${fila.capacidad} asientos`} />
        <Dato etiqueta="Estado" valor={ETIQUETA_ESTADO_BUS[fila.estadoMostrado]} />
        <Dato etiqueta="Horómetro" valor={horas(fila.horometro)} />
        <Dato etiqueta="Último preventivo" valor={horas(fila.ultimoMantenimientoH)} />
        <Dato etiqueta="Próximo preventivo" valor={horas(fila.proximoMantenimientoH)} />
        <Dato etiqueta="Ruta habitual" valor={fila.nombreRuta} />
        <Dato etiqueta="Conductor" valor={fila.conductor} />
        <Dato
          etiqueta="Último chequeo"
          valor={
            fila.ultimoChequeo === "OK"
              ? "OK"
              : fila.ultimoChequeo === "BLOQUEADA"
                ? "Bloqueada por chequeo"
                : "Con observaciones"
          }
        />
        <Dato etiqueta="Consumo" valor={`${fila.consumoGalHora.toLocaleString("es-PE", { minimumFractionDigits: 1 })} gal/h`} />
      </dl>

      <div className="space-y-1.5">
        <p className="cifras text-nota text-texto-suave">
          Avance hacia el preventivo ({INTERVALO_MANTENIMIENTO_H} h): {fila.avancePreventivoPct} %
        </p>
        <Progress value={fila.avancePreventivoPct} aria-label={`Avance preventivo Unidad ${fila.numeroUnidad}`} />
      </div>

      <div className="flex flex-wrap gap-2">
        {bloqueada && (
          <Button
            type="button"
            size="sm"
            onClick={() =>
              ejecutar(acciones.levantarBloqueo(fila.busId), `Bloqueo de la Unidad ${fila.numeroUnidad} levantado`)
            }
          >
            Levantar bloqueo
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            ejecutar(
              acciones.cambiarEstadoTaller(fila.busId, !enTaller),
              enTaller
                ? `Unidad ${fila.numeroUnidad} habilitada`
                : `Unidad ${fila.numeroUnidad} enviada a taller`,
            )
          }
        >
          {enTaller ? "Habilitar unidad" : "Enviar a taller"}
        </Button>
      </div>

      <div className="space-y-2">
        <h4 className="text-cuerpo-sm font-semibold text-texto">Últimos eventos de la unidad</h4>
        {propios.length === 0 ? (
          <p className="text-nota text-texto-suave">Sin eventos registrados en esta sesión.</p>
        ) : (
          <ul className="space-y-1.5">
            {propios.map((ev, i) => (
              <li key={`${ev.hora}-${i}`} className="text-nota text-texto">
                <span className="cifras mr-2 text-texto-suave">{formatearHoraSimulada(ev.hora)}</span>
                {ev.detalle}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
