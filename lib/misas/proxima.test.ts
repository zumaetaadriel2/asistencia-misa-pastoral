import { describe, expect, it } from "vitest";
import type { Misa } from "./horarios";
import { coincideCuando, marcarMisas, minutosHastaProxima, momentoEnLima, textoFaltan } from "./proxima";

const misas: Misa[] = [
  { dia: 7, hora: "11:00" },
  { dia: 6, hora: "17:00" },
  { dia: 7, hora: "08:00" },
  { dia: 6, hora: "19:00" },
];

/** Cuál está pasada y cuál es la próxima, en orden: "S17 S19 D08 D11" */
const resumen = (ahora: string) =>
  marcarMisas(misas, new Date(ahora))
    .map((m) => `${m.dia === 6 ? "S" : "D"}${m.hora.slice(0, 2)}${m.pasada ? "-pasada" : ""}${m.proxima ? "-proxima" : ""}`)
    .join(" ");

describe("momentoEnLima", () => {
  it("usa la hora de Lima, no la del servidor", () => {
    // 03:00 UTC del domingo es todavía sábado 22:00 en Lima
    expect(momentoEnLima(new Date("2026-10-25T03:00:00Z"))).toEqual({ dia: 6, hora: "22:00" });
    expect(momentoEnLima(new Date("2026-10-25T05:00:00Z"))).toEqual({ dia: 7, hora: "00:00" });
  });
});

describe("marcarMisas", () => {
  it("entre semana: ninguna pasó y la próxima es la primera del sábado", () => {
    expect(resumen("2026-10-21T12:00:00-05:00")).toBe("S17-proxima S19 D08 D11");
  });

  it("sábado 18:00: la de las 17:00 ya pasó y la próxima es la de las 19:00", () => {
    expect(resumen("2026-10-24T18:00:00-05:00")).toBe("S17-pasada S19-proxima D08 D11");
  });

  it("domingo 9:30: ya pasaron las del sábado y la de las 8:00", () => {
    expect(resumen("2026-10-25T09:30:00-05:00")).toBe("S17-pasada S19-pasada D08-pasada D11-proxima");
  });

  it("domingo 20:00: todas pasaron y no hay próxima", () => {
    expect(resumen("2026-10-25T20:00:00-05:00")).toBe("S17-pasada S19-pasada D08-pasada D11-pasada");
  });

  it("una misa que empieza justo ahora ya cuenta como pasada", () => {
    expect(resumen("2026-10-24T19:00:00-05:00")).toBe("S17-pasada S19-pasada D08-proxima D11");
  });
});

describe("filtro «¿Cuándo?»", () => {
  const misas = [
    { dia: 6 as const, hora: "19:00" },
    { dia: 7 as const, hora: "08:00" },
    { dia: 7 as const, hora: "11:00" },
  ];
  // Fechas en hora de Lima (UTC-5)
  const sabado1830 = new Date("2026-12-05T18:30:00-05:00");
  const domingo0930 = new Date("2026-12-06T09:30:00-05:00");
  const martes = new Date("2026-12-01T12:00:00-05:00");

  it("minutosHastaProxima cuenta hasta la misa que sigue", () => {
    expect(minutosHastaProxima(misas, sabado1830)).toBe(30);
    expect(minutosHastaProxima(misas, domingo0930)).toBe(90);
  });

  it("si ya empezaron todas, cuenta hasta el fin de semana siguiente", () => {
    const domingoNoche = new Date("2026-12-06T20:00:00-05:00");
    expect(minutosHastaProxima(misas, domingoNoche)).toBe(6 * 1440 - 60);
  });

  it("una misa que empieza justo ahora ya no cuenta", () => {
    expect(minutosHastaProxima(misas, new Date("2026-12-05T19:00:00-05:00"))).toBe(13 * 60);
  });

  it("«Empiezan pronto» solo con una misa en las próximas 2 horas", () => {
    expect(coincideCuando(misas, "pronto", sabado1830)).toBe(true);
    expect(coincideCuando(misas, "pronto", martes)).toBe(false);
  });

  it("sábado y domingo filtran por las misas de ese día", () => {
    expect(coincideCuando([{ dia: 7, hora: "08:00" }], "sabado", martes)).toBe(false);
    expect(coincideCuando([{ dia: 7, hora: "08:00" }], "domingo", martes)).toBe(true);
    expect(coincideCuando([], "todas", martes)).toBe(true);
  });

  it("textoFaltan en minutos u horas", () => {
    expect(textoFaltan(25)).toBe("En 25 min");
    expect(textoFaltan(60)).toBe("En 1 h");
    expect(textoFaltan(95)).toBe("En 1 h 35 min");
  });
});
