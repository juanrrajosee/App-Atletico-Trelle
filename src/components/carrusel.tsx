"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Tarjetas en fila que se pasan con el dedo (o con la rueda, en el
 * ordenador), encajando cada una en su sitio. La siguiente asoma por la
 * derecha para que se vea que hay más. Debajo, un punto por tarjeta: el de
 * la que se ve va relleno, y tocar uno lleva a esa.
 *
 * El desplazamiento lo hace el navegador (scroll-snap); aquí solo se mira
 * cuál se ve para los puntos.
 */
export function Carrusel({
  etiqueta,
  children,
  className,
}: {
  /** Qué hay dentro, para los lectores de pantalla ("Últimas noticias"). */
  etiqueta: string;
  children: ReactNode;
  className?: string;
}) {
  const diapositivas = Children.toArray(children);
  const fila = useRef<HTMLUListElement>(null);
  const [actual, setActual] = useState(0);

  useEffect(() => {
    const elemento = fila.current;
    if (!elemento) {
      return;
    }
    let pendiente = 0;
    const mirar = () => {
      pendiente = 0;
      const inicio = elemento.getBoundingClientRect().left;
      // La que tiene el borde izquierdo más cerca del de la fila.
      let mejor = 0;
      let distancia = Infinity;
      [...elemento.children].forEach((hijo, i) => {
        const d = Math.abs(hijo.getBoundingClientRect().left - inicio - paddingIzquierdo(elemento));
        if (d < distancia) {
          distancia = d;
          mejor = i;
        }
      });
      // Al llegar al final, la última (aunque no pueda ponerse a la izquierda).
      if (elemento.scrollLeft + elemento.clientWidth >= elemento.scrollWidth - 2) {
        mejor = elemento.children.length - 1;
      }
      setActual(mejor);
    };
    const alDesplazar = () => {
      if (!pendiente) {
        pendiente = requestAnimationFrame(mirar);
      }
    };
    elemento.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      elemento.removeEventListener("scroll", alDesplazar);
      cancelAnimationFrame(pendiente);
    };
  }, []);

  const irA = (i: number) => {
    const elemento = fila.current;
    const destino = elemento?.children[i] as HTMLElement | undefined;
    if (!elemento || !destino) {
      return;
    }
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    elemento.scrollTo({
      // La fila es "relative": la posición de cada tarjeta se mide desde ella.
      left: destino.offsetLeft - paddingIzquierdo(elemento),
      behavior: sinMovimiento ? "auto" : "smooth",
    });
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <ul
        ref={fila}
        aria-label={etiqueta}
        className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {diapositivas.map((diapositiva, i) => (
          <li
            key={i}
            className={cn(
              "flex shrink-0 snap-start",
              // Con una sola, ocupa todo el ancho; con más, asoma la siguiente.
              diapositivas.length === 1 ? "w-full" : "w-[85%] sm:w-[70%] lg:w-[85%]",
            )}
          >
            {diapositiva}
          </li>
        ))}
      </ul>

      {diapositivas.length > 1 && (
        <div className="flex justify-center">
          {diapositivas.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => irA(i)}
              aria-label={`Ir a la ${i + 1} de ${diapositivas.length}`}
              aria-current={i === actual ? "true" : undefined}
              // El punto es pequeño, pero el botón ocupa 32 px para el dedo.
              className="flex size-8 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                aria-hidden
                className={cn(
                  "block h-2 rounded-full transition-all motion-reduce:transition-none",
                  i === actual ? "w-6 bg-primary" : "w-2 bg-foreground/25",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function paddingIzquierdo(elemento: HTMLElement) {
  return parseFloat(getComputedStyle(elemento).paddingLeft) || 0;
}
