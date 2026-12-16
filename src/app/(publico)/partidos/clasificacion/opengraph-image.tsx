import { ImageResponse } from "next/og";
import { ImagenClasificacion } from "@/lib/imagen-clasificacion";
import { FUENTES, TAMANO_IMAGEN } from "@/lib/imagen-compartir";
import { temporadaActual } from "@/lib/temporadas";
import { cargarClasificacionLiga } from "../datos";

export const alt = "La clasificación de la liga del Atlético Trelle";
export const size = TAMANO_IMAGEN;
export const contentType = "image/png";

/** La imagen al compartir la clasificación: la de la temporada actual. */
export default async function Imagen() {
  const temporada = temporadaActual();
  const filas = await cargarClasificacionLiga(temporada);
  return new ImageResponse(<ImagenClasificacion temporada={temporada} filas={filas} />, {
    ...size,
    fonts: FUENTES,
  });
}
