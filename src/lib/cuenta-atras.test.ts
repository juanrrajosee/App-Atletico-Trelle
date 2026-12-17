import assert from "node:assert/strict";
import { test } from "node:test";
import { calcularCuentaAtras } from "./cuenta-atras.ts";

const partido = "2026-12-20T15:30:00Z";

test("días, horas y minutos que faltan", () => {
  assert.deepEqual(calcularCuentaAtras(partido, new Date("2026-12-18T11:10:00Z")), {
    estado: "falta",
    dias: 2,
    horas: 4,
    minutos: 20,
  });
});

test("los segundos sueltos cuentan como un minuto más", () => {
  assert.deepEqual(calcularCuentaAtras(partido, new Date("2026-12-20T15:29:30Z")), {
    estado: "falta",
    dias: 0,
    horas: 0,
    minutos: 1,
  });
});

test("durante dos horas desde el inicio, se está jugando; después, terminado", () => {
  assert.deepEqual(calcularCuentaAtras(partido, new Date("2026-12-20T15:30:00Z")), { estado: "jugando" });
  assert.deepEqual(calcularCuentaAtras(partido, new Date("2026-12-20T17:29:00Z")), { estado: "jugando" });
  assert.deepEqual(calcularCuentaAtras(partido, new Date("2026-12-20T17:30:00Z")), { estado: "terminado" });
});
