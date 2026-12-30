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
  const q = SZINTFELMERO.foldrajz.emelt.find((x) => /két maximumot/.test(x.forras?.szoveg));
  assert.equal(q.valaszok[q.helyes], 'Egyenlítői');
});

test('a jó válasz a hosszából nem található ki', () => {
  for (const [s, szintek] of Object.entries(SZINTFELMERO)) for (const [sz, bank] of Object.entries(szintek)) {
    let hosszu = 0; let rovid = 0;
    for (const q of bank) {
      const jo = q.valaszok[q.helyes].length;
      const rossz = q.valaszok.filter((_, i) => i !== q.helyes).map((v) => v.length);
      if (jo > Math.max(...rossz)) hosszu += 1;
      if (jo < Math.min(...rossz)) rovid += 1;
      const mind = [jo, ...rossz];
      if (Math.max(...mind) > 35) assert.ok(Math.max(...mind) / Math.min(...mind) < 1.5, `eltérő hosszúságú válaszok: ${q.kerdes}`);
    }
    assert.ok(hosszu <= 8 && rovid <= 8, `${s} ${sz}: leghosszabb ${hosszu}, legrövidebb ${rovid}`);
  }
});

test('minden forráselemző és térképes kérdéshez tartozik forrás vagy leírás', () => {
  for (const szintek of Object.values(SZINTFELMERO)) for (const bank of Object.values(szintek)) for (const q of bank) {
    if (q.tipus === 'összefüggés') continue;
    assert.ok(q.forras?.szoveg.length > 60, q.kerdes);
    if (q.tipus === 'forráselemzés') assert.ok(q.forras.hely, q.kerdes);
  }
});
