"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { acciones, selectores, useBurra } from "@/burra/aplicacion";
import { Button } from "@/compartido/ui/button";
import { Input } from "@/compartido/ui/input";
import { Label } from "@/compartido/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/compartido/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/compartido/ui/table";
import { formatearHoraSimulada } from "./presentacion";

function gal(n: number): string {
  return n.toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Combustible (B-32): consumo por unidad frente al promedio, alerta de desvío y cargas. Sin precios ni soles. */
export function PestanaCombustible() {
  const resumen = useBurra((e) => selectores.flotaMantenimiento(e));
  const cargas = useBurra((e) => selectores.cargasCombustible(e));
  const [busId, setBusId] = useState(resumen.filas[0]?.busId ?? "");
  const [galones, setGalones] = useState("");
  const [horometro, setHorometro] = useState("");
  const [estacion, setEstacion] = useState("");
  const [error, setError] = useState<string | null>(null);

  const datos = resumen.filas.map((f) => ({
    etiqueta: `U-${f.numeroUnidad}`,
    consumo: f.consumoGalHora,
    desviado: f.consumoDesviado,
  }));
  const desviadas = resumen.filas.filter((f) => f.consumoDesviado);
  const filaElegida = resumen.filas.find((f) => f.busId === busId);

  const enviar = (ev: FormEvent) => {
    ev.preventDefault();
    const res = acciones.registrarCargaCombustible({
      busId,
      galones: Number(galones.replace(",", ".")),
      horometro: Number(horometro.replace(",", ".")),
      estacion,
    });
    if (!res.ok) {
      setError(res.mensaje);
      return;
    }
    setError(null);
    setGalones("");
    setHorometro("");
    setEstacion("");
    toast.success(`Carga registrada en la Unidad ${res.carga.numeroUnidad} (simulación)`);
  };

  return (
    <div className="space-y-6">
      {desviadas.length > 0 && (
        <div
          role="alert"
          className="flex gap-3 rounded-tarjeta border border-ambar-borde bg-ambar-suave p-4 text-ambar-texto"
        >
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
          <div className="space-y-0.5">
            <p className="font-semibold">Consumo desviado del promedio</p>
            {desviadas.map((f) => (
              <p key={f.busId} className="cifras text-cuerpo-sm">
                Unidad {f.numeroUnidad}: {gal(f.consumoGalHora)} gal/h, +{f.desvioConsumoPct} % sobre el promedio de flota (
                {gal(resumen.promedioConsumoGalHora)} gal/h). Revisar inyectores, filtros o conducción.
              </p>
            ))}
          </div>
        </div>
      )}

      <section aria-labelledby="titulo-consumo" className="space-y-3">
        <div className="space-y-1">
          <h2 id="titulo-consumo" className="titulo-seccion text-subtitulo text-acento">
            Consumo por unidad (gal/h)
          </h2>
          <p className="cifras text-nota text-texto-suave">
            Datos de ejemplo · Línea punteada: promedio de flota {gal(resumen.promedioConsumoGalHora)} gal/h
          </p>
        </div>
        <div className="h-[300px] w-full min-w-0">
          <ResponsiveContainer width="100%" height={300} minWidth={1} initialDimension={{ width: 560, height: 300 }}>
            <BarChart data={datos} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="var(--linea)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="etiqueta" tick={{ fill: "var(--texto)", fontSize: 13 }} tickLine={false} />
              <YAxis tick={{ fill: "var(--texto-suave)", fontSize: 13 }} tickLine={false} axisLine={false} width={36} />
              <Tooltip
                isAnimationActive={false}
                cursor={{ fill: "var(--superficie-hundida)" }}
                formatter={(v) => [`${gal(typeof v === "number" ? v : 0)} gal/h`, "Consumo"]}
                contentStyle={{
                  backgroundColor: "var(--superficie)",
                  border: "1px solid var(--linea)",
                  borderRadius: "var(--radio-control)",
                  color: "var(--texto)",
                  fontSize: "14px",
                }}
              />
              <ReferenceLine
                y={resumen.promedioConsumoGalHora}
                stroke="var(--texto-suave)"
                strokeDasharray="6 4"
              />
              <Bar dataKey="consumo" name="Consumo" barSize={26} isAnimationActive={false} radius={[4, 4, 0, 0]}>
                {datos.map((d) => (
                  <Cell key={d.etiqueta} fill={d.desviado ? "var(--color-ambar-texto)" : "var(--acento)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <form
          onSubmit={enviar}
          aria-labelledby="titulo-registrar-carga"
          className="space-y-3 rounded-tarjeta border border-linea bg-superficie-hundida/40 p-4"
        >
          <h3 id="titulo-registrar-carga" className="text-cuerpo font-semibold text-texto">
            Registrar carga
          </h3>
          <div className="space-y-1.5">
            <Label htmlFor="carga-unidad">Unidad</Label>
            <Select value={busId} onValueChange={setBusId}>
              <SelectTrigger id="carga-unidad" className="w-full bg-superficie">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {resumen.filas.map((f) => (
                  <SelectItem key={f.busId} value={f.busId}>
                    Unidad {f.numeroUnidad}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="carga-galones">Galones</Label>
              <Input
                id="carga-galones"
                inputMode="decimal"
                value={galones}
                onChange={(e) => setGalones(e.target.value)}
                placeholder="p. ej. 30"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="carga-horometro">Horómetro (h)</Label>
              <Input
                id="carga-horometro"
                inputMode="decimal"
                value={horometro}
                onChange={(e) => setHorometro(e.target.value)}
                placeholder={filaElegida ? `≥ ${gal(filaElegida.horometro)}` : ""}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="carga-estacion">Estación o referencia</Label>
            <Input
              id="carga-estacion"
              value={estacion}
              onChange={(e) => setEstacion(e.target.value)}
              placeholder="p. ej. Grifo Av. Túpac Amaru"
            />
          </div>
          {error && (
            <p role="alert" className="text-nota font-semibold text-rojo-texto">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full">
            Registrar carga
          </Button>
          <p className="text-nota text-texto-suave">Solo galones y horómetro; sin precios (simulación).</p>
        </form>

        <section aria-labelledby="titulo-ultimas-cargas" className="min-w-0 space-y-2">
          <h3 id="titulo-ultimas-cargas" className="text-cuerpo font-semibold text-texto">
            Últimas cargas
          </h3>
          <Table aria-label="Últimas cargas de combustible">
            <TableHeader>
              <TableRow>
                <TableHead>Hora</TableHead>
                <TableHead>Unidad</TableHead>
                <TableHead className="text-right">Galones</TableHead>
                <TableHead className="text-right">Horómetro</TableHead>
                <TableHead>Estación</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cargas.slice(0, 10).map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="cifras">{formatearHoraSimulada(c.hora)}</TableCell>
                  <TableCell className="cifras font-semibold">Unidad {c.numeroUnidad}</TableCell>
                  <TableCell className="cifras text-right">{gal(c.galones)}</TableCell>
                  <TableCell className="cifras text-right">{gal(c.horometro)} h</TableCell>
                  <TableCell className="text-nota">{c.estacion}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </div>
  );
}
