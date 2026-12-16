"use server";

import { z } from "zod";
import { exigirAdministrador } from "@/lib/auth";
import { ENDPOINT_VALIDO, TIPOS_AVISO, type TipoAviso } from "@/lib/avisos";
import { configuracionAvisos, mandarAviso } from "@/lib/avisos-envio";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type RespuestaAvisos = { error: string | null };

const esquemaSuscripcion = z.object({
  endpoint: z.string().max(1000).regex(ENDPOINT_VALIDO),
  keys: z.object({
    p256dh: z.string().min(10).max(200),
    auth: z.string().min(10).max(100),
  }),
});

const esquemaTipos = z.array(z.enum(TIPOS_AVISO)).max(TIPOS_AVISO.length);

/** Guarda (o actualiza) la suscripción de este navegador y de qué quiere avisos. */
export async function guardarSuscripcionAvisos(
  suscripcion: unknown,
  tipos: unknown,
): Promise<RespuestaAvisos> {
  const datos = esquemaSuscripcion.safeParse(suscripcion);
  const elegidos = esquemaTipos.safeParse(tipos);
  if (!datos.success || !elegidos.success) {
    return { error: "Este navegador no permite avisos." };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("guardar_suscripcion_avisos", {
    p_endpoint: datos.data.endpoint,
    p_p256dh: datos.data.keys.p256dh,
    p_auth: datos.data.keys.auth,
    p_tipos: [...new Set(elegidos.data)],
  });
  return { error: error ? "No se han podido guardar los avisos. Inténtalo de nuevo." : null };
}

/** De qué tiene avisos este navegador (null si no tiene). */
export async function consultarSuscripcionAvisos(endpoint: unknown): Promise<TipoAviso[] | null> {
  if (typeof endpoint !== "string" || !ENDPOINT_VALIDO.test(endpoint)) {
    return null;
  }
  const supabase = await crearClienteServidor();
  const { data } = await supabase.rpc("tipos_suscripcion_avisos", { p_endpoint: endpoint });
  return data ? data.filter((tipo): tipo is TipoAviso => TIPOS_AVISO.includes(tipo as TipoAviso)) : null;
}

/** Quita los avisos de este navegador. */
export async function quitarSuscripcionAvisos(endpoint: unknown): Promise<RespuestaAvisos> {
  if (typeof endpoint !== "string" || !ENDPOINT_VALIDO.test(endpoint)) {
    return { error: null };
  }
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("quitar_suscripcion_avisos", { p_endpoint: endpoint });
  return { error: error ? "No se han podido quitar los avisos. Inténtalo de nuevo." : null };
}

/** Solo el administrador: un aviso de prueba a este navegador. */
export async function enviarAvisoDePrueba(suscripcion: unknown): Promise<RespuestaAvisos> {
  await exigirAdministrador();
  const configuracion = configuracionAvisos();
  if (!configuracion) {
    return { error: "Faltan las claves de los avisos en Vercel." };
  }
  const datos = esquemaSuscripcion.safeParse(suscripcion);
  if (!datos.success) {
    return { error: "Activa primero los avisos en este móvil." };
  }
  try {
    await mandarAviso(
      datos.data,
      {
        titulo: "Atlético Trelle",
        cuerpo: "¡Los avisos funcionan! Así te llegarán las votaciones, los ganadores, las noticias y los partidos.",
        url: "/avisos",
        etiqueta: "prueba",
      },
      configuracion,
    );
    return { error: null };
  } catch {
    return { error: "No se ha podido mandar el aviso. Revisa las claves en Vercel." };
  }
}
