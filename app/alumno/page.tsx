"use client";

import { useCallback, useEffect, useState } from "react";
import { guardarCodigo, useCodigoGuardado } from "@/lib/alumno/codigo";
import { limpiarEnlace } from "@/lib/alumno/enlace-codigo";
import {
  identificarAlumno,
  type AlumnoIdentificado,
  type ResultadoIdentificacion,
} from "@/lib/alumno/identificar";
import { MENSAJES_ERROR } from "@/lib/alumno/mensajes";
import { IngresoCodigo } from "@/components/alumno/ingreso-codigo";
import { PanelAlumno } from "@/components/alumno/panel-alumno";
import { PantallaExito } from "@/components/alumno/pantalla-exito";
import { EsqueletoPanelAlumno } from "@/components/alumno/esqueleto-panel";
import { Boton } from "@/components/ui/base";
import { PantallaCarga } from "@/components/ui/pantalla-carga";

export default function AlumnoPage() {
  const codigo = useCodigoGuardado();

  // Cada recarga (tras enviar, al abrir el formulario o al reintentar) vuelve a consultar
  const [recargas, setRecargas] = useState(0);
  const [carga, setCarga] = useState<{ clave: string; resultado: ResultadoIdentificacion } | null>(null);
  const [enviado, setEnviado] = useState<{ semana: number; datos: AlumnoIdentificado } | null>(null);
  const [aviso, setAviso] = useState("");

  const clave = codigo ? `${codigo}#${recargas}` : null;

  useEffect(() => {
    if (!codigo || !clave) return;

    let cancelado = false;
    identificarAlumno(codigo).then((resultado) => {
      if (cancelado) return;
      // El código guardado dejó de existir (p. ej. ciclo nuevo): volver a pedirlo
      if (!resultado.ok && resultado.error === "codigo_invalido") {
        setAviso("Tu código guardado ya no es válido. Escríbelo de nuevo.");
        guardarCodigo(null);
        return;
      }
      setCarga({ clave, resultado });
    });
    return () => {
      cancelado = true;
    };
  }, [codigo, clave]);

  // El código del QR ya lo leyó IngresoCodigo al montarse. Si en este celular ya había otro
  // guardado, se queda el guardado: así escanear una tarjeta ajena no borra una foto sin enviar
  const seSabeSiHayCodigo = codigo !== undefined;
  useEffect(() => {
    if (seSabeSiHayCodigo) limpiarEnlace();
  }, [seSabeSiHayCodigo]);

  const actualizar = useCallback(() => setRecargas((n) => n + 1), []);

  // --- Aún no se sabe si hay código guardado (render del servidor e hidratación) ---
  if (codigo === undefined) return <PantallaCarga />;

  // --- Sin código: pedirlo ---
  if (codigo === null) {
    return (
      <IngresoCodigo
        aviso={aviso}
        onConfirmado={(nuevoCodigo, datos) => {
          setCarga({ clave: `${nuevoCodigo}#${recargas}`, resultado: datos });
          setAviso("");
          guardarCodigo(nuevoCodigo);
        }}
      />
    );
  }

  // --- Foto recién enviada ---
  if (enviado) {
    return (
      <PantallaExito
        semana={enviado.semana}
        cierreReenvio={enviado.datos.formulario.cierre_reenvio}
        onVolver={() => {
          setEnviado(null);
          actualizar();
        }}
      />
    );
  }

  if (carga?.clave !== clave) return <EsqueletoPanelAlumno />;

  // --- Error al consultar ---
  if (!carga.resultado.ok) {
    return (
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="tarjeta p-8 max-w-sm w-full text-center animate-fade-in">
          <p role="alert" className="text-sm text-texto-suave mb-6">
            {MENSAJES_ERROR[carga.resultado.error]}
          </p>
          <Boton onClick={actualizar} className="w-full">
            Reintentar
          </Boton>
          <Boton variante="secundario" onClick={() => guardarCodigo(null)} className="mt-3 w-full">
            Usar otro código
          </Boton>
        </div>
      </main>
    );
  }

  const datos = carga.resultado;
  return (
    <PanelAlumno
      datos={datos}
      codigo={codigo}
      onCambiarCodigo={() => guardarCodigo(null)}
      onActualizar={actualizar}
      onEnviado={(semana) => setEnviado({ semana, datos })}
    />
  );
}
