import { Crown } from "lucide-react";
import type { PuestoPodio } from "@/app/(publico)/votaciones/datos";
import type { CategoriaVotacion } from "@/lib/votaciones";
import { cn } from "@/lib/utils";
import { AvatarJugador } from "./avatar-jugador";

/** Cómo se ve cada categoría en el podio. */
const ESCALON: Record<
  CategoriaVotacion,
  {
    nombre: string;
    puesto: number;
    /** Dónde va: el MVP en medio, el mejor suplente a la izquierda. */
    orden: string;
    altura: string;
    color: string;
    foto: string;
    /** El hueco de la foto: igual de alto con un ganador que con varios. */
    hueco: string;
    /** Cuándo empieza a aparecer, tras abrir el sobre. */
    retraso: string;
  }
> = {
  mvp: {
    nombre: "MVP",
    puesto: 1,
    orden: "order-2",
    altura: "h-28 lg:h-36",
    color: "bg-acento text-acento-foreground",
    foto: "size-20 text-3xl lg:size-24",
    hueco: "h-20 lg:h-24",
    retraso: "[animation-delay:500ms]",
  },
  mejor_suplente: {
    nombre: "Mejor suplente",
    puesto: 2,
    orden: "order-1",
    altura: "h-20 lg:h-26",
    color: "bg-acento/80 text-acento-foreground",
    foto: "size-16 text-2xl lg:size-20",
    hueco: "h-16 lg:h-20",
    retraso: "[animation-delay:300ms]",
  },
  compromiso: {
    nombre: "Compromiso",
    puesto: 3,
    orden: "order-3",
    altura: "h-14 lg:h-18",
    color: "bg-acento/60 text-acento-foreground",
    foto: "size-16 text-2xl lg:size-20",
    hueco: "h-16 lg:h-20",
    retraso: "[animation-delay:100ms]",
  },
};

const votos = (cantidad: number) => (cantidad === 1 ? "1 voto" : `${cantidad} votos`);

/**
 * El podio de una votación: el MVP en lo más alto y en medio, el mejor
 * suplente a su izquierda y un poco más abajo, y el jugador con más
 * compromiso a la derecha, más abajo todavía. Cada uno con su foto, su
 * nombre y sus votos. Con empate, los empatados comparten escalón.
 */
export function Podio({ puestos }: { puestos: PuestoPodio[] }) {
  return (
    <ol className="mx-auto grid w-full max-w-xl grid-cols-3 items-end gap-2 sm:gap-4">
      {puestos.map((puesto) => (
        <Escalon key={puesto.categoria} puesto={puesto} />
      ))}
    </ol>
  );
}

function Escalon({ puesto }: { puesto: PuestoPodio }) {
  const escalon = ESCALON[puesto.categoria];
  const { ganadores } = puesto;
  const empate = ganadores.length > 1;
  const nombres =
    ganadores.length === 0
      ? "Sin votos"
      : ganadores.length === 1
        ? ganadores[0].nombre
        : `${ganadores
            .slice(0, -1)
            .map(({ nombre }) => nombre)
            .join(", ")} y ${ganadores[ganadores.length - 1].nombre}`;

  return (
    <li className={cn("flex min-w-0 flex-col items-center", escalon.orden)}>
      <div
        className={cn(
          "flex w-full flex-col items-center gap-1.5 pb-2 text-center",
          "animate-[podio-ganador_500ms_cubic-bezier(0.22,0.61,0.36,1)_both] motion-reduce:animate-none",
          escalon.retraso,
        )}
      >
        {/* Cada parte, con su altura fija: así la escalera la marcan los
            escalones, tenga el nombre una línea o dos. */}
        <p className="flex h-8 items-end justify-center gap-1 text-[0.6875rem] leading-tight font-semibold tracking-wide text-muted-foreground uppercase">
          {puesto.categoria === "mvp" && (
            <Crown
              className="size-4 shrink-0 fill-amber-400 text-amber-500"
              aria-hidden
            />
          )}
          {escalon.nombre}
        </p>

        <div className={cn("flex items-center justify-center", escalon.hueco)}>
          {ganadores.length === 0 ? (
            <div
              className={cn(
                "flex items-center justify-center rounded-full border-2 border-dashed text-muted-foreground",
                escalon.foto,
              )}
              aria-hidden
            >
              ?
            </div>
          ) : (
            <div className="flex justify-center -space-x-4">
              {ganadores.slice(0, 3).map((jugador) => (
                <AvatarJugador
                  key={jugador.id}
                  foto={jugador.foto}
                  dorsal={jugador.dorsal}
                  tamanos="96px"
                  className={cn(
                    "rounded-full shadow-md ring-4 ring-card",
                    escalon.foto,
                    empate && "size-14 text-xl lg:size-16",
                  )}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex h-19 w-full flex-col items-center gap-0.5">
          <p
            className={cn(
              "w-full font-semibold break-words",
              empate
                ? "line-clamp-3 text-xs leading-[0.9375rem]"
                : "line-clamp-2 text-sm leading-tight",
            )}
          >
            {nombres}
          </p>
          {ganadores.length > 0 && (
            <p className="text-xs leading-4 text-muted-foreground">
              {empate
                ? `Empate a ${votos(puesto.votosGanador)}`
                : votos(puesto.votosGanador)}
            </p>
          )}
        </div>
      </div>

      <div
        aria-hidden
        className={cn(
          "flex w-full origin-bottom items-start justify-center rounded-t-xl pt-2",
          "animate-[podio-escalon_600ms_cubic-bezier(0.22,0.61,0.36,1)_both] motion-reduce:animate-none",
          escalon.altura,
          escalon.color,
        )}
      >
        <span className="titular text-4xl lg:text-5xl">{escalon.puesto}</span>
      </div>
    </li>
  );
}
