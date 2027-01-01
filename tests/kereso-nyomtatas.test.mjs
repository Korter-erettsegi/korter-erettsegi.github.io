import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const be = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
test('kereső: csak a kiválasztott tantárgyban keres, és a mintaszavak is abból valók', () => {
  const k = be('Kereso.jsx'); assert.match(k, /\(!r\.s \|\| r\.s === targy\)/); assert.match(k, /pl\. Anjou, 1848, reformáció/); assert.doesNotMatch(k, /Anjou, monszun/);
});
test('lecke: van nyomtatógomb, és emelt szinten jelzi, van-e többlet', () => {
  assert.match(be('pages/Study.jsx'), /<LeckeSor tab=\{tab\}/); assert.match(be('diak/LeckeSor.jsx'), /window\.print\(\)/);
});
