"use client";

import type { AlumnoComunidad } from "@/lib/staff/comunidad";
import { enlaceConCodigo } from "@/lib/alumno/enlace-codigo";
import { CodigoQr } from "@/components/ui/codigo-qr";
import { LogoOvalo } from "@/components/ui/logo";

interface Props {
  comunidad: string;
  alumnos: AlumnoComunidad[];
}

/**
 * Tarjetas con el código de cada alumno para recortar y repartir. El QR abre la app con el
 * código ya puesto: así no se escribe mal (30 errores desde un mismo WiFi lo bloquean 15 min).
 * No se ven en pantalla: solo aparecen al imprimir (window.print()).
 */
export function CodigosImprimibles({ comunidad, alumnos }: Props) {
  const origen = typeof window === "undefined" ? "" : window.location.origin;
  const direccion = `${origen.replace(/^https?:\/\//, "")}/alumno`;

  return (
    <section className="hidden print:grid grid-cols-2 gap-3 text-black">
      {alumnos
        .filter((alumno) => alumno.activo)
        .map((alumno) => (
          <article key={alumno.id} className="border border-dashed border-neutral-400 rounded-lg p-3 break-inside-avoid">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <LogoOvalo className="h-8" />
                  <p className="text-[10px] uppercase tracking-wider leading-tight text-neutral-500">
                    Mi Misa PS · {comunidad}
                  </p>
                </div>
                <p className="mt-1 text-sm font-semibold leading-tight">{alumno.nombre_completo}</p>
                <p className="mt-1 text-2xl font-mono font-bold tracking-[0.2em]">{alumno.codigo}</p>
              </div>
              <CodigoQr texto={enlaceConCodigo(origen, alumno.codigo)} className="shrink-0 w-28 h-28 -mt-1 -mr-1" />
            </div>
            <p className="text-[11px] text-neutral-600 leading-snug">
              <strong>Escanea el QR con la cámara</strong>, o entra a <strong className="break-words">{direccion}</strong> y
              escribe tu código. No compartas esta tarjeta.
            </p>
            <p className="mt-1 pt-1 border-t border-neutral-200 text-[11px] text-neutral-600 leading-snug">
              <strong>Instala la app:</strong> en Android, «Instalar»; en iPhone, en Safari, Compartir → «Agregar a Inicio»
              (te pide el código otra vez).
            </p>
          </article>
        ))}
    </section>
  );
}
