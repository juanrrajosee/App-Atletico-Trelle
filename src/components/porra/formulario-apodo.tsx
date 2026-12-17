"use client";

import { Check } from "lucide-react";
import { useActionState } from "react";
import type { EstadoPorra } from "@/app/(publico)/partidos/porra/acciones";
import { CampoFormulario } from "@/components/campo-formulario";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DIAS_CAMBIO_APODO, LONGITUD_APODO } from "@/lib/porra";

type Accion = (estado: EstadoPorra, datos: FormData) => Promise<EstadoPorra>;

/**
 * Elegir el apodo de la porra la primera vez. Es lo único que se publica,
 * en la clasificación, así que se pide aceptarlo expresamente. Después se
 * cambia en Mi cuenta (CambiarApodo).
 */
export function FormularioApodo({ accion }: { accion: Accion }) {
  const [estado, enviar, pendiente] = useActionState(accion, { error: null });

  return (
    <form action={enviar} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <CampoApodo error={estado.error} etiqueta="Elige tu apodo para la porra" />
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="acepto" required className="mt-0.5 size-5 shrink-0 accent-primary" />
        Acepto que mi apodo y mis puntos salgan en la clasificación pública de la porra.
      </label>
      <Button type="submit" disabled={pendiente} className="h-11">
        {pendiente ? "Guardando…" : "Empezar a jugar"}
      </Button>
    </form>
  );
}

/**
 * Cambiar el apodo de la porra, en Mi cuenta. Se puede una vez cada 7 días:
 * mientras tanto, el botón está apagado y se dice desde cuándo.
 */
export function CambiarApodo({
  accion,
  apodo,
  proximoCambio,
}: {
  accion: Accion;
  apodo: string;
  /**
   * "lunes, 28 de diciembre, 18:40" si aún no puede cambiarlo; null si
   * puede. Al guardar, la página se vuelve a cargar con la fecha nueva.
   */
  proximoCambio: string | null;
}) {
  const [estado, enviar, pendiente] = useActionState(accion, { error: null });

  return (
    <form action={enviar} className="flex flex-col gap-3">
      <CampoApodo error={estado.error} etiqueta="Tu apodo en la porra" valor={apodo} />
      <p className="text-sm text-muted-foreground">
        {proximoCambio
          ? `Podrás volver a cambiarlo a partir del ${proximoCambio}.`
          : `Puedes cambiarlo una vez cada ${DIAS_CAMBIO_APODO} días.`}
      </p>
      <Button
        type="submit"
        variant="outline"
        disabled={pendiente || proximoCambio !== null}
        className="h-11"
      >
        {pendiente ? "Guardando…" : "Cambiar apodo"}
      </Button>
      {estado.hecho && !estado.error && !pendiente && (
        <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-acento">
          <Check className="size-4" aria-hidden />
          Apodo guardado.
        </p>
      )}
    </form>
  );
}

function CampoApodo({
  error,
  etiqueta,
  valor,
}: {
  error: string | null;
  etiqueta: string;
  valor?: string;
}) {
  return (
    <>
      <CampoFormulario id="apodo" etiqueta={etiqueta} error={error ?? undefined}>
        <Input
          id="apodo"
          name="apodo"
          defaultValue={valor}
          required
          minLength={LONGITUD_APODO.minimo}
          maxLength={LONGITUD_APODO.maximo}
          autoComplete="nickname"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "apodo-error" : "apodo-ayuda"}
          className="h-11"
        />
      </CampoFormulario>
      <p id="apodo-ayuda" className="-mt-2 text-xs text-muted-foreground">
        De {LONGITUD_APODO.minimo} a {LONGITUD_APODO.maximo} letras. Mejor que no sea tu nombre
        completo: es lo que verá todo el mundo.
      </p>
    </>
  );
}
