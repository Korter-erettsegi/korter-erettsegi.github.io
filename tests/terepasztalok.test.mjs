// Földlabor: a terepasztalok adatai hiánytalanok, a rétegek létező országokra hivatkoznak, a tanmenet minden célja megnyitható.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ASZTALOK, MUTATOK, SKALA } from '../public/terepasztalok/asztalok.js';
import { EV, EVEK, evIndex, korban, kulsoRajz, OVEK, topo } from '../public/terepasztalok/idok.js';
import { FOGALOM, keres, nevek, retegHozza } from '../public/terepasztalok/tananyag.js';
import { FILMEK } from '../public/terepasztalok/filmek.js';
import { TOPOTEMA } from '../public/terepasztalok/torttopo.js';
import { nevJav, evBe, evHely, helyEv, KARPAT, karpatIdo, lapA, temaKor, TORTASZTAL } from '../public/terepasztalok/tortatlasz.js';
import { FAJTA, HELY, TEMAK, szakasz } from '../public/terepasztalok/tortlapok.js';
import { TANMENET, TERKEPEK, celBont } from '../src/foldlabor.js';
import { ATLASZ, FILMEK as FILMLAP, TEMASOR, atlaszCel } from '../src/toriatlasz.js';

const P = new URL('../public/', import.meta.url), van = (f) => existsSync(new URL(f, P)), olvas = (f) => readFileSync(new URL(f, P), 'utf8'), json = (f) => JSON.parse(olvas(f));
const jegyzet = Object.fromEntries(['9', '10', '11'].map((g) => [g, json(`geoflow/data/lessons/notes-${g}.json`)]));
const reteg = (a, k) => (/^tort(m?\d+)?$/.test(k) ? a.alapok?.includes('tort') : a.alapok?.includes(k) ? true : k.startsWith('r:') ? a.r[k.slice(2)] : k.startsWith('e:') ? k === 'e:nep' ? a.enep : a.ecs?.[k.slice(2)] : a.cs[k] || a.mut.includes(k) || (a.klima && ['meleg', 'tenger', 'jovo', 'folyamat', 'gorbe'].includes(k)));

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
  for (const id of Object.keys(ASZTALOK).filter((k) => !ASZTALOK[k].adat)) for (const h of json(`terepasztalok/data/${id}.json`).hely) assert.equal(h.l, sz.get(h.n), `${id}: ${h.n}`);
  for (const [id, p] of Object.entries(FOGALOM)) { assert.ok(ASZTALOK[id], id); for (const m of p) assert.ok(f.some((x) => x.m.startsWith(m)), `${id}: ${m}`); }
});

test('Lebegő gombok: mindhárom térképbe be vannak kötve', () => {
  for (const x of ['geoflow', 'magyarorszag', 'terepasztalok']) assert.match(olvas(`${x}/index.html`), /\.\.\/foldlabor\/lebego\.js/);
});

test('Történelem a térképen: minden határtérkép részletes és beolvasható, az események korszakba esnek', () => {
  const t = json('terepasztalok/data/tortenelem.json'), eu = json('terepasztalok/data/eu.json').box;
  EVEK.forEach((k, i) => {
    const f = json(`data/hatarok/b_${k}.json`); assert.ok(f.arcs.reduce((a, x) => a + x.length, 0) > 5000, `${k}: túl durva határok`);
    const l = topo(f, eu, t.nevek); assert.ok(l.length > 5, k); for (const o of l) assert.ok(Number.isFinite(o.c[0]) && Number.isFinite(o.c[1]), `${k} ${o.en}`); assert.equal(evIndex(EV[i]), i);
  });
  const n = (k) => topo(json(`data/hatarok/b_${k}.json`), eu, t.nevek).map((o) => o.n);
  assert.ok(n('1914').includes('Osztrák–Magyar Monarchia') && n('1914').includes('Német Császárság')); assert.ok(n('1920').includes('Magyarország'));
  for (const x of t.esem) assert.ok(EVEK.some((_, i) => korban(i, x[6], x[7])), x[0]);
  assert.ok(t.esem.some((x) => x[1].includes('szarajevói') && korban(EVEK.indexOf('1914'), x[6], x[7])));
});

