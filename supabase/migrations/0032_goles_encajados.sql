-- Goles encajados de los porteros.
--
-- De un portero interesa más cuántos goles le marcan que los que marca. Se
-- apunta en la alineación, por jugador y partido, como los goles: así es
-- exacto también cuando un portero se cambia a mitad de partido (cada uno
-- lleva los goles que le marcaron mientras estaba en el campo).
--
-- Los goles encajados de un partido, entre todos, no pueden pasar de los que
-- marcó el rival (pueden quedarse por debajo, por ejemplo si un jugador de
-- campo acaba en la portería).

alter table public.estadisticas_partido
  add column goles_encajados smallint not null default 0
    constraint estadisticas_partido_goles_encajados_rango
      check (goles_encajados between 0 and 30);

comment on column public.estadisticas_partido.goles_encajados is
  'Goles que le marcaron mientras estaba en la portería (solo porteros).';

-- Los partidos ya registrados: si en un partido jugó un solo portero, los
-- goles que marcó el rival son suyos. Si jugaron dos, no se sabe cuántos
-- encajó cada uno: se quedan en 0 y hay que ponerlos a mano.
update public.estadisticas_partido e
set goles_encajados = p.goles_contra
from public.partidos p, public.jugadores j
where p.id = e.partido_id
  and j.id = e.jugador_id
  and p.estado = 'jugado'
  and j.posicion = 'portero'
  and e.minutos > 0
  and (
    select count(*)
    from public.estadisticas_partido otra
    join public.jugadores jo on jo.id = otra.jugador_id
    where otra.partido_id = e.partido_id
      and jo.posicion = 'portero'
      and otra.minutos > 0
  ) = 1;

-- guardar_alineacion(): igual que antes, y además guarda los goles encajados
-- (si no llegan, 0) y comprueba que no pasen de los del rival.
create or replace function public.guardar_alineacion(p_partido_id uuid, p_filas jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_partido public.partidos;
  v_goles_jugadores integer;
  v_goles_encajados integer;
begin
  if not public.es_administrador() then
    raise exception 'Solo el administrador puede guardar alineaciones.'
      using errcode = '42501';
  end if;

  select * into v_partido from public.partidos where id = p_partido_id;

  if not found then
    raise exception 'El partido no existe.' using errcode = 'P0002';
  end if;

  if v_partido.estado <> 'jugado' then
    raise exception 'Solo se puede guardar la alineación de un partido jugado.';
  end if;

  -- Los goles de los jugadores no pueden pasar de los del equipo (pueden
  -- quedarse por debajo: un gol en propia puerta del rival no es de nadie).
  -- Ni los encajados de los porteros, de los del rival.
  select coalesce(sum(f.goles), 0), coalesce(sum(f.goles_encajados), 0)
    into v_goles_jugadores, v_goles_encajados
  from jsonb_to_recordset(p_filas) as f(goles smallint, goles_encajados smallint);

  if v_goles_jugadores > v_partido.goles_favor then
    raise exception 'Los goles de los jugadores (%) pasan de los que marcó el Atlético Trelle (%).',
      v_goles_jugadores, v_partido.goles_favor;
  end if;

  if v_goles_encajados > v_partido.goles_contra then
    raise exception 'Los goles encajados por los porteros (%) pasan de los que marcó el rival (%).',
      v_goles_encajados, v_partido.goles_contra;
  end if;

  delete from public.estadisticas_partido where partido_id = p_partido_id;

  insert into public.estadisticas_partido (
    partido_id, jugador_id, titular, minutos, goles, asistencias,
    tarjetas_amarillas, tarjeta_roja, goles_encajados
  )
  select
    p_partido_id, f.jugador_id, f.titular, f.minutos, f.goles,
    f.asistencias, f.tarjetas_amarillas, f.tarjeta_roja,
    coalesce(f.goles_encajados, 0)
  from jsonb_to_recordset(p_filas) as f(
    jugador_id uuid,
    titular boolean,
    minutos smallint,
    goles smallint,
    asistencias smallint,
    tarjetas_amarillas smallint,
    tarjeta_roja boolean,
    goles_encajados smallint
  );

  if jsonb_array_length(p_filas) > 0 and v_partido.alineacion_registrada_en is null then
    update public.partidos
    set alineacion_registrada_en = now()
    where id = p_partido_id;
  end if;
end;
$$;

-- Al cambiar el resultado de un partido con alineación: además de lo de
-- antes, los goles del rival no pueden quedar por debajo de los encajados.
create or replace function public.comprobar_resultado_con_alineacion()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_filas integer;
  v_goles_jugadores integer;
  v_goles_encajados integer;
begin
  select count(*), coalesce(sum(goles), 0), coalesce(sum(goles_encajados), 0)
    into v_filas, v_goles_jugadores, v_goles_encajados
  from public.estadisticas_partido
  where partido_id = new.id;

  if v_filas = 0 then
    return new;
  end if;

  if new.estado <> 'jugado' then
    raise exception 'Este partido tiene la alineación registrada. Bórrala antes de quitarle el resultado.';
  end if;

  if new.goles_favor < v_goles_jugadores then
    raise exception 'Los goles de los jugadores de este partido suman %: el Atlético Trelle no puede tener menos.',
      v_goles_jugadores;
  end if;

  if new.goles_contra < v_goles_encajados then
    raise exception 'Los porteros de este partido encajaron %: el rival no puede tener menos.',
      v_goles_encajados;
  end if;

  return new;
end;
$$;

drop trigger partidos_comprobar_resultado_con_alineacion on public.partidos;

create trigger partidos_comprobar_resultado_con_alineacion
  before update of estado, goles_favor, goles_contra on public.partidos
  for each row
  execute function public.comprobar_resultado_con_alineacion();

-- estadisticas_jugadores(): lo de antes y, además, los goles encajados. Cambia
-- lo que devuelve, así que hay que borrarla y volver a crearla.
drop function public.estadisticas_jugadores(integer);

create function public.estadisticas_jugadores(p_temporada integer)
returns table (
  jugador_id uuid,
  convocatorias integer,
  partidos_jugados integer,
  titularidades integer,
  minutos integer,
  goles integer,
  asistencias integer,
  tarjetas_amarillas integer,
  tarjetas_rojas integer,
  goles_encajados integer
)
language sql
stable
set search_path = public
as $$
  select
    e.jugador_id,
    count(*)::integer,
    (count(*) filter (where e.titular or e.minutos > 0))::integer,
    (count(*) filter (where e.titular))::integer,
    sum(e.minutos)::integer,
    sum(e.goles)::integer,
    sum(e.asistencias)::integer,
    sum(e.tarjetas_amarillas)::integer,
    (count(*) filter (where e.tarjeta_roja))::integer,
    sum(e.goles_encajados)::integer
  from public.estadisticas_partido e
  join public.partidos p on p.id = e.partido_id
  where p.estado = 'jugado'
    and p.fecha_hora >= public.inicio_temporada(p_temporada)
    and p.fecha_hora < public.inicio_temporada(p_temporada + 1)
  group by e.jugador_id;
$$;

comment on function public.estadisticas_jugadores(integer) is
  'Totales de cada jugador en una temporada (solo partidos jugados).';
