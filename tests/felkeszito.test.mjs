// Érettségi felkészítő: minden hivatalos követelmény benne van, a beosztás a vizsgáig tart, a hivatkozások élnek.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { TEMAKOROK, SAVOK } from '../src/felkeszito/temak.js'; import { KOVETELMENY, LEXIKA_DB } from '../src/felkeszito/kovetelmeny.js';
import { ALTALANOS, LEPESEK, VIZSGA, VIZSGAMENET, beosztas, csoportokra, haladas, hetfo, kovetelmenyek, kulonbseg, naptar, plusz, szobeliTerv, tol, emeltTetelek } from '../src/felkeszito/terv.js';
import { TEMAKOROK_F, SAVOK_F } from '../src/felkeszito/temak-foldrajz.js'; import { KOVETELMENY_F, LEXIKA_DB_F } from '../src/felkeszito/kovetelmeny-foldrajz.js'; import { LAPCIM } from '../src/foldAtlasz.js'; import { celBont } from '../src/foldlabor.js';
import { HOVA } from '../src/felkeszito/sajat.js'; import { atlaszCel, TEMASOR } from '../src/toriatlasz.js';
const J = (f) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8')); const bes = J('besorolas'); const app = readFileSync('src/App.jsx', 'utf8');

test('a 43 altéma mindegyike pontosan egy témakörben van, így egy követelmény sem marad ki', () => {
  const alt = TEMAKOROK.flatMap((t) => t.alt); assert.deepEqual([...alt].sort(), bes.temak.filter((t) => t[3] === 't').map((t) => t[0]).sort()); assert.equal(new Set(TEMAKOROK.map((t) => t.id)).size, TEMAKOROK.length);
  const esszek = J('esszek').filter((e) => e.id.startsWith('e')); assert.deepEqual(KOVETELMENY.map((k) => [k[0], k[1], k[2]]), esszek.map((e) => [e.id, bes.esszek[e.id][0][0], e.level]));
  assert.equal(TEMAKOROK.reduce((n, t) => n + kovetelmenyek(t, 'emelt').length, 0), 113);
  for (const t of TEMAKOROK) { assert.ok(kovetelmenyek(t, 'kozep').length, t.id); assert.ok(kovetelmenyek(t, 'kozep').every((k) => k[2] === 'kozep')); assert.ok(SAVOK[t.sav] && t.lenyeg && t.e && t.k.length === 3, t.id); }
});
test('a szintek aránya a hivatalos dokumentum szerinti: 61 közép, 52 emelt', () => {
  assert.equal(KOVETELMENY.filter((k) => k[2] === 'kozep').length, 61); assert.equal(KOVETELMENY.find((k) => k[0] === 'e005')[2], 'emelt'); assert.equal(KOVETELMENY.find((k) => k[0] === 'e004')[3], 'A görög és a római építészet');
});
test('a lexika darabszáma a valódi adatból való', () => {
  const db = {}; for (const x of J('lexika')) if (x.s === 'tortenelem') { const a = bes.elemek[x.id][0][0]; db[a] ||= [0, 0]; db[a][x.l === 'emelt' ? 1 : 0] += 1; } assert.deepEqual(LEXIKA_DB, { ...LEXIKA_DB, ...db });
});
test('a térképek léteznek az atlaszban, a hivatkozott oldalak az alkalmazásban', () => {
  const van = new Set(TEMASOR.flatMap(([, l]) => l.map(([, id]) => id))); for (const t of TEMAKOROK) for (const x of t.terkep) { assert.ok(van.has(x), x); assert.ok(atlaszCel(x), x); }
  for (const u of Object.values(HOVA)) assert.ok(app.includes(`path="${u.split('?')[0]}"`), u); assert.ok(app.includes('path="/jatek/villam"')); for (const [, , h] of Object.values(ALTALANOS)) if (h) assert.ok(HOVA[h], h);
});
for (const szint of ['kozep', 'emelt']) for (const ritmus of [2, 3, 5]) test(`beosztás, ${szint}, heti ${ritmus} nap`, () => {
  for (let k = '2026-12-28'; k <= '2027-05-05'; k = plusz(k, 1)) {
    const t = beosztas({ kezdet: k, szint, ritmus }); const tan = t.hetek.filter((h) => h.tipus === 'tanulas').flatMap((h) => h.temak);
    assert.deepEqual([...tan, ...t.kimarad], TEMAKOROK.map((x) => x.id), k); assert.equal(t.hetek.at(-1).veg, VIZSGA.irasbeli);
    t.hetek.forEach((h, i) => { assert.equal(h.kezd, hetfo(h.kezd)); if (i) assert.equal(kulonbseg(t.hetek[i - 1].kezd, h.kezd), 7); });
    const napok = t.hetek.flatMap((h) => h.napok.map((n) => n.nap)); assert.deepEqual(napok, [...new Set(napok)].sort(), k); if (k <= '2027-05-03') assert.ok(napok[0] >= k, k); assert.ok(napok.every((n) => n <= VIZSGA.irasbeli));
    const tt = t.hetek.flatMap((h) => h.napok.flatMap((n) => n.teendok.map((x) => x.kulcs))); assert.equal(new Set(tt).size, tt.length); if (tan.length) assert.equal(tt.filter((x) => LEPESEK.some(([l]) => x.endsWith(`.${l}`) && !x.startsWith('het'))).length, tan.length * LEPESEK.length, k);
  }
});
test('január 4-től 14 tanuló, 3 ismétlő hét és a vizsgahét, hetente legfeljebb két témakör', () => {
  for (const szint of ['kozep', 'emelt']) { const h = beosztas({ szint }).hetek; assert.deepEqual(['tanulas', 'ismetles', 'vizsga'].map((x) => h.filter((y) => y.tipus === x).length), [14, 3, 1]); assert.ok(h.every((x) => x.tipus !== 'tanulas' || x.temak.length <= 2)); }
  assert.equal(tol('2027-03-29', '2027-04-04'), 'március 29. – április 4.');
});
test('újratervezéskor a kész témakör kimarad, a többi megmarad', () => {
  const keszek = TEMAKOROK.slice(0, 10).map((t) => t.id); const t = beosztas({ kezdet: '2027-03-20', keszek }); assert.deepEqual(t.hetek.filter((h) => h.tipus === 'tanulas').flatMap((h) => h.temak), TEMAKOROK.slice(10).map((x) => x.id));
  const mind = beosztas({ kezdet: '2027-02-01', keszek: TEMAKOROK.map((x) => x.id) }); assert.equal(mind.hetek.at(-1).veg, VIZSGA.irasbeli); assert.equal(mind.kimarad.length, 0);
  assert.deepEqual(csoportokra([1, 1, 1, 1], 2, (x) => x), [[1, 1], [1, 1]]); assert.equal(haladas({ 'allamok.lecke': true }).kesz, 1);
});
test('szóbeli: mind a 30 emelt témakör sorra kerül, és mindegyik kapcsolódik az írásbeli anyaghoz', () => {
  assert.deepEqual(szobeliTerv('emelt', bes.emelt).flatMap((h) => h.temak.map((x) => x[0])), bes.emelt.map((x) => x[0])); assert.deepEqual(szobeliTerv('kozep').flatMap((h) => h.temak), TEMAKOROK.map((t) => t.id));
  assert.equal(new Set(TEMAKOROK.flatMap((t) => emeltTetelek(t, bes.emelt).map((x) => x[0]))).size, 30);
});
test('naptárfájl: minden hét és a két vizsga, 75 bájtnál nem hosszabb sorokkal', () => {
  const s = naptar(beosztas({}), 'kozep', 'https://pelda.hu/#/felkeszito'); assert.equal(s.split('BEGIN:VEVENT').length - 1, 19); assert.ok(s.split('\r\n').every((x) => Buffer.byteLength(x) <= 75)); assert.match(s, /DTSTART;VALUE=DATE:20270505/);
});
test('a szövegekben megye áll, nincs pontosvessző', () => { const s = JSON.stringify([TEMAKOROK, KOVETELMENY, LEPESEK, ALTALANOS, VIZSGAMENET, TEMAKOROK_F, KOVETELMENY_F]); assert.doesNotMatch(s, /vármegy|;/i); });

