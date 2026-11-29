import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/client", () => ({ supabase: {} }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));

const { DIAS_SIN_USO, venceSinUso } = await import("./sesion");

const DIA = 24 * 60 * 60 * 1000;
const ahora = Date.UTC(2027, 2, 20);

describe("venceSinUso", () => {
  it("no vence si se usó hace menos de 14 días", () => {
    expect(venceSinUso(ahora - DIA, ahora)).toBe(false);
    expect(venceSinUso(ahora - DIAS_SIN_USO * DIA, ahora)).toBe(false);
  });

  it("vence pasados los 14 días sin abrir el panel", () => {
    expect(venceSinUso(ahora - DIAS_SIN_USO * DIA - 1, ahora)).toBe(true);
    expect(venceSinUso(ahora - 60 * DIA, ahora)).toBe(true);
  });

  it("sin dato guardado (o con uno roto) no cierra la sesión", () => {
    expect(venceSinUso(null, ahora)).toBe(false);
    expect(venceSinUso(Number.NaN, ahora)).toBe(false);
  });
});
