"use client";

import { useState } from "react";
import { Boton, claseInput } from "@/components/ui/base";
import { Modal } from "@/components/ui/modal";

type Opcion = "justificar" | "sin-foto";

interface Props {
  alumno: string;
  semana: number;
  /** Si se puede marcar que asistió sin foto (no cuando hay una foto por revisar) */
  permiteSinFoto: boolean;
  onCerrar: () => void;
  onJustificar: (motivo: string) => Promise<void>;
  onSinFoto: (nota: string) => Promise<void>;
}

const TEXTOS: Record<Opcion, { boton: string; etiqueta: string; ejemplo: string; ayuda: string; obligatorio: boolean }> = {
  justificar: {
    boton: "Justificar",
    etiqueta: "Motivo",
    ejemplo: "Ej.: Estuvo enfermo, avisó su familia.",
    ayuda: "El alumno verá este motivo en su historial. La semana no cuenta como falta ni como asistencia.",
    obligatorio: true,
  },
  "sin-foto": {
    boton: "Marcar asistencia",
    etiqueta: "Nota",
    ejemplo: "Ej.: Sus padres no autorizan fotos; lo vi en misa.",
    ayuda: "La semana cuenta como asistencia, igual que una foto validada. El alumno verá la nota en su historial.",
    obligatorio: false,
  },
};

/**
 * Lo que el guía puede hacer con una semana sin foto validada: justificar la falta, o marcar que
 * asistió sin foto (por ejemplo, si sus padres no autorizan las fotos).
 */
export function ModalJustificar({ alumno, semana, permiteSinFoto, onCerrar, onJustificar, onSinFoto }: Props) {
  const [opcion, setOpcion] = useState<Opcion>("justificar");
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const t = TEXTOS[opcion];
  const valido = !t.obligatorio || texto.trim() !== "";

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido) return;
    setEnviando(true);
    await (opcion === "justificar" ? onJustificar : onSinFoto)(texto.trim());
    setEnviando(false);
  };

  return (
    <Modal titulo={opcion === "justificar" ? "Justificar falta" : "Asistió sin foto"} onCerrar={onCerrar} bloqueado={enviando}>
      <p className="mt-1 text-sm text-texto-suave">
        {alumno} · Semana {semana}
      </p>

      {permiteSinFoto && (
        <div role="radiogroup" aria-label="Qué hacer con esta semana" className="mt-4 grid grid-cols-2 gap-2">
          {(["justificar", "sin-foto"] as const).map((valor) => (
            <button
              key={valor}
              type="button"
              role="radio"
              aria-checked={opcion === valor}
              onClick={() => setOpcion(valor)}
              disabled={enviando}
              className={`min-h-11 px-3 rounded-xl border text-sm font-medium ${
                opcion === valor ? "bg-marca-solido text-white border-transparent" : "bg-superficie-2 text-texto-suave border-borde"
              }`}
            >
              {valor === "justificar" ? "Justificar falta" : "Asistió sin foto"}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={confirmar} className="mt-4">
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
          data-autofocus
          aria-describedby="texto-semana-ayuda"
          className={`${claseInput} resize-none`}
        />
        <p id="texto-semana-ayuda" className="mt-1 text-xs text-texto-tenue">
          {t.ayuda}
        </p>

        <div className="flex gap-3 mt-5">
          <Boton variante="secundario" onClick={onCerrar} disabled={enviando} className="flex-1">
            Cancelar
          </Boton>
          <Boton type="submit" disabled={!valido || enviando} className="flex-[2]">
            {enviando ? "Guardando…" : t.boton}
          </Boton>
        </div>
      </form>
    </Modal>
  );
}
