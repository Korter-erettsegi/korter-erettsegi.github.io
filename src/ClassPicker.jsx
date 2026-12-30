// Osztályválasztó kártya (Diáknézet, Osztályok és láthatóság): fejléc, keresés, csoportosított gombok
// (osztályok, csoportok, egyéni nézetek), kijelölés pipával, lábléc a megnyitás gombbal.
import { useMemo, useState } from 'react';

const IcoClass = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="9" cy="8" r="3.2" /><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><circle cx="17" cy="9" r="2.6" /><path d="M15.5 13.8c3 .2 5.5 2 5.5 5" />
  </svg>
);
const IcoGlobe = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z" />
  </svg>
);
const IcoMuseum = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M3 9l9-5 9 5M4 9h16M5 9v9M9 9v9M15 9v9M19 9v9M3 18h18M2 21h20" />
  </svg>
);
const IcoUser = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="12" cy="8" r="3.6" /><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5" />
  </svg>
);

// besorolás a név alapján: „11.B” → osztály; tantárgyas vagy települési csoport → csoport; személynév, „Vendég” → egyéni nézet
export function groupOf(name) {
  const n = String(name || '').trim();
  if (/^\d{1,2}\s*\.\s*[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]{1,2}$/.test(n)) return 'osztaly';
  if (/\d|érettségi|történelem|földrajz|csoport|szakkör|fakultáció/i.test(n)) return 'csoport';
  return 'egyeni';
}
const iconOf = (c, g) => (g === 'osztaly' ? <IcoClass /> : g === 'egyeni' ? <IcoUser /> : /földrajz/i.test(c.name) && !/történelem/i.test(c.name) ? <IcoGlobe /> : <IcoMuseum />);
const GROUPS = [['osztaly', 'Osztályok'], ['csoport', 'Csoportok'], ['egyeni', 'Egyéni nézetek']];
// természetes sorrend: 9.C < 10.A < 11.B
const natural = (a, b) => a.name.localeCompare(b.name, 'hu', { numeric: true, sensitivity: 'base' });

export default function ClassPicker({ classes, value, onChange, onConfirm, onClose, title, subtitle = 'Válassz osztályt vagy csoportot!', confirmLabel = 'Megnyitás', note, busy, inline }) {
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const f = (classes || []).filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase())).sort(natural);
    return GROUPS.map(([k, l]) => [k, l, f.filter((c) => groupOf(c.name) === k)]).filter(([, , l]) => l.length);
  }, [classes, q]);
  return (
    <div className={`cp${inline ? ' cp-inline' : ''}`} role={inline ? undefined : 'dialog'} aria-label={title}>
      <div className="cp-head">
        <span className="cp-logo">KorTér</span>
        <div className="cp-title"><h2>{title}</h2><p>{subtitle}</p></div>
        {onClose && <button type="button" className="cp-x" onClick={onClose} aria-label="Bezárás">✕</button>}
      </div>
      <div className="cp-body">
        <label className="cp-search">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keresés név vagy osztály alapján" />
        </label>
        {!classes && <p className="muted">Betöltés…</p>}
        {classes && !classes.length && <p>Még nincs osztály. Lent, az „Osztályok” részben hozhatsz létre egyet.</p>}
        {classes && classes.length > 0 && !groups.length && <p className="muted">Nincs ilyen nevű osztály.</p>}
        {groups.map(([k, l, list]) => (
          <section key={k} className="cp-group">
            <h3><i />{l}</h3>
            <div className={`cp-grid cp-${k}`}>
              {list.map((c) => {
                const on = value === c.id;
                return (
                  <button key={c.id} type="button" className={`cp-btn${on ? ' on' : ''}${c.active === false ? ' off' : ''}`} aria-pressed={on} disabled={busy}
                    onClick={() => onChange(c)} onDoubleClick={() => onConfirm?.(c)}>
                    <span className="cp-ic">{iconOf(c, k)}</span><span className="cp-name">{c.name}{c.active === false && <small> · lezárva</small>}</span>{on && <span className="cp-ok">✓</span>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      {(onConfirm || note) && (
        <div className="cp-foot">
          {note && <span className="cp-note"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>{note}</span>}
          <span className="cp-actions">
            {onClose && <button type="button" className="cp-cancel" onClick={onClose}>Mégse</button>}
            {onConfirm && <button type="button" className="cp-go" disabled={!value || busy} onClick={() => onConfirm((classes || []).find((c) => c.id === value))}>{confirmLabel} →</button>}
          </span>
        </div>
      )}
    </div>
  );
}
