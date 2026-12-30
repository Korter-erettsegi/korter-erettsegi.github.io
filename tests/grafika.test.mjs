// A grafikai csomag helye: a képek neve és mérete jó, a kiírás minden várt fájlt felsorol
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ellenoriz, KELL } from '../tools/grafika/ellenoriz.mjs';
import { HAZAK } from '../src/varfoglalo/szabaly.js';

test('a berakott képek neve, mérete és átlátszósága megfelel a kiírásnak', () => { assert.deepEqual(ellenoriz('src/grafika').baj, []); });
test('a kiírás minden fájlt megnevez, és minden csapatnak van címerhelye', () => {
  const k = readFileSync('src/grafika/KIIRAS.md', 'utf8'); for (const l of Object.values(KELL)) for (const n of Object.keys(l)) assert.ok(k.includes(`\`${n}.webp\``), n);
  assert.equal(Object.keys(KELL.varfoglalo).filter((n) => n.startsWith('cimer-') && n !== 'cimer-varfoglalo').length, HAZAK.length);
  const t = readFileSync('src/varfoglalo/Terkep.jsx', 'utf8'); for (const [, jel] of HAZAK) assert.ok(t.includes(`'${jel}':`), jel);
});
