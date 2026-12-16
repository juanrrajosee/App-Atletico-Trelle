"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import {
  startTransition,
  useActionState,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { esEquipoTrelle } from "@/lib/clasificacion";
import { cn } from "@/lib/utils";
import type { EstadoClasificacion, FilaEditor } from "../validacion";

type Letra = "" | "G" | "E" | "P";

/** Lo que se va rellenando de cada equipo: los números, como se escriben. */
type Fila = {
  clave: number;
  equipo: string;
  ganados: string;
  empatados: string;
  perdidos: string;
  sancion: string;
  ultimos: Letra[];
  zona: FilaEditor["zona"];
};

export type FilaInicial = Omit<FilaEditor, "ganados" | "empatados" | "perdidos" | "sancion"> & {
  ganados: number;
  empatados: number;
  perdidos: number;
  sancion: number;
};

const SIGUIENTE: Record<Letra, Letra> = { "": "G", G: "E", E: "P", P: "" };
const NOMBRE_LETRA: Record<Letra, string> = {
  "": "sin poner",
  G: "ganado",
  E: "empatado",
  P: "perdido",
};
const COLOR_LETRA: Record<Letra, string> = {
  "": "border-dashed text-muted-foreground",
  G: "border-transparent bg-acento text-acento-foreground",
  E: "border-transparent bg-muted text-muted-foreground",
  P: "border-primary text-primary",
};

const numero = (texto: string) => {
  const limpio = texto.trim();
  return limpio === "" ? null : Number(limpio);
};

const puntosDe = (fila: Fila) =>
  3 * (numero(fila.ganados) ?? 0) + (numero(fila.empatados) ?? 0) - (numero(fila.sancion) ?? 0);

/**
 * El editor de la clasificación: un equipo por tarjeta, en el orden de la
 * federación (se mueve con las flechas). Se escriben los ganados,
 * empatados, perdidos y la sanción; los puntos y los jugados salen solos.
 * Los últimos resultados se marcan tocando cada hueco (G, E, P o nada).
 */
