// Szabadulószoba – szabálytesztek. Futtatás: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkTask, ready } from '../src/escape/check.js';
import { ROOM_1848 as R } from '../src/escape/rooms.js';
import { signature, validSave, writeSave, readSave, clearSave, resumeState, claimAward } from '../src/escape/save.js';

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
globalThis.window = { localStorage: mem(), sessionStorage: mem() };
const right = (t) => ({ order: () => t.items, reconstruct: () => t.items, choice: () => t.answer, multi: () => t.answers, match: () => Object.fromEntries(t.pairs), sort: () => Object.fromEntries(t.items.map((i, k) => [k, i.g])), truefalse: () => Object.fromEntries(t.items.map((i, k) => [k, i.t])), code: () => t.answers[0] })[t.type]();
const state = () => ({ per: Object.fromEntries(R.objects.map((o) => [o.id, { solved: false, wrong: 0, hints: 0 }])), started: 1000, limit: 1500000, paused: 0, phase: 'play', exit: {}, exitDone: false });

test('a mintaszoba minden megoldása helyes, a függőségi lánc végigjárható', () => {
  for (const o of R.objects) { assert.ok(ready(o.task, right(o.task)), o.id); assert.ok(checkTask(o.task, right(o.task)).ok, o.id); }
  const done = new Set(); let go = true;
  while (go) { go = false; for (const o of R.objects) if (!done.has(o.id) && o.requires.every((r) => done.has(r))) { done.add(o.id); go = true; } }
  assert.equal(done.size, 7);
  assert.equal(R.objects.filter((o) => o.role === 'alap').length, 5);
  assert.deepEqual(R.objects.find((o) => o.role === 'ajto').requires, ['lada']);
  assert.equal([...R.objects.map((o) => o.clue).join('')].sort().join(''), [...'SAJTÓ'].sort().join(''));
});
test('csoportosítás és széttépett irat: hibás és hiányos válasz', () => {
  const s = { type: 'sort', groups: ['A', 'B'], items: [{ s: 'x', g: 0 }, { s: 'y', g: 1 }] };
  assert.equal(ready(s, { 0: 0 }), false); assert.deepEqual(checkTask(s, { 0: 0, 1: 0 }), { ok: false, bad: 1 });
  const r = { type: 'reconstruct', items: ['a', 'b', 'c'] };
  assert.equal(ready(r, ['a']), false); assert.equal(checkTask(r, ['b', 'a', 'c']).ok, false); assert.ok(checkTask(r, ['a', 'b', 'c']).ok);
});
test('mentés: visszatölthető, diákonként külön, más mentéshez nem nyúl', () => {
  window.localStorage.setItem('kortar-student', 'érintetlen');
  assert.ok(writeSave(R, 'd1', { st: state(), ans: {}, setup: { mode: 'egyeni' }, elapsed: 60000 }));
  assert.equal(readSave(R, 'd2'), null);
  const s = resumeState(readSave(R, 'd1'), 500000);
  assert.equal(500000 - s.started - s.paused, 60000);
  clearSave(R, 'd1'); assert.equal(readSave(R, 'd1'), null);
  assert.equal(window.localStorage.getItem('kortar-student'), 'érintetlen');
});
test('mentés: sérült, túl nagy vagy megváltozott szobához tartozó adat nem töltődik be', () => {
  const key = 'korter.interactive.v1:szoba:d1:minta-1848';
  for (const bad of ['{', 'null', '[]', '{"v":1}', 'x'.repeat(200001)]) { window.localStorage.setItem(key, bad); assert.equal(readSave(R, 'd1'), null); }
  const ok = { v: 1, sig: signature(R), elapsed: 5, st: state(), ans: {}, setup: {} };
  assert.ok(validSave(ok, R));
  assert.equal(validSave({ ...ok, st: { ...ok.st, phase: 'won' } }, R), false);
  assert.equal(validSave(ok, { ...R, objects: R.objects.slice(1) }), false);
});
test('jutalom: ugyanazért a tárgyért diákonként egyszer', () => {
  assert.equal(claimAward(R, 'd1', 'naplo'), true); assert.equal(claimAward(R, 'd1', 'naplo'), false);
  assert.equal(claimAward(R, 'd1', 'ora'), true); assert.equal(claimAward(R, 'd2', 'naplo'), true);
});
