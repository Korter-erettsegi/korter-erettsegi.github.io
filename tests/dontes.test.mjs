import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS } from '../src/dontes/data.js';
import { run, cleanSim } from '../src/dontes/rules.js';
import { checkTask } from '../src/escape/check.js';

const paths = (sc) => sc.steps.reduce((a, s) => a.flatMap((p) => s.o.map((_, k) => [...p, k])), [[]]);
test('nincs egyértelműen legjobb válasz, és a hivatkozások érvényesek', () => {
  for (const sc of SCENARIOS) {
    assert.equal(sc.ends.length, 3);
    sc.steps.forEach((s, i) => {
      assert.ok(s.real && s.year && s.o.length === 3);
      s.o.forEach((a, x) => s.o.forEach((b, y) => { if (x !== y) assert.ok(a.d.some((n, k) => n < b.d[k]), `${sc.id}/${i}: ${x} uralja: ${y}`); }));
      (s.echo || []).forEach((e) => assert.ok(e.step < i && sc.steps[e.step].o[e.pick] && e.x));
    });
    assert.ok(checkTask(sc.match, Object.fromEntries(sc.match.pairs)).ok);
  }
});
test('minden döntési út végigszámolható, a mutatók 0 és 10 között maradnak, mindhárom lehet a legerősebb', () => {
  let n = 0;
  for (const sc of SCENARIOS) {
    const top = new Set();
    for (const p of paths(sc)) { const r = run(sc, p); n++; assert.equal(r.log.length, 5); r.log.forEach((l) => l.values.forEach((v) => assert.ok(v >= 0 && v <= 10))); top.add(r.values.indexOf(Math.max(...r.values))); }
    assert.equal(top.size, 3, sc.id);
  }
  assert.equal(n, 486);
});
test('késleltetett hatás és sérült mentés', () => {
  const m = SCENARIOS[1]; assert.equal(run(m, [0, 1, 1, 1, 1]).log[4].echo.length, 2); assert.equal(run(m, [2, 2, 1, 1, 1]).log[4].echo.length, 0);
  assert.deepEqual(cleanSim({ picks: [0, 9, 1], seen: 7, matched: true, done: true }, m), { picks: [0], seen: 1, matched: false, done: false });
  assert.deepEqual(cleanSim('x', m), { picks: [], seen: 0, matched: false, done: false });
});
