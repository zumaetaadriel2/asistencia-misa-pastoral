import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/client", () => ({ supabase: {} }));

const { autorDe, describirAccion } = await import("./registro");
type Fila = Parameters<typeof describirAccion>[0];

const fila = (parcial: Partial<Fila>): Fila => ({
  id: 1,
  creado_en: "2027-03-06T15:00:00Z",
  staff_nombre: "Admin",
  tabla: "staff",
  accion: "UPDATE",
  objeto: "Guía Dos",
  detalle: {},
  ...parcial,
});

const cambio = (antes: unknown, despues: unknown) => ({ antes, despues });

describe("describirAccion", () => {
  it("describe los cambios del staff", () => {
    expect(describirAccion(fila({ detalle: { activo: cambio(true, false) } }))).toBe("Desactivó a Guía Dos");
    expect(describirAccion(fila({ detalle: { rol: cambio("guia", "admin") } }))).toBe("Cambió el rol de Guía Dos a administrador");
    expect(describirAccion(fila({ accion: "INSERT", detalle: { rol: "guia" } }))).toBe("Dio de alta a Guía Dos como guía");
    expect(describirAccion(fila({ detalle: { pastoral_id: cambio(null, "pd_1"), nombre: cambio("G. Dos", "Guía Dos") } }))).toBe(
      "Vinculó a Guía Dos con Pastoral Digital"
    );
  });

  it("describe los cambios de alumnos sin mostrar el código", () => {
    const base = { tabla: "alumnos", objeto: "Ana Prueba" };
    expect(describirAccion(fila({ ...base, detalle: { codigo: "cambiado" } }))).toBe("Generó un código nuevo para Ana Prueba");
    expect(describirAccion(fila({ ...base, detalle: { activo: cambio(true, false) } }))).toBe("Dio de baja a Ana Prueba");
    expect(describirAccion(fila({ ...base, detalle: { comunidad_id: cambio(1, 2), comunidad: "San José" } }))).toBe(
      "Pasó a Ana Prueba a San José"
    );
    expect(describirAccion(fila({ ...base, accion: "INSERT" }))).toBe("Agregó al alumno Ana Prueba");
  });

  it("describe las asignaciones a comunidades", () => {
    const base = { tabla: "staff_comunidades", objeto: "Guía Uno", detalle: { comunidad: "San Pablo", funcion_actual: "catequista" } };
    expect(describirAccion(fila({ ...base, accion: "INSERT" }))).toBe("Puso a Guía Uno como catequista en San Pablo");
    expect(describirAccion(fila({ ...base, accion: "DELETE" }))).toBe("Quitó a Guía Uno de San Pablo");
    expect(describirAccion(fila({ ...base, detalle: { ...base.detalle, funcion: cambio("catequista", "guia") } }))).toBe(
      "Cambió a Guía Uno a guía en San Pablo"
    );
  });

  it("describe el ciclo y el formulario", () => {
    const base = { tabla: "ciclos", objeto: "Ciclo 2027" };
    expect(describirAccion(fila({ ...base, detalle: { activo: cambio(false, true) } }))).toBe("Activó el ciclo Ciclo 2027");
    expect(describirAccion(fila({ ...base, detalle: { abierto_manual: cambio(null, false) } }))).toBe("Puso el formulario en «Cerrado»");
    expect(describirAccion(fila({ ...base, detalle: { abierto_manual: cambio(true, null) } }))).toBe("Puso el formulario en «Automático»");
  });

  it("describe justificaciones y fotos pasadas a otro alumno", () => {
    const base = { tabla: "asistencias", objeto: "Ana Prueba" };
    expect(describirAccion(fila({ ...base, detalle: { estado: cambio("inasistencia", "justificada"), semana: 12 } }))).toBe(
      "Justificó la falta de Ana Prueba (semana 12)"
    );
    expect(describirAccion(fila({ ...base, detalle: { alumno_id: cambio(1, 2), semana: 12, alumno_antes: "Luis Prueba" } }))).toBe(
      "Pasó la foto de Luis Prueba a Ana Prueba (semana 12)"
    );
  });

  it("describe la asistencia sin foto, al crear la fila o al cambiar una falta", () => {
    const base = { tabla: "asistencias", objeto: "Ana Prueba" };
    expect(describirAccion(fila({ ...base, accion: "INSERT", detalle: { estado: "validado", semana_numero: 4, semana: 4 } }))).toBe(
      "Marcó que Ana Prueba asistió sin foto (semana 4)"
    );
    expect(describirAccion(fila({ ...base, accion: "INSERT", detalle: { estado: "justificada", semana_numero: 4 } }))).toBe(
      "Justificó la falta de Ana Prueba (semana 4)"
    );
    expect(describirAccion(fila({ ...base, detalle: { estado: cambio("inasistencia", "validado"), semana: 5 } }))).toBe(
      "Marcó que Ana Prueba asistió sin foto (semana 5)"
    );
  });

  it("junta varios cambios y tiene un texto para lo que no conoce", () => {
    expect(describirAccion(fila({ detalle: { activo: cambio(false, true), rol: cambio("guia", "admin") } }))).toBe(
      "Reactivó a Guía Dos; Cambió el rol de Guía Dos a administrador"
    );
    expect(describirAccion(fila({ detalle: { email: cambio("a@b.c", "d@e.f") } }))).toBe("Cambió datos de Guía Dos");
  });
});

describe("autorDe", () => {
  it("dice «El sistema» cuando no lo hizo una persona", () => {
    expect(autorDe(fila({ staff_nombre: null }))).toBe("El sistema");
    expect(autorDe(fila({}))).toBe("Admin");
  });
});
