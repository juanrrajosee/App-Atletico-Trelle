/**
 * Los avisos en el móvil: qué tipos hay, cuándo toca cada uno y qué dice.
 * Sin dependencias, para poder probarlo con node --test.
 */

export const TIPOS_AVISO = ["votacion", "ganadores", "noticia", "recordatorio"] as const;
export type TipoAviso = (typeof TIPOS_AVISO)[number];

export const NOMBRE_TIPO_AVISO: Record<TipoAviso, string> = {
  votacion: "Votación abierta",
  ganadores: "Ganadores de la votación",
  noticia: "Noticias nuevas",
  recordatorio: "Recordatorio el día del partido",
};

export const DESCRIPCION_TIPO_AVISO: Record<TipoAviso, string> = {
  votacion: "Cuando se puede votar al MVP del partido.",
  ganadores: "Cuando se cierra la votación y sale el podio.",
  noticia: "Cuando se publica una crónica o una noticia.",
  recordatorio: "Unas horas antes de cada partido, con la hora y el campo.",
};

/**
 * Solo los servicios de avisos de los navegadores (Chrome, Firefox, Safari
 * y Edge). La base de datos tiene la misma regla.
 */
export const ENDPOINT_VALIDO =
  /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\//;

/** Cuánto antes del partido se recuerda. */
export const ANTELACION_RECORDATORIO_MS = 4 * 60 * 60 * 1000;

/** Hasta cuándo se avisa de una noticia: el día siguiente a publicarla. */
export const VIGENCIA_NOTICIA_MS = 24 * 60 * 60 * 1000;

/** Si toca recordar un partido: en las 4 horas antes de que empiece. */
export function tocaRecordatorio(fechaHora: string, ahora: Date) {
  const falta = new Date(fechaHora).getTime() - ahora.getTime();
  return falta > 0 && falta <= ANTELACION_RECORDATORIO_MS;
}

/** Si una noticia es nueva: publicada (no programada) hace menos de un día. */
export function esNoticiaNueva(publicadaEn: string | null, ahora: Date) {
  if (!publicadaEn) return false;
  const hace = ahora.getTime() - new Date(publicadaEn).getTime();
  return hace >= 0 && hace < VIGENCIA_NOTICIA_MS;
}

/** Lo que llega al móvil. */
export type MensajeAviso = {
  titulo: string;
  cuerpo: string;
  /** Adónde lleva al tocarlo (una ruta de la app). */
  url: string;
  /** Avisos con la misma etiqueta se sustituyen en vez de amontonarse. */
  etiqueta: string;
};

/** "Daniel, Iván y Mikel". */
export function enumerar(nombres: string[]) {
  if (nombres.length <= 1) return nombres[0] ?? "";
  return `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;
}

/** Un texto cortado para que quepa en el aviso. */
export function recortar(texto: string, maximo: number) {
  return texto.length > maximo ? `${texto.slice(0, maximo - 1).trimEnd()}…` : texto;
}
