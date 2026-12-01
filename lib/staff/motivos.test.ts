import { describe, expect, it } from "vitest";
import { MOTIVOS_RAPIDOS } from "./motivos";

describe("MOTIVOS_RAPIDOS", () => {
  it("cada chip es distinto y corto, y el texto explica qué hacer", () => {
    const cortos = MOTIVOS_RAPIDOS.map((m) => m.corto);
    expect(new Set(cortos).size).toBe(cortos.length);
    for (const m of MOTIVOS_RAPIDOS) {
      expect(m.corto.length).toBeLessThanOrEqual(25);
      expect(m.texto.length).toBeLessThanOrEqual(200);
      expect(m.texto).toMatch(/\.$/);
    }
  });
});
