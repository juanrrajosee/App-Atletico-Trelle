import "server-only";

import webpush, { WebPushError, type PushSubscription } from "web-push";
import { cargarNoticias } from "@/app/(publico)/noticias/datos";
import { cargarProximoPartido } from "@/app/(publico)/partidos/datos";
import {
  cargarPodios,
  cargarVotacionesAbiertas,
} from "@/app/(publico)/votaciones/datos";
import {
  ENDPOINT_VALIDO,
  enumerar,
  esNoticiaNueva,
  recortar,
  tocaRecordatorio,
  type MensajeAviso,
  type TipoAviso,
} from "@/lib/avisos";
import { formatearHasta, formatearHora } from "@/lib/fechas";
import { equipos, titulo } from "@/lib/partidos";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { extracto } from "@/lib/textos";

/** Lo que hace falta para mandar avisos (variables de entorno de Vercel). */
export type ConfiguracionAvisos = {
  clavePublica: string;
  clavePrivada: string;
  secreto: string;
};

/** La configuración, o null si falta algo (los avisos no se mandan). */
export function configuracionAvisos(): ConfiguracionAvisos | null {
  const clavePublica = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const clavePrivada = process.env.VAPID_PRIVATE_KEY;
  const secreto = process.env.AVISOS_SECRETO;
  return clavePublica && clavePrivada && secreto
    ? { clavePublica, clavePrivada, secreto }
    : null;
}

/**
 * Quién manda los avisos, para los servicios de avisos de los navegadores:
 * la dirección de la web.
 */
function remitente() {
  const web = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return web ? `https://${web}` : "https://localhost";
}

/** Manda un aviso a una suscripción. */
export async function mandarAviso(
  suscripcion: PushSubscription,
  mensaje: MensajeAviso,
  configuracion: ConfiguracionAvisos,
) {
  if (!ENDPOINT_VALIDO.test(suscripcion.endpoint)) {
    throw new Error("Esa dirección no es de un servicio de avisos.");
  }
  await webpush.sendNotification(suscripcion, JSON.stringify(mensaje), {
    // Si el móvil está apagado, se entrega cuando se encienda (hasta 12 horas).
    TTL: 12 * 60 * 60,
    urgency: "normal",
    vapidDetails: {
      subject: remitente(),
      publicKey: configuracion.clavePublica,
      privateKey: configuracion.clavePrivada,
    },
  });
}

/**
 * Manda un aviso a todas las suscripciones que quieren ese tipo. Las que el
 * navegador ya no acepta (caducadas, o avisos quitados desde el propio
 * navegador) se borran.
 */
async function mandarATodos(
  tipo: TipoAviso,
  mensaje: MensajeAviso,
  configuracion: ConfiguracionAvisos,
) {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("avisos_suscripciones", {
    p_secreto: configuracion.secreto,
    p_tipo: tipo,
  });
  if (error) {
    throw new Error(`No se han podido leer las suscripciones: ${error.message}`);
  }

  let enviados = 0;
  const caducadas: string[] = [];
  // De 25 en 25, para no abrir cientos de conexiones a la vez.
  for (let desde = 0; desde < data.length; desde += 25) {
    const resultados = await Promise.allSettled(
      data.slice(desde, desde + 25).map(({ endpoint, p256dh, auth }) =>
        mandarAviso({ endpoint, keys: { p256dh, auth } }, mensaje, configuracion),
      ),
    );
    resultados.forEach((resultado, i) => {
      if (resultado.status === "fulfilled") {
        enviados += 1;
      } else if (
        resultado.reason instanceof WebPushError &&
        (resultado.reason.statusCode === 404 || resultado.reason.statusCode === 410)
      ) {
        caducadas.push(data[desde + i].endpoint);
      }
    });
  }

  if (caducadas.length > 0) {
    await supabase.rpc("avisos_quitar_caducadas", {
      p_secreto: configuracion.secreto,
      p_endpoints: caducadas,
    });
  }

  return { enviados, caducadas: caducadas.length, total: data.length };
}

type Pendiente = { clave: string; tipo: TipoAviso; mensaje: MensajeAviso };