test('Földtörténet, övek, adatfájlos rétegek: minden hivatkozott fájl megvan', () => {
  const f = json('terepasztalok/data/foldtort.json'), k = new Set(f.kep.map((x) => x[0]));
  for (const x of f.kep) { assert.ok(van(`foldtortenet/tex/${x[0]}.webp`), x[0]); if (/^[dml]/.test(x[0])) assert.ok(van(`foldtortenet/ov/${x[0]}.json`), x[0]); }
  for (const e of f.esem) assert.ok(k.has(e.k), e.n); assert.ok(f.esem.length >= 24);
  assert.deepEqual(OVEK.flatMap((o) => o[2]).sort((a, b) => a - b), Array.from({ length: 31 }, (_, i) => i + 1));
  for (const v of ['plates', 'volcanoes', 'lanes_main']) { let n = 0; const c = new Proxy({}, { get: (o, p) => o[p] ?? (() => { n++; }), set: (o, p, x) => { o[p] = x; return true; } }); kulsoRajz({ plates: 'lemez', volcanoes: 'vulkan', lanes_main: 'hajo' }[v], json(`geoflow/data/vector/${v}.json`), c, (x) => x, (y) => y, 1); assert.ok(n > 100, v); }
});

test('Természetföldrajz: a hely nélküli topográfiai nevek mind térképre kerültek, van leírásuk', () => {
  const h = json('terepasztalok/data/hely2.json'), a = ASZTALOK.termeszet, r = Object.values(a.r).flatMap((x) => [...(x.p || []).map((p) => [p[0], p[2]]), ...[...(x.z || []), ...(x.v || [])].map((z) => [z.n, z.x])]), nv = new Set(r.map((x) => x[0]));
  for (const x of Object.values(ASZTALOK)) for (const [o, k] of Object.entries(x.lecker || {})) assert.ok(x.orak.includes(o) && reteg(x, k), `${o}: ${k}`);
  for (const n of Object.keys(h)) assert.ok(nv.has(n), n); for (const [n, x] of r) assert.ok(x || h[n]?.[2], `${n}: nincs leírás`);
});

