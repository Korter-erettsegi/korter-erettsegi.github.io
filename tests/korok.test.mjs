import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ERAS, VOICES } from '../src/kampany/korok.js'; import { BUILDINGS, PEOPLE, building, person } from '../src/kampany/tar.js';
import { SCENARIOS } from '../src/kampany/scenarios.js'; import { CAMPAIGNS } from '../src/kampany/campaigns.js'; import * as E from '../src/kampany/engine.js';
import { byId } from '../src/fogalmak/data.js'; import { EPOCHS } from '../src/folyamatok/data.js'; import { SCENARIOS as SIMS } from '../src/dontes/data.js';
import { taskProblem } from '../src/missions/rules.js';
const D = 'public/assets/korter/'; const has = (f) => fs.existsSync(D + f);
test('tár: minden kép létezik, minden elemnek van magyarázata', () => {
  assert.equal(BUILDINGS.length, 36); assert.equal(PEOPLE.length, 31);
  BUILDINGS.forEach((b) => assert.ok(has(`birodalom/epulet/${b.id}.webp`) && b.description && b.date, b.id)); PEOPLE.forEach((p) => assert.ok(has(`birodalom/szereplo/${p.id}.webp`) && p.text, p.id));
});
test('korszakok: 12 szcenárió, mindhez térkép, szerepek, próba, élő hivatkozások', () => {
  assert.equal(SCENARIOS.length, 12);
  for (const s of SCENARIOS) { const e = ERAS[s.id]; assert.ok(e && has(`birodalom/terkep/map_${s.id}.webp`), s.id); assert.equal(e.pins.length, 4);
    for (const [la, lo] of [...e.pins, ...e.labels]) assert.ok(la > e.b[0] && la < e.b[1] && lo > e.b[2] && lo < e.b[3], `${s.id}: ${la},${lo}`);
    e.k.forEach((k) => assert.ok(byId[k], k)); e.who.forEach((w) => assert.ok(person[w], w)); assert.ok(EPOCHS.some((x) => x.id === e.epoch)); if (e.sim) assert.ok(SIMS.some((x) => x.id === e.sim[0]));
    e.say.forEach(([, f, t]) => { assert.ok(t); if (f) { assert.ok(person[f]); assert.ok(!person[f].portrait, 'valós személy szájába nem adunk kitalált mondatot'); } });
    if (s.sensitive) assert.equal(e.say.length, 0, 'érzékeny témában nincs kitalált megszólalás');
    assert.ok(!taskProblem({ type: 'match', prompt: 'Párosítsd a szerepeket!', pairs: e.str })); assert.equal(new Set(e.q[1]).size, 3); assert.ok(e.q[2] && e.w);
    s.nodes.forEach((n) => { assert.ok(has(n.art.startsWith('epulet/') ? `birodalom/${n.art}.webp` : `jatek/${n.art}.webp`), n.art); assert.ok(!taskProblem({ ...n.task }), `${s.id}: ${n.name}`); }); }
});
test('kampányok: képek, megszólalók és helyszínek a térképen', () => {
  for (const c of CAMPAIGNS) { const e = ERAS[c.id]; assert.equal(VOICES[c.id].length, 3); VOICES[c.id].flat().forEach(([, f]) => { if (f) assert.ok(person[f] && !person[f].portrait); });
    E.allLocs(c).forEach((l) => assert.ok(l.lat > e.b[0] && l.lat < e.b[1] && l.lon > e.b[2] && l.lon < e.b[3], l.name));
    [...E.allLocs(c), ...E.allProjects(c)].forEach((l) => { if (l.art.startsWith('epulet/')) assert.ok(building[l.art.slice(7)] && has(`birodalom/${l.art}.webp`)); else assert.ok(has(`jatek/${l.art}.webp`)); }); }
});
test('térképtűk: a számok nem takarják egymást, a pont a helyén marad', () => {
  for (const [id, e] of Object.entries(ERAS)) { const p = E.place(e.b, e.pins); p.forEach((a, i) => { assert.ok(a.bx >= 5 && a.bx <= 95 && a.by >= 5 && a.by <= 95); p.forEach((b, j) => { if (j > i) assert.ok(Math.hypot(a.bx - b.bx, a.by - b.by) > 9, `${id} ${i}-${j}`); }); }); }
});
test('mentés: új mezők, régi és hibás mentés is betölthető', () => {
  assert.deepEqual(E.cleanScen({ done: [0, 1, 2, 3], first: [0], choice: 1 }), { done: [0, 1, 2, 3], first: [0], choice: 1, soc: [], words: '' });
  assert.deepEqual(E.cleanScen({ soc: [1, 7, 'x'], words: 5 }).soc, [1]); const c = CAMPAIGNS[0]; assert.ok(E.valid(c, E.fresh(c))); assert.ok(E.valid(c, { ...E.fresh(c), words: 'szöveg' })); assert.ok(!E.valid(c, { ...E.fresh(c), words: 'x'.repeat(2000) }));
});
