import { cargarPartido } from "@/app/(publico)/partidos/datos";
import { origenDeLaPeticion, respuestaCalendario } from "@/lib/calendario-partidos";

/** Un partido como archivo de calendario, para añadirlo al del móvil. */
export async function GET(
  _peticion: Request,
  { params }: RouteContext<"/partidos/[id]/calendario.ics">,
) {
  const partido = await cargarPartido((await params).id);
  if (!partido) {
    return new Response("No se ha encontrado el partido.", { status: 404 });
  }
  return respuestaCalendario([partido], await origenDeLaPeticion(), "partido-atletico-trelle.ics");
}
