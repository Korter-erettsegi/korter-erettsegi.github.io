import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { forrasOlvas } from '../src/forras.js';

const be = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const sql = be(`supabase/${readdirSync(new URL('../supabase', import.meta.url)).find((f) => f.endsWith('_latogatoi_forras.sql'))}`);

test('forrás: hivatkozó oldal, UTM, első oldal', () => {
  const g = forrasOlvas({ referrer: 'https://www.google.com/search?q=titok', href: 'https://toriflow.hu/' });
  assert.equal(g.ref, 'www.google.com'); assert.equal(g.landing, '/'); assert.ok(!JSON.stringify(g).includes('titok'));
  const u = forrasOlvas({ href: 'https://toriflow.hu/?utm_source=kreta&utm_medium=uzenet&utm_campaign=jan#/jatek/villam?kor=1' });
  assert.deepEqual([u.utm_source, u.utm_medium, u.utm_campaign, u.landing], ['kreta', 'uzenet', 'jan', '/jatek/villam']);
  assert.equal(forrasOlvas({ href: 'https://toriflow.hu/#/konyv?utm_source=qr' }).utm_source, 'qr');
  assert.equal(forrasOlvas({ href: 'https://toriflow.hu/?fbclid=abc123' }).ref, 'facebook.com');
});
test('forrás: a saját oldal nem hivatkozó, kód és azonosító nem marad az útvonalban', () => {
  for (const r of ['https://toriflow.hu/#/konyv', 'https://toriflow.pages.dev/', 'https://korter-erettsegi.github.io/', 'nem cim', '']) assert.equal(forrasOlvas({ referrer: r, href: 'https://toriflow.hu/' }).ref, '');
  assert.equal(forrasOlvas({ href: 'https://toriflow.hu/#/osztalymod/12345' }).landing, '/osztalymod/…');
});
test('forrás: az összesítő és a névsor csak tanárnak, a táblák zárva', () => {
  for (const f of ['forras_osszesito', 'regisztraltak']) assert.match(sql.slice(sql.indexOf(`function public.${f}(`)), /^[\s\S]{0,260}if not public\.is_teacher\(\) then raise exception/);
  assert.match(sql, /alter table public\.fiok_forras enable row level security/);
  assert.match(sql, /revoke all on public\.site_visits, public\.fiok_forras from anon, authenticated/);
  assert.match(sql, /revoke all on function[^;]*forras_osszesito[^;]*regisztraltak\(\) from public, anon, authenticated/);
  assert.doesNotMatch(sql, /grant execute[^;]*(forras_osszesito|regisztraltak)[^;]*to anon/);
});
test('forrás: régi fiókhoz nem ír, a tájékoztató említi', () => {
  assert.equal((sql.match(/now\(\) - interval '1 day'/g) || []).length, 2);
  const t = [...['Jogi', 'Sugo'].map((n) => { try { return be(`src/pages/${n}.jsx`); } catch { return ''; } })].join(''); assert.match(t, /utm_source/); assert.match(t, /első érkezés forrás/);
});
