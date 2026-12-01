"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface AccionMenu {
  texto: string;
  onElegir: () => void;
  peligro?: boolean;
  deshabilitada?: boolean;
}

/**
 * Botón «⋯» con las acciones secundarias de una fila (cambiar rol, desactivar…), para que
 * no compitan con la principal. Se cierra con Escape, tocando fuera o al elegir; las flechas
 * recorren las opciones.
 */
export function MenuAcciones({ etiqueta, acciones }: { etiqueta: string; acciones: AccionMenu[] }) {
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const idMenu = useId();

  useEffect(() => {
    if (!abierto) return;
    // Al abrir, el foco va a la primera opción disponible
    contenedor.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus();
    const fuera = (e: PointerEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("pointerdown", fuera);
    return () => document.removeEventListener("pointerdown", fuera);
  }, [abierto]);

  const cerrar = () => {
    setAbierto(false);
    boton.current?.focus();
  };

  const teclear = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      cerrar();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const opciones = [...(contenedor.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [])];
    const actual = opciones.indexOf(document.activeElement as HTMLButtonElement);
    const siguiente = (actual + (e.key === "ArrowDown" ? 1 : -1) + opciones.length) % opciones.length;
    opciones[siguiente]?.focus();
  };

  return (
    <div ref={contenedor} className="relative" onKeyDown={abierto ? teclear : undefined}>
      <button
        ref={boton}
        type="button"
        aria-label={etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={abierto ? idMenu : undefined}
        onClick={() => setAbierto((a) => !a)}
        className="min-h-11 min-w-11 rounded-xl text-xl leading-none text-texto-suave hover:text-texto hover:bg-superficie-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/50"
      >
        ⋯
      </button>
      {abierto && (
        <div
          id={idMenu}
          role="menu"
          aria-label={etiqueta}
          className="absolute right-0 top-full mt-1 z-30 min-w-52 tarjeta p-1 shadow-lg animate-fade-in-scale"
        >
          {acciones.map((accion) => (
            <button
              key={accion.texto}
              type="button"
              role="menuitem"
              disabled={accion.deshabilitada}
              onClick={() => {
                cerrar();
                accion.onElegir();
              }}
              className={cn(
                "w-full min-h-11 px-3 rounded-lg text-left text-sm focus-visible:outline-none focus-visible:bg-superficie-2 hover:bg-superficie-2 disabled:opacity-40 disabled:cursor-not-allowed",
                accion.peligro ? "text-error" : "text-texto"
              )}
            >
              {accion.texto}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