// ---------- földrajz ----------
test('földrajz: a 48 altéma és mind a 647 követelmény benne van', () => {
  assert.deepEqual(TEMAKOROK_F.flatMap((t) => t.alt).sort(), bes.temak.filter((t) => t[3] === 'f').map((t) => t[0]).sort()); assert.equal(TEMAKOROK_F.length, 25);
  assert.deepEqual(['kozep', 'emelt'].map((s) => KOVETELMENY_F.filter((k) => k[2] === s).length), [412, 235]); assert.equal(TEMAKOROK_F.reduce((n, t) => n + kovetelmenyek(t, 'emelt').length, 0), 647);
  for (const t of TEMAKOROK_F) { assert.ok(kovetelmenyek(t, 'kozep').length, t.id); assert.ok(SAVOK_F[t.sav] && t.lenyeg && t.e && t.k.length === 3, t.id); assert.ok(t.lap.every((o) => LAPCIM[o]), t.id); for (const [, c] of t.labor) assert.ok(c === 'csillagaszat' || (celBont(c).id && (!c.includes('~') || celBont(c).src.includes('r='))), c); }
});
test('földrajz: a topográfiai nevek a saját kontinensüknél vannak', () => {
  const hol = (nev) => { const x = J('lexika').find((i) => i.s === 'foldrajz' && i.c === 'topográfia' && i.t === nev); return bes.elemek[x.id][0][0]; }; assert.equal(hol('Dél-Európa'), 'F08_1');
  const db = {}; for (const x of J('lexika')) if (x.s === 'foldrajz') { const a = bes.elemek[x.id][0][0]; db[a] ||= [0, 0]; db[a][x.l === 'emelt' ? 1 : 0] += 1; } assert.deepEqual(LEXIKA_DB_F, { ...LEXIKA_DB_F, ...db });
});
for (const szint of ['kozep', 'emelt']) test(`földrajz: beosztás május 13-ig, ${szint}`, () => {
  for (let k = '2026-12-28'; k <= '2027-05-13'; k = plusz(k, 1)) for (const ritmus of [2, 3, 5]) { const t = beosztas({ kezdet: k, szint, ritmus, targy: 'foldrajz' }); assert.deepEqual([...t.hetek.filter((h) => h.tipus === 'tanulas').flatMap((h) => h.temak), ...t.kimarad], TEMAKOROK_F.map((x) => x.id), k); assert.equal(t.hetek.at(-1).veg, '2027-05-13'); const n = t.hetek.flatMap((h) => h.napok.map((x) => x.nap)); assert.deepEqual(n, [...new Set(n)].sort(), k); }
  assert.deepEqual(szobeliTerv(szint, [], 'foldrajz').flatMap((h) => h.temak), TEMAKOROK_F.map((t) => t.id)); assert.match(naptar(beosztas({ targy: 'foldrajz' }), szint, 'x', 'foldrajz'), /DATE:20270513[\s\S]*Földrajz érettségi/);
});
