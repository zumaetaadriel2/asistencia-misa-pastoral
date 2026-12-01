// =============================================
// Comunidades de cada persona del staff (Administración → Staff)
// =============================================
// Lógica pura: qué comunidades mostrar en la fila (solo las asignadas) y cómo agruparlas en el
// modal «Editar comunidades».

import type { Database } from "@/lib/supabase/database.types";

type Programa = Database["public"]["Enums"]["programa"];
type FuncionComunidad = Database["public"]["Enums"]["funcion_comunidad"];

export interface ComunidadBasica {
  id: number;
  nombre: string;
  programa: Programa;
}

/** En la fila de la persona: solo donde es guía y donde es catequista, en orden alfabético */
export function comunidadesAsignadas<C extends ComunidadBasica>(
  funciones: Record<number, FuncionComunidad>,
  comunidades: readonly C[]
): { guia: C[]; catequista: C[] } {
  const porNombre = (a: C, b: C) => a.nombre.localeCompare(b.nombre, "es");
  return {
    guia: comunidades.filter((c) => funciones[c.id] === "guia").sort(porNombre),
    catequista: comunidades.filter((c) => funciones[c.id] === "catequista").sort(porNombre),
  };
}

/** En el modal: las comunidades agrupadas por programa (Confirmación primero), sin grupos vacíos */
export function comunidadesPorPrograma<C extends ComunidadBasica>(comunidades: readonly C[]): { programa: Programa; comunidades: C[] }[] {
  const orden: Programa[] = ["confirmacion", "primera_comunion"];
  return orden
    .map((programa) => ({
      programa,
      comunidades: comunidades.filter((c) => c.programa === programa).sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    }))
    .filter((grupo) => grupo.comunidades.length > 0);
}
