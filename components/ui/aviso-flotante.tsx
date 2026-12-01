"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/**
 * Aviso que flota abajo de la pantalla (encima del menú inferior y de la barra de acciones de
 * Revisión), sin empujar el contenido: «Validada: Ana · Deshacer». Renderízalo solo mientras se ve.
 * Va con un portal a <body>: dentro de un contenedor animado (transform) `fixed` no quedaría fijo.
 */
export function AvisoFlotante({ children, className }: { children: ReactNode; className?: string }) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-x-0 z-40 px-4 flex justify-center pointer-events-none bottom-[calc(9.5rem+env(safe-area-inset-bottom))] md:bottom-24 lg:bottom-6 print:hidden">
      <div
        role="status"
        className={cn("pointer-events-auto w-full max-w-sm tarjeta shadow-lg overflow-hidden animate-fade-in-scale", className)}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
