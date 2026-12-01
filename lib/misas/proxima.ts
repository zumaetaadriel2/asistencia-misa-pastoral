// =============================================
// Qué misas del fin de semana ya pasaron y cuál es la próxima (hora de Lima)
// =============================================

import { ZONA_HORARIA } from "@/lib/utils/timeHelpers";
import type { Misa } from "./horarios";

const ISODOW: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

const formatoLima = new Intl.DateTimeFormat("en-US", {
  timeZone: ZONA_HORARIA,
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Día de la semana (isodow: 1 lunes … 7 domingo) y hora "HH:MM" en Lima */
export function momentoEnLima(ahora: Date): { dia: number; hora: string } {
  const partes = Object.fromEntries(formatoLima.formatToParts(ahora).map((p) => [p.type, p.value]));
  return { dia: ISODOW[partes.weekday], hora: `${partes.hour}:${partes.minute}` };
}

export interface MisaMarcada extends Misa {
  /** Ya empezó (este fin de semana) */
  pasada: boolean;
  /** La primera que falta */
  proxima: boolean;
}

/**
 * Marca las misas del fin de semana en curso. De lunes a viernes ninguna pasó (son las del
 * próximo fin de semana); el sábado pasan las del sábado ya empezadas; el domingo, todas las
 * del sábado y las del domingo ya empezadas. Tras la última del domingo no queda próxima.
 */
export function marcarMisas(misas: Misa[], ahora: Date): MisaMarcada[] {
  const { dia, hora } = momentoEnLima(ahora);
  const yaPaso = (m: Misa) =>
    (dia === 6 && m.dia === 6 && m.hora <= hora) || (dia === 7 && (m.dia === 6 || m.hora <= hora));

  let hayProxima = false;
  return [...misas]
    .sort((a, b) => a.dia - b.dia || a.hora.localeCompare(b.hora))
    .map((m) => {
      const pasada = yaPaso(m);
      const proxima = !pasada && !hayProxima;
      if (proxima) hayProxima = true;
      return { ...m, pasada, proxima };
    });
}

// ---------------------------------------------
// Filtro «¿Cuándo?» de /misas
// ---------------------------------------------

export type Cuando = "todas" | "sabado" | "domingo" | "pronto";

/** «Empiezan pronto»: la próxima misa empieza dentro de este rato */
export const MINUTOS_PRONTO = 120;

const MINUTOS_SEMANA = 7 * 24 * 60;
const aMinutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));

/**
 * Minutos que faltan para la próxima misa de la iglesia, en hora de Lima. Una misa que ya
 * empezó cuenta para la semana siguiente (igual que marcarMisas). null si no tiene misas.
 */
export function minutosHastaProxima(misas: Misa[], ahora: Date): number | null {
  const { dia, hora } = momentoEnLima(ahora);
  const actual = (dia - 1) * 1440 + aMinutos(hora);
  let menor: number | null = null;
  for (const m of misas) {
    let faltan = (m.dia - 1) * 1440 + aMinutos(m.hora) - actual;
    if (faltan <= 0) faltan += MINUTOS_SEMANA;
    if (menor === null || faltan < menor) menor = faltan;
  }
  return menor;
}

/** ¿La iglesia entra en el filtro elegido? */
export function coincideCuando(misas: Misa[], cuando: Cuando, ahora: Date): boolean {
  if (cuando === "sabado") return misas.some((m) => m.dia === 6);
  if (cuando === "domingo") return misas.some((m) => m.dia === 7);
  if (cuando === "pronto") {
    const faltan = minutosHastaProxima(misas, ahora);
    return faltan !== null && faltan <= MINUTOS_PRONTO;
  }
  return true;
}

/** «En 25 min», «En 1 h 10 min» */
export function textoFaltan(minutos: number): string {
  if (minutos < 60) return `En ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto ? `En ${horas} h ${resto} min` : `En ${horas} h`;
}
