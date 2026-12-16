"use client";

import { Check, Copy, KeyRound, Send } from "lucide-react";
import { useState, useTransition } from "react";
import { enviarAvisoDePrueba } from "@/app/(publico)/avisos/acciones";
import { Button } from "@/components/ui/button";

/** De bytes a base64url, como las piden web-push y el navegador. */
function aBase64url(bytes: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Crea el par de claves de los avisos (VAPID) aquí, en el navegador del
 * administrador: no pasan por ningún servidor ni por ningún chat. Se copian
 * a las variables de entorno de Vercel.
 */
export function GeneradorClaves() {
  const [claves, setClaves] = useState<{ publica: string; privada: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generar() {
    try {
      const par = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
        "deriveBits",
      ]);
      const publica = aBase64url(await crypto.subtle.exportKey("raw", par.publicKey));
      const { d } = await crypto.subtle.exportKey("jwk", par.privateKey);
      if (!d) throw new Error();
      setClaves({ publica, privada: d });
    } catch {
      setError("Este navegador no puede crear las claves. Prueba con otro.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {!claves ? (
        <Button type="button" variant="outline" className="h-11 w-fit" onClick={generar}>
          <KeyRound aria-hidden />
          Crear las claves
        </Button>
      ) : (
        <>
          <Clave nombre="NEXT_PUBLIC_VAPID_PUBLIC_KEY" valor={claves.publica} />
          <Clave nombre="VAPID_PRIVATE_KEY" valor={claves.privada} secreta />
          <p className="text-xs text-muted-foreground">
            Cópialas ahora: al salir de esta página se pierden (puedes crear
            otras, pero entonces quien ya tenga los avisos tendrá que
            volver a activarlos).
          </p>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function Clave({ nombre, valor, secreta = false }: { nombre: string; valor: string; secreta?: boolean }) {
  const [copiada, setCopiada] = useState(false);
  return (
    <div className="flex flex-col gap-1 rounded-lg border bg-card px-3 py-2">
      <span className="font-mono text-xs font-semibold">{nombre}</span>
      <span className="font-mono text-xs break-all text-muted-foreground">
        {secreta ? "•".repeat(24) + " (oculta: usa el botón)" : valor}
      </span>
      <Button
        type="button"
        variant="ghost"
        className="h-10 w-fit"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(valor);
            setCopiada(true);
            window.setTimeout(() => setCopiada(false), 2500);
          } catch {
            // Sin portapapeles: no hay forma de copiarla aquí.
          }
        }}
      >
        {copiada ? <Check aria-hidden /> : <Copy aria-hidden />}
        {copiada ? "Copiada" : "Copiar"}
      </Button>
    </div>
  );
}

/** Manda un aviso de prueba a este móvil (tiene que tener los avisos activados). */
export function PruebaAvisos() {
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [pendiente, empezar] = useTransition();

  function probar() {
    setMensaje(null);
    empezar(async () => {
      const suscripcion =
        "serviceWorker" in navigator
          ? await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription()
          : null;
      const respuesta = await enviarAvisoDePrueba(suscripcion?.toJSON() ?? null);
      setMensaje(respuesta.error ?? "Enviado: te tiene que llegar en unos segundos.");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="outline" className="h-11 w-fit" disabled={pendiente} onClick={probar}>
        <Send aria-hidden />
        {pendiente ? "Enviando…" : "Mandarme un aviso de prueba"}
      </Button>
      {mensaje && (
        <p role="status" className="text-sm text-muted-foreground">
          {mensaje}
        </p>
      )}
    </div>
  );
}
