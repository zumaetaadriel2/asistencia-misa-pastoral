"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { PerfilStaff } from "@/lib/staff/revision";
import { SeccionResumen } from "@/components/admin/seccion-resumen";
import { Pestanas } from "@/components/ui/pestanas";
import { VistaComunidad } from "./vista-comunidad";

const PESTANAS = [
  { id: "resumen", texto: "Resumen" },
  { id: "asistencia", texto: "Asistencia" },
] as const;

type Pestana = (typeof PESTANAS)[number]["id"];

/**
 * Mi comunidad del guía: "Resumen" (cómo va su grupo y a quién buscar, solo de las comunidades
 * donde es guía) y "Asistencia" (la matriz). El admin tiene su Resumen en Administración, así
 * que va directo a la matriz. `?comunidad=ID` abre Asistencia en esa comunidad.
 * Va dentro de <Suspense> por useSearchParams.
 */
export function PestanasComunidad({ perfil }: { perfil: PerfilStaff }) {
  const router = useRouter();
  const pedida = useSearchParams().get("comunidad");
  const [pestana, setPestana] = useState<Pestana>(pedida ? "asistencia" : "resumen");

  if (perfil.rol === "admin") return <VistaComunidad perfil={perfil} />;

  const verComunidad = (id: number) => {
    router.replace(`/dashboard/comunidad?comunidad=${id}`, { scroll: false });
    setPestana("asistencia");
  };

  return (
    <div className="flex-1 flex flex-col gap-4">
      <Pestanas pestanas={PESTANAS} valor={pestana} onCambiar={setPestana} etiqueta="Mi comunidad" idPanel="panel-comunidad" className="print:hidden" />

      <div role="tabpanel" id="panel-comunidad" aria-labelledby={`pestana-${pestana}`} className="flex-1 flex flex-col">
        {pestana === "resumen" ? (
          <SeccionResumen alcance="guia" onVerComunidad={verComunidad} />
        ) : (
          <VistaComunidad perfil={perfil} />
        )}
      </div>
    </div>
  );
}
