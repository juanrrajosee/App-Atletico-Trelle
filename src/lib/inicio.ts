/**
 * Qué partido va arriba del todo en el inicio y si el último resultado sale
 * también más abajo. Sin base de datos: así se puede probar solo.
 */

type PartidoInicio = { id: string; fecha_hora: string };

/** Durante cuánto tiempo después de jugarse va arriba el resultado. */
export const DOS_DIAS_MS = 2 * 24 * 60 * 60 * 1000;

export type EleccionInicio<P extends PartidoInicio> = {
  /** Lo de arriba: el resultado, el próximo partido o nada (la portada). */
  destacado: { partido: P; modo: "resultado" | "proximo" } | null;
  /** Si el próximo partido sale también más abajo (cuando no va arriba). */
  proximoAbajo: boolean;
  /** Si el último resultado sale más abajo. */
  resultadoAbajo: boolean;
};

/**
 * - Justo después de un partido (los dos días siguientes), su resultado va
 *   arriba; si no, el próximo partido; sin próximo, el último resultado; sin
 *   nada, la portada del club.
 * - Mientras la votación de ese partido está abierta, o sale el sobre con su
 *   podio, el resultado ya se ve ahí: entonces no sale en ningún otro sitio
 *   (ni arriba ni abajo). Cuando todo eso termina, vuelve a salir.
 */
export function elegirInicio<P extends PartidoInicio>({
  proximo,
  ultimo,
  enVotacionOPodio,
  ahora,
}: {
  proximo: P | null;
  ultimo: P | null;
  /** Los partidos con la votación abierta o con su sobre del podio en el inicio. */
  enVotacionOPodio: Set<string>;
  ahora: Date;
}): EleccionInicio<P> {
  // El último resultado, si no lo está enseñando ya la votación o el podio.
  const resultado = ultimo && !enVotacionOPodio.has(ultimo.id) ? ultimo : null;
  const recienJugado =
    resultado && ahora.getTime() - Date.parse(resultado.fecha_hora) < DOS_DIAS_MS
      ? resultado
      : null;

  const destacado = recienJugado
    ? { partido: recienJugado, modo: "resultado" as const }
    : proximo
      ? { partido: proximo, modo: "proximo" as const }
      : resultado
        ? { partido: resultado, modo: "resultado" as const }
        : null;

  return {
    destacado,
    proximoAbajo: destacado?.modo !== "proximo",
    resultadoAbajo: resultado !== null && destacado?.partido.id !== resultado.id,
  };
}
