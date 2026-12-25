// A hat kézzel tervezett szabadulószoba: megoldható a motor ellenőrzőjével, a függőségek és a képek rendben vannak.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ROOMS_DESIGNED } from '../src/escape/rooms-designed.js';
import { ROOM_1848 } from '../src/escape/rooms.js';
import { checkTask } from '../src/escape/check.js';

const jo = (t) => {
  switch (t.type) {
    case 'order': case 'reconstruct': return [...t.items];
    case 'choice': return t.answer;
    case 'multi': return [...t.answers];
    case 'match': return Object.fromEntries(t.pairs);
    case 'sort': case 'truefalse': return Object.fromEntries(t.items.map((it, k) => [k, t.type === 'sort' ? it.g : it.t]));
    case 'code': return t.answers[0];
    default: return null;
  }
};

test('hat szoba, egyedi azonosítóval, az 1848-as mellett', () => {
  assert.equal(ROOMS_DESIGNED.length, 6);
  const ids = [ROOM_1848.id, ...ROOMS_DESIGNED.map((r) => r.id)];
  assert.equal(new Set(ids).size, ids.length);
});

for (const r of ROOMS_DESIGNED) {
  test(`${r.id}: megoldható, a láda kódja a bizonyítékokból jön`, () => {
    assert.ok(fs.existsSync(new URL(`../public/${r.bg}`, import.meta.url)), r.bg);
    const ids = new Set(r.objects.map((o) => o.id));
    assert.equal(r.objects.filter((o) => o.role === 'alap').length, 5);
    const lada = r.objects.find((o) => o.role === 'lada'); const ajto = r.objects.find((o) => o.role === 'ajto');
    assert.ok(lada && ajto);
    for (const o of r.objects) {
      o.requires.forEach((q) => assert.ok(ids.has(q), `${o.id} → ${q}`));
      assert.equal(o.hints.length, 3, `${o.id} segítség`);
      assert.ok(checkTask(o.task, jo(o.task)).ok, `${o.id} jó válasz`);
      if (o.task.type === 'code') assert.equal(checkTask(o.task, '0000000').ok, false, `${o.id} rossz kód`);
    }
    assert.equal(r.exit.length, 3);
    r.exit.forEach((q) => assert.ok(q.o[q.a], 'kilépő helyes válasz'));
  });
}
