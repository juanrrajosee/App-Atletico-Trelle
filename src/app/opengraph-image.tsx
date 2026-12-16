import { ImageResponse } from "next/og";
import { Escudo, FUENTES, Marco, Pie, TAMANO_IMAGEN } from "@/lib/imagen-compartir";

export const alt = "Atlético Trelle";
export const size = TAMANO_IMAGEN;
export const contentType = "image/png";

/**
 * La imagen al compartir cualquier página que no tenga la suya: el escudo y
 * el nombre del club, como la portada del inicio.
 */
export default function Imagen() {
  return new ImageResponse(
    (
      <Marco>
        <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 56 }}>
          <Escudo tamano={230} />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: 120,
                fontWeight: 900,
                lineHeight: 0.85,
                letterSpacing: -5,
                textTransform: "uppercase",
              }}
            >
              <span>Atlético</span>
              <span>Trelle</span>
            </span>
            <span style={{ fontSize: 30, color: "rgba(255,255,255,0.85)" }}>
              Partidos, resultados, plantilla y votaciones
            </span>
          </div>
        </div>
        <Pie />
      </Marco>
    ),
    { ...size, fonts: FUENTES },
  );
}
