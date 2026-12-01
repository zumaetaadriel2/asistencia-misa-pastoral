import { describe, expect, it } from "vitest";
import { accionesDeSemana, aplicarRegistro, registroTrasAccion } from "./matriz";

describe("registroTrasAccion", () => {
  it("justificar deja la semana justificada con el motivo", () => {
    expect(registroTrasAccion(7, 3, "justificar", "  Enfermo ")).toEqual({
      alumno_id: 7,
      semana_numero: 3,
      estado: "justificada",
      motivo: "Enfermo",
    });
  });

  it("asistió sin foto queda validada, con la nota si la hay (igual que la base)", () => {
    expect(registroTrasAccion(7, 3, "sin-foto", "Lo vi en misa").motivo).toBe("Asistió sin foto: Lo vi en misa");
    expect(registroTrasAccion(7, 3, "sin-foto", " ")).toMatchObject({ estado: "validado", motivo: "Asistió sin foto" });
  });
});

describe("aplicarRegistro", () => {
  const registros = [
    { alumno_id: 1, semana_numero: 1, estado: "inasistencia" as const, motivo: null },
    { alumno_id: 1, semana_numero: 2, estado: "validado" as const, motivo: null },
    { alumno_id: 2, semana_numero: 1, estado: "inasistencia" as const, motivo: null },
  ];

  it("reemplaza solo la semana de ese alumno", () => {
    const nuevos = aplicarRegistro(registros, registroTrasAccion(1, 1, "justificar", "Viaje"));
    expect(nuevos).toHaveLength(3);
    expect(nuevos.find((r) => r.alumno_id === 1 && r.semana_numero === 1)?.estado).toBe("justificada");
    expect(nuevos.find((r) => r.alumno_id === 2 && r.semana_numero === 1)?.estado).toBe("inasistencia");
  });

  it("agrega la semana si no tenía registro", () => {
    expect(aplicarRegistro(registros, registroTrasAccion(2, 5, "sin-foto", ""))).toHaveLength(4);
  });
});

describe("accionesDeSemana", () => {
  it("una semana validada o justificada solo se mira", () => {
    expect(accionesDeSemana("validado")).toEqual({ justificar: false, sinFoto: false });
    expect(accionesDeSemana("justificada")).toEqual({ justificar: false, sinFoto: false });
  });

  it("con una foto por revisar solo se justifica; con una falta, las dos cosas", () => {
    expect(accionesDeSemana("pendiente")).toEqual({ justificar: true, sinFoto: false });
    expect(accionesDeSemana("inasistencia")).toEqual({ justificar: true, sinFoto: true });
    expect(accionesDeSemana("sin_registro")).toEqual({ justificar: true, sinFoto: true });
    expect(accionesDeSemana("rechazado")).toEqual({ justificar: true, sinFoto: true });
  });
});
