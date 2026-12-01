import { horaCorta, type DiaMisa } from "@/lib/misas/horarios";
import type { IglesiaPublica } from "@/lib/misas/iglesias";
import { marcarMisas, MINUTOS_PRONTO, momentoEnLima, textoFaltan } from "@/lib/misas/proxima";
import { enlaceComoLlegar, formatearDistancia } from "@/lib/misas/ubicacion";
import { formatearMesAnio } from "@/lib/utils/timeHelpers";
import { claseDeBoton } from "@/components/ui/base";
import { Chip } from "@/components/ui/chip";

interface Props {
  iglesia: IglesiaPublica;
  /** Distancia desde el alumno; null si no compartió su ubicación */
  km: number | null;
  ahora: Date;
  /** Minutos que faltan para su próxima misa (se muestra si empieza pronto) */
  minutos: number | null;
  /** Es «Mi parroquia» en este celular */
  esMiParroquia: boolean;
  onMiParroquia: () => void;
}

const NOMBRE_DIA: Record<DiaMisa, string> = { 6: "Sábado", 7: "Domingo" };

/** Una iglesia con sus misas del fin de semana: la próxima resaltada y las que ya pasaron en tenue */
export function TarjetaIglesia({ iglesia, km, ahora, minutos, esMiParroquia, onMiParroquia }: Props) {
  const misas = marcarMisas(iglesia.misas, ahora);
  const { dia: hoy } = momentoEnLima(ahora);
  const cuando = (dia: DiaMisa) => (dia === hoy ? " · hoy" : hoy === 6 && dia === 7 ? " · mañana" : "");

  return (
    <li className={`tarjeta p-4 ${esMiParroquia ? "border-marca/40" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {esMiParroquia && <p className="text-xs font-semibold text-marca">★ Mi parroquia</p>}
          <h2 className="text-base font-semibold text-texto break-words">{iglesia.nombre}</h2>
          <p className="text-xs text-texto-tenue">
            {iglesia.direccion && `${iglesia.direccion} · `}
            {iglesia.distrito}
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-1">
          {km !== null && <Chip tono="marca">a {formatearDistancia(km)}</Chip>}
          <button
            type="button"
            onClick={onMiParroquia}
            aria-pressed={esMiParroquia}
            aria-label={esMiParroquia ? `Quitar ${iglesia.nombre} como mi parroquia` : `Marcar ${iglesia.nombre} como mi parroquia`}
            title={esMiParroquia ? "Quitar como mi parroquia" : "Marcar como mi parroquia"}
            className={`min-h-11 min-w-11 rounded-xl text-xl leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/50 ${
              esMiParroquia ? "text-marca" : "text-texto-tenue hover:text-texto"
            }`}
          >
            {esMiParroquia ? "★" : "☆"}
          </button>
        </div>
      </div>
      {minutos !== null && minutos <= MINUTOS_PRONTO && (
        <p className="mt-1">
          <Chip tono="exito">{textoFaltan(minutos)}</Chip>
        </p>
      )}

      <div className="mt-3 space-y-2">
        {([6, 7] as DiaMisa[]).map((dia) => {
          const delDia = misas.filter((m) => m.dia === dia);
          if (delDia.length === 0) return null;
          return (
            <div key={dia}>
              <p className="text-xs font-medium text-texto-suave">
                {NOMBRE_DIA[dia]}
                {cuando(dia)}
              </p>
              <ul className="mt-1 flex flex-wrap gap-1.5" aria-label={`Misas del ${NOMBRE_DIA[dia].toLowerCase()}`}>
                {delDia.map((m) => (
                  <li
                    key={m.hora}
                    className={`px-2.5 py-1 rounded-lg border text-sm tabular-nums ${
                      m.proxima
                        ? "bg-marca-solido border-marca-solido text-white font-semibold"
                        : m.pasada
                          ? "bg-superficie-2 border-borde text-texto-tenue"
                          : "bg-superficie-2 border-borde text-texto"
                    }`}
                  >
                    {horaCorta(m.hora)}
                    {m.proxima && " · próxima"}
                    {m.pasada && <span className="sr-only"> (ya empezó)</span>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {iglesia.notas && <p className="mt-2 text-xs text-texto-suave break-words">{iglesia.notas}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={enlaceComoLlegar(iglesia)}
          target="_blank"
          rel="noopener noreferrer"
          className={claseDeBoton("primario", "pequeno")}
        >
          Cómo llegar
        </a>
        {iglesia.telefono && (
          <a href={`tel:${iglesia.telefono.replace(/[^\d+]/g, "")}`} className={claseDeBoton("secundario", "pequeno")}>
            Llamar
          </a>
        )}
      </div>

      {iglesia.verificado_en && (
        <p className="mt-2 text-xs text-texto-tenue">Horarios revisados en {formatearMesAnio(iglesia.verificado_en)}</p>
      )}
    </li>
  );
}
