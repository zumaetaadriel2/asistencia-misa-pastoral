"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Boton } from "./base";
import { TONOS_CHIP, type TonoChip } from "./chip";

// Lo que se ve mientras algo carga, si falla o si no hay nada: esqueletos, error con
// «Reintentar», estado vacío y avisos. Mismo aspecto en toda la app.

/** Bloque gris con brillo que imita el contenido que va a llegar (sin animación con «reducir movimiento») */
export function Esqueleto({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative overflow-hidden rounded-lg bg-superficie-2", className)}>
      {/* El brillo va aparte: .animate-shimmer reemplaza el fondo */}
      <div className="absolute inset-0 animate-shimmer" />
    </div>
  );
}

/** Contenedor de esqueletos: avisa «Cargando…» a los lectores de pantalla */
function Cargando({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">Cargando…</span>
      {children}
    </div>
  );
}

/** Lista de personas o elementos: nombre, detalle y una acción a la derecha */
export function EsqueletoLista({ filas = 4, className }: { filas?: number; className?: string }) {
  return (
    <Cargando className={cn("divide-y divide-borde", className)}>
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-3">
          <div className="flex-1 space-y-2">
            <Esqueleto className="h-4 w-2/5" />
            <Esqueleto className="h-3 w-3/5" />
          </div>
          <Esqueleto className="h-9 w-20 rounded-xl" />
        </div>
      ))}
    </Cargando>
  );
}

/** Tarjetas de números (Resumen) */
export function EsqueletoMetricas({ cantidad = 4 }: { cantidad?: number }) {
  return (
    <Cargando className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className="tarjeta p-4 space-y-3">
          <Esqueleto className="h-3 w-1/2" />
          <Esqueleto className="h-7 w-1/3" />
          <Esqueleto className="h-3 w-3/4" />
        </div>
      ))}
    </Cargando>
  );
}

/** Tarjeta con título y unas líneas de texto */
export function EsqueletoTarjeta({ lineas = 3, className }: { lineas?: number; className?: string }) {
  return (
    <Cargando className={cn("tarjeta p-5 space-y-3", className)}>
      <Esqueleto className="h-4 w-1/3" />
      {Array.from({ length: lineas }, (_, i) => (
        <Esqueleto key={i} className={cn("h-3", i % 2 ? "w-4/5" : "w-full")} />
      ))}
    </Cargando>
  );
}

/** Tabla alumno × semana */
export function EsqueletoTabla({ filas = 6, columnas = 6 }: { filas?: number; columnas?: number }) {
  return (
    <Cargando className="tarjeta p-3 space-y-2">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="flex items-center gap-2">
          <Esqueleto className="h-9 w-36 shrink-0" />
          {Array.from({ length: columnas }, (_, j) => (
            <Esqueleto key={j} className="h-9 w-9 shrink-0" />
          ))}
        </div>
      ))}
    </Cargando>
  );
}

/** Algo no cargó: el motivo y un botón para intentarlo otra vez */
export function ErrorCarga({ mensaje, onReintentar }: { mensaje: string; onReintentar: () => void }) {
  return (
    <div role="alert" className="tarjeta p-5 text-center space-y-3 animate-fade-in">
      <p className="text-sm font-medium text-error">{mensaje}</p>
      <p className="text-xs text-texto-tenue">Revisa tu conexión e inténtalo otra vez.</p>
      <Boton variante="secundario" onClick={onReintentar}>
        Reintentar
      </Boton>
    </div>
  );
}

/** No hay nada que mostrar todavía: qué pasa y, si se puede, qué hacer */
export function EstadoVacio({
  titulo,
  texto,
  accion,
  icono = "○",
  className,
}: {
  titulo: string;
  texto?: ReactNode;
  /** Botón o enlace para resolverlo («Ir a Ciclo», «Limpiar búsqueda») */
  accion?: ReactNode;
  icono?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("py-8 px-4 text-center flex flex-col items-center gap-2", className)}>
      <span aria-hidden className="text-2xl text-texto-tenue">
        {icono}
      </span>
      <p className="text-sm font-medium text-texto">{titulo}</p>
      {texto && <p className="text-xs text-texto-tenue max-w-sm">{texto}</p>}
      {accion && <div className="mt-2">{accion}</div>}
    </div>
  );
}

export type TonoAviso = Exclude<TonoChip, "marca" | "neutro">;

/** Aviso en la página (resultado de una acción, advertencia), con «Cerrar» opcional */
export function Aviso({
  tono = "info",
  children,
  onCerrar,
  className,
}: {
  tono?: TonoAviso;
  children: ReactNode;
  onCerrar?: () => void;
  className?: string;
}) {
  return (
    <div
      role={tono === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2 rounded-xl border pl-3 pr-1 py-1 animate-fade-in", TONOS_CHIP[tono], className)}
    >
      <p className="flex-1 py-2 text-sm">{children}</p>
      {onCerrar && (
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar aviso"
          className="min-h-11 min-w-11 rounded-lg text-lg leading-none opacity-80 hover:opacity-100"
        >
          ×
        </button>
      )}
    </div>
  );
}
