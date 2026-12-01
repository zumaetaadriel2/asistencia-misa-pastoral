"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Boton, claseDeBoton } from "@/components/ui/base";
import { LogoOvalo } from "@/components/ui/logo";

/** Error inesperado en una página: en vez de la pantalla genérica de Next, una con la marca y «Reintentar» */
export default function ErrorDePagina({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Solo en la consola del navegador: nunca datos del alumno ni del staff a otro servicio
    console.error(error);
  }, [error]);

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-10">
      <div role="alert" className="tarjeta p-6 max-w-sm w-full text-center space-y-4 animate-fade-in">
        <LogoOvalo className="h-14 mx-auto" />
        <h1 className="text-lg font-semibold text-texto">Algo salió mal</h1>
        <p className="text-sm text-texto-suave">
          No pudimos mostrar esta pantalla. Vuelve a intentarlo; si sigue pasando, revisa tu conexión o avisa a la pastoral.
        </p>
        <div className="flex flex-col gap-2">
          <Boton onClick={() => retry()}>Reintentar</Boton>
          <Link href="/" className={claseDeBoton("secundario")}>
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
