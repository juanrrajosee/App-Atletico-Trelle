-- Tests de la porra: apodos, quién apuesta, cuándo, qué se ve y la
-- clasificación.
begin;

truncate auth.users, public.jugadores, public.partidos cascade;

select plan(29);

insert into auth.users (id, email) values
  ('a0000000-0000-0000-0000-000000000001', 'ana@test.local'),
  ('b0000000-0000-0000-0000-000000000001', 'bea@test.local'),
  ('c0000000-0000-0000-0000-000000000001', 'cris@test.local'),
  ('e0000000-0000-0000-0000-000000000001', 'admin@test.local');

update public.perfiles set rol = 'administrador'
  where id = 'e0000000-0000-0000-0000-000000000001';

insert into public.partidos
  (id, rival, fecha_hora, condicion, estado, goles_favor, goles_contra, competicion)
values
  -- Abierto: de liga, programado y sin empezar.
  ('11111111-0000-0000-0000-000000000001', 'Liga', now() + interval '2 days', 'local', 'programado', null, null, 'Liga'),
  -- De Copa: sin porra.
  ('22222222-0000-0000-0000-000000000002', 'Copa', now() + interval '2 days', 'local', 'programado', null, null, 'Copa Deputación de Ourense'),
  -- Ya empezado (aún sin resultado).
  ('33333333-0000-0000-0000-000000000003', 'Empezado', now() - interval '1 hour', 'local', 'programado', null, null, 'Liga'),
  -- Jugados de esta temporada (2026/27): dos de liga y uno de Copa.
  ('44444444-0000-0000-0000-000000000004', 'Jugado 1', '2026-10-04 15:00+00', 'local', 'jugado', 3, 1, 'Liga'),
  ('55555555-0000-0000-0000-000000000005', 'Jugado 2', '2026-10-11 15:00+00', 'visitante', 'jugado', 0, 0, null),
  ('66666666-0000-0000-0000-000000000006', 'Jugado Copa', '2026-10-18 15:00+00', 'local', 'jugado', 2, 0, 'Copa'),
  -- Jugado de la temporada anterior.
  ('77777777-0000-0000-0000-000000000007', 'Otra temporada', '2025-10-05 15:00+00', 'local', 'jugado', 1, 0, 'Liga');

-- Los puntos.
select is(public.puntos_pronostico(3, 1, 3, 1), 3, 'resultado exacto: 3 puntos');
select is(public.puntos_pronostico(2, 0, 3, 1), 1, 'acierta que ganamos: 1 punto');
select is(public.puntos_pronostico(1, 1, 2, 2), 1, 'acierta el empate: 1 punto');
select is(public.puntos_pronostico(0, 1, 3, 1), 0, 'falla: 0 puntos');

select ok(public.es_partido_de_liga('Liga Segunda Galicia') and public.es_partido_de_liga(null)
          and not public.es_partido_de_liga('COPA Deputación'), 'la Copa no es liga; sin competición, sí');

-- Las apuestas de partidos ya jugados se meten aquí directamente (sin las
-- reglas): son las que cuentan para la clasificación.
insert into public.apodos_porra (perfil_id, apodo) values
  ('b0000000-0000-0000-0000-000000000001', 'bea'),
  ('c0000000-0000-0000-0000-000000000001', 'Cris');

