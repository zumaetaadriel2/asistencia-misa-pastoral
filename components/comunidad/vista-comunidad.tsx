"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  justificarFalta,
  marcarAsistenciaSinFoto,
  obtenerAlumnos,
  obtenerMisComunidades,
  obtenerRegistros,
  regenerarCodigo,
  type AlumnoComunidad,
  type ComunidadStaff,
  type RegistroSemana,
} from "@/lib/staff/comunidad";
import { datosReporte } from "@/lib/staff/admin";
import { coincide } from "@/lib/staff/busqueda";
import { mensajeDe } from "@/lib/staff/errores";
import { resumirAlumno } from "@/lib/staff/estadisticas";
import { descargarExcel } from "@/lib/excel/libro";
import { aplicarRegistro, registroTrasAccion, type AccionSemana } from "@/lib/staff/matriz";
import { nombreArchivo, NOMBRE_PROGRAMA, tablaAsistencia } from "@/lib/staff/reporte";
import type { PerfilStaff } from "@/lib/staff/revision";
import { Buscador } from "@/components/ui/base";
import { useConfirmar } from "@/components/ui/confirmar";
import { Aviso, EsqueletoTabla, EstadoVacio, Esqueleto } from "@/components/ui/estados-carga";
import { MenuAcciones } from "@/components/ui/menu-acciones";
import { Select } from "@/components/ui/select";
import { CodigosImprimibles } from "./codigos-imprimibles";
import { MatrizAsistencia } from "./matriz-asistencia";
import { ModalAlumno } from "./modal-alumno";
import { ModalSemana } from "./modal-semana";

/**
 * Alumnos de una comunidad: asistencia semana a semana, códigos y justificaciones.
 * `?comunidad=ID` (desde el Resumen) abre esa comunidad; si no es una de las suyas, la primera.
 * Va dentro de <Suspense> por useSearchParams.
 */
