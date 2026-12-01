"use client";

import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { claseElegido } from "./chip";

export interface OpcionSegmentada<T extends string> {
  valor: T;
  texto: string;
}

interface Props<T extends string> {
  opciones: readonly OpcionSegmentada<T>[];
  valor: T;
  onCambiar: (valor: T) => void;
  /** Para lectores de pantalla: qué se está eligiendo */
  etiqueta: string;
  deshabilitado?: boolean;
  /** Ocupa todo el ancho, con las opciones repartidas */
  completo?: boolean;
}

/**
 * Elegir una entre pocas opciones (2 a 4), como un interruptor de varias posiciones.
 * Se maneja como un grupo de radios: Tab entra al elegido y las flechas cambian la opción.
 */
export function SelectorSegmentado<T extends string>({
  opciones,
  valor,
  onCambiar,
  etiqueta,
  deshabilitado = false,
  completo = false,
}: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const actual = Math.max(
    0,
    opciones.findIndex((o) => o.valor === valor)
  );

  const teclear = (e: KeyboardEvent<HTMLDivElement>) => {
    const paso = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!paso || deshabilitado) return;
    e.preventDefault();
    const siguiente = (actual + paso + opciones.length) % opciones.length;
    onCambiar(opciones[siguiente].valor);
    refs.current[siguiente]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={etiqueta}
      onKeyDown={teclear}
      className={cn("inline-flex gap-1 p-1 rounded-xl bg-superficie-2 border border-borde", completo && "flex w-full")}
    >
      {opciones.map((opcion, i) => {
        const elegido = i === actual && opcion.valor === valor;
        return (
          <button
            key={opcion.valor}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={elegido}
            tabIndex={elegido ? 0 : -1}
            disabled={deshabilitado}
            onClick={() => onCambiar(opcion.valor)}
            className={cn(
              "min-h-11 px-3 rounded-lg border text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/50 disabled:opacity-50",
              completo && "flex-1",
              elegido ? claseElegido(true) : "border-transparent text-texto-suave hover:text-texto"
            )}
          >
            {opcion.texto}
          </button>
        );
      })}
    </div>
  );
}
