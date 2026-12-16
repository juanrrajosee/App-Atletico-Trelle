import type { Metadata } from "next";
import Link from "next/link";
import { PanelAvisos } from "@/components/avisos/panel-avisos";

export const metadata: Metadata = {
  title: "Avisos en el móvil",
  description: "Recibe en el móvil las votaciones, los ganadores, las noticias y los partidos del Atlético Trelle.",
};

/** Activar los avisos en este móvil y elegir de qué. */
export default function PaginaAvisos() {
  return (
    <div className="pagina-estrecha flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Avisos en el móvil</h1>
        <p className="text-sm text-muted-foreground">
          Te avisamos cuando se abra la votación del MVP, salgan los ganadores,
          se publique una noticia y el día de cada partido. No hace falta
          tener cuenta.
        </p>
      </div>

      <PanelAvisos />

      <p className="text-xs text-muted-foreground">
        Solo guardamos la dirección que tu navegador da para los avisos y de
        qué los quieres: ni tu nombre ni tu email. Se quitan en esta misma
        página o desde los ajustes del móvil. Más en la{" "}
        <Link href="/privacidad" className="underline underline-offset-4">
          política de privacidad
        </Link>
        .
      </p>
    </div>
  );
}
