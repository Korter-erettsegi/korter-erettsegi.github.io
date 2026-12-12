// Közös tantárgyváltó: a történelem és a földrajz mindenhol külön jelenik meg.
// A választás a böngészőben megmarad, és minden oldal ugyanazt használja.
import { useEffect, useState } from 'react';

const KEY = 'kortar-tantargy';
export const SUBJ_TABS = [['tortenelem', '📜 Történelem'], ['foldrajz', '🌍 Földrajz']];
const read = () => { try { return localStorage.getItem(KEY) === 'foldrajz' ? 'foldrajz' : 'tortenelem'; } catch { return 'tortenelem'; } };
let cur = read();
const subs = new Set();
// másik lapon történt váltás átvétele
try { window.addEventListener('storage', (e) => { if (e.key === KEY) { cur = read(); subs.forEach((f) => f(cur)); } }); } catch { /* nincs window */ }

export function setSubject(s) {
  cur = s === 'foldrajz' ? 'foldrajz' : 'tortenelem';
  try { localStorage.setItem(KEY, cur); } catch { /* nincs tárhely */ }
  subs.forEach((f) => f(cur));
}
export const getSubject = () => cur;

export function useSubject() {
  const [s, set] = useState(cur);
  useEffect(() => { subs.add(set); set(cur); return () => subs.delete(set); }, []);
  return [s, setSubject];
}

// egy anyag melyik tantárgyhoz tartozik (a hiányzó tantárgy történelemnek számít)
export const subjOf = (x) => ((x?.subject || x?.s) === 'foldrajz' ? 'foldrajz' : 'tortenelem');

export function SubjectTabs({ counts, className = '' }) {
  const [s] = useSubject();
  return (
    <div className={`subj-tabs ${className}`} role="tablist">
      {SUBJ_TABS.map(([k, t]) => (
        <button key={k} type="button" role="tab" aria-selected={s === k} className={`subj-tab${s === k ? ' on' : ''} st-${k}`} onClick={() => setSubject(k)}>
          {t}{counts && counts[k] != null ? <span className="small muted"> ({counts[k]})</span> : null}
        </button>
      ))}
    </div>
  );
}

// kompakt kapcsoló a fejlécbe
export function SubjectSwitch() {
  const [s] = useSubject();
  return (
    <div className="subj-switch" role="group" aria-label="Tantárgy">
      {SUBJ_TABS.map(([k, t]) => (
        <button key={k} type="button" className={s === k ? 'on' : ''} title={t.slice(3)} onClick={() => setSubject(k)}>
          <span>{t.slice(0, 2)}</span><span className="ss-l">{t.slice(3)}</span>
        </button>
      ))}
    </div>
  );
}
