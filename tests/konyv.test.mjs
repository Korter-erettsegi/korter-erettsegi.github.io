import test from 'node:test';
import assert from 'node:assert/strict';
import { fejezetCim, konyvLapok, lapozasIrany } from '../src/konyvLapok.js';

const T = [{ key: 'T01', num: 1, title: 'A', subs: [{ id: 'T01_1', num: '1.1', title: 'a' }, { id: 'T01_2', num: '1.2', title: 'b' }] }];
const L = (key, subs, subject = 'tortenelem') => ({ key, subs, subject, label: key });

test('egy lecke egyszer szerepel, de minden altémájánál megtalálható', () => {
  const { lapok, tartalom } = konyvLapok(T, [L('x', ['T01_1', 'T01_2']), L('y', ['T01_2'])], 'tortenelem');
  assert.deepEqual(lapok.map((l) => l.kind), ['cover', 'toc', 'chapter', 'chapter']);
  assert.deepEqual(tartalom[0].subs.map((s) => s.fejezetek.map((f) => f.lap)), [[2], [2, 3]]);
  assert.deepEqual(lapok[2].helyek.map((h) => h.sub.id), ['T01_1', 'T01_2']);
});

test('a másik tantárgy nem kerül be, a be nem sorolt lecke nem vész el', () => {
  const { lapok, tovabbi } = konyvLapok(T, [L('x', []), L('f', ['T01_1'], 'foldrajz')], 'tortenelem');
  assert.equal(lapok.length, 3);
  assert.equal(tovabbi[0].lap, 2);
});

test('a fejezetcímből a lecke száma lekerül', () => {
  assert.equal(fejezetCim('1.1.1. Az egyes civilizációk'), 'Az egyes civilizációk');
  assert.equal(fejezetCim('2.6–7. Ásványok'), 'Ásványok');
  assert.equal(fejezetCim('V.1. Klíma'), 'Klíma');
  assert.equal(fejezetCim('XX'), 'XX');
});

test('a tartalomjegyzék minden pontja a saját leckéjének lapjára mutat', () => {
  const { lapok, tartalom } = konyvLapok(T, [L('x', ['T01_2']), L('y', ['T01_1', 'T01_2']), L('z', ['T01_1'])], 'tortenelem');
  for (const s of tartalom[0].subs) for (const f of s.fejezetek) assert.equal(lapok[f.lap].lesson.key, f.lesson.key);
});

test('a lap jobb fele előre, a bal fele vissza lapoz', () => {
  assert.equal(lapozasIrany(390, 20, 350), 1);
  assert.equal(lapozasIrany(30, 20, 350), -1);
});
