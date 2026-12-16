"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Desplegable } from "@/components/desplegable";
import { Button } from "@/components/ui/button";

/**
 * Suscribirse al calendario con todos los partidos: en el iPhone (y en los
 * calendarios que entienden webcal://), en Google Calendar o copiando el
 * enlace para otra aplicación. Los cambios llegan solos.
 */
export function SuscripcionCalendario({ origen }: { origen: string }) {
  const [copiado, setCopiado] = useState(false);
  const https = `${origen}/calendario.ics`;
  const webcal = https.replace(/^https?:/, "webcal:");
  const google = `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(https);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Sin permiso para el portapapeles: el enlace se ve igualmente abajo.
    }
  }

  return (
    <Desplegable
      titulo="Los partidos en tu calendario"
      descripcion="Suscríbete y los cambios de hora y los resultados llegan solos."
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          Se añaden todos los partidos del Atlético Trelle al calendario del
          móvil, y se actualizan solos cuando cambia algo.
        </p>
        <Button asChild className="h-11">
          <a href={webcal}>Suscribirme (iPhone y Mac)</a>
        </Button>
        <Button asChild variant="outline" className="h-11">
          <a href={google} target="_blank" rel="noopener noreferrer">
            Google Calendar (Android)
          </a>
        </Button>
        <Button type="button" variant="ghost" className="h-11" onClick={copiar}>
          {copiado ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copiado ? "Enlace copiado" : "Copiar el enlace para otra app"}
        </Button>
        <p className="text-xs break-all text-muted-foreground">{https}</p>
        <p className="text-xs text-muted-foreground">
          En Google Calendar, si en el móvil no se abre, hazlo una vez desde un
          ordenador: después sale también en el móvil.
        </p>
      </div>
    </Desplegable>
  );
}
