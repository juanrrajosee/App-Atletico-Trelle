import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { ESCUDOS_RIVALES, escudoRival } from "./escudos-rivales.ts";

test("encuentra el escudo se escriba como se escriba el nombre", () => {
  // Como vienen en la clasificación de la FGF y como se apuntan los partidos.
  assert.equal(escudoRival("C.D. TRIVES"), "trives");
  assert.equal(escudoRival("SALAMONDE C.F."), "salamonde");
  assert.equal(escudoRival("C.D. BARRA DE MIÑO"), "barra-de-mino");
  assert.equal(escudoRival("Barra de Mino"), "barra-de-mino");
  assert.equal(escudoRival("C.F. OS CHAOS"), "os-chaos");
  assert.equal(escudoRival("Os Chaos"), "os-chaos");
  assert.equal(escudoRival("INTERNACIONAL RIBEIRA SACRA"), "ribeira-sacra");
  assert.equal(escudoRival("RIBADAVIA ATLETICO"), "ribadavia");
  assert.equal(escudoRival("Ribadavia Atlético"), "ribadavia");
  assert.equal(escudoRival("C.D. CEA"), "cea");
  assert.equal(escudoRival("AMOEIRO C.F."), "amoeiro");
  assert.equal(escudoRival("S.D.C. ARRABALDO"), "arrabaldo");
  assert.equal(escudoRival("C.D. Cenlle"), "cenlle");
  assert.equal(escudoRival("C.D. PALMES"), "palmes");
  assert.equal(escudoRival("ATLETICO COLES"), "coles");
  assert.equal(escudoRival("Maside F.C."), "maside");
});

test("sin escudo: equipos que no tenemos y palabras a medias", () => {
  assert.equal(escudoRival("C.D. Ourense"), null);
  assert.equal(escudoRival("Ceares"), null);
  assert.equal(escudoRival(""), null);
});

test("cada escudo tiene su imagen", () => {
  for (const { escudo } of ESCUDOS_RIVALES) {
    const ruta = new URL(`../assets/escudos/${escudo}.png`, import.meta.url);
    assert.ok(existsSync(ruta), `Falta src/assets/escudos/${escudo}.png`);
  }
});
