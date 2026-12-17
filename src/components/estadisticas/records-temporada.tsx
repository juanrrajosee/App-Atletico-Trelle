import {
  Flame,
  Goal,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { formatearDiaMes } from "@/lib/fechas";
import type { Racha, Records } from "@/lib/records";
import { contar } from "@/lib/textos";

type Dato = {
  icono: LucideIcon;
  titulo: string;
  valor: string;
  detalle: string;
  /** A dónde lleva al tocarlo: el partido o la ficha del jugador. */
  enlace?: string;
};

/**
 * Los récords de la temporada, en cuadros de dos en dos: la mayor goleada,
 * las rachas, las porterías a cero, lo que más ha marcado un jugador en un
 * partido, los hat-tricks y quién más minutos lleva. Solo salen los que
 * tienen algo que contar.
 */
export function RecordsTemporada({
  records,
  nombres,
  masMinutos,
  ultimoPartidoId,
}: {
  records: Records;
  /** El nombre de cada jugador, por su id. */
  nombres: Map<string, string>;
  masMinutos: { minutos: number; jugadores: string[] } | null;
  /** El último partido jugado de la temporada: si una racha llega hasta él, sigue viva. */
  ultimoPartidoId: string | null;
}) {
  const nombre = (id: string) => nombres.get(id) ?? "Jugador";
  const lista: Dato[] = [];

  if (records.mayorVictoria) {
    const partido = records.mayorVictoria;
    lista.push({
      icono: Trophy,
      titulo: "Mayor goleada",
      valor: `${partido.goles_favor}-${partido.goles_contra}`,
      detalle: `Al ${partido.rival} · ${formatearDiaMes(partido.fecha_hora)}`,
      enlace: `/partidos/${partido.id}`,
    });
  }
  if (records.sinPerder) {
    lista.push(racha(Flame, "Sin perder", records.sinPerder, ultimoPartidoId));
  }
  if (records.victoriasSeguidas) {
    lista.push(racha(TrendingUp, "Victorias seguidas", records.victoriasSeguidas, ultimoPartidoId));
  }
  if (records.porteriasACero > 0) {
    lista.push({
      icono: ShieldCheck,
      titulo: "Porterías a cero",
      valor: String(records.porteriasACero),
      detalle: records.porteriasACero === 1 ? "Partido sin encajar" : "Partidos sin encajar",
    });
  }
  if (records.masGolesEnUnPartido && records.masGolesEnUnPartido.goles >= 2) {
    const { goles, marcas } = records.masGolesEnUnPartido;
    lista.push({
      icono: Goal,
      titulo: "Más goles en un partido",
      valor: contar(goles, "gol", "goles"),
      // Uno solo: quién y contra quién; con empate, solo quiénes.
      detalle:
        marcas.length === 1
          ? `${nombre(marcas[0].jugadorId)}, al ${marcas[0].partido.rival}`
          : enumerar(marcas.map(({ jugadorId }) => nombre(jugadorId))),
      enlace: marcas.length === 1 ? `/partidos/${marcas[0].partidoId}` : undefined,
    });
  }
  if (records.hatTricks.length > 0) {
    // Cuántos de cada uno: "Daniel (2) e Iker".
    const cuantos = new Map<string, number>();
    for (const { jugadorId } of records.hatTricks) {
      cuantos.set(jugadorId, (cuantos.get(jugadorId) ?? 0) + 1);
    }
    lista.push({
      icono: Sparkles,
      titulo: "Hat-tricks",
      valor: String(records.hatTricks.length),
      detalle: enumerar(
        [...cuantos].map(([id, veces]) => (veces > 1 ? `${nombre(id)} (${veces})` : nombre(id))),
      ),
    });
  }
  if (masMinutos) {
    lista.push({
      icono: Timer,
      titulo: "Más minutos",
      valor: `${masMinutos.minutos} min`,
      detalle: enumerar(masMinutos.jugadores.map(nombre)),
      enlace: masMinutos.jugadores.length === 1 ? `/plantilla/${masMinutos.jugadores[0]}` : undefined,
    });
  }

  if (lista.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="titulo-records" className="flex flex-col gap-2">
      <h2 id="titulo-records" className="titulo-apartado">
        Récords de la temporada
      </h2>
      <ul className="grid grid-cols-2 gap-2">
        {lista.map((record) => (
          <li key={record.titulo} className="flex">
            <Cuadro record={record} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Cuadro({ record }: { record: Dato }) {
  const { icono: Icono, titulo, valor, detalle, enlace } = record;
  const contenido = (
    <>
      <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Icono className="size-4 shrink-0 text-acento" aria-hidden />
        {titulo}
      </span>
      <span className="font-display text-2xl leading-tight font-black tracking-tight text-titulo tabular-nums">
        {valor}
      </span>
      <span className="line-clamp-2 text-xs text-muted-foreground">{detalle}</span>
    </>
  );
  const clases = "flex w-full flex-col gap-1 rounded-xl border bg-card px-3 py-3";
  return enlace ? (
    <Link href={enlace} className={`${clases} active:bg-accent`}>
      {contenido}
    </Link>
  ) : (
    <div className={clases}>{contenido}</div>
  );
}

/** Una racha: cuántos partidos y de cuándo a cuándo (o "y sigue"). */
function racha(
  icono: LucideIcon,
  titulo: string,
  { partidos, desde, hasta }: Racha,
  ultimoPartidoId: string | null,
): Dato {
  return {
    icono,
    titulo,
    valor: contar(partidos, "partido", "partidos"),
    detalle:
      hasta.id === ultimoPartidoId
        ? `Desde el ${formatearDiaMes(desde.fecha_hora)}, y sigue`
        : `Del ${formatearDiaMes(desde.fecha_hora)} al ${formatearDiaMes(hasta.fecha_hora)}`,
  };
}

/** "Daniel", "Daniel e Iker", "Daniel, Iker y Hugo". */
function enumerar(nombres: string[]) {
  if (nombres.length <= 1) return nombres.join("");
  const ultimo = nombres[nombres.length - 1];
  const y = /^h?i/i.test(ultimo) ? "e" : "y";
  return `${nombres.slice(0, -1).join(", ")} ${y} ${ultimo}`;
}
