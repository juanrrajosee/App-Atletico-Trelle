import { ImageResponse } from "next/og";
import { FUENTES, Marco, TAMANO_IMAGEN } from "@/lib/imagen-compartir";
import { ImagenPartido } from "@/lib/imagen-partido";
import { nombreVisible } from "@/lib/plantilla";
import { ganadoresPorCategoria } from "@/lib/podio";
import { CATEGORIAS_VOTACION } from "@/lib/votaciones";
import { cargarResultados, cargarVotacion } from "../../votaciones/datos";
import { cargarAlineacion, cargarPartido } from "../datos";

export const alt = "El partido del Atlético Trelle";
export const size = TAMANO_IMAGEN;
export const contentType = "image/png";

/**
 * La imagen al compartir un partido: los dos equipos y el resultado (o la
 * hora, si aún no se ha jugado), quién marcó y, con la votación cerrada, el
 * MVP elegido por la afición.
 */
export default async function Imagen({ params }: PageProps<"/partidos/[id]">) {
  const partido = await cargarPartido((await params).id);

  if (!partido) {
    return new ImageResponse(
      (
        <Marco>
          <div style={{ display: "flex", flex: 1, alignItems: "center", fontSize: 64, fontWeight: 900 }}>
            Atlético Trelle
          </div>
        </Marco>
      ),
      { ...size, fonts: FUENTES },
    );
  }

  const jugado = partido.estado === "jugado";

  let goles = "";
  let mvp = "";
  if (jugado) {
    const alineacion = await cargarAlineacion(partido.id);
    goles = alineacion
      .filter((fila) => fila.goles > 0)
      .sort((a, b) => b.goles - a.goles)
      .map((fila) =>
        fila.goles > 1 ? `${nombreVisible(fila)} (${fila.goles})` : nombreVisible(fila),
      )
      .join(", ");

    const votacion = await cargarVotacion(partido.id);
    if (votacion.estado === "cerrada") {
      const [puesto] = ganadoresPorCategoria(
        CATEGORIAS_VOTACION,
        await cargarResultados(partido.id),
      );
      mvp = puesto.ganadores
        .map((id) => alineacion.find((fila) => fila.jugador_id === id))
        .flatMap((fila) => (fila ? [nombreVisible(fila)] : []))
        .join(" y ");
    }
  }

  return new ImageResponse(<ImagenPartido partido={partido} goles={goles} mvp={mvp} />, {
    ...size,
    fonts: FUENTES,
  });
}
