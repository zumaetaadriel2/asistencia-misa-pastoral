"use client";

import { Suspense } from "react";
import { MarcoStaff } from "@/components/dashboard/marco-staff";
import { VistaCatequesis } from "@/components/catequesis/vista-catequesis";

export default function CatequesisPage() {
  return (
    <MarcoStaff titulo="Catequesis" ancho="ancho" requiere="lista">
      {(perfil) => (
        // useSearchParams (la sesión abierta va en la URL) necesita <Suspense>
        <Suspense>
          <VistaCatequesis perfil={perfil} />
        </Suspense>
      )}
    </MarcoStaff>
  );
}
