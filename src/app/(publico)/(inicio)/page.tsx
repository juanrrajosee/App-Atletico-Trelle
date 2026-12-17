import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { BannerAvisos } from "@/components/avisos/banner-avisos";
import { Escudo } from "@/components/escudo";
import { PartidoDestacado } from "@/components/inicio/partido-destacado";
import { CarruselNoticias } from "@/components/noticias/carrusel-noticias";
import { Racha } from "@/components/partidos/racha";
import { TarjetaPartido } from "@/components/partidos/tarjeta-partido";
import { Button } from "@/components/ui/button";
import { AvisoVotacion } from "@/components/votaciones/aviso-votacion";
import { Podio } from "@/components/votaciones/podio";
import { SobreVotacion } from "@/components/votaciones/sobre-votacion";
import { equipos, titulo } from "@/lib/partidos";
import { nombreVisible } from "@/lib/plantilla";
import { temporadaActual } from "@/lib/temporadas";
import { cn } from "@/lib/utils";
import { ultimosResultados } from "../estadisticas/datos";
import { cargarNoticias } from "../noticias/datos";
import {
  cargarAlineacion,
  cargarPartidos,
  cargarProximoPartido,
  cargarUltimoResultado,
} from "../partidos/datos";
import { cargarPodios, cargarVotacionesAbiertas } from "../votaciones/datos";

const TITULO_SECCION = "text-2xl font-bold tracking-tight";

const DOS_DIAS_MS = 2 * 24 * 60 * 60 * 1000;

