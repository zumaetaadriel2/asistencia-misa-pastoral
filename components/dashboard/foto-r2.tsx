"use client";

import { useState, type ImgHTMLAttributes } from "react";

/**
 * Foto de un alumno desde su URL firmada de R2. Si ya no está (la regla de ciclo de vida del bucket
 * la borra a los 365 días de subirla) o no carga, muestra un aviso en lugar de una imagen rota.
 *
 * Sin next/image a propósito: la URL vence en minutos y ninguna foto de menores debe pasar por el
 * optimizador de Vercel ni quedar en otra caché.
 */
export function FotoR2({ src, alt, className, ...resto }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  // Se recuerda qué URL falló: si llega otra (otra foto o una URL nueva), se vuelve a intentar
  const [fallo, setFallo] = useState<string | null>(null);

  if (fallo === src) {
    return (
      <div
        role="img"
        aria-label={`${alt ?? "Foto"}: no disponible`}
        className={`${className ?? ""} flex flex-col items-center justify-center gap-1 p-3 text-center bg-superficie-2`}
      >
        <span className="text-xs font-medium text-texto-suave">Foto no disponible</span>
        <span className="text-[11px] leading-tight text-texto-tenue">Las fotos se borran solas al año de subirlas.</span>
      </div>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} onError={() => setFallo(src)} {...resto} />;
}
