import { CalendarDays, CalendarPlus, ChevronRight, MapPin, Target } from "lucide-react";
import Link from "next/link";
import { EtiquetaPartido } from "@/components/partidos/etiqueta-partido";
import { Marcador } from "@/components/partidos/marcador";
import { formatearFechaHora } from "@/lib/fechas";
import { NOMBRE_CONDICION, type Partido } from "@/lib/partidos";
import { esPartidoDeLiga } from "@/lib/porra";
import { cn } from "@/lib/utils";
import { CuentaAtras } from "./cuenta-atras";

/**
 * Lo primero que se ve en el inicio, en los granates del club y de lado a
 * lado en el móvil: el próximo partido, con la cuenta atrás y el botón de
 * añadirlo al calendario; o, justo después de jugarse, el resultado con
 * quién marcó.
 */
export function PartidoDestacado({
  partido,
  modo,
  goleadores = [],
}: {
  partido: Partido;
  modo: "proximo" | "resultado";
  /** "Daniel (3)", "Iker Paisán"... para el resultado. */
  goleadores?: string[];
}) {
  return (
    <section
      aria-labelledby="titulo-partido-destacado"
      className="fondo-portada -mx-4 -mt-6 flex flex-col gap-5 px-5 pt-6 pb-7 lg:mx-0 lg:mt-0 lg:rounded-2xl lg:px-10 lg:py-8"
    >
      {/* El título de la página, para los lectores de pantalla. */}
      <h1 className="sr-only">Atlético Trelle</h1>

      <div className="flex items-center justify-between gap-3">
        <h2
          id="titulo-partido-destacado"
          className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-wide whitespace-nowrap text-[#6e1520] uppercase"
        >
          {modo === "proximo" ? "Próximo partido" : "Último resultado"}
        </h2>
        {partido.competicion && (
          <span className="min-w-0 truncate text-xs text-white/75">{partido.competicion}</span>
        )}
      </div>

      <Marcador partido={partido} grande />

      {modo === "proximo" ? (
        <>
          <div className="flex flex-col items-center gap-1 text-center text-sm text-white/90">
            <p className="flex items-center gap-1.5">
              <CalendarDays className="size-4 shrink-0" aria-hidden />
              {formatearFechaHora(partido.fecha_hora)}
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0" aria-hidden />
              {partido.campo
                ? `${partido.campo} · ${NOMBRE_CONDICION[partido.condicion].toLowerCase()}`
                : NOMBRE_CONDICION[partido.condicion]}
            </p>
          </div>

          <CuentaAtras inicio={partido.fecha_hora} />

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/partidos/${partido.id}`}
              className={cn(BOTON, "bg-white text-[#6e1520]")}
            >
              Ver partido
              <ChevronRight className="size-4" aria-hidden />
            </Link>
            {/* Un enlace normal: el archivo lo abre el calendario del móvil. */}
            <a
              href={`/partidos/${partido.id}/calendario.ics`}
              className={cn(BOTON, "bg-white text-[#6e1520]")}
            >
              <CalendarPlus className="size-4 shrink-0" aria-hidden />
              Añadir al calendario
            </a>
          </div>
          {/* La porra, en rojo para que destaque: solo en los de liga. */}
          {esPartidoDeLiga(partido.competicion) && (
            <Link
              href={`/partidos/porra#partido-${partido.id}`}
              className={cn(BOTON, "-mt-1 border border-white/40 bg-[#c8102e] text-white shadow-sm")}
            >
              <Target className="size-4 shrink-0" aria-hidden />
              Haz tu porra: ¿cómo quedará?
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-col items-center gap-2 text-center">
            <EtiquetaPartido partido={partido} />
            {goleadores.length > 0 && (
              <p className="text-sm text-white/90">
                <span className="sr-only">Goles: </span>
                <span aria-hidden>⚽ </span>
                {goleadores.join(", ")}
              </p>
            )}
          </div>
          <Link href={`/partidos/${partido.id}`} className={cn(BOTON, "bg-white text-[#6e1520]")}>
            Ver el partido
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </>
      )}
    </section>
  );
}

const BOTON =
  "flex min-h-12 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-center text-sm leading-tight font-bold outline-none focus-visible:ring-2 focus-visible:ring-white active:opacity-80";
