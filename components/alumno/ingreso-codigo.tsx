"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { esCodigoValido, LARGO_CODIGO, normalizarCodigo } from "@/lib/alumno/codigo";
import { codigoDelEnlace, limpiarEnlace } from "@/lib/alumno/enlace-codigo";
import {
  identificarAlumno,
  NOMBRE_PROGRAMA,
  type AlumnoIdentificado,
} from "@/lib/alumno/identificar";
import { MENSAJES_ERROR } from "@/lib/alumno/mensajes";
import { Boton } from "@/components/ui/base";
import { Aviso } from "@/components/ui/estados-carga";
import { useEnfocarAlAparecer } from "@/components/ui/enfoque";
import { EnlacesPie } from "@/components/pwa/enlaces-pie";
import { IconoIglesia } from "@/components/ui/icono-iglesia";
import { LogoCompleto } from "@/components/ui/logo";

interface Props {
  /** Mensaje a mostrar al llegar (p. ej. el código guardado ya no es válido) */
  aviso?: string;
  onConfirmado: (codigo: string, datos: AlumnoIdentificado) => void;
}

/**
 * Pide el código personal y, antes de recordarlo en el celular, confirma
 * "¿Eres Ana P.?" para atrapar códigos mal escritos que caen en otro alumno.
 */
