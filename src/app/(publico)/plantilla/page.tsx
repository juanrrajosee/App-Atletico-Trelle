import { ChevronRight, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PestanasEquipo } from "@/components/pestanas";
import { CarruselJugadores } from "@/components/plantilla/carrusel-jugadores";
import { ListaJugadores } from "@/components/plantilla/tarjeta-jugador";
import { Button } from "@/components/ui/button";
import { esAdministrador, obtenerUsuarioActual } from "@/lib/auth";
import { LINEAS, rutaLinea } from "@/lib/lineas";
import { NOMBRE_POSICION_PLURAL, nombreVisible } from "@/lib/plantilla";
import { cargarPlantilla } from "./datos";

export const metadata: Metadata = {
  title: "Plantilla",
};

/**
 * La plantilla: una fila de fotos por línea (porteros, defensas,
 * centrocampistas y delanteros) que se pasa con el dedo y da la vuelta sin
 * fin. El título de cada línea y cualquiera de sus jugadores llevan a la
 * página con todos los de esa línea.
 */
export default async function PaginaPlantilla() {
  const administrador = esAdministrador(await obtenerUsuarioActual());
  const plantilla = await cargarPlantilla(administrador);

  const activos = plantilla.filter((jugador) => jugador.activo);
  const deBaja = plantilla.filter((jugador) => !jugador.activo);

  return (
    <div className="flex flex-col gap-6">
      <PestanasEquipo activa="/plantilla" />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Plantilla</h1>
          <p className="text-sm text-muted-foreground">
            {activos.length === 1
              ? "1 jugador en activo"
              : `${activos.length} jugadores en activo`}
          </p>
        </div>
        {administrador && (
          <Button asChild className="h-11">
            <Link href="/plantilla/nuevo">
              <Plus aria-hidden />
              Añadir
            </Link>
          </Button>
        )}
      </div>

      {plantilla.length === 0 && (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Todavía no hay jugadores en la plantilla.
        </p>
      )}

      {LINEAS.map(({ posicion }) => {
        const jugadores = activos.filter((jugador) => jugador.posicion === posicion);
        if (jugadores.length === 0) {
          return null;
        }
        const titulo = NOMBRE_POSICION_PLURAL[posicion];
        const ruta = rutaLinea(posicion);
        return (
          <section key={posicion} aria-labelledby={`titulo-${posicion}`} className="flex flex-col">
            <h2 id={`titulo-${posicion}`}>
              <Link
                href={ruta}
                className="flex items-center justify-between gap-2 rounded-lg py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="titulo-apartado">{titulo}</span>
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  {jugadores.length}
                  <span className="sr-only"> jugadores. Ver todos</span>
                  <ChevronRight className="size-4" aria-hidden />
                </span>
              </Link>
            </h2>
            <CarruselJugadores
              titulo={titulo}
              rutaLinea={ruta}
              jugadores={jugadores.map((jugador) => ({
                id: jugador.id,
                nombre: nombreVisible(jugador),
                dorsal: jugador.dorsal,
                foto: jugador.foto,
                estado:
                  jugador.estado === "lesionado" || jugador.estado === "sancionado"
                    ? jugador.estado
                    : null,
              }))}
            />
          </section>
        );
      })}

      {/* Los que ya no están en la plantilla solo le interesan a quien la gestiona. */}
      {administrador && deBaja.length > 0 && (
        <section>
          <h2 className="mb-2 titulo-apartado">De baja</h2>
          <ListaJugadores jugadores={deBaja} />
        </section>
      )}
    </div>
  );
}