/** Lo que toca avisar ahora (aunque ya se haya avisado: eso se mira después). */
async function avisosQueTocan(ahora: Date): Promise<Pendiente[]> {
  const [abiertas, podios, proximo, noticias] = await Promise.all([
    cargarVotacionesAbiertas(),
    cargarPodios(),
    cargarProximoPartido(),
    cargarNoticias(false, 5),
  ]);
  const pendientes: Pendiente[] = [];

  for (const partido of abiertas) {
    const [local, visitante] = equipos(partido);
    pendientes.push({
      clave: `votacion:${partido.id}`,
      tipo: "votacion",
      mensaje: {
        titulo: "¡Vota al MVP del partido!",
        cuerpo: `${local.nombre} ${local.goles}-${visitante.goles} ${visitante.nombre}. Vota al MVP, al mejor suplente y al más comprometido hasta ${formatearHasta(partido.cierre)}.`,
        url: `/partidos/${partido.id}#votaciones`,
        etiqueta: `votacion-${partido.id}`,
      },
    });
  }

  for (const { partido, puestos } of podios) {
    const nombres = (categoria: string) =>
      enumerar(
        puestos
          .find((puesto) => puesto.categoria === categoria)
          ?.ganadores.map(({ nombre }) => nombre) ?? [],
      );
    const lineas = [
      nombres("mvp") && `MVP: ${nombres("mvp")}`,
      nombres("mejor_suplente") && `Mejor suplente: ${nombres("mejor_suplente")}`,
      nombres("compromiso") && `Compromiso: ${nombres("compromiso")}`,
    ].filter(Boolean);
    pendientes.push({
      clave: `ganadores:${partido.id}`,
      tipo: "ganadores",
      mensaje: {
        titulo: "🏆 ¡Ya hay ganadores!",
        cuerpo: `${titulo(partido)}. ${lineas.join(" · ")}`,
        url: "/",
        etiqueta: `ganadores-${partido.id}`,
      },
    });
  }

  if (proximo && tocaRecordatorio(proximo.fecha_hora, ahora)) {
    pendientes.push({
      clave: `recordatorio:${proximo.id}`,
      tipo: "recordatorio",
      mensaje: {
        titulo: "⚽ Hoy juega el Atlético Trelle",
        cuerpo: `${titulo(proximo)}, a las ${formatearHora(proximo.fecha_hora)}${proximo.campo ? ` en ${proximo.campo}` : ""}. ¡Vamos Trelle!`,
        url: `/partidos/${proximo.id}`,
        etiqueta: `recordatorio-${proximo.id}`,
      },
    });
  }

  for (const noticia of noticias) {
    if (!esNoticiaNueva(noticia.publicada_en, ahora)) continue;
    pendientes.push({
      clave: `noticia:${noticia.id}`,
      tipo: "noticia",
      mensaje: {
        titulo: recortar(`📰 ${noticia.titulo}`, 80),
        cuerpo: recortar(noticia.resumen || extracto(noticia.cuerpo), 180),
        url: `/noticias/${noticia.id}`,
        etiqueta: `noticia-${noticia.id}`,
      },
    });
  }

  return pendientes;
}

/**
 * Manda lo que toque avisar y aún no se haya avisado. Cada aviso se apunta
 * antes de mandarlo: si dos llamadas coinciden, solo una lo manda.
 */
export async function mandarAvisosPendientes(
  configuracion: ConfiguracionAvisos,
  ahora = new Date(),
) {
  const supabase = await crearClienteServidor();
  const resumen: { clave: string; enviados: number; caducadas: number; total: number }[] = [];

  for (const pendiente of await avisosQueTocan(ahora)) {
    const { data: nuevo, error } = await supabase.rpc("avisos_marcar_enviado", {
      p_secreto: configuracion.secreto,
      p_clave: pendiente.clave,
    });
    if (error) {
      throw new Error(`No se ha podido apuntar el aviso: ${error.message}`);
    }
    if (!nuevo) continue;

    resumen.push({
      clave: pendiente.clave,
      ...(await mandarATodos(pendiente.tipo, pendiente.mensaje, configuracion)),
    });
  }

  return resumen;
}
