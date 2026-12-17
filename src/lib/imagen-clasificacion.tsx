import "server-only";

import { esEquipoTrelle, type FilaLiga } from "@/lib/clasificacion";
import { ESCUDO, Escudo, GRANATE, Marco, datosEscudoRival } from "@/lib/imagen-compartir";
import { nombreTemporada } from "@/lib/temporadas";

/** Cuántos equipos caben: con más, se enseñan los primeros. */
const MAXIMO = 14;

const COLOR_ZONA: Record<string, string> = {
  ascenso: "#7ddc8a",
  promocion: "#ffe066",
  descenso: "rgba(255,255,255,0.45)",
};

/**
 * El dibujo de la imagen de la clasificación: la tabla de la temporada, con
 * los escudos que tenemos y el Atlético Trelle destacado en blanco.
 */
export function ImagenClasificacion({
  temporada,
  filas: todas,
}: {
  temporada: number;
  filas: FilaLiga[];
}) {
  const filas = todas.slice(0, MAXIMO);
  const alto = filas.length > 0 ? Math.min(34, Math.floor(440 / filas.length)) : 34;

  return (
    <Marco>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 20 }}>
        <Escudo tamano={84} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 48, fontWeight: 900, letterSpacing: -1 }}>
            Clasificación
          </span>
          <span style={{ fontSize: 24, color: "rgba(255,255,255,0.8)" }}>
            Temporada {nombreTemporada(temporada)}
          </span>
        </div>
      </div>

      {filas.length === 0 ? (
        <div style={{ display: "flex", flex: 1, alignItems: "center", fontSize: 32 }}>
          Todavía no hay clasificación de esta temporada.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              color: "rgba(255,255,255,0.7)",
              paddingBottom: 4,
            }}
          >
            <span style={{ width: 64 + alto + 12 }} />
            <span style={{ flex: 1 }}>Equipo</span>
            <span style={{ width: 90, justifyContent: "flex-end", display: "flex" }}>Pts</span>
            <span style={{ width: 90, justifyContent: "flex-end", display: "flex" }}>J</span>
          </div>
          {filas.map((fila) => {
            const trelle = esEquipoTrelle(fila.equipo);
            const escudo = trelle ? ESCUDO : datosEscudoRival(fila.equipo);
            return (
              <div
                key={fila.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: alto,
                  fontSize: Math.round(alto * 0.62),
                  borderRadius: 8,
                  background: trelle ? "#ffffff" : "transparent",
                  color: trelle ? GRANATE : "#ffffff",
                  fontWeight: trelle ? 900 : 500,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: alto - 8,
                    borderRadius: 3,
                    marginRight: 14,
                    background: (fila.zona && COLOR_ZONA[fila.zona]) || "transparent",
                  }}
                />
                <span style={{ width: 44, display: "flex" }}>{fila.posicion}</span>
                <span
                  style={{
                    width: alto,
                    height: alto,
                    marginRight: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {escudo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={escudo} width={alto - 6} height={alto - 6} alt="" />
                  )}
                </span>
                <span style={{ flex: 1, display: "flex" }}>{fila.equipo}</span>
                <span
                  style={{ width: 90, justifyContent: "flex-end", display: "flex", fontWeight: 900 }}
                >
                  {fila.puntos}
                </span>
                <span style={{ width: 90, justifyContent: "flex-end", display: "flex", paddingRight: 12 }}>
                  {fila.jugados}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Marco>
  );
}
