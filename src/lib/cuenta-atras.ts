/**
 * Lo que falta para un partido, en días, horas y minutos. Sin dependencias,
 * para poder probarlo con node --test.
 */

import { DURACION_PARTIDO_MS } from "./calendario.ts";

export type CuentaAtras =
  | { estado: "falta"; dias: number; horas: number; minutos: number }
  | { estado: "jugando" }
  | { estado: "terminado" };

export function calcularCuentaAtras(inicioIso: string, ahora: Date): CuentaAtras {
  const falta = new Date(inicioIso).getTime() - ahora.getTime();
  if (falta <= -DURACION_PARTIDO_MS) return { estado: "terminado" };
  if (falta <= 0) return { estado: "jugando" };
  // Se redondea hacia arriba: con 30 segundos, falta 1 minuto (no 0).
  const minutosTotales = Math.ceil(falta / 60_000);
  return {
    estado: "falta",
    dias: Math.floor(minutosTotales / (24 * 60)),
    horas: Math.floor((minutosTotales % (24 * 60)) / 60),
    minutos: minutosTotales % 60,
  };
}
