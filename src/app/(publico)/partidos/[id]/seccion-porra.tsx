import { Target } from "lucide-react";
import Link from "next/link";
import { ApuestaPartido } from "@/components/porra/apuesta-partido";
import { Button } from "@/components/ui/button";
import { obtenerUsuarioActual } from "@/lib/auth";
import type { Partido } from "@/lib/partidos";
import {
  MINUTOS_CIERRE_PORRA,
  esPartidoDeLiga,
  porraAbierta,
  puntosPronostico,
} from "@/lib/porra";
import { contar } from "@/lib/textos";
import { guardarPronostico } from "../porra/acciones";
import { cargarMiApodo, cargarMisPronosticos, cargarResumenPorra } from "../porra/datos";

/**
 * La porra en la página de un partido de liga:
 * - abierta: cuántos han apostado y, con cuenta y apodo, la apuesta;
 * - cerrada (5 minutos antes de empezar): cómo se repartieron las apuestas;
 * - jugado: además, quién lo clavó y los puntos de quien mira.
 */
export async function SeccionPorra({ partido }: { partido: Partido }) {
  if (!esPartidoDeLiga(partido.competicion)) {
    return null;
  }

  const abierta = porraAbierta(partido, new Date());
  const [resumen, usuario] = await Promise.all([cargarResumenPorra(partido.id), obtenerUsuarioActual()]);
  const apodo = usuario ? await cargarMiApodo() : null;
  const mio = apodo ? ((await cargarMisPronosticos([partido.id])).get(partido.id) ?? null) : null;
  const apuestas = resumen?.apuestas ?? 0;

  // Cerrada y sin nadie que apostara: no hay nada que contar.
  if (!abierta && apuestas === 0) {
    return null;
  }

  const jugado =
    partido.estado === "jugado" && partido.goles_favor !== null && partido.goles_contra !== null;
  const puntos =
    jugado && mio
      ? puntosPronostico(mio, { favor: partido.goles_favor ?? 0, contra: partido.goles_contra ?? 0 })
      : null;

  return (
    <section aria-labelledby="titulo-porra" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="titulo-porra" className="flex items-center gap-2 titulo-apartado">
          <Target className="size-4 text-acento" aria-hidden />
          La porra
        </h2>
        <span className="text-xs text-muted-foreground">
          {apuestas === 0 ? "Nadie ha apostado todavía" : contar(apuestas, "apuesta", "apuestas")}
        </span>
      </div>

      {abierta && usuario && apodo ? (
        <ApuestaPartido
          partido={partido}
          pronostico={mio}
          accion={guardarPronostico.bind(null, partido.id)}
        />
      ) : abierta ? (
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
          <p className="text-sm">
            ¿Cómo quedará? Apuesta el resultado hasta {MINUTOS_CIERRE_PORRA} minutos antes de que
            empiece el partido.
          </p>
          <Button asChild className="h-11">
            <Link href={`/partidos/porra#partido-${partido.id}`}>Hacer mi porra</Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          {resumen && resumen.victoria !== null && resumen.empate !== null && resumen.derrota !== null && (
            <Reparto
              rival={partido.rival}
              victoria={resumen.victoria}
              empate={resumen.empate}
              derrota={resumen.derrota}
            />
          )}
          {jugado && resumen?.exactos && (
            <p className="text-sm">
              {resumen.exactos.length === 0 ? (
                "Nadie clavó el resultado."
              ) : (
                <>
                  <strong>Lo clavaron:</strong> {resumen.exactos.join(", ")}
                </>
              )}
            </p>
          )}
          {mio && (
            <p className="text-sm text-muted-foreground">
              {/* Como el marcador: primero los goles del de casa. */}
              Tu apuesta:{" "}
              {partido.condicion === "local"
                ? `${mio.favor}-${mio.contra}`
                : `${mio.contra}-${mio.favor}`}
              {puntos !== null && ` · ${contar(puntos, "punto", "puntos")}`}
            </p>
          )}
          {!jugado && <p className="text-sm text-muted-foreground">La porra está cerrada.</p>}
        </div>
      )}
    </section>
  );
}

/** Cómo se repartieron las apuestas: victoria, empate o derrota. */
function Reparto({
  rival,
  victoria,
  empate,
  derrota,
}: {
  rival: string;
  victoria: number;
  empate: number;
  derrota: number;
}) {
  const total = victoria + empate + derrota;
  if (total === 0) {
    return null;
  }
  const filas = [
    { etiqueta: "Gana el Trelle", valor: victoria, color: "bg-acento" },
    { etiqueta: "Empate", valor: empate, color: "bg-foreground/40" },
    { etiqueta: `Gana el ${rival}`, valor: derrota, color: "bg-foreground/20" },
  ];
  return (
    <dl className="flex flex-col gap-2">
      {filas.map(({ etiqueta, valor, color }) => {
        const porcentaje = Math.round((valor / total) * 100);
        return (
          <div key={etiqueta} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <dt className="min-w-0 truncate">{etiqueta}</dt>
              <dd className="shrink-0 tabular-nums">
                <strong>{porcentaje}%</strong>{" "}
                <span className="text-muted-foreground">({valor})</span>
              </dd>
            </div>
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
              <div className={`h-full rounded-full ${color}`} style={{ width: `${porcentaje}%` }} />
            </div>
          </div>
        );
      })}
    </dl>
  );
}