export function VistaComunidad({ perfil }: { perfil: PerfilStaff }) {
  const pedida = Number(useSearchParams().get("comunidad")) || null;
  const [comunidades, setComunidades] = useState<ComunidadStaff[] | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  const [datos, setDatos] = useState<{
    clave: string;
    alumnos: AlumnoComunidad[];
    registros: RegistroSemana[];
  } | null>(null);
  const [semanaAbierta, setSemanaAbierta] = useState<{
    alumno: AlumnoComunidad;
    semana: number;
    registro: RegistroSemana | undefined;
  } | null>(null);
  const [alumnoAbierto, setAlumnoAbierto] = useState<AlumnoComunidad | null>(null);
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const { confirmar, dialogoConfirmar } = useConfirmar();

  const semanas = perfil.semana_reciente ?? 0;
  const comunidadId =
    elegida ?? comunidades?.find((c) => c.id === pedida)?.id ?? comunidades?.[0]?.id ?? null;
  const comunidad = comunidades?.find((c) => c.id === comunidadId) ?? null;
  // Al cambiar de comunidad se carga de nuevo; tras justificar solo cambia la celda
  const clave = String(comunidadId);

  useEffect(() => {
    let cancelado = false;
    obtenerMisComunidades(perfil)
      .then((lista) => {
        if (!cancelado) setComunidades(lista);
      })
      .catch((e) => {
        if (cancelado) return;
        setError(mensajeDe(e, "No se pudieron cargar tus comunidades."));
        setComunidades([]);
      });
    return () => {
      cancelado = true;
    };
  }, [perfil]);

  useEffect(() => {
    if (!comunidadId) return;
    let cancelado = false;
    Promise.all([obtenerAlumnos(comunidadId), obtenerRegistros(comunidadId)])
      .then(([alumnos, registros]) => {
        if (!cancelado) setDatos({ clave, alumnos, registros });
      })
      .catch((e) => {
        if (!cancelado) setError(mensajeDe(e, "No se pudo cargar la asistencia."));
      });
    return () => {
      cancelado = true;
    };
  }, [comunidadId, clave]);

  const nuevoCodigo = async (alumno: AlumnoComunidad) => {
    const seguro = await confirmar({
      titulo: `¿Dar un código nuevo a ${alumno.nombre_completo}?`,
      mensaje: "El código actual dejará de funcionar y tendrás que darle el nuevo.",
      aceptar: "Dar código nuevo",
      peligro: true,
    });
    if (!seguro) return;
    try {
      const codigo = await regenerarCodigo(alumno.id);
      setDatos((prev) =>
        prev && { ...prev, alumnos: prev.alumnos.map((a) => (a.id === alumno.id ? { ...a, codigo } : a)) }
      );
      setAlumnoAbierto(null);
      setAviso(`Nuevo código de ${alumno.nombre_completo}: ${codigo}`);
    } catch (e) {
      setError(mensajeDe(e, "No se pudo generar el código."));
    }
  };

  /** Guarda y actualiza solo esa celda: la tabla no se vacía ni pierde el scroll */
  const guardarSemana = async (accion: AccionSemana, texto: string) => {
    if (!semanaAbierta) return;
    const { alumno, semana } = semanaAbierta;
    try {
      if (accion === "justificar") await justificarFalta(alumno.id, semana, texto);
      else await marcarAsistenciaSinFoto(alumno.id, semana, texto);
      const nuevo = registroTrasAccion(alumno.id, semana, accion, texto);
      setDatos((prev) => prev && { ...prev, registros: aplicarRegistro(prev.registros, nuevo) });
      setAviso(
        accion === "justificar"
          ? `Semana ${semana} de ${alumno.nombre_completo}: justificada.`
          : `Semana ${semana} de ${alumno.nombre_completo}: asistió sin foto.`
      );
    } catch (e) {
      setError(mensajeDe(e, accion === "justificar" ? "No se pudo justificar." : "No se pudo marcar la asistencia."));
    } finally {
      setSemanaAbierta(null);
    }
  };

  const descargar = async () => {
    if (!comunidad) return;
    setDescargando(true);
    try {
      const { alumnos, registros } = await datosReporte(comunidad.id);
      await descargarExcel(`asistencia-${nombreArchivo(comunidad.nombre)}-semana-${semanas}.xlsx`, [
        tablaAsistencia(alumnos, registros, semanas),
      ]);
      setAviso("Excel descargado: búscalo en las descargas de tu celular o computadora.");
    } catch (e) {
      setError(mensajeDe(e, "No se pudo generar el reporte."));
    } finally {
      setDescargando(false);
    }
  };

  if (comunidades === null) {
    return (
      <div className="flex-1 flex flex-col gap-4">
        <Esqueleto className="h-11 w-full rounded-xl" />
        <EsqueletoTabla />
      </div>
    );
  }

  if (!comunidad) {
    return (
      <div className="tarjeta">
        <EstadoVacio
          titulo="No tienes comunidades asignadas"
          texto="En el ciclo activo todavía no estás en ninguna comunidad. Pide a un administrador que te asigne una."
        />
      </div>
    );
  }

  const listos = datos?.clave === clave ? datos : null;
  const alumnosVisibles = listos?.alumnos.filter((a) => coincide(busqueda, a.nombre_completo)) ?? [];
  const resumenDe = (alumno: AlumnoComunidad) =>
    resumirAlumno(
      new Map((listos?.registros ?? []).filter((r) => r.alumno_id === alumno.id).map((r) => [r.semana_numero, r.estado])),
      semanas
    );

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* ── Herramientas ── */}
      <div className="flex items-center gap-2 print:hidden">
        {comunidades.length > 1 ? (
          <Select
            value={comunidad.id}
            onChange={(e) => setElegida(Number(e.target.value))}
            aria-label="Comunidad"
            className="flex-1 min-w-0"
          >
            {comunidades.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} · {NOMBRE_PROGRAMA[c.programa]}
              </option>
            ))}
          </Select>
        ) : (
          <p className="flex-1 text-sm font-medium text-texto">
            {comunidad.nombre} <span className="font-normal text-texto-tenue">· {NOMBRE_PROGRAMA[comunidad.programa]}</span>
          </p>
        )}
        <MenuAcciones
          etiqueta="Exportar: imprimir códigos o descargar Excel"
          acciones={[
            { texto: "Imprimir códigos", onElegir: () => window.print(), deshabilitada: !listos },
            {
              texto: descargando ? "Generando Excel…" : "Descargar Excel",
              onElegir: descargar,
              deshabilitada: descargando || semanas < 1,
            },
          ]}
        />
      </div>

      {error && (
        <Aviso tono="error" onCerrar={() => setError("")} className="print:hidden">
          {error}
        </Aviso>
      )}
      {aviso && (
        <Aviso tono="exito" onCerrar={() => setAviso("")} className="print:hidden">
          {aviso}
        </Aviso>
      )}

      {/* ── Matriz ── */}
      {listos ? (
        <>
          <div className="print:hidden space-y-3">
            {listos.alumnos.length === 0 ? (
              <div className="tarjeta">
                <EstadoVacio
                  titulo="Esta comunidad todavía no tiene alumnos"
                  texto="Un administrador los agrega en Administración → Alumnos."
                />
              </div>
            ) : (
              <>
                <Buscador valor={busqueda} onCambiar={setBusqueda} />
                {alumnosVisibles.length === 0 ? (
                  <EstadoVacio titulo={`Ningún alumno coincide con «${busqueda}»`} />
                ) : (
                  <MatrizAsistencia
                    alumnos={alumnosVisibles}
                    registros={listos.registros}
                    semanas={semanas}
                    onSemana={(alumno, semana, registro) => setSemanaAbierta({ alumno, semana, registro })}
                    onAlumno={setAlumnoAbierto}
                  />
                )}
              </>
            )}
          </div>
          <CodigosImprimibles comunidad={comunidad.nombre} alumnos={listos.alumnos} />
        </>
      ) : (
        <EsqueletoTabla />
      )}

      {semanaAbierta && (
        <ModalSemana
          alumno={semanaAbierta.alumno.nombre_completo}
          semana={semanaAbierta.semana}
          estado={semanaAbierta.registro?.estado ?? "sin_registro"}
          motivo={semanaAbierta.registro?.motivo ?? null}
          onCerrar={() => setSemanaAbierta(null)}
          onGuardar={guardarSemana}
        />
      )}
      {alumnoAbierto && (
        <ModalAlumno
          alumno={listos?.alumnos.find((a) => a.id === alumnoAbierto.id) ?? alumnoAbierto}
          resumen={resumenDe(alumnoAbierto)}
          onCerrar={() => setAlumnoAbierto(null)}
          onNuevoCodigo={() => nuevoCodigo(alumnoAbierto)}
        />
      )}

      {dialogoConfirmar}
    </div>
  );
}
