import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SZINTFELMERO } from '../src/szintfelmeroKerdesek.js';
import { KERDES_TEMA, HETI_MAX, ajanlas, elemzes, hetiTerv, napPlusz, regiGyenge, helyiNap, tervNapja } from '../src/szintElemzes.js';

const J = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const TEMAK = J('../src/data/temak.json').map((t) => ({ key: t.key, subject: t.key[0] === 'F' ? 'foldrajz' : 'tortenelem', num: parseInt(t.title, 10), title: t.title.replace(/^\d+\.\s*/, ''), fullTitle: t.title, subs: t.icons.map((i) => ({ ...i, key: t.key })) }));
const temakOf = (s) => TEMAK.filter((t) => t.subject === s);
const altemak = readFileSync(new URL('../src/altemak.js', import.meta.url), 'utf8');
const kinalat = { feladatok: J('../public/fgy/tasks.json'), esszek: J('../public/data/esszek.json'), oh: { F01: [['x', 'OH']] } };
const mindenRossz = (s, sz) => Object.fromEntries(SZINTFELMERO[s][sz].map((q) => [q.kerdes, 0]));
const el = (s, sz, valaszok) => elemzes({ subject: s, szint: sz, valaszok, bank: SZINTFELMERO[s][sz], temak: temakOf(s) });

test('minden szintfelmérő kérdésnek van létező altémája és leckéje', () => {
  for (const s of ['tortenelem', 'foldrajz']) for (const sz of ['kozep', 'emelt']) {
    const hol = KERDES_TEMA[s][sz];
    assert.deepEqual(Object.keys(hol).sort(), SZINTFELMERO[s][sz].map((q) => q.kerdes).sort());
    for (const [id, lecke] of Object.values(hol)) {
      assert.ok(temakOf(s).some((t) => t.subs.some((x) => x.id === id)), id);
      const fej = lecke.split('.')[0]; // „11/V*” alakú minta is lehet
      assert.ok(altemak.includes(`'${lecke}'`) || altemak.includes(`'${fej}*'`), lecke);
    }
  }
});

test('elemzés: témánkénti pontok, kihagyott kérdés, gyenge pontok sorrendje', () => {
  const v = Object.fromEntries(SZINTFELMERO.tortenelem.kozep.map((q) => [q.kerdes, 1]));
  v['Mi volt a mohácsi csatavesztés legfontosabb következménye?'] = 0;
  v['Melyik város volt az ék alakú terület legfontosabb közigazgatási központja?'] = -1;
  v['Melyik évben lett Magyarország az Európai Unió tagja?'] = 0;
  const e = el('tortenelem', 'kozep', v);
  assert.equal(e.db, 24); assert.equal(e.jo, 21); assert.equal(e.kihagyva, 1);
  assert.equal(e.temankent.reduce((n, t) => n + t.db, 0), 24);
  assert.deepEqual(e.gyenge.map((g) => g.sub.id), ['T03_3', 'T07_1']);
  assert.equal(e.temankent.find((t) => t.tema.key === 'T07').allapot, 'gyenge');
});

test('heti terv: hét nap, minden napra feladat, legfeljebb öt gyenge pont', () => {
  for (const s of ['tortenelem', 'foldrajz']) for (const sz of ['kozep', 'emelt']) {
    const g = el(s, sz, mindenRossz(s, sz)).gyenge;
    for (let n = 0; n <= g.length; n += 1) {
      const t = hetiTerv({ gyenge: g.slice(0, n), szint: sz, subject: s, kinalat, vanHiba: n > 0 });
      assert.equal(t.length, 7);
      for (const nap of t) {
        assert.ok(nap.feladatok.length >= 1);
        assert.equal(new Set(nap.feladatok.map((f) => f.id)).size, nap.feladatok.length);
        for (const f of nap.feladatok) assert.ok(f.szoveg && (f.to || f.akcio) && !/undefined/.test(JSON.stringify(f)), JSON.stringify(f));
        assert.ok(nap.feladatok.reduce((x, f) => x + (f.perc || 0), 0) <= 75, nap.cim);
      }
      const szoveg = JSON.stringify(t);
      g.slice(0, Math.min(n, HETI_MAX)).forEach((x) => assert.ok(szoveg.includes(x.sub.id), x.sub.id));
    }
  }
});

test('középszinten csak középszintű esszé és feladat ajánlható', () => {
  for (const g of el('tortenelem', 'kozep', mindenRossz('tortenelem', 'kozep')).gyenge) {
    const a = ajanlas(g, 'kozep', kinalat);
    assert.ok(!a.essze || a.essze.level === 'kozep');
    assert.ok(a.feladatok.length, g.sub.id);
    a.feladatok.forEach((t) => assert.equal(t.sec, g.sub.num));
  }
});

test('a régi eredményből is készül terv, a dátumok helyi idő szerint', () => {
  const g = regiGyenge({ subject: 'tortenelem', szint: 'kozep', weak: ['Középkor', '4. Az újkor'], bank: SZINTFELMERO.tortenelem.kozep, temak: temakOf('tortenelem') });
  assert.deepEqual(g.map((x) => x.tema.key), ['T02', 'T04']);
  assert.equal(helyiNap(napPlusz('2026-12-29', 3)), '2027-01-01');
  assert.equal(tervNapja('2026-12-29', '2027-01-01'), 3);
  assert.equal(tervNapja('2026-12-01', '2026-12-30'), 7);
});
