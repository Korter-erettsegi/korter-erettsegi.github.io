// A leckék összefüggő szövege: a listában szereplő minden lecke létezik, folyó szöveg, és középszinten is ép marad.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { szovegSzinten } from '../src/leckeSzint.js';
const gy = new URL('../public/data/szoveg/', import.meta.url);
const lista = JSON.parse(readFileSync(new URL('lista.json', gy), 'utf8'));
test('leckeszöveg: a lista és a fájlok egyeznek', () => {
  const van = readdirSync(gy, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => readdirSync(new URL(`${d.name}/`, gy)).map((f) => `${d.name}/${f.replace('.md', '')}`));
  assert.deepEqual([...lista].sort(), van.sort());
});
test('leckeszöveg: bekezdésekből áll, nincs benne felsorolás és pontosvessző, a lecke létezik', () => {
  for (const k of lista) {
    const t = readFileSync(new URL(`${k}.md`, gy), 'utf8');
    assert.ok(existsSync(new URL(`../public/data/cornell/${k}.json`, import.meta.url)), k);
    assert.doesNotMatch(t, /^\s*(?:[-*•]|\d+[.)])\s/m, k); assert.ok(!t.includes(';'), k); assert.ok(!/[<>]/.test(t), k);
    assert.ok(t.split(/\s+/).length >= 500 && /^## Összegzés$/m.test(t), k);
    const kozep = szovegSzinten(t, 'kozep'); assert.ok(!kozep.includes('Emelt szint:'), k); assert.doesNotMatch(kozep, /^## [^\n]+\s+(?=## )/m, `${k}: üres fejezet középszinten`);
  }
});
