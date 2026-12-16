-- Avisos en el móvil (notificaciones push).
--
-- Quien quiera, con cuenta o sin ella, activa los avisos en su navegador:
-- se guarda su suscripción (la dirección del servicio de avisos de su
-- navegador y dos claves para cifrar el mensaje), sin nombre ni email. La
-- aplicación manda los avisos sola: una tarea programada de Supabase llama
-- cada pocos minutos a /api/avisos, que mira si hay algo que avisar
-- (votación abierta, ganadores, noticia nueva, partido de hoy) y lo manda una
-- sola vez.
--
-- Todo va en el esquema "privado", que la API de Supabase no enseña: no hay
-- forma de leer las suscripciones sin el secreto de los avisos, que solo
-- conocen la base de datos y el servidor de la aplicación (en Vercel). Cada
-- navegador solo puede tocar su propia suscripción, porque para hacerlo hay
-- que saber su dirección, que es larga y secreta.

create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

-- El secreto de los avisos (uno por proyecto, aleatorio). Lo usan la tarea
-- programada para llamar a la aplicación y la aplicación para leer las
-- suscripciones. Se copia a Vercel como AVISOS_SECRETO.
create table privado.secretos (
  nombre text primary key,
  valor text not null check (char_length(valor) >= 32)
);
alter table privado.secretos enable row level security;

insert into privado.secretos (nombre, valor)
values (
  'avisos',
  replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')
);

-- Los tipos de aviso.
create function privado.tipos_avisos()
returns text[]
language sql
immutable
as $$ select array['votacion', 'ganadores', 'noticia', 'recordatorio'] $$;

-- Una suscripción por navegador. Solo de los servicios de avisos de los
-- navegadores: así nadie puede hacer que la aplicación mande peticiones a
-- otras direcciones.
create table privado.suscripciones (
  endpoint text primary key
    check (
      char_length(endpoint) <= 1000
      and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/'
    ),
  p256dh text not null check (char_length(p256dh) between 10 and 200),
  auth text not null check (char_length(auth) between 10 and 100),
  -- De qué quiere que le avisen.
  tipos text[] not null default privado.tipos_avisos()
    check (tipos <@ privado.tipos_avisos()),
  creada_en timestamptz not null default now(),
  actualizada_en timestamptz not null default now()
);
alter table privado.suscripciones enable row level security;

-- Lo que ya se ha avisado ("votacion:<partido>", "noticia:<noticia>"...),
-- para no avisar dos veces de lo mismo.
create table privado.avisos_enviados (
  clave text primary key check (char_length(clave) <= 200),
  enviado_en timestamptz not null default now()
);
alter table privado.avisos_enviados enable row level security;

-- Si el secreto que llega es el de los avisos. Sin él, error.
create function privado.exigir_secreto(p_secreto text)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_secreto is null or not exists (
    select 1 from privado.secretos
    where nombre = 'avisos' and valor = p_secreto
  ) then
    raise exception 'Secreto de los avisos no válido.' using errcode = '42501';
  end if;
end;
$$;

-- ==== Lo que llama cada navegador ====

-- Guardar (o actualizar) la suscripción de este navegador.
create function public.guardar_suscripcion_avisos(
  p_endpoint text,
  p_p256dh text,
  p_auth text,
  p_tipos text[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from privado.suscripciones where endpoint = p_endpoint)
     and (select count(*) from privado.suscripciones) >= 5000 then
    raise exception 'No se admiten más suscripciones.';
  end if;

  insert into privado.suscripciones (endpoint, p256dh, auth, tipos)
  values (p_endpoint, p_p256dh, p_auth, coalesce(p_tipos, privado.tipos_avisos()))
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh,
        auth = excluded.auth,
        tipos = excluded.tipos,
        actualizada_en = now();
end;
$$;

-- De qué quiere que le avisen a este navegador (null si no tiene avisos).
create function public.tipos_suscripcion_avisos(p_endpoint text)
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select tipos from privado.suscripciones where endpoint = p_endpoint
$$;

-- Quitar los avisos de este navegador.
create function public.quitar_suscripcion_avisos(p_endpoint text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from privado.suscripciones where endpoint = p_endpoint
$$;

-- ==== Lo que llama el servidor de la aplicación (con el secreto) ====

-- Las suscripciones que quieren un tipo de aviso.
create function public.avisos_suscripciones(p_secreto text, p_tipo text)
returns table (endpoint text, p256dh text, auth text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform privado.exigir_secreto(p_secreto);
  return query
  select s.endpoint, s.p256dh, s.auth
  from privado.suscripciones s
  where p_tipo = any (s.tipos);
end;
$$;

-- Apunta un aviso como enviado. Devuelve false si ya lo estaba (otra
-- llamada se ha adelantado): así no se manda dos veces.
create function public.avisos_marcar_enviado(p_secreto text, p_clave text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform privado.exigir_secreto(p_secreto);
  insert into privado.avisos_enviados (clave) values (p_clave)
  on conflict (clave) do nothing;
  return found;
end;
$$;

-- Quita las suscripciones que el navegador ya no acepta (caducadas o
-- desactivadas desde el propio navegador).
create function public.avisos_quitar_caducadas(p_secreto text, p_endpoints text[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quitadas integer;
begin
  perform privado.exigir_secreto(p_secreto);
  delete from privado.suscripciones where endpoint = any (p_endpoints);
  get diagnostics v_quitadas = row_count;
  return v_quitadas;
end;
$$;

-- Cuántas suscripciones hay de cada tipo (para el panel de Gestión).
create function public.avisos_resumen(p_secreto text)
returns table (tipo text, suscripciones integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform privado.exigir_secreto(p_secreto);
  return query
  select t.tipo, (
    select count(*)::integer from privado.suscripciones s where t.tipo = any (s.tipos)
  )
  from unnest(privado.tipos_avisos()) as t(tipo);
end;
$$;

revoke execute on function privado.exigir_secreto(text) from public, anon, authenticated;
revoke execute on function privado.tipos_avisos() from public, anon, authenticated;
