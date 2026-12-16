-- Guardar la clasificación de la liga desde la aplicación.
--
-- El administrador la copia de la web de la federación en un formulario y la
-- guarda entera de una vez: esta función sustituye la de la temporada en una
-- sola transacción (si algo falla, se queda la que había). Los puntos y los
-- partidos jugados no se escriben: salen de los ganados, empatados y
-- perdidos (3 por victoria, 1 por empate, menos la sanción), así siempre
-- cuadran. La posición es el orden de la lista.
create function public.guardar_clasificacion(p_temporada integer, p_filas jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if not public.es_administrador() then
    raise exception 'Solo el administrador puede guardar la clasificación.'
      using errcode = '42501';
  end if;

  if jsonb_typeof(p_filas) <> 'array' then
    raise exception 'La clasificación no es válida.';
  end if;

  delete from public.clasificacion where temporada = p_temporada;

  insert into public.clasificacion (
    temporada, posicion, equipo, puntos, jugados, ganados, empatados,
    perdidos, sancion, ultimos, zona
  )
  select
    p_temporada,
    e.orden,
    trim(f.equipo),
    3 * f.ganados + f.empatados - coalesce(f.sancion, 0),
    f.ganados + f.empatados + f.perdidos,
    f.ganados,
    f.empatados,
    f.perdidos,
    coalesce(f.sancion, 0),
    coalesce(f.ultimos, ''),
    f.zona
  from jsonb_array_elements(p_filas) with ordinality as e(fila, orden)
  cross join lateral jsonb_to_record(e.fila) as f(
    equipo text,
    ganados smallint,
    empatados smallint,
    perdidos smallint,
    sancion smallint,
    ultimos text,
    zona text
  );
end;
$$;

comment on function public.guardar_clasificacion(integer, jsonb) is
  'Sustituye de una vez la clasificación de una temporada (solo el administrador).';

revoke execute on function public.guardar_clasificacion(integer, jsonb)
  from public, anon;
