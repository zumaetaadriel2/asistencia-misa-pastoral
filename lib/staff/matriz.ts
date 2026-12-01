// =============================================
// Matriz de asistencia (Mi comunidad → Asistencia): cambios locales sin recargar la tabla
// =============================================
// Al justificar o marcar «asistió sin foto», la base ya guardó el cambio; aquí solo se refleja en
// la tabla que se está viendo, para no vaciarla ni perder el scroll horizontal.

import type { Database } from "@/lib/supabase/database.types";

type EstadoAsistencia = Database["public"]["Enums"]["estado_asistencia"];

export interface RegistroMatriz {
  alumno_id: number;
  semana_numero: number;
  estado: EstadoAsistencia;
  motivo: string | null;
}

export type AccionSemana = "justificar" | "sin-foto";

/** El registro que dejó la base: mismo estado y motivo que justificar_falta / marcar_asistencia_sin_foto */
export function registroTrasAccion(alumnoId: number, semana: number, accion: AccionSemana, texto: string): RegistroMatriz {
  const limpio = texto.trim();
  return {
    alumno_id: alumnoId,
    semana_numero: semana,
    estado: accion === "justificar" ? "justificada" : "validado",
    motivo: accion === "justificar" ? limpio : `Asistió sin foto${limpio ? `: ${limpio}` : ""}`,
  };
}

/** Reemplaza (o agrega) el registro de ese alumno y semana, sin tocar los demás */
export function aplicarRegistro<R extends RegistroMatriz>(registros: readonly R[], nuevo: R): R[] {
  const sinElViejo = registros.filter((r) => !(r.alumno_id === nuevo.alumno_id && r.semana_numero === nuevo.semana_numero));
  return [...sinElViejo, nuevo];
}

/** Qué se puede hacer con una semana desde la matriz */
export function accionesDeSemana(estado: EstadoAsistencia | "sin_registro"): { justificar: boolean; sinFoto: boolean } {
  if (estado === "validado" || estado === "justificada") return { justificar: false, sinFoto: false };
  // Una foto por revisar se valida o rechaza en Revisión: aquí solo se puede justificar
  if (estado === "pendiente") return { justificar: true, sinFoto: false };
  return { justificar: true, sinFoto: true };
}
