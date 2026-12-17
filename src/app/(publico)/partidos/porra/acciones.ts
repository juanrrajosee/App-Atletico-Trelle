"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { esAdministrador, obtenerUsuarioActual } from "@/lib/auth";
import { esIdValido } from "@/lib/ids";
import { errorApodo, limpiarApodo, MAXIMO_GOLES_PORRA } from "@/lib/porra";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { cargarMiApodo } from "./datos";

export type EstadoPorra = { error: string | null; hecho?: boolean };

/** Los errores de la base de datos, con un texto para el usuario. */
function mensaje(error: { code?: string; message: string }, porDefecto: string) {
  // P0001: las reglas de la porra, ya con un texto para enseñar.
  return error.code === "P0001" ? error.message : porDefecto;
}

/** Elegir o cambiar el apodo con el que se sale en la clasificación. */
export async function guardarApodo(_anterior: EstadoPorra, datos: FormData): Promise<EstadoPorra> {
  if (!(await obtenerUsuarioActual())) {
    return { error: "Entra con tu cuenta para jugar a la porra." };
  }
  const apodo = limpiarApodo(String(datos.get("apodo") ?? ""));
  const problema = errorApodo(apodo);
  if (problema) {
    return { error: problema };
  }
  // La primera vez se pide aceptar que salga en la clasificación; al
  // cambiarlo (en Mi cuenta), ya estaba aceptado.
  if (!(await cargarMiApodo()) && datos.get("acepto") !== "on") {
    return { error: "Tienes que aceptar que tu apodo salga en la clasificación." };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("guardar_apodo_porra", { p_apodo: apodo });
  if (error) {
    return { error: mensaje(error, "No se ha podido guardar el apodo. Inténtalo de nuevo.") };
  }
  revalidatePath("/partidos/porra");
  revalidatePath("/cuenta");
  return { error: null, hecho: true };
}

const esquemaPronostico = z.object({
  partidoId: z.string().refine(esIdValido),
  favor: z.coerce.number().int().min(0).max(MAXIMO_GOLES_PORRA),
  contra: z.coerce.number().int().min(0).max(MAXIMO_GOLES_PORRA),
});

/**
 * Apostar (o cambiar la apuesta) en un partido. Las reglas (de liga, sin
 * empezar, con apodo) las impone la base de datos.
 */
export async function guardarPronostico(
  partidoId: string,
  _anterior: EstadoPorra,
  datos: FormData,
): Promise<EstadoPorra> {
  if (!(await obtenerUsuarioActual())) {
    return { error: "Entra con tu cuenta para jugar a la porra." };
  }
  const pronostico = esquemaPronostico.safeParse({
    partidoId,
    favor: datos.get("favor"),
    contra: datos.get("contra"),
  });
  if (!pronostico.success) {
    return { error: `Los goles tienen que estar entre 0 y ${MAXIMO_GOLES_PORRA}.` };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("guardar_pronostico", {
    p_partido_id: pronostico.data.partidoId,
    p_goles_favor: pronostico.data.favor,
    p_goles_contra: pronostico.data.contra,
  });
  if (error) {
    return { error: mensaje(error, "No se ha podido guardar tu apuesta. Inténtalo de nuevo.") };
  }
  revalidatePath("/partidos/porra");
  revalidatePath(`/partidos/${pronostico.data.partidoId}`);
  return { error: null, hecho: true };
}

/** Para el administrador: quitar un apodo de la clasificación. */
export async function quitarApodo(apodo: string): Promise<EstadoPorra> {
  if (!esAdministrador(await obtenerUsuarioActual())) {
    return { error: "Solo el administrador puede quitar apodos." };
  }
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("quitar_apodo_porra", { p_apodo: apodo });
  if (error) {
    return { error: mensaje(error, "No se ha podido quitar el apodo.") };
  }
  revalidatePath("/partidos/porra");
  return { error: null, hecho: true };
}
