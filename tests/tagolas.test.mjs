import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evszamok } from '../src/evszam.js';
import { elvalasztott, bekezdesHtml, pdfSzakaszok, mondatok, rovidBekezdesek, soron, szakaszok, technikaiLeiras, rendez } from '../src/tagolas.js';
import { buildCategoryMatchers, collectReqs, talalatok } from '../src/reqHighlight.js';
import { requirements } from '../src/kovetelmeny.js';

const lex = JSON.parse(readFileSync(new URL('../public/data/lexika.json', import.meta.url)));
const lista = (level) => requirements(lex, { level, subject: 'tortenelem' });

test('a mondatvágó nem áll meg rövidítésnél és sorszámnál', () => {
  assert.deepEqual(mondatok('Kr. e. 753-ban alapították Rómát. II. Rákóczi Ferenc később élt. Az 1848. március 15-i forradalom után vége.'),
    ['Kr. e. 753-ban alapították Rómát.', 'II. Rákóczi Ferenc később élt.', 'Az 1848. március 15-i forradalom után vége.']);
  assert.equal(mondatok('*Egyszerű nyelven. Minden végén kérdések.*').length, 1);
});

test('egy bekezdés legfeljebb három mondat, szöveg nem vész el', () => {
  const t = Array.from({ length: 8 }, (_, i) => `Ez a mondat betűje ${'abcdefgh'[i]}.`).join(' ');
  const b = rovidBekezdesek(t);
  assert.ok(b.every((x) => x.length <= 3));
  assert.equal(b.flat().join(' '), t);
});

test('a felsorolás, a számozás és a táblázat megmarad, a diasorok nem folynak össze', () => {
  const [s] = szakaszok('## Cím\nElső sor\nMásodik sor\n\n- a\n- b\n\n3. harmadik\n4. negyedik\n\n[Táblázat]\nX | Y\n1 | 2\n\n1. ábra – Kép');
  assert.equal(s.cim, 'Cím');
  assert.deepEqual(s.blokkok.map((b) => b.t), ['sorok', 'ul', 'ol', 'tabla', 'p']);
  assert.deepEqual(s.blokkok[2].szamok, [3, 4]);
  assert.deepEqual(s.blokkok[3], { t: 'tabla', fej: ['X', 'Y'], sorok: [['1', '2']] });
});

test('soron belüli jelölés, HTML nem csúszhat be', () => {
  assert.equal(soron('**a** *b* <img onerror="x">'), '<b>a</b> <em>b</em> &lt;img onerror=&quot;x&quot;&gt;');
  assert.match(soron('(https://pelda.hu/a)'), /href="https:\/\/pelda\.hu\/a"/);
  assert.doesNotMatch(soron('[x](javascript:alert(1))'), /<a/);
  assert.equal(bekezdesHtml(['Egy.']), 'Egy.');
  assert.match(bekezdesHtml(['Egy.', 'Kettő.']), /^<b class="tt-key">Egy\.<\/b> Kettő\.$/);
  assert.ok(technikaiLeiras('PowerPoint-diasor, 14 dia – letölthető'));
});

test('középszinten csak középszintű elem kerül a kiemelésbe és a listába', () => {
  const szoveg = lex.filter((x) => x.s === 'tortenelem').map((x) => x.t).join('.\n');
  const k = collectReqs(szoveg, lista('kozep'));
  assert.ok(Object.values(k).every((l) => l.length > 50 && l.every((r) => r.l === 'kozep')));
  const e = collectReqs(szoveg, lista('emelt'));
  assert.ok(Object.values(e).flat().some((r) => r.l === 'emelt'));
});

test('a listába sem kerül be hasonló szóból hamis elem', () => {
  assert.ok(!collectReqs('A bánya mélyén dolgoztak.', lista('emelt')).fogalom.some((r) => /^bán/.test(r.t)));
});

test('mondatonként legfeljebb két kiemelés, az évszám ezen felül', () => {
  const m = buildCategoryMatchers(lista('kozep'));
  const all = { mondat: 0 };
  const t = 'A honfoglalás 895 után a Kárpát-medencében zajlott, Árpád vezette a honfoglalást. A honfoglalás 895 óta ismert.';
  const h = talalatok(t, m, all);
  const szines = h.filter((x) => x.cat !== 'évszám');
  assert.equal(szines.filter((x) => x.i < t.indexOf('. A')).length, 2);
  assert.equal(h.length - szines.length, 2);
});

