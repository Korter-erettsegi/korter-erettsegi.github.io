import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CATS, RULES, TERRAIN, WORLDS } from '../src/empire2/data.js';
import { hidHelye } from '../src/empire2/taj.js';
import { at, canPlace, generate, makeView, neigh, tart, toCell, toScreen } from '../src/empire2/engine.js';
const N = { europa: 18, maja: 15, inka: 15, aztek: 15 }; const van = (f) => fs.existsSync(new URL(`../public/assets/korter/${f}.webp`, import.meta.url));

test('minden világ minden épületének van tájba illő képe, minden lakónak járó mozgóképe', () => {
  for (const [w, W] of Object.entries(WORLDS)) { for (const b of W.buildings) { assert.ok(van(`telep/${b.img.replace('/', '_')}`), `${w} ${b.id}`); assert.ok(RULES[b.rule] && CATS[b.cat], b.id); } for (const l of Object.values(W.living || {})) l.forEach((n) => assert.ok(van(`telep/j_${n}`), n)); }
  const M = fs.readFileSync(new URL('../src/empire2/taj.js', import.meta.url), 'utf8'); for (const m of M.matchAll(/\['(fa\d|fenyo2?|szikla|bokor|virag1)', \d+\]/g)) assert.ok(van(`foter/${m[1]}`), m[1]); ['t_fu', 'kornyezet_hegy'].forEach((n) => assert.ok(van(`telep/${n}`), n));
});
test('a térkép ugyanabból a magból mindig ugyanaz, és az ókori kezdőépületek elhelyezhetők rajta', () => {
  for (const seed of [1, 777, 12345, 99999]) for (const [w, W] of Object.entries(WORLDS)) {
    const c = generate(W.gen, seed, N[w]); assert.deepEqual(c, generate(W.gen, seed, N[w])); assert.equal(c.length, N[w] ** 2); assert.ok(c.every((x) => TERRAIN[x.t]));
    const st = { N: N[w], cells: c }; for (const b of W.buildings.filter((x) => x.era === 1)) assert.ok(c.some((x) => canPlace(st, x.x, x.y, b).ok), `${w} ${seed} ${b.id}`);
  }
});
test('a kattintás a kirajzolt mezőt találja el, a nézet pedig nem csúszhat le a tájról', () => {
  for (const z of [1, 2.1, 5]) for (const [px, py] of [[0, 0], [9999, -9999], [-9999, 9999]]) {
    const v = tart({ ...makeView(18, 900, 630, z), panX: px, panY: py }); assert.deepEqual(tart(v), v); const [x, y] = toScreen(v, 9, 4); assert.deepEqual(toCell(v, x, y), [9, 4]); assert.deepEqual(toCell(v, x + v.hw * .4, y + v.hh * .4), [9, 4]);
    const [cx] = toScreen(v, 8.5, 8.5); assert.ok(Math.abs(cx - 450) <= Math.max(0, 19.5 * v.hw - 450) + 1);
  }
});
test('szomszédok: a pálya szélén sincs kilógó mező', () => { const c = generate('river', 5, 18); assert.equal(neigh(c, 18, 0, 0).length, 2); assert.equal(at(c, 18, 18, 0), null); });

test('a híd partról partra, a folyón keresztben áll, bárhová teszik', () => {
  let db = 0; for (const seed of [1, 777, 12345, 99999]) { const st = { N: 18, cells: generate('river', seed, 18) }; const b = WORLDS.europa.buildings.find((x) => x.id === 'hid');
    for (const c of st.cells.filter((x) => x.y > 1 && x.y < 16 && canPlace(st, x.x, x.y, b).ok)) { const h = hidHelye(st, c); db++; assert.ok(h.hossz > .4 && h.hossz < 3.6, `${seed} ${c.x},${c.y}: ${h.hossz}`); for (const [x, y] of [h.a, h.b]) { const q = at(st.cells, 18, Math.round(x), Math.round(y)); assert.ok(q && Math.hypot(x - c.x, y - c.y) > .2, 'a hídfő a parton van'); } const f = [h.b[0] - h.a[0], h.b[1] - h.a[1]]; const e = st.cells.filter((q) => q.t === 'viz' && Math.abs(q.y - c.y) === 1); if (e.length === 2 && e.every((q) => q.x === c.x)) assert.ok(Math.abs(f[0]) >= Math.abs(f[1]) - 1e-6, 'egyenes szakaszon keresztben'); } }
  assert.ok(db > 20);
});