test('Történelmi atlasz oldal: saját útvonal a történelemnél, minden téma elérhető, a régi hivatkozások átirányítva', () => {
  const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'), celok = TEMASOR.flatMap(([, l]) => l.map((x) => x[1]));
  for (const c of celok) {
    const b = atlaszCel(c), f = /^film-(.+)$/.exec(c); if (f) { assert.ok(FILMEK[f[1]] && b.film === f[1], c); continue; }
    const [hol, mi] = c.split('_'); assert.ok(TORTASZTAL[hol] && b.src.includes(`t=${hol}&`), c);
    if (mi[0] === 'l') assert.ok(b.src.endsWith(`lap=${mi.slice(1)}`) && TEMAK.some((t) => t.id === mi.slice(1) && lapA(t) === hol), c); else assert.ok(evBe(mi.replace('m', '-')) !== null, c);
  }
  for (const t of TEMAK) assert.ok(celok.includes(`${lapA(t)}_l${t.id}`), `nincs a témaválasztóban: ${t.id}`);
  assert.equal(atlaszCel('"><script>').src, './terepasztalok/index.html?t=karpat&ev=1526');
  // a Földlaborban már nincs történelmi fül, a menüben a történelem jogosultsága nyitja
  assert.ok(!TERKEPEK.some(([k]) => k === 'tortenelem' || k === 'animaciok')); assert.ok(!/"(tortenelem|animaciok)~/.test(JSON.stringify(TANMENET)));
  assert.match(src('App.jsx'), /allowKey\.includes\('tortenelem'\) \? \[\['\/tori-atlasz'/); assert.match(src('App.jsx'), /path="\/tori-atlasz\/:cel"/); assert.match(src('pages/Learn.jsx'), /!geo && <LearningCard featured to="\/tori-atlasz"/);
  assert.match(src('pages/Geoflow.jsx'), /regiCel\(cel\) \?/);
});

test('Tankönyvi ábrák, atlaszlapok: minden leckéhez, létező tételekre mutatva, a KorTér tárhelyéről', () => {
  const d = json('foldlabor/abrak.json'), js = olvas('foldlabor/abrak.js'), cfg = readFileSync(new URL('../src/config.js', import.meta.url), 'utf8');
  for (const a of Object.values(ASZTALOK)) for (const o of a.orak) assert.ok(d.leckek[o], o);
  for (const [id, l] of Object.entries(d.leckek)) for (const i of l.a) assert.ok(d.abra[i], id);
  for (const a of d.abra) { assert.match(a[0], /^fold\/(9|10|11)\/[\w-]+\.webp$/); assert.ok(a[3] > 0 && a[4] > 0 && a[5]); }
  for (const t of d.tort) assert.ok(t[8] <= t[9], t[7]);
  assert.ok(js.includes(cfg.match(/https:\/\/\w+\.supabase\.co/)[0])); for (const k of [...Object.keys(ASZTALOK), 'magyarorszag']) assert.match(js, new RegExp(`[{ ]${k}: \\[`));
  for (const x of ['geoflow', 'magyarorszag']) assert.match(olvas(`${x}/index.html`), /\.\.\/foldlabor\/abragomb\.js/);
});

test('Telefon: a közös álló és fekvő elrendezés mindhárom térképbe be van kötve, a motorok a szabad területhez igazodnak', () => {
  for (const x of ['geoflow', 'magyarorszag', 'terepasztalok']) assert.match(olvas(`${x}/index.html`), /\.\.\/foldlabor\/telefon\.css/);
  assert.match(olvas('foldlabor/lebego.js'), /window\.SZABAD = /); for (const x of ['magyarorszag', 'terepasztalok']) assert.match(olvas(`${x}/app.js`), /window\.SZABAD\(\)/);
});

test('Tanári mód: a feladat alapból csukva van, a témasáv „Feladat” gombja nyitja', () => {
  for (const f of ['foldlabor/tanora.js', 'terepasztalok/app.js']) { const s = olvas(f); assert.match(s, /data-fe>Feladat</); assert.match(s, /classList\.add\('tn-le'\)/); }
  assert.match(olvas('foldlabor/lebego.js'), /closest\('\[data-fe\]'\)/);
});

test('Animációs történelmi térképek: minden útvonal, hely és kivágat a térképen belül van, a határ és az atlaszlap létezik', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(FILMEK).map(([k, f]) => [k, f.asztal])), FILMLAP); const ab = json('foldlabor/abrak.json');
  const KG = json('terepasztalok/data/karpat.json');
  for (const [id, f] of Object.entries(FILMEK)) {
    const A = TORTASZTAL[f.asztal], [w, s, k, n] = json(`terepasztalok/data/${A?.adat || f.asztal}.json`).box, bent = ([x, y]) => x >= w && x <= k && y >= s && y <= n;
    if (f.hatar) { assert.ok(topo(json(`data/hatarok/b_${f.hatar}.json`), [w, s, k, n], {}).some((o) => o.en === f.orszag), id); assert.ok(ab.tort.some((t) => t[1] === f.atlasz), id); } else assert.match(atlaszCel(f.cel).src, /lap=/, id);
    for (const l of f.lepes) { assert.ok(l.d && l.c && l.x.length > 80 && l.x.length < 480, l.c); assert.doesNotMatch(l.x, /;/, l.c); assert.ok(bent(l.kam.slice(0, 2)) && bent(l.kam.slice(2)) && l.kam[0] < l.kam[2] && l.kam[1] < l.kam[3], l.c); assert.ok(l.nyil.length + (l.pont || []).length, l.c);
      for (const y of l.nyil) { assert.ok(f.oldal[y.o] && y.a < y.b && y.l.length > 1 && y.l.every(bent), `${id} ${l.c} ${y.n}`); } for (const p of l.pont || []) { assert.ok(bent(p[1]) && ['csata', 'varos', 'var', 'gyules', 'beke'].includes(p[2]) && p[3] && p[4] > 0, p[0]); if (l.ev) assert.ok(p[1][0] > l.kam[0] && p[1][0] < l.kam[2] && p[1][1] > l.kam[1] && p[1][1] < l.kam[3], `${id} ${l.c}: ${p[0]} a kivágaton kívül`); }
      for (const z of l.ter || []) assert.ok(z[2].every(bent)); for (const z of l.kg || []) assert.ok(KG[z[0]]?.[z[1]]?.length && z[2] && z[3], `${id} ${l.c} ${z[1]}`); }
    assert.ok(f.kerdes.length >= 4); for (const q of f.kerdes) assert.equal(new Set(q).size, 4); assert.doesNotMatch(JSON.stringify(f), /vármegy/i);
  }
});

test('a határforrás nevei az évhez igazodnak, az atlaszban és az animált térképeken is', () => {
  assert.match(nevJav('Israel', 1939), /Palesztina/); assert.equal(nevJav('Israel', 1960), null); assert.match(nevJav('Luisiana', 1783), /spanyol/); assert.equal(nevJav('Georgia', 1939), '');
  assert.match(olvas('terepasztalok/app.js'), /nevJav\(en, l\.ev\)/);
});

