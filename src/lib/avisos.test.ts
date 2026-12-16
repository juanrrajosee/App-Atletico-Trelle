import assert from "node:assert/strict";
import { test } from "node:test";
import { ENDPOINT_VALIDO, enumerar, esNoticiaNueva, recortar, tocaRecordatorio } from "./avisos.ts";

test("el recordatorio toca en las 4 horas antes del partido", () => {
  const partido = "2026-12-20T15:30:00Z";
  assert.equal(tocaRecordatorio(partido, new Date("2026-12-20T11:29:00Z")), false);
  assert.equal(tocaRecordatorio(partido, new Date("2026-12-20T11:30:00Z")), true);
  assert.equal(tocaRecordatorio(partido, new Date("2026-12-20T15:29:00Z")), true);
  assert.equal(tocaRecordatorio(partido, new Date("2026-12-20T15:30:00Z")), false);
});

test("una noticia es nueva el día después de publicarse, no antes ni después", () => {
  const ahora = new Date("2026-12-16T12:00:00Z");
  assert.equal(esNoticiaNueva("2026-12-16T10:00:00Z", ahora), true);
  assert.equal(esNoticiaNueva("2026-12-15T12:00:01Z", ahora), true);
  assert.equal(esNoticiaNueva("2026-12-15T11:59:59Z", ahora), false);
  // Programada para más tarde: todavía no.
  assert.equal(esNoticiaNueva("2026-12-16T18:00:00Z", ahora), false);
  assert.equal(esNoticiaNueva(null, ahora), false);
});

test("solo se aceptan los servicios de avisos de los navegadores", () => {
  for (const bueno of [
    "https://fcm.googleapis.com/fcm/send/abc",
    "https://updates.push.services.mozilla.com/wpush/v2/abc",
    "https://web.push.apple.com/abc",
    "https://wns2-par02p.notify.windows.com/w/?token=abc",
  ]) {
    assert.ok(ENDPOINT_VALIDO.test(bueno), bueno);
  }
  for (const malo of [
    "http://fcm.googleapis.com/fcm/send/abc",
    "https://fcm.googleapis.com.malo.example/abc",
    "https://otra-web.example/web.push.apple.com/",
    "https://localhost/abc",
  ]) {
    assert.ok(!ENDPOINT_VALIDO.test(malo), malo);
  }
});

test("enumerar y recortar", () => {
  assert.equal(enumerar([]), "");
  assert.equal(enumerar(["Daniel"]), "Daniel");
  assert.equal(enumerar(["Daniel", "Iván", "Mikel"]), "Daniel, Iván y Mikel");
  assert.equal(recortar("corto", 10), "corto");
  assert.equal(recortar("un texto bastante largo", 10), "un texto…");
});
