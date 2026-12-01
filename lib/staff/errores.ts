// =============================================
// Mensajes legibles a partir de errores de Supabase
// =============================================
// Las RPC lanzan sus errores ya en español (raise exception): esos se muestran tal cual.
// Los de Postgres conocidos (duplicados, permisos) se traducen aquí. Todo lo demás —sin red, el
// servidor caído, errores internos en inglés— muestra el texto por defecto de cada pantalla.

interface Opciones {
  /** Texto para cuando se viola una restricción única (código 23505) */
  duplicado?: string;
}

/** Errores de las Edge Functions con mensajes técnicos en inglés */
const ERRORES_DE_FUNCIONES = new Set(["FunctionsHttpError", "FunctionsFetchError", "FunctionsRelayError"]);

export function mensajeDe(error: unknown, porDefecto: string, opciones: Opciones = {}): string {
  if (!error || typeof error !== "object") return porDefecto;

  const mensaje = "message" in error && error.message ? String(error.message) : "";

  if ("code" in error) {
    const codigo = String(error.code ?? "");
    if (codigo === "23505") return opciones.duplicado ?? "Ya existe un registro con esos datos.";
    if (codigo === "42501") return "No tienes permiso para hacer esto.";
    // raise exception de nuestras RPC: P0001 (por defecto), P0002 o 22023, en español
    return /^(P0|22023$)/.test(codigo) && mensaje ? mensaje : porDefecto;
  }

  // Sin red («Failed to fetch», «Load failed») o un error técnico de una Edge Function
  if (error instanceof TypeError) return porDefecto;
  if ("name" in error && ERRORES_DE_FUNCIONES.has(String(error.name))) return porDefecto;

  // Errores propios (new Error con el texto en español)
  return mensaje || porDefecto;
}
