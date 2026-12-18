"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { FotoJugador } from "@/components/plantilla/foto-jugador";
import { cn } from "@/lib/utils";

export type JugadorCarrusel = {
  id: string;
  nombre: string;
  dorsal: number;
  /** Su foto, si ha dado permiso para publicarla. */
  foto: string | null;
  /** Lesionado o sancionado: solo lo ve el administrador. */
  estado: "lesionado" | "sancionado" | null;
};

/** Con menos jugadores que esto, no da la vuelta: se enseñan quietos. */
const MINIMO_BUCLE = 3;

/**
 * Las fotos de los jugadores de una línea, en fila, para pasarlas con el
 * dedo. El del centro va delante y en grande; los de los lados, más
 * pequeños y apagados, como si se fueran hacia atrás. Da la vuelta sin fin:
 * después del último vuelve el primero.
 *
 * Para dar la vuelta, la fila se pinta tres veces seguidas y siempre se
 * mira la del medio: al parar de deslizar en una de las copias de los lados,
 * se salta sin que se note a la misma tarjeta de la del medio. Las copias
 * no las leen los lectores de pantalla ni se llega a ellas con el teclado.
 *
 * Tocar a un jugador abre su ficha.
 */
export function CarruselJugadores({
  jugadores,
  titulo,
}: {
  jugadores: JugadorCarrusel[];
  /** "Delanteros": para los lectores de pantalla. */
  titulo: string;
}) {
  const fila = useRef<HTMLUListElement>(null);
  const enBucle = jugadores.length >= MINIMO_BUCLE;
  const copias = enBucle ? 3 : 1;
  const total = jugadores.length;

  useEffect(() => {
    const elemento = fila.current;
    if (!elemento) {
      return;
    }
    const tarjetas = () => [...elemento.children] as HTMLElement[];

    // Dónde queda centrada una tarjeta.
    const centrar = (tarjeta: HTMLElement) =>
      tarjeta.offsetLeft + tarjeta.offsetWidth / 2 - elemento.clientWidth / 2;

    // El tamaño y la luz de cada una según lo lejos que esté del centro.
    const pintar = () => {
      const todas = tarjetas();
      const paso =
        todas.length > 1 ? todas[1].offsetLeft - todas[0].offsetLeft : elemento.clientWidth;
      for (const tarjeta of todas) {
        const distancia = Math.abs(centrar(tarjeta) - elemento.scrollLeft);
        const t = Math.min(1, distancia / paso);
        tarjeta.style.transform = `scale(${1 - 0.16 * t})`;
        tarjeta.style.opacity = String(1 - 0.45 * t);
        tarjeta.style.zIndex = String(10 - Math.round(t * 5));
      }
    };

    // Si se ha parado en una copia de los lados, salta a la misma tarjeta
    // de la del medio. La del medio va de su primera tarjeta centrada a su
    // última centrada, con media tarjeta de margen a cada lado.
    const volverAlMedio = () => {
      if (!enBucle) return;
      const todas = tarjetas();
      const paso = todas[1].offsetLeft - todas[0].offsetLeft;
      const ancho = todas[total].offsetLeft - todas[0].offsetLeft;
      const desde = centrar(todas[total]) - paso / 2;
      const hasta = desde + ancho;
      if (elemento.scrollLeft < desde) {
        elemento.scrollLeft += ancho;
      } else if (elemento.scrollLeft >= hasta) {
        elemento.scrollLeft -= ancho;
      }
    };

    // Con uno o dos jugadores no hay nada que mover: se quedan quietos y
    // del mismo tamaño.
    if (!enBucle) {
      return;
    }

    // Al empezar: el primero de la copia del medio, en el centro.
    elemento.scrollLeft = centrar(tarjetas()[total]);
    pintar();

    let cuadro = 0;
    let parada = 0;
    const alDesplazar = () => {
      if (!cuadro) {
        cuadro = requestAnimationFrame(() => {
          cuadro = 0;
          pintar();
        });
      }
      // Cuando deja de moverse (también tras el impulso del dedo).
      clearTimeout(parada);
      parada = window.setTimeout(() => {
        volverAlMedio();
        pintar();
        centrada = masCercana();
      }, 150);
    };
    // Al cambiar el tamaño (por ejemplo, al girar el móvil) las tarjetas
    // cambian de ancho: se vuelve a centrar la que estaba en el centro.
    let centrada = enBucle ? total : 0;
    const masCercana = () => {
      let mejor = 0;
      let distancia = Infinity;
      tarjetas().forEach((tarjeta, i) => {
        const d = Math.abs(centrar(tarjeta) - elemento.scrollLeft);
        if (d < distancia) {
          distancia = d;
          mejor = i;
        }
      });
      return mejor;
    };
    const alCambiarTamano = () => {
      const tarjeta = tarjetas()[centrada];
      if (tarjeta && enBucle) {
        elemento.scrollLeft = centrar(tarjeta);
      }
      volverAlMedio();
      pintar();
    };

    elemento.addEventListener("scroll", alDesplazar, { passive: true });
    window.addEventListener("resize", alCambiarTamano);
    return () => {
      elemento.removeEventListener("scroll", alDesplazar);
      window.removeEventListener("resize", alCambiarTamano);
      cancelAnimationFrame(cuadro);
      clearTimeout(parada);
    };
  }, [enBucle, total]);

  // Las flechas (en el ordenador): una tarjeta a cada lado.
  const mover = (lado: 1 | -1) => {
    const elemento = fila.current;
    if (!elemento || elemento.children.length < 2) return;
    const [a, b] = elemento.children as unknown as HTMLElement[];
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    elemento.scrollBy({
      left: lado * (b.offsetLeft - a.offsetLeft),
      behavior: sinMovimiento ? "auto" : "smooth",
    });
  };

  return (
    // isolate: el orden de las tarjetas (la del centro, delante) se queda
    // dentro del carrusel y no pasa por encima de la cabecera de la web.
    <div className="relative isolate">
      <ul
        ref={fila}
        aria-label={titulo}
        className={cn(
          // El hueco de arriba y abajo deja ver la sombra de las tarjetas.
          "relative -mx-4 flex gap-3 overflow-x-auto px-4 py-4 [scrollbar-width:none] lg:mx-0 [&::-webkit-scrollbar]:hidden",
          enBucle ? "snap-x snap-mandatory" : "justify-center overflow-x-visible",
        )}
      >
        {Array.from({ length: copias }, (_, copia) =>
          jugadores.map((jugador) => {
            // Las copias de los lados, solo para la vista.
            const duplicada = enBucle && copia !== 1;
            return (
              <li
                key={`${copia}-${jugador.id}`}
                aria-hidden={duplicada || undefined}
                className={cn(
                  "shrink-0 snap-center",
                  // Con dos, más pequeñas para que quepan enteras.
                  enBucle || total === 1
                    ? "w-[58%] sm:w-[38%] lg:w-[19%]"
                    : "w-[44%] sm:w-[34%] lg:w-[17%]",
                )}
              >
                <Tarjeta
                  jugador={jugador}
                  href={`/plantilla/${jugador.id}`}
                  enfocable={!duplicada}
                />
              </li>
            );
          }),
        )}
      </ul>

      {enBucle && (
        <>
          <Flecha lado="izquierda" onClick={() => mover(-1)} />
          <Flecha lado="derecha" onClick={() => mover(1)} />
        </>
      )}
    </div>
  );
}

