import { Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PosicionTrelle } from "@/components/partidos/posicion-trelle";
import { TablaLiga } from "@/components/partidos/tabla-liga";
import { PestanasPartidos } from "@/components/pestanas";
import { SelectorTemporada } from "@/components/selector-temporada";
import { Button } from "@/components/ui/button";
import { esAdministrador, obtenerUsuarioActual } from "@/lib/auth";
import { resumenTrelle } from "@/lib/clasificacion";
import { formatearFecha } from "@/lib/fechas";
import { nombreTemporada, temporadaPedida } from "@/lib/temporadas";
import { cargarClasificacionLiga } from "../datos";

export const metadata: Metadata = {
  title: "Clasificación",
  description: "La clasificación de la liga del Atlético Trelle.",
  openGraph: {
    title: "Clasificación · Atlético Trelle",
    description: "La clasificación de la liga del Atlético Trelle.",
  },
};

export default async function PaginaClasificacion({
  searchParams,
}: PageProps<"/partidos/clasificacion">) {
  const temporada = temporadaPedida((await searchParams).temporada);
  const [filas, usuario] = await Promise.all([
    cargarClasificacionLiga(temporada),
    obtenerUsuarioActual(),
  ]);

  // Se copia entera de una vez: la fecha de la fila más reciente es la de
  // la última actualización.
  const actualizada = filas.reduce<string | null>(
    (ultima, fila) =>
      ultima === null || fila.actualizada_en > ultima ? fila.actualizada_en : ultima,
    null,
  );

  const resumen = resumenTrelle(filas);

  return (
    <div className="flex flex-col gap-6">
      <PestanasPartidos activa="/partidos/clasificacion" />

      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clasificación</h1>
          <p className="text-sm text-muted-foreground">
            Temporada {nombreTemporada(temporada)}
          </p>
        </div>
        <SelectorTemporada temporada={temporada} ruta="/partidos/clasificacion" />
      </div>

      {esAdministrador(usuario) && (
        <Button asChild variant="outline" className="h-11 w-fit">
          <Link href={`/partidos/clasificacion/editar?temporada=${temporada}`}>
            <Pencil aria-hidden />
            Editar clasificación
          </Link>
        </Button>
      )}

      {filas.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Todavía no hay clasificación de esta temporada.
        </p>
      ) : (
        <div className="flex flex-col gap-3 lg:max-w-3xl">
          {resumen && <PosicionTrelle resumen={resumen} />}
          <TablaLiga filas={filas} />
          {actualizada && (
            <p className="text-xs text-muted-foreground">
              Fuente: Federación Galega de Fútbol. Actualizada el{" "}
              {formatearFecha(actualizada)}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
