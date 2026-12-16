-- Tests de guardar_clasificacion().
begin;

truncate auth.users, public.jugadores, public.partidos, public.clasificacion cascade;

select plan(10);

insert into auth.users (id, email) values
  ('e0000000-0000-0000-0000-000000000001', 'admin@test.local'),
  ('a0000000-0000-0000-0000-000000000001', 'aficionado@test.local');

update public.perfiles set rol = 'administrador'
  where id = 'e0000000-0000-0000-0000-000000000001';

-- La de otra temporada no se toca.
insert into public.clasificacion
  (temporada, posicion, equipo, puntos, jugados, ganados, empatados, perdidos)
values (2025, 1, 'Equipo Viejo', 3, 1, 1, 0, 0);

set local role authenticated;
set local request.jwt.claim.sub = 'e0000000-0000-0000-0000-000000000001';

select lives_ok(
  $$ select public.guardar_clasificacion(2026, '[
       {"equipo": "  Equipo Uno ", "ganados": 3, "empatados": 1, "perdidos": 0, "sancion": 0, "ultimos": "GGEG", "zona": "ascenso"},
       {"equipo": "Equipo Dos", "ganados": 2, "empatados": 0, "perdidos": 2, "sancion": 1, "ultimos": "", "zona": null}
     ]'::jsonb) $$,
  'el administrador guarda la clasificación'
);

select results_eq(
  $$ select posicion::int, equipo, puntos::int, jugados::int, sancion::int, ultimos, zona
     from public.clasificacion where temporada = 2026 order by posicion $$,
  $$ values (1, 'Equipo Uno', 10, 4, 0, 'GGEG', 'ascenso'),
            (2, 'Equipo Dos', 5, 4, 1, '', null::text) $$,
  'la posición es el orden de la lista, y los puntos y los jugados se calculan'
);

select lives_ok(
  $$ select public.guardar_clasificacion(2026, '[
       {"equipo": "Equipo Dos", "ganados": 3, "empatados": 0, "perdidos": 2, "sancion": 1},
       {"equipo": "Equipo Uno", "ganados": 3, "empatados": 1, "perdidos": 1}
     ]'::jsonb) $$,
  'al volver a guardarla, se sustituye entera'
);

select results_eq(
  $$ select equipo, puntos::int, ultimos from public.clasificacion
     where temporada = 2026 order by posicion $$,
  $$ values ('Equipo Dos', 8, ''), ('Equipo Uno', 10, '') $$,
  'con el nuevo orden y los nuevos datos'
);

select is(
  (select count(*)::int from public.clasificacion where temporada = 2025), 1,
  'la de otra temporada sigue igual'
);

select throws_ok(
  $$ select public.guardar_clasificacion(2026, '[
       {"equipo": "Equipo Uno", "ganados": 1, "empatados": 0, "perdidos": 0},
       {"equipo": "Equipo Uno", "ganados": 0, "empatados": 0, "perdidos": 1}
     ]'::jsonb) $$,
  '23505', null,
  'un equipo no puede salir dos veces'
);

select is(
  (select count(*)::int from public.clasificacion where temporada = 2026), 2,
  'y si falla, se queda la que había'
);

select throws_ok(
  $$ select public.guardar_clasificacion(2026, '[
       {"equipo": "X", "ganados": 1, "empatados": 0, "perdidos": 0, "ultimos": "GX"}
     ]'::jsonb) $$,
  '23514', null,
  'los últimos resultados solo llevan G, E o P'
);

-- Un aficionado no puede.
set local request.jwt.claim.sub = 'a0000000-0000-0000-0000-000000000001';

select throws_ok(
  $$ select public.guardar_clasificacion(2026, '[]'::jsonb) $$,
  '42501', null,
  'un aficionado no puede guardar la clasificación'
);

reset role;

-- Sin cuenta, ni siquiera se puede llamar.
set local role anon;

select throws_ok(
  $$ select public.guardar_clasificacion(2026, '[]'::jsonb) $$,
  '42501', null,
  'sin cuenta tampoco'
);

reset role;

select * from finish();
rollback;
