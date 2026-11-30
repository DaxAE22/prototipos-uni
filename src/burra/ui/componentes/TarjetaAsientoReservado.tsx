"use client";

import { CalendarClock, CheckCircle2, ClockAlert, Ticket, X } from "lucide-react";
import { toast } from "sonner";
import {
  RUTAS,
  acciones,
  nombreParaderoDe,
  selectores,
  useBurra,
  type Ruta,
  type Sentido,
} from "@/burra/aplicacion";
import { ChipEstado } from "@/compartido/componentes/ChipEstado";
import { useAccionUnica } from "@/compartido/estado";
import { Button } from "@/compartido/ui/button";
import { ETIQUETA_SENTIDO, nombreRutaPorId } from "./presentacion";

type Props = {
  ruta: Ruta;
  paraderoId: string;
  sentido: Sentido;
  alAbrirHorarios: () => void;
};

/** Tarjeta de reserva de asiento en el inicio del estudiante (sin QR, lista de espera ni horario fijo). */
export function TarjetaAsientoReservado({
  ruta,
  paraderoId,
  sentido,
  alAbrirHorarios,
}: Props) {
  const reserva = useBurra((e) => selectores.asientoReservado(e));
  const salidas = useBurra((e) => selectores.salidasConCupo(e, ruta.id));

  const salidaSugerida =
    salidas.find((s) => s.sentido === sentido && s.disponibles > 0 && s.reservable) ??
    salidas.find((s) => s.disponibles > 0 && s.reservable) ??
    null;

  const { ejecutar: reservarRapido, ocupado: reservando } = useAccionUnica(() => {
    if (!salidaSugerida) return;
    const res = acciones.reservarAsiento(
      salidaSugerida.rutaId,
      salidaSugerida.sentido,
      salidaSugerida.hora,
      paraderoId,
    );
    if (!res.ok) {
      toast.error(res.mensaje, { id: "reserva-asiento" });
      return;
    }
    toast.success(`Asiento reservado · Salida ${res.reserva.hora}`, {
      id: "reserva-asiento",
      description: `Unidad ${res.reserva.numeroUnidad} · ${nombreRutaPorId(res.reserva.rutaId)} (simulación)`,
    });
  });

  const { ejecutar: cancelar, ocupado: cancelando } = useAccionUnica(() => {
    const res = acciones.cancelarAsiento();
    if (!res.ok) {
      toast.error(res.mensaje, { id: "reserva-asiento" });
      return;
    }
    toast("Asiento cancelado — cupo liberado (simulación)", {
      id: "reserva-asiento",
    });
  });

  const { ejecutar: simularNoPresentacion, ocupado: simulando } = useAccionUnica(
    () => {
      const res = acciones.simularNoPresentacionAsiento();
      if (!res.ok) {
        toast.error(res.mensaje, { id: "reserva-asiento" });
        return;
      }
      toast("Asiento liberado por no presentación (simulación)", {
        id: "reserva-asiento",
      });
    },
  );

  if (reserva && reserva.estado === "CONFIRMADA") {
    const rutaReserva = nombreRutaPorId(reserva.rutaId);
    // El paradero se busca en la ruta de la reserva, no en la que se mira en el mapa.
    const paraderoNombre = nombreParaderoDe(RUTAS, reserva.rutaId, reserva.paraderoId);

    return (
      <section
        aria-labelledby="titulo-asiento-reservado"
        className="space-y-3 rounded-tarjeta border border-acento-borde bg-superficie p-4 shadow-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="titulo-asiento-reservado"
            className="flex items-center gap-2 titulo-seccion text-cuerpo text-acento"
          >
            <CheckCircle2 aria-hidden className="size-4" strokeWidth={2} />
            Tu asiento reservado
          </h2>
          <ChipEstado tono="verde" texto="Confirmado (simulación)" />
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-control border border-linea bg-fondo p-3 text-nota">
          <div>
            <dt className="text-texto-suave">Salida</dt>
            <dd className="cifras font-semibold text-texto">
              {reserva.hora} · {ETIQUETA_SENTIDO[reserva.sentido]}
            </dd>
          </div>
          <div>
            <dt className="text-texto-suave">Unidad en mapa</dt>
            <dd className="cifras font-semibold text-texto">
              Unidad {reserva.numeroUnidad}
            </dd>
          </div>
          <div>
            <dt className="text-texto-suave">Ruta</dt>
            <dd className="font-semibold text-texto">{rutaReserva}</dd>
          </div>
          <div>
            <dt className="text-texto-suave">Paradero</dt>
            <dd className="font-semibold text-texto">{paraderoNombre}</dd>
          </div>
        </dl>

        <p className="text-nota text-texto-suave">
          Si no abordas a tiempo, el asiento se libera automáticamente para otro estudiante (simulación).
        </p>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={cancelando}
            onClick={() => cancelar()}
          >
            <X aria-hidden className="size-4" strokeWidth={1.75} />
            Cancelar asiento
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={simulando}
            onClick={() => simularNoPresentacion()}
          >
            <ClockAlert aria-hidden className="size-4" strokeWidth={1.75} />
            Simular no presentación
          </Button>
        </div>
      </section>
    );
  }

  if (reserva && reserva.estado === "LIBERADA_NO_PRESENTACION") {
    return (
      <section
        aria-labelledby="titulo-asiento-liberado"
        className="space-y-2.5 rounded-tarjeta border border-ambar-borde bg-superficie p-4 shadow-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="titulo-asiento-liberado"
            className="titulo-seccion text-cuerpo text-texto"
          >
            Asiento liberado
          </h2>
          <ChipEstado tono="ambar" texto="No presentación (simulación)" />
        </div>
        <p className="text-nota text-texto-suave">
          Tu asiento de las {reserva.hora} ({nombreRutaPorId(reserva.rutaId)}) fue liberado al no registrarse abordaje (simulación).
        </p>
        <div className="flex flex-wrap gap-2">
          {salidaSugerida && (
            <Button
              type="button"
              size="sm"
              disabled={reservando}
              onClick={() => reservarRapido()}
            >
              <Ticket aria-hidden className="size-4" strokeWidth={1.75} />
              Reservar {salidaSugerida.hora}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={alAbrirHorarios}
          >
            <CalendarClock aria-hidden className="size-4" strokeWidth={1.75} />
            Ver salidas
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="titulo-reserva-asiento"
      className="space-y-2.5 rounded-tarjeta border border-linea bg-superficie p-4 shadow-1"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2
            id="titulo-reserva-asiento"
            className="titulo-seccion text-cuerpo text-acento"
          >
            Reserva de asiento
          </h2>
          <p className="cifras text-nota text-texto-suave">
            {salidaSugerida
              ? `Próxima salida ${salidaSugerida.hora} · ${salidaSugerida.disponibles} de ${salidaSugerida.capacidad} libres (simulación)`
              : "Elige una salida disponible en Horarios (simulación)"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {salidaSugerida && (
          <Button
            type="button"
            size="sm"
            disabled={reservando}
            onClick={() => reservarRapido()}
          >
            <Ticket aria-hidden className="size-4" strokeWidth={1.75} />
            Reservar asiento ({salidaSugerida.hora})
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={alAbrirHorarios}
        >
          <CalendarClock aria-hidden className="size-4" strokeWidth={1.75} />
          Elegir salida
        </Button>
      </div>
    </section>
  );
}
