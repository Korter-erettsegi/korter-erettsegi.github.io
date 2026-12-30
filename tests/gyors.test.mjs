// Gyors játék, tudáspont, hibalista, a hős jelzései és a 40 perces osztálymód: a szabályok, amelyekre a felület épít.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const t = new Map(); globalThis.localStorage = { getItem: (k) => t.get(k) ?? null, setItem: (k, v) => t.set(k, String(v)), removeItem: (k) => t.delete(k) };
const { JATEK } = await import('../src/games/adat.js'); const T = await import('../src/games/tudas.js'); const H = await import('../src/games/hosJel.js'); const O = await import('../src/games/ora40.js');
const be = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const bej = (k, x = {}) => ({ k, kerdes: k, jo: 'jó', opts: ['jó', 'rossz'], ...x });

test('minden játékkártyának van ideje, nehézsége és létező gyors útvonala', () => {
  const app = be('App.jsx'); const hub = be('pages/Hub.jsx'); const l = Object.entries(JATEK); assert.equal(l.length, 17);
  for (const [ut, j] of l) {
    assert.ok(hub.includes(`'${ut}'`) || hub.includes(`"${ut}"`), `nincs a kártyák között: ${ut}`);
    assert.ok(j.gyorsPerc >= 1 && j.gyorsPerc <= 6, `${ut}: a gyors menet pár perc`); assert.ok([1, 2, 3].includes(j.nehez), ut); assert.ok(j.teljes, ut);
    const gy = j.gyors.split('?')[0].split('/')[1]; assert.ok(app.includes(`"/${gy}`) || app.includes(`'/${gy}`), `nincs útvonal: ${j.gyors}`);
    assert.ok(/gyors=1/.test(j.gyors) || j.gyors.startsWith('/gyors/'), j.gyors);
  }
});
test('a pont a tudásért és a javulásért jár', () => {
  const log = [...Array(4).fill({ ok: true }), { ok: true, javitott: true }]; const e = T.elszamol(log, 0.5);
  assert.deepEqual(e.sorok.map((x) => x.pont), [50, 10, 20, 10]); assert.equal(e.pont, e.sorok.reduce((a, x) => a + x.pont, 0));
  assert.equal(T.elszamol([{ ok: false }]).pont, 0); assert.ok(e.sorok.every((x) => x.miert));
  assert.doesNotMatch(be('pages/Porgeto.jsx'), /gyorsasági|speed/i);
});
test('a javítás pontja kérdésenként naponta egyszer jár', () => {
  let s = { q: {}, menet: {}, pont: 0 }; const lep = (ok, nap) => { const r = T.jegyez(s, ok, bej('a'), nap); s = r.s; return r.javitott; };
  assert.equal(lep(true, 'n1'), false); lep(false, 'n1'); assert.equal(lep(true, 'n1'), true); lep(false, 'n1'); assert.equal(lep(true, 'n1'), false); lep(false, 'n2'); assert.equal(lep(true, 'n2'), true);
});
test('a hibalistára csak a még ki nem javított kérdés kerül, és gyakorolható', () => {
  let s = { q: {}, menet: {}, pont: 0 }; for (const [k, ok] of [['a', false], ['b', false], ['b', true], ['c', true]]) s = T.jegyez(s, ok, bej(k)).s;
  const h = T.hibak(s); assert.deepEqual(h.map((x) => x.k), ['a']); assert.ok(T.gyakorolhato(h[0])); assert.ok(!T.gyakorolhato({ kerdes: 'x' }));
});
test('a célzott ismétlés pontja jóváíródik, a pontossági mutató nem változik', () => {
  const r = T.jovair({ q: {}, menet: { p: { a: 0.5 } }, pont: 40 }, [{ ok: false }, { ok: true, javitott: true }, { ok: true, javitott: true }]);
  assert.equal(r.pont, 40); assert.equal(r.s.pont, 80); assert.equal(r.s.menet.p.a, 0.5); assert.deepEqual([4, 5, 12, 50].map(T.nevelo), ['a', 'az', 'a', 'az']);
});
test('az új menetbe legfeljebb két régi hiba kerül előre', () => {
  const items = Array.from({ length: 30 }, (_, i) => ({ id: i, c: i % 2 ? 'fogalom' : 'évszám', t: `t${i}`, x: 'x' })); let s = { q: {}, menet: {}, pont: 0 };
  for (const i of items.slice(0, 5)) s = T.jegyez(s, false, T.elemBej(i, '', i.t, null)).s;
  const l = T.sorsol(items, 8, s, (x) => [...x]); assert.equal(l.length, 8); assert.equal(l.filter((i) => i.id < 5).length, 2); assert.equal(new Set(l.map((i) => i.id)).size, 8);
});
test('a hős minden válaszra egyszer reagál, és megkülönbözteti a jót, a hibát és a javítást', () => {
  H.kiJatszik('proba'); H.hosIndul(); H.hosValasz(true, 'x'); assert.equal(H.allapot().hang, 'jo'); H.hosNaplo(true); assert.equal(H.allapot().n, 1);
  H.hosNaplo(false); assert.equal(H.allapot().hang, 'rossz'); assert.equal(H.allapot().n, 2);
  T.ment('proba', T.jegyez(T.betolt('proba'), false, bej('y')).s); H.hosValasz(true, 'y'); assert.equal(H.allapot().hang, 'jav'); assert.match(H.allapot().uz, /\+20/);
  const n = H.allapot().n; H.hosTaps(true); H.hosTaps(true); assert.equal(H.allapot().n, n); // a jutalom ugyanazért a válaszért nem új reakció
  H.hosNaplo(true); H.hosNaplo(true); assert.match(H.allapot().uz, /Három egymás után/);
});
test('a hős értékelése a teljesítményhez igazodik', () => {
  assert.equal(H.ertekeles({ jo: 8, n: 8 }).cim, 'Hibátlan menet!'); const j = H.ertekeles({ jo: 5, n: 8, elozo: 0.3, hibak: 3 }); assert.equal(j.cim, 'Fejlődtél!'); assert.match(j.mondat, /Legutóbb 30%, most 63%/); assert.match(j.mondat, /3 kérdés maradt/);
  assert.equal(H.ertekeles({ jo: 1, n: 8, hibak: 7 }).cim, 'Ez most nehéz volt.');
});
test('játék közben az üzenet a hőshöz kerül, nem a játéktér fölé', () => { assert.equal(H.hosLatszik(), false); H.jelen(true); assert.equal(H.hosLatszik(), true); H.jelen(false); assert.match(be('hero.jsx'), /kind !== 'bad' && hosLatszik\(\)/); });
test('a hős szövegei elférnek a két sorban, és nincs bennük pontosvessző', () => { for (const [, x] of be('games/hosJel.js').matchAll(/uz: (?:[^'`]*)['`]([^'`]+)['`]/g)) { assert.ok(x.length <= 60, x); assert.ok(!x.includes(';'), x); } });
test('az osztálymód pontosan 40 perc, és minden szakasznak van ideje és leírása', () => {
  assert.equal(O.OSSZPERC, 40); assert.equal(O.FAZISOK.reduce((a, f) => a + f.perc, 0), 40); assert.ok(O.FAZISOK.every((f) => f.id && f.perc > 0 && f.mit)); assert.equal(new Set(O.FAZISOK.map((f) => f.id)).size, O.FAZISOK.length);
  assert.match(be('pages/Hub.jsx'), /\/osztalymod/);
});
const A = await import('../src/games/oraAllapot.js');
const tel = (n, x = {}) => ({ id: `titok-${n}-0000`, pid: `nyilt-${n}-0000`, nev: n, be: true, ...x });
test('osztálymód: belépés, foglalt név, idegen telefon és kizárás', () => {
  let S = A.ujOra({ cim: 't' }, '12345', 0); let r = A.befogad(S, tel('Anna'), 1); S = r.S; assert.equal(r.valasz.ok, true);
  r = A.befogad(S, tel('Bela', { nev: ' anna ' }), 2); assert.match(r.valasz.hiba, /foglalt/); assert.equal(Object.keys(r.S.diak).length, 1);
  r = A.befogad(S, { ...tel('Anna'), id: 'masik-telefon-1' }, 3); assert.equal(r.S, S); // más nem küldhet a nevében
  S = A.kizar(S, tel('Anna').pid); assert.equal(A.befogad(S, tel('Anna'), 4).S, S); assert.deepEqual(A.nezet(S, 5).diakok, []);
  assert.match(A.befogad(S, tel('Cili', { nev: '<>' }), 6).valasz.hiba, /becenevet/);
});
test('osztálymód: menetenként az első beküldés számít, jövőbeli és hibás adat nem', () => {
  let S = A.leptet(A.ujOra({}, '12345', 0), 1, 300, false, 0); const k = (m) => { S = A.befogad(S, tel('Anna', { menetek: m }), 1).S; };
  k([{ f: 1, jo: 3, ossz: 5, hibak: ['x', 'y'] }]); k([{ f: 1, jo: 5, ossz: 5, hibak: [] }, { f: 7, jo: 5, ossz: 5 }]);
  const n = A.nezet(S, 60000); assert.deepEqual(n.menetek.map((m) => [m.f, m.jo, m.ossz]), [[1, 3, 5]]); assert.deepEqual(n.hibak, [{ f: 1, k: 'x', n: 1 }, { f: 1, k: 'y', n: 1 }]); assert.equal(n.mp, 240);
  S = A.leptet(S, 2, 100, false, 0); k([{ f: 2, jo: 99, ossz: 500, hibak: 'rossz' }]); assert.deepEqual(A.nezet(S, 1).menetek[1], { d: tel('Anna').pid, f: 2, jo: 40, ossz: 40 });
  assert.deepEqual(A.jelzes(S, false, 1).megvan[tel('Anna').pid], [1, 2]); assert.equal(A.jelzes(S, false, 1).beall, undefined); assert.ok(!JSON.stringify(A.jelzes(S, true, 1)).includes('titok-'));
});
test('osztálymód: a szünet megállítja az időt, a 24 óránál régebbi óra lejár', () => {
  const S = A.leptet(A.ujOra({}, '1', 0), 0, 90, true, 0); assert.equal(A.nezet(S, 9e6).mp, 90); assert.equal(A.nezet(S, 0).szunet, true); assert.equal(A.lejart(S, A.NAP + 1), true); assert.match(A.ujKod(), /^\d{5}$/);
});
test('minden kódos osztályjáték ad belépő QR-kódot, a kód megmarad mellette', () => { for (const f of ['pages/OsztalyMod', 'pages/Tatar', 'pages/GameHost', 'pages/Arena', 'varfoglalo/Osztaly']) assert.match(be(`${f}.jsx`), /<BelepoQr url=/, f); assert.match(be('JoinLink.jsx'), /margin: 4/); });
