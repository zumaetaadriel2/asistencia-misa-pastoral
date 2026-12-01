import { describe, expect, it } from "vitest";
import { seccionActiva } from "./navegacion";

describe("seccionActiva", () => {
  it("marca la sección en su ruta y en sus subrutas", () => {
    expect(seccionActiva("/dashboard/catequesis", "/dashboard/catequesis")).toBe(true);
    expect(seccionActiva("/dashboard/admin/staff", "/dashboard/admin")).toBe(true);
  });

  it("Revisión (/dashboard) solo en su ruta exacta, no en las demás secciones", () => {
    expect(seccionActiva("/dashboard", "/dashboard")).toBe(true);
    expect(seccionActiva("/dashboard/comunidad", "/dashboard")).toBe(false);
  });

  it("no confunde rutas que empiezan igual", () => {
    expect(seccionActiva("/dashboard/comunidades", "/dashboard/comunidad")).toBe(false);
  });
});
