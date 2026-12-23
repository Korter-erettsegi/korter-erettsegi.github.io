import test from 'node:test';
import assert from 'node:assert/strict';
import { markMistake, mistakeItems, legacyLevelFor, levelKey } from '../src/tanulasiUt.js';

test('a rossz válasz felkerül a hibalistára, a jó leveszi', () => {
  let l = markMistake({}, 'a', false, 5);
  l = markMistake(l, 'b', false, 3);
  assert.deepEqual(mistakeItems([{ id: 'a' }, { id: 'b' }, { id: 'c' }], l).map((i) => i.id), ['b', 'a']);
  assert.deepEqual(markMistake(l, 'a', true, 9), { b: 3 });
});

test('csak az adott tantárgy hibái jönnek', () => {
  assert.deepEqual(mistakeItems([{ id: 'f1' }], { t1: 1, f1: 2 }).map((i) => i.id), ['f1']);
});

test('a szintfelmérés kulcsa tantárgyanként más, és nem a Leckék oldalé', () => {
  assert.notEqual(levelKey('tortenelem'), levelKey('foldrajz'));
  assert.notEqual(levelKey('tortenelem'), 'kortar-szint');
});

test('a régi közös eredmény csak a saját tantárgyához kerül', () => {
  const old = { pct: 50, weak: ['1. Az ókor'] };
  assert.equal(legacyLevelFor(old, ['1. Az ókor', '4. Az újkor']), old);
  assert.equal(legacyLevelFor(old, ['1. Föld']), null);
  assert.equal(legacyLevelFor(null, ['1. Föld']), null);
});
