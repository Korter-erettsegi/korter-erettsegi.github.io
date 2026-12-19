import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const J = (p) => JSON.parse(fs.readFileSync(new URL(`../public/data/${p}`, import.meta.url)));
const K = J('lexikon_kepek/kepek.json'); const R = K.records; const ids = new Map([...J('lexika.json'), ...J('lexika-alt.json')].map((x) => [x.id, x]));
const van = (i) => fs.existsSync(new URL(`../public/assets/lexikon/${i}.webp`, import.meta.url));

test('minden képhivatkozás létező fájl, létező lexikai tételhez', () => {
  Object.entries(R).forEach(([id, e]) => {
    assert.ok(ids.has(id), id); [e.i, e.cp, e.vc, ...(e.vx || []).map((x) => x.i)].filter(Boolean).forEach((i) => assert.ok(van(i), `${id}: ${i}`));
    if (e.sr != null) assert.ok(K.sources[e.sr], id);
  });
});
test('a 05-ös csomag minden képe a saját azonosítójához tartozik; a címek egyeznek', () => {
  const V = J('lexikon_kepek/valtozasok.json'); const T = J('lexikon_kepek/elutasitott_kepcellak.json'); assert.equal(V.length, 185);
  V.forEach((v) => { assert.equal(ids.get(v.sourceId).t, v.title); if (T[v.sourceId]) assert.ok(!R[v.sourceId].i); else assert.equal(R[v.sourceId].i, `05/${v.sourceId}`); });
});
test('az újrahasznosított kép azonos című tételé', () => {
  const n = (t) => t.toLowerCase().replace(/\([^)]*\)/g, '').trim();
  Object.entries(R).filter(([, e]) => e.i?.startsWith('05/') && e.ru).forEach(([id, e]) => assert.equal(n(ids.get(id).t), n(ids.get(e.ru).t), id));
});
