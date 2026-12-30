import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ajanlatok, ervenyes, korszakok, MIN, szur, temak, TIPUSOK, URES } from '../src/games/villam.js';
const L = JSON.parse(readFileSync(new URL('../public/data/lexika.json', import.meta.url))).filter((i) => i.s === 'tortenelem');
test('a szűrő csak a választott korszak, témakör és típus elemeit adja', () => {
  for (const korszak of korszakok(L)) for (const [tipus] of TIPUSOK) for (const i of szur(L, { korszak, tema: '', tipus })) { assert.equal(i.tk, korszak); if (tipus) assert.equal(i.c, tipus); }
  assert.equal(szur(L, URES).length, L.length); assert.ok(korszakok(L).length >= 7);
});
test('minden kevés kérdéses párosításhoz van elég kérdést adó bővítés, és az tényleg elég', () => {
  let kevés = 0; const T = temak(L, '').flatMap(([, t]) => t);
  for (const korszak of ['', ...korszakok(L)]) for (const tema of ['', ...T]) for (const [tipus] of TIPUSOK) { const v = { korszak, tema, tipus }; if (szur(L, v).length >= MIN) continue; kevés++; const a = ajanlatok(L, v); assert.ok(a.length, JSON.stringify(v)); for (const x of a) assert.ok(szur(L, x.v).length === x.n && x.n >= MIN); }
  assert.ok(kevés > 50);
});
test('a mentett, már nem létező választás vegyesre áll, a választott korszak témái elöl vannak', () => {
  assert.deepEqual(ervenyes(L, { korszak: 'nincs', tema: 'nincs', tipus: 'x' }), URES); assert.deepEqual(ervenyes(L, null), URES);
  const k = korszakok(L)[3]; assert.equal(temak(L, k)[0][0], k);
});
