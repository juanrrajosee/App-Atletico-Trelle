-- Tests de los goles encajados de los porteros.
begin;

-- Cada test parte de una base de datos vacía. Todo va dentro de la
-- transacción: el rollback del final lo deja todo como estaba.
truncate auth.users, public.jugadores, public.partidos cascade;

select plan(11);

insert into auth.users (id, email) values
  ('e0000000-0000-0000-0000-000000000001', 'admin@test.local');

update public.perfiles set rol = 'administrador'
  where id = 'e0000000-0000-0000-0000-000000000001';

insert into public.jugadores (id, nombre, apellidos, dorsal, posicion) values
  ('a0000000-0000-0000-0000-00000000000a', 'Ana', 'Ruiz', 1, 'portero'),
  ('b0000000-0000-0000-0000-00000000000b', 'Bea', 'Soto', 13, 'portero'),
  ('c0000000-0000-0000-0000-00000000000c', 'Cris', 'Vila', 9, 'delantero');

-- Temporada 2026/27: un partido que se perdió 2-3.
insert into public.partidos
  (id, rival, fecha_hora, condicion, estado, goles_favor, goles_contra)
values
  ('11111111-0000-0000-0000-000000000001', 'Uno', '2026-10-04 15:00+00', 'local', 'jugado', 2, 3);

set local role authenticated;
set local request.jwt.claim.sub = 'e0000000-0000-0000-0000-000000000001';

-- Un portero en cada parte: 2 goles al primero y 1 al segundo.
select lives_ok(
  $$ select public.guardar_alineacion('11111111-0000-0000-0000-000000000001', '[
       {"jugador_id": "a0000000-0000-0000-0000-00000000000a", "titular": true, "minutos": 46,
        "goles": 0, "asistencias": 0, "tarjetas_amarillas": 0, "tarjeta_roja": false, "goles_encajados": 2},
       {"jugador_id": "b0000000-0000-0000-0000-00000000000b", "titular": false, "minutos": 44,
        "goles": 0, "asistencias": 0, "tarjetas_amarillas": 0, "tarjeta_roja": false, "goles_encajados": 1},
       {"jugador_id": "c0000000-0000-0000-0000-00000000000c", "titular": true, "minutos": 90,
        "goles": 2, "asistencias": 0, "tarjetas_amarillas": 0, "tarjeta_roja": false, "goles_encajados": 0}
     ]'::jsonb) $$,
  'se guardan los goles encajados de cada portero'
);

select results_eq(
  $$ select jugador_id, goles_encajados from public.estadisticas_jugadores(2026)
     order by jugador_id $$,
  $$ values ('a0000000-0000-0000-0000-00000000000a'::uuid, 2),
            ('b0000000-0000-0000-0000-00000000000b'::uuid, 1),
            ('c0000000-0000-0000-0000-00000000000c'::uuid, 0) $$,
  'las estadísticas de la temporada suman los encajados de cada uno'
);

select throws_ok(
  $$ select public.guardar_alineacion('11111111-0000-0000-0000-000000000001', '[
       {"jugador_id": "a0000000-0000-0000-0000-00000000000a", "titular": true, "minutos": 90,
        "goles": 0, "asistencias": 0, "tarjetas_amarillas": 0, "tarjeta_roja": false, "goles_encajados": 4}
     ]'::jsonb) $$,
  'P0001', 'Los goles encajados por los porteros (4) pasan de los que marcó el rival (3).',
  'los encajados no pueden pasar de los goles del rival'
);

select is(
  (select sum(goles_encajados)::int from public.estadisticas_partido),
  3,
  'y la alineación que había se queda como estaba'
);

-- Sin goles_encajados (como mandaba el editor antes): se guardan a 0.
select lives_ok(
  $$ select public.guardar_alineacion('11111111-0000-0000-0000-000000000001', '[
       {"jugador_id": "a0000000-0000-0000-0000-00000000000a", "titular": true, "minutos": 90,
        "goles": 0, "asistencias": 0, "tarjetas_amarillas": 0, "tarjeta_roja": false}
     ]'::jsonb) $$,
  'una fila sin goles encajados también se guarda'
);

select is(
  (select goles_encajados::int from public.estadisticas_partido),
  0,
  'con 0 goles encajados'
);

select lives_ok(
  $$ select public.guardar_alineacion('11111111-0000-0000-0000-000000000001', '[
       {"jugador_id": "a0000000-0000-0000-0000-00000000000a", "titular": true, "minutos": 90,
        "goles": 0, "asistencias": 0, "tarjetas_amarillas": 0, "tarjeta_roja": false, "goles_encajados": 3}
     ]'::jsonb) $$,
  'el portero que jugó todo el partido encaja los tres'
);

-- Corregir el resultado.
select throws_ok(
  $$ update public.partidos set goles_contra = 2
     where id = '11111111-0000-0000-0000-000000000001' $$,
  'P0001', 'Los porteros de este partido encajaron 3: el rival no puede tener menos.',
  'el rival no puede quedarse con menos goles que los encajados'
);

select lives_ok(
  $$ update public.partidos set goles_contra = 4
     where id = '11111111-0000-0000-0000-000000000001' $$,
  'pero sí con más'
);

reset role;

-- Las reglas de la columna.
select throws_ok(
  $$ update public.estadisticas_partido set goles_encajados = -1 $$,
  '23514', null,
  'los goles encajados no pueden ser negativos'
);

select throws_ok(
  $$ update public.estadisticas_partido set goles_encajados = 31 $$,
  '23514', null,
  'ni pasar de 30'
);

select * from finish();
rollback;
