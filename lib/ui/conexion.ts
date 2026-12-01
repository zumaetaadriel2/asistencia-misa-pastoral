// =============================================
// ¿Hay conexión? (aviso «Sin conexión» del panel del staff)
// =============================================

import { useSyncExternalStore } from "react";

function suscribir(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

/** true mientras el navegador cree que hay red (en el servidor, true: no hay a quién avisar) */
export function useEnLinea(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => navigator.onLine,
    () => true
  );
}
