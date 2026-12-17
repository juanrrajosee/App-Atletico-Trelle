import "server-only";

import { obtenerUsuarioActual } from "@/lib/auth";
import { proximoCambioApodo } from "@/lib/porra";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Database } from "@/types/database";

export type FilaPorra = Database["public"]["Functions"]["clasificacion_porra"]["Returns"][number];
export type ResumenPorra = Database["public"]["Functions"]["resumen_porra"]["Returns"][number];
export type Pronostico = { partidoId: string; favor: number; contra: number };

/** El apodo de la cuenta que mira, o null si aún no tiene (o no ha entrado). */
export async function cargarMiApodo(): Promise<string | null> {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) {
    return null;
  }
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("apodos_porra")
    .select("apodo")
    .eq("perfil_id", usuario.id)
    .maybeSingle();
  if (error) {
    throw new Error(`No se ha podido cargar tu apodo: ${error.message}`);
  }
  return data?.apodo ?? null;
}

export type EstadoApodo = {
  /** El apodo, o null si se lo quitó el administrador. */
  apodo: string | null;
  /** Desde cuándo puede volver a cambiarlo (o elegir otro), o null si ya puede. */
  proximoCambio: Date | null;
};

/**
 * El apodo de la cuenta que mira y cuándo puede cambiarlo, o null si nunca
 * ha elegido (o no ha entrado).
 */
export async function cargarEstadoApodo(): Promise<EstadoApodo | null> {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) {
    return null;
  }
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("apodos_porra")
    .select("apodo, cambiado_en")
    .eq("perfil_id", usuario.id)
    .maybeSingle();
  if (error) {
    throw new Error(`No se ha podido cargar tu apodo: ${error.message}`);
  }
  return data && { apodo: data.apodo, proximoCambio: proximoCambioApodo(data.cambiado_en, new Date()) };
}

/** Las apuestas de la cuenta que mira, por partido (la RLS solo deja ver las suyas). */
export async function cargarMisPronosticos(partidoIds: string[]): Promise<Map<string, Pronostico>> {
  if (partidoIds.length === 0) {
    return new Map();
  }
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("pronosticos")
    .select("partido_id, goles_favor, goles_contra")
    .in("partido_id", partidoIds);
  if (error) {
    throw new Error(`No se han podido cargar tus apuestas: ${error.message}`);
  }
  return new Map(
    data.map(({ partido_id, goles_favor, goles_contra }) => [
      partido_id,
      { partidoId: partido_id, favor: goles_favor, contra: goles_contra },
    ]),
  );
}

/** Cuántos apostaron en un partido y, según cómo vaya, el reparto y quién lo clavó. */
export async function cargarResumenPorra(partidoId: string): Promise<ResumenPorra | null> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("resumen_porra", { p_partido_id: partidoId });
  if (error) {
    throw new Error(`No se ha podido cargar la porra: ${error.message}`);
  }
  return data[0] ?? null;
}

/** La clasificación de la porra de una temporada. */
export async function cargarClasificacionPorra(temporada: number): Promise<FilaPorra[]> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("clasificacion_porra", { p_temporada: temporada });
  if (error) {
    throw new Error(`No se ha podido cargar la clasificación de la porra: ${error.message}`);
  }
  return data;
}
