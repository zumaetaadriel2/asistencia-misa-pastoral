// =============================================
// Vibración corta al confirmar una acción (validar, rechazar, marcar presente)
// =============================================
// Solo donde el celular lo permite (Android; iPhone no tiene la API) y nunca si la persona
// pidió menos movimiento en su sistema.

/** Duración en ms: un toque apenas perceptible */
export const VIBRACION_MS = 15;

export function puedeVibrar(nav: Pick<Navigator, "vibrate"> | undefined, reducirMovimiento: boolean): boolean {
  return !reducirMovimiento && typeof nav?.vibrate === "function";
}

export function vibrar(): void {
  if (typeof window === "undefined") return;
  const reducir = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  if (!puedeVibrar(navigator, reducir)) return;
  try {
    navigator.vibrate(VIBRACION_MS);
  } catch {
    // Algunos navegadores lo bloquean sin un toque reciente: no pasa nada
  }
}
