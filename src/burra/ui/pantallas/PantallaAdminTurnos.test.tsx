import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { acciones, almacen, crearChequeoInicial, fijarActor } from "@/burra/aplicacion";
import { PantallaAdminTurnos } from "./PantallaAdminTurnos";

async function prepararAlmacen() {
  localStorage.clear();
  acciones.reiniciarDemo();
  await act(async () => {
    await almacen.persist.rehydrate();
  });
}

describe("PantallaAdminTurnos (D2-7: registro de turnos)", () => {
  beforeEach(async () => {
    await prepararAlmacen();
  });

  it("muestra KPIs y la tabla con unidad, ruta, inicio, horómetro, combustible, chequeo y estado", async () => {
    const user = userEvent.setup();
    render(<PantallaAdminTurnos />);
    expect(screen.getByRole("heading", { name: "Conductores y turnos" })).toBeInTheDocument();
    const kpis = screen.getByLabelText("Resumen de turnos");
    expect(within(kpis).getByText("Turnos de hoy")).toBeInTheDocument();

    const tabla = screen.getByRole("table", { name: "Registro de turnos" });
    const fila03 = tabla.querySelector('tr[data-bus="u03"]') as HTMLElement;
    expect(within(fila03).getByText("U-03")).toBeInTheDocument();
    expect(within(fila03).getByText("En curso")).toBeInTheDocument();

    await user.click(within(fila03).getByRole("button", { name: /Detalle del turno/ }));
    expect(screen.getByText(/11 de 11 puntos revisados/)).toBeInTheDocument();
  });

  it("un bloqueo del conductor aparece al instante arriba como «Bloqueó la unidad» / «No inició»", () => {
    fijarActor("Conductor");
    const chequeo = crearChequeoInicial("OK").map((i) =>
      i.id === "frenos" ? { ...i, estado: "OBSERVADO" as const } : i,
    );
    render(<PantallaAdminTurnos />);
    act(() => {
      acciones.bloquearUnidadPorChequeo("u03", chequeo);
    });
    const filas = within(screen.getByRole("table", { name: "Registro de turnos" })).getAllByRole("row");
    expect(within(filas[1]).getByText("Bloqueó la unidad")).toBeInTheDocument();
    expect(within(filas[1]).getByText("No inició")).toBeInTheDocument();
    expect(within(screen.getByLabelText("Resumen de turnos")).getByText("Unidades bloqueadas")).toBeInTheDocument();
  });
});
