// Érettségi követelmények kiemelése a tananyagban és a jegyzetben, kategóriánként eltérő színnel.
// Fogalom sötétkék, topográfia zöld, személy bordó vastagon, évszám fekete vastag dőlttel, háttér nélkül.
// Évszámból mindegyik kiemelődik (src/evszam.js), a többiből csak a követelménylista elemei.
// Középszinten csak középszintű elemek emelhetők ki, emelt szinten minden szerepelhet.
import { useEffect, useMemo, useState } from 'react';
import { requirements } from './kovetelmeny.js';
import { evszamKereso } from './evszam.js';
import { useVizsgaszint } from './vizsgaszint.js';

let lexCache = null;
let lexPending = null;
export function loadLex() {
  if (lexCache) return Promise.resolve(lexCache);
  if (!lexPending) {
    lexPending = fetch(new URL('data/lexika.json', document.baseURI)).then((r) => (r.ok ? r.json() : [])).then((d) => { lexCache = Array.isArray(d) ? d : []; return lexCache; }).catch(() => { lexPending = null; return []; });
  }
  return lexPending;
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// ugyanannak a személynek a tankönyvekben használt más neve
const ALIAS = { 'I. (Anjou) Károly': ['Károly Róbert'] };
// zárójeles magyarázatok, amelyek nem a követelmény másik nevei
const NOT_NAME = new Set(['folyó', 'Kínában', 'Budapest', 'a szigetvári hős', 'a költő és hadvezér']);

// egy követelményelem keresési alakjai: a teljes cím, a zárójeles rész nélkül, és a zárójelben lévő változat.
// A cím közepén lévő zárójel önmagában nem keresőszó („I. (Nagy) Lajos” → „I. Lajos”, „Nagy Lajos”, de nem „Nagy”).
function forms(t) {
  const s = String(t || '').trim();
  const out = [s, ...(s.startsWith('(') ? [] : [s.replace(/\s*\([^)]*\)/g, '').trim()]), ...(ALIAS[s] || [])];
  const end = s.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (end) { if (!NOT_NAME.has(end[2])) out.push(end[2].trim()); } else {
    const mid = s.match(/\(([^)]+)\)(.+)$/);
    if (mid && !mid[1].includes(',')) out.push((mid[1] + mid[2]).trim());
  }
  return [...new Set(out.map((x) => x.replace(/^az? (?=\p{Lu})/u, '')).filter((x) => x.length >= 3 && x.length <= 80))];
}

// Magyar ragok: többes szám vagy birtokos jel, utána esetrag. Képző (-i, -ság, -ász) és összetétel nem fér bele,
// ezért a „király” nem egyezik a „királyi”, az „euró” az „Európa”, a „bán” a „bánya” szóval.
const PLUR = '(?:[oeöa]?k|j?[aeáé]i?k?|j?[uü]k)';
const DUP = `(?:${[...'bcdfghjklmnprstvz'].map((c) => `(?<=${c})${c}`).join('|')})`; // hasonult -val/-vel, -vá/-vé (rend → renddel)
const CASE = `(?:[oeö]tt|[oeöa]?t|b[ae]n?|b[óő]l|[oeöa]?n|r[ae]|r[óő]l|h[oeö]z|t[óő]l|n[áé]l|n[ae]k|v[ae]l|v[áé]|ért|ig|ként|kor|[uü]l|${DUP}(?:[ae]l|[áé]))`;
const SUFFIX = `(?:${PLUR}?${CASE}?)`;
// köznyelvi jelentésük miatt csak a megadott alakjukban számítanak követelménynek
const ONLY = { rend: 'rendek' };
// nagybetűvel név része („Szent Korona”), ezért csak kisbetűvel követelmény; a „szorosan” nem a „szoros” ragozott alakja
const LOWER = new Set(['szent']);
const SKIP = '(?!szorosan)';

// kis kezdőbetűs fogalom mondat elején naggyal is állhat, a tulajdonnév viszont csak nagybetűvel jó
const pat = (w) => (/^\p{Ll}/u.test(w) && !LOWER.has(w) ? `[${w[0]}${w[0].toUpperCase()}]${esc(w.slice(1))}` : esc(w));

