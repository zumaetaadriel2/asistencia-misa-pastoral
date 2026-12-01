"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TonoChip = "marca" | "info" | "exito" | "aviso" | "error" | "neutro";

/**
 * Fondo tenue, borde y texto del tono. Fondo al 10 % (no al 15 % de lib/ui/estados.ts): así el texto
 * se lee con contraste ≥ 4.5:1 también sobre superficie-2 (lo comprueba lib/ui/contraste.test.ts).
 */
export const TONOS_CHIP: Record<TonoChip, string> = {
  marca: "bg-marca/10 border-marca/25 text-marca",
  info: "bg-info/10 border-info/25 text-info",
  exito: "bg-exito/10 border-exito/25 text-exito",
  aviso: "bg-aviso/10 border-aviso/25 text-aviso",
  error: "bg-error/10 border-error/25 text-error",
  neutro: "bg-superficie-2 border-borde text-texto-suave",
};

/** Etiqueta de estado o categoría (no se toca): «Guía», «Inactivo», «Ya está en el staff»… */
export function Chip({
  tono = "neutro",
  children,
  title,
  className,
}: {
  tono?: TonoChip;
  children: ReactNode;
  title?: string;
  className?: string;
}) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium whitespace-nowrap",
        TONOS_CHIP[tono],
        className
      )}
    >
      {children}
    </span>
  );
}

/** Clases de algo elegido o no: el mismo estilo en chips, selectores segmentados y pestañas */
export const claseElegido = (elegido: boolean) =>
  elegido
    ? "bg-marca-solido text-white border-transparent font-semibold"
    : "bg-superficie-2 border-borde text-texto-suave hover:text-texto";

/** Chip que se toca para elegir (filtros): queda marcado con aria-pressed */
export function ChipSeleccion({
  elegido,
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { elegido: boolean }) {
  return (
    <button
      type={type}
      aria-pressed={elegido}
      className={cn(
        "min-h-11 px-4 rounded-full border text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/50",
        claseElegido(elegido),
        className
      )}
      {...props}
    />
  );
}
