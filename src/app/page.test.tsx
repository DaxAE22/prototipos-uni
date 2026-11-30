import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Portada from "./page";

describe("Portada de aplicaciones UNI", () => {
  it("muestra únicamente Comedor UNI y La Burra UNI como dos aplicaciones independientes y oculta INTRALU y Mesa de Partes", () => {
    render(<Portada />);

    expect(screen.getByText("Prototipos UNI")).toBeInTheDocument();
    expect(screen.getByText("Demostraciones navegables · no oficiales")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Comedor UNI y La Burra UNI" })).toBeInTheDocument();
    expect(screen.getByText("Sesión de demostración · cuenta institucional")).toBeInTheDocument();
    expect(screen.getByText(/Andrea Torres/)).toBeInTheDocument();
    expect(screen.getByText(/20260001B/)).toBeInTheDocument();

    const enlaces = screen.getAllByRole("link");
    expect(enlaces).toHaveLength(2);
    // En Vitest (sin la configuración de `trailingSlash` de Next) `next/link` quita la barra final.
    expect(enlaces.map((e) => e.getAttribute("href")?.replace(/\/$/, ""))).toEqual([
      "/comedor/estudiante",
      "/burra/estudiante",
    ]);

    expect(screen.getByRole("heading", { name: "Comedor UNI" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "La Burra UNI" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Portal del alumno (INTRALU)" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Mesa de Partes Virtual" })).toBeNull();

    expect(screen.getAllByText("Demostración navegable")).toHaveLength(2);
    expect(screen.getAllByText("Abrir demo")).toHaveLength(2);
    expect(screen.queryByText("Integración propuesta · etapa siguiente")).toBeNull();

    expect(screen.getByRole("heading", { name: "Cómo recorrer las demos" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Cómo se unen" })).toBeNull();
  });
});
