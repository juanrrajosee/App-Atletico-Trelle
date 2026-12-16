import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ListaPartidos } from "@/components/partidos/lista-partidos";
import { SuscripcionCalendario } from "@/components/partidos/suscripcion-calendario";
import { PestanasPartidos } from "@/components/pestanas";
import { Button } from "@/components/ui/button";
import { esAdministrador, obtenerUsuarioActual } from "@/lib/auth";
import { origenDeLaPeticion } from "@/lib/calendario-partidos";
import { cargarPartidos } from "./datos";

export const metadata: Metadata = {
  title: "Partidos",
};

export default async function PaginaPartidos() {
  const administrador = esAdministrador(await obtenerUsuarioActual());
  const partidos = await cargarPartidos();
  const ahora = new Date();

  // Por jugar: los programados que aún no han llegado y los aplazados (a la
  // espera de nueva fecha). El resto, lo más reciente primero: los jugados y
  // los que ya pasaron sin resultado.
  const proximos = partidos.filter(
    (partido) =>
      partido.estado === "aplazado" ||
      (partido.estado === "programado" && new Date(partido.fecha_hora) >= ahora),
  );
  const pasados = partidos
    .filter((partido) => !proximos.includes(partido))
    .reverse();

  return (
    <div className="flex flex-col gap-6">
      <PestanasPartidos activa="/partidos" />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Partidos</h1>
        {administrador && (
          <Button asChild className="h-11">
            <Link href="/partidos/nuevo">
              <Plus aria-hidden />
              Añadir
            </Link>
          </Button>
        )}
      </div>

      {partidos.length === 0 && (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Todavía no hay partidos en el calendario.
        </p>
      )}

      {partidos.length > 0 && <SuscripcionCalendario origen={await origenDeLaPeticion()} />}

      {/* En el ordenador, los próximos y los resultados lado a lado. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        <ListaPartidos titulo="Próximos" partidos={proximos} />
        <ListaPartidos titulo="Resultados" partidos={pasados} />
      </div>
    </div>
  );
}
