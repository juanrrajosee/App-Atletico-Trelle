"use client";

import { Check, Minus, Pencil, Plus } from "lucide-react";
import { useActionState, useState } from "react";
import type { EstadoPorra } from "@/app/(publico)/partidos/porra/acciones";
import { Escudo } from "@/components/escudo";
import { EscudoRival } from "@/components/escudo-rival";
import { Button } from "@/components/ui/button";
import { formatearFechaHora } from "@/lib/fechas";
import { equipos, type Equipo, type Partido } from "@/lib/partidos";
import { MAXIMO_GOLES_PORRA, MINUTOS_CIERRE_PORRA } from "@/lib/porra";

type Goles = { favor: number; contra: number };

/**
 * La apuesta de un partido. Sin apostar todavía, o al tocar «Editar»: los
 * dos equipos (el de casa a la izquierda), cada uno con sus goles y los
 * botones de quitar y poner, y el botón de guardar. Ya guardada, se queda
 * en una línea: los escudos con el resultado y el botón de editar. Hasta 5
 * minutos antes del partido se puede cambiar.
 */
export function ApuestaPartido({
  partido,
  pronostico,
  accion,
}: {
  partido: Partido;
  /** Lo que ya apostó, si apostó. */
  pronostico: Goles | null;
  accion: (estado: EstadoPorra, datos: FormData) => Promise<EstadoPorra>;
}) {
  // Lo guardado: lo que había al llegar o, tras guardar, lo nuevo.
  const [guardado, setGuardado] = useState(pronostico);
  const [editando, setEditando] = useState(pronostico === null);
  const [favor, setFavor] = useState(pronostico?.favor ?? 0);
  const [contra, setContra] = useState(pronostico?.contra ?? 0);
  const [local, visitante] = equipos(partido);

  const [estado, enviar, pendiente] = useActionState(
    async (anterior: EstadoPorra, datos: FormData) => {
      const resultado = await accion(anterior, datos);
      if (!resultado.error) {
        // Guardada: se cierra y se queda resumida.
        setGuardado({ favor, contra });
        setEditando(false);
      }
      return resultado;
    },
    { error: null },
  );

  const goles = (equipo: Equipo, de: Goles) => (equipo.esTrelle ? de.favor : de.contra);

  if (guardado && !editando) {
    return (
      <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">{formatearFechaHora(partido.fecha_hora)}</p>
        <div className="flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-2">
            <span className="sr-only">
              Tu apuesta: {local.nombre} {goles(local, guardado)}, {visitante.nombre}{" "}
              {goles(visitante, guardado)}
            </span>
            <EscudoEquipo equipo={local} tamano={32} />
            <span
              aria-hidden
              className="font-display text-2xl font-black tracking-tight whitespace-nowrap text-titulo tabular-nums"
            >
              {goles(local, guardado)}
              <span className="px-1 text-muted-foreground">–</span>
              {goles(visitante, guardado)}
            </span>
            <EscudoEquipo equipo={visitante} tamano={32} />
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-10 shrink-0"
            onClick={() => {
              setFavor(guardado.favor);
              setContra(guardado.contra);
              setEditando(true);
            }}
          >
            <Pencil aria-hidden />
            Editar
          </Button>
        </div>
        <p className="flex items-start gap-1.5 text-sm font-medium text-acento">
          <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
          Apuesta guardada. Puedes cambiarla hasta {MINUTOS_CIERRE_PORRA} minutos antes de que
          empiece.
        </p>
      </div>
    );
  }

  const marcador = (equipo: Equipo) =>
    equipo.esTrelle
      ? { valor: favor, cambiar: setFavor }
      : { valor: contra, cambiar: setContra };

  return (
    <form action={enviar} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <p className="text-center text-xs text-muted-foreground">
        {formatearFechaHora(partido.fecha_hora)}
      </p>
      <input type="hidden" name="favor" value={favor} />
      <input type="hidden" name="contra" value={contra} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2">
        {[local, visitante].map((equipo, i) => {
          const { valor, cambiar } = marcador(equipo);
          const nombre = equipo.nombre;
          return (
            <div key={nombre} className={i === 0 ? "order-1" : "order-3"}>
              <div className="flex flex-col items-center gap-2">
                <EscudoEquipo equipo={equipo} tamano={44} />
                <p className="line-clamp-2 min-h-10 text-center text-sm leading-tight font-medium [overflow-wrap:anywhere]">
                  {nombre}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-10 rounded-full"
                    disabled={valor === 0}
                    onClick={() => cambiar(Math.max(0, valor - 1))}
                    aria-label={`Un gol menos para ${nombre}`}
                  >
                    <Minus aria-hidden />
                  </Button>
                  <output
                    aria-live="polite"
                    aria-label={`Goles de ${nombre}`}
                    className="w-9 text-center font-display text-3xl font-black text-titulo tabular-nums"
                  >
                    {valor}
                  </output>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-10 rounded-full"
                    disabled={valor === MAXIMO_GOLES_PORRA}
                    onClick={() => cambiar(Math.min(MAXIMO_GOLES_PORRA, valor + 1))}
                    aria-label={`Un gol más para ${nombre}`}
                  >
                    <Plus aria-hidden />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
        <span aria-hidden className="order-2 pt-3 text-2xl font-black text-muted-foreground">
          –
        </span>
      </div>

      {estado.error && (
        <p role="alert" className="text-center text-sm text-destructive">
          {estado.error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={pendiente} className="h-11 flex-1">
          {pendiente ? "Guardando…" : guardado ? "Guardar cambios" : "Guardar apuesta"}
        </Button>
        {guardado && (
          <Button
            type="button"
            variant="outline"
            className="h-11"
            disabled={pendiente}
            onClick={() => setEditando(false)}
          >
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

/** El escudo de un equipo: el del club o el del rival (o un hueco si no hay). */
function EscudoEquipo({ equipo, tamano }: { equipo: Equipo; tamano: number }) {
  return equipo.esTrelle ? (
    <Escudo tamano={tamano} decorativo />
  ) : (
    <EscudoRival
      nombre={equipo.nombre}
      tamano={tamano}
      sinEscudo={
        <span
          aria-hidden
          className="shrink-0 rounded-full bg-muted"
          style={{ width: tamano, height: tamano }}
        />
      }
    />
  );
}
