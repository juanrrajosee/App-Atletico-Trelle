import { timingSafeEqual } from "node:crypto";
import { configuracionAvisos, mandarAvisosPendientes } from "@/lib/avisos-envio";

/**
 * La llama cada pocos minutos la tarea programada de Supabase (ver el README:
 * "Avisos en el móvil") con el secreto de los avisos. Manda lo que toque
 * avisar y aún no se haya avisado, y responde qué ha mandado.
 */
export async function GET(peticion: Request) {
  const configuracion = configuracionAvisos();
  if (!configuracion) {
    return Response.json(
      { error: "Los avisos no están configurados." },
      { status: 503 },
    );
  }

  const esperada = Buffer.from(`Bearer ${configuracion.secreto}`);
  const recibida = Buffer.from(peticion.headers.get("authorization") ?? "");
  if (recibida.length !== esperada.length || !timingSafeEqual(recibida, esperada)) {
    return Response.json({ error: "No autorizado." }, { status: 401 });
  }

  const enviados = await mandarAvisosPendientes(configuracion);
  return Response.json({ enviados });
}
