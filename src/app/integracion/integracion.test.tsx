import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import PaginaIntralu from "./intralu/page";
import PaginaMesaDePartes from "./mesa-de-partes/page";
import { FichaIntegracion } from "./FichaIntegracion";
import { VistaMuestraIntralu } from "./VistaMuestraIntralu";
import { VistaMuestraMesaDePartes } from "./VistaMuestraMesaDePartes";
import { FICHAS_INTEGRACION, formatearFechaRelativa } from "./datos";

const replaceMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

describe("formatearFechaRelativa", () => {
  it("calcula fechas reales recientes respetando cambios de mes y año", () => {
    expect(formatearFechaRelativa(new Date(2026, 10, 22), 1)).toBe("21 nov 2026");
    expect(formatearFechaRelativa(new Date(2026, 10, 22), 6)).toBe("16 nov 2026");
    expect(formatearFechaRelativa(new Date(2026, 0, 2), 3)).toBe("30 dic 2025");
  });
});

describe("Rutas de integración ocultas en D2-1", () => {
  beforeEach(() => {
    replaceMock.mockClear();
  });

  it("PaginaIntralu redirige a la portada mientras la ruta está oculta", () => {
    render(<PaginaIntralu />);
    expect(screen.queryByRole("heading", { name: "Portal del alumno (INTRALU)" })).toBeNull();
    expect(screen.getByRole("link", { name: "Ir a la pantalla principal" })).toHaveAttribute("href", "/");
    expect(replaceMock).toHaveBeenCalledWith("/");
  });

  it("PaginaMesaDePartes redirige a la portada mientras la ruta está oculta", () => {
    render(<PaginaMesaDePartes />);
    expect(screen.queryByRole("heading", { name: "Mesa de Partes Virtual" })).toBeNull();
    expect(screen.getByRole("link", { name: "Ir a la pantalla principal" })).toHaveAttribute("href", "/");
    expect(replaceMock).toHaveBeenCalledWith("/");
  });
});

describe("Componentes de integración conservados (sin borrar código)", () => {
  it("Ficha INTRALU conserva vista de muestra, datos del alumno, accesos confirmados y botón oficial", () => {
    render(<FichaIntegracion ficha={FICHAS_INTEGRACION.intralu} vistaMuestra={<VistaMuestraIntralu />} />);

    expect(screen.getByRole("heading", { name: "Portal del alumno (INTRALU)" })).toBeInTheDocument();
    expect(screen.getByText("Integración propuesta — no es una pantalla del sistema real")).toBeInTheDocument();

    const vistaMuestra = screen.getByRole("heading", { name: "Vista de muestra" });
    const hoy = screen.getByRole("heading", { name: "Hoy" });
    expect(vistaMuestra.compareDocumentPosition(hoy) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(screen.getByText("Datos simulados · no es la pantalla real del sistema")).toBeInTheDocument();
    expect(screen.getByText(/Andrea Torres/)).toBeInTheDocument();
    expect(screen.getByText(/20260001B/)).toBeInTheDocument();
    expect(screen.getByText("Condición: alumno activo")).toBeInTheDocument();
    expect(screen.getByText("Control de matrícula")).toBeInTheDocument();
    expect(screen.getByText("Récord de notas")).toBeInTheDocument();
    expect(screen.getAllByText("Se abre en INTRALU, que también admite la cuenta institucional")).toHaveLength(2);
    expect(screen.getByText("Con este dato, Comedor y La Burra saben que eres alumno activo.")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Con el portal único" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Qué se necesita de la universidad" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Para qué sirve en Comedor y La Burra" })).toBeInTheDocument();
    expect(screen.getByText(/Solo reserva quien es alumno activo/)).toBeInTheDocument();

    const regreso = screen.getByRole("link", { name: /volver al portal/i });
    expect(regreso).toHaveAttribute("href", "/");

    expect(screen.queryByRole("link", { name: /abrir el sitio actual/i })).toBeNull();
    const oficial = screen.getByRole("link", { name: /ir al sitio oficial/i });
    expect(oficial).toHaveAttribute("href", "https://alumnos.uni.edu.pe/login");
    expect(oficial).toHaveAttribute("target", "_blank");
    expect(oficial).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("Ficha Mesa de Partes Virtual conserva vista de muestra con tres trámites recientes y botones oficiales", () => {
    render(
      <FichaIntegracion
        ficha={FICHAS_INTEGRACION.mesaDePartes}
        vistaMuestra={<VistaMuestraMesaDePartes urlOficial={FICHAS_INTEGRACION.mesaDePartes.urlExterna} />}
      />,
    );

    expect(screen.getByRole("heading", { name: "Mesa de Partes Virtual" })).toBeInTheDocument();
    expect(screen.getByText("Integración propuesta — no es una pantalla del sistema real")).toBeInTheDocument();

    const vistaMuestra = screen.getByRole("heading", { name: "Vista de muestra" });
    const hoy = screen.getByRole("heading", { name: "Hoy" });
    expect(vistaMuestra.compareDocumentPosition(hoy) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(screen.getByText("Datos simulados · no es la pantalla real del sistema")).toBeInTheDocument();
    expect(screen.getByText("Exp. 0041825")).toBeInTheDocument();
    expect(screen.getByText("Exp. 0041690")).toBeInTheDocument();
    expect(screen.getByText("Exp. 0041312")).toBeInTheDocument();

    const ahora = new Date();
    expect(screen.getByText(formatearFechaRelativa(ahora, 1))).toBeInTheDocument();
    expect(screen.getByText(formatearFechaRelativa(ahora, 3))).toBeInTheDocument();
    expect(screen.getByText(formatearFechaRelativa(ahora, 6))).toBeInTheDocument();

    expect(screen.getByText("Recibido")).toBeInTheDocument();
    expect(screen.getByText("En evaluación")).toBeInTheDocument();
    expect(screen.getByText("Atendido")).toBeInTheDocument();
    expect(screen.getByText("El estado de cada trámite llegaría como aviso al portal")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Con el portal único" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Qué se necesita de la universidad" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Para qué sirve en Comedor y La Burra" })).toBeNull();

    const regreso = screen.getByRole("link", { name: /volver al portal/i });
    expect(regreso).toHaveAttribute("href", "/");

    expect(screen.queryByRole("link", { name: /abrir el sitio actual/i })).toBeNull();
    const oficial = screen.getByRole("link", { name: /ir al sitio oficial/i });
    expect(oficial).toHaveAttribute("href", "https://sgduni.uni.edu.pe/portal-Web/");
    expect(oficial).toHaveAttribute("target", "_blank");
    expect(oficial).toHaveAttribute("rel", "noopener noreferrer");

    const nuevoTramite = screen.getByRole("link", { name: /nuevo trámite/i });
    expect(nuevoTramite).toHaveAttribute("href", "https://sgduni.uni.edu.pe/portal-Web/");
    expect(nuevoTramite).toHaveAttribute("target", "_blank");
    expect(nuevoTramite).toHaveAttribute("rel", "noopener noreferrer");
  });
});
