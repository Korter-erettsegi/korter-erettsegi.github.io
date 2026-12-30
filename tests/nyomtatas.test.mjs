import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';

const olvas = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const lab = olvas('nyomtatas/lablec.js');
const idegen = new RegExp(lab.match(/const IDEGEN_KEP = \/(.+)\/i;/)[1], 'i');

test('a tankönyvi, atlasz- és feltöltött képek idegennek számítanak, a saját képek nem', () => {
  const t = 'https://x.supabase.co/functions/v1/fajl/';
  for (const u of ['atlasz/tort-23.webp?k=a', 'tortk/9/12.webp', 'fold/9/3.webp', 'abrak/a.png', '3c299fd1-e6dc-4825-b9e9-2c94f1befdcc/a.webp']) assert.ok(idegen.test(t + u), u);
  assert.ok(idegen.test('https://x.supabase.co/storage/v1/object/public/tananyag/abrak/a.png'));
  for (const u of ['https://toriflow.hu/assets/terkepek/a.webp', './logo.png', 'data:image/png;base64,AA', `${t}tetelek/a.webp`]) assert.ok(!idegen.test(u), u);
});
test('a lábléc minden lapra kerül, az idegen lapra nem', () => {
  assert.match(lab, /WEB = 'toriflow\.hu'/); assert.match(lab, /EMAIL = 'toriflow\.info@gmail\.com'/);
  assert.match(lab, /@page idegen \{[^`]*@bottom-left \{ \$\{ures\} \}/);
  assert.match(olvas('main.jsx'), /lablecIndit\(\)/);
});
test('a Cornell-jegyzet a rendezett íven nyomtatódik, nem a képernyő másolataként', () => {
  assert.match(olvas('pages/Cornell.jsx'), /cornellNyomtat\(ivAdat\(\)\)/);
  assert.doesNotMatch(olvas('pages/Cornell.jsx') + olvas('pages/CornellMaker.jsx'), /printing-c/);
});
