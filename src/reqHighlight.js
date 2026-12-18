// Érettségi követelmények kiemelése a jegyzetben: a követelménylista (public/data/lexika.json) elemei –
// fogalom, személy, évszám, topográfia – fekete, félkövér, dőlt betűvel jelennek meg. Csak ezek dőltek.
import { useEffect, useMemo, useState } from 'react';
import { requirements } from './kovetelmeny.js';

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

// HTML-szövegben a találatok köré <strong class="req"> kerül (a meglévő jelölések, képek érintetlenek)
export function highlightHtml(html, re) {
  if (!re || !html) return html;
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstChild;
  const walk = (node) => {
    for (const c of [...node.childNodes]) {
      if (c.nodeType === 1) { if (!['STRONG', 'IMG', 'SCRIPT', 'STYLE'].includes(c.tagName) && !c.classList?.contains('req')) walk(c); continue; }
      if (c.nodeType !== 3 || !c.nodeValue.trim()) continue;
      const t = c.nodeValue; re.lastIndex = 0;
      let m; let last = 0; const frag = doc.createDocumentFragment(); let any = false;
      while ((m = re.exec(t))) {
        any = true;
        if (m.index > last) frag.appendChild(doc.createTextNode(t.slice(last, m.index)));
        const st = doc.createElement('strong'); st.className = 'req'; st.textContent = m[0]; frag.appendChild(st);
        last = m.index + m[0].length;
        if (m[0].length === 0) re.lastIndex += 1;
      }
      if (!any) continue;
      if (last < t.length) frag.appendChild(doc.createTextNode(t.slice(last)));
      c.replaceWith(frag);
    }
  };
  walk(root);
  return root.innerHTML;
}

// a témához (tantárgy + időszak) tartozó követelmények kereső kifejezése; null, amíg tölt
export function useReqMatcher(subject, from, to) {
  const [lex, setLex] = useState(lexCache);
  useEffect(() => { if (!lexCache) loadLex().then(setLex); }, []);
  return useMemo(() => {
    if (!lex) return null;
    const list = requirements(lex, { from: from ?? null, to: to ?? null, level: 'emelt', subject: subject === 'foldrajz' ? 'foldrajz' : 'tortenelem' });
    return buildMatcher(list);
  }, [lex, subject, from, to]);
}

// a lecke követelményei közül azok, amelyek a forrásszövegben előfordulnak (a jegyzetkészítőnek)
export async function reqsForText(subject, from, to, text) {
  const lex = await loadLex();
  const list = requirements(lex, { from: from ?? null, to: to ?? null, level: 'emelt', subject: subject === 'foldrajz' ? 'foldrajz' : 'tortenelem' });
  const low = String(text || '').toLowerCase();
  return list.filter((r) => forms(r.t).some((f) => low.includes(f.toLowerCase().slice(0, Math.max(4, f.length - 2)))))
    .map((r) => ({ t: r.t, c: r.c, l: r.l }));
}
