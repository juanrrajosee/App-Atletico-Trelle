import { ChevronRight, Trophy } from "lucide-react";
import Link from "next/link";
import { SelectorTemporada } from "@/components/selector-temporada";
import { formatearFechaCorta } from "@/lib/fechas";
import { equipos, titulo } from "@/lib/partidos";
import { nombreTemporada, temporadaDe } from "@/lib/temporadas";
import { contar } from "@/lib/textos";
import { cn } from "@/lib/utils";
import {
  CATEGORIAS_VOTACION,
  NOMBRE_CORTO_CATEGORIA,
} from "@/lib/votaciones";
import {
  cargarEstadisticas,
  type EstadisticasJugador,
} from "../../estadisticas/datos";
import { cargarRanking } from "../../votaciones/datos";
import { cargarPartidosDelJugador, type PartidoDelJugador } from "../datos";

/**
 * Lo que ha hecho un jugador en una temporada: sus números, lo que ha
 * ganado en las votaciones de la afición y sus partidos. De un portero no
 * se enseñan los goles (es muy raro que marque), sino los que le han
 * marcado y cada cuántos minutos le marcan uno.
 */
export async function SeccionEstadisticas({
  jugadorId,
  temporada,
  portero,
}: {
  jugadorId: string;
  temporada: number;
  portero: boolean;
}) {
  const [estadisticas, ranking, partidos] = await Promise.all([
    cargarEstadisticas(temporada),
    cargarRanking(temporada),
    cargarPartidosDelJugador(jugadorId),
  ]);

  const suyas = estadisticas.find((fila) => fila.jugador_id === jugadorId);
  const premios = CATEGORIAS_VOTACION.flatMap((categoria) => {
    const victorias =
      ranking.find(
        (fila) => fila.categoria === categoria && fila.jugador_id === jugadorId,
      )?.victorias ?? 0;
    return victorias > 0
      ? [
          `${contar(victorias, "vez", "veces")} ${NOMBRE_CORTO_CATEGORIA[categoria]}`,
        ]
      : [];
  });
  const partidosTemporada = partidos.filter(
    ({ partido }) => temporadaDe(partido.fecha_hora) === temporada,
  );

  return (
    <section aria-labelledby="titulo-estadisticas" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="titulo-estadisticas"
          className="text-xl font-semibold tracking-tight"
        >
          Temporada {nombreTemporada(temporada)}
        </h2>
        <SelectorTemporada temporada={temporada} ruta={`/plantilla/${jugadorId}`} />
      </div>

      {!suyas ? (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No ha estado en ninguna alineación esta temporada.
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-4 gap-px overflow-hidden rounded-xl border bg-border">
            {cifras(suyas, portero).map(({ etiqueta, valor, ancho }) => (
              <div
                key={etiqueta}
                className={cn(
                  "flex flex-col items-center gap-1 bg-card px-1 py-3 text-center",
                  ancho && "col-span-2",
                )}
              >
                <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
                <dd className="font-display text-2xl font-black tracking-tight text-titulo tabular-nums">
                  {valor}
                </dd>
              </div>
            ))}
          </dl>

          {premios.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="titulo-apartado">
                Votaciones de la afición
              </h3>
              <ul className="flex flex-col gap-1.5">
                {premios.map((premio) => (
                  <li key={premio} className="flex items-center gap-2 text-sm">
                    <Trophy className="size-4 shrink-0" aria-hidden />
                    {premio}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {partidosTemporada.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="titulo-apartado">
                Partidos
              </h3>
              <ul className="divide-y overflow-hidden rounded-xl border bg-card">
                {partidosTemporada.map((fila) => (
                  <li key={fila.partido.id}>
                    <FilaPartido fila={fila} portero={portero} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}

type Cifra = { etiqueta: string; valor: number | string; ancho?: boolean };

/** Las cifras de la temporada, en cuadros de cuatro por fila. */
function cifras(suyas: EstadisticasJugador, portero: boolean): Cifra[] {
  const comunes: Cifra[] = [
    { etiqueta: "Convocado", valor: suyas.convocatorias },
    { etiqueta: "Jugados", valor: suyas.partidos_jugados },
    { etiqueta: "Titular", valor: suyas.titularidades },
    { etiqueta: "Minutos", valor: suyas.minutos },
  ];

  if (!portero) {
    return [
      ...comunes,
      // Los goles ocupan dos huecos: así las siete cifras llenan las dos
      // filas.
      { etiqueta: "Goles", valor: suyas.goles, ancho: true },
      { etiqueta: "Amarillas", valor: suyas.tarjetas_amarillas },
      { etiqueta: "Rojas", valor: suyas.tarjetas_rojas },
    ];
  }

  return [
    ...comunes,
    { etiqueta: "Goles encajados", valor: suyas.goles_encajados, ancho: true },
    {
      etiqueta: "Minutos por gol encajado",
      valor: minutosPorGolEncajado(suyas.minutos, suyas.goles_encajados),
      ancho: true,
    },
    { etiqueta: "Amarillas", valor: suyas.tarjetas_amarillas, ancho: true },
    { etiqueta: "Rojas", valor: suyas.tarjetas_rojas, ancho: true },
  ];
}

/** Cada cuántos minutos le marcan un gol, redondeado; sin goles, una raya. */
function minutosPorGolEncajado(minutos: number, encajados: number) {
  return encajados > 0 ? Math.round(minutos / encajados) : "—";
}

function FilaPartido({
  fila,
  portero,
}: {
  fila: PartidoDelJugador;
  portero: boolean;
}) {
  const { partido } = fila;
  const [local, visitante] = equipos(partido);
  const detalle = [
    fila.titular ? "Titular" : "Suplente",
    fila.minutos > 0 ? `${fila.minutos} min` : "No jugó",
    portero
      ? fila.minutos > 0 &&
        (fila.goles_encajados > 0
          ? contar(fila.goles_encajados, "gol encajado", "goles encajados")
          : partido.goles_contra === 0
            ? "portería a cero"
            : "sin encajar")
      : fila.goles > 0 && contar(fila.goles, "gol", "goles"),
    fila.tarjetas_amarillas > 0 &&
      contar(fila.tarjetas_amarillas, "amarilla", "amarillas"),
    fila.tarjeta_roja && "roja",
  ].filter(Boolean);

  return (
    <Link
      href={`/partidos/${partido.id}`}
      className="flex min-h-14 items-center gap-3 px-4 py-2 active:bg-accent"
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs text-muted-foreground">
          {formatearFechaCorta(partido.fecha_hora)}
        </span>
        <span className="truncate text-sm font-medium">{titulo(partido)}</span>
        <span className="text-xs text-muted-foreground">
          {detalle.join(" · ")}
        </span>
      </span>
      <span className="font-semibold tabular-nums">
        {local.goles}–{visitante.goles}
      </span>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
    </Link>
  );
}
