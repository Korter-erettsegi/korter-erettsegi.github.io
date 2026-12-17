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
// egy követelményelem keresési alakjai: a teljes cím, a zárójeles rész nélkül, és a zárójelben lévő változat
function forms(t) {
  const s = String(t || '').trim();
  const out = [s, s.replace(/\s*\([^)]*\)/g, '').trim(), ...(s.match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1).trim())];
  return [...new Set(out.filter((x) => x.length >= 3 && x.length <= 80))];
}

// a követelményelemekből egyetlen kereső kifejezés (a hosszabb alak előbb, hogy a „II. Rákóczi Ferenc” ne „Rákóczi”-ként egyezzen)
export function buildMatcher(items) {
  const all = [...new Set((items || []).flatMap((r) => forms(r.t)))].sort((a, b) => b.length - a.length);
  if (!all.length) return null;
  // a magyar ragok miatt a szó végén néhány betű még hozzátartozhat (pl. „Széchenyit”, „Mohácsnál”)
  return new RegExp(`(?<![\\p{L}\\d])(${all.map(esc).join('|')})(?:\\p{L}{0,6})(?![\\p{L}\\d])`, 'giu');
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