test('minden évszámalakot felismer', () => {
  const j = (t) => evszamok(t);
  assert.deepEqual(j('Az 1848-ban kitört, 1848–49-es harc, majd 1867 és 1914–1918.'), ['1848', '1848–49', '1867', '1914–1918']);
  assert.deepEqual(j('Kr. e. 753, Kr. e. 264–146, Kr. e. 27 – Kr. u. 14, Kr. u. 70-ben, i. e. 480'), ['Kr. e. 753', 'Kr. e. 264–146', 'Kr. e. 27 – Kr. u. 14', 'Kr. u. 70', 'i. e. 480']);
  assert.deepEqual(j('A Kr. e. 5. században és Kr. e. 3000 körül'), ['Kr. e. 5. században', 'Kr. e. 3000']);
  assert.deepEqual(j('1848. március 15-én, 1000/1001 telén, 896-ban, Géza (972–997)'), ['1848. március 15', '1000/1001', '896', '972–997']);
});

test('mennyiség nem évszám', () => {
  for (const t of ['1014 m magas', 'mintegy 1600 gyermek', '350 000 fő', '1200–1600 km', '199 képviselő', '2000 mm csapadék', '1500 °C', '1200 fős sereg', '1 500 000 ember', 'Natura 2000 terület', '1050 forint']) assert.deepEqual(evszamok(t), [], t);
  assert.deepEqual(evszamok('500-ban mérték', { szigoru: true }), []);
});

test('minden évszám kiemelődik, a színes kiemelések korlátja mellett is', () => {
  const m = buildCategoryMatchers(lista('kozep'));
  const h = talalatok('Az 1222, 1351, 1514 és 1526 évek a honfoglalás, a jobbágy és az Aranybulla korához képest.', m, { mondat: 0 });
  assert.equal(h.filter((x) => x.cat === 'évszám').length, 4);
  assert.ok(h.filter((x) => x.cat !== 'évszám').length <= 2);
});

test('a PDF-lecke szövege hiánytalan a tagolt és a pontokba szedett nézetben is', () => {
  const secs = [{ h: 'Cím', level: 2, paras: [{ t: 'Első mondat. Második mondat. Harmadik mondat. Negyedik mondat.' }, { t: 'pont', bullet: true }] }];
  for (const n of ['tagolt', 'pontok']) {
    const s = pdfSzakaszok(secs, (x) => x, n)[0];
    assert.equal(s.blokkok.flatMap((b) => b.html).join(' ').replace(/<[^>]+>/g, ''), 'Első mondat. Második mondat. Harmadik mondat. Negyedik mondat. pont');
  }
});

test('a PDF rendezése: tört mondat összeforr, ismételt cím eltűnik, kérdés nem cím, szó nem vész el', () => {
  const p = (t, bullet = false) => ({ t, bullet, b: [], i: [] });
  const r = rendez([
    { h: '', level: 2, paras: [p('7.')] },
    { h: 'Az édesvizek', level: 1, paras: [p('A vízgazdálkodás a rendelkezésre álló készletek és az igények minő-')] },
    { h: 'Az édesvizek', level: 1, paras: [p('ségének összehangolása.')] },
    { h: '➢ Keresd meg a képen a', level: 2, paras: [p('gótikus támpilléreket!')] },
    { h: '1. Mi az artézi víz? 2. Mi a talajvíz?', level: 2, paras: [] },
  ]);
  assert.deepEqual(r.map((s) => s.h), ['7. Az édesvizek']);
  assert.deepEqual(r[0].paras.map((x) => x.t), ['A vízgazdálkodás a rendelkezésre álló készletek és az igények minőségének összehangolása.', 'Keresd meg a képen a gótikus támpilléreket!', '1. Mi az artézi víz?', '2. Mi a talajvíz?']);
  assert.ok(r[0].paras.slice(1).every((x) => x.bullet));
});

test('elválasztás összeillesztése: a kettőzött kétjegyű betű visszaáll', () => {
  assert.equal(elvalasztott('ösz-', 'szeszerelése'), 'összeszerelése');
  assert.equal(elvalasztott('meny-', 'nyi'), 'mennyi');
  assert.equal(elvalasztott('vizs-', 'gálat'), 'vizsgálat');
  assert.equal(elvalasztott('nyugat-', 'európai'), 'nyugat-európai');
  assert.equal(elvalasztott('Dél-', 'Korea'), 'Dél-Korea');
});
