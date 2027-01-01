import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const DIR = new URL('../public/assets/korter/nyito/', import.meta.url);
// a kezdőlap két fájl: az oldal és az egységes első képernyő
const home = ['pages/Home.jsx', 'diak/Kezdolap.jsx'].map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')).join('\n');

test('nyitóoldal: minden ikon és panoráma megvan, és könnyű', () => {
  for (const n of ['tortenelem', 'foldrajz', 'haladas', 'terkep-arena', 'gyakorlas', 'jatekter']) {
    const f = new URL(`${n}.webp`, DIR);
    assert.ok(existsSync(f), n);
    assert.ok(statSync(f).size < 60_000, `${n} túl nagy`);
  }
  for (const n of ['tortenelem', 'foldrajz']) for (const w of [800, 1536]) assert.ok(existsSync(new URL(`${n}-panorama-${w}.webp`, DIR)), `${n} ${w}`);
});

test('nyitóoldal: a korábbi modulok és linkcélok megmaradtak', () => {
  for (const to of ['/konyv', '/tanulasi-ut', '/csarnokok', '/hosproba', '/tanulj-tanulni', '/arena']) assert.ok(home.includes(to), to);
  for (const c of ['<EmeltCard />', '<Room ', '<Kereso ']) assert.ok(home.includes(c), c);
});

test('Hol tartottam: a haladás a mentett lecke altémájának kész leckéiből számolódik', async (t) => {
  // az altemak.js JSON-t importál, ezért a Vite tölti be (a Node önmagában nem tudná)
  const vite = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), configFile: false, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true } });
  t.after(() => vite.close());
  const { subtopicForLesson, lessonsOfSub, lessonsFromMaterials, progressOf } = await vite.ssrLoadModule('/src/altemak.js');
  const subs = ['6.5.1', '6.5.2', '6.5.3'].map((num) => ({ num, label: num }));
  const lessons = lessonsFromMaterials([{ id: 'm', digest: { chapters: [{ idx: 0, subs }] } }]);
  const sub = subtopicForLesson('6.5.2', '6.5.2');
  const list = lessonsOfSub(lessons, sub.id);
  assert.equal(list.length, 3);
  assert.equal(progressOf(list, new Set()), 0);
  assert.equal(progressOf(list, new Set([list[0].key, list[1].key])), 67);
  assert.equal(progressOf(list, null), null); // tanárnál nincs saját adat: nem írunk ki kitalált értéket
});
