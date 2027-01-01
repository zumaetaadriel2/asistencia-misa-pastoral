import { describe, expect, it } from "vitest";
import { codigoDelEnlace, enlaceConCodigo } from "./enlace-codigo";

describe("enlace del QR", () => {
  it("lo que arma el QR se lee igual al abrirlo", () => {
    const enlace = new URL(enlaceConCodigo("https://ejemplo.pe", "K7P2QM"));
    expect(enlace.pathname).toBe("/alumno");
    expect(codigoDelEnlace(enlace.hash)).toBe("K7P2QM");
  });

  it("el código nunca va en lo que recibe el servidor", () => {
    const enlace = new URL(enlaceConCodigo("https://ejemplo.pe", "K7P2QM"));
    expect(enlace.pathname + enlace.search).not.toContain("K7P2QM");
  });

  it("ignora enlaces sin código o con uno que no tiene forma de código", () => {
    expect(codigoDelEnlace("")).toBeNull();
    expect(codigoDelEnlace("#otra-parte")).toBeNull();
    expect(codigoDelEnlace("#codigo=")).toBeNull();
    expect(codigoDelEnlace("#codigo=K7P0QM")).toBeNull();
    expect(codigoDelEnlace("#codigo=<script>")).toBeNull();
  });
});
