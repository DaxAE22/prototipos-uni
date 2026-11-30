import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { acciones, almacen, selectores } from "@/burra/aplicacion";
import { PantallaAdminFlota } from "./PantallaAdminFlota";

vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}));

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

async function prepararAlmacen() {
  localStorage.clear();
  acciones.reiniciarDemo();
  await act(async () => {
    await almacen.persist.rehydrate();
  });
}

describe("PantallaAdminFlota (D2-6: ficha, preventivo y combustible)", () => {
  beforeEach(async () => {
    await prepararAlmacen();
  });

  it("abre la ficha de una unidad con capacidad, horómetro y acciones, sin montos en soles", async () => {
    const user = userEvent.setup();
    const { container } = render(<PantallaAdminFlota />);

    await user.click(screen.getByRole("button", { name: "Ver ficha de la Unidad 09" }));
    const ficha = screen.getByRole("region", { name: "Ficha de la Unidad 09" });
    expect(within(ficha).getByText("20 asientos")).toBeInTheDocument();
    expect(within(ficha).getByText("Minibús")).toBeInTheDocument();
    expect(within(ficha).getByRole("button", { name: "Habilitar unidad" })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/S\/|soles/i);

    await user.click(within(ficha).getByRole("button", { name: "Habilitar unidad" }));
    expect(almacen.getState().buses.find((b) => b.id === "m09")?.estado).toBe("DETENIDO");
  });

  it("preventivo ordenado por urgencia; «Registrar preventivo» deja la unidad vencida al día", async () => {
    const user = userEvent.setup();
    render(<PantallaAdminFlota />);
    await user.click(screen.getByRole("tab", { name: "Preventivo" }));

    const tabla = screen.getByRole("table", { name: "Preventivo por horómetro" });
    const filas = within(tabla).getAllByRole("row").slice(1);
    expect(filas[0]).toHaveAttribute("data-bus", "u05");
    expect(within(filas[0]).getByText("Vencido")).toBeInTheDocument();

    await user.click(within(tabla).getByRole("button", { name: "Registrar preventivo Unidad 05" }));
    const u05 = selectores.flotaMantenimiento(almacen.getState()).filas.find((f) => f.busId === "u05");
    expect(u05?.estadoMantenimiento).toBe("AL_DIA");
    expect(u05?.avancePreventivoPct).toBe(0);
  });

  it("combustible: alerta de la unidad desviada y registro de carga con validación", async () => {
    const user = userEvent.setup();
    render(<PantallaAdminFlota />);
    await user.click(screen.getByRole("tab", { name: "Combustible" }));

    expect(screen.getByRole("alert")).toHaveTextContent(/Unidad 05/);
    const cargasAntes = almacen.getState().cargasCombustible.length;

    await user.click(screen.getByRole("button", { name: "Registrar carga" }));
    expect(screen.getByText(/galones válida/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Galones"), "25");
    await user.type(screen.getByLabelText("Horómetro (h)"), "1300");
    await user.click(screen.getByRole("button", { name: "Registrar carga" }));
    expect(almacen.getState().cargasCombustible.length).toBe(cargasAntes + 1);
    expect(screen.getByRole("table", { name: "Últimas cargas de combustible" })).toHaveTextContent(/Unidad 0125[.,]0/);
  });
});
