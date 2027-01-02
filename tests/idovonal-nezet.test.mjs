import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { szintSzuro, korszakCsoportok } from '../src/idovonalNezet.js';

const ERAS = [[476, '#1', 'Ókor'], [1492, '#2', 'Középkor'], [Infinity, '#3', 'Újkor']];
const l = [{ id: 'c', from: 1000, to: 1301 }, { id: 'a', from: -3000, to: 476 }, { id: 'b', from: 476, to: 900, emelt: true }];

test('középszinten az emelt szóbeli témakörei nem látszanak, emelt szinten minden lecke igen', () => {
  assert.deepEqual(szintSzuro(l, 'kozep', (c) => c.emelt).map((c) => c.id), ['c', 'a']);
  assert.equal(szintSzuro(l, 'emelt', (c) => c.emelt).length, 3);
});
test('a leckék korszakonként, időrendben állnak, üres korszak nélkül, és egy sem vész el', () => {
  const g = korszakCsoportok(l, ERAS);
  assert.deepEqual(g.map((x) => [x.nev, x.leckek.map((c) => c.id)]), [['Ókor', ['a']], ['Középkor', ['b', 'c']]]);
});
test('a Cornell-jegyzetben nincs automatikus elválasztás', () => {
  const css = readFileSync('src/jegyzet-tordeles.css', 'utf8');
  assert.match(css, /hyphens: none/); assert.match(css, /text-align: left/); assert.doesNotMatch(css, /hyphens: auto|justify/);
  assert.match(readFileSync('src/main.jsx', 'utf8'), /jegyzet-tordeles\.css/);
});
