import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cimE, ervenyes, helyiIdo, kozlemenySzuro, olvasatlanok, rendez } from '../src/uzenofal.js';

const L = [
  { id: 1, at: '2026-12-01T10:00:00Z', body: 'régi üzenet', targets: [], category: 'general' },
  { id: 2, at: '2026-12-02T10:00:00Z', subject: 'Esszéfeladat', body: 'reformkor', targets: ['a'], category: 'task', pinned: true },
  { id: 3, at: '2026-12-03T10:00:00Z', subject: 'Később', body: 'x', targets: ['b'], category: 'event', scheduled: true },
  { id: 4, at: '2026-12-04T10:00:00Z', subject: 'Eltett', body: 'x', targets: [], category: 'general', archived: true },
  { id: 5, at: '2026-12-05T10:00:00Z', subject: 'Friss', body: 'x', targets: ['b'], category: 'general' },
];
const ids = (l) => l.map((m) => m.id);

test('Üzenőfal: a kiemelt elöl, utána a legfrissebb, tárgy nélkül is van cím', () => {
  assert.deepEqual(ids(rendez(L.slice(0, 2))), [2, 1]);
  assert.deepEqual(ids(kozlemenySzuro(L)), [2, 5, 1]);
  assert.equal(cimE(L[0]), 'Tanári üzenet');
});
test('Üzenőfal: mappák, címzett, kategória és ékezet nélküli keresés', () => {
  assert.deepEqual(ids(kozlemenySzuro(L, { mappa: 'idozitett' })), [3]);
  assert.deepEqual(ids(kozlemenySzuro(L, { mappa: 'archiv' })), [4]);
  assert.deepEqual(ids(kozlemenySzuro(L, { mappa: 'kiemelt' })), [2]);
  assert.deepEqual(ids(kozlemenySzuro(L, { cimzett: 'b' })), [5, 1]);
  assert.deepEqual(ids(kozlemenySzuro(L, { ker: 'esszefeladat' })), [2]);
  assert.deepEqual(ids(kozlemenySzuro(L, { kat: 'task' })), [2]);
  assert.equal(olvasatlanok(L.slice(0, 2), new Set([1])), 1);
});
test('Üzenőfal: az űrlap ellenőrzése és a helyi idő oda-vissza alakítása', () => {
  const u = { all: false, targets: [], subject: 'T', body: 'B', ido: false, mikor: '' };
  assert.match(ervenyes(u), /címzettet/);
  assert.equal(ervenyes({ ...u, all: true }), '');
  assert.match(ervenyes({ ...u, all: true, subject: ' ' }), /tárgyát/);
  assert.match(ervenyes({ ...u, all: true, body: ' ' }), /üres/);
  const d = new Date(2027, 6, 1, 8, 30);
  assert.equal(new Date(helyiIdo(d)).getTime(), d.getTime());
  assert.equal(ervenyes({ ...u, all: true, ido: true, mikor: helyiIdo(d) }, d.getTime() - 60000), '');
  assert.match(ervenyes({ ...u, all: true, ido: true, mikor: helyiIdo(d) }, d.getTime() + 1), /jövőbeli/);
  assert.match(ervenyes({ ...u, all: true, ido: true }), /jövőbeli/);
});
test('Üzenőfal: a tanári függvények minden változata ellenőrzi a jogosultságot', () => {
  const sql = readFileSync(new URL('../supabase/113_uzenofal2.sql', import.meta.url), 'utf8');
  const fv = sql.split(/create or replace function /).slice(1);
  for (const f of fv.filter((x) => x.startsWith('public.chat_t_'))) assert.match(f, /if not public\.is_teacher\(\) then raise/, f.slice(0, 40));
  for (const f of fv.filter((x) => /^public\.chat_(?!t_|unread)/.test(x))) assert.match(f, /_chat_member\(p_token\)/, f.slice(0, 40));
});
