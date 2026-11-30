import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MENSAJES } from "@/comedor/aplicacion";
import { BitacoraReciente } from "./BitacoraReciente";
import { Desplegable } from "./Desplegable";

describe("Desplegable (O1-C2)", () => {
  it("aria-controls solo cuando el cuerpo existe", async () => {
    render(
      <Desplegable titulo="Detalle">
        <p>Contenido</p>
      </Desplegable>,
    );
    const boton = screen.getByRole("button", { name: /detalle/i });
    expect(boton).not.toHaveAttribute("aria-controls");
    await userEvent.click(boton);
    const id = boton.getAttribute("aria-controls");
    expect(id).toBeTruthy();
    expect(document.getElementById(id!)).toHaveTextContent("Contenido");
  });
});

describe("BitacoraReciente (O1-C2)", () => {
  it("con 0 registros dice «Sin registros»", () => {
    render(<BitacoraReciente eventos={[]} />);
    expect(screen.getByRole("button", { name: /bitácora reciente/i })).toHaveTextContent("Sin registros");
  });
  it("D2-2: empieza abierta mostrando SIN_RESERVA con texto neutro y permite plegarse", async () => {
    render(
      <BitacoraReciente
        eventos={[{ hora: 720, tipo: "VALIDACION_RECHAZADA", actor: "Operador", detalle: `20260001B: ${MENSAJES.SIN_RESERVA}` }]}
      />,
    );
    const boton = screen.getByRole("button", { name: /bitácora reciente/i });
    expect(boton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("20260001B: Sin reserva en este servicio")).toBeInTheDocument();
    expect(screen.queryByText(/atención convencional/i)).not.toBeInTheDocument();
    await userEvent.click(boton);
    expect(boton).toHaveAttribute("aria-expanded", "false");
  });
});
