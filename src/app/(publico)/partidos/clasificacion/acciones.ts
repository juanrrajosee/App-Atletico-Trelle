"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdministrador } from "@/lib/auth";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { PRIMERA_TEMPORADA, temporadaActual } from "@/lib/temporadas";
import { validarClasificacion, type EstadoClasificacion } from "./validacion";

/**
 * Guarda la clasificación entera de una temporada con
 * guardar_clasificacion(), que la sustituye en una sola transacción.
 */
export async function guardarClasificacion(
  temporada: number,
  _anterior: EstadoClasificacion,
  filas: unknown,
): Promise<EstadoClasificacion> {
  await exigirAdministrador();

  if (
    !Number.isInteger(temporada) ||
    temporada < PRIMERA_TEMPORADA ||
    temporada > temporadaActual()
  ) {
    return { mensaje: "La temporada no es válida.", errores: {} };
  }

  const validacion = validarClasificacion(filas);
  if (!validacion.ok) {
    return validacion.estado;
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("guardar_clasificacion", {
    p_temporada: temporada,
    p_filas: validacion.filas,
  });

  if (error) {
    // 23505: dos equipos iguales (con otra forma de escribirlos).
    if (error.code === "23505") {
      return { mensaje: "Hay un equipo repetido en la lista.", errores: {} };
    }
    return {
      mensaje: "No se ha podido guardar la clasificación. Inténtalo de nuevo.",
      errores: {},
    };
  }

  revalidatePath("/partidos/clasificacion");
  redirect(
    temporada === temporadaActual()
      ? "/partidos/clasificacion"
      : `/partidos/clasificacion?temporada=${temporada}`,
  );
}
