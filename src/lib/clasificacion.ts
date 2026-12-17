/**
 * La clasificación de la liga, copiada de la Federación Galega de Fútbol
 * (tabla clasificacion). Aquí solo lo que no depende de la base de datos.
 */

import type { Tables } from "@/types/database";

export type Zona = "ascenso" | "promocion" | "descenso";

export type ResultadoReciente = "G" | "E" | "P";

export const NOMBRE_ZONA: Record<Zona, string> = {
  ascenso: "Ascenso",
  promocion: "Promoción",
  descenso: "Descenso",
};

/** La franja de color de cada zona, en los colores del club. */
export const COLOR_ZONA: Record<Zona, string> = {
  ascenso: "bg-acento",
  promocion: "bg-acento/40",
  descenso: "bg-foreground/50",
};

export const NOMBRE_RESULTADO: Record<ResultadoReciente, string> = {
  G: "Ganado",
  E: "Empatado",
  P: "Perdido",
};

export function esZona(valor: string | null): valor is Zona {
  return valor === "ascenso" || valor === "promocion" || valor === "descenso";
}

/** "GPE" → ["G", "P", "E"]. Lo que no sea G, E o P no se cuenta. */
export function resultadosRecientes(ultimos: string): ResultadoReciente[] {
  return [...ultimos].filter(
    (letra): letra is ResultadoReciente =>
      letra === "G" || letra === "E" || letra === "P",
  );
}

/**
 * Si un equipo de la clasificación es el nuestro. La federación escribe
 * los nombres a su manera ("ATLETICO TRELLE", sin tilde), así que se
 * comparan sin mayúsculas, tildes ni puntos.
 */
export function esEquipoTrelle(equipo: string) {
  const normalizado = equipo
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return normalizado === "atletico trelle" || normalizado === "at trelle";
}

/** Una fila de la clasificación, como la enseña la página. */
export type FilaLiga = Pick<
  Tables<"clasificacion">,
  | "id"
  | "posicion"
  | "equipo"
  | "puntos"
  | "jugados"
  | "ganados"
  | "empatados"
  | "perdidos"
  | "sancion"
  | "ultimos"
  | "zona"
  | "actualizada_en"
>;

/** Un rival cercano en la tabla y a cuántos puntos está. */
export type Vecino = { equipo: string; posicion: number; diferencia: number };

/** Cómo va el Atlético Trelle en la tabla, de un vistazo. */
export type ResumenTrelle<F> = {
  fila: F;
  /** Cuántos equipos hay en la liga. */
  equipos: number;
  /** El primero (si no lo es el Trelle) y los puntos que le saca. */
  lider: Vecino | null;
  /** El de justo encima y los puntos que le saca al Trelle. */
  arriba: Vecino | null;
  /** El de justo debajo y los puntos que el Trelle le saca. */
  abajo: Vecino | null;
};

type FilaResumen = { equipo: string; posicion: number; puntos: number };

/**
 * El puesto del Atlético Trelle, sus puntos y los equipos que tiene más
 * cerca. Null si no está en la tabla.
 */
export function resumenTrelle<F extends FilaResumen>(filas: F[]): ResumenTrelle<F> | null {
  const ordenadas = [...filas].sort((a, b) => a.posicion - b.posicion);
  const i = ordenadas.findIndex((fila) => esEquipoTrelle(fila.equipo));
  if (i === -1) {
    return null;
  }
  const fila = ordenadas[i];
  const vecino = (otra: F | undefined, diferencia: number): Vecino | null =>
    otra ? { equipo: otra.equipo, posicion: otra.posicion, diferencia } : null;
  const anterior = i > 0 ? ordenadas[i - 1] : undefined;
  const siguiente = ordenadas[i + 1];

  return {
    fila,
    equipos: ordenadas.length,
    lider: i > 0 ? vecino(ordenadas[0], ordenadas[0].puntos - fila.puntos) : null,
    // Si el de encima es el líder, ya sale como líder.
    arriba: i > 1 && anterior ? vecino(anterior, anterior.puntos - fila.puntos) : null,
    abajo: siguiente ? vecino(siguiente, fila.puntos - siguiente.puntos) : null,
  };
}
