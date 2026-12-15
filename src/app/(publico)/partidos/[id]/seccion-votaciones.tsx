import { Trophy } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AsistenteVoto, type PasoVoto } from "@/components/votaciones/asistente-voto";
import { AvatarJugador } from "@/components/votaciones/avatar-jugador";
import { obtenerUsuarioActual } from "@/lib/auth";
import { formatearHasta } from "@/lib/fechas";
import type { Partido } from "@/lib/partidos";
import { nombreVisible } from "@/lib/plantilla";
import {
  CANDIDATOS_CATEGORIA,
  CATEGORIAS_VOTACION,
  NOMBRE_CATEGORIA,
  esCandidato,
  type CategoriaVotacion,
} from "@/lib/votaciones";
import { cn } from "@/lib/utils";
import { votar } from "../../votaciones/acciones";
import {
  cargarMisVotos,
  cargarResultados,
  cargarVotacion,
  type ResultadoVotacion,
} from "../../votaciones/datos";
import type { Participacion } from "../datos";

/**
 * Las votaciones de la afición en la ficha de un partido: antes del partido,
 * un aviso; con la votación abierta, votar (o a quién se ha votado); ya
 * cerrada, los resultados. Si se perdió por goleada, no hay votación.
 */
export async function SeccionVotaciones({
  partido,
  alineacion,
}: {
  partido: Partido;
  alineacion: Participacion[];
}) {
  if (partido.estado === "aplazado") {
    return null;
  }

  if (partido.estado === "programado") {
    return (
      <Seccion>
        <p className="text-sm text-muted-foreground">
          Cuando acabe el partido podrás votar al MVP, al mejor suplente y al
          jugador con más compromiso.
        </p>
      </Seccion>
    );
  }

  const votacion = await cargarVotacion(partido.id);

  if (votacion.estado === "pendiente") {
    return (
      <Seccion>
        <p className="text-sm text-muted-foreground">
          La votación se abrirá en cuanto se registre la alineación del
          partido.
        </p>
      </Seccion>
    );
  }

  if (votacion.estado === "sin_votacion") {
    return (
      <Seccion>
        <p className="text-sm text-muted-foreground">
          Este partido no tiene votación.
        </p>
      </Seccion>
    );
  }

  if (votacion.estado === "cerrada") {
    const resultados = await cargarResultados(partido.id);
    // Sin votos (por ejemplo, un partido que se registró otro día), no hay
    // nada que enseñar.
    if (resultados.length === 0) {
      return null;
    }
    return (
      <Seccion>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {CATEGORIAS_VOTACION.map((categoria) => (
            <ResultadosCategoria
              key={categoria}
              categoria={categoria}
              resultados={resultados.filter((fila) => fila.categoria === categoria)}
              alineacion={alineacion}
            />
          ))}
        </div>
      </Seccion>
    );
  }

  // Abierta.
  const usuario = await obtenerUsuarioActual();
  const misVotos = await cargarMisVotos(usuario, partido.id);
  // Las categorías con alguien a quien votar (sin suplentes que jugaran, no
  // hay mejor suplente).
  const pasos: PasoVoto[] = CATEGORIAS_VOTACION.flatMap((categoria) => {
    const candidatos = alineacion
      .filter((jugador) => esCandidato(categoria, jugador))
      .map((jugador) => ({
        id: jugador.jugador_id,
        nombre: nombreVisible(jugador),
        dorsal: jugador.dorsal,
        foto: jugador.foto,
      }));
    return candidatos.length === 0
      ? []
      : [
          {
            categoria,
            nombre: NOMBRE_CATEGORIA[categoria],
            descripcion: CANDIDATOS_CATEGORIA[categoria],
            candidatos,
            votado: misVotos[categoria] ?? null,
          },
        ];
  });

  return (
    <Seccion>
      <p className="text-sm text-muted-foreground">
        Votación abierta
        {votacion.cierre && ` hasta ${formatearHasta(votacion.cierre)}`}. Los
        resultados se publican al cerrarse.
      </p>

      {!usuario && (
        <div className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-4">
          <p className="text-sm">
            Entra con tu cuenta de aficionado para votar al MVP, al mejor
            suplente y al jugador con más compromiso.
          </p>
          <Button asChild className="h-11">
            <Link
              href={`/acceso?siguiente=${encodeURIComponent(`/partidos/${partido.id}`)}`}
            >
              Entrar para votar
            </Link>
          </Button>
        </div>
      )}

      {usuario && (
        <AsistenteVoto
          pasos={pasos}
          accion={votar.bind(null, partido.id)}
          cierre={votacion.cierre && formatearHasta(votacion.cierre)}
        />
      )}
    </Seccion>
  );
}

