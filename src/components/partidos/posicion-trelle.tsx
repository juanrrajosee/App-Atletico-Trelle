import { Escudo } from "@/components/escudo";
import {
  NOMBRE_ZONA,
  esZona,
  resultadosRecientes,
  type FilaLiga,
  type ResumenTrelle,
  type Vecino,
} from "@/lib/clasificacion";
import { contar } from "@/lib/textos";
import { Ultimos } from "./tabla-liga";

const puntos = (cantidad: number) => contar(cantidad, "punto", "puntos");

/**
 * Cómo va el Atlético Trelle, encima de la tabla: el puesto, los puntos,
 * la zona en la que está, a cuánto tiene al líder y a los de al lado, y
 * los últimos resultados.
 */
export function PosicionTrelle({ resumen }: { resumen: ResumenTrelle<FilaLiga> }) {
  const { fila, equipos, lider, arriba, abajo } = resumen;
  const zona = esZona(fila.zona) ? fila.zona : null;
  const esLider = fila.posicion === 1;

  const frases = [
    lider &&
      (lider.diferencia === 0
        ? `Empatado a puntos con el líder, ${lider.equipo}`
        : `A ${puntos(lider.diferencia)} del líder, ${lider.equipo}`),
    arriba && distancia(arriba, "arriba"),
    abajo &&
      (esLider
        ? abajo.diferencia === 0
          ? `Empatado a puntos con el segundo, ${abajo.equipo}`
          : `Le saca ${puntos(abajo.diferencia)} al segundo, ${abajo.equipo}`
        : distancia(abajo, "abajo")),
  ].filter((frase): frase is string => Boolean(frase));

  return (
    <section
      aria-labelledby="titulo-posicion-trelle"
      className="fondo-portada flex flex-col gap-4 rounded-2xl p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="titulo-posicion-trelle"
          className="flex min-w-0 items-center gap-2 font-semibold"
        >
          <Escudo tamano={28} decorativo />
          <span className="truncate">Atlético Trelle</span>
        </h2>
        {(zona || esLider) && (
          <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-wide whitespace-nowrap text-[#6e1520] uppercase">
            {esLider ? "Líder" : zona && NOMBRE_ZONA[zona]}
          </span>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <Dato etiqueta="Puesto" valor={`${fila.posicion}.º`} detalle={`de ${equipos}`} />
        <Dato
          etiqueta="Puntos"
          valor={String(fila.puntos)}
          detalle={`en ${contar(fila.jugados, "partido", "partidos")}`}
        />
      </dl>

      {frases.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm text-white/90">
          {frases.map((frase) => (
            <li key={frase}>{frase}</li>
          ))}
        </ul>
      )}

      {resultadosRecientes(fila.ultimos).length > 0 && (
        <div className="flex items-center gap-2 text-sm text-white/90">
          <span>Últimos</span>
          <Ultimos ultimos={fila.ultimos} />
        </div>
      )}
    </section>
  );
}

function Dato({ etiqueta, valor, detalle }: { etiqueta: string; valor: string; detalle: string }) {
  return (
    <div className="flex flex-col rounded-xl bg-white/10 px-4 py-3">
      <dt className="text-xs font-semibold tracking-wide text-white/75 uppercase">{etiqueta}</dt>
      <dd className="flex flex-col">
        <span className="font-display text-4xl font-black tracking-tight tabular-nums">
          {valor}
        </span>
        <span className="text-sm text-white/75">{detalle}</span>
      </dd>
    </div>
  );
}

/** "A 1 punto del 2.º, Salamonde", "Le saca 3 puntos al 4.º, Cea"... */
function distancia(vecino: Vecino, lado: "arriba" | "abajo") {
  const puesto = `${vecino.posicion}.º`;
  if (vecino.diferencia === 0) {
    return `Empatado a puntos con el ${puesto}, ${vecino.equipo}`;
  }
  return lado === "arriba"
    ? `A ${puntos(vecino.diferencia)} del ${puesto}, ${vecino.equipo}`
    : `Le saca ${puntos(vecino.diferencia)} al ${puesto}, ${vecino.equipo}`;
}
