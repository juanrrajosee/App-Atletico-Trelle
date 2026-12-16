import "server-only";

import { headers } from "next/headers";
import {
  DURACION_PARTIDO_MS,
  crearCalendario,
  type EventoCalendario,
} from "@/lib/calendario";
import { equipos, titulo, type Partido } from "@/lib/partidos";

/** La dirección de la web desde la que se pide (https://atletico-trelle.vercel.app). */
export async function origenDeLaPeticion() {
  const cabeceras = await headers();
  const host = cabeceras.get("x-forwarded-host") ?? cabeceras.get("host") ?? "localhost:3000";
  const protocolo =
    cabeceras.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}

/**
 * Un partido como evento de calendario: con el resultado en el título si ya
 * se jugó, y como provisional si está aplazado (a la espera de fecha).
 */
export function eventoDePartido(partido: Partido, origen: string): EventoCalendario {
  const inicio = new Date(partido.fecha_hora);
  const [local, visitante] = equipos(partido);
  const resumen =
    partido.estado === "jugado"
      ? `${local.nombre} ${local.goles}-${visitante.goles} ${visitante.nombre}`
      : partido.estado === "aplazado"
        ? `Aplazado: ${titulo(partido)}`
        : titulo(partido);

  return {
    uid: `${partido.id}@atletico-trelle`,
    inicio,
    fin: new Date(inicio.getTime() + DURACION_PARTIDO_MS),
    resumen,
    lugar: partido.campo,
    descripcion: [
      partido.competicion,
      partido.estado === "aplazado" && "Aplazado: falta la nueva fecha.",
      "Más información en la app del Atlético Trelle.",
    ]
      .filter(Boolean)
      .join("\n"),
    url: `${origen}/partidos/${partido.id}`,
    provisional: partido.estado === "aplazado",
  };
}

/** La respuesta con el archivo de calendario. */
export function respuestaCalendario(
  partidos: Partido[],
  origen: string,
  archivo: string,
) {
  const texto = crearCalendario({
    nombre: "Atlético Trelle",
    eventos: partidos.map((partido) => eventoDePartido(partido, origen)),
  });
  return new Response(texto, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${archivo}"`,
      // Los calendarios suscritos vuelven a pedirlo de vez en cuando.
      "Cache-Control": "public, max-age=0, s-maxage=600",
    },
  });
}
