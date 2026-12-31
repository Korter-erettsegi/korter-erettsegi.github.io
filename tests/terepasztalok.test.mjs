// Földlabor: a terepasztalok adatai hiánytalanok, a rétegek létező országokra hivatkoznak, a tanmenet minden célja megnyitható.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ASZTALOK, MUTATOK, SKALA } from '../public/terepasztalok/asztalok.js';
import { FOGALOM, keres, nevek, retegHozza } from '../public/terepasztalok/tananyag.js';
import { TANMENET, TERKEPEK, celBont } from '../src/foldlabor.js';

const P = new URL('../public/', import.meta.url), van = (f) => existsSync(new URL(f, P)), olvas = (f) => readFileSync(new URL(f, P), 'utf8'), json = (f) => JSON.parse(olvas(f));
const jegyzet = Object.fromEntries(['9', '10', '11'].map((g) => [g, json(`geoflow/data/lessons/notes-${g}.json`)]));
const reteg = (a, k) => (k.startsWith('r:') ? a.r[k.slice(2)] : k.startsWith('e:') ? k === 'e:nep' ? a.enep : a.ecs?.[k.slice(2)] : a.cs[k] || a.mut.includes(k) || (a.klima && ['meleg', 'tenger', 'jovo', 'folyamat', 'gorbe'].includes(k)));

test('Terepasztalok: adatfájl, domborzat, országkódok, pontok a térképen belül', () => {
  for (const [id, a] of Object.entries(ASZTALOK)) {
    const d = json(`terepasztalok/data/${a.adat || id}.json`), o = new Set(d.orszag.map((x) => x.a)), e = new Set((d.egyseg || []).map((x) => x.a)), [w, s, k, n] = d.box;
    assert.ok(a.vilag || van(`terepasztalok/data/${id}.png`), id);
    for (const x of a.fokusz) assert.ok(o.has(x), `${id}: ${x}`);
    for (const x of e) assert.ok(a.enep[x] > 0, `${id}: ${x} népessége`);
    for (const c of Object.values(a.ecs || {})) assert.deepEqual(new Set(c[2].flatMap((g) => g[2])), e, `${id}: minden egység be van sorolva`);
    for (const m of a.mut) { assert.ok(MUTATOK[m] && SKALA[MUTATOK[m][4]], `${id}: ${m}`); assert.ok(m === 'suruseg' || d.orszag.some((x) => x.s[m]), `${id}: ${m} adata`); }
    for (const [rk, r] of Object.entries(a.r)) for (const q of [...(r.p || []).map((p) => p[1]), ...(r.z || []).flatMap((z) => z.g), ...(r.v || []).flatMap((v) => v.l)]) assert.ok(q[0] >= w && q[0] <= k && q[1] >= s && q[1] <= n, `${id} ${rk}: ${q}`);
  }
});

test('Terepasztalok: minden lecke létezik, a szűrés után is marad tananyag, a feladatok rétege megvan', () => {
  for (const [id, a] of Object.entries(ASZTALOK)) {
    for (const l of a.orak) { const c = jegyzet[l.split('-')[0]][l]; assert.ok(c, `${id}: ${l}`); assert.ok(c.t.some((x) => !a.szur?.[l] || a.szur[l].test(x.k)), `${id}: ${l} üres`); }
    for (const f of a.feladat) { assert.equal(f.length, 6, `${id}: ${f[1]}`); assert.ok(reteg(a, f[0]), `${id}: ${f[0]}`); assert.equal(new Set(f.slice(3)).size, 3); }
  }
});

test('Tanmenet: minden gomb létező térképre és rétegre mutat', () => {
  const hu = olvas('magyarorszag/app.js');
  assert.equal(TERKEPEK.length, Object.keys(ASZTALOK).length + 2);
  for (const [, t, l] of TANMENET.flatMap((e) => e.sor)) for (const [, cel] of l) {
    const [id, r] = cel.split('~'), b = celBont(cel); assert.equal(b.id, id, `${t}: ${cel}`);
    if (r) { assert.ok(b.src.includes('r='), cel); assert.ok(id === 'magyarorszag' ? new RegExp(`[{,\\n]${r}:(\\{|\\[|mr\\()`).test(hu) : reteg(ASZTALOK[id], r), cel); }
  }
  assert.equal(celBont('ora-9-1054').src, './geoflow/index.html#ora-9-1054');
  assert.equal(celBont('"><script>').src, './geoflow/index.html');
  assert.equal(celBont('eu~o:POL').src, './terepasztalok/index.html?t=eu&r=o%3APOL');
  assert.equal(celBont('kina~"onload=').src, './terepasztalok/index.html?t=kina');
});

