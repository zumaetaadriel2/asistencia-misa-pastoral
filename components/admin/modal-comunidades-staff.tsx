"use client";

import { useState } from "react";
import type { Comunidad, MiembroStaff } from "@/lib/staff/admin";
import { comunidadesPorPrograma } from "@/lib/staff/asignaciones";
import type { FuncionComunidad } from "@/lib/staff/catequesis";
import { NOMBRE_PROGRAMA } from "@/lib/staff/reporte";
import { Boton } from "@/components/ui/base";
import { EstadoVacio } from "@/components/ui/estados-carga";
import { Modal } from "@/components/ui/modal";
import { SelectorSegmentado } from "@/components/ui/selector-segmentado";

type Valor = "ninguna" | FuncionComunidad;
type EstadoFila = "guardando" | "guardado" | "error";

const OPCIONES = [
  { valor: "ninguna", texto: "—" },
  { valor: "guia", texto: "Guía" },
  { valor: "catequista", texto: "Catequista" },
] as const;

interface Props {
  miembro: MiembroStaff;
  comunidades: Comunidad[];
  onCerrar: () => void;
  /** Guarda el cambio (pide confirmación si hace falta). true si quedó guardado, false si se canceló o falló */
  onCambiar: (comunidad: Comunidad, nueva: FuncionComunidad | null) => Promise<boolean>;
}

/**
 * Dónde está una persona y con qué función: cada comunidad con «— / Guía / Catequista».
 * Cada cambio se guarda al instante, como antes con los chips.
 */
export function ModalComunidadesStaff({ miembro, comunidades, onCerrar, onCambiar }: Props) {
  const [estados, setEstados] = useState<Record<number, EstadoFila>>({});
  const grupos = comunidadesPorPrograma(comunidades);

  const cambiar = async (comunidad: Comunidad, valor: Valor) => {
    setEstados((e) => ({ ...e, [comunidad.id]: "guardando" }));
    const ok = await onCambiar(comunidad, valor === "ninguna" ? null : valor);
    setEstados((e) => {
      const siguiente = { ...e };
      if (ok) siguiente[comunidad.id] = "guardado";
      else delete siguiente[comunidad.id];
      return siguiente;
    });
  };

  return (
    <Modal titulo={`Comunidades de ${miembro.nombre}`} onCerrar={onCerrar} tamano="lg">
      <p className="mt-1 text-xs text-texto-tenue">
        <strong className="font-medium text-texto-suave">Guía:</strong> revisa fotos, ve la asistencia y los códigos, y pasa
        lista. <strong className="font-medium text-texto-suave">Catequista:</strong> solo pasa lista.
      </p>

      {grupos.length === 0 && (
        <EstadoVacio titulo="No hay comunidades activas" texto="Créalas en la pestaña Comunidades del ciclo activo." />
      )}

      {grupos.map((grupo) => (
        <section key={grupo.programa} className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-texto-suave">{NOMBRE_PROGRAMA[grupo.programa]}</h3>
          <ul className="mt-1 divide-y divide-borde">
            {grupo.comunidades.map((comunidad) => {
              const valor: Valor = miembro.funciones[comunidad.id] ?? "ninguna";
              const estado = estados[comunidad.id];
              return (
                <li key={comunidad.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm text-texto">{comunidad.nombre}</p>
                    <p aria-live="polite" className="text-xs text-texto-tenue min-h-4">
                      {estado === "guardando" ? "Guardando…" : estado === "guardado" ? "✓ Guardado" : ""}
                    </p>
                  </div>
                  <SelectorSegmentado
                    opciones={OPCIONES}
                    valor={valor}
                    onCambiar={(nuevo) => nuevo !== valor && cambiar(comunidad, nuevo)}
                    etiqueta={`${miembro.nombre} en ${comunidad.nombre}`}
                    deshabilitado={estado === "guardando"}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="mt-6 flex justify-end">
        <Boton onClick={onCerrar}>Listo</Boton>
      </div>
    </Modal>
  );
}
