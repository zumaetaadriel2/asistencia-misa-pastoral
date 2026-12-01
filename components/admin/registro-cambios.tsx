"use client";

import { useEffect, useState } from "react";
import { mensajeDe } from "@/lib/staff/errores";
import { autorDe, describirAccion, FILAS_POR_PAGINA, obtenerRegistro, type FilaRegistro } from "@/lib/staff/registro";
import { formatearDiaHora } from "@/lib/utils/timeHelpers";
import { Boton, Mensaje, Tarjeta } from "@/components/ui/base";
import { EsqueletoLista, EstadoVacio } from "@/components/ui/estados-carga";

/** Administración → Reportes: quién cambió qué (alta y baja de staff y alumnos, códigos, ciclo, justificaciones…) */
export function RegistroCambios() {
  const [filas, setFilas] = useState<FilaRegistro[] | null>(null);
  const [hayMas, setHayMas] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const agregar = (nuevas: FilaRegistro[]) => {
    setFilas((actuales) => [...(actuales ?? []), ...nuevas]);
    setHayMas(nuevas.length === FILAS_POR_PAGINA);
  };

  useEffect(() => {
    let cancelado = false;
    obtenerRegistro()
      .then((nuevas) => {
        if (cancelado) return;
        setFilas(nuevas);
        setHayMas(nuevas.length === FILAS_POR_PAGINA);
      })
      .catch((e) => {
        if (!cancelado) setError(mensajeDe(e, "No se pudo cargar el registro."));
      });
    return () => {
      cancelado = true;
    };
  }, []);

  const verMas = async () => {
    if (!filas?.length) return;
    setCargando(true);
    try {
      agregar(await obtenerRegistro(filas[filas.length - 1].id));
    } catch (e) {
      setError(mensajeDe(e, "No se pudo cargar el registro."));
    } finally {
      setCargando(false);
    }
  };

  return (
    <Tarjeta
      titulo="Registro de cambios"
      descripcion="Quién dio de alta o de baja, cambió códigos, comunidades o el ciclo, y justificó faltas. Solo lo ven los administradores; los códigos nunca se guardan."
    >
      {error && <Mensaje mensaje={{ tipo: "error", texto: error }} />}
      {!filas && !error && <EsqueletoLista filas={3} />}
      {filas?.length === 0 && <EstadoVacio titulo="Todavía no hay cambios registrados" />}
      {filas && filas.length > 0 && (
        <ul className="divide-y divide-borde">
          {filas.map((fila) => (
            <li key={fila.id} className="py-2.5">
              <p className="text-sm text-texto">{describirAccion(fila)}</p>
              <p className="text-xs text-texto-tenue">
                {autorDe(fila)} · {formatearDiaHora(fila.creado_en)}
              </p>
            </li>
          ))}
        </ul>
      )}
      {hayMas && (
        <Boton variante="secundario" className="mt-3" onClick={verMas} disabled={cargando}>
          {cargando ? "Cargando…" : "Ver más"}
        </Boton>
      )}
    </Tarjeta>
  );
}
