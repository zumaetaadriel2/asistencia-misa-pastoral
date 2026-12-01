"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { crearEvento, crearSesion, sesionesDeComunidad, type SesionCatequesis } from "@/lib/staff/catequesis";
import { obtenerComunidadesVisibles, type ComunidadStaff } from "@/lib/staff/comunidad";
import { mensajeDe } from "@/lib/staff/errores";
import type { PerfilStaff } from "@/lib/staff/revision";
import { ESTADOS_CATEQUESIS } from "@/lib/ui/estados";
import { formatearFecha } from "@/lib/utils/timeHelpers";
import { Boton } from "@/components/ui/base";
import { Aviso, Esqueleto, EsqueletoLista, EstadoVacio } from "@/components/ui/estados-carga";
import { Pestanas } from "@/components/ui/pestanas";
import { Select } from "@/components/ui/select";
import { ModalEvento } from "./modal-evento";
import { ModalSesion } from "./modal-sesion";
import { PasarLista } from "./pasar-lista";
import { ResumenCatequesis } from "./resumen-catequesis";

import { NOMBRE_PROGRAMA } from "@/lib/staff/reporte";

const PESTANAS = [
  { id: "sesiones", texto: "Pasar lista" },
  { id: "resumen", texto: "Resumen" },
] as const;

type Pestana = (typeof PESTANAS)[number]["id"];

/**
 * Catequesis de una comunidad: sus sesiones, pasar lista y el resumen. La sesión abierta va en la
 * URL (`?sesion=ID`): así el botón atrás del celular vuelve a la lista en vez de salir de la app.
 * Va dentro de <Suspense> por useSearchParams.
 */
