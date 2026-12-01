// =============================================
// /misas en el celular: «Mi parroquia» y la última lista de iglesias (para ver sin señal)
// =============================================
// Solo datos públicos o elegidos por quien usa el celular: nada del alumno sale de aquí.
// Si el navegador bloquea localStorage (modo privado), todo sigue funcionando sin recordarlo.

import { useSyncExternalStore } from "react";
import type { IglesiaPublica } from "./iglesias";

const CLAVE_PARROQUIA = "misas.mi-parroquia";
const CLAVE_COPIA = "misas.copia";

// ---------------------------------------------
// Mi parroquia
// ---------------------------------------------

const oyentes = new Set<() => void>();
let parroquiaEnMemoria: number | null = null;

function leerParroquia(): number | null {
  try {
    const valor = window.localStorage.getItem(CLAVE_PARROQUIA);
    return valor === null ? parroquiaEnMemoria : Number(valor) || null;
  } catch {
    return parroquiaEnMemoria;
  }
}

function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  window.addEventListener("storage", oyente);
  return () => {
    oyentes.delete(oyente);
    window.removeEventListener("storage", oyente);
  };
}

/** Elige la parroquia (o la quita con null): va primero en la lista */
export function elegirParroquia(id: number | null): void {
  parroquiaEnMemoria = id;
  try {
    if (id) window.localStorage.setItem(CLAVE_PARROQUIA, String(id));
    else window.localStorage.removeItem(CLAVE_PARROQUIA);
  } catch {
    // Sin localStorage: solo mientras la página siga abierta
  }
  oyentes.forEach((oyente) => oyente());
}

/** La parroquia elegida en este celular; null si no hay (o en el servidor) */
export function useMiParroquia(): number | null {
  return useSyncExternalStore(suscribir, leerParroquia, () => null);
}

// ---------------------------------------------
// Copia de la lista para ver sin señal
// ---------------------------------------------

export interface CopiaIglesias {
  /** Cuándo se guardó (ISO) */
  guardadaEn: string;
  iglesias: IglesiaPublica[];
}

/** Valida lo leído: una copia rota o de otra versión se ignora */
export function leerCopiaDe(texto: string | null): CopiaIglesias | null {
  if (!texto) return null;
  try {
    const copia = JSON.parse(texto) as Partial<CopiaIglesias>;
    if (typeof copia.guardadaEn !== "string" || !Array.isArray(copia.iglesias)) return null;
    if (!copia.iglesias.every((i) => typeof i?.id === "number" && typeof i?.nombre === "string" && Array.isArray(i?.misas))) {
      return null;
    }
    return { guardadaEn: copia.guardadaEn, iglesias: copia.iglesias };
  } catch {
    return null;
  }
}

export function leerCopia(): CopiaIglesias | null {
  try {
    return leerCopiaDe(window.localStorage.getItem(CLAVE_COPIA));
  } catch {
    return null;
  }
}

export function guardarCopia(iglesias: IglesiaPublica[], ahora = new Date()): void {
  try {
    window.localStorage.setItem(CLAVE_COPIA, JSON.stringify({ guardadaEn: ahora.toISOString(), iglesias }));
  } catch {
    // Sin espacio o sin localStorage: la próxima vez sin señal no habrá copia
  }
}
