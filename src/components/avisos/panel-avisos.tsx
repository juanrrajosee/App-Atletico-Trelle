"use client";

import { BellOff, BellRing, Share, SquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DESCRIPCION_TIPO_AVISO,
  NOMBRE_TIPO_AVISO,
  TIPOS_AVISO,
  type TipoAviso,
} from "@/lib/avisos";
import { useAvisos } from "./usar-avisos";

/**
 * Activar los avisos en este móvil, elegir de qué y quitarlos. Explica qué
 * hacer en cada caso: en el iPhone, instalar antes la app; si se dijo que no
 * al permiso, cambiarlo en los ajustes.
 */
export function PanelAvisos() {
  const { estado, tipos, error, pendiente, activar, cambiarTipos, desactivar } = useAvisos();

  function alternar(tipo: TipoAviso, activo: boolean) {
    cambiarTipos(
      activo ? TIPOS_AVISO.filter((t) => t === tipo || tipos.includes(t)) : tipos.filter((t) => t !== tipo),
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {estado === "cargando" && (
        <p className="text-sm text-muted-foreground">Mirando los avisos de este móvil…</p>
      )}

      {estado === "instalar-iphone" && (
        <div className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-4 text-sm">
          <p className="font-semibold">En el iPhone, primero instala la app</p>
          <p className="text-muted-foreground">
            Apple solo deja mandar avisos a las apps instaladas en la pantalla
            de inicio. Es un momento:
          </p>
          <ol className="flex flex-col gap-2">
            <li className="flex items-center gap-2">
              <Share className="size-4 shrink-0" aria-hidden />
              <span>
                Abre esta página en Safari y toca <b>Compartir</b>.
              </span>
            </li>
            <li className="flex items-center gap-2">
              <SquarePlus className="size-4 shrink-0" aria-hidden />
              <span>
                Elige <b>Añadir a pantalla de inicio</b>.
              </span>
            </li>
            <li className="flex items-center gap-2">
              <BellRing className="size-4 shrink-0" aria-hidden />
              <span>Abre la app desde el icono, vuelve aquí y activa los avisos.</span>
            </li>
          </ol>
        </div>
      )}

      {estado === "no-soportado" && (
        <p className="rounded-xl border border-dashed px-4 py-4 text-sm text-muted-foreground">
          Este navegador no puede recibir avisos. Prueba con Chrome, Firefox o
          Safari actualizados (en el iPhone, con la app instalada).
        </p>
      )}

      {estado === "sin-configurar" && (
        <p className="rounded-xl border border-dashed px-4 py-4 text-sm text-muted-foreground">
          Los avisos todavía no están en marcha. Vuelve en unos días.
        </p>
      )}

      {estado === "bloqueado" && (
        <div className="flex flex-col gap-2 rounded-xl border bg-card px-4 py-4 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <BellOff className="size-4" aria-hidden />
            Los avisos están bloqueados
          </p>
          <p className="text-muted-foreground">
            En algún momento se dijo que no. Para activarlos, permite las
            notificaciones de esta web en los ajustes del navegador (o del
            móvil, si tienes la app instalada) y vuelve aquí.
          </p>
        </div>
      )}

      {estado === "apagado" && (
        <div className="flex flex-col gap-3">
          <Button type="button" className="h-12 text-base" disabled={pendiente} onClick={() => activar()}>
            <BellRing aria-hidden />
            {pendiente ? "Activando…" : "Activar los avisos"}
          </Button>
          <p className="text-xs text-muted-foreground">
            El móvil te preguntará si permites las notificaciones: di que sí.
            Después podrás elegir de qué quieres avisos.
          </p>
        </div>
      )}

      {estado === "encendido" && (
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-2 rounded-xl bg-acento/10 px-4 py-3 text-sm font-semibold">
            <BellRing className="size-4 text-acento" aria-hidden />
            Los avisos están activados en este móvil.
          </p>
          <fieldset className="flex flex-col gap-2" disabled={pendiente}>
            <legend className="mb-2 text-sm font-semibold">De qué quieres avisos</legend>
            {TIPOS_AVISO.map((tipo) => (
              <label
                key={tipo}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 py-3 has-focus-visible:ring-2 has-focus-visible:ring-ring"
              >
                <input
                  type="checkbox"
                  checked={tipos.includes(tipo)}
                  onChange={(evento) => alternar(tipo, evento.target.checked)}
                  className="size-5 shrink-0 accent-primary"
                />
                <span className="flex flex-col">
                  <span className="text-sm font-medium">{NOMBRE_TIPO_AVISO[tipo]}</span>
                  <span className="text-xs text-muted-foreground">{DESCRIPCION_TIPO_AVISO[tipo]}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <Button type="button" variant="ghost" className="h-11 w-fit" disabled={pendiente} onClick={desactivar}>
            <BellOff aria-hidden />
            Quitar los avisos de este móvil
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
