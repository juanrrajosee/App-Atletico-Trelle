import Link from "next/link";
import { EscudoRival } from "@/components/escudo-rival";
import { formatearFechaCorta } from "@/lib/fechas";
import { contar } from "@/lib/textos";
import { cn } from "@/lib/utils";
import type { PartidoDelJugador } from "../datos";
import { FilaAlFinal } from "./fila-al-final";

/** Cuántas bolitas de gol se dibujan encima de una barra; más, con número. */
const MAXIMO_BOLITAS = 4;

/**
 * Partido a partido, de izquierda (el más antiguo) a derecha (el último):
 * una barra con los minutos que jugó, sobre el hueco de un partido entero,
 * con una bolita por gol encima (en los porteros, por gol encajado) y el
 * escudo del rival debajo. Cada barra lleva a su partido. Los mismos datos
 * están en texto en la lista de partidos de debajo.
 *
 * Con muchos partidos se desplaza de lado, y empieza enseñando los últimos.
 */
export function GraficoPartidos({
  partidos,
  portero,
}: {
  /** Del más reciente al más antiguo, como vienen de la base de datos. */
  partidos: PartidoDelJugador[];
  portero: boolean;
}) {
  if (partidos.length < 2) {
    return null;
  }

  // Un partido normal dura 90 minutos; si alguno se alargó, manda ese.
  const tope = Math.max(90, ...partidos.map(({ minutos }) => minutos));
  const marca = portero ? "gol encajado" : "gol";
  const marcas = portero ? "goles encajados" : "goles";

  return (
    <div className="flex flex-col gap-2">
      <h3 className="titulo-apartado">Partido a partido</h3>
      <div className="rounded-xl border bg-card px-3 pt-3 pb-2">
        <FilaAlFinal className="flex gap-1.5 overflow-x-auto pb-1">
          {[...partidos].reverse().map((fila) => {
            const goles = portero ? fila.goles_encajados : fila.goles;
            const fecha = formatearFechaCorta(fila.partido.fecha_hora);
            const resumen = [
              `${fecha}, contra ${fila.partido.rival}`,
              fila.minutos > 0 ? `${fila.minutos} minutos` : "no jugó",
              goles > 0 && contar(goles, marca, marcas),
            ]
              .filter(Boolean)
              .join(", ");
            return (
              <li key={fila.partido.id} className="shrink-0">
                <Link
                  href={`/partidos/${fila.partido.id}`}
                  aria-label={resumen}
                  title={resumen}
                  className="flex w-7 flex-col items-center gap-1.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {/* Las bolitas, de abajo arriba, con su hueco fijo. */}
                  <span aria-hidden className="flex h-12 flex-col-reverse items-center gap-0.5">
                    {goles > MAXIMO_BOLITAS ? (
                      <>
                        <Bolita portero={portero} />
                        <span className="text-[0.625rem] leading-3 font-bold tabular-nums">
                          ×{goles}
                        </span>
                      </>
                    ) : (
                      Array.from({ length: goles }, (_, i) => <Bolita key={i} portero={portero} />)
                    )}
                  </span>
                  {/* El hueco de un partido entero y, dentro, lo que jugó. */}
                  <span aria-hidden className="relative flex h-24 w-4 items-end rounded-t-[4px] bg-muted">
                    <span
                      className={cn(
                        "w-full rounded-t-[4px] bg-acento",
                        !fila.titular && "bg-acento/60",
                      )}
                      style={{ height: `${(fila.minutos / tope) * 100}%` }}
                    />
                  </span>
                  <EscudoRival
                    nombre={fila.partido.rival}
                    tamano={20}
                    sinEscudo={<span aria-hidden className="size-5 rounded-full bg-muted" />}
                  />
                </Link>
              </li>
            );
          })}
        </FilaAlFinal>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-2 rounded-t-[2px] bg-acento" />
            Minutos de titular
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-2 rounded-t-[2px] bg-acento/60" />
            De suplente
          </span>
          <span className="flex items-center gap-1.5">
            <Bolita portero={portero} />
            {portero ? "Gol encajado" : "Gol"}
          </span>
        </p>
      </div>
    </div>
  );
}

/** Un gol: dorado si lo marcó; gris si se lo marcaron (porteros). */
function Bolita({ portero }: { portero: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block size-2.5 shrink-0 rounded-full",
        portero ? "bg-foreground/45" : "bg-amber-500",
      )}
    />
  );
}
