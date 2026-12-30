// Várfoglaló: a három térkép, a szabályok, a kérdéskészlet és az osztálymód állapotlépései.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as R from '../src/varfoglalo/szabaly.js'; import * as O from '../src/varfoglalo/osztaly.js';
const json = (f) => JSON.parse(readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8')); const MAP = Object.fromEntries(['magyar', 'europa', 'vilag'].map((m) => [m, json(`map/varfoglalo/${m}.json`)]));
const mag = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const jat = (n, tip = 'ember') => R.HAZAK.slice(0, n).map(([nev, jel, szin]) => ({ nev, jel, szin, tip, lv: 2 }));
for (const [id, M] of Object.entries(MAP)) {
  test(`${id}: a térkép összefüggő, a szomszédság kölcsönös, minden területnek van neve, helye és régiója`, () => {
    const T = Object.fromEntries(M.tiles.map((t) => [t.id, t])); assert.ok(M.tiles.length >= 20 && M.tiles.length <= 40); assert.equal(new Set(M.tiles.map((t) => t.name)).size, M.tiles.length);
    for (const t of M.tiles) { assert.ok(t.d.startsWith('M') && t.nb.length > 0, t.name); assert.ok(t.x > 0 && t.x < M.w && t.y > 0 && t.y < M.h, t.name); assert.ok(M.zones[t.z], t.name); for (const n of t.nb) assert.ok(T[n].nb.includes(t.id), `${t.name}–${T[n].name}`); }
    assert.equal(Object.keys(R.tavok(M, M.tiles[0].id)).length, M.tiles.length); for (const [z, v] of Object.entries(M.zones)) assert.ok(v.bonus >= 2 && M.tiles.some((t) => t.z === z));
  });
  test(`${id}: száz egyéni hadjárat végigmegy, a tudás dönt`, () => {
    const r = mag(7); const nyer = (acc) => { let w = 0; for (let i = 0; i < 100; i++) { let S = R.ujJatek(M, [{ ...jat(1)[0], tip: 'en' }, ...jat(2, 'gep')], 5, r); let k = 0; let ved = 0; while (!R.vege(M, S)) { assert.ok(++k < 20); for (let p = 0; p < 3; p++) { if (!R.el(S, p)) continue; const n0 = Object.values(S.t).reduce((a, x) => a + x[1], 0); const u = R.utanpotlas(M, S, p); S = R.eloszt(M, S, p, u, r); assert.equal(Object.values(S.t).reduce((a, x) => a + x[1], 0), n0 + u); for (let a = 0; a < 2; a++) { const c = R.legjobb(M, S, p, r); if (!c) break; let jo = r() < (p ? 0.7 : acc); if (p && S.t[c.id][0] === 0 && ved !== S.kor) { ved = S.kor; if (r() < acc) jo = false; } S = R.ostrom(M, S, p, c.id, jo).S; if (!jo) break; } } S = { ...S, kor: S.kor + 1 }; assert.ok(Object.values(S.t).every(([, n]) => n >= 1)); assert.ok(R.el(S, 0)); } if (R.rangsor(M, S)[0].p === 0) w++; } return w; };
    const gyenge = nyer(0.35); const eros = nyer(0.95); assert.ok(eros > 75 && gyenge < 35, `${gyenge} és ${eros}`);
  });
  test(`${id}: 2–8 csapatos osztályhadjárat végigmegy, és van győztes`, () => {
    const r = mag(11); for (let n = 2; n <= 8; n++) { let S = R.ujJatek(M, jat(n), 12, r); assert.equal(new Set(Object.keys(S.var)).size, n); while (!R.vege(M, S)) { const v = {}; const a = {}; for (let p = 0; p < n; p++) { v[p] = R.legjobb(M, S, p, r)?.id ?? null; a[p] = r(); } S = R.kozosKor(M, S, v, a, r).S; for (let p = 0; p < n; p++) assert.ok(R.el(S, p), 'diákcsapat nem eshet ki'); } assert.ok(R.rangsor(M, S)[0].pont > 0); }
  });
}
test('ostrom: jó válasz foglal vagy gyengít, rossz válasz a támadót gyengíti', () => {
  const M = MAP.magyar; const a = M.tiles[0]; const b = a.nb[0]; const alap = (A, D, q = 1) => ({ jat: jat(3, 'gep'), t: { ...Object.fromEntries(M.tiles.map((t) => [t.id, [2, 1]])), [a.id]: [0, A], [b]: [q, D] }, var: {}, kor: 1, korok: 5 });
  let o = R.ostrom(M, alap(5, 3), 0, b, true); assert.deepEqual([o.tort.mi, o.S.t[b], o.S.t[a.id]], ['foglalt', [0, 3], [0, 1]]); o = R.ostrom(M, alap(3, 6), 0, b, true); assert.deepEqual([o.tort.mi, o.S.t[b]], ['gyengult', [1, 4]]);
  o = R.ostrom(M, alap(5, 3), 0, b, false); assert.deepEqual([o.tort.mi, o.S.t[a.id], o.S.t[b]], ['visszavert', [0, 3], [1, 3]]); const tav = M.tiles.find((t) => !a.nb.includes(t.id) && t.id !== a.id).id; assert.equal(R.ostrom(M, alap(9, 1), 0, tav, true).tort, null); // csak szomszédos terület támadható
  const S = alap(9, 2); S.jat[1].tip = 'ember'; o = R.ostrom(M, S, 0, b, true); assert.equal(o.tort.mi, 'utolso'); assert.equal(o.S.t[b][0], 1);
});
test('pontozás: terület, teljes régió, elfoglalt főváros, 60%-os győzelem', () => {
  const M = MAP.europa; const S = R.ujJatek(M, jat(2), 5, mag(3)); const z = 'koz'; const v = Object.keys(S.var).find((x) => S.var[x] === 1); for (const t of M.tiles) if (t.z === z) S.t[t.id] = [0, 1]; S.t[v] = [0, 1]; const db = R.ove(S, 0).length;
  assert.equal(R.pont(M, S, 0), db * 10 + R.regiok(M, S, 0).reduce((a, x) => a + M.zones[x].bonus * 10, 0) + 20); assert.ok(R.regiok(M, S, 0).includes(z)); for (const t of M.tiles.slice(0, 17)) S.t[t.id] = [0, 1]; S.t[M.tiles[27].id] = [1, 1]; assert.equal(R.vege(M, S), 'elsopro');
});
test('kérdések: minden térképhez és szinthez bőven van ismétlődés nélküli, történelem', async () => {
  const src = readFileSync(new URL('../src/varfoglalo/kerdes.js', import.meta.url), 'utf8'); const lex = json('data/lexika.json').filter((i) => i.s === 'tortenelem'); const L = (n) => [...src.match(new RegExp(`const ${n} = \\[(.*?)\\];`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  for (const n of ['MAGYAR', 'EUROPA', 'VILAG']) { for (const t of L(n)) assert.ok(lex.some((i) => i.tm === t), t); assert.ok(lex.filter((i) => L(n).includes(i.tm) && i.l === 'kozep').length > 150, n); } assert.match(src, /i\.s === 'tortenelem'/);
});
test('osztálymód: belépés, egyenletes csapatok, szavazás, válasz, eredmény, vége', () => {
  const M = MAP.magyar; let A = { kod: '91234', kezdve: 0, terkep: 'magyar', S: R.ujJatek(M, jat(3), 2, mag(5)), mp: { cel: 20, kerdes: 35, eredmeny: 14 }, faz: 'lobbi', diak: {}, ban: [], szav: {}, val: {}, k: null, vege: null, maradt: null };
  const u = (n, x = {}) => ({ id: `titok-${n}-000`, pid: `nyilt-${n}-000`, nev: `D${n}`, ...x }); const be = (x, t = 1) => { const r = O.befogad(M, A, x, t); A = r.A; return r.valasz; };
  for (let i = 0; i < 4; i++) assert.equal(be(u(i, { be: true })).ok, true); assert.deepEqual([0, 1, 2].map((p) => O.itt(A, p, 2).length), [2, 1, 1]); assert.match(be({ ...u(9), nev: 'd1' }).hiba, /foglalt/);
  A = O.indul(A, 0); const c = R.celok(M, A.S, 0); assert.equal(A.faz, 'cel'); be(u(0, { kor: 1, cel: c[1].id })); be(u(3, { kor: 1, cel: 'nincs' })); assert.equal(O.csapatCel(A, 0), c[1].id); assert.ok(!O.keszen(A, 2));
  const k = { ask: 'a', prompt: 'p', options: ['x', 'y', 'z', 'w'], correct: 'y', item: { id: 1, c: 'fogalom', t: 'y', x: 'm' } }; A = O.lep(M, A, k, undefined, 1000); assert.ok(!JSON.stringify(O.jelzes(A, 1000)).includes('correct')); // a jó válasz nem megy ki idő előtt
  be(u(0, { kor: 1, val: 1 })); be(u(0, { kor: 1, val: 2 })); be(u(1, { kor: 1, val: 0 })); be(u(2, { kor: 2, val: 1 })); assert.deepEqual([O.arany(A, 0), O.arany(A, 1), O.arany(A, 2)], [1, 0, null]);
  A = O.lep(M, A, null, undefined, 2000, mag(5)); assert.equal(A.faz, 'eredmeny'); assert.equal(A.S.t[c[1].id][0], 0); assert.equal(O.jelzes(A, 2000).k.correct, 'y'); assert.ok(!JSON.stringify(O.jelzes(A, 2000)).includes('titok-'));
  A = O.lep(M, A, null, undefined, 3000); assert.equal(A.faz, 'cel'); A = O.szunet(A, true, 4000); assert.equal(O.hatra(A, 99000), 19); A = O.szunet(A, false, 99000); assert.equal(O.hatra(A, 100000), 18); A = O.lep(M, A, k); A = O.lep(M, A, null); A = O.lep(M, A, null); assert.equal(A.faz, 'vege');
});
test('a válasz eltakarása nem vág bele más szavakba, de a választ ragozva is elrejti', () => {
  const s = readFileSync(new URL('../src/games/pool.js', import.meta.url), 'utf8'); const i = s.indexOf('export function mask'); const mask = new Function(`${s.slice(i, s.indexOf('\n}\n', i) + 2).replace('export ', '')}; return mask`)();
  assert.equal(mask('Mao később a Szovjetunióval is szembekerült.', 'Mao Ce-tung'), '▒▒▒ később a Szovjetunióval is szembekerült.');
  assert.equal(mask('Az adót a király szedte, a támadóknak nem járt.', 'adó'), 'Az ▒▒▒ a király szedte, a támadóknak nem járt.');
  assert.ok(!/jobbágy/i.test(mask('A jobbágyok terhei nőttek, a jobbágytelek kisebb lett.', 'jobbágy')));
});
test('minden terület teljes egészében a térkép képén belül van (Európán csak Oroszország fut ki kelet felé)', () => {
  for (const [id, M] of Object.entries(MAP)) for (const t of M.tiles) { if (id === 'europa' && t.id === 'rus') continue;
    for (const [, x, y] of t.d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)) assert.ok(+x >= -1 && +x <= M.w + 1 && +y >= -1 && +y <= M.h + 1, `${id}: ${t.name}`); }
});
