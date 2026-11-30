"use client";

import { Fragment, useState } from "react";
import {
  ITEMS_CHEQUEO_BASE,
  RUTAS,
  almacen,
  selectores,
  useBurra,
  type EstadoRegistroTurno,
  type RegistroTurno,
} from "@/burra/aplicacion";
import { CargandoDemo } from "@/compartido/componentes/CargandoDemo";
import { ChipEstado, type TonoEstado } from "@/compartido/componentes/ChipEstado";
import { Indicador } from "@/compartido/componentes/Indicador";
import { useAlmacenSincronizado } from "@/compartido/estado";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/compartido/ui/table";
import { cn } from "@/compartido/utilidades/cn";
import { ControlesSimulacion } from "../componentes/ControlesSimulacion";
import { ETIQUETA_SENTIDO, formatearHoraSimulada } from "../componentes/presentacion";

const ETIQUETA_ESTADO: Record<EstadoRegistroTurno, string> = {
  EN_CURSO: "En curso",
  NO_INICIO: "No inició",
  CERRADO: "Cerrado",
};

const TONO_ESTADO: Record<EstadoRegistroTurno, TonoEstado> = {
  EN_CURSO: "verde",
  NO_INICIO: "rojo",
  CERRADO: "gris",
};

const CHEQUEO: Record<RegistroTurno["resultadoChequeo"], { texto: string; tono: TonoEstado }> = {
  OK: { texto: "Completo", tono: "verde" },
  CON_OBSERVACIONES: { texto: "Con observaciones", tono: "ambar" },
  BLOQUEADA: { texto: "Bloqueó la unidad", tono: "rojo" },
};

function horas(h: number): string {
  return h.toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function nombreRuta(rutaId: string): string {
  return RUTAS.find((r) => r.id === rutaId)?.nombre ?? rutaId;
}

/** Registro de turnos de conductores en Transporte (B-33): unidad, ruta, chequeo y horario de cada turno. */
export function PantallaAdminTurnos() {
  const listo = useAlmacenSincronizado(almacen, { sincronizarVentanas: false });
  const turnos = useBurra((e) => selectores.turnos(e));
  const resumen = useBurra((e) => selectores.resumenTurnos(e));
  const horaReloj = useBurra((e) => selectores.horaReloj(e));
  const [abiertoId, setAbiertoId] = useState<string | null>(null);

  if (!listo) return <CargandoDemo />;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="titulo-seccion text-titulo text-acento">Conductores y turnos</h1>
            <span className="rounded-sm border border-ambar-borde bg-ambar-suave px-2 py-0.5 text-nota font-semibold text-ambar-texto">
              Datos de ejemplo
            </span>
          </div>
          <p className="cifras text-cuerpo-sm text-texto-suave">
            Cada inicio de turno, bloqueo por chequeo y cierre del conductor queda registrado · Reloj simulado {horaReloj}
          </p>
        </div>
        <ControlesSimulacion />
      </header>

      <section aria-label="Resumen de turnos" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador
          etiqueta="Turnos de hoy"
          valor={resumen.total}
          detalle={`${resumen.enCurso} en curso`}
          tono="acento"
          textoSello="Datos de ejemplo"
        />
        <Indicador
          etiqueta="Chequeos completos"
          valor={resumen.chequeoCompleto}
          detalle={`Lista de ${ITEMS_CHEQUEO_BASE.length} puntos sin observaciones`}
          tono="verde"
          textoSello="Datos de ejemplo"
        />
        <Indicador
          etiqueta="Con observaciones"
          valor={resumen.conObservaciones}
          detalle="Ítems no críticos observados"
          tono={resumen.conObservaciones > 0 ? "ambar" : "verde"}
          textoSello="Datos de ejemplo"
        />
        <Indicador
          etiqueta="Unidades bloqueadas"
          valor={resumen.unidadesBloqueadas}
          detalle="Ítem crítico observado (frenos o luces)"
          tono={resumen.unidadesBloqueadas > 0 ? "rojo" : "verde"}
          textoSello="Datos de ejemplo"
        />
      </section>

      <section
        aria-labelledby="titulo-registro-turnos"
        className="space-y-4 rounded-tarjeta border border-linea bg-superficie p-5 shadow-1"
      >
        <div className="space-y-1">
          <h2 id="titulo-registro-turnos" className="titulo-seccion text-subtitulo text-acento">
            Registro de turnos
          </h2>
          <p className="text-nota text-texto-suave">
            Datos de ejemplo · Lo más reciente arriba. Toca una fila para ver el detalle del chequeo.
          </p>
        </div>
        <Table aria-label="Registro de turnos">
          <TableHeader>
            <TableRow>
              <TableHead>Conductor</TableHead>
              <TableHead>Unidad</TableHead>
              <TableHead>Ruta</TableHead>
              <TableHead>Inicio</TableHead>
              <TableHead className="text-right">Horómetro (h)</TableHead>
              <TableHead className="text-right">Combustible</TableHead>
              <TableHead>Chequeo</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {turnos.map((t) => {
              const abierto = abiertoId === t.id;
              return (
                <Fragment key={t.id}>
                  <TableRow
                    data-turno={t.id}
                    data-bus={t.busId}
                    className={cn("cursor-pointer", t.estado === "NO_INICIO" && "bg-rojo-suave/40")}
                    onClick={() => setAbiertoId(abierto ? null : t.id)}
                  >
                    <TableCell>
                      <button
                        type="button"
                        aria-expanded={abierto}
                        aria-label={`Detalle del turno de ${t.conductor}, Unidad ${t.numeroUnidad}`}
                        className="text-left font-semibold text-texto"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setAbiertoId(abierto ? null : t.id);
                        }}
                      >
                        {t.conductor}
                      </button>
                    </TableCell>
                    <TableCell className="cifras font-semibold">U-{t.numeroUnidad}</TableCell>
                    <TableCell>
                      <span className="block">{nombreRuta(t.rutaId)}</span>
                      <span className="text-nota text-texto-suave">{ETIQUETA_SENTIDO[t.sentido]}</span>
                    </TableCell>
                    <TableCell className="cifras">{formatearHoraSimulada(t.horaInicio)}</TableCell>
                    <TableCell className="cifras text-right">
                      {horas(t.horometroInicial)}
                      {t.horometroFinal !== null && ` → ${horas(t.horometroFinal)}`}
                    </TableCell>
                    <TableCell className="cifras text-right">
                      {t.combustibleInicial} %{t.combustibleFinal !== null && ` → ${t.combustibleFinal} %`}
                    </TableCell>
                    <TableCell>
                      <ChipEstado tono={CHEQUEO[t.resultadoChequeo].tono} texto={CHEQUEO[t.resultadoChequeo].texto} />
                    </TableCell>
                    <TableCell>
                      <ChipEstado tono={TONO_ESTADO[t.estado]} texto={ETIQUETA_ESTADO[t.estado]} />
                    </TableCell>
                  </TableRow>
                  {abierto && (
                    <TableRow>
                      <TableCell colSpan={8} className="bg-superficie-hundida/40">
                        <div className="space-y-1 text-cuerpo-sm text-texto">
                          <p className="cifras">
                            Chequeo: {t.itemsRevisados} de {ITEMS_CHEQUEO_BASE.length} puntos revisados ·{" "}
                            {t.itemsObservados} observado{t.itemsObservados === 1 ? "" : "s"}
                            {t.horaCierre !== null && ` · Cierre ${formatearHoraSimulada(t.horaCierre)}`}
                          </p>
                          <p className="text-texto-suave">
                            {t.observaciones || "Sin observaciones."}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