insert into public.pronosticos (partido_id, perfil_id, goles_favor, goles_contra) values
  -- Ana: 3 (exacto) + 1 (empate) = 4; la de Copa y la de la otra temporada no cuentan.
  ('44444444-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 3, 1),
  ('55555555-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 1, 1),
  ('66666666-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 2, 0),
  ('77777777-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 1, 0),
  -- Bea: 1 + 3 = 4.
  ('44444444-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 2, 0),
  ('55555555-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 0, 0),
  -- Cris: 0.
  ('44444444-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000001', 0, 2);

-- Ana, aficionada.
set local role authenticated;
set local request.jwt.claim.sub = 'a0000000-0000-0000-0000-000000000001';

select throws_ok(
  $$ select public.guardar_pronostico('11111111-0000-0000-0000-000000000001', 2, 1) $$,
  'P0001', 'Antes de apostar, elige tu apodo.',
  'sin apodo no se apuesta'
);

select throws_ok(
  $$ select public.guardar_apodo_porra(' A ') $$,
  'P0001', 'El apodo tiene que tener entre 2 y 20 letras.',
  'un apodo de una letra no vale'
);

select throws_ok(
  $$ select public.guardar_apodo_porra('BEA') $$,
  'P0001', 'Ese apodo ya lo tiene otra persona.',
  'no se puede repetir el apodo de otra persona, aunque cambien las mayúsculas'
);

select is(
  public.guardar_apodo_porra('  La   del 9  '),
  'La del 9',
  'el apodo se guarda sin espacios de sobra'
);

select lives_ok(
  $$ select public.guardar_pronostico('11111111-0000-0000-0000-000000000001', 2, 1) $$,
  'con apodo, apuesta en un partido de liga sin empezar'
);

select lives_ok(
  $$ select public.guardar_pronostico('11111111-0000-0000-0000-000000000001', 4, 0) $$,
  'y puede cambiar la apuesta'
);

select results_eq(
  $$ select goles_favor::int, goles_contra::int from public.pronosticos
     where partido_id = '11111111-0000-0000-0000-000000000001' $$,
  $$ values (4, 0) $$,
  'se queda la última apuesta'
);

select throws_ok(
  $$ select public.guardar_pronostico('22222222-0000-0000-0000-000000000002', 1, 0) $$,
  'P0001', 'La porra de este partido está cerrada.',
  'los de Copa no tienen porra'
);

select throws_ok(
  $$ select public.guardar_pronostico('33333333-0000-0000-0000-000000000003', 1, 0) $$,
  'P0001', 'La porra de este partido está cerrada.',
  'una vez empieza el partido, no se apuesta'
);

select throws_ok(
  $$ select public.guardar_pronostico('11111111-0000-0000-0000-000000000001', 31, 0) $$,
  'P0001', 'Los goles tienen que estar entre 0 y 30.',
  'goles fuera de lo normal'
);

select throws_ok(
  $$ insert into public.pronosticos (partido_id, goles_favor, goles_contra)
     values ('33333333-0000-0000-0000-000000000003', 1, 0) $$,
  '42501', null,
  'tampoco saltándose la función: la regla está en la tabla'
);

update public.pronosticos set goles_favor = 9
  where partido_id = '44444444-0000-0000-0000-000000000004';
select results_eq(
  $$ select goles_favor::int from public.pronosticos
     where partido_id = '44444444-0000-0000-0000-000000000004' $$,
  $$ values (3) $$,
  'la apuesta de un partido ya jugado no se cambia'
);

select is(
  (select count(*)::int from public.pronosticos),
  5,
  'cada cuenta solo ve sus propias apuestas'
);

select is(
  (select array_agg(apodo) from public.apodos_porra),
  array['La del 9'],
  'y solo su propio apodo'
);

select results_eq(
  $$ select apuestas, victoria, empate, derrota, exactos from public.resumen_porra('11111111-0000-0000-0000-000000000001') $$,
  $$ values (1, null::int, null::int, null::int, null::text[]) $$,
  'antes del partido solo se sabe cuántos han apostado'
);

select results_eq(
  $$ select apuestas, victoria, empate, derrota, exactos from public.resumen_porra('44444444-0000-0000-0000-000000000004') $$,
  $$ values (3, 2, 0, 1, array['La del 9']) $$,
  'jugado: el reparto y quién lo clavó'
);

select results_eq(
  $$ select apodo, puntos, exactos, aciertos, pronosticos from public.clasificacion_porra(2026) $$,
  $$ values ('bea', 4, 1, 2, 2), ('La del 9', 4, 1, 2, 2), ('Cris', 0, 0, 0, 1) $$,
  'la clasificación: solo liga y de esta temporada; empatados, por apodo'
);

select throws_ok(
  $$ select public.quitar_apodo_porra('Cris') $$,
  'P0001', 'Solo el administrador puede quitar apodos.',
  'un aficionado no quita apodos'
);

-- Sin cuenta.
reset role;
set local role anon;
set local request.jwt.claim.sub = '';

select is(
  (select count(*)::int from public.pronosticos),
  0,
  'sin cuenta no se ve ninguna apuesta'
);

select throws_ok(
  $$ select public.guardar_pronostico('11111111-0000-0000-0000-000000000001', 1, 0) $$,
  '42501', null,
  'ni se puede apostar'
);

select is(
  (select count(*)::int from public.clasificacion_porra(2026)),
  3,
  'pero la clasificación es pública'
);

-- El administrador quita un apodo.
reset role;
set local role authenticated;
set local request.jwt.claim.sub = 'e0000000-0000-0000-0000-000000000001';

select lives_ok(
  $$ select public.quitar_apodo_porra('cris') $$,
  'el administrador quita un apodo'
);

select is(
  (select count(*)::int from public.clasificacion_porra(2026) where apodo = 'Cris'),
  0,
  'y esa cuenta deja de salir'
);

-- Al borrar una cuenta se van su apodo y sus apuestas.
reset role;
delete from auth.users where id = 'b0000000-0000-0000-0000-000000000001';

select is(
  (select count(*)::int from public.pronosticos where perfil_id = 'b0000000-0000-0000-0000-000000000001')
  + (select count(*)::int from public.apodos_porra where perfil_id = 'b0000000-0000-0000-0000-000000000001'),
  0,
  'borrar la cuenta borra su apodo y sus apuestas'
);

select * from finish();
rollback;
