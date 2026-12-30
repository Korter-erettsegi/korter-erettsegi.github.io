// Kérdések szűkítése négyféleképpen: témakör, egyetlen lecke, érettségi témakör, emelt szóbeli témakör.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { korBovites, korCim, korJel, korJelbol, korLeckek, korLista, korMas, korSzuro, MODOK } from '../src/kerdesKor.js';
const olvas = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/${f}`, import.meta.url)));
const bes = olvas('besorolas.json'); const lx = olvas('lexika.json'); const elemek = (Array.isArray(lx) ? lx : lx.items || Object.values(lx).flat()).filter((i) => i.l !== 'alt');
const tori = elemek.filter((i) => i.s === 'tortenelem'); const OSZL = { erettsegi: 0, emelt: 1, lecke: 2 };

test('négy mód van, és minden érettségi elem kapott érettségi témakört', () => {
  assert.deepEqual(MODOK.map(([m]) => m), ['tema', 'lecke', 'erettsegi', 'emelt']); assert.ok(elemek.length > 3000);
  const nincs = elemek.filter((i) => !bes.elemek[i.id]?.[0].length); assert.equal(nincs.length, 0, nincs.slice(0, 5).map((i) => i.t).join(', '));
});
test('minden választható kör csak a saját elemeit adja, és a kiírt darabszám pontos', () => {
  for (const mod of ['lecke', 'erettsegi', 'emelt']) for (const g of korLista(bes, mod, 'tortenelem', tori)) for (const x of g.l) {
    const kor = { mod, v: x.v }; const ki = tori.filter(korSzuro(bes, kor)); assert.equal(ki.length, x.n, `${mod} ${x.cim}`);
    const e = mod === 'lecke' ? bes.leckek.findIndex(([k]) => k === x.v) : mod === 'emelt' ? Number(x.v) : x.v;
    assert.ok(ki.every((i) => bes.elemek[i.id][OSZL[mod]].includes(e))); assert.ok(ki.length < tori.length / 3, `${x.cim} túl tág: ${ki.length}`); assert.ok(korCim(bes, kor));
  }
});
test('a 30 emelt szóbeli témakör és minden lecke választható, és elég kérdést ad', () => {
  const em = korLista(bes, 'emelt', 'tortenelem', tori).flatMap((g) => g.l); assert.equal(em.length, 30); assert.ok(em.every((x) => x.n >= 12), JSON.stringify(em.filter((x) => x.n < 12)));
  for (const s of ['tortenelem', 'foldrajz']) { const l = korLista(bes, 'lecke', s, elemek.filter((i) => i.s === s)).flatMap((g) => g.l); assert.equal(new Set(l.map((x) => x.v)).size, l.length); assert.ok(l.every((x) => x.n > 0), l.filter((x) => !x.n).map((x) => x.cim).join(', ')); }
  assert.equal(korLista(bes, 'lecke', 'tortenelem', tori).flatMap((g) => g.l).length + korLista(bes, 'lecke', 'foldrajz', elemek).flatMap((g) => g.l).length, bes.leckek.length);
  assert.deepEqual(korLista(bes, 'emelt', 'foldrajz', elemek), []);
});
test('választás nélkül semmi sem jön, a témakör mód a régi, a link oda-vissza ugyanaz', () => {
  assert.equal(tori.filter(korSzuro(bes, { mod: 'lecke', v: '' })).length, 0); assert.equal(tori.filter(korSzuro(null, { mod: 'emelt', v: '3' })).length, 0);
  assert.equal(tori.filter(korSzuro(bes, { mod: 'tema', v: '' })).length, tori.length); assert.equal(korMas({ mod: 'tema', v: '' }), false);
  const k = { mod: 'lecke', v: bes.leckek[3][0] }; assert.deepEqual(korJelbol(korJel(k)), k); assert.deepEqual(korJelbol('rossz|x'), { mod: 'tema', v: '' }); assert.deepEqual(korJelbol(null), { mod: 'tema', v: '' });
});
test('ha kevés az elem, a felkínált bővebb kör tényleg elég', () => {
  const kozep = tori.filter((i) => i.l === 'kozep');
  for (const [v] of bes.leckek.filter((l) => l[2] === 't')) for (const b of korBovites(bes, { mod: 'lecke', v }, kozep, 12)) assert.ok(kozep.filter(korSzuro(bes, b.kor)).length >= 12 && b.n >= 12, b.cim);
});
test('minden érettségi és emelt témakörhöz tartozik lecke (Toronyroham)', () => {
  for (const [n] of bes.emelt) assert.ok(korLeckek(bes, { mod: 'emelt', v: String(n) }).length, `emelt ${n}`);
  const nincs = bes.temak.filter(([id, , , s]) => s === 't' && !korLeckek(bes, { mod: 'erettsegi', v: id }).length); assert.equal(nincs.length, 0, nincs.map((t) => t[2]).join(', '));
});
test('esszé: a besorolt feladatok körei léteznek', () => {
  const t = new Set(bes.temak.map(([id]) => id)); for (const [a, e, l] of Object.values(bes.esszek)) { assert.ok(a.every((x) => t.has(x))); assert.ok(e.every((x) => x >= 1 && x <= 30)); assert.ok(l.every((x) => bes.leckek[x])); }
});
