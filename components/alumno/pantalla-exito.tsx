"use client";

import { Boton } from "@/components/ui/base";
import { useEnfocarAlAparecer } from "@/components/ui/enfoque";
import { formatearDiaHora } from "@/lib/utils/timeHelpers";
import { EtiquetaEstado } from "./etiqueta-estado";

interface Props {
  semana: number;
  /** Hasta cuándo puede reenviar si se la rechazan; null si el formulario está forzado a mano */
  cierreReenvio: string | null;
  onVolver: () => void;
}

/** Confirmación tras enviar la foto: corta, porque ya sabe quién es y en qué comunidad está */
export function PantallaExito({ semana, cierreReenvio, onVolver }: Props) {
  const titulo = useEnfocarAlAparecer<HTMLHeadingElement>();

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-8">
      <div className="max-w-sm w-full text-center animate-fade-in">
        {/* Ícono de éxito (el halo se apaga con «reducir movimiento») */}
        <div className="relative w-24 h-24 mx-auto mb-6" aria-hidden="true">
          <div className="absolute inset-0 rounded-full bg-exito/10 animate-pulse-glow" style={{ animationDuration: "2.5s" }} />
          <div className="absolute inset-3 rounded-full bg-exito/15 border border-exito/25 flex items-center justify-center animate-fade-in-scale">
            <svg className="w-10 h-10 text-exito" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          </div>
        </div>

        <h1 ref={titulo} tabIndex={-1} className="text-2xl font-bold text-texto focus:outline-none">
          ¡Foto enviada!
        </h1>
        <p className="mt-3 flex items-center justify-center gap-2 text-sm text-texto-suave">
          Semana {semana} <EtiquetaEstado estado="pendiente" />
        </p>
        <p className="mt-3 text-sm text-texto-suave">Tu guía la revisará en los próximos días.</p>
        {cierreReenvio && (
          <p className="mt-2 text-xs text-texto-tenue">
            Si la rechaza, verás el motivo aquí y podrás enviar otra hasta el {formatearDiaHora(cierreReenvio)}.
          </p>
        )}

        <Boton onClick={onVolver} className="mt-8 w-full">
          Ver mi semana
        </Boton>
      </div>
    </main>
  );
}
