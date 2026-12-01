"use client";

import { useState } from "react";
import { accionesDeSemana, type AccionSemana } from "@/lib/staff/matriz";
import { ESTADOS, type EstadoSemana } from "@/lib/ui/estados";
import { Boton, claseInput } from "@/components/ui/base";
import { Modal } from "@/components/ui/modal";
import { SelectorSegmentado } from "@/components/ui/selector-segmentado";

interface Props {
  alumno: string;
  semana: number;
  estado: EstadoSemana;
  motivo: string | null;
  onCerrar: () => void;
  /** Guarda la acción; la ventana se cierra cuando termina */
  onGuardar: (accion: AccionSemana, texto: string) => Promise<void>;
}

const TEXTOS: Record<AccionSemana, { opcion: string; boton: string; etiqueta: string; ejemplo: string; ayuda: string; obligatorio: boolean }> = {
  justificar: {
    opcion: "Justificar falta",
    boton: "Justificar",
    etiqueta: "Motivo",
    ejemplo: "Ej.: Estuvo enfermo, avisó su familia.",
    ayuda: "El alumno verá este motivo. La semana no cuenta como falta ni como asistencia.",
    obligatorio: true,
  },
  "sin-foto": {
    opcion: "Asistió sin foto",
    boton: "Marcar asistencia",
    etiqueta: "Nota",
    ejemplo: "Ej.: Sus padres no autorizan fotos; lo vi en misa.",
    ayuda: "Cuenta como asistencia, igual que una foto validada. El alumno verá la nota.",
    obligatorio: false,
  },
};

/**
 * Lo que pasó esa semana (estado y motivo, que en el celular no se ven en la tabla) y, si se
 * puede, justificar la falta o marcar que asistió sin foto.
 */
export function ModalSemana({ alumno, semana, estado, motivo, onCerrar, onGuardar }: Props) {
  const permite = accionesDeSemana(estado);
  const opciones = (["justificar", "sin-foto"] as const)
    .filter((a) => (a === "justificar" ? permite.justificar : permite.sinFoto))
    .map((a) => ({ valor: a, texto: TEXTOS[a].opcion }));
  const [accion, setAccion] = useState<AccionSemana>(opciones[0]?.valor ?? "justificar");
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const t = TEXTOS[accion];
  const valido = !t.obligatorio || texto.trim() !== "";
  const info = ESTADOS[estado];

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido) return;
    setEnviando(true);
    await onGuardar(accion, texto);
    setEnviando(false);
  };

  return (
    <Modal titulo={`Semana ${semana}`} onCerrar={onCerrar} bloqueado={enviando}>
      <p className="mt-1 text-sm text-texto-suave">{alumno}</p>

      <div className="mt-3 flex items-start gap-3 rounded-xl border border-borde bg-superficie-2 p-3">
        <span className={`inline-flex shrink-0 w-9 h-9 rounded-lg border items-center justify-center text-sm font-bold ${info.clases}`}>
          {info.simbolo}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-texto">{info.staff}</p>
          {motivo && <p className="text-xs text-texto-suave break-words">{motivo}</p>}
          {estado === "pendiente" && <p className="text-xs text-texto-tenue">Valídala o recházala en Revisión.</p>}
        </div>
      </div>

      {opciones.length === 0 ? (
        <div className="mt-5 flex justify-end">
          <Boton variante="secundario" onClick={onCerrar}>
            Cerrar
          </Boton>
        </div>
      ) : (
        <form onSubmit={confirmar} className="mt-4 space-y-3">
          {opciones.length > 1 && (
            <SelectorSegmentado opciones={opciones} valor={accion} onCambiar={setAccion} etiqueta="Qué hacer con esta semana" completo deshabilitado={enviando} />
          )}
          <div>
            <label htmlFor="texto-semana" className="block text-sm font-medium text-texto-suave mb-1.5">
              {t.etiqueta} {t.obligatorio ? <span className="text-info">*</span> : <span className="text-texto-tenue">(opcional)</span>}
            </label>
            <textarea
              id="texto-semana"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={t.ejemplo}
              rows={3}
              required={t.obligatorio}
              aria-describedby="texto-semana-ayuda"
              className={`${claseInput} resize-none`}
            />
            <p id="texto-semana-ayuda" className="mt-1 text-xs text-texto-tenue">
              {t.ayuda}
            </p>
          </div>
          <div className="flex gap-3 pt-2">
            <Boton variante="secundario" onClick={onCerrar} disabled={enviando} className="flex-1">
              Cancelar
            </Boton>
            <Boton type="submit" disabled={!valido || enviando} className="flex-[2]">
              {enviando ? "Guardando…" : t.boton}
            </Boton>
          </div>
        </form>
      )}
    </Modal>
  );
}
