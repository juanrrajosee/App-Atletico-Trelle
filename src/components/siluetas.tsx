import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Las piezas de las pantallas de carga (los loading.tsx): bloques grises
 * que laten con la forma de lo que va a aparecer, para que la página no se
 * quede en blanco ni dé un salto al llegar. Quien pide reducir el
 * movimiento los ve quietos.
 */

/** Un bloque gris. El tamaño y la forma, en className. */
export function Silueta({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-md bg-muted motion-reduce:animate-none", className)}
    />
  );
}

/**
 * Lo de fuera de todas: anuncia que se está cargando a los lectores de
 * pantalla y esconde las siluetas.
 */
export function PantallaCarga({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" className={cn("flex flex-col gap-6", className)}>
      <span className="sr-only">Cargando…</span>
      <div aria-hidden className="contents">
        {children}
      </div>
    </div>
  );
}

/** Las pestañas de arriba (Calendario | Clasificación...). */
export function SiluetaPestanas() {
  return <Silueta className="h-12 rounded-full lg:max-w-md" />;
}

/** El título de la página y la línea de debajo (la temporada...). */
export function SiluetaTitulo({ conSelector = false }: { conSelector?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex flex-col gap-2">
        <Silueta className="h-7 w-40" />
        <Silueta className="h-4 w-28" />
      </div>
      {conSelector && <Silueta className="h-10 w-28 rounded-full" />}
    </div>
  );
}

/** Una lista en tarjeta: filas con un círculo, dos líneas y un dato. */
export function SiluetaLista({ filas, conTitulo = true }: { filas: number; conTitulo?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {conTitulo && <Silueta className="h-4 w-28" />}
      <div className="divide-y overflow-hidden rounded-xl border bg-card">
        {Array.from({ length: filas }, (_, i) => (
          <div key={i} className="flex min-h-14 items-center gap-3 px-4 py-2">
            <Silueta className="size-9 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Silueta className="h-4 w-3/5" />
              <Silueta className="h-3 w-2/5" />
            </div>
            <Silueta className="h-4 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Un podio de tres, como el de estadísticas y votaciones, y lista debajo. */
export function SiluetaPodio({ filas = 2 }: { filas?: number }) {
  // El primero en medio y más alto; el segundo a la izquierda.
  const puestos = [
    { orden: "order-2", foto: "size-20", escalon: "h-12" },
    { orden: "order-1", foto: "size-16", escalon: "h-8" },
    { orden: "order-3", foto: "size-16", escalon: "h-5" },
  ];
  return (
    <div className="flex flex-col gap-2">
      <Silueta className="h-4 w-28" />
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="grid grid-cols-3 items-end gap-2 px-3 pt-4">
          {puestos.map(({ orden, foto, escalon }) => (
            <div key={orden} className={cn("flex flex-col items-center gap-2", orden)}>
              <Silueta className={cn("rounded-full", foto)} />
              <Silueta className="h-4 w-4/5" />
              <Silueta className="mb-2 h-5 w-3/5" />
              <Silueta className={cn("w-full rounded-t-lg rounded-b-none", escalon)} />
            </div>
          ))}
        </div>
        {filas > 0 && (
          <div className="divide-y border-t">
            {Array.from({ length: filas }, (_, i) => (
              <div key={i} className="flex min-h-14 items-center gap-3 px-4 py-2">
                <Silueta className="size-9 shrink-0 rounded-full" />
                <Silueta className="h-4 flex-1" />
                <Silueta className="h-4 w-12" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Una tarjeta de partido: los dos equipos, cada uno con su escudo. */
export function SiluetaPartido() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-3">
      <Silueta className="h-3 w-32" />
      {[0, 1].map((i) => (
        <div key={i} className="flex items-center gap-2">
          <Silueta className="size-5 rounded-full" />
          <Silueta className="h-4 flex-1" />
          <Silueta className="h-4 w-5" />
        </div>
      ))}
    </div>
  );
}

/**
 * Un bloque granate (el partido del inicio, la tarjeta de la clasificación,
 * la cabecera de una ficha), con sus siluetas en blanco translúcido.
 */
export function BloqueGranate({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("fondo-portada flex flex-col gap-5", className)}>{children}</div>;
}
