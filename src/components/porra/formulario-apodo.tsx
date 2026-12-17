"use client";

import { useActionState, useState } from "react";
import type { EstadoPorra } from "@/app/(publico)/partidos/porra/acciones";
import { CampoFormulario } from "@/components/campo-formulario";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LONGITUD_APODO } from "@/lib/porra";

/**
 * Elegir (o cambiar) el apodo de la porra. Es lo único que se publica, en
 * la clasificación, así que se pide aceptarlo expresamente.
 */
export function FormularioApodo({
  accion,
  apodo,
}: {
  accion: (estado: EstadoPorra, datos: FormData) => Promise<EstadoPorra>;
  /** El que tiene ahora, si ya tiene. */
  apodo: string | null;
}) {
  const [estado, enviar, pendiente] = useActionState(accion, { error: null });
  const [abierto, setAbierto] = useState(apodo === null);

  if (!abierto) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
        <p className="min-w-0 text-sm">
          Juegas como <strong className="break-words">{apodo}</strong>
        </p>
        <Button variant="outline" className="h-10 shrink-0" onClick={() => setAbierto(true)}>
          Cambiar apodo
        </Button>
      </div>
    );
  }

  return (
    <form action={enviar} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <CampoFormulario id="apodo" etiqueta="Tu apodo en la porra" error={estado.error ?? undefined}>
        <Input
          id="apodo"
          name="apodo"
          defaultValue={apodo ?? ""}
          required
          minLength={LONGITUD_APODO.minimo}
          maxLength={LONGITUD_APODO.maximo}
          autoComplete="nickname"
          aria-invalid={estado.error ? true : undefined}
          aria-describedby={estado.error ? "apodo-error" : "apodo-ayuda"}
          className="h-11"
        />
      </CampoFormulario>
      <p id="apodo-ayuda" className="-mt-2 text-xs text-muted-foreground">
        De {LONGITUD_APODO.minimo} a {LONGITUD_APODO.maximo} letras. Mejor que no sea tu nombre
        completo: es lo que verá todo el mundo.
      </p>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="acepto" required className="mt-0.5 size-5 shrink-0 accent-primary" />
        Acepto que mi apodo y mis puntos salgan en la clasificación pública de la porra.
      </label>
      <div className="flex gap-2">
        <Button type="submit" disabled={pendiente} className="h-11 flex-1">
          {pendiente ? "Guardando…" : apodo ? "Guardar apodo" : "Empezar a jugar"}
        </Button>
        {apodo && (
          <Button type="button" variant="outline" className="h-11" onClick={() => setAbierto(false)}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
