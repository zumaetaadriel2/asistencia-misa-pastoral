"use client";

import { useEffect, useState } from "react";
import { coincide } from "@/lib/staff/busqueda";
import {
  darDeAltaDesdePastoral,
  detalleCatequista,
  listarCatequistasPastoral,
  type CatequistaPastoral,
} from "@/lib/staff/pastoral-digital";
import type { RolStaff } from "@/lib/staff/revision";
import { Boton, Buscador } from "@/components/ui/base";
import { Chip, ChipSeleccion } from "@/components/ui/chip";
import { useConfirmar } from "@/components/ui/confirmar";
import { Aviso, ErrorCarga, EsqueletoLista, EstadoVacio } from "@/components/ui/estados-carga";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";

interface Props {
  onCerrar: () => void;
  /** Avisa a la sección Staff para que recargue y muestre el resultado */
  onDadoDeAlta: (texto: string) => void;
}

type Filtro = "pendientes" | "todos";

/**
 * Dar de alta al staff eligiéndolo de la lista de catequistas de Pastoral Digital (sin logística).
 * No hay autoaprovisionamiento: solo entra a la app quien se da de alta aquí.
 */
export function ModalAltaPastoral({ onCerrar, onDadoDeAlta }: Props) {
  // undefined mientras carga
  const [lista, setLista] = useState<CatequistaPastoral[] | undefined>(undefined);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorAlta, setErrorAlta] = useState("");
  const [cargas, setCargas] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("pendientes");
  const [roles, setRoles] = useState<Record<string, RolStaff>>({});
  const [ocupado, setOcupado] = useState<string | null>(null);
  const { confirmar, dialogoConfirmar } = useConfirmar();

  useEffect(() => {
    let cancelado = false;
    listarCatequistasPastoral()
      .then((catequistas) => {
        if (!cancelado) setLista(catequistas);
      })
      .catch((e: Error) => {
        if (!cancelado) setErrorCarga(e.message);
      });
    return () => {
      cancelado = true;
    };
  }, [cargas]);

  const reintentar = () => {
    setErrorCarga("");
    setCargas((n) => n + 1);
  };

  const darDeAlta = async (persona: CatequistaPastoral) => {
    const rol = roles[persona.id] ?? "guia";
    if (rol === "admin") {
      const seguro = await confirmar({
        titulo: `¿Dar de alta a ${persona.nombre} como administrador?`,
        mensaje: "Verá todas las comunidades y podrá cambiar ciclos, comunidades, staff y alumnos.",
        aceptar: "Dar de alta como administrador",
        peligro: true,
      });
      if (!seguro) return;
    }
    setOcupado(persona.id);
    setErrorAlta("");
    try {
      const resultado = await darDeAltaDesdePastoral(persona.id, rol);
      setLista((prev) => prev?.map((c) => (c.id === persona.id ? { ...c, registrado: true, mismo_correo: false } : c)));
      onDadoDeAlta(
        resultado.vinculado
          ? `${resultado.nombre} ya estaba en el staff con ${resultado.email}: quedó vinculado a su Pastoral Digital ID, con el mismo rol.`
          : `${resultado.nombre} ya puede entrar con Pastoral Digital ID.` +
              (rol === "admin" ? "" : " Toca «Editar comunidades» en su fila para asignarle dónde está.")
      );
    } catch (e) {
      setErrorAlta(e instanceof Error ? e.message : "No se pudo dar de alta.");
    } finally {
      setOcupado(null);
    }
  };

  const pendientes = (lista ?? []).filter((c) => !c.registrado);
  const base = filtro === "pendientes" ? pendientes : (lista ?? []);
  const visibles = base.filter((c) => coincide(busqueda, c.nombre, c.email));

  return (
    <Modal titulo="Agregar desde Pastoral Digital" onCerrar={onCerrar} bloqueado={ocupado !== null} tamano="lg">
      <p className="mt-1 text-xs text-texto-tenue">Entra con su cuenta de Pastoral Digital ID. Los de logística no aparecen.</p>

      {errorCarga && (
        <div className="mt-4">
          <ErrorCarga mensaje={errorCarga} onReintentar={reintentar} />
        </div>
      )}

      {!lista && !errorCarga && <EsqueletoLista filas={5} className="mt-3" />}

      {lista && (
        <>
          {/* Fijos arriba mientras se recorre la lista (un solo scroll: el del modal) */}
          <div className="sticky -top-6 z-10 -mx-6 px-6 pt-4 pb-2 bg-superficie space-y-2">
            <Buscador valor={busqueda} onCambiar={setBusqueda} etiqueta="Buscar por nombre o correo" />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Qué mostrar">
              <ChipSeleccion elegido={filtro === "pendientes"} onClick={() => setFiltro("pendientes")}>
                Por dar de alta ({pendientes.length})
              </ChipSeleccion>
              <ChipSeleccion elegido={filtro === "todos"} onClick={() => setFiltro("todos")}>
                Todos ({lista.length})
              </ChipSeleccion>
            </div>
            {errorAlta && (
              <Aviso tono="error" onCerrar={() => setErrorAlta("")}>
                {errorAlta}
              </Aviso>
            )}
          </div>

          {visibles.length === 0 && (
            <EstadoVacio
              titulo={
                busqueda
                  ? `Nadie coincide con «${busqueda}»`
                  : filtro === "pendientes"
                    ? "Ya diste de alta a todos"
                    : "No hay catequistas para mostrar"
              }
              accion={
                busqueda ? (
                  <Boton variante="secundario" tamano="pequeno" onClick={() => setBusqueda("")}>
                    Limpiar búsqueda
                  </Boton>
                ) : undefined
              }
            />
          )}

          <ul className="divide-y divide-borde">
            {visibles.map((persona) => (
              <li key={persona.id} className="py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-texto">
                    <span className="break-words">{persona.nombre}</span>
                    {persona.registrado && <Chip tono="exito">✓ En el staff</Chip>}
                    {!persona.registrado && persona.mismo_correo && (
                      <Chip tono="info" title="Ya está en el staff con este correo: al tocar «Vincular» se une a su Pastoral Digital ID, con su rol de siempre.">
                        Ya en el staff · vincular
                      </Chip>
                    )}
                  </p>
                  <p className="text-xs text-texto-tenue break-all">
                    {detalleCatequista(persona)} · {persona.email}
                  </p>
                </div>
                {!persona.registrado && (
                  <div className="flex gap-2">
                    {!persona.mismo_correo && (
                      <Select
                        value={roles[persona.id] ?? "guia"}
                        onChange={(e) => setRoles((prev) => ({ ...prev, [persona.id]: e.target.value as RolStaff }))}
                        aria-label={`Rol de ${persona.nombre}`}
                        disabled={ocupado !== null}
                        className="w-auto"
                      >
                        <option value="guia">Staff</option>
                        <option value="admin">Admin</option>
                      </Select>
                    )}
                    <Boton tamano="pequeno" onClick={() => darDeAlta(persona)} disabled={ocupado !== null}>
                      {ocupado === persona.id ? "Guardando…" : persona.mismo_correo ? "Vincular" : "Dar de alta"}
                    </Boton>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {dialogoConfirmar}
    </Modal>
  );
}
