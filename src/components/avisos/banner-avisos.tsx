"use client";

import { BellRing, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAvisos } from "./usar-avisos";

const CLAVE_CERRADO = "avisos-banner-cerrado";

/**
 * En el inicio, una invitación a activar los avisos con un toque. Solo sale
 * si este móvil puede recibirlos y aún no los tiene; se puede cerrar (y no
 * vuelve a salir en este navegador).
 */
export function BannerAvisos() {
  const { estado, error, pendiente, activar } = useAvisos();
  const [cerrado, setCerrado] = useState(true);
  const [recienActivado, setRecienActivado] = useState(false);

  useEffect(() => {
    try {
      // Se lee al montar: en el servidor no hay localStorage.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCerrado(localStorage.getItem(CLAVE_CERRADO) === "1");
    } catch {
      setCerrado(false);
    }
  }, []);

  function cerrar() {
    setCerrado(true);
    try {
      localStorage.setItem(CLAVE_CERRADO, "1");
    } catch {
      // Sin almacenamiento: volverá a salir la próxima vez.
    }
  }

  if (estado === "encendido" && recienActivado) {
    return (
      <p
        role="status"
        className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-sm"
      >
        <BellRing className="size-5 shrink-0 text-acento" aria-hidden />
        <span className="flex-1">
          ¡Listo! Te avisaremos de las votaciones, los ganadores, las noticias
          y los partidos.{" "}
          <Link href="/avisos" className="font-medium underline underline-offset-4">
            Elegir cuáles
          </Link>
        </span>
      </p>
    );
  }

  if (cerrado || estado !== "apagado") {
    return null;
  }

  return (
    <section
      aria-label="Avisos en el móvil"
      className="flex items-start gap-3 rounded-xl border bg-card px-4 py-3 shadow-xs"
    >
      <BellRing className="mt-0.5 size-5 shrink-0 text-acento" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="text-sm">
          <span className="font-semibold">¿Te avisamos?</span> Cuando se abra
          la votación del MVP, salgan los ganadores, haya noticias o juegue el
          Trelle.
        </p>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            className="h-10"
            disabled={pendiente}
            onClick={() => {
              setRecienActivado(true);
              activar();
            }}
          >
            {pendiente ? "Activando…" : "Activar avisos"}
          </Button>
          <Link href="/avisos" className="flex h-10 items-center px-2 text-sm text-muted-foreground underline-offset-4 hover:underline">
            Más información
          </Link>
        </div>
      </div>
      <button
        type="button"
        onClick={cerrar}
        aria-label="No, gracias"
        className="-mt-1 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-4" aria-hidden />
      </button>
    </section>
  );
}
