import assert from "node:assert/strict";
import { test } from "node:test";
import { validarClasificacion } from "./validacion.ts";

const fila = (cambios = {}) => ({
  equipo: "Atlético Trelle",
  ganados: 5,
  empatados: 2,
  perdidos: 2,
  sancion: 0,
  ultimos: "GPEGG",
  zona: null,
  ...cambios,
});

test("una clasificación correcta se acepta, con los nombres sin espacios de más", () => {
  const resultado = validarClasificacion([fila({ equipo: "  C.D. Cea " }), fila()]);
  assert.equal(resultado.ok, true);
  assert.equal(resultado.ok && resultado.filas[0].equipo, "C.D. Cea");
});

test("marca el equipo con el error, por su posición", () => {
  const resultado = validarClasificacion([fila(), fila({ equipo: "Otro", ganados: null })]);
  assert.equal(resultado.ok, false);
  assert.deepEqual(!resultado.ok && Object.keys(resultado.estado.errores), ["1"]);
});

test("no deja repetir un equipo, aunque se escriba distinto", () => {
  const resultado = validarClasificacion([fila(), fila({ equipo: "atlético   TRELLE" })]);
  assert.equal(resultado.ok, false);
  assert.equal(!resultado.ok && resultado.estado.errores[1], "Este equipo ya está en la lista.");
});

test("rechaza nombres vacíos, números negativos y últimos resultados raros", () => {
  for (const mala of [
    fila({ equipo: "   " }),
    fila({ perdidos: -1 }),
    fila({ ultimos: "GGX" }),
    fila({ ultimos: "GGGGGG" }),
    fila({ zona: "campeon" }),
  ]) {
    assert.equal(validarClasificacion([mala]).ok, false, JSON.stringify(mala));
  }
});

test("una lista vacía vale (deja la temporada sin clasificación)", () => {
  assert.equal(validarClasificacion([]).ok, true);
});
