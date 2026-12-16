import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { exigirAdministrador } from "@/lib/auth";
import { nombreTemporada, temporadaActual, temporadaPedida } from "@/lib/temporadas";
import { cargarClasificacionLiga } from "../../datos";
import { guardarClasificacion } from "../acciones";
import { EditorClasificacion } from "./editor-clasificacion";

export const metadata: Metadata = {
  title: "Editar clasificación",
};

/**
 * Editar la clasificación de una temporada (la actual, si no se pide otra),
 * copiándola de la web de la federación.
 */
export default async function PaginaEditarClasificacion({
  searchParams,
}: PageProps<"/partidos/clasificacion/editar">) {
  await exigirAdministrador();
  const temporada = temporadaPedida((await searchParams).temporada);
  const filas = await cargarClasificacionLiga(temporada);
  const volver =
    temporada === temporadaActual()
      ? "/partidos/clasificacion"
      : `/partidos/clasificacion?temporada=${temporada}`;

  return (
    <div className="pagina-estrecha flex flex-col gap-6">
      <Link
        href={volver}
        className="-ml-1 flex w-fit items-center gap-1 text-sm text-muted-foreground"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Clasificación
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Editar clasificación</h1>
        <p className="text-sm text-muted-foreground">
          Temporada {nombreTemporada(temporada)}
        </p>
      </div>
      <EditorClasificacion
        accion={guardarClasificacion.bind(null, temporada)}
        filasIniciales={filas.map(
          ({ equipo, ganados, empatados, perdidos, sancion, ultimos, zona }) => ({
            equipo,
            ganados,
            empatados,
            perdidos,
            sancion,
            ultimos,
            zona: zona === "ascenso" || zona === "promocion" || zona === "descenso" ? zona : null,
          }),
        )}
        hrefCancelar={volver}
      />
    </div>
  );
}
