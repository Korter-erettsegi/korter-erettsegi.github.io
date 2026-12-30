import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FOLD_TOPO, FOLD_VEGYES, TORI_FORRAS } from '../src/szimulacioFeladattar.js';
import { VIZSGA, elarulja, esszeTiltott, jegy, osszeallit, pontoz, terjedelemNelkul } from '../src/szimulacio.js';

const load = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}.json`, import.meta.url)));
const lex = load('lexika'); const esszek = load('esszek');
const mag = (n) => { let s = n; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; };
const sorok = [];
for (const s of ['tortenelem', 'foldrajz']) for (const z of ['kozep', 'emelt']) for (let i = 1; i <= 60; i++) sorok.push(osszeallit(s, z, lex, esszek, mag(i * 7919)));
const osszes = (r) => [...r.topo, ...r.tasks.flatMap((t) => t.al)];

test('a pontszámok a hivatalos szerkezetet követik', () => {
  for (const r of sorok) {
    const v = VIZSGA[r.subject][r.szint];
    const essze = Object.values(v.esszek || {}).reduce((a, e) => a + e.pont, 0);
    assert.equal(osszes(r).length + essze, v.max, `${r.subject} ${r.szint}`);
    if (r.subject === 'tortenelem') { assert.equal(r.tasks.length, 12); assert.equal(osszes(r).length, 50); assert.equal(essze, 50); }
    else assert.equal(r.topo.length, 20);
  }
});

test('minden kérdésnek négy különböző válasza van, köztük a jó', () => {
  for (const r of sorok) for (const a of osszes(r)) {
    assert.equal(new Set(a.opts).size, 4, a.kerdes); assert.ok(a.opts.includes(a.jo), a.kerdes);
  }
});

test('egy feladatsoron belül nincs ismétlés, a feladatsorok pedig eltérnek', () => {
  for (const r of sorok) {
    const id = osszes(r).map((a) => a.lexId).filter(Boolean);
    assert.equal(new Set(id).size, id.length);
    assert.equal(new Set(r.tasks.map((t) => t.forras).filter(Boolean)).size, r.tasks.filter((t) => t.forras).length);
  }
  for (const s of ['tortenelem', 'foldrajz']) for (const z of ['kozep', 'emelt']) {
    const l = sorok.filter((r) => r.subject === s && r.szint === z).map((r) => osszes(r).map((a) => a.lexId).filter(Boolean));
    for (let i = 1; i < l.length; i++) { const e = new Set(l[i - 1]); assert.ok(l[i].filter((x) => e.has(x)).length < l[i].length * 0.5, `${s} ${z}`); }
  }
});

test('középszinten csak középszintű, emelt szinten emelt anyag is van', () => {
  const l = Object.fromEntries(lex.map((i) => [i.id, i.l]));
  for (const r of sorok) {
    const szintek = osszes(r).filter((a) => a.lexId).map((a) => l[a.lexId]);
    if (r.szint === 'kozep') assert.ok(szintek.every((x) => x === 'kozep')); else assert.ok(szintek.includes('emelt') && !szintek.includes('alt'));
  }
});

test('a kérdés nem árulja el a választ', () => {
  assert.ok(elarulja('Mohács', 'A mohácsi csata')); assert.ok(!elarulja('Buda', 'A hódoltság központja'));
  const t = Object.fromEntries(lex.map((i) => [i.id, i.t]));
  for (const r of sorok) for (const a of osszes(r)) if (a.lexId && a.jo === t[a.lexId]) assert.ok(!elarulja(a.jo, a.kerdes), a.kerdes);
});

test('az esszék: minden fajtából kettő, a rövid és a hosszú eltérő korszakból', () => {
  for (const r of sorok.filter((x) => x.subject === 'tortenelem')) {
    assert.deepEqual(Object.keys(r.esszek), Object.keys(VIZSGA.tortenelem[r.szint].esszek));
    for (const l of Object.values(r.esszek)) { assert.equal(l.length, 2); assert.ok(l.every((e) => e.task.length > 40 && !/\d+–\d+ szó/.test(e.task) && e.T.length && e.E.length)); }
    const v = { rovid: r.esszek.rovid[0].id };
    assert.ok(esszeTiltott(r.esszek, v, 'hosszu', r.esszek.hosszu[0])); assert.ok(!esszeTiltott(r.esszek, v, 'hosszu', r.esszek.hosszu[1]));
  }
});

test('pontozás és jegy', () => {
  for (const r of sorok) {
    const v = Object.fromEntries(osszes(r).map((a) => [a.id, a.jo]));
    const p = pontoz(r, v, { rovid: 99, hosszu: 99, komplex: 99 });
    assert.equal(p.ossz, p.max); assert.equal(p.pct, 100); assert.equal(pontoz(r, {}).ossz, 0);
  }
  assert.equal(jegy(60, 'emelt'), 5); assert.equal(jegy(60, 'kozep'), 4); assert.equal(jegy(24, 'kozep'), 1);
});

test('szintszabály: középszintű sorban nincs emelt jelölésű elem és esszé', () => {
  const level = Object.fromEntries(esszek.map((e) => [e.id, e.level]));
  const csakEmelt = [...FOLD_TOPO, ...FOLD_VEGYES].filter((x) => x.szint === 'emelt').map((x) => x.kerdes);
  assert.ok([...TORI_FORRAS, ...FOLD_VEGYES, ...FOLD_TOPO].every((x) => ['mind', 'emelt'].includes(x.szint)));
  let emeltEssze = 0; let kozepEssze = 0;
  for (const r of sorok) {
    const e = Object.values(r.esszek).flat().map((x) => level[x.id]);
    if (r.szint === 'kozep') {
      assert.ok(e.every((x) => x === 'kozep')); assert.ok(!r.esszek.komplex);
      assert.ok(osszes(r).every((a) => !csakEmelt.includes(a.kerdes)));
    } else { emeltEssze += e.filter((x) => x === 'emelt').length; kozepEssze += e.filter((x) => x === 'kozep').length; }
  }
  assert.ok(emeltEssze > 0 && kozepEssze > 0);
});

test('minden esszéhez tartozik forrás', () => {
  const m = load('forrasok').esszek;
  for (const e of esszek) assert.ok(m[e.id]?.length >= 2, e.id);
});

test('a terjedelem kimarad, de a feladat szövege megmarad', () => {
  for (const e of esszek) {
    const t = terjedelemNelkul(e.task);
    assert.ok(!/\d+\s*–\s*\d+\s*szó/.test(t), t);
    assert.ok(t.length > 60 && /[.!?)]$/.test(t) && e.task.startsWith(t.slice(0, 15)), `${e.id}: ${t}`);
    assert.ok(e.task.length - t.length < 70, `${e.id}: ${t}`);
  }
});
