// A KorTér meglévő térképes anyagaiból készíti a Földlabor adatfájljait. Futtatás: node tools/terepasztalok/atlasz-epit.mjs
// Ki: public/foldlabor/abrak.json (tankönyvi ábrák, atlaszlapok), public/terepasztalok/data/{tortenelem,foldtort,hely2}.json
import { readFileSync, writeFileSync } from 'node:fs';
import { GEO_ERAS, GEO_EVENTS, GEO_PERIODS } from '../../src/globe/geologyEvents.js';
import { HISTORY_ERAS, HISTORY_GEO } from '../../src/globe/historyGeo.js';
import { HISTORY_PLACES } from '../../src/globe/historyPlaces.js';
import { NAMES_HU } from '../../src/globe/names.js';

const G = new URL('../../', import.meta.url), be = (f) => JSON.parse(readFileSync(new URL(f, G), 'utf8')), ki = (f, d) => { const s = JSON.stringify(d); writeFileSync(new URL(f, G), s); console.log(f, Math.round(s.length / 1024), 'kB'); };
const lex = be('public/data/lexika.json'), L = new Map(lex.map((x) => [x.id, x])), dk = be('public/data/diakepek.json'), atl = be('public/data/atlasz.json');
const szint = (x) => (x.l === 'emelt' ? 'E' : 'K');

/* ---- ábrák: a GeoFlow leckéihez a tankönyv azonos című alfejezete tartozik ---- */
const lecke = new Map(be('public/geoflow/data/lessons/index.json').flatMap((f) => f.l.map((l) => [`${f.g}|${l.t}`, l.id]))), leckek = {}, abra = [];
const tiszta = (s) => (s || '').replace(/\s+\d(?: \d)+ .*$/, '').replace(/- (?=[a-z])/g, '').replace(/(\p{L}) (nak|nek|ban|ben)\b/gu, (m, a, b) => (/\p{L}/u.test(a) ? m : a + b)).replace(/\s+/g, ' ').trim();
for (const k of Object.values(be('supabase/seed/foldrajz-tankonyvek.json'))) for (const f of k.chapters) for (const s of f.subs) {
  const id = lecke.get(`${k.grade}|${s.title}`); if (!id) throw Error(`nincs lecke: ${s.title}`);
  const a = []; for (const p of s.imgs) for (const [x, y, w, h, , c, q] of dk.fold[p] || []) if (tiszta(c)) { a.push(abra.length); abra.push([p, x, y, w, h, tiszta(c), tiszta(q)]); }
  leckek[id] = { n: s.num, a, l: s.maps.map((m) => +m.ref.match(/\d+/)[0]) };
}
// a csupa nagybetűs atlaszcímek helyes írása
const nagybetu = (c) => { const t = c.toLowerCase().replace(/(?<!\p{L})(európa|ázsia|afrika|amerika|ausztrália|óceánia|magyarország|írország|franciaország|törökország|kárpát|föld|benelux|egyesült királyság|amerikai egyesült államok|középiskolás)/gu, (m) => m.replace(/(^|[ -])(\p{L})/gu, (x, a, b) => a + b.toUpperCase())).replace(/ (észak|dél|kelet|közép|nyugat)-(?=(és )?\p{Lu})/gu, (m, a) => ` ${a[0].toUpperCase()}${a.slice(1)}-`).replace(' közép- és Dél', ' Közép- és Dél').replace('föld szerkezete', 'Föld szerkezete').replace(/Földtani/g, 'földtani').replace(/Földrajzi/g, 'földrajzi').replace('pireneusi (ibériai)', 'Pireneusi- (Ibériai-)').replace('appennini- és a balkán', 'Appennini- és a Balkán').replace('Pireneusi- (Ibériai-)-félsziget', 'Pireneusi (Ibériai)-félsziget').replace('európában', 'Európában').replace('délkelet-Ázsia', 'Délkelet-Ázsia').replace('Amerikai egyesült államok', 'Amerikai Egyesült Államok'); return t[0].toUpperCase() + t.slice(1); };
// a történelmi atlasz térképeinek kora a címükből
const KEZI = { '6c': [-500, -400], '8c': [-500, -27], '10b': [-6, 70], '14a': [500, 900], '14b': [895, 907], '16b': [1000, 1301], '25a': [1492, 1700], '25b': [1492, 1700], '25c': [1492, 1700], '36c': [1703, 1711], '42b': [1780, 1851], '43a': [1825, 1848], '43b': [1848, 1849], '48a': [1783, 1867], '50a': [1873, 1914], '51a': [1870, 1900], '51b': [1900, 1914], '56': [1910, 1920], '57b': [1920, 1930], '70a': [1945, 1990], '76a': [1000, 1500], '7b': [-336, -200], '77': [1990, 2016] };
export function kor(c) {
  const e = /Kr\. e\./.test(c), sz = [...c.matchAll(/(\d{1,2})(?:[–-](\d{1,2}))?\. század/g)], z = c.match(/(\d)[–-](\d)\. évezred/); if (z) return [-z[1] * 1000, -(z[2] - 1) * 1000 - 1];
  if (sz.length) { const n = sz.flatMap((m) => [+m[1], +(m[2] || m[1])]); if (e) return [-Math.max(...n) * 100, -(Math.min(...n) - 1) * 100 - 1]; let a = (Math.min(...n) - 1) * 100 + 1, b = Math.max(...n) * 100; if (sz.length === 1 && !sz[0][2]) { if (/század végé/.test(c)) a = b - 20; if (/század közepé/.test(c)) { a += 30; b -= 30; } if (/első fel/.test(c)) b -= 50; if (/második fel/.test(c)) a += 50; } return [a, b]; }
  const ev = [...c.matchAll(/\b(\d{3,4})\b/g)].map((m) => +m[1]); return ev.length ? (e ? [-Math.max(...ev), -Math.min(...ev)] : [Math.min(...ev), Math.max(...ev)]) : null;
}
const tort = Object.entries(dk.atlasz).filter(([k]) => /\/tort-\d/.test(k)).map(([k, [x, y, w, h, r, c]]) => { const [src, ref] = k.split('#'), t = KEZI[ref] || kor(c); if (!t) throw Error(`nincs kor: ${ref} ${c}`); return [src.replace(/^.*?(atlasz\/)/, '$1'), ref, x, y, w, h, r, c.replace(/ﬂ/g, 'fl').replace(/ ,/g, ',').replace(/- (?=[A-Z])/g, '-').replace(/\*$/, '').replace('nemzettségek', 'nemzetiségek'), ...t]; });
ki('public/foldlabor/abrak.json', { forras: atl.cim, lapok: atl.lapok.map(([p, c]) => [p, nagybetu(c)]), leckek, abra, tort });

