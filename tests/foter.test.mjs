import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EP, REF, FAK, GY, H, KELLEK, SZINT, STAND, TELEK, TER, UDVAR, UTAK, W, belul, epKep, felt, gyuru, halozat, kozel, meret, szintOf, udvarok, utvonal } from '../src/vilag/foter/terv.js';
const KEP = JSON.parse(fs.readFileSync(new URL('../src/vilag/foter/kepek.json', import.meta.url)));
const R = JSON.parse(fs.readFileSync(new URL('../supabase/65_birodalom43.sql', import.meta.url), 'utf8').split('$j$')[1]);
const ures = { b: [], fort: 0, square: 1, pop: 30, vill: 0 };

test('minden kép, amire a főtér hivatkozik, megvan, és a nyilvántartott mérete él', () => {
  for (const n of Object.keys(KEP)) assert.ok(fs.existsSync(new URL(`../public/assets/korter/foter/${n}.webp`, import.meta.url)), n);
  for (const L of [FAK, KELLEK, STAND]) for (const x of L) assert.ok(KEP[x[2]], x[2]);
  const M = fs.readFileSync(new URL('../src/vilag/foter/motor.js', import.meta.url), 'utf8'); for (const m of M.matchAll(/(?:kep\(|k: )'(\w+)'/g)) assert.ok(KEP[m[1]], m[1]);
});
test('a játék minden épületének minden szintjéhez van rajz, minden korszakban', () => {
  for (const b of Object.keys(R.b)) { assert.ok(EP[b], b); for (const c of Object.keys(R.camp)) for (let l = 1; l <= 4; l++) { const [k, w] = epKep(b, l, c); assert.ok(KEP[k] && w > 60, `${b} ${l} ${c}`); } }
  for (const b of Object.keys(REF)) assert.ok(R.b[b]);
});
test('a 16 telek és a belső melléképületek a falon belül, egymástól elkülönülve állnak', () => {
  assert.equal(TELEK.length, 16); TELEK.forEach(([x, y], i) => { assert.ok(belul(x, y) && belul(x - 50, y) && belul(x + 50, y), `telek ${i}`); assert.ok(((x - TER.x) / TER.rx) ** 2 + ((y - TER.y) / TER.ry) ** 2 > 1, `a tér szabad: ${i}`); TELEK.forEach(([a, b], k) => k > i && assert.ok(Math.hypot(x - a, (y - b) * 1.6) > 95, `${i}–${k}`)); });
  UDVAR.forEach(([x, y, k]) => { assert.equal(belul(x, y), !k, `${x},${y}`); assert.ok(x > 0 && x < W && y > 0 && y < H); });
});
test('távlat: ami közelebb van, nagyobb; a fal gyűrűje zárt és a képen belül marad', () => {
  assert.ok(meret(200) < meret(500) && meret(500) < meret(800)); const [a, b] = gyuru(0), [c, d] = gyuru(1); assert.ok(Math.hypot(a - c, b - d) < 1e-6);
  for (let t = 0; t < 1; t += .01) { const [x, y] = gyuru(t); assert.ok(x > 150 && x < 1480 && y > 150 && y < 880); }
});
test('úthálózat: minden telek gyalog elérhető a térről, minden fejlettségi fokon', () => {
  for (let sz = 1; sz <= 6; sz++) { const G = halozat(sz); const k = kozel(G, [TER.x, TER.y]); for (const p of TELEK) { const v = kozel(G, p); const u = utvonal(G, k, v); assert.deepEqual(u[u.length - 1], G.P[v], `${sz}. fok`); } }
  assert.ok(UTAK.every((u) => u[2].length > 2));
});
test('hat fejlettségi fok, egymásra épülő, a szabálykönyvvel elérhető feltételekkel', () => {
  assert.equal(SZINT.length, 7); assert.equal(szintOf(ures), 1); const b = (s) => s.split(' ').map((x, p) => ({ p, b: x.split('.')[0], l: +x.split('.')[1] }));
  const l = [{ ...ures, fort: 1, b: b('hall.1 house.1 house.1 farm.1 wood.1') }, { ...ures, fort: 1, square: 2, b: b('hall.2 house.1 house.1 farm.1 market.1') }, { ...ures, fort: 3, square: 3, b: b('hall.3 house.2 house.2 farm.2 market.1') },
    { ...ures, fort: 3, square: 3, pop: 100, b: b('hall.3 house.4 house.4 farm.4 market.4 culture.2 storage.3') }, { ...ures, fort: 3, square: 3, pop: 150, vill: 2, b: b('hall.4 house.4 house.4 farm.4 market.4 culture.3 storage.3') }];
  l.forEach((m, i) => assert.equal(szintOf(m), i + 2)); assert.equal(szintOf({ ...l[4], fort: 0 }), 1, 'a fokok nem ugorhatók át'); assert.ok(felt(l[4], 6).every((x) => x[1]));
  for (const x of ['hall', 'market', 'culture']) assert.ok(R.b[x]); assert.equal(R.wall.length, 4); assert.equal(R.square.length, 4);
});
test('organikus terjeszkedés: a melléképületek valódi lakóházhoz tartoznak, és a szinttel szaporodnak', () => {
  assert.equal(udvarok([{ p: 1, b: 'hall', l: 4 }], 6).length, 0); const h = (l) => [4, 12, 6].map((p) => ({ p, b: 'house', l })); const n = [1, 2, 3, 4].map((l) => udvarok(h(l), 4).length); assert.ok(n[0] === 0 && n[1] < n[2] && n[2] < n[3]);
  assert.ok(udvarok(h(4), 2).every((u) => !u.k), 'külváros csak mezővárostól'); assert.ok(udvarok(h(4), 6).every((u) => [4, 12, 6].includes(u.p))); assert.ok(GY.rx > 0);
});
