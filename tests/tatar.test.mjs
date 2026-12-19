import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as G from '../src/tatar/engine.js'; import { ALLITASOK } from '../src/tatar/kerdesek.js'; import { clean, afterGame, upgrade, UPG } from '../src/tatar/save.js';
const run = (opt, f) => { const g = G.create(opt); let n = 0; while (!g.over) { if (f && n % 10 === 0) f(g); G.step(g, 1 / 30); n++; assert.ok(n < 99999); } return g; };
test('térkép: minden város elérhető, a tűk elég távol vannak egymástól', () => {
  for (const i of G.REAL) assert.ok(i === 'feher' || G.route('feher', i).length, i);
  for (const a of G.IDS) for (const b of G.IDS) if (a < b) assert.ok(Math.hypot(G.TOWNS[a].x - G.TOWNS[b].x, G.TOWNS[a].y - G.TOWNS[b].y) > 85, `${a}-${b}`);
});
test('azonos mag: azonos játék mindenkinek (verseny)', () => { const a = run({ seed: 5, level: 4 }); const b = run({ seed: 5, level: 4 }); assert.deepEqual(G.result(a), G.result(b)); });
test('a tétlen király elbukik, a kővárban maradó túléli', () => {
  for (let s = 1; s < 12; s++) { assert.equal(run({ seed: s }).over, 'elfogtak'); const g = run({ seed: s, level: 8 }, (x) => G.order(x, 'kovar')); assert.equal(g.over, 'tavasz'); assert.equal(g.towns.feher.state, 'ok'); assert.ok(g.towns.feher.held > 0); }
});
test('a Duna a fagyig megvédi a Dunántúlt', () => { for (let s = 1; s < 15; s++) { const g = G.create({ seed: s, level: 10 }); G.order(g, 'kovar'); while (!g.over && g.t < G.FREEZE - 0.1) { G.step(g, 1 / 30); for (const h of g.hordes) if (h.at) assert.ok(!G.TOWNS[h.at].west, h.at); } G.REAL.filter((i) => G.TOWNS[i].west).forEach((i) => assert.equal(g.towns[i].state, 'ok')); } });
test('parancsok: csak helyben, fedezettel; útközben vissza lehet fordulni', () => {
  const g = G.create({ seed: 1 }); g.gold = 5; assert.equal(G.order(g, 'kovar'), false); g.gold = 50; assert.ok(G.order(g, 'kovar')); assert.equal(g.gold, 22); assert.equal(G.order(g, 'kovar'), false);
  G.go(g, 'pecs'); G.step(g, 0.3); assert.equal(G.order(g, 'palank'), false); const p = G.pos(g.king); G.go(g, 'feher'); const q = G.pos(g.king); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01); for (let i = 0; i < 60; i++) G.step(g, 1 / 30); assert.equal(g.king.at, 'feher');
});
test('mentés és fejlesztés', () => {
  assert.deepEqual(clean({ level: 99, stones: -4, base: { eger: 9, x: 1 } }).base, {}); let s = clean(null); s = afterGame(s, { won: true, stars: 2, stones: 30, score: 500 }); assert.equal(s.level, 2); assert.equal(s.stones, 30);
  const u = upgrade(s, 'eger'); assert.equal(u.base.eger, 1); assert.equal(u.stones, 30 - UPG[0][3]); assert.equal(upgrade(u, 'eger'), null); assert.equal(upgrade(s, 'nincs'), null); assert.equal(afterGame(s, { won: false, stars: 0, stones: 4, score: 1 }).level, 2);
  assert.equal(G.create({ base: { eger: 2 } }).towns.eger.lvl, 1);
});
test('állítások: egyediek, magyarázattal, igaz és hamis is van', () => { assert.equal(new Set(ALLITASOK.map((x) => x[0])).size, ALLITASOK.length); ALLITASOK.forEach((x) => assert.ok(typeof x[1] === 'boolean' && x[2])); const t = ALLITASOK.filter((x) => x[1]).length / ALLITASOK.length; assert.ok(t > 0.4 && t < 0.7, String(t)); });
test('képek megvannak', () => ['terkep/map_tatar', 'szereplo/person_bela_iv', 'szereplo/person_mongol_1250', 'epulet/visegrad_citadel_1270', 'epulet/buda_1243', 'epulet/medieval_granary_1250', 'tatar_board'].forEach((f) => assert.ok(fs.existsSync(`public/assets/korter/birodalom/${f}.webp`), f)));
