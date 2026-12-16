import assert from "node:assert/strict";
import { test } from "node:test";
import { crearCalendario, escaparTexto, fechaICal, plegarLinea } from "./calendario.ts";

test("las fechas van en UTC, sin separadores", () => {
  assert.equal(fechaICal(new Date("2026-12-20T15:30:00.000Z")), "20261220T153000Z");
});

test("escapa comas, puntos y comas, barras y saltos de línea", () => {
  assert.equal(escaparTexto("A Abelleira (Melias), Toén; 1\\2\nfin"), "A Abelleira (Melias)\\, Toén\; 1\\\\2\\nfin");
});

test("parte las líneas largas en trozos de 75 bytes, sin romper las letras", () => {
  const linea = "DESCRIPTION:" + "ñ".repeat(100);
  const trozos = plegarLinea(linea).split("\r\n");
  assert.ok(trozos.length > 1);
  for (const trozo of trozos) {
    assert.ok(new TextEncoder().encode(trozo).length <= 75, trozo);
  }
  assert.equal(trozos.map((t, i) => (i === 0 ? t : t.slice(1))).join(""), linea);
});

test("un calendario con un partido", () => {
  const texto = crearCalendario({
    nombre: "Atlético Trelle",
    ahora: new Date("2026-12-16T10:00:00Z"),
    eventos: [
      {
        uid: "abc@atletico-trelle",
        inicio: new Date("2026-12-20T15:30:00Z"),
        fin: new Date("2026-12-20T17:30:00Z"),
        resumen: "Internacional Ribeira Sacra – Atlético Trelle",
        lugar: "A Abelleira (Melias)",
        url: "https://atletico-trelle.vercel.app/partidos/abc",
        provisional: true,
      },
    ],
  });
  assert.ok(texto.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
  assert.ok(texto.endsWith("END:VCALENDAR\r\n"));
  for (const linea of [
    "UID:abc@atletico-trelle",
    "DTSTAMP:20261216T100000Z",
    "DTSTART:20261220T153000Z",
    "DTEND:20261220T173000Z",
    "SUMMARY:Internacional Ribeira Sacra – Atlético Trelle",
    "LOCATION:A Abelleira (Melias)",
    "URL:https://atletico-trelle.vercel.app/partidos/abc",
    "STATUS:TENTATIVE",
  ]) {
    assert.ok(texto.includes(`\r\n${linea}\r\n`), linea);
  }
  assert.ok(!texto.includes("DESCRIPTION"));
});
