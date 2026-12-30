import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mondatok, pontok, idezet, kiosztas, terkepSor, idorend, kviz, szures, nevKulcs, okPar, potKviz } from '../src/oradia/valogat.js';
import { diak, kiemel, STILUS } from '../src/oradia/deck.js';

const K = JSON.parse(fs.readFileSync(new URL('../public/data/diakepek.json', import.meta.url)));
const lex = JSON.parse(fs.readFileSync(new URL('../public/data/lexika.json', import.meta.url)));
const C = new URL('../public/data/cornell/', import.meta.url);

test('a mondatok nem törnek el rövidítésnél, sorszámnál, évszámnál', () => {
  assert.deepEqual(mondatok('Kr. e. 480-ban győztek. I. Lajos király volt. Az 1456. július 22-i csata döntő.'), ['Kr. e. 480-ban győztek.', 'I. Lajos király volt.', 'Az 1456. július 22-i csata döntő.']);
});
test('a diapontok rövidek, középszinten az emelt rész kimarad', () => {
  const n = ['Emelt szint: a honorbirtok tisztséggel járt.', 'Az első mondat. A második mondat.'];
  assert.equal(pontok(n, { level: 'kozep' }).length, 1); assert.equal(pontok(n)[1].t, 'A honorbirtok tisztséggel járt.');
  assert.ok(pontok([`${'nagyon hosszú szöveg '.repeat(20)}.`])[0].t.length <= 161);
});
test('az idézet egész mondatokból áll, a kihagyást jelöli, a forrásmegjelölést leválasztja', () => {
  const q = idezet(`„${'Ez egy mondat a forrásból. '.repeat(60)}”\n\n(Szerző: Mű, 1342)`, 300);
  assert.ok(q.vagott && q.text.length < 340 && /\[…\]”$/.test(q.text)); assert.equal(q.cite, '(Szerző: Mű, 1342)');
});
test('több idézetből álló forrásnál a megjelölés az idézett részé', () => {
  const q = idezet('„Első szöveg.”\n(Periklész, Kr. e. 5. sz.)\n„Második.”\n(Arisztotelész)'); assert.equal(q.cite, '(Periklész, Kr. e. 5. sz.)'); assert.equal(q.text, '„Első szöveg.”'); assert.match(q.full, /Arisztotelész/);
});
test('minden kép a hozzá illő részhez kerül, és csak egyszer', () => {
  const r = [{ cue: 'Bányászat', notes: ['A bányászok aranyat termeltek ki.'] }, { cue: 'Visegrádi királytalálkozó', notes: ['Visegrádon tárgyaltak.'] }];
  const k = [{ id: 'a', cim: 'A visegrádi vár romja', kerdes: '', fajta: 'kep' }, { id: 'b', cim: 'Aranybányászat a középkorban, bányászok', kerdes: '', fajta: 'kep' }];
  assert.deepEqual(kiosztas(r, k, 1).par.map((x) => x?.id), ['b', 'a']);
});
test('a lecke idejébe eső térkép van elöl', () => {
  const m = terkepSor([{ cim: 'I. (Nagy) Lajos kettős királysága, 1370–1382' }, { cim: 'Tartományurak hatalmi területei 1310 körül' }], { title: 'Károly Róbert', from: 1301, to: 1342 }, 'Lajos tartományurak');
  assert.match(m[0].cim, /Tartományurak/);
});
test('idővonal és kvíz korlátai', () => {
  const d = Array.from({ length: 12 }, (_, i) => ({ when: `${1400 + i}`, year: 1400 + i, e: 'x' })); const r = idorend(d, 7);
  assert.equal(r.length, 7); assert.equal(r[0].year, 1400); assert.equal(r[6].year, 1411);
  assert.equal(kviz([{ q: 'a', o: ['1', '2'], c: 0 }, { q: 'b', o: ['1', '2', '3'], c: 1 }]).length, 1);
});
test('a kiemelés a szöveget nem változtatja meg, és szó közepén nem kezdődik', () => {
  const t = 'A regálékból és az aranyforintból 1325-től bevétel lett, a forint nem.'; const k = kiemel(t, ['regálé', 'aranyforint', 'evétel']);
  assert.equal(k.map((x) => x.t).join(''), t); assert.deepEqual(k.filter((x) => x.b).map((x) => x.t), ['regálékból', 'aranyforintból', '1325']);
});
test('általános szavak és nem említett uralkodók nem kerülnek a diára', () => {
  const ch = { people: [{ n: 'I. (Szent) István', x: '' }, { n: 'III. András', x: '' }], concepts: [{ t: 'király', x: '' }, { t: 'perszonálunió', x: '' }, { t: 'szovjet', x: '' }], places: [], dates: [] };
  const s = szures(ch, null, 'A Szent Koronával koronázták meg. III. András halála. Király. Perszonálunió jött létre, a Szovjetunióval is.', []);
  assert.deepEqual(s.people.map((x) => x.n), ['III. András']); assert.deepEqual(s.concepts.map((x) => x.t), ['perszonálunió']); assert.equal(nevKulcs('I. (Anjou) Károly'), nevKulcs('I. Károly'));
});
// a könyvlapok a zárt tárhelyen vannak, itt csak a nevük szerepel
const LAPOK = new Set(JSON.parse(fs.readFileSync(new URL('./adat/konyvlapok.json', import.meta.url))));
test('a kivágási adatok épek: létező lap, érvényes méret, van aláírás', () => {
  let n = 0;
  Object.entries(K.tk).forEach(([b, L]) => Object.entries(L).forEach(([p, l]) => { assert.ok(LAPOK.has(`tortk/${b}/${p}.webp`), `${b}/${p}`); l.forEach(([x, y, w, h, f, c]) => { n += 1; assert.ok(x >= 0 && y >= 0 && w >= 110 && h >= 90 && x + w <= 1100 && y + h <= 1500, `${b}/${p} ${c}`); assert.ok([0, 1, 2].includes(f) && c.length > 5 && !/[|{}€§]/.test(c), `${b}/${p}: ${c}`); }); }));
  assert.ok(n > 400, `${n} kép`);
  Object.entries(K.atlasz).forEach(([k, [x, y, w, h]]) => { assert.ok(LAPOK.has(k.split('#')[0])); assert.ok(x >= 0 && y >= 0 && w > 200 && h > 200 && x + w <= 1600 && y + h <= 2230, k); });
});
test('minden kész jegyzetből ép diasor készül: semmi nem lóg ki a lapról, a szöveg elfér a dobozában', () => {
  const idx = JSON.parse(fs.readFileSync(new URL('index.json', C))); const L = lex.filter((x) => x.s === 'tortenelem').map((x) => ({ id: x.id, t: x.t, c: x.c, x: x.x, kep: null }));
  const p9 = Object.entries(K.tk['9']).slice(0, 12).flatMap(([p, l]) => l.map(([x, y, w, h, f, c, q], i) => ({ id: `${p}-${i}`, w, h, cim: c, kerdes: q || '', fajta: f === 1 ? 'abra' : 'kep', hol: 'tk' })));
  idx.forEach((k) => {
    const [m, i] = k.split(':'); const c = JSON.parse(fs.readFileSync(new URL(`${m}/${i}.json`, C))); if (!c.rows?.length) return;
    const A = { mat: { title: '3. Anyag' }, meta: { from: 1301, to: 1342 }, cim: c.rows[0].cue, osszegzes: c.summary, reszek: c.rows.map((r) => ({ cue: r.cue, q: r.q || [], notes: r.notes || [] })), ch: { people: [], concepts: [], places: [], dates: [], causes: [], quiz: [] }, kepek: p9, terkepek: [], forrasok: [], lex: L };
    Object.keys(STILUS).slice(0, 1).forEach((stilus) => {
      const D = diak(A, { stilus }); assert.ok(D.length >= 4, k); assert.equal(new Set(D.map((d) => d.id)).size, D.length);
      D.forEach((d) => d.p.forEach((e) => { if (e.k === 'vonal' || (e.k === 'text' && e.text === '?')) return; assert.ok(e.x >= 0 && e.y >= -0.01 && e.x + e.w <= 13.34 && e.y + e.h <= 7.51, `${k} ${d.id} ${JSON.stringify(e).slice(0, 160)}`); assert.ok(!/NaN|undefined/.test(JSON.stringify(e)), `${k} ${d.id}`); if (e.k === 'text') assert.ok(e.size >= 9, d.id); }));
    });
  });
});
test('kérdés és ok–következmény a kész jegyzetből: egy helyes válasz, nem árulja el magát', () => {
  const F = lex.filter((x) => x.s === 'foldrajz'); const ch = { concepts: F.filter((x) => x.c === 'fogalom').slice(0, 60).map((x) => ({ t: x.t, x: x.x })), places: F.filter((x) => x.c === 'topográfia').slice(0, 30).map((x) => ({ n: x.t, x: x.x })), people: [], dates: [{ when: '1789', year: 1789, e: 'A Bastille ostroma.' }] };
  const q = potKviz(ch, lex, 60); assert.ok(q.length > 30);
  q.forEach((k) => { assert.equal(new Set(k.o).size, 4); assert.ok(k.c >= 0 && k.c < 4); if (k.cat !== 'evszam') assert.ok(!k.q.toLowerCase().includes(k.o[k.c].toLowerCase()), k.q); });
  assert.ok(new Set(q.map((k) => k.c)).size === 4, 'a helyes válasz helye változik');
  assert.deepEqual(okPar([{ notes: ['A gyáripar kiszorította a kézműves termékeket, ezért sok család elszegényedett.', 'Ez rövid volt és nem tartott sokáig, ezért mindenki örült neki nagyon.'] }]), [{ cause: 'A gyáripar kiszorította a kézműves termékeket', effect: 'Sok család elszegényedett' }]);
});
test('a földrajzi kivágások épek, és a leckék oldalaihoz tartoznak', () => {
  let n = 0; Object.entries(K.fold || {}).forEach(([p, l]) => { assert.ok(LAPOK.has(p), p); l.forEach(([x, y, w, h, f, c]) => { n += 1; assert.ok(x >= 0 && y >= 0 && w >= 105 && h >= 70 && x + w <= 1100 && y + h <= 1560 && [0, 1, 2].includes(f) && c.length > 3, `${p} ${c}`); }); });
  assert.ok(n > 400, `${n} földrajzi kép`);
});