export function VistaCatequesis({ perfil }: { perfil: PerfilStaff }) {
  const esAdmin = perfil.rol === "admin";
  const [comunidades, setComunidades] = useState<ComunidadStaff[] | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  const [pestana, setPestana] = useState<Pestana>("sesiones");
  const router = useRouter();
  const abierta = Number(useSearchParams().get("sesion")) || null;
  // Si la sesión se abrió desde aquí, «Volver» es ir atrás; si llegó con el enlace, se reemplaza
  const abrioAqui = useRef(false);
  const [datos, setDatos] = useState<{ comunidadId: number; sesiones: SesionCatequesis[] } | null>(null);
  const [creando, setCreando] = useState(false);
  const [creandoEvento, setCreandoEvento] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const comunidadId = elegida ?? comunidades?.[0]?.id ?? null;
  const comunidad = comunidades?.find((c) => c.id === comunidadId) ?? null;
  const nombreComunidad = comunidad ? `${comunidad.nombre} · ${NOMBRE_PROGRAMA[comunidad.programa]}` : "";

  useEffect(() => {
    let cancelado = false;
    obtenerComunidadesVisibles()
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
  }, []);

  useEffect(() => {
    if (!comunidadId) return;
    let cancelado = false;
    sesionesDeComunidad(comunidadId)
      .then((sesiones) => {
        if (!cancelado) setDatos({ comunidadId, sesiones });
      })
      .catch((e) => {
        if (!cancelado) setError(mensajeDe(e, "No se pudieron cargar las sesiones."));
      });
    return () => {
      cancelado = true;
    };
  }, [comunidadId]);

  const recargar = async () => {
    if (!comunidadId) return;
    setDatos({ comunidadId, sesiones: await sesionesDeComunidad(comunidadId) });
  };

  const abrir = (id: number) => {
    abrioAqui.current = true;
    router.push(`/dashboard/catequesis?sesion=${id}`, { scroll: false });
  };

  const cerrarSesion = () => {
    if (abrioAqui.current) {
      abrioAqui.current = false;
      router.back();
    } else {
      router.replace("/dashboard/catequesis", { scroll: false });
    }
  };

  // Al volver a la lista (con «Volver» o con el botón atrás), los conteos se actualizan
  const anterior = useRef(abierta);
  useEffect(() => {
    const venia = anterior.current;
    anterior.current = abierta;
    if (venia === null || abierta !== null || !comunidadId) return;
    sesionesDeComunidad(comunidadId)
      .then((sesiones) => setDatos({ comunidadId, sesiones }))
      .catch((e) => setError(mensajeDe(e, "No se pudieron cargar las sesiones.")));
  }, [abierta, comunidadId]);

  const cambiarComunidad = (id: number) => {
    setElegida(id);
    if (abierta) cerrarSesion();
    setError("");
    setAviso("");
  };

  if (comunidades === null) {
    return (
      <div className="flex-1 flex flex-col gap-4">
        <Esqueleto className="h-11 w-full rounded-xl" />
        <EsqueletoLista filas={3} />
      </div>
    );
  }

  if (!comunidad) {
    return (
      <div className="tarjeta">
        <EstadoVacio
          titulo={error || "No tienes comunidades asignadas"}
          texto={error ? undefined : "En el ciclo activo todavía no estás en ninguna comunidad. Pide a un administrador que te asigne una."}
        />
      </div>
    );
  }

  const sesiones = datos?.comunidadId === comunidad.id ? datos.sesiones : null;
  const sesionAbierta = sesiones?.find((s) => s.id === abierta) ?? null;

  if (sesionAbierta) {
    return (
      <PasarLista
        key={sesionAbierta.id}
        sesion={sesionAbierta}
        comunidad={nombreComunidad}
        puedeBorrar={esAdmin || sesionAbierta.creada_por === perfil.id}
        onVolver={cerrarSesion}
        onEditada={recargar}
        onBorrada={() => {
          setAviso(`Se borró «${sesionAbierta.titulo}» del ${formatearFecha(sesionAbierta.fecha)}.`);
          cerrarSesion();
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* ── Comunidad ── */}
      {comunidades.length > 1 ? (
        <Select value={comunidad.id} onChange={(e) => cambiarComunidad(Number(e.target.value))} aria-label="Comunidad">
          {comunidades.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre} · {NOMBRE_PROGRAMA[c.programa]}
            </option>
          ))}
        </Select>
      ) : (
        <p className="text-sm font-medium text-texto">{nombreComunidad}</p>
      )}

      {/* ── Pestañas (← → para cambiar) ── */}
      <Pestanas pestanas={PESTANAS} valor={pestana} onCambiar={setPestana} etiqueta="Catequesis" idPanel="panel-catequesis" />

      {error && (
        <Aviso tono="error" onCerrar={() => setError("")}>
          {error}
        </Aviso>
      )}
      {aviso && (
        <Aviso tono="exito" onCerrar={() => setAviso("")}>
          {aviso}
        </Aviso>
      )}

      <div role="tabpanel" id="panel-catequesis" aria-labelledby={`pestana-${pestana}`} className="flex flex-col gap-4">
        {!sesiones ? (
          <EsqueletoLista filas={3} />
        ) : pestana === "resumen" ? (
          <ResumenCatequesis
            comunidadId={comunidad.id}
            comunidad={comunidad.nombre}
            sesiones={sesiones}
            onAbrir={abrir}
          />
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-2">
              <Boton onClick={() => setCreando(true)} className="sm:flex-1">
                Nueva sesión
              </Boton>
              {esAdmin && (
                <Boton variante="secundario" onClick={() => setCreandoEvento(true)} className="sm:flex-1">
                  Evento en varias comunidades
                </Boton>
              )}
            </div>

            {sesiones.length === 0 ? (
              <EstadoVacio titulo="Todavía no hay sesiones" texto="Crea la de hoy con «Nueva sesión» para pasar lista." />
            ) : (
              <ul className="space-y-2">
                {sesiones.map((sesion) => {
                  const marcadas = sesion.presentes + sesion.tardanzas + sesion.faltas + sesion.justificadas;
                  const sinMarcar = Math.max(0, sesion.alumnos_activos - marcadas);
                  const conteos = [
                    ["presente", sesion.presentes],
                    ["tardanza", sesion.tardanzas],
                    ["falta", sesion.faltas],
                    ["justificada", sesion.justificadas],
                  ] as const;
                  return (
                    <li key={sesion.id}>
                      <button
                        onClick={() => abrir(sesion.id)}
                        className="tarjeta w-full p-4 text-left transition-colors hover:border-marca/40
                                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/50"
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-texto break-words">{sesion.titulo}</span>
                            <span className="block text-xs text-texto-suave">{formatearFecha(sesion.fecha)}</span>
                          </span>
                          <span className={`shrink-0 text-xs font-medium ${sinMarcar > 0 ? "text-aviso" : "text-exito"}`}>
                            {sinMarcar > 0 ? `${sinMarcar} sin marcar` : "✓ Completa"}
                          </span>
                        </span>
                        <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-texto-suave">
                          {conteos.map(([estado, cantidad]) => (
                            <span key={estado} className="inline-flex items-center gap-1">
                              <span
                                aria-hidden="true"
                                className={`inline-flex w-5 h-5 rounded border items-center justify-center text-[11px] font-bold ${ESTADOS_CATEQUESIS[estado].clases}`}
                              >
                                {ESTADOS_CATEQUESIS[estado].simbolo}
                              </span>
                              <span>
                                <span className="sr-only">{ESTADOS_CATEQUESIS[estado].texto}: </span>
                                {cantidad}
                              </span>
                            </span>
                          ))}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>

      {creando && (
        <ModalSesion
          titulo="Nueva sesión"
          detalle={nombreComunidad}
          textoGuardar="Crear y pasar lista"
          ayuda="Si ya hay una sesión con esa fecha y nombre, se abre esa."
          onCerrar={() => setCreando(false)}
          onGuardar={async (fecha, titulo) => {
            const id = await crearSesion(comunidad.id, fecha, titulo);
            await recargar();
            setCreando(false);
            setAviso("");
            abrir(id);
          }}
        />
      )}
      {creandoEvento && (
        <ModalEvento
          comunidades={comunidades}
          onCerrar={() => setCreandoEvento(false)}
          onCrear={async (elegidas, fecha, titulo) => {
            const creadas = await crearEvento(elegidas, fecha, titulo);
            await recargar();
            setCreandoEvento(false);
            const yaTenian = elegidas.length - creadas;
            setAviso(
              `Se creó «${titulo}» en ${creadas} ${creadas === 1 ? "comunidad" : "comunidades"}` +
                (yaTenian > 0 ? ` (${yaTenian} ya la tenían).` : ".")
            );
          }}
        />
      )}
    </div>
  );
}
