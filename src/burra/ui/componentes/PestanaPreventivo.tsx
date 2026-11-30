"use client";

import { toast } from "sonner";
import {
  INTERVALO_MANTENIMIENTO_H,
  acciones,
  selectores,
  useBurra,
  type EstadoMantenimiento,
} from "@/burra/aplicacion";
import { ChipEstado, type TonoEstado } from "@/compartido/componentes/ChipEstado";
import { Button } from "@/compartido/ui/button";
import { Progress } from "@/compartido/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/compartido/ui/table";

const ETIQUETA: Record<EstadoMantenimiento, string> = {
  AL_DIA: "Al día",
  VENCE_PRONTO: "Vence pronto",
  VENCIDO: "Vencido",
};

const TONO: Record<EstadoMantenimiento, TonoEstado> = {
  AL_DIA: "verde",
  VENCE_PRONTO: "ambar",
  VENCIDO: "rojo",
};

function horas(h: number): string {
  return `${h.toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} h`;
}

/** Mantenimiento preventivo por horómetro (B-31): ordenado por urgencia, barra de avance y registro. */
export function PestanaPreventivo() {
  const filas = useBurra((e) => selectores.flotaPreventivoOrdenada(e));

  const registrar = (busId: string, numero: string) => {
    const res = acciones.registrarPreventivo(busId);
    if (res.ok) toast.success(`Preventivo registrado en la Unidad ${numero} (simulación)`);
    else toast.error(res.mensaje);
  };

  return (
    <section aria-labelledby="titulo-preventivo" className="space-y-4">
      <div className="space-y-1">
        <h2 id="titulo-preventivo" className="titulo-seccion text-subtitulo text-acento">
          Preventivo por horómetro
        </h2>
        <p className="text-nota text-texto-suave">
          Datos de ejemplo · Cada {INTERVALO_MANTENIMIENTO_H} h de uso · Ordenado por urgencia (menos horas restantes primero).
        </p>
      </div>
      <Table aria-label="Preventivo por horómetro">
        <TableHeader>
          <TableRow>
            <TableHead>Unidad</TableHead>
            <TableHead className="text-right">Último preventivo</TableHead>
            <TableHead className="text-right">Horómetro</TableHead>
            <TableHead className="min-w-40">Avance hacia {INTERVALO_MANTENIMIENTO_H} h</TableHead>
            <TableHead className="text-right">Horas restantes</TableHead>
            <TableHead>Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filas.map((f) => (
            <TableRow key={f.busId} data-bus={f.busId}>
              <TableCell>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="cifras font-semibold text-texto">Unidad {f.numeroUnidad}</span>
                  <ChipEstado tono={TONO[f.estadoMantenimiento]} texto={ETIQUETA[f.estadoMantenimiento]} />
                </div>
              </TableCell>
              <TableCell className="cifras text-right">{horas(f.ultimoMantenimientoH)}</TableCell>
              <TableCell className="cifras text-right font-semibold">{horas(f.horometro)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Progress
                    value={f.avancePreventivoPct}
                    aria-label={`Avance preventivo Unidad ${f.numeroUnidad}`}
                    className="h-2.5"
                  />
                  <span className="cifras w-11 shrink-0 text-right text-nota text-texto-suave">
                    {f.avancePreventivoPct} %
                  </span>
                </div>
              </TableCell>
              <TableCell className="cifras text-right">
                {f.horasParaMantenimiento <= 0
                  ? `Excedido ${horas(Math.abs(f.horasParaMantenimiento))}`
                  : horas(f.horasParaMantenimiento)}
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  size="sm"
                  variant={f.estadoMantenimiento === "AL_DIA" ? "outline" : "default"}
                  aria-label={`Registrar preventivo Unidad ${f.numeroUnidad}`}
                  onClick={() => registrar(f.busId, f.numeroUnidad)}
                >
                  Registrar preventivo
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
