import type { EstadoSemana } from "@/lib/alumno/identificar";
import { ESTADOS, ESTADOS_CATEQUESIS, type EstadoCatequesisVista } from "@/lib/ui/estados";
import { Chip } from "@/components/ui/chip";

/** Cómo quedó una semana de misa, con el texto que ve el alumno (historial, panel y pantalla de éxito) */
export function EtiquetaEstado({ estado }: { estado: EstadoSemana }) {
  const { alumno, tono } = ESTADOS[estado];
  return (
    <Chip tono={tono} className="shrink-0">
      {alumno}
    </Chip>
  );
}

/** Cómo quedó una sesión de catequesis */
export function EtiquetaCatequesis({ estado }: { estado: EstadoCatequesisVista }) {
  const { texto, tono } = ESTADOS_CATEQUESIS[estado];
  return (
    <Chip tono={tono} className="shrink-0">
      {texto}
    </Chip>
  );
}