test('történelmi atlasz: területek, idővonal, témák', () => {
  const K = JSON.parse(readFileSync(new URL('../public/terepasztalok/data/karpat.json', import.meta.url)));
  assert.deepEqual(Object.keys(TORTASZTAL), ATLASZ);
  for (const a of Object.values(TORTASZTAL)) if (!a.vilag) assert.ok(existsSync(new URL(`../public/terepasztalok/data/${a.adat}.json`, import.meta.url)) && existsSync(new URL(`../public/terepasztalok/data/${a.adat}.png`, import.meta.url)), a.adat);
  for (const y of [-3000, -490, 1, 476, 1000, 1526, 1849, 1914, 2010]) assert.ok(Math.abs(helyEv(evHely(y)) - y) <= 1, y);
  assert.equal(evBe('Kr. e. 490'), -490); assert.equal(evBe('1526'), 1526); assert.equal(evBe('alma'), null); assert.equal(evBe('0'), null);
  // 1527 és 1918 között minden évnek pontosan egy felosztása van, létező területekkel
  for (let y = 1527; y <= 1944; y++) if (y !== 1919) assert.equal(KARPAT.filter((k) => y >= k[0] && y <= k[1]).length, 1, y);
  assert.equal(karpatIdo(1526), undefined);
  for (const k of KARPAT) for (const [f, r] of k[2]) assert.ok(K[f]?.[r]?.length, `${f} ${r}`);
  const AB = json('foldlabor/abrak.json');
  assert.equal(new Set(TEMAK.map((t) => t.id)).size, TEMAK.length);
  // a szakaszos témák minden szakasza külön is ellenőrzött
  for (const t of TEMAK.flatMap((q) => (q.sz ? q.sz.map((z) => { const c = { ...q }; szakasz(c, z[0]); return { ...c, be: z[0] }; }) : [q]))) {
    assert.ok(t.be >= t.ev[0] && t.be <= t.ev[1] && t.x && t.pont.length, t.id);
    for (const [f, r] of t.ter) assert.ok(K[f]?.[r]?.length, `${t.id} ${f} ${r}`);
    const A = TORTASZTAL[lapA(t)], [w, d, k, e] = JSON.parse(readFileSync(new URL(`../public/terepasztalok/data/${A.adat}.json`, import.meta.url))).box, bent = (p) => p[0] >= w && p[0] <= k && p[1] >= d && p[1] <= e;
    assert.ok(temaKor(t) >= 0 && bent(t.kam.slice(0, 2)) && bent(t.kam.slice(2)) && t.kam[0] < t.kam[2] && t.kam[1] < t.kam[3], t.id); assert.ok(t.id === '51c' || t.sajat === 2 || AB.tort.some((x) => x[1] === (t.src || t.id)), t.id);
    const van_ = t.all ? new Set(topo(JSON.parse(readFileSync(new URL(`../public/data/hatarok/b_${EVEK[evIndex(t.be)]}.json`, import.meta.url))), [w, d, k, e], {}).map((o) => o.en).concat((karpatIdo(t.be)?.[2] || []).map((q) => q[3]))) : null; for (const a of t.all || []) assert.ok(a[0].some((n) => van_.has(n)), `${t.id} ${a[2]}`);
    for (const [o, , l] of [...t.nyil, ...(t.von || [])]) { assert.ok(t.old[o], t.id); for (const h of l.split(', ')) { const q = HELY[h] || h.split(' ').map(Number); assert.ok(q.length === 2 && q.every(Number.isFinite) && bent(q), `${t.id} ${h}`); } }
    for (const p of t.pont) { assert.ok(bent(HELY[p[0]] || [999, 0]), `${t.id} ${p[0]}`); assert.ok(HELY[p[0]] && FAJTA[p[1]] && p[3], `${t.id} ${p[0]}`); assert.ok(!p[4] || t.old[p[4]], `${t.id} ${p[0]}`); }
  }
  // az érettségi topográfia minden helye szerepel legalább egy témában, és minden témának van topográfiája
  const HE = json('terepasztalok/data/tortenelem.json').hely.map((h) => h[0]), HA = new Set(Object.values(TOPOTEMA).flat());
  assert.deepEqual([...HA].filter((n) => !HE.includes(n)), []); assert.deepEqual(HE.filter((n) => !HA.has(n)), []);
  assert.deepEqual(TEMAK.filter((t) => !TOPOTEMA[t.id]?.length).map((t) => t.id), []); assert.deepEqual(Object.keys(TOPOTEMA).filter((k) => !TEMAK.some((t) => t.id === k)), []);
  assert.ok(!/vármegye/i.test(JSON.stringify(TEMAK) + JSON.stringify(KARPAT)));
});

test('az Antik mód színezése csak a történelmi atlasznál fut, a többi réteg ága ép marad', () => {
  const s = readFileSync(new URL('../public/terepasztalok/app.js', import.meta.url), 'utf8');
  assert.match(s, /if \(a === 'tort' && AT\) \{ maszkolt\(.*if \(an\) \{.*\} \}\n\s*else if \(a === 'tort'\)/);
});
