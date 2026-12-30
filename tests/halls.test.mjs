import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEY, readProg, addProg, makeClue, curatorTask, maskClue } from '../src/halls/objects.js';
import { checkTask } from '../src/escape/check.js';

const J = (f) => JSON.parse(readFileSync(new URL(`../public/data/csarnokok/${f}`, import.meta.url)));
const cards = J('targykartyak.json').rooms; const rooms = J('teremkatalogus.json').rooms;
const m = new Map();
globalThis.window = { localStorage: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } };

test('13 terem, 116 kártya; minden kártya létező képponthoz tartozik, és egy képpont sem üres', () => {
  assert.equal(Object.keys(cards).length, 13);
  const all = Object.values(cards).flatMap((r) => Object.values(r).flat());
  assert.equal(all.length, 116); assert.equal(new Set(all.map((c) => c.id)).size, 116);
  for (const [id, r] of Object.entries(cards)) assert.deepEqual(Object.keys(r).sort(), rooms.find((x) => x.id === id).hotspots.map((h) => h.id).sort());
});
test('minden teremhez készül nyom és megoldható, egyértelmű kurátori feladat', () => {
  for (const [id, r] of Object.entries(cards)) {
    const room = rooms.find((x) => x.id === id);
    for (let i = 0; i < 40; i++) {
      const c = makeClue(room, r, []); assert.ok(r[c.spot].some((x) => x.id === c.id && !x.nofind)); assert.ok(c.text.replace(/…/g, '').length > 30, c.text);
      const t = curatorTask(Object.values(r).flat()); assert.equal(new Set(t.pairs.map((p) => p[0])).size, 4); assert.equal(new Set(t.pairs.map((p) => p[1])).size, 4);
      assert.ok(checkTask(t, Object.fromEntries(t.pairs)).ok);
    }
  }
});
test('a nyom nem árulja el a címet; a haladás diákonként külön, sérült mentés nem okoz hibát', () => {
  assert.equal(maskClue('Periklész az athéni demokrácia vezetője.', 'Periklész mellszobra'), '… az athéni demokrácia vezetője.');
  addProg('a', 'seen', ['x', 'x', 'y']); assert.deepEqual(readProg('a').seen, ['x', 'y']); assert.deepEqual(readProg('b').seen, []);
  m.set(`${KEY}a`, '{hibás'); assert.deepEqual(readProg('a').seen, []);
});
