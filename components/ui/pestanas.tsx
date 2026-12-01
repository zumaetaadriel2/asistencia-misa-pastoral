"use client";

import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { claseElegido } from "./chip";

export interface Pestana<T extends string> {
  id: T;
  texto: string;
}

interface Props<T extends string> {
  pestanas: readonly Pestana<T>[];
  valor: T;
  onCambiar: (id: T) => void;
  /** Para lectores de pantalla: de qué son las pestañas */
  etiqueta: string;
  /** id del panel que controlan (role="tabpanel") */
  idPanel: string;
  className?: string;
}

/**
 * Pestañas en píldora (Mi comunidad, Catequesis): Tab entra a la elegida y ← → cambian.
 * El panel va aparte, con role="tabpanel", id={idPanel} y aria-labelledby={`pestana-${valor}`}.
 */
export function Pestanas<T extends string>({ pestanas, valor, onCambiar, etiqueta, idPanel, className }: Props<T>) {
  const botones = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});

  const teclear = (e: KeyboardEvent<HTMLDivElement>) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    const actual = pestanas.findIndex((p) => p.id === valor);
    const siguiente = pestanas[(actual + paso + pestanas.length) % pestanas.length].id;
    onCambiar(siguiente);
    botones.current[siguiente]?.focus();
  };

  return (
    <div role="tablist" aria-label={etiqueta} onKeyDown={teclear} className={cn("flex gap-1.5 overflow-x-auto", className)}>
      {pestanas.map((p) => {
        const elegida = p.id === valor;
        return (
          <button
            key={p.id}
            ref={(boton) => {
              botones.current[p.id] = boton;
            }}
            id={`pestana-${p.id}`}
            type="button"
            role="tab"
            aria-selected={elegida}
            aria-controls={idPanel}
            tabIndex={elegida ? 0 : -1}
            onClick={() => onCambiar(p.id)}
            className={cn(
              "min-h-11 px-4 rounded-full border text-sm whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/50",
              claseElegido(elegida)
            )}
          >
            {p.texto}
          </button>
        );
      })}
    </div>
  );
}
