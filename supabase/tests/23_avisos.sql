-- Tests de los avisos en el móvil: suscripciones y lo que llama el servidor.
begin;

delete from privado.suscripciones;
delete from privado.avisos_enviados;

select plan(16);

-- El secreto, como lo tendría el servidor (en una variable de esta transacción).
select set_config('prueba.secreto', valor, true) from privado.secretos where nombre = 'avisos';

select ok(
  char_length(current_setting('prueba.secreto')) >= 32,
  'la migración crea un secreto largo para los avisos'
);

-- Un navegador cualquiera, sin cuenta.
set local role anon;

select lives_ok(
  $$ select public.guardar_suscripcion_avisos(
       'https://fcm.googleapis.com/fcm/send/abc123', 'clave-p256dh-de-prueba', 'auth-de-prueba', null) $$,
  'sin cuenta se pueden activar los avisos'
);

select is(
  public.tipos_suscripcion_avisos('https://fcm.googleapis.com/fcm/send/abc123'),
  array['votacion', 'ganadores', 'noticia', 'recordatorio'],
  'por defecto, de todo'
);

select lives_ok(
  $$ select public.guardar_suscripcion_avisos(
       'https://fcm.googleapis.com/fcm/send/abc123', 'clave-p256dh-de-prueba', 'auth-de-prueba',
       array['votacion', 'noticia']) $$,
  'y se puede elegir de qué'
);

select is(
  public.tipos_suscripcion_avisos('https://fcm.googleapis.com/fcm/send/abc123'),
  array['votacion', 'noticia'],
  'la misma suscripción, actualizada'
);

select throws_ok(
  $$ select public.guardar_suscripcion_avisos(
       'https://otra-web.example/recoger', 'clave-p256dh-de-prueba', 'auth-de-prueba', null) $$,
  '23514', null,
  'solo direcciones de los servicios de avisos de los navegadores'
);

select throws_ok(
  $$ select public.guardar_suscripcion_avisos(
       'https://web.push.apple.com/xyz', 'clave-p256dh-de-prueba', 'auth-de-prueba', array['spam']) $$,
  '23514', null,
  'solo los tipos de aviso que existen'
);

select throws_ok(
  $$ select count(*) from privado.suscripciones $$,
  '42501', null,
  'nadie puede leer las suscripciones directamente'
);

select throws_ok(
  $$ select * from public.avisos_suscripciones('no-es-el-secreto', 'votacion') $$,
  '42501', null,
  'sin el secreto, el servidor tampoco las ve'
);

select is(
  (select count(*)::int from public.avisos_suscripciones(current_setting('prueba.secreto'), 'votacion')),
  1,
  'con el secreto, las que quieren ese aviso'
);

select is(
  (select count(*)::int from public.avisos_suscripciones(current_setting('prueba.secreto'), 'ganadores')),
  0,
  'y no las que no lo quieren'
);

select is(
  public.avisos_marcar_enviado(current_setting('prueba.secreto'), 'votacion:1'),
  true,
  'un aviso nuevo se apunta como enviado'
);

select is(
  public.avisos_marcar_enviado(current_setting('prueba.secreto'), 'votacion:1'),
  false,
  'y la segunda vez dice que ya estaba: no se manda dos veces'
);

select is(
  (select tipo || '=' || suscripciones from public.avisos_resumen(current_setting('prueba.secreto')) where tipo = 'noticia'),
  'noticia=1',
  'el resumen cuenta las suscripciones de cada tipo'
);

select is(
  public.avisos_quitar_caducadas(current_setting('prueba.secreto'), array['https://fcm.googleapis.com/fcm/send/abc123']),
  1,
  'el servidor quita las suscripciones caducadas'
);

select public.guardar_suscripcion_avisos(
  'https://updates.push.services.mozilla.com/wpush/v2/zzz', 'clave-p256dh-de-prueba', 'auth-de-prueba', null);
select public.quitar_suscripcion_avisos('https://updates.push.services.mozilla.com/wpush/v2/zzz');

select is(
  public.tipos_suscripcion_avisos('https://updates.push.services.mozilla.com/wpush/v2/zzz'),
  null,
  'cada navegador puede quitar sus avisos'
);

reset role;

select * from finish();
rollback;
