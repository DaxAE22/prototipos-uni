"use client";

import { CheckCircle2, Clock, MapPin, Star, Ticket } from "lucide-react";
import { toast } from "sonner";
import {
  acciones,
  selectores,
  useBurra,
  type Ruta,
  type Sentido,
} from "@/burra/aplicacion";
import { Badge } from "@/compartido/ui/badge";
import { Button } from "@/compartido/ui/button";
import { cn } from "@/compartido/utilidades/cn";
import { ETIQUETA_SENTIDO } from "./presentacion";

type Props = {
  ruta: Ruta;
  paraderoSeleccionadoId: string;
  favoritoId: string | null;
  sentido: Sentido;
  alElegirParadero: (paraderoId: string) => void;
  alReservarAsiento?: () => void;
};

/**
 * Pestaña Horarios: varias salidas por sentido (hacia la UNI por la mañana y retorno
 * desde la Puerta 5 UNI) con cupos simulados y reserva de asiento, más paraderos en orden.
 */
export function PestanaHorarios({
  ruta,
  paraderoSeleccionadoId,
  favoritoId,
  sentido,
  alElegirParadero,
  alReservarAsiento,
}: Props) {
  const salidasCupo = useBurra((e) => selectores.salidasConCupo(e, ruta.id));
  const primero = ruta.paraderos[0]?.nombre ?? "el primer paradero";
  const ultimo = ruta.paraderos[ruta.paraderos.length - 1]?.nombre ?? "la UNI";
  const confirmadas = new Set(ruta.horarios.confirmadas ?? []);
  const bloques: { sentido: Sentido; origen: string; horas: string[] }[] = [
    { sentido: "HACIA_UNI", origen: primero, horas: ruta.horarios.manana },
    { sentido: "RETORNO", origen: ultimo, horas: ruta.horarios.noche },
  ];
  // El sentido del estudiante va primero.
  if (sentido === "RETORNO") bloques.reverse();

  const alReservar = (sentidoSalida: Sentido, hora: string) => {
    const res = acciones.reservarAsiento(
      ruta.id,
      sentidoSalida,
      hora,
      paraderoSeleccionadoId,
    );
    if (!res.ok) {
      toast.error(res.mensaje, { id: "reserva-asiento" });
      return;
    }
    toast.success(`Asiento reservado · Salida ${hora}`, {
      id: "reserva-asiento",
      description: `Unidad ${res.reserva.numeroUnidad} · ${ruta.nombre} (simulación)`,
    });
    alReservarAsiento?.();
  };

  return (
    <div className="space-y-4">
      <section className="space-y-3 rounded-tarjeta border border-linea bg-superficie p-5 shadow-1">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-3 shrink-0 rounded-full"
            style={{ backgroundColor: ruta.color }}
          />
          <h2 className="font-display text-subtitulo font-bold text-texto">
            {ruta.nombre}
          </h2>
        </div>

        <div
          role="note"
          className="rounded-control border border-dashed border-linea-fuerte bg-hundida px-3 py-2 text-nota font-semibold text-texto-suave"
        >
          Horarios referenciales, por validar con Transporte · Cupos de asiento (simulación)
        </div>

        {bloques.map((bloque) => (
          <div
            key={bloque.sentido}
            className="space-y-2 pt-1"
            data-horarios-sentido={bloque.sentido}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <h3 className="flex items-center gap-2 text-cuerpo-sm font-semibold text-texto">
                <Clock aria-hidden className="size-4 text-acento" strokeWidth={1.75} />
                {ETIQUETA_SENTIDO[bloque.sentido]}
                {bloque.sentido === sentido && (
                  <span className="text-nota font-normal text-texto-suave">(tu sentido)</span>
                )}
              </h3>
              <p className="text-nota text-texto-suave">
                Salidas desde {bloque.origen}
                {bloque.sentido === "RETORNO" ? " · desde 1 h antes" : ""}
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {bloque.horas.map((hora) => {
                const confirmada = confirmadas.has(hora) && bloque.sentido === "HACIA_UNI";
                const cupo = salidasCupo.find(
                  (s) => s.sentido === bloque.sentido && s.hora === hora,
                );
                const reservado = cupo?.reservadoPorMi ?? false;
                const sinCupo = (cupo?.disponibles ?? 1) === 0;
                const fueraDeVentana = !reservado && cupo !== undefined && !cupo.reservable;
                return (
                  <li
                    key={hora}
                    className={cn(
                      "flex flex-col justify-between gap-2 rounded-control border p-2.5",
                      reservado
                        ? "border-acento bg-acento-suave/50"
                        : "border-linea bg-fondo",
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="cifras font-display text-subtitulo font-semibold leading-none text-texto">
                        {hora}
                      </span>
                      <span className="text-nota leading-none text-texto-suave">
                        {confirmada ? "Confirmada" : "Referencial"}
                      </span>
                    </div>
                    {cupo && (
                      <p className="cifras text-nota text-texto-suave">
                        {cupo.disponibles} de {cupo.capacidad} libres
                      </p>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant={reservado ? "secondary" : "outline"}
                      disabled={reservado || sinCupo || fueraDeVentana}
                      onClick={() => alReservar(bloque.sentido, hora)}
                      className="w-full"
                    >
                      {reservado ? (
                        <>
                          <CheckCircle2 aria-hidden className="size-3.5" strokeWidth={2} />
                          Reservado
                        </>
                      ) : sinCupo ? (
                        "Sin cupo"
                      ) : fueraDeVentana ? (
                        bloque.sentido === "RETORNO" ? "Desde 1 h antes" : "Ya salió"
                      ) : (
                        <>
                          <Ticket aria-hidden className="size-3.5" strokeWidth={1.75} />
                          Reservar
                        </>
                      )}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-3 rounded-tarjeta border border-linea bg-superficie p-5 shadow-1">
        <div className="space-y-1">
          <h3 className="titulo-seccion text-cuerpo text-acento">
            Paraderos en orden
          </h3>
          {!ruta.recorridoConfirmado && (
            <p className="text-nota text-texto-suave">
              Recorrido referencial, por validar con Transporte
            </p>
          )}
        </div>

        <ol className="divide-y divide-linea rounded-control border border-linea bg-fondo">
          {ruta.paraderos.map((paradero, indice) => {
            const seleccionado = paradero.id === paraderoSeleccionadoId;
            const esFavorito = paradero.id === favoritoId;
            return (
              <li key={paradero.id}>
                <button
                  type="button"
                  onClick={() => alElegirParadero(paradero.id)}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-cuerpo-sm transition-colors duration-150",
                    seleccionado
                      ? "bg-acento-suave font-semibold text-acento-fuerte"
                      : "text-texto hover:bg-hundida",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="cifras grid size-6 shrink-0 place-items-center rounded-sm bg-superficie text-nota font-semibold text-texto-suave border border-linea">
                      {indice + 1}
                    </span>
                    <MapPin
                      aria-hidden
                      className="size-4 shrink-0 text-texto-suave"
                      strokeWidth={1.75}
                    />
                    <span className="truncate">{paradero.nombre}</span>
                  </span>

                  <span className="flex shrink-0 items-center gap-1.5">
                    {esFavorito && (
                      <Badge variant="secondary" className="gap-1">
                        <Star
                          aria-hidden
                          className="size-3 fill-acento text-acento"
                        />
                        Favorito
                      </Badge>
                    )}
                    {seleccionado && !esFavorito && (
                      <Badge variant="outline">Elegido</Badge>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