// a követelményelemekből egyetlen kereső kifejezés (a hosszabb alak előbb, hogy a „II. Rákóczi Ferenc” ne „Rákóczi”-ként egyezzen)
export function buildMatcher(items) {
  const all = [...new Set((items || []).flatMap((r) => forms(r.t)).map((w) => ONLY[w] || w))].sort((a, b) => b.length - a.length);
  if (!all.length) return null;
  const cut = (re, n, end = '') => all.filter((w) => re.test(w)).map((w) => pat(w.slice(0, -n)) + end);
  const DI = /(ly|gy|ny|ty|sz|cs|zs)$/;
  // szótövek és a hozzájuk illő toldalékok; a toldalék csoportonként egyszer szerepel, hogy a kifejezés ne legyen túl nagy
  const groups = [
    [all.map(pat), SUFFIX],
    [[...cut(/a$/, 1, 'á'), ...cut(/e$/, 1, 'é')], `(?:i|${PLUR})?${CASE}?`], // tőke → tőkét, katona → katonái
    [cut(/\p{L}úr$/u, 2, 'ur'), `(?:ak|ai?)${CASE}?`], // földesúr → földesurak
    [cut(/elem$/, 2, 'm'), `(?:ek|ei?|et)${CASE}?`], // fejedelem → fejedelmek
    [all.filter((w) => DI.test(w)).map((w) => `${pat(w.slice(0, -2))}${w.at(-2)}${w.slice(-2)}`), '(?:[ae]l|[áé])'], // Károly → Károllyal
  ].filter(([w]) => w.length).map(([w, end]) => `(?:${w.join('|')})${end}`);
  return new RegExp(`(?<![\\p{L}\\d])${SKIP}(?:${groups.join('|')})(?![\\p{L}\\d])`, 'gu');
}

// kategóriák és megjelenésük, a jelmagyarázat is ezt használja
export const REQ_CATS = [
  ['fogalom', 'Fogalom', 'req-fogalom'],
  ['évszám', 'Évszám', 'req-evszam'],
  ['topográfia', 'Topográfia', 'req-topografia'],
  ['személy', 'Személy', 'req-szemely'],
];

// kategóriánkénti kereső kifejezések a követelményelemekből
export function buildCategoryMatchers(items) {
  const of = (cat) => (items || []).filter((r) => r.c === cat);
  const evek = of('évszám');
  return REQ_CATS.map(([cat, , cls]) => (cat === 'évszám'
    ? { cat, cls, mind: true, re: evszamKereso({ szigoru: items?.[0]?.s === 'foldrajz', ismert: evek.map((r) => r.t) }), lista: buildMatcher(evek) }
    : { cat, cls, re: buildMatcher(of(cat)) })).filter((m) => m.re);
}

