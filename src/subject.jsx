// Közös tantárgyváltó: a történelem és a földrajz mindenhol külön jelenik meg.
// A választás a böngészőben megmarad, és minden oldal ugyanazt használja.
import { useEffect, useState } from 'react';
import { MenuIcon } from './ui/kit.jsx';

const KEY = 'kortar-tantargy';
export const SUBJ_TABS = [['tortenelem', '📜 Történelem'], ['foldrajz', '🌍 Földrajz']];
const read = () => { try { return localStorage.getItem(KEY) === 'foldrajz' ? 'foldrajz' : 'tortenelem'; } catch { return 'tortenelem'; } };
let cur = read();
const subs = new Set();
// az osztály számára engedélyezett tantárgyak (a tanár mindent lát)
let allowed = ['tortenelem', 'foldrajz'];
const asubs = new Set();
export function setAllowed(list) {
  const next = SUBJ_TABS.map(([k]) => k).filter((k) => list.includes(k));
  if (!next.length || next.join() === allowed.join()) return;
  allowed = next;
  asubs.forEach((f) => f(allowed));
  if (!allowed.includes(cur)) setSubject(allowed[0]);
}
export function useAllowed() {
  const [a, set] = useState(allowed);
  useEffect(() => { asubs.add(set); set(allowed); return () => asubs.delete(set); }, []);
  return a;
}
// másik lapon történt váltás átvétele
try { window.addEventListener('storage', (e) => { if (e.key === KEY) { cur = read(); subs.forEach((f) => f(cur)); } }); } catch { /* nincs window */ }

export function setSubject(s) {
  const want = s === 'foldrajz' ? 'foldrajz' : 'tortenelem';
  cur = allowed.includes(want) ? want : allowed[0];
  try { localStorage.setItem(KEY, cur); } catch { /* nincs tárhely */ }
  subs.forEach((f) => f(cur));
}
export const getSubject = () => cur;

export function useSubject() {
  const [s, set] = useState(cur);
  useEffect(() => { subs.add(set); set(cur); return () => subs.delete(set); }, []);
  return [s, setSubject];
}

// érettségi tétel-e az anyag (a „Szóbeli érettségi – …” mappák anyagai)
export const isExamMat = (m) => /^szóbeli érettségi/i.test(String(m?.folder || '').trim());

// egy anyag melyik tantárgyhoz tartozik (a hiányzó tantárgy történelemnek számít)
export const subjOf = (x) => ((x?.subject || x?.s) === 'foldrajz' ? 'foldrajz' : 'tortenelem');

export function SubjectTabs({ counts, className = '' }) {
  const [s] = useSubject();
  const ok = useAllowed();
  if (ok.length < 2) return null;
  return (
    <div className={`subj-tabs ${className}`} role="tablist">
      {SUBJ_TABS.filter(([k]) => ok.includes(k)).map(([k, t]) => (
        <button key={k} type="button" role="tab" aria-selected={s === k} className={`subj-tab${s === k ? ' on' : ''} st-${k}`} onClick={() => setSubject(k)}>
          <MenuIcon name={k} size={20} className="subj-ic" />{t.slice(3)}{counts && counts[k] != null ? <span className="small muted"> ({counts[k]})</span> : null}
        </button>
      ))}
    </div>
  );
}

// kompakt kapcsoló a fejlécbe
export function SubjectSwitch() {
  const [s] = useSubject();
  const ok = useAllowed();
  if (ok.length < 2) return null;
  return (
    <div className="subj-switch" role="group" aria-label="Tantárgy">
      {SUBJ_TABS.map(([k, t]) => (
        <button key={k} type="button" className={s === k ? 'on' : ''} title={t.slice(3)} onClick={() => setSubject(k)}>
          <MenuIcon name={k} size={20} /><span className="ss-l">{t.slice(3)}</span>
        </button>
      ))}
    </div>
  );
}
