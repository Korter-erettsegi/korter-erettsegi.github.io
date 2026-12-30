import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DEEP, CLASSIC_LESSONS } from '../src/dontes/deep.js';
import { runDeep, cleanDeep, impactTask, MAX } from '../src/dontes/deepRules.js';
import { CONCEPTS, GROUPS, byId, inText } from '../src/fogalmak/data.js';
import { THREADS, EPOCHS, SHIFTS, epochOf } from '../src/folyamatok/data.js';
import { DEEP_CASES, NEAR } from '../src/nyomozas/deep.js';
import { cleanDeepCase, judgeDeep, gradeEv } from '../src/nyomozas/rules.js';
import { taskProblem } from '../src/missions/rules.js';
import { stable } from '../src/stable.js';

test('bővített helyzetek: teljes szerkezet, élő lecke, nincs minden területen gyengébb válasz', () => {
  const keys = new Set(Object.entries(JSON.parse(fs.readFileSync('public/data/cornell/index.json', 'utf8'))).flatMap(([, v]) => (Array.isArray(v) ? v : [v])).map(String));
  const exists = (l) => { const [m, i] = l.split(':'); return fs.readdirSync('public/data/cornell').some((d) => d.startsWith(m) && fs.existsSync(`public/data/cornell/${d}/${i}.json`)); };
  assert.ok(keys.size); assert.equal(new Set(DEEP.map((d) => d.id)).size, DEEP.length);
  for (const l of [...DEEP.flatMap((d) => d.lessons), ...Object.values(CLASSIC_LESSONS).flat()]) assert.ok(exists(l), l);
  for (const d of DEEP) { assert.equal(d.groups.length, 4); d.k.forEach((k) => assert.ok(byId[k], k)); assert.equal(new Set(d.order).size, 5);
    d.steps.forEach((s, i) => { assert.equal(s.o.length, 3); assert.equal(s.adv.length, 3); assert.equal(new Set(s.q[1]).size, 3); assert.ok(s.r && s.q[2]);
      (s.later || []).forEach(([a, b, e, x]) => { assert.ok(a < i && b < 3 && e.length === 3 && x); });
      s.o.forEach((a, x) => { assert.equal(a.length, 6); s.o.forEach((b, y) => { if (x !== y) assert.ok(a[1].some((n, k) => n > b[1][k]), `${d.id}/${i}: ${a[0]} ≤ ${b[0]}`); }); }); }); }
});
test('bővített helyzetek: minden út végigszámolható, határok között marad', () => {
  let turns = 0;
  for (const d of DEEP) for (let n = 0; n < 243; n++) { const p = [0, 1, 2, 3, 4].map((k) => Math.floor(n / 3 ** k) % 3); const r = runDeep(d, p); assert.equal(r.log.length, 5); r.v.forEach((x) => assert.ok(x >= 0 && x <= MAX)); r.g.forEach((x) => assert.ok(x >= 0 && x <= 5)); turns += r.log.some((l) => l.turn.length); const t = impactTask(d, p); assert.equal(t.items.length, 6); t.items.forEach((x) => assert.ok(x.s && t.groups[x.g])); assert.equal(new Set(t.items.map((x) => x.s)).size, 6); }
  assert.ok(turns > 0, 'legyen olyan út, ahol egy csoport szembefordul');
});
test('mentés: hibás adat nem rontja el a szimulátort és az ügyet', () => {
  for (const bad of [null, 5, { picks: 'x' }, { picks: [0, 9, 1], seen: 99, stage: 8, q: [7] }]) { const s = cleanDeep(bad, DEEP[0]); assert.ok(s.picks.length <= 1 && s.seen <= s.picks.length && s.stage === 0); runDeep(DEEP[0], s.picks); }
  const c = DEEP_CASES[0]; const s = cleanDeepCase({ open: ['sarffy', 'nincs', 'sarffy'], rate: { sarffy: { near: 9, fit: [5, 1], done: true } }, strong: ['kamaras'], h: 7, stage: 9 }, c);
  assert.deepEqual(s.open, ['sarffy']); assert.equal(s.rate.sarffy.done, false); assert.deepEqual(s.strong, []); assert.equal(s.h, null); assert.equal(s.stage, 0);
});
test('nagy ügyek: megoldhatók, a túlzott bizonyosság és a hiányzó kulcsforrás kiderül', () => {
  for (const c of DEEP_CASES) { const keys = c.ev.filter((e) => e.key).map((e) => e.id); assert.equal(c.ev.length, 8); assert.ok(keys.length < c.budget); c.ev.forEach((e) => { assert.equal(e.fit.length, 3); assert.ok(NEAR[e.near] && e.w); });
    assert.equal(taskProblem({ ...c.mid.task, prompt: 'Rendezd a kártyákat!' }) || null, null, c.id);
    const open = [...new Set([...keys, ...c.verdict.strong])]; assert.ok(open.length <= c.budget);
    const s = { open, h: c.verdict.h, sure: c.verdict.sure, strong: c.verdict.strong.slice(0, 2) }; assert.ok(judgeDeep(c, s).ok, c.id);
    assert.equal(judgeDeep(c, { ...s, sure: 'biztos' }).sure, false); assert.ok(judgeDeep(c, { ...s, open: s.strong }).miss.length > 0);
    assert.ok(gradeEv(c.ev[0], { near: c.ev[0].near, fit: c.ev[0].fit }).fit.every(Boolean)); }
});
test('fogalmak: minden hivatkozás él, a helyzet nem árulja el a fogalmat', () => {
  assert.equal(Object.keys(byId).length, CONCEPTS.length); const hs = CONCEPTS.flatMap((c) => c.h); assert.equal(new Set(hs).size, hs.length);
  for (const c of CONCEPTS) { assert.ok(GROUPS.some((g) => g[0] === c.g)); assert.equal(c.h.length, 2); assert.equal(c.j.length, 3); assert.equal(c.m.length, 3); c.m.forEach((m) => assert.ok(byId[m], `${c.id}→${m}`));
    const stem = c.t.toLowerCase().split(/[ (,]/)[0]; c.h.forEach((h) => assert.ok(!h.toLowerCase().includes(stem), `${c.id}: ${h}`)); }
  assert.ok(inText('A jobbágy kapuadót fizetett a királynak.').some((c) => c.id === 'jobbagy')); assert.deepEqual(inText(''), []); assert.ok(!inText('A dualizmus vallási tanítás volt.', -500).length);
});
test('nagy ívek: mindkét sáv minden cellája kész, a korszakválasztás helyes', () => {
  assert.equal(SHIFTS.length, EPOCHS.length); for (const e of EPOCHS) { e.k.forEach((k) => assert.ok(byId[k], k)); for (const [k] of THREADS) for (const l of ['w', 'h']) assert.equal(e[l][k].length, 2, `${e.id}/${l}/${k}`); }
  for (const l of ['w', 'h']) for (const [k] of THREADS) assert.equal(new Set(EPOCHS.map((e) => e[l][k][0])).size, EPOCHS.length, `${l}/${k}`);
  assert.equal(epochOf(1308, 1342).id, 'keso'); assert.equal(epochOf(1867, 1914).id, 'ipari'); assert.equal(epochOf(-3000, -500).id, 'kelet'); assert.equal(epochOf(1990, 9999).id, 'ma'); assert.equal(epochOf(undefined), null);
});
test('állandó keverés: ugyanaz a sorrend, minden elem megmarad', () => { const a = stable(['a', 'b', 'c', 'd'], 'x'); assert.deepEqual(a, stable(['a', 'b', 'c', 'd'], 'x')); assert.equal(new Set(a.map((x) => x[0])).size, 4); assert.ok(new Set(['p', 'q', 'r', 's', 't', 'u'].map((k) => stable([0, 1, 2], k)[0][0])).size > 1); });
