import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql = fs.readFileSync(new URL('../supabase/65_birodalom43.sql', import.meta.url), 'utf8');
const R = JSON.parse(sql.split('$j$')[1]);
const src = ['Jatek', 'Tudas', 'Vilagok'].map((f) => fs.readFileSync(new URL(`../src/vilag/${f}.jsx`, import.meta.url), 'utf8')).join('\n');

test('szabálykönyv: a jutalmak a tanári terv szerint', () => {
  assert.deepEqual(R.learn, { fogalom: [4, 1], evszam: [4, 1], valaszt: [5, 1], krono: [7, 2], terkep: [7, 2], forras: [12, 4], essze: [18, 6] });
});
test('szabálykönyv: teljes és következetes adatok', () => {
  for (const [id, b] of Object.entries(R.b)) { assert.equal(b.c.length, 5, id); assert.ok(b.t > 0 && b.n && b.d && ['gaz', 'ved', 'all', 'kul'].includes(b.br), id); assert.ok(src.includes(`'${id}'`), `${id} megjelenik a választóban`); }
  for (const br of ['gaz', 'ved', 'all', 'kul']) assert.deepEqual(Object.values(R.tech).filter((t) => t.br === br).map((t) => t.c).sort((a, b) => a - b), [6, 12, 20]);
  for (const g of Object.values(R.gov)) ['law', 'ex', 'ct', 'd'].forEach((k) => assert.ok(g[k]));
  for (const c of Object.keys(R.camp)) { assert.ok(Object.values(R.gov).filter((g) => !(g.only && !g.only.includes(c)) && !(g.not && g.not.includes(c))).length >= 3, c); assert.ok(fs.existsSync(new URL(`../public/assets/korter/birodalom43/k_${c}.webp`, import.meta.url))); }
});
test('a böngészőből csak a nyilvános függvények hívhatók', () => {
  for (const m of src.matchAll(/rpc\('(\w+)'/g)) assert.match(m[1], /^bv_/);
  assert.match(sql, /revoke all on function %s from public, anon, authenticated/);
  for (const t of sql.matchAll(/create table if not exists public\.(\w+)/g)) assert.ok(sql.includes(`alter table public.${t[1]} enable row level security`), t[1]);
});
