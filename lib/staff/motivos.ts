// =============================================
// Motivos rápidos para rechazar una foto (Revisión)
// =============================================
// Los que más se repiten, dichos al alumno con claridad y sin culparlo. El guía puede editarlos
// antes de confirmar. Siguen el criterio de /ayuda: el rostro del alumno dentro del templo, en la
// misa de ese fin de semana.

export interface MotivoRapido {
  /** Lo que dice el chip */
  corto: string;
  /** Lo que verá el alumno */
  texto: string;
}

export const MOTIVOS_RAPIDOS: readonly MotivoRapido[] = [
  { corto: "No se ve tu rostro", texto: "No se ve tu rostro. Toma otra foto donde se te vea la cara." },
  {
    corto: "No es dentro del templo",
    texto: "No se ve que estés dentro de la iglesia. Toma la foto con el altar o el interior detrás.",
  },
  { corto: "Foto repetida", texto: "Esta foto ya se envió antes. Envía una foto de la misa de este fin de semana." },
  { corto: "Foto de otra fecha", texto: "La foto no es de la misa de este fin de semana. Envía una tomada en la misa." },
  { corto: "Borrosa u oscura", texto: "La foto está borrosa u oscura. Toma otra con más luz y sin moverte." },
];
