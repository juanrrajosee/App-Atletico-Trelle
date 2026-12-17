-- Tests de los límites del apodo de la porra: nombres reservados, un cambio
-- cada 7 días, apodos quitados por el administrador y que nadie se los
-- salte tocando la tabla.
begin;

truncate auth.users, public.jugadores, public.partidos cascade;

select plan(16);

insert into auth.users (id, email) values
  ('a0000000-0000-0000-0000-000000000001', 'ana@test.local'),
  ('b0000000-0000-0000-0000-000000000001', 'bea@test.local'),
  ('e0000000-0000-0000-0000-000000000001', 'admin@test.local');

update public.perfiles set rol = 'administrador'
  where id = 'e0000000-0000-0000-0000-000000000001';

insert into public.partidos (id, rival, fecha_hora, condicion, estado, competicion) values
  ('11111111-0000-0000-0000-000000000001', 'Abierto', now() + interval '2 days', 'local', 'programado', 'Liga');

-- Los reservados.
select ok(public.apodo_reservado('ATLÉTICO   trelle'), 'Atlético Trelle, como se escriba');
select ok(public.apodo_reservado('At. Trelle fans'), 'At. Trelle');
select ok(public.apodo_reservado('El Admin'), 'admin');
select ok(public.apodo_reservado('Cuenta OFICIAL'), 'oficial');
select ok(not public.apodo_reservado('Pepe de Trelle'), 'el pueblo sí se puede nombrar');
select ok(not public.apodo_reservado('Roxibranco'), 'un apodo normal');

-- Ana elige y cambia.
set local role authenticated;
set local request.jwt.claim.sub = 'a0000000-0000-0000-0000-000000000001';

select throws_ok(
  $$ select public.guardar_apodo_porra('Atlético Trelle') $$,
  'P0001', 'Ese apodo no se puede usar: parece del club.',
  'no deja usar el nombre del club'
);

select is(public.guardar_apodo_porra('Ana'), 'Ana', 'la primera vez, sin límite');
select is(public.guardar_apodo_porra('Ana B'), 'Ana B', 'el primer cambio, también');
select is(public.guardar_apodo_porra('Ana B'), 'Ana B', 'repetir el mismo no cuenta como cambio');

select throws_ok(
  $$ select public.guardar_apodo_porra('Ana C') $$,
  'P0001', null,
  'otro cambio antes de 7 días, no'
);

update public.apodos_porra set apodo = 'Trampa', cambiado_en = null;
select results_eq(
  $$ select apodo from public.apodos_porra $$,
  $$ values ('Ana B') $$,
  'tampoco tocando la tabla directamente: no cambia nada'
);

-- Hace 8 días ya puede.
reset role;
update public.apodos_porra set cambiado_en = now() - interval '8 days'
  where perfil_id = 'a0000000-0000-0000-0000-000000000001';
set local role authenticated;
set local request.jwt.claim.sub = 'a0000000-0000-0000-0000-000000000001';
select is(public.guardar_apodo_porra('Ana C'), 'Ana C', 'pasados 7 días, sí');

-- El administrador le quita el apodo.
set local request.jwt.claim.sub = 'e0000000-0000-0000-0000-000000000001';
select public.quitar_apodo_porra('ana c');

set local request.jwt.claim.sub = 'a0000000-0000-0000-0000-000000000001';
select throws_ok(
  $$ select public.guardar_pronostico('11111111-0000-0000-0000-000000000001', 1, 0) $$,
  'P0001', 'Antes de apostar, elige tu apodo.',
  'sin apodo (se lo quitaron) no apuesta'
);

select throws_ok(
  $$ select public.guardar_apodo_porra('Otra cosa') $$,
  'P0001', null,
  'y hasta 7 días después no puede elegir otro'
);

-- Bea no puede usar el que tenía Ana mientras... sí: se liberó al quitarlo.
set local request.jwt.claim.sub = 'b0000000-0000-0000-0000-000000000001';
select is(public.guardar_apodo_porra('Ana C'), 'Ana C', 'el apodo quitado queda libre');

select * from finish();
rollback;
