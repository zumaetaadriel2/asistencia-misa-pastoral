import { describe, expect, it } from "vitest";
import { comunidadesAsignadas, comunidadesPorPrograma } from "./asignaciones";

const comunidades = [
  { id: 1, nombre: "San Pablo", programa: "confirmacion" as const },
  { id: 2, nombre: "San José", programa: "primera_comunion" as const },
  { id: 3, nombre: "Santa Rosa", programa: "confirmacion" as const },
  { id: 4, nombre: "Ángeles", programa: "confirmacion" as const },
];

describe("comunidadesAsignadas", () => {
  it("en la fila solo salen las comunidades asignadas, separadas por función y en orden", () => {
    const { guia, catequista } = comunidadesAsignadas({ 3: "guia", 1: "guia", 2: "catequista" }, comunidades);
    expect(guia.map((c) => c.nombre)).toEqual(["San Pablo", "Santa Rosa"]);
    expect(catequista.map((c) => c.nombre)).toEqual(["San José"]);
  });

  it("sin asignaciones no muestra ninguna", () => {
    expect(comunidadesAsignadas({}, comunidades)).toEqual({ guia: [], catequista: [] });
  });

  it("ignora asignaciones a comunidades que ya no están (inactivas o de otro ciclo)", () => {
    expect(comunidadesAsignadas({ 99: "guia" }, comunidades).guia).toEqual([]);
  });
});

describe("comunidadesPorPrograma", () => {
  it("agrupa por programa, Confirmación primero, y ordena sin importar las tildes", () => {
    const grupos = comunidadesPorPrograma(comunidades);
    expect(grupos.map((g) => g.programa)).toEqual(["confirmacion", "primera_comunion"]);
    expect(grupos[0].comunidades.map((c) => c.nombre)).toEqual(["Ángeles", "San Pablo", "Santa Rosa"]);
  });

  it("no muestra un programa sin comunidades", () => {
    expect(comunidadesPorPrograma(comunidades.filter((c) => c.programa === "confirmacion")).map((g) => g.programa)).toEqual([
      "confirmacion",
    ]);
  });
});
