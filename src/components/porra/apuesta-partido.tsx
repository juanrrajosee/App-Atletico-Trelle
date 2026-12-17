"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useActionState, useState } from "react";
import type { EstadoPorra } from "@/app/(publico)/partidos/porra/acciones";
import { Escudo } from "@/components/escudo";
import { EscudoRival } from "@/components/escudo-rival";
import { Button } from "@/components/ui/button";
import { formatearFechaHora } from "@/lib/fechas";
import { equipos, type Partido } from "@/lib/partidos";
import { MAXIMO_GOLES_PORRA } from "@/lib/porra";

/**
 * La apuesta de un partido: los dos equipos, como se juega (el de casa a la
 * izquierda), cada uno con sus goles y los botones de quitar y poner, y el
 * botón de guardar. Hasta que empieza el partido se puede cambiar.
 */
export function ApuestaPartido({
  partido,
  pronostico,
  accion,
}: {
  partido: Partido;
  /** Lo que ya apostó, si apostó. */
  pronostico: { favor: number; contra: number } | null;
  accion: (estado: EstadoPorra, datos: FormData) => Promise<EstadoPorra>;
}) {
  const [estado, enviar, pendiente] = useActionState(accion, { error: null });
  const [favor, setFavor] = useState(pronostico?.favor ?? 0);
  const [contra, setContra] = useState(pronostico?.contra ?? 0);
  const [local, visitante] = equipos(partido);
  // Lo guardado: lo de antes o, tras guardar, lo que hay en pantalla.
  const [guardado, setGuardado] = useState(pronostico);
  const cambiado = !guardado || guardado.favor !== favor || guardado.contra !== contra;

  const lado = (esTrelle: boolean) =>
    esTrelle
      ? { valor: favor, cambiar: setFavor }
      : { valor: contra, cambiar: setContra };

  return (
    <form
      action={async (datos) => {
        enviar(datos);
        setGuardado({ favor, contra });
      }}
      className="flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <p className="text-center text-xs text-muted-foreground">
        {formatearFechaHora(partido.fecha_hora)}
      </p>
      <input type="hidden" name="favor" value={favor} />
      <input type="hidden" name="contra" value={contra} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2">
        {[local, visitante].map((equipo, i) => {
          const { valor, cambiar } = lado(equipo.esTrelle);
          const nombre = equipo.nombre;
          return (
            <div key={nombre} className={i === 0 ? "order-1" : "order-3"}>
              <div className="flex flex-col items-center gap-2">
                {equipo.esTrelle ? (
                  <Escudo tamano={44} decorativo />
                ) : (
                  <EscudoRival
                    nombre={nombre}
                    tamano={44}
                    sinEscudo={<span aria-hidden className="size-11 rounded-full bg-muted" />}
                  />
                )}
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

      {!cambiado && !estado.error && !pendiente ? (
        <p className="flex h-11 items-center justify-center gap-1.5 text-sm font-medium text-acento">
          <Check className="size-4" aria-hidden />
          Apuesta guardada. Puedes cambiarla hasta que empiece.
        </p>
      ) : (
        <Button type="submit" disabled={pendiente} className="h-11">
          {pendiente ? "Guardando…" : guardado ? "Cambiar apuesta" : "Guardar apuesta"}
        </Button>
      )}
    </form>
  );
}
