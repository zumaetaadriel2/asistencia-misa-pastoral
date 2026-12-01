import { describe, expect, it } from "vitest";
import { leerCopiaDe } from "./en-celular";

const iglesia = {
  id: 1,
  nombre: "San Pedro",
  distrito: "Trujillo",
  direccion: "",
  latitud: -8.1,
  longitud: -79.0,
  telefono: null,
  notas: null,
  verificado_en: null,
  misas: [{ dia: 7, hora: "08:00" }],
};

describe("leerCopiaDe", () => {
  it("devuelve la copia guardada", () => {
    const texto = JSON.stringify({ guardadaEn: "2026-12-06T13:00:00.000Z", iglesias: [iglesia] });
    expect(leerCopiaDe(texto)?.iglesias).toHaveLength(1);
  });

  it("ignora lo que no es una copia válida (rota, vieja o de otra versión)", () => {
    expect(leerCopiaDe(null)).toBeNull();
    expect(leerCopiaDe("{no es json")).toBeNull();
    expect(leerCopiaDe(JSON.stringify({ iglesias: [iglesia] }))).toBeNull();
    expect(leerCopiaDe(JSON.stringify({ guardadaEn: "x", iglesias: [{ id: "1" }] }))).toBeNull();
  });
});
