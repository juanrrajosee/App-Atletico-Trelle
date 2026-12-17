-- La porra: los aficionados con cuenta adivinan el resultado de los
-- partidos de liga y hay una clasificación de la temporada.
--
-- Todas las reglas las impone la base de datos, no solo la pantalla:
-- - Solo partidos de liga (los de Copa no tienen porra) y programados, y
--   solo hasta la hora de inicio. Hasta entonces se puede cambiar.
-- - Para apostar hay que tener un apodo: es lo único que se publica, en la
--   clasificación. Ni el nombre ni el email salen nunca.
-- - Cada cuenta solo ve sus propios pronósticos. De los demás, antes del
--   partido solo se sabe cuántos han apostado; desde que empieza, cómo se
--   reparten (victoria, empate o derrota) y, ya jugado, quién lo clavó.
-- - Puntos: 3 por el resultado exacto y 1 por acertar solo quién gana (o
--   el empate).
-- - El administrador puede quitar un apodo (por ejemplo, si es ofensivo):
--   esa cuenta deja de salir hasta que elija otro.
-- - Si se borra la cuenta, se borran su apodo y sus pronósticos.

-- Un partido de liga es el que no es de Copa (el nombre de la competición
-- lo escribe el administrador: "Copa Deputación de Ourense"...).
create function public.es_partido_de_liga(p_competicion text)
returns boolean
language sql
immutable
set search_path = public
as $$
  select coalesce(p_competicion, '') not ilike '%copa%';
$$;

-- Se puede apostar: partido de liga, programado y que aún no ha empezado.
create function public.porra_abierta(p_partido_id uuid)
returns boolean
language sql
stable
set search_path = public
as $$
  select coalesce(
    (select p.estado = 'programado'
        and now() < p.fecha_hora
        and public.es_partido_de_liga(p.competicion)
     from public.partidos p
     where p.id = p_partido_id),
    false
  );
$$;

comment on function public.porra_abierta(uuid) is
  'Si se puede apostar en la porra de un partido: de liga, programado y sin empezar.';

-- Los puntos de un pronóstico: 3 si es el resultado exacto, 1 si acierta
-- quién gana (o el empate), 0 si no.
create function public.puntos_pronostico(
  p_favor integer,
  p_contra integer,
  p_real_favor integer,
  p_real_contra integer
)
returns integer
language sql
immutable
set search_path = public
as $$
  select case
    when p_favor = p_real_favor and p_contra = p_real_contra then 3
    when sign(p_favor - p_contra) = sign(p_real_favor - p_real_contra) then 1
    else 0
  end;
$$;

-- El apodo con el que sale cada cuenta en la clasificación.
create table public.apodos_porra (
  perfil_id uuid primary key default auth.uid()
    references public.perfiles (id) on delete cascade,
  apodo text not null,
  creado_en timestamptz not null default now(),
  constraint apodos_porra_longitud check (char_length(apodo) between 2 and 20),
  constraint apodos_porra_sin_espacios_sobrantes check (apodo = btrim(apodo)),
  constraint apodos_porra_sin_controles check (apodo !~ '[[:cntrl:]]')
);

comment on table public.apodos_porra is
  'El apodo público de cada cuenta en la porra. Lo único que se publica de ella.';

-- Dos personas no pueden tener el mismo apodo (sin mirar mayúsculas).
create unique index apodos_porra_apodo_unico on public.apodos_porra (lower(apodo));

alter table public.apodos_porra enable row level security;

create policy "apodos_porra_leer_propio"
  on public.apodos_porra for select
  to authenticated
  using (perfil_id = auth.uid() or public.es_administrador());

create policy "apodos_porra_crear_propio"
  on public.apodos_porra for insert
  to authenticated
  with check (perfil_id = auth.uid());

create policy "apodos_porra_cambiar_propio"
  on public.apodos_porra for update
  to authenticated
  using (perfil_id = auth.uid())
  with check (perfil_id = auth.uid());

create policy "apodos_porra_quitar"
  on public.apodos_porra for delete
  to authenticated
  using (perfil_id = auth.uid() or public.es_administrador());

-- Los pronósticos: uno por cuenta y partido.
create table public.pronosticos (
  partido_id uuid not null references public.partidos (id) on delete cascade,
  perfil_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  goles_favor smallint not null check (goles_favor between 0 and 30),
  goles_contra smallint not null check (goles_contra between 0 and 30),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  primary key (partido_id, perfil_id)
);

comment on table public.pronosticos is
  'La porra: el resultado que cada cuenta cree que tendrá cada partido de liga.';

create index pronosticos_perfil_id_idx on public.pronosticos (perfil_id);

alter table public.pronosticos enable row level security;

-- Cada cuenta ve solo los suyos.
create policy "pronosticos_leer_propios"
  on public.pronosticos for select
  to authenticated
  using (perfil_id = auth.uid());

-- Apostar y cambiar la apuesta: en nombre propio, con apodo y con la porra
-- del partido abierta. Una vez empieza el partido, ya no se toca.
create policy "pronosticos_apostar"
  on public.pronosticos for insert
  to authenticated
  with check (
    perfil_id = auth.uid()
    and public.porra_abierta(partido_id)
    and exists (select 1 from public.apodos_porra a where a.perfil_id = auth.uid())
  );

create policy "pronosticos_cambiar"
  on public.pronosticos for update
  to authenticated
  using (perfil_id = auth.uid() and public.porra_abierta(partido_id))
  with check (perfil_id = auth.uid() and public.porra_abierta(partido_id));

