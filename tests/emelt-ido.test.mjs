// Az emelt szóbeli felelet 20 perces (hivatalos vizsgaleírás): az időbeosztás és a vázlat percei is ehhez igazodnak.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { EMELT_TETELEK as TETELEK } from '../src/emeltSzobeli.js';
const FAJLOK = ['src/pages/EmeltTetel.jsx', 'src/pages/EmeltSzobeli.jsx', 'src/pages/Oral.jsx'];
test('mind a 30 emelt témakör időbeosztása 20 perc, a kifejtés szakaszai kiadják a kifejtés idejét', () => {
  assert.equal(TETELEK.length, 30);
  for (const t of TETELEK) { const ossz = (l) => l.reduce((n, x) => n + x.perc, 0); assert.equal(ossz(t.idobeosztas), 20, t.id); assert.equal(ossz(t.targyalas), t.idobeosztas[1].perc, t.id); assert.ok(t.targyalas.every((s) => s.perc >= 1), t.id); }
});
test('az időzítő 20 perces, 15 perces felelet sehol nem maradt', () => {
  const s = readFileSync('src/pages/EmeltTetel.jsx', 'utf8'); assert.match(s, /FELELET_PERC = 20/); for (const f of FAJLOK) assert.doesNotMatch(readFileSync(f, 'utf8'), /15 perc/, f);
});
