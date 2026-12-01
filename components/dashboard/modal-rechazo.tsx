"use client";

import { useState } from "react";
import { MOTIVOS_RAPIDOS } from "@/lib/staff/motivos";
import { Boton, claseInput } from "@/components/ui/base";
import { ChipSeleccion } from "@/components/ui/chip";
import { Modal } from "@/components/ui/modal";

interface Props {
  alumnoNombre: string;
  onCerrar: () => void;
  onConfirmar: (motivo: string) => Promise<void>;
}

/**
 * Pide el motivo para rechazar una foto (el alumno lo verá en su historial). Los motivos más
 * comunes se eligen con un toque y se pueden editar: escribir en el celular es lento.
 * Renderízalo solo mientras se está rechazando.
 */
export function ModalRechazo({ alumnoNombre, onCerrar, onConfirmar }: Props) {
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motivo.trim()) return;
    setEnviando(true);
    await onConfirmar(motivo.trim());
    setEnviando(false);
  };

  return (
    <Modal titulo="Rechazar foto" onCerrar={onCerrar} bloqueado={enviando}>
      <p className="mt-1 text-sm text-texto-suave">{alumnoNombre}</p>

      <form onSubmit={confirmar} className="mt-4">
        <p id="motivos-rapidos" className="text-sm font-medium text-texto-suave mb-2">
          Motivo del rechazo <span className="text-error">*</span>
        </p>
        <div role="group" aria-labelledby="motivos-rapidos" className="flex flex-wrap gap-2 mb-3">
          {MOTIVOS_RAPIDOS.map((m) => (
            <ChipSeleccion key={m.corto} elegido={motivo === m.texto} onClick={() => setMotivo(m.texto)} disabled={enviando}>
              {m.corto}
            </ChipSeleccion>
          ))}
        </div>
        <label htmlFor="motivo-rechazo" className="sr-only">
          Motivo del rechazo
        </label>
        <textarea
          id="motivo-rechazo"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          placeholder="Elige un motivo o escríbelo."
          rows={3}
          required
          aria-describedby="motivo-rechazo-ayuda"
          className={`${claseInput} resize-none`}
        />
        <p id="motivo-rechazo-ayuda" className="mt-1 text-xs text-texto-tenue">
          El alumno verá este motivo y podrá enviar otra foto hasta el miércoles a las 11:59 p. m.
        </p>

        <div className="flex gap-3 mt-5">
          <Boton variante="secundario" onClick={onCerrar} disabled={enviando} className="flex-1">
            Cancelar
          </Boton>
          <Boton type="submit" variante="peligro" disabled={!motivo.trim() || enviando} className="flex-[2]">
            {enviando ? "Rechazando…" : "Confirmar rechazo"}
          </Boton>
        </div>
      </form>
    </Modal>
  );
}
