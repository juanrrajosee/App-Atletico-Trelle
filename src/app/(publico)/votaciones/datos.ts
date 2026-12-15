import "server-only";

import type { UsuarioActual } from "@/lib/auth";
import type { Partido } from "@/lib/partidos";
import { nombreVisible } from "@/lib/plantilla";
import { ganadoresPorCategoria, podioVisible } from "@/lib/podio";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import {
  CATEGORIAS_VOTACION,
  type CategoriaVotacion,
  type EstadoVotacion,
} from "@/lib/votaciones";

export type Votacion = {
  estado: EstadoVotacion;
  /** Cuándo se cierra (null mientras no hay alineación). */
  cierre: string | null;
};

/** En qué punto está la votación de un partido y cuándo se cierra. */
export async function cargarVotacion(partidoId: string): Promise<Votacion> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .rpc("consultar_votacion", { p_partido_id: partidoId })
    .single();

  if (error) {
    throw new Error(`No se ha podido consultar la votación: ${error.message}`);
  }

  return data;
}

/**
 * A quién ha votado la cuenta actual en cada categoría de un partido. La
 * RLS solo le deja leer sus propios votos.
 */
export async function cargarMisVotos(
  usuario: UsuarioActual | null,
  partidoId: string,
): Promise<Partial<Record<CategoriaVotacion, string>>> {
  if (!usuario) {
    return {};
  }

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("votos")
    .select("categoria, jugador_id")
    .eq("partido_id", partidoId)
    .eq("perfil_id", usuario.id);

  if (error) {
    throw new Error(`No se han podido cargar tus votos: ${error.message}`);
  }

  return Object.fromEntries(
    data.map(({ categoria, jugador_id }) => [categoria, jugador_id]),
  );
}

export type ResultadoVotacion = {
  categoria: CategoriaVotacion;
  jugador_id: string;
  votos: number;
};

/**
 * Recuento de la votación de un partido, de más a menos votos en cada
 * categoría. Vacío mientras la votación no se ha cerrado.
 */
export async function cargarResultados(
  partidoId: string,
): Promise<ResultadoVotacion[]> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("resultados_votacion", {
    p_partido_id: partidoId,
  });

  if (error) {
    throw new Error(`No se han podido cargar los resultados: ${error.message}`);
  }

  return data;
}

export type PuestoRanking = {
  categoria: CategoriaVotacion;
  jugador_id: string;
  victorias: number;
  votos: number;
};

/** Ranking de una temporada, ya ordenado en cada categoría. */
export async function cargarRanking(
  temporada: number,
): Promise<PuestoRanking[]> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("ranking_votaciones", {
    p_temporada: temporada,
  });

  if (error) {
    throw new Error(`No se ha podido cargar el ranking: ${error.message}`);
  }

  return data;
}

/**
 * Los partidos con la votación abierta ahora mismo (normalmente ninguno o
 * uno), con la hora de cierre. Solo pueden ser partidos con la alineación
 * registrada en las últimas 24 horas: la votación dura eso.
 */
export async function cargarVotacionesAbiertas(): Promise<
  (Partido & { cierre: string })[]
> {
  const supabase = await crearClienteServidor();
  const ahora = new Date();
  const { data, error } = await supabase
    .from("partidos")
    .select(
      "id, rival, fecha_hora, campo, condicion, competicion, goles_favor, goles_contra, estado",
    )
    .eq("estado", "jugado")
    .gte(
      "alineacion_registrada_en",
      new Date(ahora.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    )
    .order("fecha_hora", { ascending: false });

  if (error) {
    throw new Error(`No se han podido cargar las votaciones: ${error.message}`);
  }

  const votaciones = await Promise.all(
    data.map((partido) => cargarVotacion(partido.id)),
  );

  return data.flatMap((partido, indice) => {
    const { estado, cierre } = votaciones[indice];
    return estado === "abierta" && cierre ? [{ ...partido, cierre }] : [];
  });
}

/** Un ganador de la votación, con lo que hace falta para el podio. */
export type JugadorPodio = {
  id: string;
  nombre: string;
  dorsal: number;
  foto: string | null;
};

export type PuestoPodio = {
  categoria: CategoriaVotacion;
  ganadores: JugadorPodio[];
  votosGanador: number;
  votosTotales: number;
};

export type Podio = {
  partido: Partido;
  cierre: string;
  puestos: PuestoPodio[];
};

/**
 * Los podios que se enseñan en el inicio: los de las votaciones que se han
 * cerrado hace menos de 24 horas y en las que alguien votó. Como la
 * votación dura 24 horas desde que se registra la alineación, solo pueden
 * ser partidos con la alineación registrada en las últimas 48 horas.
 */
export async function cargarPodios(): Promise<Podio[]> {
  const supabase = await crearClienteServidor();
  const ahora = new Date();
  const { data, error } = await supabase
    .from("partidos")
    .select(
      "id, rival, fecha_hora, campo, condicion, competicion, goles_favor, goles_contra, estado",
    )
    .eq("estado", "jugado")
    .gte(
      "alineacion_registrada_en",
      new Date(ahora.getTime() - 48 * 60 * 60 * 1000).toISOString(),
    )
    .order("fecha_hora", { ascending: false });

  if (error) {
    throw new Error(`No se han podido cargar las votaciones: ${error.message}`);
  }

  const podios = await Promise.all(
    data.map(async (partido): Promise<Podio | null> => {
      const { estado, cierre } = await cargarVotacion(partido.id);
      if (estado !== "cerrada" || !cierre || !podioVisible(cierre, ahora)) {
        return null;
      }

      const resultados = await cargarResultados(partido.id);
      if (resultados.length === 0) {
        return null;
      }

      const categorias = ganadoresPorCategoria(CATEGORIAS_VOTACION, resultados);
      const jugadores = await cargarJugadoresPodio(
        categorias.flatMap(({ ganadores }) => ganadores),
      );

      return {
        partido,
        cierre,
        puestos: categorias.map(({ categoria, ganadores, votosGanador, votosTotales }) => ({
          categoria,
          ganadores: ganadores.flatMap((id) => {
            const jugador = jugadores.get(id);
            return jugador ? [jugador] : [];
          }),
          votosGanador,
          votosTotales,
        })),
      };
    }),
  );

  return podios.filter((podio) => podio !== null);
}

/** Nombre, dorsal y foto de unos jugadores (también de los dados de baja). */
async function cargarJugadoresPodio(
  ids: string[],
): Promise<Map<string, JugadorPodio>> {
  if (ids.length === 0) {
    return new Map();
  }

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("jugadores_publicos")
    .select("id, nombre, apellidos, apodo, dorsal, foto")
    .in("id", [...new Set(ids)]);

  if (error) {
    throw new Error(`No se han podido cargar los jugadores: ${error.message}`);
  }

  return new Map(
    data.flatMap(({ id, nombre, apellidos, apodo, dorsal, foto }) =>
      id && nombre && apellidos && dorsal
        ? [
            [
              id,
              {
                id,
                nombre: nombreVisible({ nombre, apellidos, apodo }),
                dorsal,
                foto,
              },
            ],
          ]
        : [],
    ),
  );
}
