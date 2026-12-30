import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CAMPAIGNS } from '../src/kampany/campaigns.js';
import { SCENARIOS } from '../src/kampany/scenarios.js';
import * as E from '../src/kampany/engine.js';
import { taskProblem, cleanTask } from '../src/missions/rules.js';

const A = (p) => existsSync(new URL(`../public/assets/korter/${p}`, import.meta.url)); const I = (a) => A(a.startsWith('epulet/') ? `birodalom/${a}.webp` : `jatek/${a}.webp`);
test('3 kampány × 3 fejezet × 2 helyszín, 18 projekt, 9 döntés; 12 szcenárió × 4 állomás; minden feladat megoldható, minden kép létezik', () => {
  assert.equal(CAMPAIGNS.length, 3); assert.equal(SCENARIOS.length, 12);
  for (const c of CAMPAIGNS) {
    assert.ok(A(`birodalom/${c.image}`)); assert.equal(c.phases.length, 3); assert.equal(new Set(E.allLocs(c).map((l) => l.id)).size, 6); assert.equal(new Set(E.allProjects(c).map((p) => p.id)).size, 6);
    for (const ph of c.phases) { assert.deepEqual(ph.projects.map((p) => p.required), [true, false]); assert.ok([2, 3].includes(ph.decision.options.length)); assert.ok(ph.projects.every((p) => ph.locations.some((l) => l.id === p.loc) && I(p.art))); }
    for (const l of E.allLocs(c)) { assert.equal(taskProblem(cleanTask(l.task)), null, l.id); assert.ok(l.task.explain && I(l.art)); const [a, b, x, y] = c.bounds; assert.ok(l.lat > a && l.lat < b && l.lon > x && l.lon < y, l.id); }
  }
  for (const s of SCENARIOS) { assert.equal(s.nodes.length, 4); assert.ok(A(s.image), s.image); for (const n of s.nodes) { assert.equal(taskProblem(cleanTask(n.task)), null, s.id + n.name); assert.ok(I(n.art)); } }
  assert.deepEqual(SCENARIOS.filter((s) => s.sensitive).map((s) => s.id).sort(), ['1956', 'ww2']);
});
test('időrendi kártyán nincs évszám, ami elárulná a sorrendet', () => {
  for (const t of CAMPAIGNS.flatMap((c) => E.allLocs(c).map((l) => l.task))) if (t.type === 'order') for (const i of t.items) assert.ok(!/\d{4}/.test(i), i);
});
test('minden kampány minden döntési úton végigjátszható, és nincs erőforrás-zsákutca', () => {
  for (const c of CAMPAIGNS) for (let path = 0; path < 27; path++) for (const optional of [true, false]) {
    let s = E.fresh(c); const go = (r) => { assert.ok(r.ok, r.msg); s = r.s; }; let guard = 0; const wait = (f) => { while (f()) { go(E.turn(c, s)); assert.ok(guard++ < 80, `${c.id} elakadt`); } };
    for (let k = 0; k < 3; k++) {
      const ph = c.phases[k]; const pick = (Math.floor(path / 3 ** k) % 3) % ph.decision.options.length;
      assert.equal(E.build(c, s, ph.projects[0].id).ok, false); assert.equal(E.decide(c, s, pick).ok, false); assert.equal(E.advance(c, s).ok, false);
      if (k < 2) assert.equal(E.completeTask(c, s, c.phases[k + 1].locations[0].id, true).ok, false);
      for (const l of ph.locations) { go(E.completeTask(c, s, l.id, true)); const r = s.res.join(); go(E.completeTask(c, s, l.id, true)); assert.equal(s.res.join(), r); }
      wait(() => E.decideBlock(c, s, pick)); go(E.decide(c, s, pick)); assert.equal(E.decide(c, s, pick).ok, false);
      for (const p of ph.projects) if (p.required || optional) { wait(() => E.buildBlock(c, s, p)); go(E.build(c, s, p.id)); assert.equal(E.build(c, s, p.id).ok, false); }
      wait(() => !E.checks(c, s).every((x) => x.ok)); assert.ok(E.valid(c, JSON.parse(JSON.stringify(s)))); go(E.advance(c, s));
    }
    assert.ok(s.finished && E.valid(c, s)); assert.equal(E.stats(c, s).builds, optional ? 6 : 3); assert.equal(E.turn(c, s).ok, false);
  }
});
test('mentés: diákonként és kampányonként külön; sérült vagy átírt mentés nem töltődik be; tiltott tárnál nem jelent sikert', () => {
  const m = new Map([['korter.birodalom.strategy.v1', 'régi'], ['kortar-e2-world', 'maja']]); globalThis.window = { localStorage: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } };
  const [a, b] = CAMPAIGNS; const s = E.completeTask(a, E.fresh(a), 'muhi', true).s;
  assert.ok(E.save('d1', a.id, s)); assert.deepEqual(E.load('d1', a), s); assert.equal(E.load('d2', a), null); assert.equal(E.load('d1', b), null); assert.equal(m.get('korter.birodalom.strategy.v1'), 'régi');
  for (const bad of [{ ...s, phase: 2 }, { ...s, finished: true }, { ...s, res: [1, 2] }, { ...s, projects: { x: { left: 0, done: true } } }, { ...s, id: 'mas' }, null]) { E.save('d1', a.id, bad); assert.equal(E.load('d1', a), null); }
  window.localStorage.setItem = () => { throw new Error('tele'); }; assert.equal(E.save('d1', a.id, s), false);
  assert.deepEqual(E.cleanScen({ done: [0, 9, 'x'], first: [0, 2], choice: 1 }), { done: [0], first: [0], choice: null, soc: [], words: '' });
});
