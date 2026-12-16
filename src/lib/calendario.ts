/**
 * Archivos de calendario (iCalendar, RFC 5545) con los partidos, para
 * añadirlos al calendario del móvil o suscribirse a todos. Sin
 * dependencias, para poder probarlo con node --test.
 */

export type EventoCalendario = {
  /** Único y estable: el mismo partido siempre tiene el mismo. */
  uid: string;
  inicio: Date;
  fin: Date;
  resumen: string;
  lugar?: string | null;
  descripcion?: string | null;
  url?: string | null;
  /** Un partido aplazado sale como provisional. */
  provisional?: boolean;
};

/** Lo que dura un partido en el calendario: dos horas desde el inicio. */
export const DURACION_PARTIDO_MS = 2 * 60 * 60 * 1000;

/** 2026-12-20T15:30:00.000Z → 20261220T153000Z (siempre en UTC). */
export function fechaICal(fecha: Date) {
  return fecha.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** Escapa un texto: barras, comas, puntos y comas, y saltos de línea. */
export function escaparTexto(texto: string) {
  return texto
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * Parte una línea en trozos de 75 bytes como mucho (sin cortar una letra
 * por la mitad): los siguientes empiezan con un espacio.
 */
export function plegarLinea(linea: string) {
  const codificador = new TextEncoder();
  const trozos: string[] = [];
  let actual = "";
  let bytes = 0;
  for (const letra of linea) {
    const tamano = codificador.encode(letra).length;
    const limite = trozos.length === 0 ? 75 : 74;
    if (bytes + tamano > limite) {
      trozos.push(actual);
      actual = "";
      bytes = 0;
    }
    actual += letra;
    bytes += tamano;
  }
  trozos.push(actual);
  return trozos.join("\r\n ");
}

/** El calendario entero, con los saltos de línea que pide el formato. */
export function crearCalendario({
  nombre,
  eventos,
  ahora = new Date(),
}: {
  nombre: string;
  eventos: EventoCalendario[];
  ahora?: Date;
}) {
  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Atletico Trelle//Partidos//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escaparTexto(nombre)}`,
    "X-WR-TIMEZONE:Europe/Madrid",
    // Cada cuánto vuelve a mirar quien se suscribe (si su calendario lo hace caso).
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
  ];

  for (const evento of eventos) {
    lineas.push(
      "BEGIN:VEVENT",
      `UID:${evento.uid}`,
      `DTSTAMP:${fechaICal(ahora)}`,
      `DTSTART:${fechaICal(evento.inicio)}`,
      `DTEND:${fechaICal(evento.fin)}`,
      `SUMMARY:${escaparTexto(evento.resumen)}`,
    );
    if (evento.lugar) lineas.push(`LOCATION:${escaparTexto(evento.lugar)}`);
    if (evento.descripcion) lineas.push(`DESCRIPTION:${escaparTexto(evento.descripcion)}`);
    if (evento.url) lineas.push(`URL:${evento.url}`);
    lineas.push(`STATUS:${evento.provisional ? "TENTATIVE" : "CONFIRMED"}`, "END:VEVENT");
  }

  lineas.push("END:VCALENDAR");
  return lineas.map(plegarLinea).join("\r\n") + "\r\n";
}
