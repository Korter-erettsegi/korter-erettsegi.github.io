import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, newStep, cleanData, cleanTask, tidyTask, taskProblem, problems, exportText, importText, solution, mixOptions, MAX_STEPS } from '../src/missions/rules.js';
import { LIBRARY } from '../src/missions/library.js';
import { checkTask } from '../src/escape/check.js';

test('minden kész feladat érvényes és egyedi nevű a listában', () => {
  assert.ok(LIBRARY.length > 20);
  for (const x of LIBRARY) { const t = cleanTask(x.task); assert.equal(taskProblem(t), null, x.title); assert.ok(checkTask(t, solution(t)).ok); }
  const k = LIBRARY.map((x) => x.from + x.title + x.task.type); assert.equal(new Set(k).size, k.length);
});
test('az üres új feladat egyik típusnál sem menthető', () => { for (const [t] of TYPES) assert.ok(taskProblem(newStep(t).task), t); });
test('üres sorok elhagyásakor a helyes válasz a helyén marad', () => {
  const c = tidyTask({ type: 'choice', prompt: 'x', options: ['', 'a', '', 'b'], answer: 3 }); assert.deepEqual([c.options, c.answer], [['a', 'b'], 1]);
  const m = tidyTask({ type: 'multi', prompt: 'x', options: ['a', '', 'b', 'c'], answers: [0, 3] }); assert.deepEqual(m.answers, [0, 2]);
  const s = tidyTask({ type: 'sort', prompt: 'x', groups: ['A', '', 'B'], items: [{ s: 'x', g: 2 }, { s: 'y', g: 1 }] }); assert.deepEqual(s.items.map((i) => i.g), [1, -1]); assert.ok(taskProblem(s));
  assert.ok(taskProblem({ type: 'choice', prompt: 'x', options: ['a', 'b', ''], answer: 2 }));
});
test('kevert válaszoknál is a helyes válasz a helyes', () => {
  for (let i = 0; i < 50; i++) for (const x of LIBRARY) { const t = mixOptions(x.task); assert.ok(checkTask(t, solution(t)).ok); if (t.type === 'choice') assert.equal(t.options[t.answer], x.task.options[x.task.answer]); }
});
test('nem egyértelmű feladatok kiszűrése', () => {
  assert.ok(taskProblem({ type: 'match', prompt: 'x', pairs: [['a', '1'], ['b', '1']] })); assert.ok(taskProblem({ type: 'order', prompt: 'x', items: ['a', 'a'] })); assert.ok(taskProblem({ type: 'choice', prompt: 'x', options: ['a', 'a'], answer: 0 }));
});
test('export–import oda-vissza, új azonosítókkal; hibás fájl elutasítva', () => {
  const m = { title: 'Próba', subject: 'foldrajz', data: cleanData({ intro: 'b', steps: LIBRARY.slice(0, 5).map((x) => ({ ...x, id: 'a1' })) }) };
  assert.equal(new Set(m.data.steps.map((s) => s.id)).size, 5); assert.deepEqual(problems(m), []);
  const { m: r, lost } = importText(exportText(m)); assert.equal(lost, 0); assert.deepEqual(r.data.steps.map((s) => s.task), m.data.steps.map((s) => s.task)); assert.ok(r.data.steps.every((s, i) => s.id !== m.data.steps[i].id));
  for (const bad of ['{', '[]', '{"korter":"mas","data":{}}', '{"korter":"kuldetes","data":{"steps":[{"task":{"type":"script"}}]}}', 'x'.repeat(300001)]) assert.throws(() => importText(bad));
  assert.equal(cleanData({ steps: Array(99).fill({ task: { type: 'code', prompt: 'x', answers: ['a'] } }) }).steps.length, MAX_STEPS);
  assert.ok(!('evil' in cleanTask({ type: 'code', prompt: 'x', answers: ['a'], evil: 1 })));
});
