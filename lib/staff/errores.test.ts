import { describe, expect, it } from "vitest";
import { mensajeDe } from "./errores";

const POR_DEFECTO = "No se pudo cargar.";

describe("mensajeDe", () => {
  it("muestra el mensaje en español de una RPC (raise exception)", () => {
    expect(mensajeDe({ code: "P0001", message: "La semana 3 ya está validada." }, POR_DEFECTO)).toBe("La semana 3 ya está validada.");
    expect(mensajeDe({ code: "P0002", message: "Alumno no encontrado." }, POR_DEFECTO)).toBe("Alumno no encontrado.");
    expect(mensajeDe({ code: "22023", message: "Semana no válida." }, POR_DEFECTO)).toBe("Semana no válida.");
  });

  it("traduce duplicados y permisos", () => {
    expect(mensajeDe({ code: "23505", message: "duplicate key" }, POR_DEFECTO, { duplicado: "Ya existe." })).toBe("Ya existe.");
    expect(mensajeDe({ code: "23505", message: "duplicate key" }, POR_DEFECTO)).toBe("Ya existe un registro con esos datos.");
    expect(mensajeDe({ code: "42501", message: "permission denied" }, POR_DEFECTO)).toBe("No tienes permiso para hacer esto.");
  });

  it("no muestra mensajes técnicos del servidor o de Postgres", () => {
    expect(mensajeDe({ code: "", message: "name resolution failed" }, POR_DEFECTO)).toBe(POR_DEFECTO);
    expect(mensajeDe({ code: "PGRST301", message: "JWT expired" }, POR_DEFECTO)).toBe(POR_DEFECTO);
    expect(mensajeDe({ code: "23503", message: "violates foreign key constraint" }, POR_DEFECTO)).toBe(POR_DEFECTO);
  });

  it("sin red o con un error técnico de una Edge Function, el texto por defecto", () => {
    expect(mensajeDe(new TypeError("Failed to fetch"), POR_DEFECTO)).toBe(POR_DEFECTO);
    const funcion = Object.assign(new Error("Edge Function returned a non-2xx status code"), { name: "FunctionsHttpError" });
    expect(mensajeDe(funcion, POR_DEFECTO)).toBe(POR_DEFECTO);
  });

  it("muestra los errores propios, que ya vienen en español", () => {
    expect(mensajeDe(new Error("No se pudo conectar con Pastoral Digital."), POR_DEFECTO)).toBe("No se pudo conectar con Pastoral Digital.");
    expect(mensajeDe(null, POR_DEFECTO)).toBe(POR_DEFECTO);
  });
});
