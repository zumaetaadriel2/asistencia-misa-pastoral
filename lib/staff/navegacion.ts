// =============================================
// Menú del staff: qué sección está activa
// =============================================

/**
 * La sección del menú está activa en su ruta y en las de adentro (/dashboard/admin/...).
 * «Revisión» es /dashboard, que es el prefijo de todo: solo cuenta la ruta exacta.
 */
export function seccionActiva(ruta: string, href: string): boolean {
  if (href === "/dashboard") return ruta === "/dashboard";
  return ruta === href || ruta.startsWith(`${href}/`);
}
