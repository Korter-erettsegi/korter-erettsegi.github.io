import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES, SITES } from '../src/nyomozas/data.js';
import { judge, cleanCase, cleanSite, layerTask, sortTask } from '../src/nyomozas/rules.js';
import { checkTask } from '../src/escape/check.js';

test('minden ügyben hat nyom van, pontosan három jó, és mindegyikhez jár indoklás', () => {
  for (const c of CASES) {
    assert.equal(c.clues.length, 6); const good = c.clues.flatMap((k, i) => (k.ok ? [i] : [])); assert.equal(good.length, 3);
    assert.ok(c.clues.every((k) => k.t && k.x && k.why));
    assert.ok(judge(c, good).ok); const w = c.clues.findIndex((k) => !k.ok);
    assert.deepEqual(judge(c, [good[0], good[1], w]), { ok: false, good: 2, wrong: w });
  }
});
test('minden lelőhely végigjátszható, a leletek kérdései egyértelműek', () => {
  for (const s of SITES) {
    assert.equal(s.finds.length, 6);
    for (const f of s.finds) { assert.equal(f.no.length, 2); assert.equal(new Set([f.ok, ...f.no.map((x) => x[0])]).size, 3); assert.ok(f.no.every((x) => x[1])); assert.ok(f.g == null || s.groups[f.g]); }
    assert.ok(s.groups.every((_, g) => s.finds.some((f) => f.g === g)));
    const l = layerTask(s); assert.ok(checkTask(l, l.items).ok); assert.equal(new Set(l.items).size, l.items.length);
    const t = sortTask(s); assert.ok(checkTask(t, Object.fromEntries(t.items.map((i, k) => [k, i.g]))).ok);
  }
});
test('sérült mentésből is ép állapot lesz, lépés nem ugorható át', () => {
  for (const bad of [null, [], 'x', { read: 'a', picked: [99, -1, 'b'], done: 'igen' }]) assert.deepEqual(cleanCase(bad, CASES[0]), { read: [], picked: [], tries: 0, done: false });
  const s = cleanSite({ solved: [0], layers: true, done: true }, SITES[0]); assert.equal(s.layers, false); assert.equal(s.done, false);
});
