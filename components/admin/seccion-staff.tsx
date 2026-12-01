"use client";

import { useEffect, useState } from "react";
import {
  actualizarStaff,
  asignarComunidad,
  comunidadesDelCicloActivo,
  listarStaff,
  type Comunidad,
  type MiembroStaff,
} from "@/lib/staff/admin";
import { comunidadesAsignadas } from "@/lib/staff/asignaciones";
import { coincide } from "@/lib/staff/busqueda";
import type { FuncionComunidad } from "@/lib/staff/catequesis";
import { mensajeDe } from "@/lib/staff/errores";
import type { PerfilStaff } from "@/lib/staff/revision";
import { Boton, Buscador, Tarjeta } from "@/components/ui/base";
import { Chip } from "@/components/ui/chip";
import { useConfirmar } from "@/components/ui/confirmar";
import { Aviso, ErrorCarga, EsqueletoLista, EstadoVacio } from "@/components/ui/estados-carga";
import { MenuAcciones } from "@/components/ui/menu-acciones";
import { ModalAltaPastoral } from "./modal-alta-pastoral";
import { ModalComunidadesStaff } from "./modal-comunidades-staff";

type Carga =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; staff: MiembroStaff[]; comunidades: Comunidad[] };

export function SeccionStaff({ perfil }: { perfil: PerfilStaff }) {
  const [carga, setCarga] = useState<Carga>({ estado: "cargando" });
  const [recargas, setRecargas] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  // El error de una acción se muestra junto a la persona afectada, no arriba de la lista
  const [errorFila, setErrorFila] = useState<{ id: number; texto: string } | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const { confirmar, dialogoConfirmar } = useConfirmar();

  useEffect(() => {
    let cancelado = false;
    Promise.all([listarStaff(), comunidadesDelCicloActivo()])
      .then(([staff, { comunidades }]) => {
        if (!cancelado) setCarga({ estado: "listo", staff, comunidades: comunidades.filter((c) => c.activa) });
      })
      .catch((e) => {
        if (!cancelado) setCarga({ estado: "error", mensaje: mensajeDe(e, "No se pudo cargar el staff.") });
      });
    return () => {
      cancelado = true;
    };
  }, [recargas]);

  const reintentar = () => {
    setCarga({ estado: "cargando" });
    setRecargas((n) => n + 1);
  };

  const actualizarMiembro = (id: number, cambio: (m: MiembroStaff) => MiembroStaff) =>
    setCarga((c) => (c.estado === "listo" ? { ...c, staff: c.staff.map((m) => (m.id === id ? cambio(m) : m)) } : c));

  const dadoDeAlta = (texto: string) => {
    setAviso(texto);
    setRecargas((n) => n + 1);
  };

  const cambiar = async (miembro: MiembroStaff, cambios: Partial<Pick<MiembroStaff, "rol" | "activo">>) => {
    // Desactivar o dar acceso de administrador se confirma antes
    if (cambios.activo === false) {
      const seguro = await confirmar({
        titulo: `¿Desactivar a ${miembro.nombre}?`,
        mensaje: "Ya no podrá entrar al panel, desde ahora mismo. Puedes volver a activarlo cuando quieras.",
        aceptar: "Desactivar",
        peligro: true,
      });
      if (!seguro) return;
    }
    if (cambios.rol === "admin") {
      const seguro = await confirmar({
        titulo: `¿Hacer administrador a ${miembro.nombre}?`,
        mensaje: "Verá todas las comunidades y podrá cambiar ciclos, comunidades, staff y alumnos.",
        aceptar: "Hacer administrador",
        peligro: true,
      });
      if (!seguro) return;
    }
    setErrorFila(null);
    try {
      await actualizarStaff(miembro.id, cambios);
      actualizarMiembro(miembro.id, (m) => ({ ...m, ...cambios }));
    } catch (e) {
      setErrorFila({ id: miembro.id, texto: mensajeDe(e, "No se pudo actualizar.") });
    }
  };

  /** Asigna la comunidad con esa función, o la quita con null. true si quedó guardado */
  const fijarComunidad = async (miembro: MiembroStaff, comunidad: Comunidad, nueva: FuncionComunidad | null) => {
    const actual = miembro.funciones[comunidad.id];
    // De catequista a guía gana acceso a las fotos de menores y a los códigos
    if (actual === "catequista" && nueva === "guia") {
      const seguro = await confirmar({
        titulo: `¿Hacer guía a ${miembro.nombre} en ${comunidad.nombre}?`,
        mensaje: "Además de pasar lista, verá las fotos de misa, la asistencia y los códigos de esa comunidad.",
        aceptar: "Hacer guía",
      });
      if (!seguro) return false;
    }
    setErrorFila(null);
    try {
      await asignarComunidad(miembro.id, comunidad.id, nueva);
      actualizarMiembro(miembro.id, (m) => {
        const funciones = { ...m.funciones };
        if (nueva) funciones[comunidad.id] = nueva;
        else delete funciones[comunidad.id];
        return { ...m, funciones };
      });
      return true;
    } catch (e) {
      setErrorFila({ id: miembro.id, texto: mensajeDe(e, "No se pudo cambiar la asignación.") });
      return false;
    }
  };

  if (carga.estado === "error") return <ErrorCarga mensaje={carga.mensaje} onReintentar={reintentar} />;

  const listo = carga.estado === "listo" ? carga : null;
  const visibles = listo?.staff.filter((m) => coincide(busqueda, m.nombre, m.email)) ?? [];
  const enEdicion = listo?.staff.find((m) => m.id === editando);

  return (
    <div className="space-y-4">
      {aviso && (
        <Aviso tono="exito" onCerrar={() => setAviso(null)}>
          {aviso}
        </Aviso>
      )}

      <Tarjeta
        titulo="Agregar guía, catequista o administrador"
        descripcion="Se elige de la lista de catequistas de Pastoral Digital. Solo entra quien des de alta aquí."
      >
        <Boton onClick={() => setAgregando(true)}>Agregar desde Pastoral Digital</Boton>
      </Tarjeta>

      <Tarjeta titulo={listo ? `Staff (${listo.staff.length})` : "Staff"}>
        <Buscador valor={busqueda} onCambiar={setBusqueda} etiqueta="Buscar por nombre o correo" />

        {!listo && <EsqueletoLista filas={5} className="mt-2" />}

        {listo && listo.staff.length === 0 && (
          <EstadoVacio
            titulo="Todavía no hay nadie en el staff"
            texto="Agrega a los guías y catequistas desde la lista de Pastoral Digital."
          />
        )}
        {listo && listo.staff.length > 0 && visibles.length === 0 && (
          <EstadoVacio
            titulo={`Nadie coincide con «${busqueda}»`}
            accion={
              <Boton variante="secundario" tamano="pequeno" onClick={() => setBusqueda("")}>
                Limpiar búsqueda
              </Boton>
            }
          />
        )}

        {listo && visibles.length > 0 && (
          <ul className="mt-2 divide-y divide-borde">
            {visibles.map((miembro) => {
              const esUnoMismo = miembro.id === perfil.id;
              const { guia, catequista } = comunidadesAsignadas(miembro.funciones, listo.comunidades);
              return (
                <li key={miembro.id} className="py-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-texto">
                        <span className="truncate">{miembro.nombre}</span>
                        {esUnoMismo && <span className="text-xs font-normal text-texto-tenue">(tú)</span>}
                        {miembro.rol === "admin" && <Chip tono="marca">Administrador</Chip>}
                        {!miembro.activo && <Chip tono="error">Inactivo</Chip>}
                      </p>
                      <p className="text-xs text-texto-tenue truncate">{miembro.email}</p>
                    </div>
                    <MenuAcciones
                      etiqueta={`Más acciones para ${miembro.nombre}`}
                      acciones={[
                        miembro.rol === "admin"
                          ? { texto: "Quitar administrador", onElegir: () => cambiar(miembro, { rol: "guia" }), deshabilitada: esUnoMismo }
                          : { texto: "Hacer administrador", onElegir: () => cambiar(miembro, { rol: "admin" }) },
                        miembro.activo
                          ? { texto: "Desactivar", onElegir: () => cambiar(miembro, { activo: false }), peligro: true, deshabilitada: esUnoMismo }
                          : { texto: "Activar", onElegir: () => cambiar(miembro, { activo: true }) },
                      ]}
                    />
                  </div>

                  {miembro.rol === "admin" ? (
                    <p className="mt-1.5 text-xs text-texto-tenue">Ve todas las comunidades.</p>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        {guia.length === 0 && catequista.length === 0 && (
                          <p className="text-xs text-aviso">Sin comunidades: todavía no ve nada en el panel.</p>
                        )}
                        {guia.length > 0 && <FilaComunidades titulo="Guía" tono="marca" comunidades={guia} />}
                        {catequista.length > 0 && <FilaComunidades titulo="Catequista" tono="info" comunidades={catequista} />}
                      </div>
                      <Boton variante="secundario" tamano="pequeno" onClick={() => setEditando(miembro.id)}>
                        Editar comunidades
                      </Boton>
                    </div>
                  )}

                  {errorFila?.id === miembro.id && (
                    <Aviso tono="error" onCerrar={() => setErrorFila(null)} className="mt-2">
                      {errorFila.texto}
                    </Aviso>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Tarjeta>

      {agregando && <ModalAltaPastoral onCerrar={() => setAgregando(false)} onDadoDeAlta={dadoDeAlta} />}
      {enEdicion && listo && (
        <ModalComunidadesStaff
          miembro={enEdicion}
          comunidades={listo.comunidades}
          onCerrar={() => setEditando(null)}
          onCambiar={(comunidad, nueva) => fijarComunidad(enEdicion, comunidad, nueva)}
        />
      )}
      {dialogoConfirmar}
    </div>
  );
}

function FilaComunidades({ titulo, tono, comunidades }: { titulo: string; tono: "marca" | "info"; comunidades: Comunidad[] }) {
  return (
    <p className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-texto-suave">{titulo}:</span>
      {comunidades.map((c) => (
        <Chip key={c.id} tono={tono}>
          {c.nombre}
        </Chip>
      ))}
    </p>
  );
}