export function IngresoCodigo({ aviso, onConfirmado }: Props) {
  // Al escanear el QR de la tarjeta, el código llega en la dirección. Se puede leer aquí porque esta
  // pantalla nunca se dibuja en el servidor (AlumnoPage espera a saber si hay un código guardado)
  const [codigoDelQr, setCodigoDelQr] = useState(() => codigoDelEnlace(window.location.hash));
  const [texto, setTexto] = useState(codigoDelQr ?? "");
  const [verificando, setVerificando] = useState(false);
  const [error, setError] = useState("");
  const [candidato, setCandidato] = useState<{ codigo: string; datos: AlumnoIdentificado } | null>(null);

  // Si la app ya estaba abierta en esta pantalla, el QR solo cambia lo que va después de `#`
  useEffect(() => {
    const alCambiar = () => {
      const codigo = codigoDelEnlace(window.location.hash);
      if (!codigo) return;
      setCodigoDelQr(codigo);
      setTexto(codigo);
      setError("");
      setCandidato(null);
      limpiarEnlace();
    };
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, []);

  const verificar = async (e: React.FormEvent) => {
    e.preventDefault();
    const codigo = normalizarCodigo(texto);
    if (!esCodigoValido(codigo)) {
      setError("El código tiene 6 letras y números (sin 0, O, 1, I ni L).");
      return;
    }

    setVerificando(true);
    setError("");
    const resultado = await identificarAlumno(codigo);
    setVerificando(false);

    if (resultado.ok) setCandidato({ codigo, datos: resultado });
    else setError(MENSAJES_ERROR[resultado.error]);
  };

  // --- Confirmación de identidad ---
  if (candidato) {
    return (
      <ConfirmarIdentidad
        datos={candidato.datos}
        onSi={() => onConfirmado(candidato.codigo, candidato.datos)}
        onNo={() => {
          setCandidato(null);
          setTexto("");
        }}
      />
    );
  }

  // --- Ingreso del código ---
  const mensajeError = error || aviso;
  const faltan = LARGO_CODIGO - normalizarCodigo(texto).length;

  return (
    // group: el logo se achica mientras se escribe el código (en el celular, el teclado tapa media pantalla)
    <main className="group flex-1 flex flex-col px-4 pt-3 pb-8">
      {/* Las misas cercanas son públicas: no hace falta el código */}
      <div className="flex justify-end">
        <Link
          href="/misas"
          className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-full text-sm font-medium text-texto-suave
                     hover:text-texto hover:bg-superficie-2 transition-colors
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca/50"
        >
          <IconoIglesia className="w-4 h-4" />
          Misas cerca
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="max-w-sm w-full animate-fade-in">
          <div className="text-center mb-8 group-has-[#codigo:focus]:mb-4">
            <div className="mb-5 flex justify-center group-has-[#codigo:focus]:mb-2">
              <LogoCompleto className="h-24 sm:h-28 transition-[height] duration-200 group-has-[#codigo:focus]:h-14 sm:group-has-[#codigo:focus]:h-28" />
            </div>
            <h1 className="text-2xl font-bold text-texto mb-2">Asistencia a Misa</h1>
            <p className="text-sm text-texto-suave">
              {codigoDelQr && texto === codigoDelQr
                ? "Ya pusimos el código de tu tarjeta. Toca «Continuar»."
                : "Escribe el código personal que te dio tu guía. Solo lo pedimos la primera vez."}
            </p>
          </div>

          <form onSubmit={verificar} className="tarjeta p-6">
            {mensajeError && (
              <div id="codigo-error" className="mb-4">
                <Aviso tono="error">{mensajeError}</Aviso>
              </div>
            )}

            <label htmlFor="codigo" className="block text-sm font-medium text-texto-suave mb-1.5">
              Tu código
            </label>
            <input
              id="codigo"
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value.toUpperCase())}
              maxLength={8}
              // Con el código del QR ya puesto no hace falta el teclado, que taparía «Continuar»
              autoFocus={!codigoDelQr}
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              // Puntos y no un código de ejemplo: un ejemplo realista se confunde con el código de verdad
              placeholder="······"
              aria-invalid={Boolean(error)}
              aria-describedby={mensajeError ? "codigo-error codigo-ayuda" : "codigo-ayuda"}
              className="w-full px-4 py-3 rounded-xl bg-superficie-2 border border-borde text-texto text-2xl text-center
                         font-mono tracking-[0.3em] placeholder:text-texto-tenue focus:outline-none focus:ring-2
                         focus:ring-marca/40 focus:border-marca/50 transition-all"
            />
            <p id="codigo-ayuda" aria-live="polite" className="mt-2 min-h-5 text-xs text-texto-tenue text-center">
              {faltan > 0 && texto.length > 0 && `Faltan ${faltan} ${faltan === 1 ? "carácter" : "caracteres"}`}
            </p>

            <Boton type="submit" disabled={verificando || faltan > 0} className="mt-4 w-full">
              {verificando ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Verificando…
                </>
              ) : (
                "Continuar"
              )}
            </Boton>
          </form>

          <p className="mt-6 text-center text-xs text-texto-tenue">
            ¿No tienes tu código? Pídeselo a tu guía de comunidad.
          </p>
          {/* La app instalada no tiene barra de direcciones: este es el camino del staff al panel */}
          <p className="mt-4 text-center">
            <Link
              href="/login"
              className="inline-flex items-center min-h-11 px-2 text-sm text-texto-suave hover:text-texto underline underline-offset-4"
            >
              ¿Eres guía, catequista o administrador? Entrar al panel
            </Link>
          </p>
          <EnlacesPie />
        </div>
      </div>
    </main>
  );
}

function ConfirmarIdentidad({ datos, onSi, onNo }: { datos: AlumnoIdentificado; onSi: () => void; onNo: () => void }) {
  const titulo = useEnfocarAlAparecer<HTMLHeadingElement>();
  const { alumno } = datos;

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-8">
      <div className="tarjeta p-8 max-w-sm w-full text-center animate-fade-in-scale">
        <p className="text-sm text-texto-tenue mb-2">¿Eres tú?</p>
        <h1 ref={titulo} tabIndex={-1} className="text-2xl font-bold text-texto mb-1 focus:outline-none">
          {alumno.nombre_corto}
        </h1>
        <p className="text-sm text-texto-tenue mb-8">
          {alumno.comunidad} · {NOMBRE_PROGRAMA[alumno.programa]}
        </p>
        <Boton onClick={onSi} className="w-full">
          Sí, soy yo
        </Boton>
        <Boton variante="secundario" onClick={onNo} className="mt-3 w-full">
          No, escribir otro código
        </Boton>
      </div>
    </main>
  );
}