// mondatvég: a „Kr. e.”, a „II. Rákóczi” és a „1848. március” pontja nem az
const MONDATVEG = /(?<!(?:^|[\s(])(?:Kr|e|u|pl|kb|sz|ill|dr|\p{Lu}|[IVXLCDM]+|\d+))[.!?…]["”)]*(?=\s+["„(]?[\p{Lu}\d]|\s*$)/u;

// egy szövegrész kiemelendő találatai; all: { mondat, szinek } a bekezdés eddigi állása, a függvény frissíti.
// Szabály: mondatonként legfeljebb két színes kiemelés, bekezdésenként legfeljebb két szín. Az évszám mindig látszik, ebbe nem számít bele.
export function talalatok(t, list, all) {
  const out = [];
  const kov = list.map(() => undefined); // keresőnként a következő találat, csak akkor keres újra, ha már elhagytuk
  let pos = 0;
  while (pos < t.length) {
    let best = null;
    list.forEach((m, k) => {
      if (kov[k] === undefined || (kov[k] && kov[k].index < pos)) { m.re.lastIndex = pos; kov[k] = m.re.exec(t); }
      const hit = kov[k];
      if (hit && (!best || hit.index < best.hit.index || (hit.index === best.hit.index && hit[0].length > best.hit[0].length))) best = { m, hit };
    });
    if (!best) break;
    const { m, hit } = best;
    if (MONDATVEG.test(t.slice(pos, hit.index))) all.mondat = 0;
    if (m.mind) out.push({ i: hit.index, t: hit[0], cat: m.cat, cls: m.cls });
    else if (all.mondat < 2 && (all.szinek.has(m.cat) || all.szinek.size < 2)) {
      out.push({ i: hit.index, t: hit[0], cat: m.cat, cls: m.cls });
      all.szinek.add(m.cat);
      all.mondat += 1;
    }
    pos = hit.index + Math.max(1, hit[0].length);
  }
  if (MONDATVEG.test(t.slice(pos))) all.mondat = 0;
  return out;
}

const BLOKK = ['P', 'LI', 'TD', 'TH', 'BLOCKQUOTE'];
// HTML-szövegben a találatok köré kategóriás <strong> kerül, a meglévő jelölések és képek érintetlenek
export function highlightHtml(html, list) {
  if (!list?.length || !html) return html;
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstChild;
  const allas = new Map();
  const paraOf = (node) => {
    let n = node.parentNode;
    while (n && n !== root && !BLOKK.includes(n.tagName)) n = n.parentNode;
    return n || root;
  };
  const walk = (node) => {
    for (const c of [...node.childNodes]) {
      if (c.nodeType === 1) { if (!['STRONG', 'IMG', 'SCRIPT', 'STYLE', 'A', 'CODE'].includes(c.tagName) && !c.classList?.contains('req')) walk(c); continue; }
      if (c.nodeType !== 3 || !c.nodeValue.trim()) continue;
      const para = paraOf(c);
      if (!allas.has(para)) allas.set(para, { mondat: 0, szinek: new Set() });
      const t = c.nodeValue;
      const hits = talalatok(t, list, allas.get(para));
      if (!hits.length) continue;
      const frag = doc.createDocumentFragment();
      let last = 0;
      for (const h of hits) {
        if (h.i > last) frag.appendChild(doc.createTextNode(t.slice(last, h.i)));
        const st = doc.createElement('strong');
        st.className = `req ${h.cls}`; st.textContent = h.t;
        frag.appendChild(st);
        last = h.i + h.t.length;
      }
      if (last < t.length) frag.appendChild(doc.createTextNode(t.slice(last)));
      c.replaceWith(frag);
    }
  };
  walk(root);
  return root.innerHTML;
}

// a választott vizsgaszint, közös a Tanulási úttal
export const useExamLevel = useVizsgaszint;

// a témához tartozó követelményelemek a választott szinten
export function useReqItems(subject, from, to, level = 'kozep') {
  const [lex, setLex] = useState(lexCache);
  useEffect(() => { if (!lexCache) loadLex().then(setLex); }, []);
  return useMemo(() => {
    if (!lex) return [];
    return requirements(lex, { ...(subject === 'foldrajz' ? {} : { from: from ?? null, to: to ?? null }), level, subject: subject === 'foldrajz' ? 'foldrajz' : 'tortenelem' });
  }, [lex, subject, from, to, level]);
}

// a témához tartozó követelmények kategóriás keresője a választott szinten
export function useReqMatcher(subject, from, to, level = 'kozep') {
  const items = useReqItems(subject, from, to, level);
  return useMemo(() => buildCategoryMatchers(items), [items]);
}

// a szövegben előforduló követelményelemek kategóriánként, a lecke végi listákhoz.
// Ugyanaz a kereső dönt, mint a kiemelésnél, ezért a „bánya” nem hozza be a „bán” fogalmat.
export function collectReqs(text, items, matchers = buildCategoryMatchers(items)) {
  const out = { fogalom: [], 'évszám': [], 'topográfia': [], 'személy': [] };
  for (const m of matchers) {
    const re = m.mind ? m.lista : m.re; // a listába csak a követelmények évszámai kerülnek
    const szavak = re ? [...new Set(String(text || '').match(re) || [])].join('\n') : '';
    if (!szavak) continue;
    const seen = new Set();
    for (const r of items || []) {
      if (r.c !== m.cat || seen.has(r.t)) continue;
      if (buildMatcher([r])?.test(szavak)) { seen.add(r.t); out[r.c].push(r); }
    }
  }
  return out;
}

// a lecke követelményei közül azok, amelyek a forrásszövegben előfordulnak (a jegyzetkészítőnek)
export async function reqsForText(subject, from, to, text) {
  const lex = await loadLex();
  const list = requirements(lex, { from: from ?? null, to: to ?? null, level: 'emelt', subject: subject === 'foldrajz' ? 'foldrajz' : 'tortenelem' });
  const low = String(text || '').toLowerCase();
  return list.filter((r) => forms(r.t).some((f) => low.includes(f.toLowerCase().slice(0, Math.max(4, f.length - 2)))))
    .map((r) => ({ t: r.t, c: r.c, l: r.l }));
}
