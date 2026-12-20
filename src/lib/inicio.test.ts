import assert from "node:assert/strict";
import { test } from "node:test";
import { elegirInicio } from "./inicio.ts";

const ahora = new Date("2026-12-21T12:00:00Z");
const jugado = { id: "j12", fecha_hora: "2026-12-20T15:30:00Z" }; // ayer
const antiguo = { id: "j11", fecha_hora: "2026-12-13T15:30:00Z" };
const proximo = { id: "j13", fecha_hora: "2027-01-10T15:30:00Z" };
const nada = new Set<string>();

test("recién jugado y ya sin votación ni podio: el resultado arriba", () => {
  const e = elegirInicio({ proximo, ultimo: jugado, enVotacionOPodio: nada, ahora });
  assert.equal(e.destacado?.modo, "resultado");
  assert.equal(e.destacado?.partido.id, "j12");
  assert.equal(e.proximoAbajo, true);
  assert.equal(e.resultadoAbajo, false);
});

test("con la votación abierta (o el podio): el resultado no sale en ningún sitio", () => {
  const ocupado = new Set(["j12"]);
  const conProximo = elegirInicio({ proximo, ultimo: jugado, enVotacionOPodio: ocupado, ahora });
  assert.equal(conProximo.destacado?.partido.id, "j13");
  assert.equal(conProximo.resultadoAbajo, false);

  // Sin próximo partido (por ejemplo, en vacaciones): la portada, no el resultado.
  const sinProximo = elegirInicio({ proximo: null, ultimo: jugado, enVotacionOPodio: ocupado, ahora });
  assert.equal(sinProximo.destacado, null);
  assert.equal(sinProximo.resultadoAbajo, false);
});

test("cuando termina todo, vuelve el último resultado", () => {
  const sinProximo = elegirInicio({ proximo: null, ultimo: antiguo, enVotacionOPodio: nada, ahora });
  assert.equal(sinProximo.destacado?.modo, "resultado");
  assert.equal(sinProximo.destacado?.partido.id, "j11");

  const conProximo = elegirInicio({ proximo, ultimo: antiguo, enVotacionOPodio: nada, ahora });
  assert.equal(conProximo.destacado?.partido.id, "j13");
  assert.equal(conProximo.resultadoAbajo, true);
  assert.equal(conProximo.proximoAbajo, false);
});

test("sin partidos: la portada", () => {
  const e = elegirInicio({ proximo: null, ultimo: null, enVotacionOPodio: nada, ahora });
  assert.equal(e.destacado, null);
  assert.equal(e.resultadoAbajo, false);
});
