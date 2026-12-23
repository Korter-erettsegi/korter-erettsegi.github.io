import test from 'node:test';
import assert from 'node:assert/strict';
import { SZINTFELMERO } from '../src/szintfelmeroKerdesek.js';

test('tantárgyanként és szintenként 24 ép kérdés', () => {
  for (const s of ['tortenelem', 'foldrajz']) for (const sz of ['kozep', 'emelt']) {
    const bank = SZINTFELMERO[s][sz];
    assert.equal(bank.length, 24, `${s} ${sz}`);
    assert.equal(new Set(bank.map((q) => q.kerdes)).size, 24);
    for (const q of bank) {
      assert.equal(new Set(q.valaszok).size, 4, q.kerdes);
      assert.ok(q.valaszok[q.helyes] && q.magyarazat && q.tk, q.kerdes);
    }
  }
});

test('két csapadékmaximum és egész évi meleg: egyenlítői éghajlat', () => {
  const q = SZINTFELMERO.foldrajz.emelt.find((x) => /két maximumot/.test(x.kerdes));
  assert.equal(q.valaszok[q.helyes], 'Egyenlítői');
});
