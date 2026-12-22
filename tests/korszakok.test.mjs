import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('public/data/korszakok.json', 'utf8')); const src = fs.readFileSync('src/pages/Korszakok.jsx', 'utf8');
test('korszakok: hét korszak, minden fogalomhoz meghatározás, minden szemponthoz szöveg, saját panoráma', () => {
  assert.equal(d.eras.length, 7); const imgs = new Set();
  for (const e of d.eras) {
    e.concepts.forEach((c) => assert.ok(e.defs[c]?.x.length > 40, `${e.id}: ${c}`)); d.aspects.forEach((a) => assert.ok(e.compare[a.id], `${e.id}: ${a.id}`));
    assert.ok(e.dates.length && e.topics.every((t) => t.lessons.length));
    const m = src.match(new RegExp(`\\b${e.id}: \\{ src: '(\\w+)'`)); assert.ok(m && fs.existsSync(`public/assets/korter/sotet/fejlec/${m[1]}.webp`), e.id); imgs.add(m[1]);
  }
  assert.equal(imgs.size, 7);
});