test('Földlabor: a közös arculat és a tanári mód mindkét régi térképbe be van kötve', () => {
  for (const f of ['geoflow', 'magyarorszag']) { const h = olvas(`${f}/index.html`); assert.match(h, /\.\.\/foldlabor\/geolab\.css/); assert.match(h, /\.\.\/foldlabor\/tanora\.js/); }
  for (const f of ['foldlabor/geolab.css', 'foldlabor/tanora.js', 'terepasztalok/index.html', 'terepasztalok/app.js', 'terepasztalok/app.css', 'terepasztalok/data/melegedes.png']) assert.ok(van(f), f);
  assert.doesNotMatch(olvas('terepasztalok/asztalok.js') + olvas('foldlabor/tanora.js'), /vármegy/i);
});

test('Térképes tananyag: a leckék szövegéből felismeri a helyeket és a hozzá illő réteget', () => {
  const d = json('terepasztalok/data/eu.json'), l = nevek(d, ASZTALOK.eu), n = (s) => keres(l, s).map((m) => m.ref.n);
  assert.deepEqual(n('Németországban a Ruhr-vidék, a Rajna mentén Köln.'), ['Németország', 'Ruhr-vidék', 'Rajna', 'Köln']);
  assert.deepEqual(n('Az oroszlánok és az Indiai-óceán nem országnevek, java részük lett volna.'), []);
  const van = (k) => (k.startsWith('r:') ? ASZTALOK.eu.r[k.slice(2)] : ASZTALOK.eu.cs[k]);
  assert.equal(retegHozza('Schengen és az euró', van), 'schengen');
  assert.equal(retegHozza('Kék banán és az új tengelyek', van), 'r:magter');
  // minden térképen a tananyag nagy része helyhez vagy réteghez köthető
  for (const [id, a] of Object.entries(ASZTALOK)) {
    const D = json(`terepasztalok/data/${a.adat || id}.json`), L = nevek(D, a), v = (k) => !!reteg(a, k); let jo = 0, ossz = 0;
    for (const o of a.orak) for (const t of jegyzet[o.split('-')[0]][o].t) if (!a.szur?.[o] || a.szur[o].test(t.k)) { ossz++; const s = [t.k, ...t.p].join('. '); if (keres(L, s).length || retegHozza(s, v)) jo++; }
    assert.ok(jo / ossz > .7, `${id}: ${jo}/${ossz}`);
  }
});

test('Követelmények: minden topográfiai név szintje a követelménylistából jön, a fogalmak megvannak', () => {
  const lex = json('data/lexika.json').filter((x) => x.s === 'foldrajz'), sz = new Map(lex.filter((x) => x.c === 'topográfia').map((x) => [x.t, x.l === 'emelt' ? 'E' : 'K'])), f = json('terepasztalok/data/fogalmak.json');
  for (const id of Object.keys(ASZTALOK).filter((k) => k !== 'felmelegedes')) for (const h of json(`terepasztalok/data/${id}.json`).hely) assert.equal(h.l, sz.get(h.n), `${id}: ${h.n}`);
  for (const [id, p] of Object.entries(FOGALOM)) { assert.ok(ASZTALOK[id], id); for (const m of p) assert.ok(f.some((x) => x.m.startsWith(m)), `${id}: ${m}`); }
});

test('Lebegő gombok: mindhárom térképbe be vannak kötve', () => {
  for (const x of ['geoflow', 'magyarorszag', 'terepasztalok']) assert.match(olvas(`${x}/index.html`), /\.\.\/foldlabor\/lebego\.js/);
});
