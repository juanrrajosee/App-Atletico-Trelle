/**
 * El podio de una votación ya cerrada: quién ganó cada categoría. Sin
 * dependencias, para poder probarlo con node --test.
 */

/** Lo que salió en una categoría al cerrarse la votación. */
export type GanadoresCategoria<C extends string> = {
  categoria: C;
  /** Los más votados: con empate, varios; sin votos, ninguno. */
  ganadores: string[];
  /** Los votos de cada ganador. */
  votosGanador: number;
  /** Todos los votos de la categoría. */
  votosTotales: number;
};

/**
 * Los ganadores de cada categoría, en el orden de `categorias`, a partir del
 * recuento (una fila por jugador votado). Con empate ganan todos los
 * empatados, en el orden en que llegan.
 */
export function ganadoresPorCategoria<C extends string>(
  categorias: readonly C[],
  resultados: { categoria: C; jugador_id: string; votos: number }[],
): GanadoresCategoria<C>[] {
  return categorias.map((categoria) => {
    const filas = resultados.filter(
      (fila) => fila.categoria === categoria && fila.votos > 0,
    );
    const maximo = Math.max(0, ...filas.map((fila) => fila.votos));
    return {
      categoria,
      ganadores: filas
        .filter((fila) => fila.votos === maximo)
        .map((fila) => fila.jugador_id),
      votosGanador: maximo,
      votosTotales: filas.reduce((suma, fila) => suma + fila.votos, 0),
    };
  });
}

/**
 * Si el podio de una votación se enseña en el inicio: desde que se cierra
 * hasta 24 horas después.
 */
export function podioVisible(cierreIso: string, ahora: Date) {
  const cierre = new Date(cierreIso).getTime();
  return ahora.getTime() >= cierre && ahora.getTime() < cierre + 24 * 60 * 60 * 1000;
}
