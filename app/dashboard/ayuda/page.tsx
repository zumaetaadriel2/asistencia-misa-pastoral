"use client";

import Link from "next/link";
import { MarcoStaff } from "@/components/dashboard/marco-staff";
import { ContenidoGuias } from "@/components/ayuda/pagina-ayuda";
import { Boton, claseDeBoton } from "@/components/ui/base";

/** Ayuda para el staff sin salir del panel: mismo contenido que /ayuda#guias, con el menú a la vista */
export default function AyudaStaffPage() {
  return (
    <MarcoStaff titulo="Ayuda" requiere="lista">
      {() => (
        <div className="flex flex-col gap-4">
          <section className="tarjeta p-5 space-y-5 print:border-0 print:shadow-none print:p-0">
            <h2 className="text-lg font-bold text-texto print:text-black">Para guías: revisar y llevar la asistencia</h2>
            <ContenidoGuias />
          </section>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Boton variante="secundario" onClick={() => window.print()}>
              Imprimir o guardar PDF
            </Boton>
            {/* Para mostrarle a un alumno cómo se usa la app */}
            <Link href="/ayuda#alumnos" className={claseDeBoton("fantasma")}>
              Ver la guía de los alumnos
            </Link>
          </div>
          <p className="text-center text-xs text-texto-tenue print:hidden">
            ¿Dudas? Escribe a la pastoral:{" "}
            <a href="mailto:pastoral@ps.edu.pe" className="underline underline-offset-4">
              pastoral@ps.edu.pe
            </a>
          </p>
        </div>
      )}
    </MarcoStaff>
  );
}
