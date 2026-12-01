import { LogoOvalo } from "./logo";

/**
 * Pantalla completa mientras la app decide a dónde ir o carga el panel: el logo con un latido
 * suave en vez de un círculo girando (sin latido con «reducir movimiento»).
 */
export function PantallaCarga({ texto }: { texto?: string }) {
  return (
    <main className="flex-1 flex items-center justify-center px-4">
      <div role="status" aria-live="polite" className="flex flex-col items-center gap-4 animate-fade-in">
        <LogoOvalo className="h-20 motion-safe:animate-pulse" />
        <div className="h-1 w-24 overflow-hidden rounded-full bg-superficie-2" aria-hidden>
          <div className="h-full w-1/3 rounded-full bg-marca-solido motion-safe:animate-[carga_1.2s_ease-in-out_infinite]" />
        </div>
        <p className={texto ? "text-sm text-texto-tenue" : "sr-only"}>{texto ?? "Cargando…"}</p>
      </div>
    </main>
  );
}
