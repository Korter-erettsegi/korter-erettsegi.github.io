import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { leckeFotoi, reviewId, jelzet, fotoUrl } from '../src/fortepan.js';

const J = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url)));
const adat = J('fortepan.json'); const leckek = new Set(J('cornell/index.json'));
const [kulcs, ids] = Object.entries(adat.leckek)[0];

test('minden fotó adata teljes, és minden hozzárendelés létező leckére és fotóra mutat', () => {
  for (const [id, f] of Object.entries(adat.fotok)) {
    assert.match(id, /^\d+$/); assert.ok(f.ev >= 1900 && f.ev <= 1990, id);
    for (const k of ['hely', 'leiras', 'adomanyozo', 'kerdes', 'valasz']) assert.ok(f[k]?.trim(), `${id}: ${k}`);
  }
  const hasznalt = new Set();
  for (const [k, l] of Object.entries(adat.leckek)) { assert.ok(leckek.has(k), k); for (const id of l) { assert.ok(adat.fotok[id], id); hasznalt.add(String(id)); } }
  assert.equal(hasznalt.size, Object.keys(adat.fotok).length);
});
test('diák csak a jóváhagyott fotót látja, a tanár mindet', () => {
  assert.equal(leckeFotoi(adat, kulcs, new Map(), false).length, 0);
  assert.equal(leckeFotoi(adat, kulcs, new Map(), true).length, ids.length);
  assert.deepEqual(leckeFotoi(adat, kulcs, new Map([[reviewId(ids[1]), 'jovahagyva'], [reviewId(ids[0]), 'javitando']]), false).map((f) => f.id), [ids[1]]);
  assert.deepEqual(leckeFotoi(adat, 'nincs:1', new Map(), true), []);
});
test('az emelt szintű fotó középszinten nem látszik a diáknak', () => {
  const k = Object.keys(adat.leckek).find((x) => adat.leckek[x].includes(77270)); const st = new Map([[reviewId(77270), 'jovahagyva']]);
  const van = (szint) => leckeFotoi(adat, k, st, false, szint).some((f) => f.id === 77270);
  assert.equal(van('kozep'), false); assert.equal(van('emelt'), true);
});
test('a forrásmegjelölés a Fortepan által kért alakú', () => {
  assert.equal(jelzet(adat.fotok[238051]), 'FORTEPAN / Bor Ambrus');
  assert.ok(fotoUrl(1).endsWith('/480/fortepan_1.jpg'));
});
