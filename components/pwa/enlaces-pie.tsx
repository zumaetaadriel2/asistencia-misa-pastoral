"use client";

import Link from "next/link";
import { useAppInstalada } from "@/lib/pwa/instalacion";

const CLASE_ENLACE = "inline-flex items-center min-h-11 px-2 underline underline-offset-4 hover:text-texto-suave";

/**
 * Pie discreto "Ayuda · Cómo instalar · Privacidad" (lo de instalar se oculta si ya está instalada).
 * `sinAyuda`: donde la ayuda ya está en la pantalla (el panel del alumno la tiene plegada).
 */
export function EnlacesPie({ className = "", sinAyuda = false }: { className?: string; sinAyuda?: boolean }) {
  const instalada = useAppInstalada();

  return (
    <p className={`text-center text-xs text-texto-tenue print:hidden ${className}`}>
      {!sinAyuda && (
        <>
          <Link href="/ayuda" className={CLASE_ENLACE}>
            Ayuda
          </Link>
          <span aria-hidden="true">·</span>
        </>
      )}
      {instalada === false && (
        <>
          <Link href="/instalar" className={CLASE_ENLACE}>
            Cómo instalar
          </Link>
          <span aria-hidden="true">·</span>
        </>
      )}
      <Link href="/privacidad" className={CLASE_ENLACE}>
        Privacidad
      </Link>
    </p>
  );
}
