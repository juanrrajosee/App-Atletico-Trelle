import { Trophy } from "lucide-react";
import Link from "next/link";
import { AvatarJugador } from "@/components/votaciones/avatar-jugador";
import { cn } from "@/lib/utils";

export type FilaClasificacion = {
  jugadorId: string;
  nombre: string;
  /** Su dorsal, para la cara si no tiene foto. */
  dorsal: number;
  /** Su foto, si ha dado permiso para publicarla. */
  foto: string | null;
  /** Línea pequeña bajo el nombre (por ejemplo, "2 veces MVP"). */
  detalle?: string;
  /** Lo que se enseña a la derecha (por ejemplo, "5 votos"). */
  valor: string;
  /**
   * Lo que decide el puesto: dos filas con la misma clave empatan y lo
   * comparten.
   */
  clave: string;
};

/** Cuántos van al podio. */
const EN_PODIO = 3;

/** Los colores de las medallas: oro, plata y bronce. */
const MEDALLA: Record<number, { aro: string; escalon: string; nombre: string }> = {
  1: { aro: "ring-amber-400", escalon: "h-12 bg-acento", nombre: "oro" },
  2: { aro: "ring-slate-300", escalon: "h-8 bg-acento/75", nombre: "plata" },
  3: { aro: "ring-orange-400", escalon: "h-5 bg-acento/55", nombre: "bronce" },
};

/**
 * Una clasificación de jugadores, ya ordenada de mejor a peor. Quien empata
 * comparte puesto. Los tres primeros suben a un podio con su foto (el
 * primero en medio y más alto, el segundo a la izquierda y el tercero a la
 * derecha) y el resto sigue debajo en lista. Cada jugador lleva a su ficha.
 */
export function Clasificacion({
  titulo,
  filas,
  maximo = 10,
  podio = true,
}: {
  titulo: string;
  filas: FilaClasificacion[];
  /** Cuántos se enseñan como mucho, contando los del podio. */
  maximo?: number;
  /** Si los primeros suben al podio (no, por ejemplo, en las tarjetas). */
  podio?: boolean;
}) {
  if (filas.length === 0) {
    return null;
  }

  const conPuesto = filas.slice(0, maximo).map((fila) => ({
    fila,
    puesto: filas.findIndex((otra) => otra.clave === fila.clave) + 1,
  }));
  const arriba = podio ? conPuesto.slice(0, EN_PODIO) : [];
  const resto = podio ? conPuesto.slice(EN_PODIO) : conPuesto;

  return (
    <section className="flex flex-col gap-2">
      <h3 className="titulo-apartado">{titulo}</h3>
      <div className="overflow-hidden rounded-xl border bg-card">
        {arriba.length > 0 && <Podio puestos={arriba} />}
        {resto.length > 0 && (
          <ol
            start={arriba.length + 1}
            className={cn("divide-y", arriba.length > 0 && "border-t")}
          >
            {resto.map(({ fila, puesto }) => (
              <li key={fila.jugadorId}>
                <Link
                  href={`/plantilla/${fila.jugadorId}`}
                  className="flex min-h-14 items-center gap-3 px-4 py-2 active:bg-accent"
                >
                  <span className="w-5 shrink-0 text-center text-sm font-semibold text-muted-foreground tabular-nums">
                    {puesto}
                  </span>
                  <AvatarJugador
                    foto={fila.foto}
                    dorsal={fila.dorsal}
                    tamanos="36px"
                    className="size-9 shrink-0 rounded-full text-sm"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{fila.nombre}</span>
                    {fila.detalle && (
                      <span className="text-xs text-muted-foreground">{fila.detalle}</span>
                    )}
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {fila.valor}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/**
 * Los tres primeros, en orden en el código (para los lectores de pantalla)
 * y colocados como en un podio con `order`. Con empate, los empatados
 * llevan la misma medalla y el mismo escalón.
 */
function Podio({ puestos }: { puestos: { fila: FilaClasificacion; puesto: number }[] }) {
  // Dónde va cada uno: el primero en medio, el segundo a la izquierda.
  const ORDEN = ["order-2", "order-1", "order-3"];
  // Los textos, con su alto fijo: así la escalera la marcan los escalones,
  // tenga el nombre una línea o dos.
  const conDetalle = puestos.some(({ fila }) => fila.detalle);

  return (
    <ol className="grid grid-cols-3 items-end gap-2 bg-gradient-to-b from-acento/8 to-transparent px-3 pt-4">
      {puestos.map(({ fila, puesto }, i) => {
        const medalla = MEDALLA[puesto] ?? MEDALLA[3];
        // Los empatados en el primer puesto, igual de grandes.
        const primero = puesto === 1;
        return (
          <li key={fila.jugadorId} className={cn("flex min-w-0 flex-col", ORDEN[i])}>
            <Link
              href={`/plantilla/${fila.jugadorId}`}
              className="flex flex-col items-center gap-1.5 rounded-lg px-1 pb-2 text-center active:opacity-80"
            >
              <span className="sr-only">
                Puesto {puesto}, medalla de {medalla.nombre}:{" "}
              </span>
              <span className="relative">
                <AvatarJugador
                  foto={fila.foto}
                  dorsal={fila.dorsal}
                  tamanos={primero ? "80px" : "64px"}
                  className={cn(
                    "rounded-full shadow-md ring-4",
                    medalla.aro,
                    primero ? "size-20 text-3xl" : "size-16 text-2xl",
                  )}
                />
                {puesto === 1 && (
                  <span
                    aria-hidden
                    className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full bg-amber-400 text-white shadow"
                  >
                    <Trophy className="size-4" />
                  </span>
                )}
              </span>
              <span
                className="mt-1 line-clamp-2 h-9 w-full text-sm leading-[1.125rem] font-semibold break-words"
              >
                {fila.nombre}
              </span>
              <span
                className={cn(
                  "line-clamp-2 flex h-10 items-start justify-center font-display leading-5 font-black tracking-tight text-titulo tabular-nums",
                  primero ? "text-lg" : "text-base",
                )}
              >
                {fila.valor}
              </span>
              {conDetalle && (
                <span className="line-clamp-2 h-8 text-xs leading-4 text-muted-foreground">
                  {fila.detalle}
                </span>
              )}
            </Link>
            <span aria-hidden className={cn("w-full rounded-t-lg", medalla.escalon)} />
          </li>
        );
      })}
    </ol>
  );
}
