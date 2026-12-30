import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import { RANGOK, TARGYAK, allas, jelvenyek, kuszob, regiSzint, szintXp, viselheti } from '../src/gameworld/fejlodes.js';
import { ROLES, applyMastery, emptyProgress, levelOf, normalize, xpOf } from '../src/gameworld/model.js';
const elemek = (n, s = 'kronologia') => Object.fromEntries(Array.from({ length: n }, (_, i) => [`e${i}`, s]));
test('szinthatárok: 0, 40, 99, 100 XP, minden küszöb és a 200-as plafon', () => {
  assert.deepEqual([0, 40, 99, 100].map(szintXp), [1, 1, 1, 2]); assert.deepEqual([20, 50, 100, 150, 200].map(kuszob), [3610, 16660, 58410, 125160, 216910]);
  for (let l = 2; l <= 200; l++) { assert.equal(szintXp(kuszob(l)), l); assert.equal(szintXp(kuszob(l) - 1), l - 1); } assert.equal(szintXp(9e6), 200); assert.ok(allas(9e6).max); const a = allas(40); assert.deepEqual([a.van, a.kell], [40, 100]);
});
test('ranghatárok: 20/21, 40/41, 180/181, 200', () => { const r = (l) => allas(kuszob(l)).rang.nev; assert.deepEqual([20, 21, 40, 41, 180, 181, 200].map(r), ['Újonc', 'Tanítvány', 'Tanítvány', 'Kalandor', 'Legendás hős', 'A történelem őrzője', 'A történelem őrzője']); assert.equal(RANGOK.length, 10); });
test('régi mentés: az XP, a szint, az osztály és a tárgy megmarad, és újratöltve sem változik', () => {
  const regi = { role: 'diplomata', era: 'modern', hidden: true, mastered: elemek(47), equipped: 'medal' }; const p = normalize(regi);
  assert.equal(xpOf(p), 470); assert.equal(regiSzint(470), 10); assert.equal(levelOf(p), 10); assert.deepEqual([p.role, p.era, p.hidden, p.equipped], ['diplomata', 'modern', true, 'medal']); assert.deepEqual(normalize(JSON.parse(JSON.stringify(p))), p);
  const tovabb = applyMastery(p, [{ id: 'uj', skill: 'forras', ok: true }]).progress; assert.equal(tovabb.floor, 10); assert.equal(levelOf(tovabb), 10); assert.deepEqual([allas(470, 10).van, allas(470, 10).kell], [470, kuszob(11)]);
});
test('új tanuló az új görbén halad, a szintpadló nem hamisítható', () => { let p = emptyProgress(); p = applyMastery(p, Array.from({ length: 9 }, (_, i) => ({ id: `x${i}`, skill: 'forras', ok: true }))).progress; assert.equal(levelOf(p), 1); assert.equal(levelOf(normalize({ v: 2, floor: 150, mastered: {} })), 1); assert.equal(levelOf(normalize(null)), 1); });
test('felszerelés: zárolt vagy más osztályé nem viselhető, a jutalmak a megfelelő szinten nyílnak', () => {
  assert.equal(new Set(TARGYAK.map((t) => t.id)).size, 94); for (let l = 5; l <= 200; l += 5) assert.ok(TARGYAK.filter((t) => t.szint === l).length >= 2, l); const z = TARGYAK.find((t) => t.szint === 200);
  assert.ok(!viselheti(z.id, 199, 'tudos') && viselheti(z.id, 200, 'tudos')); assert.ok(!viselheti('starter_tudos_prop', 200, 'hadvezer')); assert.deepEqual(normalize({ v: 2, mastered: {}, gear: { [z.hely]: z.id } }).gear, {});
});
test('jelvények: csak a megoldott elemek és a szint számít', () => { const l = jelvenyek(10, elemek(5)); const k = (id) => l.find((j) => j.id === id).kesz; assert.ok(k('badge_level_010') && k('badge_chron_05')); assert.ok(!k('badge_level_020') && !k('badge_chron_20') && !k('badge_lesson_10')); });
test('mind az öt osztálynak van alakja és arcképe', () => { assert.equal(Object.keys(ROLES).length, 5); for (const r of Object.keys(ROLES)) for (const f of [r, `${r}-arc`]) assert.ok(statSync(new URL(`../public/assets/gameworld/hos2/${f}.webp`, import.meta.url)).size < 150_000, f); });
