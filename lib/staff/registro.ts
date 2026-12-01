// =============================================
// Registro de cambios (Administración → Reportes)
// =============================================
// La base guarda cada cambio con triggers (tabla registro_acciones, solo la lee el admin); aquí
// se convierte cada fila en una frase: «Desactivó a Guía Dos», «Generó un código nuevo para…».

import { supabase } from "@/lib/supabase/client";

type Valor = string | number | boolean | null;
type Cambio = { antes: Valor; despues: Valor };

export interface FilaRegistro {
  id: number;
  creado_en: string;
  staff_nombre: string | null;
  tabla: string;
  accion: "INSERT" | "UPDATE" | "DELETE";
  objeto: string | null;
  detalle: Record<string, unknown>;
}

export const FILAS_POR_PAGINA = 50;

/** Las más nuevas primero; `antesDe` (un id) para pedir las siguientes */
export async function obtenerRegistro(antesDe?: number): Promise<FilaRegistro[]> {
  let consulta = supabase
    .from("registro_acciones")
    .select("id, creado_en, staff_nombre, tabla, accion, objeto, detalle")
    .order("id", { ascending: false })
    .limit(FILAS_POR_PAGINA);
  if (antesDe) consulta = consulta.lt("id", antesDe);
  const { data, error } = await consulta;
  if (error) throw error;
  return data as FilaRegistro[];
}

const FUNCIONES: Record<string, string> = { guia: "guía", catequista: "catequista" };
const ROLES: Record<string, string> = { admin: "administrador", guia: "guía" };

const cambio = (detalle: Record<string, unknown>, campo: string): Cambio | null => {
  const valor = detalle[campo];
  return valor && typeof valor === "object" && "despues" in valor ? (valor as Cambio) : null;
};

const texto = (valor: unknown) => (valor === null || valor === undefined ? "" : String(valor));

function frasesDeCambios(fila: FilaRegistro, quien: string): string[] {
  const d = fila.detalle;
  const frases: string[] = [];
  const activo = cambio(d, "activo") ?? cambio(d, "activa");

  switch (fila.tabla) {
    case "staff": {
      if (activo) frases.push(activo.despues ? `Reactivó a ${quien}` : `Desactivó a ${quien}`);
      const rol = cambio(d, "rol");
      if (rol) frases.push(`Cambió el rol de ${quien} a ${ROLES[texto(rol.despues)] ?? texto(rol.despues)}`);
      const pastoral = cambio(d, "pastoral_id");
      if (pastoral?.despues) frases.push(`Vinculó a ${quien} con Pastoral Digital`);
      const nombre = cambio(d, "nombre");
      if (nombre && !pastoral) frases.push(`Cambió el nombre de ${texto(nombre.antes)} a ${texto(nombre.despues)}`);
      break;
    }
    case "alumnos": {
      // La base guarda solo "cambiado", nunca el código
      if ("codigo" in d) frases.push(`Generó un código nuevo para ${quien}`);
      if (activo) frases.push(activo.despues ? `Reactivó a ${quien}` : `Dio de baja a ${quien}`);
      const nombre = cambio(d, "nombre_completo");
      if (nombre) frases.push(`Corrigió el nombre de ${texto(nombre.antes)} a ${texto(nombre.despues)}`);
      if (cambio(d, "comunidad_id")) frases.push(`Pasó a ${quien} a ${texto(d.comunidad) || "otra comunidad"}`);
      break;
    }
    case "staff_comunidades": {
      const funcion = cambio(d, "funcion");
      if (funcion) {
        frases.push(`Cambió a ${quien} a ${FUNCIONES[texto(funcion.despues)] ?? texto(funcion.despues)} en ${texto(d.comunidad)}`);
      }
      break;
    }
    case "comunidades": {
      if (activo) frases.push(activo.despues ? `Reactivó la comunidad ${quien}` : `Desactivó la comunidad ${quien}`);
      const nombre = cambio(d, "nombre");
      if (nombre) frases.push(`Cambió el nombre de la comunidad ${texto(nombre.antes)} a ${texto(nombre.despues)}`);
      break;
    }
    case "ciclos": {
      if (activo?.despues) frases.push(`Activó el ciclo ${quien}`);
      else if (activo) frases.push(`Desactivó el ciclo ${quien}`);
      const abierto = cambio(d, "abierto_manual");
      if (abierto) {
        const modo = abierto.despues === true ? "Abierto" : abierto.despues === false ? "Cerrado" : "Automático";
        frases.push(`Puso el formulario en «${modo}»`);
      }
      if (cambio(d, "fecha_inicio") || cambio(d, "fecha_fin")) frases.push(`Cambió las fechas del ciclo ${quien}`);
      if (cambio(d, "nombre")) frases.push(`Cambió el nombre del ciclo a ${quien}`);
      break;
    }
    case "asistencias": {
      const semana = texto(d.semana);
      const estado = cambio(d, "estado");
      if (estado?.despues === "justificada") frases.push(`Justificó la falta de ${quien} (semana ${semana})`);
      else if (estado?.despues === "validado") frases.push(`Marcó que ${quien} asistió sin foto (semana ${semana})`);
      else if (estado?.antes === "justificada") frases.push(`Quitó la justificación de ${quien} (semana ${semana})`);
      if (cambio(d, "alumno_id")) frases.push(`Pasó la foto de ${texto(d.alumno_antes)} a ${quien} (semana ${semana})`);
      break;
    }
  }
  return frases;
}

/** Qué pasó, en una frase (o varias separadas por punto y coma si un cambio hizo varias cosas) */
export function describirAccion(fila: FilaRegistro): string {
  const quien = fila.objeto ?? "—";
  const d = fila.detalle;

  if (fila.accion === "UPDATE") {
    const frases = frasesDeCambios(fila, quien);
    return frases.length > 0 ? frases.join("; ") : `Cambió datos de ${quien}`;
  }

  const alta = fila.accion === "INSERT";
  switch (fila.tabla) {
    case "staff":
      return alta
        ? `Dio de alta a ${quien} como ${ROLES[texto(d.rol)] ?? texto(d.rol)}`
        : `Borró a ${quien} del staff`;
    case "staff_comunidades":
      return alta
        ? `Puso a ${quien} como ${FUNCIONES[texto(d.funcion_actual)] ?? texto(d.funcion_actual)} en ${texto(d.comunidad)}`
        : `Quitó a ${quien} de ${texto(d.comunidad)}`;
    case "alumnos":
      return alta ? `Agregó al alumno ${quien}` : `Borró al alumno ${quien}`;
    case "comunidades":
      return alta ? `Creó la comunidad ${quien}` : `Borró la comunidad ${quien}`;
    case "ciclos":
      return alta ? `Creó el ciclo ${quien}` : `Borró el ciclo ${quien}`;
    case "asistencias":
      // Al crear la fila: justificar o marcar sin foto una semana que no tenía registro
      return d.estado === "justificada"
        ? `Justificó la falta de ${quien} (semana ${texto(d.semana_numero)})`
        : `Marcó que ${quien} asistió sin foto (semana ${texto(d.semana_numero)})`;
    default:
      return `${alta ? "Agregó" : "Borró"} ${quien}`;
  }
}

/** Quién lo hizo: el nombre del staff, o «El sistema» (procesos automáticos) */
export const autorDe = (fila: FilaRegistro) => fila.staff_nombre ?? "El sistema";
