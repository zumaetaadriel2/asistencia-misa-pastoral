import { describe, expect, it } from "vitest";
import { puedeVibrar } from "./vibrar";

describe("puedeVibrar", () => {
  const conVibracion = { vibrate: () => true };

  it("vibra si el celular lo permite", () => {
    expect(puedeVibrar(conVibracion, false)).toBe(true);
  });

  it("no vibra si la persona pidió menos movimiento", () => {
    expect(puedeVibrar(conVibracion, true)).toBe(false);
  });

  it("no vibra donde no existe la API (iPhone, computadora)", () => {
    expect(puedeVibrar({} as Pick<Navigator, "vibrate">, false)).toBe(false);
    expect(puedeVibrar(undefined, false)).toBe(false);
  });
});