export default async function PaginaInicio({ searchParams }: PageProps<"/">) {
  // Al borrar la cuenta se vuelve aquí con ?cuenta=borrada.
  const cuentaBorrada = (await searchParams).cuenta === "borrada";

  const [
    proximoPartido,
    ultimoResultado,
    votacionesAbiertas,
    podios,
    noticias,
    partidos,
  ] = await Promise.all([
    cargarProximoPartido(),
    cargarUltimoResultado(),
    cargarVotacionesAbiertas(),
    cargarPodios(),
    // Solo las publicadas, también para el administrador.
    cargarNoticias(false, 5),
    cargarPartidos(),
  ]);
  const racha = ultimosResultados(partidos, temporadaActual());

  // Quién marcó en los partidos con la votación abierta, para su aviso.
  const goleadores = await Promise.all(
    votacionesAbiertas.map(async (partido) =>
      (await cargarAlineacion(partido.id))
        .filter((fila) => fila.goles > 0)
        .sort((a, b) => b.goles - a.goles)
        .map((fila) => ({ nombre: nombreVisible(fila), goles: fila.goles })),
    ),
  );

  // Lo primero que se ve: justo después de un partido (los dos días
  // siguientes), su resultado; si no, el próximo partido. Mientras está
  // abierta su votación, el resultado ya sale en el aviso: entonces, el
  // próximo. Sin partidos, la portada del club.
  const recienJugado =
    ultimoResultado &&
    new Date().getTime() - new Date(ultimoResultado.fecha_hora).getTime() < DOS_DIAS_MS &&
    !votacionesAbiertas.some(({ id }) => id === ultimoResultado.id)
      ? ultimoResultado
      : null;
  const destacado = recienJugado
    ? { partido: recienJugado, modo: "resultado" as const }
    : proximoPartido
      ? { partido: proximoPartido, modo: "proximo" as const }
      : ultimoResultado
        ? { partido: ultimoResultado, modo: "resultado" as const }
        : null;
  const goleadoresDestacado =
    destacado?.modo === "resultado"
      ? (await cargarAlineacion(destacado.partido.id))
          .filter((fila) => fila.goles > 0)
          .sort((a, b) => b.goles - a.goles)
          .map((fila) =>
            fila.goles > 1 ? `${nombreVisible(fila)} (${fila.goles})` : nombreVisible(fila),
          )
      : [];
  const proximoAbajo = destacado?.modo !== "proximo";
  const resultadoAbajo =
    ultimoResultado && !(destacado?.modo === "resultado" && destacado.partido.id === ultimoResultado.id);

  return (
    <div className="flex flex-col gap-8">
      {destacado ? (
        <PartidoDestacado
          partido={destacado.partido}
          modo={destacado.modo}
          goleadores={goleadoresDestacado}
        />
      ) : (
        <Portada />
      )}

      {cuentaBorrada && (
        <p
          role="status"
          className="rounded-lg border px-4 py-3 text-sm text-muted-foreground"
        >
          Tu cuenta se ha borrado. Gracias por haber participado.
        </p>
      )}

      {votacionesAbiertas.map((partido, indice) => (
        <AvisoVotacion
          key={partido.id}
          partido={partido}
          goleadores={goleadores[indice]}
        />
      ))}

      <BannerAvisos />

      {podios.map(({ partido, puestos }) => {
        const [local, visitante] = equipos(partido);
        return (
          <SobreVotacion
            key={partido.id}
            partidoId={partido.id}
            titulo={titulo(partido)}
            resultado={`${local.goles}-${visitante.goles}`}
            escudo={<Escudo tamano={44} decorativo />}
          >
            <Podio puestos={puestos} />
          </SobreVotacion>
        );
      })}

      {/* En el ordenador, los partidos a un lado y las noticias al otro. */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-8">
          {proximoAbajo && (
            <section aria-labelledby="titulo-proximo-partido">
              <h2 id="titulo-proximo-partido" className={cn(TITULO_SECCION, "mb-4")}>
                Próximo partido
              </h2>
              {proximoPartido ? (
                <TarjetaPartido partido={proximoPartido} />
              ) : (
                <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                  No hay ningún partido programado.
                </p>
              )}
            </section>
          )}

          {resultadoAbajo && ultimoResultado && (
            <section aria-labelledby="titulo-ultimo-resultado">
              <h2 id="titulo-ultimo-resultado" className={cn(TITULO_SECCION, "mb-4")}>
                Último resultado
              </h2>
              <TarjetaPartido partido={ultimoResultado} />
            </section>
          )}

          {/* Con un solo partido, la racha repetiría el último resultado. */}
          {racha.length > 1 && (
            <section aria-labelledby="titulo-racha">
              <h2 id="titulo-racha" className={cn(TITULO_SECCION, "mb-4")}>
                Racha
              </h2>
              <Racha partidos={racha} />
            </section>
          )}

          <Link
            href="/partidos"
            className="-mt-4 flex h-11 items-center justify-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
          >
            Todos los partidos
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>

        {noticias.length > 0 && (
          <section aria-labelledby="titulo-noticias">
            <h2 id="titulo-noticias" className={cn(TITULO_SECCION, "mb-4")}>
              Últimas noticias
            </h2>
            <CarruselNoticias noticias={noticias} />
            <Link
              href="/noticias"
              className="mt-2 flex h-11 items-center justify-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
            >
              Todas las noticias
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}

/**
 * La portada del inicio: los dos granates de la camiseta con el nombre del club como
 * titular, muy grueso y en blanco, el escudo y el botón para ver los partidos.
 * En el móvil va de lado a lado, pegada a la barra de arriba.
 */
function Portada() {
  return (
    <section className="fondo-portada -mx-4 -mt-6 flex flex-col gap-8 px-5 pt-10 pb-10 lg:mx-0 lg:mt-0 lg:flex-row lg:items-end lg:justify-between lg:rounded-2xl lg:px-12 lg:py-16">
      <div className="flex flex-col gap-5">
        <h1 className="titular text-[clamp(3.5rem,17vw,6.5rem)] text-titulo">
          Atlético
          <br />
          Trelle
        </h1>
        <p className="text-lg text-white/80">#FamiliaRoxibranca</p>
        <Button asChild className="h-11 w-fit px-6 text-base">
          <Link href="/partidos">Ver partidos</Link>
        </Button>
      </div>
      <Escudo tamano={120} decorativo inmediato className="self-start lg:self-end" />
    </section>
  );
}
