// =============================================
// Mensajes para el alumno según el error que devuelve la base o la Edge Function
// =============================================

import type { ErrorEnvio } from "@/lib/fotos/subir";
import type { ErrorIdentificacion } from "./identificar";

const REINTENTAR = "No se pudo completar el envío. Vuelve a intentarlo.";

export const MENSAJES_ERROR: Record<ErrorIdentificacion | ErrorEnvio, string> = {
  codigo_invalido: "No encontramos ese código. Revísalo o pídeselo a tu guía.",
  demasiados_intentos:
    "Hubo demasiados intentos con códigos equivocados desde esta red. Si estás en el WiFi del colegio, prueba con tus datos móviles; si no, espera 15 minutos.",
  demasiados_envios: "Enviaste demasiadas fotos hoy. Vuelve a intentarlo mañana o avísale a tu guía.",
  sin_ciclo_activo: "La pastoral todavía no ha abierto el ciclo de este año.",
  fuera_de_ciclo: "El ciclo de la pastoral no está en curso esta semana.",
  formulario_cerrado: "El formulario ya está cerrado para esta semana.",
  semana_cerrada: "Esta semana ya se cerró. Si fue un error, habla con tu guía.",
  ya_registrada: "Ya enviaste tu foto de esta semana.",
  envio_no_existe: REINTENTAR,
  envio_expirado: REINTENTAR,
  envio_ya_confirmado: REINTENTAR,
  foto_no_subida: "No se pudo subir la foto. Revisa tu conexión y vuelve a intentarlo.",
  foto_invalida: "La foto no es válida. Toma otra y vuelve a intentarlo.",
  error_interno: "Hubo un problema en el servidor. Inténtalo en unos minutos.",
  error_de_red: "No hay conexión. Revisa tu internet y vuelve a intentarlo.",
};

export const MENSAJE_FOTO_ILEGIBLE = "No pudimos leer esa foto. Prueba con otra.";

/** Errores con los que la foto guardada en el celular ya no sirve (se borra) */
export const ERRORES_QUE_DESCARTAN_LA_FOTO: readonly ErrorEnvio[] = [
  "ya_registrada",
  "formulario_cerrado",
  "semana_cerrada",
  "fuera_de_ciclo",
  "codigo_invalido",
  "foto_invalida",
];

/** Cuando se acabaron los reintentos: la foto queda lista y se envía sola al volver la señal */
export const ESPERANDO_SENAL = {
  sinSenal: "Sin señal",
  servidor: "No pudimos conectar con el servidor",
  guardada: "Tu foto quedó guardada en este celular y se enviará sola cuando vuelva la conexión. Si cierras la app, al abrirla podrás enviarla.",
  sinGuardar: "Tu foto está lista y se enviará sola cuando vuelva la conexión. No cierres la app.",
} as const;

/** Errores que significan que la semana cambió mientras el alumno elegía la foto */
export const ERRORES_QUE_CAMBIAN_LA_SEMANA: readonly ErrorEnvio[] = ["ya_registrada", "formulario_cerrado", "semana_cerrada"];

/** Horario fijo de envío (lo aplica estado_formulario en la base, en hora de Lima) */
export const HORARIO_ENVIO = "sábado 7:00 p. m. a lunes 11:59 p. m.";

export const ETAPAS_ENVIO = {
  preparando: "Preparando la foto…",
  subiendo: "Subiendo la foto…",
  confirmando: "Confirmando…",
} as const;
