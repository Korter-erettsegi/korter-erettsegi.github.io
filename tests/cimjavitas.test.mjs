import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { cimSorszam, javitottCim } from '../src/cimJavitas.js';

const dir = new URL('../supabase/', import.meta.url);
const sql = readFileSync(new URL(readdirSync(dir).find((f) => /cimjavitas-2026-12-23\.sql$/.test(f)), dir), 'utf8');
const pairs = [...sql.matchAll(/set title = '([^']+)' where title (?:=|like) '([^']+)'/g)].map((m) => [m[2].replace('%', ''), m[1]]);

test('az új címek sorrendje megegyezik a régi, tankönyvi sorrenddel', () => {
  assert.equal(pairs.length, 12);
  const sorted = [...pairs].reverse().sort((a, b) => cimSorszam(a[1]) - cimSorszam(b[1]) || a[1].localeCompare(b[1], 'hu'));
  assert.deepEqual(sorted.map(([old]) => parseInt(old, 10)), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test('a kód és az SQL ugyanazokat a címeket adja, az új cím változatlan marad', () => {
  for (const [old, neu] of pairs) {
    if (!old.startsWith('4. ')) assert.equal(javitottCim(old), neu);
    assert.equal(javitottCim(neu), neu);
  }
});
