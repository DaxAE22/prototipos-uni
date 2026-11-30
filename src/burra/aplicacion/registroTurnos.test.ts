import { beforeEach, describe, expect, it } from "vitest";
import { crearChequeoInicial } from "../dominio/reglasTurno";
import { resumenTurnos } from "../dominio/reglasRegistroTurnos";
import { crearEstadoInicial } from "../datos/semilla";
import { sanearEstado } from "./saneamiento";
import { RUTAS, acciones, almacen, fijarActor, selectores } from "./index";

describe("D2-7: registro de turnos de conductores (B-33)", () => {
  beforeEach(() => {
    localStorage.clear();
    acciones.reiniciarDemo();
    fijarActor("Conductor");
  });

  it("la semilla trae los turnos del día coherentes con la flota, con el turno de la Unidad 03 en curso", () => {
    const e = crearEstadoInicial();
    expect(e.turnos.length).toBeGreaterThanOrEqual(8);
    const u03 = e.turnos.find((t) => t.busId === "u03");
    expect(u03?.estado).toBe("EN_CURSO");
    expect(u03?.horometroInicial).toBe(e.turnoConductor.horometroInicial);
    const ids = new Set(e.turnos.map((t) => t.id));
    expect(ids.size).toBe(e.turnos.length);
    for (const t of e.turnos) expect(e.buses.some((b) => b.id === t.busId)).toBe(true);
    // u05 tuvo observaciones en el chequeo de la semilla
    expect(e.turnos.find((t) => t.busId === "u05")?.resultadoChequeo).toBe("CON_OBSERVACIONES");
  });

  it("bloquear por chequeo agrega un registro NO_INICIO/BLOQUEADA arriba; iniciar otro agrega EN_CURSO; cerrar lo deja CERRADO", () => {
    const antes = almacen.getState().turnos.length;

    // Cerrar el turno semilla de la Unidad 03
    const cierre = acciones.cerrarTurno({ horometroFinal: 1470, combustibleFinal: 50, novedades: "" });
    expect(cierre.ok).toBe(true);
    const cerrado = almacen.getState().turnos.find((t) => t.busId === "u03" && t.estado !== "NO_INICIO");
    expect(cerrado?.estado).toBe("CERRADO");
    expect(cerrado?.horometroFinal).toBe(1470);
    expect(cerrado?.combustibleFinal).toBe(50);

    // Bloqueo por frenos observados
    const chequeoMalo = crearChequeoInicial("OK").map((i) =>
      i.id === "frenos" ? { ...i, estado: "OBSERVADO" as const, nota: "Pedal esponjoso" } : i,
    );
    expect(acciones.bloquearUnidadPorChequeo("u03", chequeoMalo).ok).toBe(true);
    const tras = almacen.getState().turnos;
    expect(tras.length).toBe(antes + 1);
    expect(tras[0]).toMatchObject({ busId: "u03", estado: "NO_INICIO", resultadoChequeo: "BLOQUEADA" });
    expect(tras[0]?.observaciones).toMatch(/Frenos/);

    // Inicia en otra unidad con chequeo OK
    const ini = acciones.iniciarTurno({
      busId: "u08",
      rutaId: "puente-piedra",
      sentido: "HACIA_UNI",
      horometroInicial: 890,
      combustibleInicial: 75,
      chequeo: crearChequeoInicial("OK"),
    });
    expect(ini.ok).toBe(true);
    const final = almacen.getState().turnos;
    expect(final.length).toBe(antes + 2);
    expect(final[0]).toMatchObject({ busId: "u08", estado: "EN_CURSO", resultadoChequeo: "OK" });
    expect(new Set(final.map((t) => t.id)).size).toBe(final.length);

    const r = resumenTurnos(final);
    expect(r.unidadesBloqueadas).toBe(1);
    expect(r.total).toBe(final.length);
  });

  it("resumenTurnos cuenta completos, con observaciones y bloqueados", () => {
    const base = crearEstadoInicial().turnos;
    const r = resumenTurnos(base);
    expect(r.total).toBe(base.length);
    expect(r.chequeoCompleto + r.conObservaciones + r.unidadesBloqueadas).toBe(base.length);
    expect(r.conObservaciones).toBe(1);
    expect(r.unidadesBloqueadas).toBe(0);
  });

  it("saneamiento rellena turnos ausentes o corruptos desde la semilla sin tocar lo demás", () => {
    const e = crearEstadoInicial();
    const sinTurnos = { ...e, turnos: undefined } as unknown as typeof e;
    const s1 = sanearEstado(sinTurnos, RUTAS, crearEstadoInicial);
    expect(s1.turnos.length).toBe(e.turnos.length);
    expect(s1.buses).toBe(sinTurnos.buses);
    const corruptos = { ...e, turnos: [{ id: 1 }] } as unknown as typeof e;
    expect(sanearEstado(corruptos, RUTAS, crearEstadoInicial).turnos.length).toBe(e.turnos.length);
  });

  it("D2-audit: bloquear U-03 sin cerrar su turno e iniciar U-07 (t01–t05) no deja turnos duplicados ni huérfanos", () => {
    const chequeoMalo = crearChequeoInicial("OK").map((i) =>
      i.id === "frenos" ? { ...i, estado: "OBSERVADO" as const, nota: "Pedal esponjoso" } : i,
    );
    expect(
      acciones.bloquearUnidadPorChequeo("u03", chequeoMalo, {
        rutaId: "sjl",
        sentido: "HACIA_UNI",
        combustibleInicial: 75,
      }).ok,
    ).toBe(true);
    const trasBloqueo = almacen.getState();
    // El turno del conductor en la unidad bloqueada queda cerrado (no hay avería en ruta).
    expect(trasBloqueo.turnoConductor.estado).toBe("CERRADO");
    expect(trasBloqueo.turnos.filter((t) => t.busId === "u03" && t.estado === "EN_CURSO")).toHaveLength(0);

    const horometroU07 =
      trasBloqueo.mantenimientoFlota.find((m) => m.busId === "u07")?.horometro ?? 0;
    const ini = acciones.iniciarTurno({
      busId: "u07",
      rutaId: "sjl",
      sentido: "HACIA_UNI",
      horometroInicial: horometroU07,
      combustibleInicial: 75,
      chequeo: crearChequeoInicial("OK"),
    });
    expect(ini.ok).toBe(true);
    const turnos = almacen.getState().turnos;
    const u07EnCurso = turnos.filter((t) => t.busId === "u07" && t.estado === "EN_CURSO");
    expect(u07EnCurso).toHaveLength(1);
    expect(u07EnCurso[0]?.rutaId).toBe("sjl");
    expect(turnos.filter((t) => t.busId === "u03" && t.estado === "EN_CURSO")).toHaveLength(0);
    // Ninguna unidad tiene dos turnos en curso a la vez.
    const enCurso = turnos.filter((t) => t.estado === "EN_CURSO").map((t) => t.busId);
    expect(new Set(enCurso).size).toBe(enCurso.length);
    expect(resumenTurnos(turnos).enCurso).toBe(enCurso.length);
  });

  it("D2-audit: iniciar un turno nuevo con el turno del conductor abierto cierra el registro anterior", () => {
    const ini = acciones.iniciarTurno({
      busId: "u08",
      rutaId: "puente-piedra",
      sentido: "HACIA_UNI",
      horometroInicial: 890,
      combustibleInicial: 75,
      chequeo: crearChequeoInicial("OK"),
    });
    expect(ini.ok).toBe(true);
    const turnos = almacen.getState().turnos;
    expect(turnos.filter((t) => t.busId === "u03" && t.estado === "EN_CURSO")).toHaveLength(0);
    const u03 = turnos.find((t) => t.busId === "u03");
    expect(u03?.estado).toBe("CERRADO");
    expect(u03?.horaCierre).toBe(almacen.getState().reloj);
  });

  it("D2-audit: bloquear una unidad distinta a la del conductor no cierra su turno activo", () => {
    const chequeoMalo = crearChequeoInicial("OK").map((i) =>
      i.id === "frenos" ? { ...i, estado: "OBSERVADO" as const } : i,
    );
    expect(acciones.bloquearUnidadPorChequeo("u08", chequeoMalo).ok).toBe(true);
    const e = almacen.getState();
    expect(e.turnoConductor.estado).toBe("INICIADO");
    expect(e.turnoConductor.busId).toBe("u03");
    expect(e.turnos.filter((t) => t.busId === "u03" && t.estado === "EN_CURSO")).toHaveLength(1);
  });

  it("D2-audit: la unidad en taller (FUERA_DE_SERVICIO) no puede iniciar turno", () => {
    const antes = almacen.getState();
    const res = acciones.iniciarTurno({
      busId: "m09",
      rutaId: "sjl",
      sentido: "HACIA_UNI",
      horometroInicial: 5000,
      combustibleInicial: 75,
      chequeo: crearChequeoInicial("OK"),
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.motivo).toBe("BUS_NO_DISPONIBLE");
      expect(res.mensaje).toMatch(/taller/);
    }
    expect(almacen.getState().turnos).toBe(antes.turnos);
  });

  it("el selector de turnos devuelve la misma referencia mientras no cambie el estado", () => {
    const e = almacen.getState();
    expect(selectores.turnos(e)).toBe(selectores.turnos(e));
    expect(selectores.resumenTurnos(e)).toBe(selectores.resumenTurnos(e));
  });
});
