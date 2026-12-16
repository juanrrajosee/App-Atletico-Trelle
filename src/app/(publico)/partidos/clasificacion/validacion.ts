import { z } from "zod";

/** Un equipo de la clasificación, tal como lo manda el editor. */
export type FilaEditor = {
  equipo: string;
  ganados: number | null;
  empatados: number | null;
  perdidos: number | null;
  sancion: number | null;
  /** "GPEPG": del más antiguo al más reciente. */
  ultimos: string;
  zona: "ascenso" | "promocion" | "descenso" | null;
};

export type EstadoClasificacion = {
  mensaje: string | null;
  /** El error de cada equipo, por su posición en la lista. */
  errores: Record<number, string>;
};

const partidos = (que: string) =>
  z
    .number({ error: `Pon los ${que} (0 si ninguno).` })
    .int("Sin decimales.")
    .min(0, "No puede ser negativo.")
    .max(99, "Como mucho 99.");

const esquemaFila = z
  .object({
    equipo: z
      .string()
      .trim()
      .min(1, "Pon el nombre del equipo.")
      .max(80, "El nombre llega hasta 80 letras."),
    ganados: partidos("ganados"),
    empatados: partidos("empatados"),
    perdidos: partidos("perdidos"),
    sancion: partidos("puntos de sanción"),
    ultimos: z.string().regex(/^[GEP]{0,5}$/, "Los últimos resultados no son válidos."),
    zona: z.enum(["ascenso", "promocion", "descenso"]).nullable(),
  })
  .refine(
    ({ ganados, empatados, perdidos }) => ganados + empatados + perdidos <= 99,
    "Como mucho 99 partidos jugados.",
  );

export type FilaValida = z.infer<typeof esquemaFila>;

/**
 * Comprueba lo que llega del editor (viene del navegador: se valida
 * entero). El orden de la lista es la posición.
 */
export function validarClasificacion(
  entrada: unknown,
): { ok: true; filas: FilaValida[] } | { ok: false; estado: EstadoClasificacion } {
  const resultado = z.array(esquemaFila).max(30).safeParse(entrada);

  if (!resultado.success) {
    const errores: EstadoClasificacion["errores"] = {};
    for (const problema of resultado.error.issues) {
      const [indice] = problema.path;
      if (typeof indice === "number" && !errores[indice]) {
        errores[indice] = problema.message;
      }
    }
    return {
      ok: false,
      estado: {
        mensaje:
          Object.keys(errores).length > 0
            ? "Revisa los equipos marcados."
            : "Como mucho 30 equipos.",
        errores,
      },
    };
  }

  // Un equipo no puede salir dos veces (sin mirar mayúsculas ni espacios).
  const errores: EstadoClasificacion["errores"] = {};
  const vistos = new Map<string, number>();
  resultado.data.forEach(({ equipo }, indice) => {
    const clave = equipo.toLocaleLowerCase("es").replace(/\s+/g, " ");
    if (vistos.has(clave)) {
      errores[indice] = "Este equipo ya está en la lista.";
    }
    vistos.set(clave, indice);
  });
  if (Object.keys(errores).length > 0) {
    return { ok: false, estado: { mensaje: "Revisa los equipos marcados.", errores } };
  }

  return { ok: true, filas: resultado.data };
}
