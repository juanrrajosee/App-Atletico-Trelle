"use client";

import { Check, CircleCheck, PartyPopper } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import type { EstadoVoto } from "@/app/(publico)/votaciones/acciones";
import { Button } from "@/components/ui/button";
import type { CategoriaVotacion } from "@/lib/votaciones";
import { cn } from "@/lib/utils";
import { AvatarJugador } from "./avatar-jugador";

export type Candidato = {
  id: string;
  nombre: string;
  dorsal: number;
  foto: string | null;
};

export type PasoVoto = {
  categoria: CategoriaVotacion;
  /** "MVP del partido". */
  nombre: string;
  /** "Entre los que jugaron." */
  descripcion: string;
  candidatos: Candidato[];
  /** A quién votó ya esta cuenta, si votó. */
  votado: string | null;
};

/**
 * Votar paso a paso: una categoría cada vez, con las fotos de los
 * candidatos. Se toca a uno, se confirma y se pasa a la siguiente. Al
 * acabar, el resumen de los votos. Los votos no se pueden cambiar.
 */
export function AsistenteVoto({
  pasos,
  accion,
  cierre,
}: {
  pasos: PasoVoto[];
  accion: (
    categoria: CategoriaVotacion,
    anterior: EstadoVoto,
    jugadorId: string,
  ) => Promise<EstadoVoto>;
  /** "mañana a las 19:42". */
  cierre: string | null;
}) {
  // Lo votado: lo que ya venía y lo que se vota ahora.
  const [votados, setVotados] = useState<Partial<Record<CategoriaVotacion, string>>>(
    () =>
      Object.fromEntries(
        pasos.flatMap(({ categoria, votado }) => (votado ? [[categoria, votado]] : [])),
      ),
  );
  const [elegido, setElegido] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, empezar] = useTransition();
  const titulo = useRef<HTMLHeadingElement>(null);
  const primeraVez = useRef(true);

  const indice = pasos.findIndex(({ categoria }) => !votados[categoria]);
  const paso = indice === -1 ? null : pasos[indice];

  // Al pasar de categoría, el foco va a su título (y la pantalla, con él).
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false;
      return;
    }
    titulo.current?.focus();
  }, [indice]);

  function votar() {
    if (!paso || !elegido) {
      return;
    }
    const jugadorId = elegido;
    empezar(async () => {
      const resultado = await accion(paso.categoria, { error: null }, jugadorId);
      if (resultado.error) {
        setError(resultado.error);
        return;
      }
      setError(null);
      setElegido(null);
      setVotados((anteriores) => ({ ...anteriores, [paso.categoria]: jugadorId }));
    });
  }

  const nombreElegido = paso?.candidatos.find(({ id }) => id === elegido)?.nombre;

  return (
    <div className="flex flex-col gap-4">
      <Progreso pasos={pasos} votados={votados} actual={indice} />

      {paso ? (
        <div
          key={paso.categoria}
          className="flex flex-col gap-4 animate-in duration-300 fade-in slide-in-from-right-4 motion-reduce:animate-none"
        >
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Paso {indice + 1} de {pasos.length}
            </p>
            <h3
              ref={titulo}
              tabIndex={-1}
              className="scroll-mt-24 text-xl font-bold tracking-tight text-titulo outline-none"
            >
              {paso.nombre}
            </h3>
            <p className="text-sm text-muted-foreground">{paso.descripcion}</p>
          </div>

          <div
            role="radiogroup"
            aria-label={paso.nombre}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            {paso.candidatos.map((candidato) => {
              const activo = elegido === candidato.id;
              return (
                <button
                  key={candidato.id}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  onClick={() => {
                    setElegido(candidato.id);
                    setError(null);
                  }}
                  className={cn(
                    "group relative flex flex-col overflow-hidden rounded-xl border bg-card text-left transition duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                    activo
                      ? "border-acento ring-2 ring-acento"
                      : "hover:border-foreground/30 active:scale-[0.98]",
                  )}
                >
                  <AvatarJugador
                    foto={candidato.foto}
                    dorsal={candidato.dorsal}
                    tamanos="(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw"
                    className="aspect-[4/5] w-full text-5xl"
                  />
                  <span className="flex items-center gap-2 px-3 py-2">
                    <span className="text-sm font-bold text-muted-foreground tabular-nums">
                      {candidato.dorsal}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                      {candidato.nombre}
                    </span>
                  </span>
                  {activo && (
                    <span className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-acento text-acento-foreground shadow-md animate-in zoom-in-50 motion-reduce:animate-none">
                      <Check className="size-5" aria-hidden />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* A mano encima de la barra de navegación: la lista puede ser larga. */}
          <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] -mx-4 flex flex-col gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur lg:bottom-0 lg:mx-0 lg:rounded-xl lg:border">
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button
              type="button"
              onClick={votar}
              disabled={!elegido || pendiente}
              className="h-12 w-full text-base"
            >
              {pendiente
                ? "Votando…"
                : nombreElegido
                  ? `Votar a ${nombreElegido}`
                  : "Toca a un jugador"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Tu voto no se puede cambiar.
            </p>
          </div>
        </div>
      ) : (
        <Gracias pasos={pasos} votados={votados} cierre={cierre} />
      )}
    </div>
  );
}

/** Las categorías como una barra de pasos: hechas, la actual y las que faltan. */
function Progreso({
  pasos,
  votados,
  actual,
}: {
  pasos: PasoVoto[];
  votados: Partial<Record<CategoriaVotacion, string>>;
  actual: number;
}) {
  return (
    <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${pasos.length}, 1fr)` }}>
      {pasos.map(({ categoria, nombre, candidatos }, i) => {
        const votado = votados[categoria];
        const jugador = candidatos.find(({ id }) => id === votado);
        return (
          <li key={categoria} className="flex min-w-0 flex-col gap-1.5">
            <span
              className={cn(
                "h-1.5 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                votado ? "bg-acento" : i === actual ? "bg-acento/40" : "bg-muted",
              )}
            />
            <span
              className={cn(
                "truncate text-xs",
                i === actual ? "font-semibold" : "text-muted-foreground",
              )}
            >
              {votado ? (
                <>
                  <span className="sr-only">{nombre}: votado a </span>
                  <CircleCheck className="mr-1 inline size-3.5 align-[-0.15em]" aria-hidden />
                  {jugador?.nombre ?? "Votado"}
                </>
              ) : (
                nombre
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Al acabar: a quién ha votado en cada categoría. */
function Gracias({
  pasos,
  votados,
  cierre,
}: {
  pasos: PasoVoto[];
  votados: Partial<Record<CategoriaVotacion, string>>;
  cierre: string | null;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card px-4 py-6 text-center animate-in duration-500 fade-in zoom-in-95 motion-reduce:animate-none">
      <PartyPopper className="size-10 text-acento" aria-hidden />
      <div>
        <p className="text-xl font-bold tracking-tight text-titulo">
          ¡Gracias por votar!
        </p>
        <p className="text-sm text-muted-foreground">
          Los ganadores salen en el inicio al cerrarse la votación
          {cierre && `, ${cierre}`}.
        </p>
      </div>
      <ul className="grid w-full max-w-md grid-cols-3 gap-3">
        {pasos.map(({ categoria, nombre, candidatos }) => {
          const jugador = candidatos.find(({ id }) => id === votados[categoria]);
          if (!jugador) {
            return null;
          }
          return (
            <li key={categoria} className="flex min-w-0 flex-col items-center gap-1.5">
              <AvatarJugador
                foto={jugador.foto}
                dorsal={jugador.dorsal}
                tamanos="64px"
                className="size-16 rounded-full text-2xl ring-2 ring-acento"
              />
              <span className="w-full truncate text-sm font-semibold">{jugador.nombre}</span>
              <span className="text-xs text-muted-foreground">{nombre}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