-- Elegir o cambiar el apodo, con mensajes claros (código P0001). Las reglas
-- de la tabla se aplican igualmente.
create function public.guardar_apodo_porra(p_apodo text)
returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_apodo text := btrim(regexp_replace(coalesce(p_apodo, ''), '\s+', ' ', 'g'));
begin
  if auth.uid() is null then
    raise exception 'Tienes que entrar con tu cuenta.';
  end if;
  if char_length(v_apodo) < 2 or char_length(v_apodo) > 20 then
    raise exception 'El apodo tiene que tener entre 2 y 20 letras.';
  end if;
  if v_apodo ~ '[[:cntrl:]]' then
    raise exception 'El apodo tiene caracteres que no valen.';
  end if;
  insert into public.apodos_porra (perfil_id, apodo)
  values (auth.uid(), v_apodo)
  on conflict (perfil_id) do update set apodo = excluded.apodo;

  return v_apodo;
exception
  -- Los apodos de los demás no se ven (RLS): el índice único es quien avisa.
  when unique_violation then
    raise exception 'Ese apodo ya lo tiene otra persona.';
end;
$$;

-- Apostar (o cambiar la apuesta), con mensajes claros.
create function public.guardar_pronostico(
  p_partido_id uuid,
  p_goles_favor integer,
  p_goles_contra integer
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Tienes que entrar con tu cuenta.';
  end if;
  if not exists (select 1 from public.apodos_porra where perfil_id = auth.uid()) then
    raise exception 'Antes de apostar, elige tu apodo.';
  end if;
  if not public.porra_abierta(p_partido_id) then
    raise exception 'La porra de este partido está cerrada.';
  end if;
  if p_goles_favor is null or p_goles_contra is null
     or p_goles_favor not between 0 and 30 or p_goles_contra not between 0 and 30 then
    raise exception 'Los goles tienen que estar entre 0 y 30.';
  end if;

  insert into public.pronosticos (partido_id, perfil_id, goles_favor, goles_contra)
  values (p_partido_id, auth.uid(), p_goles_favor, p_goles_contra)
  on conflict (partido_id, perfil_id) do update
    set goles_favor = excluded.goles_favor,
        goles_contra = excluded.goles_contra,
        actualizado_en = now();
end;
$$;

-- Cómo va la porra de un partido, sin decir quién apostó qué:
-- - siempre: cuántas apuestas hay;
-- - desde que empieza: cuántas dicen victoria, empate y derrota;
-- - ya jugado: los apodos de quienes clavaron el resultado.
create function public.resumen_porra(p_partido_id uuid)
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
    case when now() >= p.fecha_hora
      then (select count(*)::int from visibles where goles_favor > goles_contra) end,
    case when now() >= p.fecha_hora
      then (select count(*)::int from visibles where goles_favor = goles_contra) end,
    case when now() >= p.fecha_hora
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
  'Cuántos apostaron en un partido; el reparto desde que empieza y quién lo clavó cuando se ha jugado.';

-- La clasificación de la porra de una temporada: solo los partidos de liga
-- jugados y solo quien tiene apodo. Lo único que sale de cada uno es el apodo.
create function public.clasificacion_porra(p_temporada integer)
returns table (
  apodo text,
  puntos integer,
  exactos integer,
  aciertos integer,
  pronosticos integer
)
language sql
stable
security definer
set search_path = public
as $$
  select
    a.apodo,
    sum(public.puntos_pronostico(x.goles_favor, x.goles_contra, p.goles_favor, p.goles_contra))::int,
    count(*) filter (
      where x.goles_favor = p.goles_favor and x.goles_contra = p.goles_contra
    )::int,
    count(*) filter (
      where public.puntos_pronostico(x.goles_favor, x.goles_contra, p.goles_favor, p.goles_contra) > 0
    )::int,
    count(*)::int
  from public.pronosticos x
  join public.apodos_porra a on a.perfil_id = x.perfil_id
  join public.partidos p on p.id = x.partido_id
  where p.estado = 'jugado'
    and p.goles_favor is not null
    and p.goles_contra is not null
    and public.es_partido_de_liga(p.competicion)
    and p.fecha_hora >= public.inicio_temporada(p_temporada)
    and p.fecha_hora < public.inicio_temporada(p_temporada + 1)
  group by a.perfil_id, a.apodo
  order by 2 desc, 3 desc, lower(a.apodo);
$$;

comment on function public.clasificacion_porra(integer) is
  'Clasificación de la porra de una temporada: apodo, puntos, resultados exactos, aciertos y apuestas.';

-- Para el administrador: quitar el apodo de alguien por su nombre (la tabla
-- no enseña de quién es cada apodo).
create function public.quitar_apodo_porra(p_apodo text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.es_administrador() then
    raise exception 'Solo el administrador puede quitar apodos.';
  end if;
  delete from public.apodos_porra where lower(apodo) = lower(btrim(p_apodo));
end;
$$;

-- Las funciones de la API, solo para quien tiene cuenta (y la clasificación
-- y el resumen, para todos). Las de dentro, para nadie de fuera.
revoke execute on function public.guardar_apodo_porra(text) from public, anon;
revoke execute on function public.guardar_pronostico(uuid, integer, integer) from public, anon;
revoke execute on function public.quitar_apodo_porra(text) from public, anon;
grant execute on function public.guardar_apodo_porra(text) to authenticated;
grant execute on function public.guardar_pronostico(uuid, integer, integer) to authenticated;
grant execute on function public.quitar_apodo_porra(text) to authenticated;
grant execute on function public.resumen_porra(uuid) to anon, authenticated;
grant execute on function public.clasificacion_porra(integer) to anon, authenticated;
