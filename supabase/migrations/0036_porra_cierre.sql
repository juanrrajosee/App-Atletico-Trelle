-- La porra se cierra 5 minutos antes de la hora del partido (antes, a la
-- hora justa): da margen a quien la mira con el partido a punto de empezar
-- y evita apuestas con el once ya en el campo.
--
-- Cambian porra_abierta(), que usan las reglas de la tabla y
-- guardar_pronostico(), y resumen_porra(), que enseña el reparto de las
-- apuestas desde el cierre. Nada más.

-- Cuándo se cierra la porra de un partido que empieza a esa hora.
create function public.cierre_porra(p_fecha_hora timestamptz)
returns timestamptz
language sql
immutable
set search_path = public
as $$
  select p_fecha_hora - interval '5 minutes';
$$;

comment on function public.cierre_porra(timestamptz) is
  'La porra se cierra 5 minutos antes de la hora del partido.';

-- Se puede apostar: partido de liga, programado y a más de 5 minutos de
-- empezar.
create or replace function public.porra_abierta(p_partido_id uuid)
returns boolean
language sql
stable
set search_path = public
as $$
  select coalesce(
    (select p.estado = 'programado'
        and now() < public.cierre_porra(p.fecha_hora)
        and public.es_partido_de_liga(p.competicion)
     from public.partidos p
     where p.id = p_partido_id),
    false
  );
$$;

comment on function public.porra_abierta(uuid) is
  'Si se puede apostar en la porra de un partido: de liga, programado y a más de 5 minutos de empezar.';

-- Cómo va la porra de un partido, sin decir quién apostó qué:
-- - siempre: cuántas apuestas hay;
-- - desde que se cierra (5 minutos antes de empezar): cuántas dicen
--   victoria, empate y derrota;
-- - ya jugado: los apodos de quienes clavaron el resultado.
create or replace function public.resumen_porra(p_partido_id uuid)
returns table (
  apuestas integer,
  victoria integer,
  empate integer,
  derrota integer,
  exactos text[]
)
language sql
stable
security definer
set search_path = public
as $$
  with partido as (
    select * from public.partidos where id = p_partido_id
  ),
  visibles as (
    select x.*, a.apodo
    from public.pronosticos x
    join public.apodos_porra a on a.perfil_id = x.perfil_id
    where x.partido_id = p_partido_id
  )
  select
    (select count(*)::int from visibles),
    case when now() >= public.cierre_porra(p.fecha_hora)
      then (select count(*)::int from visibles where goles_favor > goles_contra) end,
    case when now() >= public.cierre_porra(p.fecha_hora)
      then (select count(*)::int from visibles where goles_favor = goles_contra) end,
    case when now() >= public.cierre_porra(p.fecha_hora)
      then (select count(*)::int from visibles where goles_favor < goles_contra) end,
    case when p.estado = 'jugado' then
      coalesce(
        (select array_agg(apodo order by lower(apodo)) from visibles
         where goles_favor = p.goles_favor and goles_contra = p.goles_contra),
        '{}'
      )
    end
  from partido p;
$$;

comment on function public.resumen_porra(uuid) is
  'Cuántos apostaron en un partido; el reparto desde que se cierra y quién lo clavó cuando se ha jugado.';
