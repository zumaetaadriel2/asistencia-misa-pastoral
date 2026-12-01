"use client";

import type { AlumnoComunidad } from "@/lib/staff/comunidad";
import { Boton } from "@/components/ui/base";
import { Chip } from "@/components/ui/chip";
import { Modal } from "@/components/ui/modal";

interface Props {
  alumno: AlumnoComunidad;
  resumen: { porcentaje: number | null; asistio: number; faltas: number };
  onCerrar: () => void;
  onNuevoCodigo: () => void;
}

/** Al tocar un nombre en la matriz: su código, su asistencia y «Dar código nuevo» (fuera de la fila, para no tocarlo sin querer) */
export function ModalAlumno({ alumno, resumen, onCerrar, onNuevoCodigo }: Props) {
  return (
    <Modal titulo={alumno.nombre_completo} onCerrar={onCerrar}>
      {!alumno.activo && <Chip className="mt-2">De baja</Chip>}
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-borde bg-superficie-2 p-3">
          <dt className="text-xs text-texto-tenue">Código</dt>
          <dd className="mt-1 font-mono text-lg font-semibold tracking-widest text-marca">{alumno.codigo}</dd>
        </div>
        <div className="rounded-xl border border-borde bg-superficie-2 p-3">
          <dt className="text-xs text-texto-tenue">Asistencia</dt>
          <dd className="mt-1 text-lg font-semibold text-texto">
            {resumen.porcentaje === null ? "—" : `${resumen.porcentaje}%`}
            <span className="ml-1 text-xs font-normal text-texto-tenue">
              ({resumen.asistio} de {resumen.asistio + resumen.faltas})
            </span>
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-texto-tenue">
        Si perdió su código o alguien más lo conoce, dale uno nuevo: el actual deja de funcionar.
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Boton variante="secundario" onClick={onCerrar}>
          Cerrar
        </Boton>
        <Boton variante="peligro" onClick={onNuevoCodigo}>
          Dar código nuevo
        </Boton>
      </div>
    </Modal>
  );
}
