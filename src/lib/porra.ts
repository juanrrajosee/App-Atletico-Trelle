/**
 * La porra, del lado de la aplicación: las mismas reglas que impone la base
 * de datos (migraciones 0035_porra.sql y 0036_porra_cierre.sql), para
 * enseñar y avisar antes de mandar nada.
 */

/** Los de Copa no tienen porra; sin competición escrita, es de liga. */
export function esPartidoDeLiga(competicion: string | null) {
  return !(competicion ?? "").toLowerCase().includes("copa");
}

/** Cuántos minutos antes de la hora del partido se cierra la porra. */
export const MINUTOS_CIERRE_PORRA = 5;

/** Cuándo se cierra la porra de un partido: 5 minutos antes de la hora. */
export function cierrePorra(fechaHora: string) {
  return new Date(Date.parse(fechaHora) - MINUTOS_CIERRE_PORRA * 60_000);
}

/** Se puede apostar: de liga, programado y a más de 5 minutos de empezar. */
export function porraAbierta(
  partido: { estado: string; fecha_hora: string; competicion: string | null },
  ahora: Date,
) {
  return (
    partido.estado === "programado" &&
    ahora.getTime() < cierrePorra(partido.fecha_hora).getTime() &&
    esPartidoDeLiga(partido.competicion)
  );
}

/** 3 por el resultado exacto, 1 por acertar quién gana (o el empate). */
export function puntosPronostico(
  pronostico: { favor: number; contra: number },
  real: { favor: number; contra: number },
) {
  if (pronostico.favor === real.favor && pronostico.contra === real.contra) {
    return 3;
  }
  return Math.sign(pronostico.favor - pronostico.contra) === Math.sign(real.favor - real.contra)
    ? 1
    : 0;
}

export const LONGITUD_APODO = { minimo: 2, maximo: 20 };
export const MAXIMO_GOLES_PORRA = 30;

/** El apodo como se guarda: sin espacios de sobra. */
export function limpiarApodo(apodo: string) {
  return apodo.replace(/\s+/g, " ").trim();
}

/** Por qué no vale un apodo, o null si vale. */
export function errorApodo(apodo: string) {
  const limpio = limpiarApodo(apodo);
  if (limpio.length < LONGITUD_APODO.minimo || limpio.length > LONGITUD_APODO.maximo) {
    return `El apodo tiene que tener entre ${LONGITUD_APODO.minimo} y ${LONGITUD_APODO.maximo} letras.`;
  }
  if (/[\u0000-\u001f\u007f]/.test(limpio)) {
    return "El apodo tiene caracteres que no valen.";
  }
  return null;
}
