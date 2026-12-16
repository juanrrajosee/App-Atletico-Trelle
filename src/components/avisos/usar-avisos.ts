"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import {
  consultarSuscripcionAvisos,
  guardarSuscripcionAvisos,
  quitarSuscripcionAvisos,
} from "@/app/(publico)/avisos/acciones";
import { TIPOS_AVISO, type TipoAviso } from "@/lib/avisos";

export type EstadoAvisos =
  | "cargando"
  /** El navegador no sabe recibir avisos. */
  | "no-soportado"
  /** En el iPhone, solo con la app instalada en la pantalla de inicio. */
  | "instalar-iphone"
  /** Aún no se han puesto las claves en Vercel. */
  | "sin-configurar"
  /** Se dijo que no al permiso: hay que cambiarlo en los ajustes. */
  | "bloqueado"
  | "apagado"
  | "encendido";

const CLAVE_PUBLICA = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

/** La clave pública (base64url) como la pide el navegador. */
function aBytes(base64url: string) {
  const relleno = "=".repeat((4 - (base64url.length % 4)) % 4);
  const binario = atob((base64url + relleno).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binario, (letra) => letra.charCodeAt(0));
}

function esIphone() {
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function instalada() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function soportaAvisos() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

async function registro() {
  return (
    (await navigator.serviceWorker.getRegistration("/")) ??
    (await navigator.serviceWorker.register("/sw.js", { scope: "/" }))
  );
}

/**
 * Los avisos de este navegador: en qué punto están, y activarlos, elegir de
 * qué o quitarlos. La suscripción la guarda el navegador; el servidor solo
 * apunta su dirección y de qué quiere avisos.
 */
export function useAvisos() {
  const [estado, setEstado] = useState<EstadoAvisos>("cargando");
  const [tipos, setTipos] = useState<TipoAviso[]>([...TIPOS_AVISO]);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, empezar] = useTransition();

  const comprobar = useCallback(async () => {
    if (!soportaAvisos()) {
      setEstado(esIphone() && !instalada() ? "instalar-iphone" : "no-soportado");
      return;
    }
    if (!CLAVE_PUBLICA) {
      setEstado("sin-configurar");
      return;
    }
    if (Notification.permission === "denied") {
      setEstado("bloqueado");
      return;
    }
    const actual = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
    if (!actual || Notification.permission !== "granted") {
      setEstado("apagado");
      return;
    }
    const guardados = await consultarSuscripcionAvisos(actual.endpoint);
    if (guardados) {
      setTipos(guardados);
    } else {
      // El navegador la tiene pero el servidor no (se borró): se vuelve a guardar.
      await guardarSuscripcionAvisos(actual.toJSON(), [...TIPOS_AVISO]);
    }
    setEstado("encendido");
  }, []);

  useEffect(() => {
    // Se mira al montar: en el servidor no hay navegador que consultar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    comprobar().catch(() => setEstado("no-soportado"));
  }, [comprobar]);

  function activar(elegidos: TipoAviso[] = [...TIPOS_AVISO]) {
    setError(null);
    empezar(async () => {
      try {
        const permiso = await Notification.requestPermission();
        if (permiso !== "granted") {
          setEstado(permiso === "denied" ? "bloqueado" : "apagado");
          return;
        }
        const reg = await registro();
        await navigator.serviceWorker.ready;
        const suscripcion =
          (await reg.pushManager.getSubscription()) ??
          (await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: aBytes(CLAVE_PUBLICA),
          }));
        const respuesta = await guardarSuscripcionAvisos(suscripcion.toJSON(), elegidos);
        if (respuesta.error) {
          setError(respuesta.error);
          return;
        }
        setTipos(elegidos);
        setEstado("encendido");
      } catch {
        setError("No se han podido activar los avisos en este navegador.");
      }
    });
  }

  function cambiarTipos(nuevos: TipoAviso[]) {
    setError(null);
    const anteriores = tipos;
    setTipos(nuevos);
    empezar(async () => {
      const suscripcion = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
      const respuesta = suscripcion
        ? await guardarSuscripcionAvisos(suscripcion.toJSON(), nuevos)
        : { error: "Vuelve a activar los avisos." };
      if (respuesta.error) {
        setTipos(anteriores);
        setError(respuesta.error);
      }
    });
  }

  function desactivar() {
    setError(null);
    empezar(async () => {
      const suscripcion = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
      if (suscripcion) {
        await quitarSuscripcionAvisos(suscripcion.endpoint);
        await suscripcion.unsubscribe();
      }
      setEstado("apagado");
    });
  }

  return { estado, tipos, error, pendiente, activar, cambiarTipos, desactivar };
}
