import { ChevronLeft, CircleCheck, CircleX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { exigirAdministrador } from "@/lib/auth";
import { NOMBRE_TIPO_AVISO, TIPOS_AVISO, type TipoAviso } from "@/lib/avisos";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { GeneradorClaves, PruebaAvisos } from "./herramientas";

export const metadata: Metadata = {
  title: "Avisos",
};

/**
 * Los avisos en el móvil, para el administrador: si están bien
 * configurados, cuánta gente los tiene y las herramientas para ponerlos en
 * marcha (crear las claves y mandarse uno de prueba).
 */
export default async function PaginaAvisosAdministracion() {
  await exigirAdministrador();

  const tienePublica = Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);
  const tienePrivada = Boolean(process.env.VAPID_PRIVATE_KEY);
  const secreto = process.env.AVISOS_SECRETO;

  let resumen: { tipo: string; suscripciones: number }[] | null = null;
  let secretoValido = false;
  if (secreto) {
    const supabase = await crearClienteServidor();
    const { data, error } = await supabase.rpc("avisos_resumen", { p_secreto: secreto });
    secretoValido = !error;
    resumen = data;
  }
  const listo = tienePublica && tienePrivada && secretoValido;

  return (
    <div className="pagina-estrecha flex flex-col gap-8">
      <Link
        href="/administracion"
        className="-ml-1 flex w-fit items-center gap-1 text-sm text-muted-foreground"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Gestión
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Avisos en el móvil</h1>
        <p className="text-sm text-muted-foreground">
          {listo
            ? "Están en marcha: se mandan solos cuando toca."
            : "Para ponerlos en marcha, sigue los pasos de abajo."}
        </p>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="titulo-apartado">Configuración</h2>
        <ul className="flex flex-col gap-1.5 text-sm">
          <Estado bien={tienePublica}>Clave pública (NEXT_PUBLIC_VAPID_PUBLIC_KEY)</Estado>
          <Estado bien={tienePrivada}>Clave privada (VAPID_PRIVATE_KEY)</Estado>
          <Estado bien={secretoValido}>
            Secreto de los avisos (AVISOS_SECRETO)
            {secreto && !secretoValido && ": no coincide con el de Supabase"}
          </Estado>
        </ul>
      </section>

      {resumen && (
        <section className="flex flex-col gap-2">
          <h2 className="titulo-apartado">Quién los tiene</h2>
          <ul className="grid grid-cols-2 gap-2">
            {resumen
              .filter(({ tipo }) => TIPOS_AVISO.includes(tipo as TipoAviso))
              .map(({ tipo, suscripciones }) => (
                <li key={tipo} className="flex flex-col rounded-xl border bg-card px-3 py-2">
                  <span className="text-2xl font-bold tabular-nums">{suscripciones}</span>
                  <span className="text-xs text-muted-foreground">
                    {NOMBRE_TIPO_AVISO[tipo as TipoAviso]}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="titulo-apartado">1. Las claves</h2>
        <p className="text-sm text-muted-foreground">
          Se crean aquí mismo, en tu navegador. Ponlas en Vercel → el proyecto
          → Settings → Environment Variables, con estos nombres, y vuelve a
          publicar la aplicación (Deployments → el último → Redeploy).
        </p>
        <GeneradorClaves />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="titulo-apartado">2. El secreto y la tarea programada</h2>
        <p className="text-sm text-muted-foreground">
          Con el SQL de configuración de los avisos en Supabase (SQL Editor):
          pone en marcha la tarea que, cada 10 minutos, mira si hay algo que
          avisar. Al final enseña el secreto: cópialo en Vercel como
          AVISOS_SECRETO y vuelve a publicar.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="titulo-apartado">3. Probar</h2>
        <p className="text-sm text-muted-foreground">
          Activa los avisos en tu móvil (en <Link href="/avisos" className="underline underline-offset-4">Avisos</Link>)
          y mándate uno de prueba.
        </p>
        <PruebaAvisos />
      </section>
    </div>
  );
}

function Estado({ bien, children }: { bien: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      {bien ? (
        <CircleCheck className="mt-0.5 size-4 shrink-0 text-acento" aria-label="Bien" />
      ) : (
        <CircleX className="mt-0.5 size-4 shrink-0 text-destructive" aria-label="Falta" />
      )}
      <span>{children}</span>
    </li>
  );
}
