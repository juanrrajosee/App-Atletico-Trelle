"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Una fila que se desplaza de lado y, al abrirse, se coloca al final: así,
 * si no cabe entera, lo primero que se ve es lo último (los partidos más
 * recientes).
 */
export function FilaAlFinal({ children, className }: { children: ReactNode; className?: string }) {
  const fila = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const elemento = fila.current;
    if (elemento) {
      elemento.scrollLeft = elemento.scrollWidth;
    }
  }, []);
  return (
    <ol ref={fila} className={className}>
      {children}
    </ol>
  );
}
