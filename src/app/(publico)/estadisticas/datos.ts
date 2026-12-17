import "server-only";

import { desenlace, type Partido } from "@/lib/partidos";
import type { GolesEnPartido, PartidoRecord } from "@/lib/records";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { temporadaDe } from "@/lib/temporadas";
import type { Database } from "@/types/database";

export type EstadisticasJugador =
  Database["public"]["Functions"]["estadisticas_jugadores"]["Returns"][number];

/** Lo que ha hecho cada jugador en una temporada (solo partidos jugados). */
export async function cargarEstadisticas(
  temporada: number,
): Promise<EstadisticasJugador[]> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("estadisticas_jugadores", {
    p_temporada: temporada,
  });

  if (error) {
    throw new Error(`No se han podido cargar las estadísticas: ${error.message}`);
  }

  return data;
}

export type Balance = {
  jugados: number;
  victorias: number;
  empates: number;
  derrotas: number;
  golesFavor: number;
  golesContra: number;
};

/** Los partidos jugados (con resultado) de una temporada. */
function jugadosEn(partidos: Partido[], temporada: number) {
  return partidos.filter(
    (partido) =>
      partido.estado === "jugado" &&
      desenlace(partido) !== null &&
      temporadaDe(partido.fecha_hora) === temporada,
  );
}

/**
 * Los últimos partidos jugados de una temporada, del más antiguo al más
 * reciente.
 */
export function ultimosResultados(
  partidos: Partido[],
  temporada: number,
  cuantos = 5,
): Partido[] {
  return jugadosEn(partidos, temporada)
    .sort((a, b) => Date.parse(a.fecha_hora) - Date.parse(b.fecha_hora))
    .slice(-cuantos);
}

/** Balance del equipo con los partidos jugados de una temporada. */
export function calcularBalance(partidos: Partido[], temporada: number): Balance {
  const balance: Balance = {
    jugados: 0,
    victorias: 0,
    empates: 0,
    derrotas: 0,
    golesFavor: 0,
    golesContra: 0,
  };

  for (const partido of jugadosEn(partidos, temporada)) {
    const resultado = desenlace(partido);
    balance.jugados += 1;
    balance.golesFavor += partido.goles_favor ?? 0;
    balance.golesContra += partido.goles_contra ?? 0;
    if (resultado === "victoria") balance.victorias += 1;
    if (resultado === "empate") balance.empates += 1;
    if (resultado === "derrota") balance.derrotas += 1;
  }

  return balance;
}

/**
 * Los goles de cada jugador en cada partido jugado de una temporada (solo
 * las filas con algún gol), para los récords.
 */
export async function cargarGolesPorPartido(temporada: number): Promise<GolesEnPartido[]> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("estadisticas_partido")
    .select("jugador_id, goles, partido:partidos!inner(id, fecha_hora, estado)")
    .gt("goles", 0)
    .eq("partido.estado", "jugado");

  if (error) {
    throw new Error(`No se han podido cargar los goles: ${error.message}`);
  }

  return data
    .filter(({ partido }) => temporadaDe(partido.fecha_hora) === temporada)
    .map(({ jugador_id, goles, partido }) => ({
      jugadorId: jugador_id,
      partidoId: partido.id,
      goles,
    }));
}

/** Los partidos jugados de una temporada, como los necesitan los récords. */
export function partidosParaRecords(partidos: Partido[], temporada: number): PartidoRecord[] {
  return jugadosEn(partidos, temporada).map((partido) => ({
    id: partido.id,
    rival: partido.rival,
    fecha_hora: partido.fecha_hora,
    goles_favor: partido.goles_favor ?? 0,
    goles_contra: partido.goles_contra ?? 0,
  }));
}
