import type { Metadata } from "next";
import { Clasificacion, type FilaClasificacion } from "@/components/clasificacion";
import { RecordsTemporada } from "@/components/estadisticas/records-temporada";
import { Racha } from "@/components/partidos/racha";
import { PestanasEquipo } from "@/components/pestanas";
import { SelectorTemporada } from "@/components/selector-temporada";
import type { Partido } from "@/lib/partidos";
import { calcularRecords, quienMas } from "@/lib/records";
import { nombreTemporada, temporadaPedida } from "@/lib/temporadas";
import { contar } from "@/lib/textos";
import { cargarPartidos } from "../partidos/datos";
import { cargarJugadoresConFoto } from "../plantilla/datos";
import {
  calcularBalance,
  cargarEstadisticas,
  cargarGolesPorPartido,
  partidosParaRecords,
  ultimosResultados,
  type Balance,
  type EstadisticasJugador,
} from "./datos";

export const metadata: Metadata = {
  title: "Estadísticas",
};

export default async function PaginaEstadisticas({
  searchParams,
}: PageProps<"/estadisticas">) {
  const temporada = temporadaPedida((await searchParams).temporada);

  const [partidos, estadisticas, golesPorPartido] = await Promise.all([
    cargarPartidos(),
    cargarEstadisticas(temporada),
    cargarGolesPorPartido(temporada),
  ]);
  const jugadores = await cargarJugadoresConFoto(
    estadisticas.map(({ jugador_id }) => jugador_id),
  );
  const balance = calcularBalance(partidos, temporada);
  const racha = ultimosResultados(partidos, temporada);
  const jugadosTemporada = partidosParaRecords(partidos, temporada);
  const records = calcularRecords(jugadosTemporada, golesPorPartido);
  const masMinutos = quienMas(estadisticas, (fila) => fila.minutos);
  const ultimoJugado = racha.at(-1)?.id ?? null;

  /**
   * Una clasificación: los jugadores con algo que contar, de más a menos (y
   * por nombre si empatan, que comparten puesto).
   */
  const clasificar = (
    valor: (fila: EstadisticasJugador) => number,
    textos: (fila: EstadisticasJugador) => Pick<FilaClasificacion, "valor" | "detalle">,
    clave: (fila: EstadisticasJugador) => string = (fila) => String(valor(fila)),
  ): FilaClasificacion[] =>
    estadisticas
      .filter((fila) => valor(fila) > 0)
      .flatMap((fila) => {
        const jugador = jugadores.get(fila.jugador_id);
        return jugador
          ? [
              {
                jugadorId: fila.jugador_id,
                nombre: jugador.nombre,
                dorsal: jugador.dorsal,
                foto: jugador.foto,
                clave: clave(fila),
                orden: valor(fila),
                ...textos(fila),
              },
            ]
          : [];
      })
      .sort(
        (a, b) =>
          b.orden - a.orden ||
          b.clave.localeCompare(a.clave, "es", { numeric: true }) ||
          a.nombre.localeCompare(b.nombre, "es"),
      );

  return (
    <div className="flex flex-col gap-6">
      <PestanasEquipo activa="/estadisticas" />

      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Estadísticas</h1>
          <p className="text-sm text-muted-foreground">
            Temporada {nombreTemporada(temporada)}
          </p>
        </div>
        <SelectorTemporada temporada={temporada} ruta="/estadisticas" />
      </div>

      {/* En el ordenador, el equipo a un lado y los jugadores al otro. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_3fr] lg:items-start">
        {balance.jugados === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            Todavía no hay partidos jugados en esta temporada.
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            <TarjetaBalance balance={balance} racha={racha} />
            <RecordsTemporada
              records={records}
              nombres={new Map([...jugadores].map(([id, { nombre }]) => [id, nombre]))}
              masMinutos={
                masMinutos && {
                  minutos: masMinutos.valor,
                  jugadores: masMinutos.filas.map(({ jugador_id }) => jugador_id),
                }
              }
              ultimoPartidoId={ultimoJugado}
            />
          </div>
        )}

        {estadisticas.length > 0 && (
          <section
            aria-labelledby="titulo-clasificaciones"
            className="flex flex-col gap-4"
          >
            <h2
              id="titulo-clasificaciones"
              className="text-xl font-semibold tracking-tight"
            >
              Jugadores
            </h2>

            <Clasificacion
              titulo="Goleadores"
              filas={clasificar(
                (fila) => fila.goles,
                (fila) => ({
                  valor: contar(fila.goles, "gol", "goles"),
                  detalle: contar(fila.partidos_jugados, "partido jugado", "partidos jugados"),
                }),
              )}
            />
            <Clasificacion
              titulo="Minutos jugados"
              filas={clasificar(
                (fila) => fila.minutos,
                (fila) => ({
                  valor: `${fila.minutos} min`,
                  detalle: contar(fila.partidos_jugados, "partido jugado", "partidos jugados"),
                }),
              )}
            />
            <Clasificacion
              titulo="Partidos jugados"
              filas={clasificar(
                (fila) => fila.partidos_jugados,
                (fila) => ({
                  valor: contar(fila.partidos_jugados, "partido", "partidos"),
                  detalle: `${
                    fila.titularidades === 0
                      ? "Siempre desde el banquillo"
                      : `${contar(fila.titularidades, "vez", "veces")} de titular`
                  } · ${contar(fila.convocatorias, "convocatoria", "convocatorias")}`,
                }),
              )}
            />
            <Clasificacion
              titulo="Tarjetas"
              podio={false}
              filas={clasificar(
                (fila) => fila.tarjetas_amarillas + fila.tarjetas_rojas,
                (fila) => ({
                  valor: [
                    fila.tarjetas_amarillas > 0 &&
                      contar(fila.tarjetas_amarillas, "amarilla", "amarillas"),
                    fila.tarjetas_rojas > 0 &&
                      contar(fila.tarjetas_rojas, "roja", "rojas"),
                  ]
                    .filter(Boolean)
                    .join(" · "),
                }),
                // Con las mismas tarjetas, va delante quien tiene más rojas.
                (fila) =>
                  `${fila.tarjetas_amarillas + fila.tarjetas_rojas}-${fila.tarjetas_rojas}`,
              )}
            />
          </section>
        )}
      </div>
    </div>
  );
}

function TarjetaBalance({
  balance,
  racha,
}: {
  balance: Balance;
  racha: Partido[];
}) {
  const datos = [
    { etiqueta: "Jugados", valor: balance.jugados },
    { etiqueta: "Victorias", valor: balance.victorias },
    { etiqueta: "Empates", valor: balance.empates },
    { etiqueta: "Derrotas", valor: balance.derrotas },
    { etiqueta: "Goles a favor", valor: balance.golesFavor },
    { etiqueta: "Goles en contra", valor: balance.golesContra },
  ];

  return (
    <section aria-labelledby="titulo-balance" className="flex flex-col gap-2">
      <h2 id="titulo-balance" className="titulo-apartado">
        Atlético Trelle
      </h2>
      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border">
        {datos.map(({ etiqueta, valor }) => (
          <div
            key={etiqueta}
            className="flex flex-col items-center gap-1 bg-card px-2 py-3 text-center"
          >
            <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
            <dd className="font-display text-3xl font-black tracking-tight text-titulo tabular-nums">
              {valor}
            </dd>
          </div>
        ))}
      </dl>
      <Racha partidos={racha} />
    </section>
  );
}
