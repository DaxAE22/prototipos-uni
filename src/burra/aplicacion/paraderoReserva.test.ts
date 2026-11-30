import { describe, expect, it } from "vitest";
import { RUTAS } from "../datos/rutas";
import { nombreParaderoDe } from "../dominio/comun";

describe("D2-audit: nombre del paradero de una reserva", () => {
  it("lo busca en la ruta de la reserva, no en la ruta que se está mirando", () => {
    const sjl = RUTAS.find((r) => r.id === "sjl");
    const paradero = sjl?.paraderos.find((p) => p.id === "sjl-6");
    expect(paradero).toBeDefined();
    expect(nombreParaderoDe(RUTAS, "sjl", "sjl-6")).toBe(paradero?.nombre);
  });

  it("devuelve un rótulo genérico si la ruta o el paradero no existen", () => {
    expect(nombreParaderoDe(RUTAS, "sjl", "carabayllo-1")).toBe("Paradero elegido");
    expect(nombreParaderoDe(RUTAS, "no-existe", "sjl-6")).toBe("Paradero elegido");
  });
});
