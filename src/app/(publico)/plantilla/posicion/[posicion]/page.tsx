import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListaJugadores } from "@/components/plantilla/tarjeta-jugador";
import { esAdministrador, obtenerUsuarioActual } from "@/lib/auth";
import { posicionDeSlug } from "@/lib/lineas";
import { NOMBRE_POSICION_PLURAL } from "@/lib/plantilla";
import { cargarPlantilla } from "../../datos";

export async function generateMetadata({
  params,
}: PageProps<"/plantilla/posicion/[posicion]">): Promise<Metadata> {
  const posicion = posicionDeSlug((await params).posicion);
  return { title: posicion ? NOMBRE_POSICION_PLURAL[posicion] : "Plantilla" };
}

/**
 * Todos los jugadores en activo de una línea (por ejemplo, los delanteros),
 * con la foto en grande, uno debajo de otro. Se llega desde el carrusel de
 * la plantilla, ya colocado en el jugador que se tocó; cada uno lleva a su
 * ficha.
 */
export default async function PaginaLinea({
  params,
}: PageProps<"/plantilla/posicion/[posicion]">) {
  const posicion = posicionDeSlug((await params).posicion);
  if (!posicion) {
    notFound();
  }

  const administrador = esAdministrador(await obtenerUsuarioActual());
  const jugadores = (await cargarPlantilla(administrador)).filter(
    (jugador) => jugador.activo && jugador.posicion === posicion,
  );

  return (
    <div className="pagina-estrecha flex flex-col gap-6">
      <Link
        href="/plantilla"
        className="-ml-1 flex w-fit items-center gap-1 text-sm text-muted-foreground"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Plantilla
      </Link>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{NOMBRE_POSICION_PLURAL[posicion]}</h1>
        <p className="text-sm text-muted-foreground">
          {jugadores.length === 1 ? "1 jugador" : `${jugadores.length} jugadores`}
        </p>
      </div>

      {jugadores.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Ahora mismo no hay ningún jugador en esta línea.
        </p>
      ) : (
        <ListaJugadores jugadores={jugadores} grande />
      )}
    </div>
  );
}
