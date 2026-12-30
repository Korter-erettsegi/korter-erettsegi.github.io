// Középszintű anyagban nem szerepelhet olyan fogalom, személy vagy helynév, amely a lexikában csak emelt szintű.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SZINTFELMERO } from '../src/szintfelmeroKerdesek.js';
import { FOLD_TOPO, FOLD_VEGYES, TORI_FORRAS } from '../src/szimulacioFeladattar.js';

const lex = JSON.parse(readFileSync(new URL('../public/data/lexika.json', import.meta.url))).filter((i) => i.l !== 'alt' && i.c !== 'évszám');
const koznapi = new Set(['szoros', 'folyás', 'mill']); // köznapi szóval egyező alakok
const nev = (i) => i.t.toLowerCase().replace(/\s*\(.*\)/, '').trim();
const kozep = new Set(lex.filter((i) => i.l === 'kozep').map(nev));
const emelt = lex.filter((i) => i.l === 'emelt' && nev(i).length > 3 && !kozep.has(nev(i)) && !koznapi.has(nev(i)));
const talal = (s, szoveg) => emelt.filter((i) => i.s === s && new RegExp(`(^|[^\\p{L}])${nev(i).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u').test(szoveg.toLowerCase())).map((i) => i.t);

test('szintfelmérő, középszint', () => {
  for (const s of ['tortenelem', 'foldrajz']) for (const q of SZINTFELMERO[s].kozep) {
    assert.deepEqual(talal(s, [q.kerdes, ...q.valaszok, q.magyarazat, q.forras?.szoveg].join(' | ')), [], q.kerdes);
  }
});

test('szimuláció, középszinten is szereplő saját feladatok', () => {
  for (const t of TORI_FORRAS.filter((x) => x.szint === 'mind')) assert.deepEqual(talal('tortenelem', [t.tema, t.forras, t.kihez, t.hatas].join(' | ')), [], t.tema);
  for (const t of [...FOLD_VEGYES, ...FOLD_TOPO].filter((x) => x.szint === 'mind')) assert.deepEqual(talal('foldrajz', [t.kerdes, ...t.valaszok].join(' | ')), [], t.kerdes);
});
