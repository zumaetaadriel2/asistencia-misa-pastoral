import { useMemo } from "react";
import { encode } from "uqr";

/** QR en SVG, siempre negro sobre blanco (también en tema oscuro) para que cualquier cámara lo lea */
export function CodigoQr({ texto, className }: { texto: string; className?: string }) {
  const { size, trazo } = useMemo(() => {
    // border: el margen blanco de 4 módulos que pide la norma
    const qr = encode(texto, { ecc: "M", border: 4 });
    const trazo = qr.data
      .flatMap((fila, y) => fila.map((negro, x) => (negro ? `M${x} ${y}h1v1h-1z` : "")))
      .join("");
    return { size: qr.size, trazo };
  }, [texto]);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" aria-hidden className={className}>
      <path fill="#fff" d={`M0 0h${size}v${size}h-${size}z`} />
      <path fill="#000" d={trazo} />
    </svg>
  );
}