/** La tarjeta de un jugador: su foto (o su dorsal) con el nombre encima. */
function Tarjeta({
  jugador,
  href,
  enfocable,
}: {
  jugador: JugadorCarrusel;
  href: string;
  enfocable: boolean;
}) {
  return (
    <Link
      href={href}
      tabIndex={enfocable ? undefined : -1}
      className="relative block aspect-4/5 overflow-hidden rounded-2xl bg-muted shadow-lg ring-1 ring-black/5 outline-none focus-visible:ring-4 focus-visible:ring-ring active:opacity-90"
    >
      {jugador.foto ? (
        <FotoJugador
          ruta={jugador.foto}
          tamanos="(min-width: 64rem) 19vw, (min-width: 40rem) 38vw, 58vw"
          className="absolute inset-0"
        />
      ) : (
        // Sin foto (no todos dan permiso): el dorsal en grande.
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#8a1c2b] to-[#6e1520] pb-12 font-display text-8xl font-black text-white/90 tabular-nums"
        >
          {jugador.dorsal}
        </span>
      )}
      {jugador.estado && (
        <span className="absolute top-2 left-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#6e1520] uppercase">
          {jugador.estado === "lesionado" ? "Lesionado" : "Sancionado"}
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 flex items-end gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pt-10 pb-3 text-white">
        <span className="font-display text-3xl leading-none font-black tabular-nums">
          <span className="sr-only">Dorsal </span>
          {jugador.dorsal}
        </span>
        <span className="line-clamp-2 min-w-0 pb-0.5 text-base leading-tight font-semibold">
          {jugador.nombre}
        </span>
      </span>
    </Link>
  );
}

function Flecha({ lado, onClick }: { lado: "izquierda" | "derecha"; onClick: () => void }) {
  const Icono = lado === "izquierda" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={lado === "izquierda" ? "Jugador anterior" : "Jugador siguiente"}
      className={cn(
        // Solo en el ordenador: en el móvil se pasa con el dedo.
        "absolute top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border bg-card shadow-md outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring lg:flex",
        lado === "izquierda" ? "left-2" : "right-2",
      )}
    >
      <Icono className="size-5" aria-hidden />
    </button>
  );
}
