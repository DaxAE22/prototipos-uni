"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCheck,
  CheckCircle2,
  Play,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  OPCIONES_COMBUSTIBLE,
  RUTAS,
  acciones,
  crearChequeoInicial,
  evaluarChequeo,
  selectores,
  useBurra,
  type ItemChequeo,
  type Sentido,
} from "@/burra/aplicacion";
import { ChipEstado } from "@/compartido/componentes/ChipEstado";
import { useAccionUnica } from "@/compartido/estado";
import { Alert, AlertDescription, AlertTitle } from "@/compartido/ui/alert";
import { Button } from "@/compartido/ui/button";
import { Input } from "@/compartido/ui/input";
import { Label } from "@/compartido/ui/label";
import { cn } from "@/compartido/utilidades/cn";
import {
  PantallaUnidadBloqueada,
  ResumenInicioTurno,
} from "./PasosCierreInicioTurno";
import { ETIQUETA_SENTIDO } from "./presentacion";

type Props = {
  busInicialId: string;
  alCancelar: () => void;
  alFinalizar: () => void;
};

type PasoInicio = 1 | 2 | 3 | 4 | 5 | 6;

/** Flujo en 6 pasos para iniciar turno: unidad, ruta, horómetro, combustible, chequeo (11 pts) y resumen. */
export function FlujoIniciarTurno({
  busInicialId,
  alCancelar,
  alFinalizar,
}: Props) {
  const flota = useBurra((e) => selectores.flota(e));
  const resumenFlota = useBurra((e) => selectores.flotaMantenimiento(e));

  const esNoDisponible = (idBus: string) => {
    const b = flota.find((x) => x.id === idBus);
    const fila = resumenFlota.filas.find((f) => f.busId === idBus);
    return (
      !b ||
      b.estado === "AVERIADO" ||
      b.estado === "FUERA_DE_SERVICIO" ||
      fila?.ultimoChequeo === "BLOQUEADA"
    );
  };

  const horometroDe = (idBus: string) =>
    resumenFlota.filas.find((f) => f.busId === idBus)?.horometro ?? 1000;

  const busDisponibleInicial =
    flota.find((b) => b.id === busInicialId && !esNoDisponible(b.id)) ??
    flota.find((b) => !esNoDisponible(b.id)) ??
    flota[0];

  const [paso, setPaso] = useState<PasoInicio>(1);
  const [busId, setBusId] = useState<string>(busDisponibleInicial?.id ?? "u03");
  const [rutaId, setRutaId] = useState<string>(
    busDisponibleInicial?.rutaId ?? RUTAS[0].id,
  );
  const [sentido, setSentido] = useState<Sentido>(
    busDisponibleInicial?.sentido ?? "HACIA_UNI",
  );
  const [horometroTexto, setHorometroTexto] = useState<string>(
    String(horometroDe(busDisponibleInicial?.id ?? "u03")),
  );
  const [combustible, setCombustible] = useState<number>(75);
  const [chequeo, setChequeo] = useState<ItemChequeo[]>(() =>
    crearChequeoInicial("PENDIENTE"),
  );
  const [errorPaso, setErrorPaso] = useState<string | null>(null);
  const [bloqueoRegistrado, setBloqueoRegistrado] = useState<{
    busId: string;
    numeroUnidad: string;
    motivos: string[];
  } | null>(null);

  const busElegido = flota.find((b) => b.id === busId);
  const horometroMinimo = horometroDe(busId);
  const evalChequeo = evaluarChequeo(chequeo);
  const revisados = chequeo.filter((i) => i.estado !== "PENDIENTE").length;

  const alElegirBus = (id: string) => {
    const elegido = flota.find((b) => b.id === id);
    if (!elegido || esNoDisponible(id)) return;
    setBusId(id);
    setRutaId(elegido.rutaId);
    setSentido(elegido.sentido);
    setHorometroTexto(String(horometroDe(id)));
    setErrorPaso(null);
  };

  const alMarcarItem = (id: string, estado: "OK" | "OBSERVADO") => {
    setChequeo((prev) =>
      prev.map((item) => (item.id === id ? { ...item, estado } : item)),
    );
    setErrorPaso(null);
  };

  const alCambiarNota = (id: string, nota: string) => {
    setChequeo((prev) =>
      prev.map((item) => (item.id === id ? { ...item, nota } : item)),
    );
  };

  const marcarTodoOk = () => {
    setChequeo((prev) => prev.map((item) => ({ ...item, estado: "OK", nota: "" })));
    setErrorPaso(null);
  };

  const avanzarPaso = () => {
    if (paso === 1) {
      if (!busElegido || esNoDisponible(busElegido.id)) {
        setErrorPaso("Elige una unidad disponible para continuar.");
        return;
      }
      setErrorPaso(null);
      setPaso(2);
      return;
    }
    if (paso === 2) {
      setErrorPaso(null);
      setPaso(3);
      return;
    }
    if (paso === 3) {
      const valor = Number.parseFloat(horometroTexto.replace(",", "."));
      if (!Number.isFinite(valor) || valor < horometroMinimo) {
        setErrorPaso(
          `El horómetro inicial no puede ser menor al último registrado (${horometroMinimo} h).`,
        );
        return;
      }
      setErrorPaso(null);
      setPaso(4);
      return;
    }
    if (paso === 4) {
      setErrorPaso(null);
      setPaso(5);
      return;
    }
    if (paso === 5) {
      if (!evalChequeo.completo) {
        setErrorPaso("Marca los 11 puntos de la lista de chequeo antes de continuar.");
        return;
      }
      if (evalChequeo.bloqueada) {
        setErrorPaso("Unidad bloqueada: registra el bloqueo y elige otra unidad.");
        return;
      }
      setErrorPaso(null);
      setPaso(6);
    }
  };

  const { ejecutar: confirmarInicio, ocupado: iniciando } = useAccionUnica(() => {
    const valor = Number.parseFloat(horometroTexto.replace(",", "."));
    const res = acciones.iniciarTurno({
      busId,
      rutaId,
      sentido,
      horometroInicial: valor,
      combustibleInicial: combustible,
      chequeo,
    });
    if (!res.ok) {
      setErrorPaso(res.mensaje);
      return;
    }
    toast.success(`Viaje iniciado · Unidad ${busElegido?.numeroUnidad ?? ""}`, {
      id: "iniciar-turno",
    });
    alFinalizar();
  });

  const { ejecutar: avisarBloqueo, ocupado: avisando } = useAccionUnica(() => {
    const horometroIntento = Number.parseFloat(horometroTexto.replace(",", "."));
    const res = acciones.bloquearUnidadPorChequeo(busId, chequeo, {
      rutaId,
      sentido,
      horometroInicial: Number.isFinite(horometroIntento) ? horometroIntento : undefined,
      combustibleInicial: combustible,
    });
    if (!res.ok) {
      setErrorPaso(res.mensaje);
      return;
    }
    const motivos = evalChequeo.criticosObservados.map((i) =>
      i.nota.trim() ? `${i.etiqueta}: ${i.nota.trim()}` : i.etiqueta,
    );
    toast.error("Unidad bloqueada — Transporte recibió la alerta", {
      id: "bloqueo-chequeo",
      description: `Unidad ${busElegido?.numeroUnidad ?? ""} bloqueada (simulación).`,
    });
    setErrorPaso(null);
    setBloqueoRegistrado({
      busId,
      numeroUnidad: busElegido?.numeroUnidad ?? busId,
      motivos,
    });
  });

  const alElegirOtraUnidad = () => {
    const bloqueadaId = bloqueoRegistrado?.busId;
    const alternativa =
      flota.find((b) => b.id !== bloqueadaId && b.estado === "DETENIDO" && !esNoDisponible(b.id)) ??
      flota.find((b) => b.id !== bloqueadaId && !esNoDisponible(b.id));
    if (alternativa) {
      setBusId(alternativa.id);
      setRutaId(alternativa.rutaId);
      setSentido(alternativa.sentido);
      setHorometroTexto(String(horometroDe(alternativa.id)));
    }
    setChequeo(crearChequeoInicial("PENDIENTE"));
    setBloqueoRegistrado(null);
    setErrorPaso(null);
    setPaso(1);
  };

  if (bloqueoRegistrado) {
    return (
      <PantallaUnidadBloqueada
        numeroUnidad={bloqueoRegistrado.numeroUnidad}
        motivos={bloqueoRegistrado.motivos}
        alElegirOtraUnidad={alElegirOtraUnidad}
        alCancelar={alCancelar}
      />
    );
  }

  return (
    <section
      aria-label="Iniciar turno del conductor"
      className="space-y-4 rounded-tarjeta border border-linea bg-superficie p-5 shadow-1"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="titulo-seccion text-subtitulo text-acento">
            Iniciar turno
          </h2>
          <span className="cifras text-nota font-semibold text-texto-suave">
            Paso {paso} de 6
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-hundida">
          <div
            className="h-full bg-acento transition-[width] duration-200"
            style={{ width: `${(paso / 6) * 100}%` }}
          />
        </div>
      </div>

      {/* Paso 1: Elegir unidad */}
      {paso === 1 && (
        <div className="space-y-2.5">
          <p className="text-cuerpo-sm font-semibold text-texto">
            1. Elige la unidad
          </p>
          <div className="space-y-2">
            {flota.map((b) => {
              const fila = resumenFlota.filas.find((f) => f.busId === b.id);
              const bloqueada = fila?.ultimoChequeo === "BLOQUEADA";
              const averiada = b.estado === "AVERIADO";
              const enTaller = b.estado === "FUERA_DE_SERVICIO";
              const deshabilitada = bloqueada || averiada || enTaller;
              const activa = b.id === busId && !deshabilitada;
              const enRuta =
                !deshabilitada &&
                (b.estadoMostrado === "EN_RUTA" || b.estadoMostrado === "RETRASADO");
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={deshabilitada}
                  aria-pressed={activa}
                  onClick={() => alElegirBus(b.id)}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-2 rounded-control border px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-acento",
                    deshabilitada
                      ? "cursor-not-allowed border-linea bg-hundida text-texto-suave opacity-70"
                      : activa
                        ? "border-acento bg-acento-suave text-acento-fuerte"
                        : "border-linea bg-superficie text-texto hover:bg-hundida",
                  )}
                >
                  <span className="min-w-0">
                    <span className="cifras block text-cuerpo-sm font-semibold">
                      Unidad {b.numeroUnidad}
                      {b.tipo === "MINIBUS" ? " (Minibús)" : ""}
                    </span>
                    <span className="cifras block text-nota text-texto-suave">
                      {b.nombreRuta} · {b.capacidad} asientos · {horometroDe(b.id)} h
                      {enRuta ? ` · En ruta (${b.conductor})` : ""}
                    </span>
                  </span>
                  {bloqueada ? (
                    <ChipEstado tono="rojo" texto="Bloqueada" />
                  ) : averiada ? (
                    <ChipEstado tono="rojo" texto="Averiada" />
                  ) : enTaller ? (
                    <ChipEstado tono="gris" texto="En taller" />
                  ) : enRuta ? (
                    <ChipEstado tono="ambar" texto="En ruta" />
                  ) : (
                    <ChipEstado tono="verde" texto="Disponible" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Paso 2: Ruta y sentido */}
      {paso === 2 && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-cuerpo-sm font-semibold text-texto">
              2. Elige ruta y sentido
            </p>
            <div className="grid grid-cols-2 gap-2">
              {RUTAS.map((r) => {
                const activa = r.id === rutaId;
                return (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={activa}
                    onClick={() => setRutaId(r.id)}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-control border px-3 py-2 text-left text-nota font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-acento",
                      activa
                        ? "border-acento bg-acento-suave text-acento-fuerte"
                        : "border-linea bg-superficie text-texto hover:bg-hundida",
                    )}
                  >
                    <span
                      aria-hidden
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: r.color }}
                    />
                    <span>{r.nombre}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-nota font-semibold text-texto-suave">Sentido</p>
            <div className="grid grid-cols-2 gap-2">
              {(["HACIA_UNI", "RETORNO"] as const).map((s) => {
                const activo = sentido === s;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={activo}
                    onClick={() => setSentido(s)}
                    className={cn(
                      "min-h-11 rounded-control border px-3 py-2 text-cuerpo-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-acento",
                      activo
                        ? "border-acento bg-acento-suave text-acento-fuerte"
                        : "border-linea bg-superficie text-texto hover:bg-hundida",
                    )}
                  >
                    {ETIQUETA_SENTIDO[s]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Paso 3: Horómetro inicial */}
      {paso === 3 && (
        <div className="space-y-3">
          <p className="text-cuerpo-sm font-semibold text-texto">
            3. Registra el horómetro inicial
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="horometro-inicial">Horómetro inicial (h)</Label>
            <Input
              id="horometro-inicial"
              type="number"
              step="0.1"
              min={horometroMinimo}
              value={horometroTexto}
              onChange={(e) => setHorometroTexto(e.target.value)}
              className="cifras"
            />
            <p className="cifras text-nota text-texto-suave">
              Último horómetro registrado para Unidad{" "}
              {busElegido?.numeroUnidad ?? ""}: {horometroMinimo} h (simulación)
            </p>
          </div>
        </div>
      )}

      {/* Paso 4: Combustible */}
      {paso === 4 && (
        <div className="space-y-3">
          <p className="text-cuerpo-sm font-semibold text-texto">
            4. Nivel de combustible inicial
          </p>
          <div className="grid grid-cols-2 gap-2">
            {OPCIONES_COMBUSTIBLE.map((op) => {
              const activo = combustible === op.valor;
              return (
                <button
                  key={op.valor}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setCombustible(op.valor)}
                  className={cn(
                    "min-h-11 rounded-control border px-3 py-2 text-nota font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-acento",
                    activo
                      ? "border-acento bg-acento-suave text-acento-fuerte"
                      : "border-linea-fuerte bg-superficie text-texto hover:bg-hundida",
                  )}
                >
                  {op.etiqueta}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Paso 5: Lista de chequeo de 11 puntos */}
      {paso === 5 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-cuerpo-sm font-semibold text-texto">
                5. Lista de chequeo previa al viaje
              </p>
              <p className="cifras text-nota text-texto-suave">
                {revisados} de {chequeo.length} revisados
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={marcarTodoOk}
            >
              <CheckCheck aria-hidden className="size-4" strokeWidth={1.75} />
              Todo OK
            </Button>
          </div>

          <ul className="space-y-2.5">
            {chequeo.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "space-y-2 rounded-control border p-3",
                  item.estado === "OBSERVADO" && item.critico
                    ? "border-rojo-borde bg-rojo-suave/40"
                    : item.estado === "OBSERVADO"
                      ? "border-ambar-borde bg-ambar-suave/30"
                      : "border-linea bg-fondo",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-cuerpo-sm font-semibold text-texto">
                    {item.etiqueta}
                  </span>
                  {item.critico && (
                    <span className="rounded-sm border border-rojo-borde bg-rojo-suave px-1.5 py-0.5 text-nota font-semibold text-rojo-texto">
                      Crítico
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={item.estado === "OK"}
                    onClick={() => alMarcarItem(item.id, "OK")}
                    className={cn(
                      "flex min-h-11 items-center justify-center gap-1.5 rounded-control border px-3 py-2 text-nota font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-acento",
                      item.estado === "OK"
                        ? "border-verde-borde bg-verde-suave text-verde-texto"
                        : "border-linea-fuerte bg-superficie text-texto hover:bg-hundida",
                    )}
                  >
                    <CheckCircle2 aria-hidden className="size-4" strokeWidth={1.75} />
                    OK
                  </button>
                  <button
                    type="button"
                    aria-pressed={item.estado === "OBSERVADO"}
                    onClick={() => alMarcarItem(item.id, "OBSERVADO")}
                    className={cn(
                      "flex min-h-11 items-center justify-center gap-1.5 rounded-control border px-3 py-2 text-nota font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-acento",
                      item.estado === "OBSERVADO"
                        ? item.critico
                          ? "border-rojo-borde bg-rojo-suave text-rojo-texto"
                          : "border-ambar-borde bg-ambar-suave text-ambar-texto"
                        : "border-linea-fuerte bg-superficie text-texto hover:bg-hundida",
                    )}
                  >
                    <TriangleAlert aria-hidden className="size-4" strokeWidth={1.75} />
                    Observado
                  </button>
                </div>

                {item.estado === "OBSERVADO" && (
                  <Input
                    aria-label={`Nota sobre ${item.etiqueta}`}
                    placeholder="Detalle breve de la observación"
                    value={item.nota}
                    onChange={(e) => alCambiarNota(item.id, e.target.value)}
                  />
                )}
              </li>
            ))}
          </ul>

          {evalChequeo.bloqueada && (
            <Alert variant="destructive" className="border-rojo-borde bg-rojo-suave text-rojo-texto">
              <ShieldAlert aria-hidden className="text-rojo-texto" />
              <AlertTitle className="line-clamp-none font-semibold text-rojo-texto">
                Unidad bloqueada: avisa a Transporte
              </AlertTitle>
              <AlertDescription className="space-y-2.5 text-texto">
                <p>
                  Se observó un ítem crítico (
                  {evalChequeo.criticosObservados.map((i) => i.etiqueta).join(", ")}
                  ). No puedes iniciar el turno con esta unidad.
                </p>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={avisando}
                  onClick={() => avisarBloqueo()}
                >
                  Registrar bloqueo y avisar a Transporte
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Paso 6: Resumen */}
      {paso === 6 && (
        <ResumenInicioTurno
          numeroUnidad={busElegido?.numeroUnidad ?? busId}
          esMinibus={busElegido?.tipo === "MINIBUS"}
          rutaId={rutaId}
          sentido={sentido}
          horometro={horometroTexto}
          combustible={combustible}
          chequeo={chequeo}
        />
      )}

      {errorPaso && (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden />
          <AlertDescription>{errorPaso}</AlertDescription>
        </Alert>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-linea pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setErrorPaso(null);
            if (paso === 1) alCancelar();
            else setPaso((p) => (p - 1) as PasoInicio);
          }}
        >
          <ArrowLeft aria-hidden className="size-4" strokeWidth={1.75} />
          {paso === 1 ? "Cancelar" : "Atrás"}
        </Button>

        {paso < 6 ? (
          <Button
            type="button"
            disabled={paso === 5 && (!evalChequeo.completo || evalChequeo.bloqueada)}
            onClick={avanzarPaso}
          >
            Siguiente
            <ArrowRight aria-hidden className="size-4" strokeWidth={1.75} />
          </Button>
        ) : (
          <Button
            type="button"
            disabled={iniciando}
            onClick={() => confirmarInicio()}
          >
            <Play aria-hidden className="size-4" strokeWidth={2} />
            Iniciar viaje
          </Button>
        )}
      </div>
    </section>
  );
}
