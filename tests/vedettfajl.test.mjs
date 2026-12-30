import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const o = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const U = '068d1884-add1-4761-912f-5fc26b29841f';
test('védett: a tananyagok, tételek diasorok, ábrák, atlaszlapok és tankönyvi oldalak; nyilvános: a plakát és a hang', async () => {
  globalThis.localStorage = { getItem: () => JSON.stringify({ jegy: 'd.1.a' }), setItem() {}, removeItem() {} };
  const src = o('src/fajlJegy.js').replace(/import \{[^}]*\} from '\.\/config\.js';/, "const SUPABASE_URL='https://x.hu', SUPABASE_ANON_KEY='k';");
  const m = await import(`data:text/javascript,${encodeURIComponent(src)}`);
  for (const p of [`${U}/a.pdf`, 'tetelek/1/a.docx', 'diasor/a.jpg', 'abrak/a.webp', 'atlasz/oh-kozep/p-006.jpg', 'atlasz/tort-04.webp', 'tortk/9/12.webp', 'altort/5/5-1-1.json', 'fold/9/9-1-1.webp', 'fgy/tasks.json', 'fgy-e/m/m54-1.webp']) assert.equal(m.vodor(p), 'tananyag-vedett', p);
  for (const p of ['foldtortenet/ov/a.json', 'assets/korter/a.webp', 'plakat/x.json', 'hang/szobeli/a.mp3', `cornell/${U}/0.jpg`]) assert.equal(m.vodor(p), 'tananyag', p);
  assert.match(m.vedettCim(`${U}/á b.pdf`), /functions\/v1\/fajl\/.*%C3%A1%20b\.pdf\?k=d\.1\.a$/);
  assert.match(m.frissCim(`https://x.hu/storage/v1/object/public/tananyag/${U}/a.png`), /\?k=/); assert.equal(m.frissCim('https://x.hu/storage/v1/object/public/tananyag/plakat/a.webp'), 'https://x.hu/storage/v1/object/public/tananyag/plakat/a.webp');
  globalThis.document = { baseURI: 'https://k.hu/' };
  assert.match(m.lapCim('tortk/9/12.webp'), /functions\/v1\/fajl\/tortk\/9\/12\.webp\?k=/); assert.match(m.lapCim('https://x.hu/storage/v1/object/public/tananyag/atlasz/oh-kozep/p-006.jpg'), /fajl\/atlasz\/oh-kozep\/p-006\.jpg\?k=/); assert.equal(m.lapCim('assets/a.webp'), 'https://k.hu/assets/a.webp');
});
test('a kliens, a szerverfüggvények és az adatbázis ugyanazt a mappaszabályt használja', () => {
  for (const f of ['src/fajlJegy.js', 'supabase/functions/fajl/index.ts', 'supabase/functions/kortar-ai/index.ts', 'supabase/112_vedett_konyvek.sql']) assert.match(o(f), /tetelek\|diasor\|abrak\|atlasz\|tortk\|altort\|fold\|fgy\|fgy-e\)(\\)?\//, f);
});
test('jegy nélkül nincs fájl, és a nem közzétett anyag diáknak tiltott', () => { const s = o('supabase/functions/fajl/index.ts'); assert.match(s, /if \(!ki\) return json\(.*401\)/); assert.match(s, /ki === 'd' && !\(await kozzetett\(ut\)\)/); });
test('a program sehol nem tölt be könyvoldalt közvetlenül a nyilvános honlapról', async () => {
  const { readdirSync } = await import('node:fs'); const gy = new URL('../src/', import.meta.url);
  for (const f of readdirSync(gy, { recursive: true }).filter((x) => /\.jsx?$/.test(x))) assert.doesNotMatch(readFileSync(new URL(f, gy), 'utf8'), /new URL\((sub\.json|`(tortk|altort|fold|fgy|fgy-e|atlasz)\/)/, f);
});
test('könyvlap nem kerülhet vissza a nyilvános honlapra', async () => { const { existsSync } = await import('node:fs'); for (const d of ['tortk', 'altort', 'fold', 'fgy', 'fgy-e', 'atlasz']) assert.ok(!existsSync(new URL(`../public/${d}`, import.meta.url)), d); });
