import { Esqueleto } from "@/components/ui/estados-carga";

/** Mientras se consulta la asistencia: la forma del panel (saludo, semana y secciones plegadas) */
export function EsqueletoPanelAlumno() {
  return (
    <main className="flex-1 flex flex-col max-w-md mx-auto w-full px-4 py-6 gap-3">
      <div role="status" aria-live="polite" className="flex flex-col gap-3">
        <span className="sr-only">Cargando tu asistencia…</span>
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-2 flex-1">
            <Esqueleto className="h-6 w-1/2" />
            <Esqueleto className="h-3 w-1/3" />
          </div>
          <Esqueleto className="h-9 w-20 rounded-xl" />
        </div>
        <div className="tarjeta p-5 space-y-4">
          <Esqueleto className="h-4 w-2/5" />
          <Esqueleto className="h-3 w-4/5" />
          <Esqueleto className="h-28 w-full rounded-xl" />
          <Esqueleto className="h-11 w-full rounded-xl" />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="tarjeta p-4">
            <Esqueleto className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </main>
  );
}
