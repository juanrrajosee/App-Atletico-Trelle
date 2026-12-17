import "server-only";

import { formatearFechaHora, formatearHora } from "@/lib/fechas";
import { Escudo, EscudoRival, Marco, Pie } from "@/lib/imagen-compartir";
import { equipos, type Equipo, type Partido } from "@/lib/partidos";

/**
 * El dibujo de la imagen de un partido: los dos equipos y el resultado (o
 * la hora, si aún no se ha jugado), quién marcó y el MVP de la afición.
 */
export function ImagenPartido({
  partido,
  goles,
  mvp,
}: {
  partido: Partido;
  /** "Daniel (3), Iker Paisán (2)", o vacío. */
  goles: string;
  /** El MVP elegido por la afición, o vacío. */
  mvp: string;
}) {
  const [local, visitante] = equipos(partido);
  const jugado = partido.estado === "jugado";
  const centro = jugado
    ? `${local.goles}-${visitante.goles}`
    : partido.estado === "aplazado"
      ? "Aplazado"
      : formatearHora(partido.fecha_hora);

  return (
    <Marco>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 26,
          color: "rgba(255,255,255,0.8)",
        }}
      >
        <span>{partido.competicion ?? "Atlético Trelle"}</span>
        <span>{jugado ? "Resultado" : formatearFechaHora(partido.fecha_hora)}</span>
      </div>

      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <Lado equipo={local} />
        <div
          style={{
            display: "flex",
            fontSize: jugado ? 150 : 96,
            fontWeight: 900,
            letterSpacing: -4,
            whiteSpace: "nowrap",
          }}
        >
          {centro}
        </div>
        <Lado equipo={visitante} />
      </div>

      {(goles || mvp || partido.campo) && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            fontSize: 26,
            marginBottom: 20,
          }}
        >
          {goles && (
            <div style={{ display: "flex" }}>
              <span style={{ fontWeight: 900, marginRight: 10 }}>Goles</span>
              <span style={{ color: "rgba(255,255,255,0.9)" }}>{recortar(goles, 95)}</span>
            </div>
          )}
          {mvp && (
            <div style={{ display: "flex" }}>
              <span style={{ fontWeight: 900, marginRight: 10 }}>MVP de la afición</span>
              <span style={{ color: "rgba(255,255,255,0.9)" }}>{mvp}</span>
            </div>
          )}
          {!jugado && partido.campo && (
            <div style={{ display: "flex", color: "rgba(255,255,255,0.9)" }}>
              {partido.campo}
            </div>
          )}
        </div>
      )}

      <Pie />
    </Marco>
  );
}

/** Un equipo: su escudo y su nombre. */
function Lado({ equipo }: { equipo: Equipo }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        width: 300,
      }}
    >
      {equipo.esTrelle ? <Escudo tamano={170} /> : <EscudoRival nombre={equipo.nombre} tamano={170} />}
      <div
        style={{
          display: "flex",
          textAlign: "center",
          justifyContent: "center",
          fontSize: 34,
          fontWeight: 900,
          lineHeight: 1.1,
        }}
      >
        {recortar(equipo.nombre, 40)}
      </div>
    </div>
  );
}

/** Un texto largo, cortado con puntos suspensivos para que quepa. */
function recortar(texto: string, maximo: number) {
  return texto.length > maximo ? `${texto.slice(0, maximo - 1).trimEnd()}…` : texto;
}
