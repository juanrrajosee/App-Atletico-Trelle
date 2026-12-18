import assert from "node:assert/strict";
import { test } from "node:test";
import { LINEAS, posicionDeSlug, rutaLinea } from "./lineas.ts";

test("cada línea tiene su dirección, y se vuelve de la dirección a la línea", () => {
  for (const { posicion, slug } of LINEAS) {
    assert.equal(rutaLinea(posicion), `/plantilla/posicion/${slug}`);
    assert.equal(posicionDeSlug(slug), posicion);
  }
});

test("las cuatro líneas, de la delantera a los porteros (abajo del todo)", () => {
  assert.deepEqual(
    LINEAS.map(({ posicion }) => posicion),
    ["delantero", "centrocampista", "defensa", "portero"],
  );
});

test("una dirección que no es de ninguna línea", () => {
  assert.equal(posicionDeSlug("delantero"), null);
  assert.equal(posicionDeSlug(""), null);
  assert.equal(posicionDeSlug("nuevo"), null);
});
