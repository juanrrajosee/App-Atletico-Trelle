import assert from "node:assert/strict";
import { test } from "node:test";
import { ganadoresPorCategoria, podioVisible } from "./podio.ts";

const CATEGORIAS = ["mvp", "mejor_suplente", "compromiso"] as const;

test("gana el más votado de cada categoría, en el orden de las categorías", () => {
  const podio = ganadoresPorCategoria(CATEGORIAS, [
    { categoria: "compromiso", jugador_id: "c", votos: 4 },
    { categoria: "mvp", jugador_id: "a", votos: 7 },
    { categoria: "mvp", jugador_id: "b", votos: 2 },
    { categoria: "mejor_suplente", jugador_id: "d", votos: 3 },
  ]);
  assert.deepEqual(podio, [
    { categoria: "mvp", ganadores: ["a"], votosGanador: 7, votosTotales: 9 },
    { categoria: "mejor_suplente", ganadores: ["d"], votosGanador: 3, votosTotales: 3 },
    { categoria: "compromiso", ganadores: ["c"], votosGanador: 4, votosTotales: 4 },
  ]);
});

test("con empate ganan todos los empatados", () => {
  const [mvp] = ganadoresPorCategoria(CATEGORIAS, [
    { categoria: "mvp", jugador_id: "a", votos: 5 },
    { categoria: "mvp", jugador_id: "b", votos: 5 },
    { categoria: "mvp", jugador_id: "c", votos: 1 },
  ]);
  assert.deepEqual(mvp.ganadores, ["a", "b"]);
  assert.equal(mvp.votosGanador, 5);
  assert.equal(mvp.votosTotales, 11);
});

test("una categoría sin votos no tiene ganador", () => {
  const podio = ganadoresPorCategoria(CATEGORIAS, [
    { categoria: "mvp", jugador_id: "a", votos: 1 },
  ]);
  assert.deepEqual(podio[1], {
    categoria: "mejor_suplente",
    ganadores: [],
    votosGanador: 0,
    votosTotales: 0,
  });
});

test("el podio se ve desde el cierre de la votación hasta 24 horas después", () => {
  const cierre = "2026-12-14T21:00:00.000Z";
  assert.equal(podioVisible(cierre, new Date("2026-12-14T20:59:59Z")), false);
  assert.equal(podioVisible(cierre, new Date("2026-12-14T21:00:00Z")), true);
  assert.equal(podioVisible(cierre, new Date("2026-12-15T20:59:59Z")), true);
  assert.equal(podioVisible(cierre, new Date("2026-12-15T21:00:00Z")), false);
});