function Seccion({ children }: { children: ReactNode }) {
  return (
    <section
      id="votaciones"
      aria-labelledby="titulo-votaciones"
      className="flex scroll-mt-24 flex-col gap-3"
    >
      <h2
        id="titulo-votaciones"
        className="titulo-apartado"
      >
        Votaciones de la afición
      </h2>
      {children}
    </section>
  );
}

/**
 * El resultado de una categoría: el ganador (o los empatados) con su foto y,
 * debajo, todos los votados con una barra de su parte de los votos.
 */
function ResultadosCategoria({
  categoria,
  resultados,
  alineacion,
}: {
  categoria: CategoriaVotacion;
  resultados: ResultadoVotacion[];
  alineacion: Participacion[];
}) {
  if (resultados.length === 0) {
    return null;
  }

  // Ya vienen de más a menos votos; con empate, ganan todos los empatados.
  const maximo = resultados[0].votos;
  const total = resultados.reduce((suma, { votos }) => suma + votos, 0);
  const jugadorDe = (id: string) =>
    alineacion.find(({ jugador_id }) => jugador_id === id);
  const ganadores = resultados.filter(({ votos }) => votos === maximo);

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-4">
      <h3 className="font-semibold">{NOMBRE_CATEGORIA[categoria]}</h3>

      <div className="flex items-center gap-3">
        <div className="flex shrink-0 -space-x-3">
          {ganadores.slice(0, 3).map(({ jugador_id }) => {
            const jugador = jugadorDe(jugador_id);
            return jugador ? (
              <AvatarJugador
                key={jugador_id}
                foto={jugador.foto}
                dorsal={jugador.dorsal}
                tamanos="56px"
                className="size-14 rounded-full text-xl ring-2 ring-card"
              />
            ) : null;
          })}
        </div>
        <p className="flex min-w-0 flex-col">
          <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Trophy className="size-3.5" aria-hidden />
            {ganadores.length > 1 ? "Ganadores (empate)" : "Ganador"}
          </span>
          <span className="font-semibold">
            {ganadores
              .map(({ jugador_id }) => {
                const jugador = jugadorDe(jugador_id);
                return jugador ? nombreVisible(jugador) : "Jugador";
              })
              .join(" y ")}
          </span>
        </p>
      </div>

      <ol className="flex flex-col gap-2.5">
        {resultados.map(({ jugador_id, votos }) => {
          const jugador = jugadorDe(jugador_id);
          const parte = total > 0 ? Math.round((votos / total) * 100) : 0;
          return (
            <li key={jugador_id} className="flex flex-col gap-1 text-sm">
              <span className="flex items-center gap-2">
                <span className="relative min-w-0 flex-1 truncate">
                  {jugador ? nombreVisible(jugador) : "Jugador"}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {votos === 1 ? "1 voto" : `${votos} votos`} · {parte}%
                </span>
              </span>
              <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                <span
                  className={cn(
                    "block h-full rounded-full",
                    votos === maximo ? "bg-acento" : "bg-acento/40",
                  )}
                  style={{ width: `${parte}%` }}
                />
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-muted-foreground">
        {total === 1 ? "1 voto en total" : `${total} votos en total`}
      </p>
    </div>
  );
}
