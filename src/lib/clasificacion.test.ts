import assert from "node:assert/strict";
import { test } from "node:test";
import { esEquipoTrelle, esZona, resultadosRecientes, resumenTrelle } from "./clasificacion.ts";

test("reconoce al Atlético Trelle como lo escriba la federación", () => {
  for (const nombre of [
    "ATLETICO TRELLE",
    "Atlético Trelle",
    "  atlético   trelle ",
    "AT. TRELLE",
  ]) {
    assert.equal(esEquipoTrelle(nombre), true, nombre);
  }
});

test("no confunde a otros equipos con el Trelle", () => {
  for (const nombre of ["ATLETICO COLES", "C.D. TRIVES", "TRELLE B CF", "ATLETICO TRELLES"]) {
    assert.equal(esEquipoTrelle(nombre), false, nombre);
  }
});

test("los últimos resultados se leen letra a letra", () => {
  assert.deepEqual(resultadosRecientes("GPEPG"), ["G", "P", "E", "P", "G"]);
  assert.deepEqual(resultadosRecientes(""), []);
  assert.deepEqual(resultadosRecientes("GX"), ["G"]);
});

test("solo hay tres zonas", () => {
  assert.equal(esZona("ascenso"), true);
  assert.equal(esZona("promocion"), true);
  assert.equal(esZona("descenso"), true);
  assert.equal(esZona("campeon"), false);
  assert.equal(esZona(null), false);
});

const tabla = [
  { equipo: "C.D. TRIVES", posicion: 1, puntos: 28 },
  { equipo: "SALAMONDE C.F.", posicion: 2, puntos: 24 },
  { equipo: "ATLETICO TRELLE", posicion: 3, puntos: 23 },
  { equipo: "C.D. CEA", posicion: 4, puntos: 23 },
];

test("el resumen del Trelle: líder, el de encima y el de debajo", () => {
  const resumen = resumenTrelle(tabla);
  assert.equal(resumen?.fila.posicion, 3);
  assert.equal(resumen?.equipos, 4);
  assert.deepEqual(resumen?.lider, { equipo: "C.D. TRIVES", posicion: 1, diferencia: 5 });
  assert.deepEqual(resumen?.arriba, { equipo: "SALAMONDE C.F.", posicion: 2, diferencia: 1 });
  assert.deepEqual(resumen?.abajo, { equipo: "C.D. CEA", posicion: 4, diferencia: 0 });
});

test("el resumen sigue el puesto, aunque las filas lleguen desordenadas", () => {
  const resumen = resumenTrelle([...tabla].reverse());
  assert.equal(resumen?.arriba?.equipo, "SALAMONDE C.F.");
});

test("de líder no hay líder ni de encima; de segundo, el de encima es el líder", () => {
  const lider = resumenTrelle([
    { equipo: "ATLETICO TRELLE", posicion: 1, puntos: 30 },
    { equipo: "C.D. CEA", posicion: 2, puntos: 26 },
  ]);
  assert.equal(lider?.lider, null);
  assert.equal(lider?.arriba, null);
  assert.equal(lider?.abajo?.diferencia, 4);

  const segundo = resumenTrelle(tabla.slice(1));
  assert.equal(segundo?.lider?.equipo, "SALAMONDE C.F.");
  assert.equal(segundo?.arriba, null);
});

test("sin el Trelle en la tabla, no hay resumen; de último, nadie debajo", () => {
  assert.equal(resumenTrelle(tabla.filter((fila) => fila.posicion !== 3)), null);
  assert.equal(resumenTrelle(tabla.slice(0, 3))?.abajo, null);
});
