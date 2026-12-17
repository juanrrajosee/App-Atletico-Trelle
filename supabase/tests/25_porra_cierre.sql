-- Tests del cierre de la porra 5 minutos antes del partido.
begin;

truncate auth.users, public.jugadores, public.partidos cascade;

select plan(6);

insert into auth.users (id, email) values
  ('a0000000-0000-0000-0000-000000000001', 'ana@test.local');
insert into public.apodos_porra (perfil_id, apodo) values
  ('a0000000-0000-0000-0000-000000000001', 'Ana');

insert into public.partidos (id, rival, fecha_hora, condicion, estado, competicion) values
  -- Empieza en 10 minutos: aún abierta.
  ('11111111-0000-0000-0000-000000000001', 'En 10 minutos', now() + interval '10 minutes', 'local', 'programado', 'Liga'),
  -- Empieza en 3 minutos: ya cerrada.
  ('22222222-0000-0000-0000-000000000002', 'En 3 minutos', now() + interval '3 minutes', 'local', 'programado', 'Liga');

-- Una apuesta hecha antes del cierre en el que ya está cerrado.
insert into public.pronosticos (partido_id, perfil_id, goles_favor, goles_contra) values
  ('22222222-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 2, 1);

select is(
  public.cierre_porra('2026-12-20 15:30+00'),
  '2026-12-20 15:25+00'::timestamptz,
  'se cierra 5 minutos antes de la hora del partido'
);

set local role authenticated;
set local request.jwt.claim.sub = 'a0000000-0000-0000-0000-000000000001';

select lives_ok(
  $$ select public.guardar_pronostico('11111111-0000-0000-0000-000000000001', 1, 0) $$,
  'a 10 minutos del partido aún se apuesta'
);

select throws_ok(
  $$ select public.guardar_pronostico('22222222-0000-0000-0000-000000000002', 3, 0) $$,
  'P0001', 'La porra de este partido está cerrada.',
  'a 3 minutos, ya no'
);

update public.pronosticos set goles_favor = 5
  where partido_id = '22222222-0000-0000-0000-000000000002';
select results_eq(
  $$ select goles_favor::int from public.pronosticos
     where partido_id = '22222222-0000-0000-0000-000000000002' $$,
  $$ values (2) $$,
  'ni se cambia saltándose la función'
);

select results_eq(
  $$ select victoria, empate, derrota from public.resumen_porra('22222222-0000-0000-0000-000000000002') $$,
  $$ values (1, 0, 0) $$,
  'cerrada la porra, ya se ve el reparto'
);

select results_eq(
  $$ select victoria from public.resumen_porra('11111111-0000-0000-0000-000000000001') $$,
  $$ values (null::int) $$,
  'abierta, todavía no'
);

select * from finish();
rollback;