export function EditorClasificacion({
  accion,
  filasIniciales,
  hrefCancelar,
}: {
  accion: (estado: EstadoClasificacion, filas: FilaEditor[]) => Promise<EstadoClasificacion>;
  filasIniciales: FilaInicial[];
  hrefCancelar: string;
}) {
  const [estado, enviar, pendiente] = useActionState(accion, {
    mensaje: null,
    errores: {},
  });
  const contador = useRef(filasIniciales.length);
  const [filas, setFilas] = useState<Fila[]>(() =>
    filasIniciales.map((fila, i) => ({
      clave: i,
      equipo: fila.equipo,
      ganados: String(fila.ganados),
      empatados: String(fila.empatados),
      perdidos: String(fila.perdidos),
      sancion: String(fila.sancion),
      ultimos: Array.from({ length: 5 }, (_, j) => (fila.ultimos[j] ?? "") as Letra),
      zona: fila.zona,
    })),
  );

  function cambiar(clave: number, cambios: Partial<Fila>) {
    setFilas((actuales) =>
      actuales.map((fila) => (fila.clave === clave ? { ...fila, ...cambios } : fila)),
    );
  }

  function mover(indice: number, destino: number) {
    setFilas((actuales) => {
      if (destino < 0 || destino >= actuales.length) return actuales;
      const copia = [...actuales];
      const [fila] = copia.splice(indice, 1);
      copia.splice(destino, 0, fila);
      return copia;
    });
  }

  function anadir() {
    contador.current += 1;
    setFilas((actuales) => [
      ...actuales,
      {
        clave: contador.current,
        equipo: "",
        ganados: "0",
        empatados: "0",
        perdidos: "0",
        sancion: "0",
        ultimos: ["", "", "", "", ""],
        zona: null,
      },
    ]);
  }

  /** De más a menos puntos; los empatados, en el orden en que estaban. */
  function ordenarPorPuntos() {
    setFilas((actuales) =>
      actuales
        .map((fila, i) => ({ fila, i }))
        .sort((a, b) => puntosDe(b.fila) - puntosDe(a.fila) || a.i - b.i)
        .map(({ fila }) => fila),
    );
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const lista: FilaEditor[] = filas.map((fila) => ({
      equipo: fila.equipo,
      ganados: numero(fila.ganados),
      empatados: numero(fila.empatados),
      perdidos: numero(fila.perdidos),
      sancion: numero(fila.sancion),
      ultimos: fila.ultimos.join(""),
      zona: fila.zona,
    }));
    startTransition(() => enviar(lista));
  }

  return (
    <form onSubmit={guardar} noValidate className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="h-11" onClick={ordenarPorPuntos}>
          <ArrowUpDown aria-hidden />
          Ordenar por puntos
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Pon los equipos en el mismo orden que la federación (con empate a
        puntos, ella decide quién va delante). Los puntos y los partidos
        jugados se calculan solos.
      </p>

      {filas.length === 0 && (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Todavía no hay equipos. Añade el primero.
        </p>
      )}

      <ol className="flex flex-col gap-3">
        {filas.map((fila, indice) => (
          <TarjetaEquipo
            key={fila.clave}
            fila={fila}
            posicion={indice + 1}
            primera={indice === 0}
            ultima={indice === filas.length - 1}
            error={estado.errores[indice]}
            onCambio={(cambios) => cambiar(fila.clave, cambios)}
            onSubir={() => mover(indice, indice - 1)}
            onBajar={() => mover(indice, indice + 1)}
            onQuitar={() =>
              setFilas((actuales) => actuales.filter(({ clave }) => clave !== fila.clave))
            }
          />
        ))}
      </ol>

      <Button type="button" variant="outline" className="h-11" onClick={anadir}>
        <Plus aria-hidden />
        Añadir equipo
      </Button>

      {/* Siempre a mano encima de la barra de navegación: la lista es larga. */}
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] -mx-4 flex flex-col gap-3 border-t bg-background px-4 py-3 lg:bottom-0">
        {estado.mensaje && (
          <p role="alert" className="text-sm text-destructive">
            {estado.mensaje}
          </p>
        )}
        <div className="grid grid-cols-[auto_1fr] gap-3">
          <Button asChild variant="ghost" className="h-11">
            <Link href={hrefCancelar}>Cancelar</Link>
          </Button>
          <Button type="submit" disabled={pendiente} className="h-11">
            {pendiente ? "Guardando…" : "Guardar clasificación"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function TarjetaEquipo({
  fila,
  posicion,
  primera,
  ultima,
  error,
  onCambio,
  onSubir,
  onBajar,
  onQuitar,
}: {
  fila: Fila;
  posicion: number;
  primera: boolean;
  ultima: boolean;
  error: string | undefined;
  onCambio: (cambios: Partial<Fila>) => void;
  onSubir: () => void;
  onBajar: () => void;
  onQuitar: () => void;
}) {
  const id = useId();
  const jugados =
    (numero(fila.ganados) ?? 0) + (numero(fila.empatados) ?? 0) + (numero(fila.perdidos) ?? 0);
  const nombre = fila.equipo.trim() || `el equipo ${posicion}`;

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card px-3 py-3",
        esEquipoTrelle(fila.equipo) && "border-acento",
        error && "border-destructive",
      )}
    >
      <div className="flex items-center gap-2">
        <span className="w-7 shrink-0 text-center text-lg font-bold tabular-nums">
          {posicion}
        </span>
        <Input
          aria-label={`Equipo en la posición ${posicion}`}
          value={fila.equipo}
          maxLength={80}
          placeholder="Nombre del equipo"
          onChange={(evento) => onCambio({ equipo: evento.target.value })}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-11 min-w-0 flex-1 bg-background"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-11 shrink-0"
          disabled={primera}
          onClick={onSubir}
          aria-label={`Subir ${nombre}`}
        >
          <ArrowUp aria-hidden />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-11 shrink-0"
          disabled={ultima}
          onClick={onBajar}
          aria-label={`Bajar ${nombre}`}
        >
          <ArrowDown aria-hidden />
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {(
          [
            ["ganados", "G"],
            ["empatados", "E"],
            ["perdidos", "P"],
            ["sancion", "Sanción"],
          ] as const
        ).map(([campo, etiqueta]) => (
          <div key={campo} className="grid gap-1">
            <Label htmlFor={`${id}-${campo}`} className="text-xs">
              {etiqueta}
            </Label>
            <Input
              id={`${id}-${campo}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={99}
              value={fila[campo]}
              onChange={(evento) => onCambio({ [campo]: evento.target.value })}
              className="h-11 bg-background text-center tabular-nums"
            />
          </div>
        ))}
      </div>

      <div className="-my-1 flex items-center justify-between gap-2">
        <p className="text-sm">
          <span className="font-semibold tabular-nums">{puntosDe(fila)} puntos</span>
          <span className="text-muted-foreground"> · {jugados} jugados</span>
        </p>
        <Button
          type="button"
          variant="ghost"
          className="h-11 text-muted-foreground"
          onClick={onQuitar}
          aria-label={`Quitar ${nombre}`}
        >
          <Trash2 aria-hidden />
          Quitar
        </Button>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <span id={`${id}-ultimos`} className="text-xs font-medium">
            Últimos (del más antiguo al más reciente)
          </span>
          <div role="group" aria-labelledby={`${id}-ultimos`} className="flex gap-1.5">
            {fila.ultimos.map((letra, i) => (
              <button
                key={i}
                type="button"
                onClick={() =>
                  onCambio({
                    ultimos: fila.ultimos.map((otra, j) => (j === i ? SIGUIENTE[otra] : otra)),
                  })
                }
                aria-label={`Resultado ${i + 1}: ${NOMBRE_LETRA[letra]}. Toca para cambiarlo.`}
                className={cn(
                  "flex size-11 items-center justify-center rounded-full border text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  COLOR_LETRA[letra],
                )}
              >
                {letra || "–"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-1">
          <Label htmlFor={`${id}-zona`} className="text-xs">
            Franja de color
          </Label>
          <select
            id={`${id}-zona`}
            value={fila.zona ?? ""}
            onChange={(evento) =>
              onCambio({ zona: (evento.target.value || null) as Fila["zona"] })
            }
            className="h-11 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Ninguna</option>
            <option value="ascenso">Ascenso (verde)</option>
            <option value="promocion">Promoción (amarilla)</option>
            <option value="descenso">Descenso</option>
          </select>
        </div>
      </div>

      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </li>
  );
}
