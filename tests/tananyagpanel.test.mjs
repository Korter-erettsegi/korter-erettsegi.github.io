// Tanári tananyagpanel: minden atlasztémához, animált térképhez és Földlabor-réteghez létező lecke tartozik.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { ATLASZ_LECKE, FILM_LECKE, LABOR_LECKE, atlaszHozza, laborHozza, leckekHozza, terkepAllapot } from '../src/tananyagHozza.js'; import { FILMEK, TEMASOR } from '../src/toriatlasz.js'; import { TANMENET, TERKEPEK } from '../src/foldlabor.js';
const bes = JSON.parse(readFileSync('public/data/besorolas.json', 'utf8')); const cimek = bes.leckek.map((l) => [l[2], l[1]]);
const EVF = { ecf3e58d: 9, '92db1fb3': 10, a14e4215: 11 };
const leckek = bes.leckek.map(([key, label, t]) => { const [mid, idx] = key.split(':'); const n = label.split(' ')[0].replace(/\.$/, ''); const e = EVF[mid.slice(0, 8)]; return { key, mid, idx: Number(idx), label, subject: t === 'f' ? 'foldrajz' : 'tortenelem', num: t === 'f' ? `${e}/${/^(\d|[IVX]+\.)/.test(label) ? n : (Math.floor((idx - 1000) / 50) + 1)}` : n, s: { from: 1500, to: 1600, scope: 'magyar' } }; });
const van = (targy, szamok) => szamok.forEach((n) => assert.ok(leckekHozza(leckek, { szamok: [n] }, targy).length, `${targy} ${n}`));
test('történelmi atlasz: minden téma és film', () => {
  for (const [, l] of TEMASOR) for (const [, c] of l) { const m = /_l(\w+)$/.exec(c); if (m) assert.ok(ATLASZ_LECKE[m[1]]?.length, c); } for (const f of Object.keys(FILMEK)) assert.ok(FILM_LECKE[f]?.length, f);
  van('tortenelem', [...new Set([...Object.values(ATLASZ_LECKE), ...Object.values(FILM_LECKE)].flat())]); assert.equal(atlaszHozza('', { lap: '', ev: 1526 }).ev, 1526);
});
test('Földlabor: minden térkép és a tanmenet minden rétege', () => {
  for (const [id] of TERKEPEK) assert.ok(LABOR_LECKE[id]?._.length, id); van('foldrajz', [...new Set(Object.values(LABOR_LECKE).flatMap((x) => Object.values(x)).flat())]);
  for (const e of TANMENET) for (const [, , l] of e.sor) for (const [, c] of l) { const [id, r = ''] = c.split('~'); assert.ok(laborHozza(id, { retegek: [r.replace(/^[re]:/, '')] }).szamok.length, c); }
  assert.equal(leckekHozza(leckek, laborHozza('', { hash: 'ora-9-1054' }), 'foldrajz')[0].label, '2.5. A földrengések');
});
test('a beágyazott térkép állapota', () => {
  assert.deepEqual(terkepAllapot({ TT: { AT: { s: { t: { id: '26b' }, y: 1526 } } } }), { lap: '26b', ev: 1526 }); assert.deepEqual(terkepAllapot({ TT: { st: { alap: 'koppen', be: new Set(['lemez']) } } }), { retegek: ['lemez', 'koppen'] });
  assert.deepEqual(terkepAllapot({ TEREP: { st: { alap: 'bor', ov: { viz: true, ipar: false } } } }), { retegek: ['viz', 'bor'] }); assert.equal(terkepAllapot({ location: { hash: '' } }), null);
});
