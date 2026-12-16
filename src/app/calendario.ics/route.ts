import { cargarPartidos } from "@/app/(publico)/partidos/datos";
import { origenDeLaPeticion, respuestaCalendario } from "@/lib/calendario-partidos";

/**
 * Todos los partidos del Atlético Trelle como calendario, para suscribirse
 * desde el móvil (webcal://…/calendario.ics): los cambios de hora, los
 * aplazamientos y los resultados llegan solos.
 */
export async function GET() {
  const partidos = await cargarPartidos();
  return respuestaCalendario(partidos, await origenDeLaPeticion(), "atletico-trelle.ics");
}
