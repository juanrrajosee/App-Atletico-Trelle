import { ChevronRight, Clock, Heart, Repeat, Trophy, Vote } from "lucide-react";
import Link from "next/link";
import { Marcador } from "@/components/partidos/marcador";
import { formatearHasta } from "@/lib/fechas";
import { titulo, type Partido } from "@/lib/partidos";

export type Goleador = { nombre: string; goles: number };

const CATEGORIAS = [
  { icono: Trophy, nombre: "MVP" },
  { icono: Repeat, nombre: "Mejor suplente" },
  { icono: Heart, nombre: "Más compromiso" },
];

/**
 * El aviso de una votación abierta en el inicio: una tarjeta grande, en los
 * granates del club, con el resultado, quién marcó, qué se vota y hasta
 * cuándo. Toda la tarjeta lleva a la votación del partido.
 */
export function AvisoVotacion({
  partido,
  goleadores = [],
}: {
  partido: Partido & { cierre: string };
  /** Los que marcaron, de más a menos goles. */
  goleadores?: Goleador[];
}) {
  return (
    <Link
      href={`/partidos/${partido.id}#votaciones`}
      className="tarjeta-elevable fondo-portada -mx-4 flex flex-col gap-5 px-5 py-6 sm:mx-0 sm:rounded-2xl sm:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-wide text-[#6e1520] uppercase">
          <Vote className="size-4" aria-hidden />
          Votación abierta
        </span>
        <span className="flex items-center gap-1.5 text-sm text-white/85">
          <Clock className="size-4" aria-hidden />
          Cierra {formatearHasta(partido.cierre)}
        </span>
      </div>

      <div>
        <p className="titular text-[clamp(2.25rem,11vw,3.5rem)]">
          ¡Elige al MVP!
        </p>
        <p className="mt-2 text-white/85">
          Vota a los mejores del partido. Los resultados, al cerrarse.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl bg-black/15 px-3 py-4">
        <Marcador partido={partido} />
        {partido.competicion && (
          <p className="text-center text-xs text-white/75">{partido.competicion}</p>
        )}
        {goleadores.length > 0 && (
          <p className="text-center text-sm text-white/90">
            <span aria-hidden>⚽ </span>
            {goleadores
              .map(({ nombre, goles }) => (goles > 1 ? `${nombre} (${goles})` : nombre))
              .join(", ")}
          </p>
        )}
      </div>

      <ul className="grid grid-cols-3 gap-2 text-center">
        {CATEGORIAS.map(({ icono: Icono, nombre }) => (
          <li
            key={nombre}
            className="flex flex-col items-center gap-1.5 rounded-xl bg-white/10 px-1 py-3 text-xs font-semibold"
          >
            <Icono className="size-5" aria-hidden />
            {nombre}
          </li>
        ))}
      </ul>

      <span className="flex h-12 items-center justify-center gap-1 rounded-full bg-white text-base font-bold text-[#6e1520]">
        Votar ahora
        <ChevronRight className="size-5" aria-hidden />
      </span>
    </Link>
  );
}

/** El aviso en pequeño, para el panel del administrador. */
export function AvisoVotacionCompacto({
  partido,
}: {
  partido: Partido & { cierre: string };
}) {
  return (
    <Link
      href={`/partidos/${partido.id}#votaciones`}
      className="flex items-center gap-3 rounded-xl border border-primary bg-card px-4 py-3 shadow-sm active:bg-accent"
    >
      <Vote className="size-6 shrink-0" aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium">¡Votación abierta!</span>
        <span className="text-sm text-muted-foreground">
          {titulo(partido)}: hasta {formatearHasta(partido.cierre)}.
        </span>
      </span>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
    </Link>
  );
}
