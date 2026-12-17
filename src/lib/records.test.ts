import assert from "node:assert/strict";
import { test } from "node:test";
import { calcularRecords, quienMas, type PartidoRecord } from "./records.ts";

let dia = 0;
/** Un partido jugado, una semana después del anterior. */
const p = (id: string, favor: number, contra: number): PartidoRecord => ({
  id,
  rival: `Rival ${id}`,
  fecha_hora: new Date(Date.UTC(2026, 8, 1 + 7 * dia++)).toISOString(),
  goles_favor: favor,
  goles_contra: contra,
});

// G, G, E, P, G, G, G, P
dia = 0;
const temporada = [
  p("a", 2, 1),
  p("b", 3, 0),
  p("c", 1, 1),
  p("d", 0, 4),
  p("e", 11, 0),
  p("f", 8, 1),
  p("g", 1, 0),
  p("h", 0, 2),
];

test("mayor victoria, rachas y porterías a cero", () => {
  // Desordenados a propósito: se ordenan por fecha.
  const records = calcularRecords([...temporada].reverse(), []);
  assert.equal(records.mayorVictoria?.id, "e");
  assert.deepEqual(
    records.sinPerder && [records.sinPerder.partidos, records.sinPerder.desde.id, records.sinPerder.hasta.id],
    // a-b-c y e-f-g son igual de largas: gana la más reciente.
    [3, "e", "g"],
  );
  assert.equal(records.victoriasSeguidas?.partidos, 3);
  assert.equal(records.porteriasACero, 3);
});

test("con la misma diferencia, la victoria con más goles", () => {
  dia = 0;
  const records = calcularRecords([p("x", 3, 0), p("y", 5, 2)], []);
  assert.equal(records.mayorVictoria?.id, "y");
});

test("sin victorias ni rachas de dos, no hay récord", () => {
  dia = 0;
  const records = calcularRecords([p("x", 0, 1), p("y", 1, 1), p("z", 0, 3)], []);
  assert.equal(records.mayorVictoria, null);
  assert.equal(records.victoriasSeguidas, null);
  assert.equal(records.sinPerder, null);
  assert.equal(records.porteriasACero, 0);
});

test("más goles en un partido (con empate) y hat-tricks", () => {
  const records = calcularRecords(temporada, [
    { jugadorId: "daniel", partidoId: "e", goles: 4 },
    { jugadorId: "iker", partidoId: "f", goles: 4 },
    { jugadorId: "hugo", partidoId: "e", goles: 3 },
    { jugadorId: "enzo", partidoId: "b", goles: 1 },
    // De un partido de otra temporada: no cuenta.
    { jugadorId: "otro", partidoId: "fuera", goles: 6 },
  ]);
  assert.equal(records.masGolesEnUnPartido?.goles, 4);
  assert.deepEqual(
    records.masGolesEnUnPartido?.marcas.map(({ jugadorId }) => jugadorId),
    ["daniel", "iker"],
  );
  assert.equal(records.masGolesEnUnPartido?.marcas[0].partido.rival, "Rival e");
  assert.deepEqual(
    records.hatTricks.map(({ jugadorId }) => jugadorId),
    ["daniel", "iker", "hugo"],
  );
});

test("sin goles de jugadores, no hay récord de goles", () => {
  const records = calcularRecords(temporada, []);
  assert.equal(records.masGolesEnUnPartido, null);
  assert.deepEqual(records.hatTricks, []);
});

test("quién tiene más, con empates", () => {
  const filas = [
    { id: "a", minutos: 990 },
    { id: "b", minutos: 450 },
    { id: "c", minutos: 990 },
  ];
  assert.deepEqual(quienMas(filas, (f) => f.minutos), {
    valor: 990,
    filas: [filas[0], filas[2]],
  });
  assert.equal(quienMas([{ minutos: 0 }], (f) => f.minutos), null);
  assert.equal(quienMas([], () => 1), null);
});
