import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cierrePorra,
  errorApodo,
  esPartidoDeLiga,
  limpiarApodo,
  porraAbierta,
  puntosPronostico,
} from "./porra.ts";

test("los puntos: 3 exacto, 1 si acierta quién gana o el empate", () => {
  assert.equal(puntosPronostico({ favor: 3, contra: 1 }, { favor: 3, contra: 1 }), 3);
  assert.equal(puntosPronostico({ favor: 2, contra: 0 }, { favor: 3, contra: 1 }), 1);
  assert.equal(puntosPronostico({ favor: 1, contra: 1 }, { favor: 2, contra: 2 }), 1);
  assert.equal(puntosPronostico({ favor: 0, contra: 2 }, { favor: 0, contra: 1 }), 1);
  assert.equal(puntosPronostico({ favor: 0, contra: 1 }, { favor: 3, contra: 1 }), 0);
  assert.equal(puntosPronostico({ favor: 1, contra: 1 }, { favor: 1, contra: 0 }), 0);
});

test("solo la liga tiene porra", () => {
  assert.equal(esPartidoDeLiga("Liga Segunda Galicia"), true);
  assert.equal(esPartidoDeLiga(null), true);
  assert.equal(esPartidoDeLiga("Copa Deputación de Ourense"), false);
  assert.equal(esPartidoDeLiga("COPA"), false);
});

test("la porra se cierra 5 minutos antes del partido", () => {
  const ahora = new Date("2026-12-20T15:00:00Z");
  const partido = { estado: "programado", fecha_hora: "2026-12-20T15:30:00Z", competicion: "Liga" };
  assert.equal(cierrePorra(partido.fecha_hora).toISOString(), "2026-12-20T15:25:00.000Z");
  assert.equal(porraAbierta(partido, ahora), true);
  assert.equal(porraAbierta(partido, new Date("2026-12-20T15:24:59Z")), true);
  assert.equal(porraAbierta(partido, new Date("2026-12-20T15:25:00Z")), false);
  assert.equal(porraAbierta(partido, new Date("2026-12-20T15:30:00Z")), false);
  assert.equal(porraAbierta({ ...partido, estado: "aplazado" }, ahora), false);
  assert.equal(porraAbierta({ ...partido, competicion: "Copa" }, ahora), false);
});

test("los apodos: largo y sin espacios de sobra", () => {
  assert.equal(limpiarApodo("  La   del 9 "), "La del 9");
  assert.equal(errorApodo("  La   del 9 "), null);
  assert.match(errorApodo(" A ") ?? "", /entre 2 y 20/);
  assert.match(errorApodo("x".repeat(21)) ?? "", /entre 2 y 20/);
  assert.equal(errorApodo("Peña Roxibranca ñ"), null);
});
