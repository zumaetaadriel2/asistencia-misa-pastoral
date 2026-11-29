// =============================================
// Sesión del staff compartida por las páginas del panel
// =============================================

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { mensajeDe } from "./errores";
import { obtenerPerfil, type PerfilStaff } from "./revision";

/**
 * Días sin abrir el panel tras los que se cierra la sesión en ese celular. Supabase gratis no
 * vence las sesiones en el servidor, así que se hace aquí: si se pierde un celular olvidado en
 * un cajón, la sesión no queda abierta para siempre. Lo que corta el acceso al instante es que
 * el administrador desactive a la persona (ver /ayuda#celular-perdido).
 */
export const DIAS_SIN_USO = 14;
const CLAVE_ULTIMO_USO = "staff:ultimo-uso";

/** true si el último uso guardado fue hace más de DIAS_SIN_USO (sin dato, no vence) */
export function venceSinUso(ultimoUso: number | null, ahora: number): boolean {
  return ultimoUso !== null && Number.isFinite(ultimoUso) && ahora - ultimoUso > DIAS_SIN_USO * 24 * 60 * 60 * 1000;
}

function leerUltimoUso(): number | null {
  try {
    const valor = localStorage.getItem(CLAVE_ULTIMO_USO);
    return valor === null ? null : Number(valor);
  } catch {
    return null;
  }
}

function guardarUltimoUso(valor: number | null) {
  try {
    if (valor === null) localStorage.removeItem(CLAVE_ULTIMO_USO);
    else localStorage.setItem(CLAVE_ULTIMO_USO, String(valor));
  } catch {
    // Sin almacenamiento la sesión sigue como siempre
  }
}

export type SesionStaff =
  | { estado: "cargando" }
  | { estado: "sin-acceso" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; perfil: PerfilStaff };

/** Sin sesión manda a /login; con sesión carga el perfil del staff (o "sin-acceso") */
export function useSesionStaff(): SesionStaff {
  const router = useRouter();
  const [sesion, setSesion] = useState<SesionStaff>({ estado: "cargando" });

  useEffect(() => {
    let cancelado = false;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        router.replace("/login");
        return;
      }
      if (venceSinUso(leerUltimoUso(), Date.now())) {
        await cerrarSesion();
        router.replace("/login?sesion=vencida");
        return;
      }
      guardarUltimoUso(Date.now());
      try {
        const perfil = await obtenerPerfil();
        if (!cancelado) setSesion(perfil ? { estado: "listo", perfil } : { estado: "sin-acceso" });
      } catch (e) {
        if (!cancelado) setSesion({ estado: "error", mensaje: mensajeDe(e, "No se pudo cargar tu perfil.") });
      }
    });

    return () => {
      cancelado = true;
    };
  }, [router]);

  return sesion;
}

export async function cerrarSesion(): Promise<void> {
  guardarUltimoUso(null);
  await supabase.auth.signOut();
}
