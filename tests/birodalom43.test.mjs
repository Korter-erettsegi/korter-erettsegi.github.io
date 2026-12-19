import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql = fs.readFileSync(new URL('../supabase/65_birodalom43.sql', import.meta.url), 'utf8');
const R = JSON.parse(sql.split('$j$')[1]);
const src = ['Jatek', 'Tudas', 'Vilagok', 'Terkep', 'Kiegeszitok', 'Jaro'].map((f) => fs.readFileSync(new URL(`../src/vilag/${f}.jsx`, import.meta.url), 'utf8')).join('\n');

test('szabálykönyv: a jutalmak a tanári terv szerint', () => {
  assert.deepEqual(R.learn, { fogalom: [4, 1], evszam: [4, 1], valaszt: [5, 1], krono: [7, 2], terkep: [7, 2], forras: [12, 4], essze: [18, 6] });
});
test('szabálykönyv: teljes és következetes adatok', () => {
  for (const [id, b] of Object.entries(R.b)) { assert.equal(b.c.length, 5, id); assert.ok(b.t > 0 && b.n && b.d && ['gaz', 'ved', 'all', 'kul'].includes(b.br), id); assert.ok(src.includes(`'${id}'`), `${id} megjelenik a választóban`); }
  for (const br of ['gaz', 'ved', 'all', 'kul']) assert.deepEqual(Object.values(R.tech).filter((t) => t.br === br).map((t) => t.c).sort((a, b) => a - b), [4, 6, 8]);
  for (const g of Object.values(R.gov)) ['law', 'ex', 'ct', 'd'].forEach((k) => assert.ok(g[k]));
  for (const c of Object.keys(R.camp)) { assert.ok(Object.values(R.gov).filter((g) => !(g.only && !g.only.includes(c)) && !(g.not && g.not.includes(c))).length >= 3, c); assert.ok(fs.existsSync(new URL(`../public/assets/korter/birodalom43/k_${c}.webp`, import.meta.url))); }
});
test('a böngészőből csak a nyilvános függvények hívhatók', () => {
  for (const m of src.matchAll(/rpc\('(\w+)'/g)) assert.match(m[1], /^bv_/);
  assert.match(sql, /revoke all on function %s from public, anon, authenticated/);
  for (const t of sql.matchAll(/create table if not exists public\.(\w+)/g)) assert.ok(sql.includes(`alter table public.${t[1]} enable row level security`), t[1]);
});
test('a térkép mezői a szerveren és a böngészőben ugyanazok, a települések a képen belül állnak', () => {
  const T = JSON.parse(fs.readFileSync(new URL('../src/vilag/taj.json', import.meta.url))); const S = JSON.parse(sql.match(/\/\*TAJ\*\/'(.*?)'/)[1]);
  T.a.forEach((v, f) => v.forEach((o, i) => { assert.deepEqual([o.cols, o.rows, o.k], S[f][i]); assert.equal(o.a.length, o.cols * o.rows); o.a.forEach(([x, y]) => assert.ok(x > 0 && x < T.w && y > 0 && y < T.h)); assert.ok(/^[mehcrf]+$/.test(o.k) && (o.k.match(/r/g) || []).length >= 5); }));
});
test('csak szerveren igazolt értékelés fizet', () => {
  const v = sql.slice(sql.indexOf('function public._bv_verified'), sql.indexOf('function public._bv_credit')); assert.ok(!v.includes('hero_ledger')); assert.match(sql, /unique \(member_id, src, attempt\)/);
});
test('minden hivatkozott kép megvan', () => {
  for (const n of ['taj', 'terep', ...[1, 2, 3].flatMap((a) => [1, 2, 3, 4].flatMap((f) => [`g${a}${f}`, `d_fal${a}${f}`])), ...['house', 'mill', 'watch'].flatMap((b) => [1, 2, 3, 4].map((f) => `e_${b}${f}`)), 'epito', 'kovacs', 'molnar', 'fuvaros', 'kronikas', 'gyogyito', 't1', 't2', 't3', 't4', 't5', 'f1', 'f2', 'f3', 'szeker', 'kovet', 'or', 'tudos', 'foldmuves', 'favago', 'kofarago', 'acs', 'kereskedo']) assert.ok(fs.existsSync(new URL(`../public/assets/korter/birodalom43/${n}.webp`, import.meta.url)), n);
});
test('minden járó és dolgozó figurának megvan a mozgóképe, a gyorsításhoz feladat kell', () => {
  const J = fs.readFileSync(new URL('../src/vilag/Jatek.jsx', import.meta.url), 'utf8'); const F = [...J.match(/const LAK = \[(.*)\];/)[1].matchAll(/\['(\w+)', '\w+'(, '\w+')?\]/g)]; assert.ok(F.length >= 10);
  const van = (n) => assert.ok(fs.existsSync(new URL(`../public/assets/korter/birodalom43/${n}.webp`, import.meta.url)), n);
  F.forEach(([, n, hova]) => { van(`m_${n}_a`); van(hova ? `m_${n}_j` : `m_${n}_m`); }); ['m_or_j', 'm_or_a', 'm_kovet_j', 'm_kovet_a', 'm_epito_m', 'e_gold'].forEach(van);
  assert.match(sql, /if t\.spur < 1 then raise exception/);
});
test('tárgyválasztás: a földrajzi témák pontosan egyeznek a lexikon témaköreivel', () => {
  const api = fs.readFileSync(new URL('../src/vilag/api.js', import.meta.url), 'utf8'); const lex = JSON.parse(fs.readFileSync(new URL('../public/data/lexika.json', import.meta.url)));
  const van = new Set(lex.filter((x) => x.s === 'foldrajz').map((x) => x.tk)); const t = [...api.match(/TKF = (.*);/)[1].matchAll(/\['([^']+)', '/g)].map((m) => m[1]);
  assert.deepEqual(new Set(t), van); assert.match(sql, /'targy' in \('tortenelem', 'foldrajz'\)/);
});
