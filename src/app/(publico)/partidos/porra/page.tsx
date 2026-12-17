import { Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PestanasPartidos } from "@/components/pestanas";
import { ApuestaPartido } from "@/components/porra/apuesta-partido";
import { FormularioApodo } from "@/components/porra/formulario-apodo";
import { TablaPorra } from "@/components/porra/tabla-porra";
import { SelectorTemporada } from "@/components/selector-temporada";
import { Button } from "@/components/ui/button";
import { esAdministrador, obtenerUsuarioActual } from "@/lib/auth";
import { formatearFechaHora } from "@/lib/fechas";
import { DIAS_CAMBIO_APODO, MINUTOS_CIERRE_PORRA, porraAbierta } from "@/lib/porra";
import { nombreTemporada, temporadaPedida } from "@/lib/temporadas";
import { cargarPartidos } from "../datos";
import { guardarApodo, guardarPronostico, quitarApodo } from "./acciones";
import {
  cargarClasificacionPorra,
  cargarEstadoApodo,
  cargarMisPronosticos,
} from "./datos";

export const metadata: Metadata = {
  title: "Porra",
  description: "La porra de la afición del Atlético Trelle: adivina el resultado de cada partido de liga.",
};

/** Cuántos partidos se pueden apostar a la vez: los próximos. */
const PARTIDOS_ABIERTOS = 3;

export default async function PaginaPorra({ searchParams }: PageProps<"/partidos/porra">) {
  const temporada = temporadaPedida((await searchParams).temporada);
  const [usuario, partidos, clasificacion] = await Promise.all([
    obtenerUsuarioActual(),
    cargarPartidos(),
    cargarClasificacionPorra(temporada),
  ]);
  const ahora = new Date();
  const abiertos = partidos
    .filter((partido) => porraAbierta(partido, ahora))
    .sort((a, b) => Date.parse(a.fecha_hora) - Date.parse(b.fecha_hora))
    .slice(0, PARTIDOS_ABIERTOS);
  const estadoApodo = usuario ? await cargarEstadoApodo() : null;
  const apodo = estadoApodo?.apodo ?? null;
  const misPronosticos =
    usuario && apodo ? await cargarMisPronosticos(abiertos.map(({ id }) => id)) : new Map();
  const siguiente = encodeURIComponent("/partidos/porra");

  return (
    <div className="flex flex-col gap-6">
      <PestanasPartidos activa="/partidos/porra" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">La porra</h1>
            <p className="text-sm text-muted-foreground">
              Adivina el resultado de los partidos de liga.
            </p>
          </div>

          <ul className="flex flex-col gap-1.5 rounded-xl bg-muted/60 px-4 py-3 text-sm">
            <li>
              <strong>3 puntos</strong> si clavas el resultado.
            </li>
            <li>
              <strong>1 punto</strong> si aciertas quién gana, o el empate.
            </li>
            <li>Puedes cambiar tu apuesta hasta {MINUTOS_CIERRE_PORRA} minutos antes de que empiece el partido.</li>
            <li>En la clasificación solo sale tu apodo.</li>
          </ul>

          {!usuario ? (
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-center">
              <Target className="mx-auto size-8 text-acento" aria-hidden />
              <p className="font-medium">Entra con tu cuenta para jugar.</p>
              <div className="grid grid-cols-2 gap-2">
                <Button asChild className="h-11">
                  <Link href={`/acceso?siguiente=${siguiente}`}>Entrar</Link>
                </Button>
                <Button asChild variant="outline" className="h-11">
                  <Link href={`/registro?siguiente=${siguiente}`}>Crear cuenta</Link>
                </Button>
              </div>
            </div>
          ) : estadoApodo && !apodo && estadoApodo.proximoCambio ? (
            // El administrador le quitó el apodo hace menos de 7 días.
            <p className="rounded-xl border border-dashed px-4 py-4 text-sm text-muted-foreground">
              El administrador ha quitado tu apodo de la clasificación. Podrás elegir otro a
              partir del {formatearFechaHora(estadoApodo.proximoCambio.toISOString()).toLowerCase()}.
            </p>
          ) : !apodo ? (
            <FormularioApodo accion={guardarApodo} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Juegas como <strong className="text-foreground">{apodo}</strong>. Puedes cambiar el
              apodo (una vez cada {DIAS_CAMBIO_APODO} días) en{" "}
              <Link href="/cuenta" className="underline underline-offset-4">
                Mi cuenta
              </Link>
              .
            </p>
          )}

          {usuario && apodo && (
            <section aria-labelledby="titulo-apuestas" className="flex flex-col gap-3">
              <h2 id="titulo-apuestas" className="titulo-apartado">
                Tus apuestas
              </h2>
              {abiertos.length === 0 ? (
                <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                  Ahora no hay ningún partido de liga para apostar. En cuanto se apunte el
                  siguiente, saldrá aquí.
                </p>
              ) : (
                abiertos.map((partido) => (
                  <div key={partido.id} id={`partido-${partido.id}`} className="scroll-mt-24">
                    <ApuestaPartido
                      partido={partido}
                      pronostico={misPronosticos.get(partido.id) ?? null}
                      accion={guardarPronostico.bind(null, partido.id)}
                    />
                  </div>
                ))
              )}
            </section>
          )}
        </div>

        <section aria-labelledby="titulo-clasificacion-porra" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="titulo-clasificacion-porra" className="text-xl font-semibold tracking-tight">
              Clasificación {nombreTemporada(temporada)}
            </h2>
            <SelectorTemporada temporada={temporada} ruta="/partidos/porra" />
          </div>
          {clasificacion.length === 0 ? (
            <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              Todavía no hay puntos esta temporada: salen en cuanto se juega el primer partido con
              apuestas.
            </p>
          ) : (
            <TablaPorra
              filas={clasificacion}
              miApodo={apodo}
              quitar={esAdministrador(usuario) ? quitarApodo : null}
            />
          )}
        </section>
      </div>
    </div>
  );
}
