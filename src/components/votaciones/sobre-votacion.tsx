"use client";

import { ChevronRight, MailOpen } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Estado = "cerrado" | "abriendo" | "abierto";

/** Lo que tarda la solapa en abrirse antes de enseñar el podio. */
const DURACION_SOLAPA = 700;

/**
 * Los resultados de una votación recién cerrada, dentro de un sobre que se
 * abre al tocarlo: la solapa se levanta y sale el podio. Quien ya lo abrió
 * en este navegador lo ve abierto (sin animación) las siguientes veces, y
 * quien pide reducir el movimiento lo ve abrirse sin animar.
 */
export function SobreVotacion({
  partidoId,
  titulo,
  resultado,
  escudo,
  children,
}: {
  partidoId: string;
  /** "Atlético Trelle – C.D. Palmes". */
  titulo: string;
  /** "11-0". */
  resultado: string;
  /** El escudo que hace de sello del sobre. */
  escudo: ReactNode;
  /** El podio. */
  children: ReactNode;
}) {
  const [estado, setEstado] = useState<Estado>("cerrado");
  // Abierto en otra visita: se enseña sin animar.
  const [yaVisto, setYaVisto] = useState(false);
  const podio = useRef<HTMLDivElement>(null);
  const clave = `sobre-votacion:${partidoId}`;

  useEffect(() => {
    try {
      if (localStorage.getItem(clave)) {
        // Se lee al montar: en el servidor no hay localStorage.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setYaVisto(true);
        setEstado("abierto");
      }
    } catch {
      // Sin almacenamiento (modo privado...): se abre cada vez.
    }
  }, [clave]);

  function abrir() {
    try {
      localStorage.setItem(clave, "1");
    } catch {
      // Da igual: la próxima vez se volverá a abrir.
    }
    const sinMovimiento = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (sinMovimiento) {
      setEstado("abierto");
      return;
    }
    setEstado("abriendo");
    window.setTimeout(() => setEstado("abierto"), DURACION_SOLAPA);
  }

  // Al abrirlo, el foco pasa al podio para que el lector de pantalla lo lea.
  useEffect(() => {
    if (estado === "abierto" && !yaVisto) {
      podio.current?.focus();
    }
  }, [estado, yaVisto]);

  return (
    <section
      aria-labelledby={`${partidoId}-titulo-sobre`}
      className="overflow-hidden rounded-2xl border bg-card px-4 py-5 shadow-sm sm:px-6"
    >
      <div className="mb-4 text-center">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Votaciones de la afición
        </p>
        <h2
          id={`${partidoId}-titulo-sobre`}
          className="text-xl font-bold tracking-tight text-titulo"
        >
          {estado === "abierto" ? "¡Estos son los ganadores!" : "¡Ya hay resultados!"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {titulo} · {resultado}
        </p>
      </div>

      {estado === "abierto" ? (
        <div
          ref={podio}
          tabIndex={-1}
          className={cn(
            "flex flex-col gap-4 outline-none",
            yaVisto
              ? "[&_*]:animate-none"
              : "animate-in duration-500 fade-in zoom-in-95 motion-reduce:animate-none",
          )}
        >
          {children}
          <Link
            href={`/partidos/${partidoId}#votaciones`}
            className="mx-auto flex h-11 items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            Más información de las votaciones
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>
      ) : (
        <button
          type="button"
          onClick={abrir}
          disabled={estado === "abriendo"}
          aria-label={`Abrir el sobre con los ganadores de la votación de ${titulo}`}
          className="group mx-auto flex w-full max-w-xs flex-col items-center gap-4 rounded-xl p-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Sobre abriendo={estado === "abriendo"} sello={escudo} />
          <span
            className={cn(
              "flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity duration-300",
              estado === "abriendo" && "opacity-0",
            )}
          >
            <MailOpen className="size-4" aria-hidden />
            Toca para abrir
          </span>
        </button>
      )}
    </section>
  );
}

/**
 * El dibujo del sobre, en los granates del club: el cuerpo, los pliegues de
 * los lados y la solapa de arriba con el escudo como sello. Al abrirse, la
 * solapa gira hacia atrás.
 */
function Sobre({ abriendo, sello }: { abriendo: boolean; sello: ReactNode }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-[3/2] w-full [perspective:900px]",
        !abriendo &&
          "animate-[sobre-latido_2.4s_ease-in-out_infinite] motion-reduce:animate-none",
      )}
    >
      {/* Por dentro (se ve al abrirse) y la carta asomando. */}
      <div className="absolute inset-0 rounded-xl bg-[#4f0f17] shadow-lg" />
      <div
        className={cn(
          "absolute inset-x-[8%] top-[10%] bottom-[8%] rounded-md bg-white shadow transition-transform delay-300 duration-500 ease-out",
          abriendo && "-translate-y-[28%]",
        )}
      />
      {/* Los pliegues: los lados y la parte de abajo. */}
      <div className="absolute inset-0 rounded-xl bg-[#741826] [clip-path:polygon(0_0,52%_56%,0_100%)]" />
      <div className="absolute inset-0 rounded-xl bg-[#741826] [clip-path:polygon(100%_0,48%_56%,100%_100%)]" />
      <div className="absolute inset-0 rounded-xl bg-[#801b29] [clip-path:polygon(0_100%,50%_48%,100%_100%)]" />
      {/* La solapa, con el sello. */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-[58%] origin-top [transform-style:preserve-3d]",
          abriendo
            ? "z-0 animate-[sobre-solapa_700ms_ease-in-out_forwards]"
            : "z-10",
        )}
      >
        <div className="absolute inset-0 rounded-t-xl bg-[#8a1c2b] [clip-path:polygon(0_0,100%_0,50%_100%)] [backface-visibility:hidden]" />
        <div
          className={cn(
            "absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-white p-1 shadow-md transition-opacity duration-200 [backface-visibility:hidden]",
            abriendo && "opacity-0",
          )}
        >
          {sello}
        </div>
      </div>
    </div>
  );
}
