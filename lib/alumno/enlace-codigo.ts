// =============================================
// Enlace del QR de las tarjetas: abre /alumno con el código ya puesto
// =============================================
// El código va después de `#`: esa parte se queda en el celular, el navegador no la manda al
// servidor, así que no queda en los registros de Vercel.

import { esCodigoValido, normalizarCodigo } from "./codigo";

const PREFIJO = "#codigo=";

export function enlaceConCodigo(origen: string, codigo: string): string {
  return `${origen}/alumno${PREFIJO}${codigo}`;
}

/** Código que trae el enlace, o `null` si no trae ninguno o no tiene forma de código */
export function codigoDelEnlace(hash: string): string | null {
  if (!hash.startsWith(PREFIJO)) return null;
  const codigo = normalizarCodigo(hash.slice(PREFIJO.length));
  return esCodigoValido(codigo) ? codigo : null;
}

/** Quita el código de la dirección, para que no quede en el historial ni al compartir la página */
export function limpiarEnlace(): void {
  if (!window.location.hash.startsWith(PREFIJO)) return;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}
