/**
 * Los récords de una temporada, calculados con los partidos jugados y los
 * goles de cada jugador en cada partido. Sin base de datos: así se pueden
 * probar solos.
 */

/** Lo que hace falta de cada partido (jugado y con resultado). */
export type PartidoRecord = {
  id: string;
  rival: string;
  fecha_hora: string;
  goles_favor: number;
  goles_contra: number;
};

/** Los goles de un jugador en un partido (solo los que marcaron). */
export type GolesEnPartido = { jugadorId: string; partidoId: string; goles: number };

/** Una racha de partidos seguidos, con el primero y el último. */
export type Racha = { partidos: number; desde: PartidoRecord; hasta: PartidoRecord };

export type Records = {
  /** La victoria con más diferencia de goles. */
  mayorVictoria: PartidoRecord | null;
  /** La racha más larga sin perder (al menos dos partidos). */
  sinPerder: Racha | null;
  /** La racha más larga de victorias seguidas (al menos dos). */
  victoriasSeguidas: Racha | null;
  /** Partidos en los que el rival no marcó. */
  porteriasACero: number;
  /** Lo que más goles ha marcado un jugador en un partido, quién y contra quién (puede haber empate). */
  masGolesEnUnPartido: {
    goles: number;
    marcas: (GolesEnPartido & { partido: PartidoRecord })[];
  } | null;
  /** Partidos con tres goles o más de un mismo jugador. */
  hatTricks: GolesEnPartido[];
};

const porFecha = (a: PartidoRecord, b: PartidoRecord) =>
  Date.parse(a.fecha_hora) - Date.parse(b.fecha_hora);

/**
 * La racha más larga de partidos seguidos que cumplen algo. Con dos igual
 * de largas, la más reciente.
 */
function rachaMasLarga(
  partidos: PartidoRecord[],
  cumple: (partido: PartidoRecord) => boolean,
): Racha | null {
  let mejor: Racha | null = null;
  let actual: Racha | null = null;
  for (const partido of partidos) {
    if (!cumple(partido)) {
      actual = null;
      continue;
    }
    actual = actual
      ? { partidos: actual.partidos + 1, desde: actual.desde, hasta: partido }
      : { partidos: 1, desde: partido, hasta: partido };
    if (!mejor || actual.partidos >= mejor.partidos) {
      mejor = actual;
    }
  }
  return mejor && mejor.partidos >= 2 ? mejor : null;
}

export function calcularRecords(
  jugados: PartidoRecord[],
  goles: GolesEnPartido[],
): Records {
  const partidos = [...jugados].sort(porFecha);
  const ids = new Set(partidos.map(({ id }) => id));

  // La mayor diferencia; con la misma, la que tuvo más goles; si no, la primera.
  let mayorVictoria: PartidoRecord | null = null;
  for (const partido of partidos) {
    const diferencia = partido.goles_favor - partido.goles_contra;
    if (diferencia <= 0) continue;
    const record = mayorVictoria ? mayorVictoria.goles_favor - mayorVictoria.goles_contra : 0;
    if (
      diferencia > record ||
      (diferencia === record && partido.goles_favor > (mayorVictoria?.goles_favor ?? 0))
    ) {
      mayorVictoria = partido;
    }
  }

  // Solo los goles de los partidos de la temporada.
  const marcas = goles.filter((marca) => marca.goles > 0 && ids.has(marca.partidoId));
  const maximo = Math.max(0, ...marcas.map(({ goles }) => goles));

  return {
    mayorVictoria,
    sinPerder: rachaMasLarga(partidos, (p) => p.goles_favor >= p.goles_contra),
    victoriasSeguidas: rachaMasLarga(partidos, (p) => p.goles_favor > p.goles_contra),
    porteriasACero: partidos.filter((p) => p.goles_contra === 0).length,
    masGolesEnUnPartido:
      maximo > 0
        ? {
            goles: maximo,
            marcas: marcas
              .filter(({ goles }) => goles === maximo)
              .flatMap((marca) => {
                const partido = partidos.find(({ id }) => id === marca.partidoId);
                return partido ? [{ ...marca, partido }] : [];
              }),
          }
        : null,
    hatTricks: marcas.filter(({ goles }) => goles >= 3),
  };
}

/**
 * Quién tiene más de algo (por ejemplo, minutos) y cuánto. Puede haber
 * empate. Null si nadie tiene nada.
 */
export function quienMas<T>(filas: T[], valor: (fila: T) => number) {
  const maximo = Math.max(0, ...filas.map(valor));
  return maximo > 0 ? { valor: maximo, filas: filas.filter((fila) => valor(fila) === maximo) } : null;
}
