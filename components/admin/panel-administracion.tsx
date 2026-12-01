"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { PerfilStaff } from "@/lib/staff/revision";
import { claseElegido } from "@/components/ui/chip";
import { SeccionAlumnos } from "./seccion-alumnos";
import { SeccionCiclo } from "./seccion-ciclo";
import { SeccionComunidades } from "./seccion-comunidades";
import { SeccionMisas } from "./seccion-misas";
import { SeccionReportes } from "./seccion-reportes";
import { AvisoIntentos } from "./alerta-intentos";
import { SeccionResumen } from "./seccion-resumen";
import { SeccionStaff } from "./seccion-staff";

// Primero lo de todas las semanas; después de la raya, lo que se configura a inicio de año
const SECCIONES = [
  { id: "resumen", texto: "Resumen" },
  { id: "reportes", texto: "Reportes" },
  { id: "ciclo", texto: "Ciclo" },
  { id: "comunidades", texto: "Comunidades" },
  { id: "staff", texto: "Staff" },
  { id: "alumnos", texto: "Alumnos" },
  { id: "misas", texto: "Misas" },
] as const;

type Seccion = (typeof SECCIONES)[number]["id"];

/** Administración en pestañas (← → para moverse entre ellas); cada sección carga sus datos al abrirse */
export function PanelAdministracion({ perfil }: { perfil: PerfilStaff }) {
  const [seccion, setSeccion] = useState<Seccion>("resumen");
  const pestanas = useRef<Partial<Record<Seccion, HTMLButtonElement | null>>>({});

  // En el celular la barra se desliza: la pestaña elegida siempre queda a la vista
  useEffect(() => {
    pestanas.current[seccion]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [seccion]);

  const moverCon = (e: React.KeyboardEvent) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    const actual = SECCIONES.findIndex((s) => s.id === seccion);
    const siguiente = SECCIONES[(actual + paso + SECCIONES.length) % SECCIONES.length].id;
    setSeccion(siguiente);
    pestanas.current[siguiente]?.focus();
  };

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div role="tablist" aria-label="Secciones de administración" onKeyDown={moverCon} className="flex gap-1.5 overflow-x-auto pr-6 md:pr-0 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] md:[mask-image:none]"
      >
        {SECCIONES.map((s) => {
          const elegida = seccion === s.id;
          return (
            <Fragment key={s.id}>
              {s.id === "ciclo" && <span aria-hidden="true" className="self-center shrink-0 w-px h-6 mx-1 bg-borde" />}
              <button
                ref={(boton) => {
                  pestanas.current[s.id] = boton;
                }}
                id={`pestana-${s.id}`}
                role="tab"
                aria-selected={elegida}
                aria-controls={`seccion-${s.id}`}
                tabIndex={elegida ? 0 : -1}
                onClick={() => setSeccion(s.id)}
                className={`min-h-11 px-4 rounded-full border text-sm whitespace-nowrap transition-colors ${claseElegido(elegida)}`}
              >
                {s.texto}
              </button>
            </Fragment>
          );
        })}
      </div>

      <div role="tabpanel" id={`seccion-${seccion}`} aria-labelledby={`pestana-${seccion}`}>
        {seccion === "resumen" && (
          <>
            <AvisoIntentos />
            <SeccionResumen />
          </>
        )}
        {seccion === "ciclo" && <SeccionCiclo />}
        {seccion === "comunidades" && <SeccionComunidades onIrACiclo={() => setSeccion("ciclo")} />}
        {seccion === "staff" && <SeccionStaff perfil={perfil} />}
        {seccion === "alumnos" && <SeccionAlumnos onIrAComunidades={() => setSeccion("comunidades")} />}
        {seccion === "reportes" && <SeccionReportes perfil={perfil} />}
        {seccion === "misas" && <SeccionMisas />}
      </div>
    </div>
  );
}
