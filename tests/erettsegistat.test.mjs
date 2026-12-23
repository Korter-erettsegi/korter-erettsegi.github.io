import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VIZSGAFELADATOK as V } from '../src/data/erettsegiStat.js';
import { elorejelzes, lapKulcs, szur, visszameres } from '../src/erettsegiMotor.js';

const temak = JSON.parse(readFileSync(new URL('../src/data/temak.json', import.meta.url)));
const A = [...temak.filter((t) => t.key[0] === 'T').flatMap((t) => t.icons.map((i) => i.num)), 'P'];

test('minden feladatlap teljes, és minden feladat létező altémához tartozik', () => {
  for (const [szint, n] of [['kozep', 16], ['emelt', 18]]) for (const idoszak of ['tavasz', 'osz']) for (let ev = 2017; ev <= 2026; ev += 1) assert.equal(szur(V, { szint, idoszak }).filter((x) => x.ev === ev).length, n);
  assert.deepEqual([...new Set(V.map((x) => x.al))].filter((a) => !A.includes(a)), []);
});

test('az előrejelzés arányai 100%-ot adnak, az esély 0 és 1 közé esik', () => {
  for (const szint of ['kozep', 'emelt']) for (const resz of ['feladat', 'essze', 'mind']) {
    const j = elorejelzes(V, A, { szint, resz, cel: { ev: 2027, idoszak: 'tavasz' } });
    assert.equal(j.length, A.length);
    assert.ok(Math.abs(j.reduce((s, x) => s + x.arany, 0) - 1) < 1e-9);
    assert.ok(j.every((x) => x.esely > 0 && x.esely < 1));
  }
});

test('a visszamérés nem lát a jövőbe', () => {
  const cel = { ev: 2022, idoszak: 'tavasz' };
  const mult = V.filter((x) => lapKulcs(x) < lapKulcs(cel));
  assert.deepEqual(elorejelzes(V, A, { szint: 'kozep', cel }), elorejelzes(mult, A, { szint: 'kozep', cel }));
  assert.ok(visszameres(V, A, { szint: 'emelt' }).talalat > 0.227);
});
