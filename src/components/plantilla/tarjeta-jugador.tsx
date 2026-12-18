import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Jugador } from "@/app/(publico)/plantilla/datos";
import { Dorsal } from "@/components/plantilla/dorsal";
import { EtiquetaEstado } from "@/components/plantilla/etiqueta-estado";
import { FotoJugador } from "@/components/plantilla/foto-jugador";
import { NOMBRE_POSICION, nombreVisible } from "@/lib/plantilla";
import { cn } from "@/lib/utils";

/** Las tarjetas de unos jugadores, una debajo de otra. */
export function ListaJugadores({
  jugadores,
  grande = false,
}: {
  jugadores: Jugador[];
  /** Con la foto más grande (en la página de cada línea). */
  grande?: boolean;
}) {
  return (
    <ul className="flex flex-col gap-2">
      {jugadores.map((jugador) => (
        // El id, para llegar a él desde el carrusel (#jugador-...).
        <li
          key={jugador.id}
          id={`jugador-${jugador.id}`}
          // El que se ha tocado en el carrusel, marcado al llegar.
          className="scroll-mt-24 rounded-xl target:ring-2 target:ring-acento target:ring-offset-2 target:ring-offset-background"
        >
          <TarjetaJugador jugador={jugador} grande={grande} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Un jugador. Con foto, la foto es grande (con su dorsal en la esquina) y al
 * lado van el nombre, la posición y el estado; en el ordenador, un poco más
 * grande todavía. Sin foto, la fila compacta con el dorsal.
 */
export function TarjetaJugador({ jugador, grande = false }: { jugador: Jugador; grande?: boolean }) {
  const conFoto = jugador.foto !== null;
  // Lesionado o sancionado (solo lo ve el administrador).
  const estado =
    jugador.estado === "lesionado" || jugador.estado === "sancionado"
      ? jugador.estado
      : null;

  return (
    <Link
      href={`/plantilla/${jugador.id}`}
      className={cn(
        "tarjeta-elevable flex min-h-14 items-center gap-3 rounded-xl border bg-card px-4 py-2 shadow-xs",
        conFoto && "gap-4 py-3 lg:gap-5",
      )}
    >
      {jugador.foto ? (
        // Con foto, ocupa el hueco del dorsal y este pasa a chapa en la
        // esquina: todas las filas siguen alineadas.
        <span className="relative shrink-0">
          <FotoJugador
            ruta={jugador.foto}
            tamanos={grande ? "(min-width: 64rem) 160px, 128px" : "(min-width: 64rem) 112px, 96px"}
            className={cn("aspect-4/5 rounded-lg", grande ? "w-32 lg:w-40" : "w-24 lg:w-28")}
          />
          <span className="absolute -right-2 -bottom-2 min-w-7 rounded-full bg-primary px-1.5 text-center text-base leading-7 font-bold text-primary-foreground tabular-nums ring-2 ring-card">
            <span className="sr-only">Dorsal </span>
            {jugador.dorsal}
          </span>
        </span>
      ) : (
        <Dorsal numero={jugador.dorsal} />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className={cn(
            "font-medium",
            conFoto
              ? "line-clamp-2 text-lg leading-tight font-semibold lg:text-xl"
              : "truncate",
          )}
        >
          {nombreVisible(jugador)}
        </span>
        {jugador.apodo && (
          <span className="truncate text-xs text-muted-foreground">
            {jugador.nombre} {jugador.apellidos}
          </span>
        )}
        {conFoto && (
          <span className="mt-0.5 truncate text-sm text-muted-foreground">
            {NOMBRE_POSICION[jugador.posicion]}
          </span>
        )}
        {/* Con foto, la etiqueta va debajo y no le quita sitio al nombre. */}
        {estado && conFoto && (
          <span className="mt-1.5 flex">
            <EtiquetaEstado estado={estado} />
          </span>
        )}
      </span>
      {estado && !conFoto && <EtiquetaEstado estado={estado} />}
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
    </Link>
  );
}
