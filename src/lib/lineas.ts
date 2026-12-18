import type { Posicion } from "@/lib/plantilla";

/**
 * Cada línea de la plantilla con su dirección (/plantilla/posicion/defensas),
 * en el orden en que se enseñan, como en el campo visto con nuestra
 * portería abajo: arriba la delantera y abajo del todo los porteros.
 */
export const LINEAS: { posicion: Posicion; slug: string }[] = [
  { posicion: "delantero", slug: "delanteros" },
  { posicion: "centrocampista", slug: "centrocampistas" },
  { posicion: "defensa", slug: "defensas" },
  { posicion: "portero", slug: "porteros" },
];

/** "defensa" → "/plantilla/posicion/defensas". */
export function rutaLinea(posicion: Posicion) {
  const linea = LINEAS.find((l) => l.posicion === posicion);
  return `/plantilla/posicion/${linea?.slug ?? posicion}`;
}

/** "defensas" → "defensa"; null si la dirección no es de ninguna línea. */
export function posicionDeSlug(slug: string): Posicion | null {
  return LINEAS.find((l) => l.slug === slug)?.posicion ?? null;
}
