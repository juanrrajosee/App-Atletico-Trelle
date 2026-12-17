-- Límites del apodo de la porra:
-- - No se puede usar uno que parezca del club o de quien lo gestiona: que
--   contenga «Atlético Trelle» (o «At. Trelle»), «admin», «oficial» o
--   «moderador», con o sin tildes, mayúsculas, espacios o puntos.
-- - Se puede cambiar una vez cada 7 días. Elegirlo la primera vez no cuenta.
-- - Cuando el administrador quita un apodo, la cuenta se queda sin él (deja
--   de salir) y cuenta como un cambio: hasta 7 días después no puede elegir
--   otro. Antes se borraba la fila y se podía poner otro al momento.
-- - El apodo ya solo se toca con guardar_apodo_porra(), que pasa a security
--   definer: se quitan los permisos de crearlo, cambiarlo o borrarlo
--   directamente en la tabla (así nadie se salta los límites). Al borrar la
--   cuenta se sigue borrando solo.

alter table public.apodos_porra alter column apodo drop not null;
alter table public.apodos_porra add column cambiado_en timestamptz;

comment on column public.apodos_porra.apodo is
  'El apodo público; null si lo quitó el administrador (la cuenta deja de salir).';
comment on column public.apodos_porra.cambiado_en is
  'Cuándo se cambió (o se quitó) por última vez; null si nunca se ha cambiado desde que se eligió.';

drop policy "apodos_porra_crear_propio" on public.apodos_porra;
drop policy "apodos_porra_cambiar_propio" on public.apodos_porra;
drop policy "apodos_porra_quitar" on public.apodos_porra;

-- Si un apodo parece del club: se comparan solo letras y números, sin
-- tildes ni mayúsculas.
create function public.apodo_reservado(p_apodo text)
returns boolean
language sql
immutable
set search_path = public
as $$
  select regexp_replace(
      -- Las tildes, también en mayúsculas: lower() no las baja con todas las
      -- configuraciones de idioma del servidor.
      lower(translate(
        coalesce(p_apodo, ''),
        'áàâäéèêëíìîïóòôöúùûüñçÁÀÂÄÉÈÊËÍÌÎÏÓÒÔÖÚÙÛÜÑÇ',
        'aaaaeeeeiiiioooouuuuncaaaaeeeeiiiioooouuuunc'
      )),
      '[^a-z0-9]', '', 'g'
    ) ~ '(atleticotrelle|attrelle|admin|oficial|moderador)';
$$;

comment on function public.apodo_reservado(text) is
  'Si un apodo parece del club (Atlético Trelle, admin, oficial, moderador): no se puede usar.';

-- Elegir o cambiar el apodo, con todos los límites y mensajes claros
-- (código P0001).
create or replace function public.guardar_apodo_porra(p_apodo text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_apodo text := btrim(regexp_replace(coalesce(p_apodo, ''), '\s+', ' ', 'g'));
  v_actual public.apodos_porra;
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
  if public.apodo_reservado(v_apodo) then
    raise exception 'Ese apodo no se puede usar: parece del club.';
  end if;

  select * into v_actual from public.apodos_porra where perfil_id = auth.uid();

  -- La primera vez: sin límite.
  if not found then
    insert into public.apodos_porra (perfil_id, apodo) values (auth.uid(), v_apodo);
    return v_apodo;
  end if;

  -- El mismo apodo de antes: nada que cambiar.
  if v_actual.apodo = v_apodo then
    return v_apodo;
  end if;

  if v_actual.cambiado_en is not null
     and v_actual.cambiado_en > now() - interval '7 days' then
    raise exception 'Solo se puede cambiar el apodo una vez cada 7 días. Podrás cambiarlo a partir del %.',
      to_char((v_actual.cambiado_en + interval '7 days') at time zone 'Europe/Madrid', 'DD/MM "a las" HH24:MI');
  end if;

  update public.apodos_porra
    set apodo = v_apodo, cambiado_en = now()
    where perfil_id = auth.uid();
  return v_apodo;
exception
  -- Otra cuenta ya lo tiene (el índice único no mira mayúsculas).
  when unique_violation then
    raise exception 'Ese apodo ya lo tiene otra persona.';
end;
$$;

revoke execute on function public.guardar_apodo_porra(text) from public, anon;
grant execute on function public.guardar_apodo_porra(text) to authenticated;

-- Para el administrador: quitar un apodo. La cuenta se queda sin él y no
-- puede elegir otro hasta 7 días después.
create or replace function public.quitar_apodo_porra(p_apodo text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.es_administrador() then
    raise exception 'Solo el administrador puede quitar apodos.';
  end if;
  update public.apodos_porra
    set apodo = null, cambiado_en = now()
    where lower(apodo) = lower(btrim(p_apodo));
end;
$$;

-- Apostar: hace falta tener apodo (no uno quitado).
drop policy "pronosticos_apostar" on public.pronosticos;
create policy "pronosticos_apostar"
  on public.pronosticos for insert
  to authenticated
  with check (
    perfil_id = auth.uid()
    and public.porra_abierta(partido_id)
    and exists (
      select 1 from public.apodos_porra a
      where a.perfil_id = auth.uid() and a.apodo is not null
    )
  );

create or replace function public.guardar_pronostico(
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
  if not exists (
    select 1 from public.apodos_porra where perfil_id = auth.uid() and apodo is not null
  ) then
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

-- El resumen y la clasificación, sin las cuentas a las que se les quitó el
-- apodo.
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
      and a.apodo is not null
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

create or replace function public.clasificacion_porra(p_temporada integer)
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
    and a.apodo is not null
    and p.goles_favor is not null
    and p.goles_contra is not null
    and public.es_partido_de_liga(p.competicion)
    and p.fecha_hora >= public.inicio_temporada(p_temporada)
    and p.fecha_hora < public.inicio_temporada(p_temporada + 1)
  group by a.perfil_id, a.apodo
  order by 2 desc, 3 desc, lower(a.apodo);
$$;
