import type { Metadata } from "next";
import Link from "next/link";
import { claseDeBoton } from "@/components/ui/clases";
import { LogoOvalo } from "@/components/ui/logo";

export const metadata: Metadata = {
  title: "Página no encontrada · Mi Misa PS",
};

/** Dirección que no existe: con la marca y un camino de vuelta */
export default function NoEncontrada() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-10">
      <div className="tarjeta p-6 max-w-sm w-full text-center space-y-4 animate-fade-in">
        <LogoOvalo className="h-14 mx-auto" />
        <h1 className="text-lg font-semibold text-texto">Esta página no existe</h1>
        <p className="text-sm text-texto-suave">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
        <div className="flex flex-col gap-2">
          <Link href="/alumno" className={claseDeBoton("primario")}>
            Ir a mi asistencia
          </Link>
          <Link href="/ayuda" className={claseDeBoton("secundario")}>
            Ver la ayuda
          </Link>
        </div>
      </div>
    </main>
  );
}
