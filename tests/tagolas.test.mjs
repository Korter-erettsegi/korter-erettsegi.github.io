import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bekezdesHtml, mondatok, rovidBekezdesek, soron, szakaszok, technikaiLeiras } from '../src/tagolas.js';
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

test('mondatonként legfeljebb két kiemelés, bekezdésenként legfeljebb két szín', () => {
  const m = buildCategoryMatchers(lista('kozep'));
  const all = { mondat: 0, szinek: new Set() };
  const t = 'A honfoglalás 895 után a Kárpát-medencében zajlott, Árpád vezette a honfoglalást. A honfoglalás 895 óta ismert.';
  const h = talalatok(t, m, all);
  assert.equal(h.filter((x) => x.i < t.indexOf('. A')).length, 2);
  assert.ok(new Set(h.map((x) => x.cat)).size <= 2);
  assert.equal(h.length, 4);
});