/* ---- történelem: évszámok és helyek a követelményből ---- */
const korok = Object.fromEntries(HISTORY_ERAS.map((e) => [e.tk, [e.from, e.to]]));
const esem = Object.entries(HISTORY_GEO).map(([id, [b, l, a, z]]) => { const x = L.get(id); return x && [x.t, x.e || x.t, x.x, szint(x), l, b, a, z ?? a]; }).filter(Boolean).sort((a, b) => a[6] - b[6]);
const hely = Object.entries(HISTORY_PLACES).map(([id, [b, l]]) => { const x = L.get(id), t = x && korok[x.tk]; return t && [x.t, x.x, szint(x), l, b, ...t]; }).filter(Boolean);
ki('public/terepasztalok/data/tortenelem.json', { esem, hely, nevek: NAMES_HU });

/* ---- földtörténet ---- */
const F = be('public/foldtortenet/frames.json'), M = be('public/foldtortenet/events.json'), hu = (n, d = 1) => n.toLocaleString('hu-HU', { maximumFractionDigits: d });
const maNev = (m) => (m >= 1000 ? `${hu(m / 1000)} milliárd éve` : m >= 1 ? `${hu(m)} millió éve` : m === 0 ? 'ma' : `${hu(Math.round(m * 1e6), 0)} éve`);
const idoszak = (m) => { const p = GEO_PERIODS.find(([, a, b]) => m <= a && m > b), e = GEO_ERAS.find((x) => m <= x.from && m > x.to); return p ? p[0] : e ? e.label : 'Jelenkor'; };
ki('public/terepasztalok/data/foldtort.json', { kep: [...F].sort((a, b) => b.ma - a.ma).map((f) => [f.key, maNev(f.ma), idoszak(f.ma), f.src]), esem: GEO_EVENTS.map((g) => ({ n: g.title, x: g.text, l: szint(g), d: g.maEnd != null ? `${maNev(g.ma)} – ${maNev(g.maEnd)}` : maNev(g.ma), k: M[g.id]?.frame, p: M[g.id]?.pts || [] })).filter((g) => g.k) });

/* ---- topográfiai nevek, amelyek eddig nem voltak térképen ---- */
const K = [[/-lemez/, 'kőzetlemez'], [/ősföld/, 'ősföld'], [/hegységrendszer/, 'hegységrendszer'], [/áramlás$/, 'tengeráramlás'], [/(sark|sarkkör|térítő|Egyenlítő|délkör\))$/, 'fokhálózat'], [/^(Afrika|Amerika|Antarktika|Ausztrália|Ázsia|Európa|Eurázsia)$/, 'földrész'], [/^(Észak|Dél|Kelet|Nyugat|Közép|Latin|Belső|Trópusi|Délkelet|Délnyugat|Kelet-Közép)-(Afrika|Amerika|Ázsia|Európa)|^Közel-Kelet$|sarkvidék/, 'térség']];
const h2 = {}; for (const x of lex) if (x.s === 'foldrajz' && x.c === 'topográfia') { const k = K.find(([r]) => r.test(x.t)); if (k) h2[x.t] = [k[1], szint(x), x.x]; }
delete h2['Jeges-óceán (Jeges-tenger)']; ki('public/terepasztalok/data/hely2.json', h2); console.log(Object.entries(h2).map(([n, v]) => `${n}:${v[0]}`).join(' | '));
