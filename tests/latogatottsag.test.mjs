import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const be = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('látogatottság: az összesítés csak tanárnak elérhető', () => {
  const sql = be('supabase/68_latogatottsag.sql');
  const fn = sql.slice(sql.indexOf('function public.latogatottsag()'));
  assert.match(fn, /if not public\.is_teacher\(\) then raise exception/);
  assert.match(sql, /revoke all on function[^;]*latogatottsag\(\)[^;]*from public, anon/);
  assert.match(sql, /grant execute on function public\.latogatottsag\(\) to authenticated;/);
});

test('látogatottság: a számláló és a fül be van kötve, a tanárt nem számolja', () => {
  const app = be('src/App.jsx');
  assert.match(app, /<VisitorCounter \/>/);
  assert.match(app, /path="\/tanar\/latogatottsag"/);
  assert.match(be('src/latogato.js'), /!ready \|\| realTeacher \|\| isPreview\(\)/);
});
