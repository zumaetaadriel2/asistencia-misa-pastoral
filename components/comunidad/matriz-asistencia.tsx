"use client";

import type { AlumnoComunidad, RegistroSemana } from "@/lib/staff/comunidad";
import { resumirAlumno } from "@/lib/staff/estadisticas";
import { ESTADOS, type EstadoSemana } from "@/lib/ui/estados";
import { Chip } from "@/components/ui/chip";

interface Props {
  alumnos: AlumnoComunidad[];
  registros: RegistroSemana[];
  /** Semanas transcurridas del ciclo (1..semanas) */
  semanas: number;
  /** Tocar una celda: ver el detalle de esa semana (y justificar o marcar asistencia) */
  onSemana: (alumno: AlumnoComunidad, semana: number, registro: RegistroSemana | undefined) => void;
  /** Tocar el nombre: su código, su asistencia y «Dar código nuevo» */
  onAlumno: (alumno: AlumnoComunidad) => void;
}

const CLASE_CELDA = "w-11 h-11 rounded-lg inline-flex items-center justify-center text-sm font-bold border";

/** Tabla alumno × semana (la más reciente primero) con su porcentaje de asistencia */
export function MatrizAsistencia({ alumnos, registros, semanas, onSemana, onAlumno }: Props) {
  const porAlumno = new Map<number, Map<number, RegistroSemana>>();
  for (const registro of registros) {
    const semanasAlumno = porAlumno.get(registro.alumno_id) ?? new Map<number, RegistroSemana>();
    semanasAlumno.set(registro.semana_numero, registro);
    porAlumno.set(registro.alumno_id, semanasAlumno);
  }
  const columnas = Array.from({ length: semanas }, (_, i) => semanas - i);

  return (
    <div className="space-y-2">
      <details className="group text-xs text-texto-suave">
        <summary className="inline-flex items-center gap-1 min-h-11 cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="transition-transform group-open:rotate-90">›</span>
          Qué significa cada símbolo
        </summary>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 pb-2" aria-label="Leyenda">
          {(Object.keys(ESTADOS) as EstadoSemana[]).map((estado) => (
            <li key={estado} className="inline-flex items-center gap-1.5">
              <span className={`inline-flex w-6 h-6 rounded border items-center justify-center font-bold ${ESTADOS[estado].clases}`}>
                {ESTADOS[estado].simbolo}
              </span>
              {ESTADOS[estado].staff}
            </li>
          ))}
        </ul>
        <p className="pb-2 text-texto-tenue">
          Toca una semana para ver su detalle, justificarla o marcar que asistió sin foto. El porcentaje no cuenta las
          justificadas ni las fotos en revisión.
        </p>
      </details>

      <div className="tarjeta overflow-x-auto">
        <table className="w-full text-sm border-separate border-spacing-0">
          <thead>
            <tr className="text-xs text-texto-suave">
              <th className="sticky left-0 z-10 bg-superficie text-left font-medium px-3 py-2.5 border-b border-borde">
                Alumno
              </th>
              <th className="hidden sm:table-cell font-medium px-2 py-2.5 border-b border-borde whitespace-nowrap">Asistencia</th>
              {columnas.map((semana) => (
                <th key={semana} scope="col" className="font-medium px-1 py-2.5 border-b border-borde whitespace-nowrap">
                  S{semana}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alumnos.map((alumno) => {
              const registrosAlumno = porAlumno.get(alumno.id) ?? new Map<number, RegistroSemana>();
              const resumen = resumirAlumno(
                new Map([...registrosAlumno].map(([semana, r]) => [semana, r.estado])),
                semanas
              );
              const porcentaje = resumen.porcentaje === null ? "—" : `${resumen.porcentaje}%`;
              return (
                <tr key={alumno.id}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-superficie text-left font-normal px-2 py-1 border-b border-borde min-w-28 max-w-32 sm:min-w-48 sm:max-w-none"
                  >
                    <button
                      type="button"
                      onClick={() => onAlumno(alumno)}
                      aria-label={`${alumno.nombre_completo}: código y asistencia`}
                      className="w-full min-h-11 px-1 rounded-lg text-left hover:bg-superficie-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/60"
                    >
                      <span className={`block leading-tight ${alumno.activo ? "text-texto" : "text-texto-tenue"}`}>
                        {alumno.nombre_completo}
                      </span>
                      <span className="flex flex-wrap items-center gap-1 mt-0.5">
                        {/* En el celular el porcentaje va bajo el nombre, para que quepan más semanas */}
                        <span className="sm:hidden text-xs font-semibold text-texto-suave">{porcentaje}</span>
                        {!alumno.activo && <Chip>De baja</Chip>}
                      </span>
                    </button>
                  </th>
                  <td className="hidden sm:table-cell px-2 py-2 border-b border-borde text-center whitespace-nowrap">
                    <span className="text-texto font-semibold">{porcentaje}</span>
                    <span className="block text-xs text-texto-tenue">
                      {resumen.asistio}/{resumen.asistio + resumen.faltas}
                    </span>
                  </td>
                  {columnas.map((semana) => {
                    const registro = registrosAlumno.get(semana);
                    const estado: EstadoSemana = registro?.estado ?? "sin_registro";
                    const celda = ESTADOS[estado];
                    const titulo = `Semana ${semana}: ${celda.staff}${registro?.motivo ? ` — ${registro.motivo}` : ""}`;
                    return (
                      <td key={semana} className="px-1 py-2 border-b border-borde text-center">
                        <button
                          type="button"
                          onClick={() => onSemana(alumno, semana, registro)}
                          title={titulo}
                          aria-label={`${alumno.nombre_completo}, ${titulo}. Ver detalle`}
                          className={`${CLASE_CELDA} ${celda.clases} hover:ring-2 hover:ring-info/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/60`}
                        >
                          {celda.simbolo}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
