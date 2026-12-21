import test from 'node:test';
import assert from 'node:assert/strict';
import { INTERVALS, stateOf, applyAnswer, summarize, topicSummary, reviewQueue } from '../src/lexMemory.js';

const D = 86400000;

test('intervallumok', () => assert.deepEqual(INTERVALS, [1, 3, 7, 14, 30, 60]));

test('stateOf állapotai', () => {
  assert.equal(stateOf(undefined, 0).status, 'uj');
  const f = stateOf({ box: 0, last: 0 }, 0.4 * D);
  assert.equal(f.status, 'friss'); assert.equal(f.opacity, 1);
  const h = stateOf({ box: 0, last: 0 }, 0.75 * D);
  assert.equal(h.status, 'halvanyul'); assert.ok(Math.abs(h.opacity - 0.725) < 0.01);
  const l = stateOf({ box: 0, last: 0 }, 1 * D);
  assert.equal(l.status, 'lejart'); assert.equal(l.opacity, 0.35);
  assert.equal(stateOf({ box: 1, last: 0 }, 2 * D).status, 'halvanyul');
  assert.equal(stateOf({ box: 9, last: 0 }, 59 * D).status, 'halvanyul');
  const fut = stateOf({ box: 0, last: 5 * D }, 0);
  assert.equal(fut.status, 'friss'); assert.equal(fut.opacity, 1);
});

test('applyAnswer', () => {
  assert.deepEqual(applyAnswer(undefined, true, 7), { box: 0, last: 7 });
  assert.deepEqual(applyAnswer({ box: 2, last: 0 }, true, 9), { box: 3, last: 9 });
  assert.equal(applyAnswer({ box: 2, last: 0 }, false, 9), null);
});

test('summarize: ismeretlen azonosító kimarad', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const mem = { a: { box: 0, last: 10 * D }, b: { box: 0, last: 0 }, zzz: { box: 0, last: 10 * D } };
  assert.deepEqual(summarize(items, mem, 10 * D), { total: 3, known: 2, fading: 0, due: 1 });
});

test('topicSummary: 80%-szabály', () => {
  const items = [];
  for (let i = 0; i < 5; i++) items.push({ id: `A${i}`, tm: 'A' }, { id: `B${i}`, tm: 'B' });
  const mem = {};
  for (let i = 0; i < 4; i++) mem[`A${i}`] = { box: 0, last: 0 };
  for (let i = 0; i < 3; i++) mem[`B${i}`] = { box: 0, last: 0 };
  assert.deepEqual(topicSummary(items, mem, 0), { total: 2, known: 1 });
});

test('reviewQueue: 20 elem, legrégebbi elöl', () => {
  const items = []; const mem = {};
  for (let i = 0; i < 25; i++) { items.push({ id: `x${i}` }); mem[`x${i}`] = { box: 0, last: (25 - i) * 1000 }; }
  const q = reviewQueue(items, mem, 100 * D);
  assert.equal(q.length, 20);
  assert.equal(q[0].id, 'x24');
});
