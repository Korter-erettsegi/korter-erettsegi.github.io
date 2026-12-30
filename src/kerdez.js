// Saját megerősítő ablak a böngésző confirm() ablaka helyett. A beépített ablakot több környezet (alkalmazáson belüli
// böngésző, beágyazott nézet, „ne jelenjen meg több párbeszédablak”) szó nélkül elnyeli, és ilyenkor a gomb nem csinál semmit.
// Teljes képernyőn a teljes képernyős elembe kerül, különben nem látszana.
import './kerdez.css';

let nyitott = null;
export function kerdez(szoveg, { igen = 'Igen', nem = 'Mégse', cim = '' } = {}) {
  nyitott?.(null);
  return new Promise((kesz) => {
    const elozo = document.activeElement;
    const h = document.createElement('div');
    h.className = 'kerdez no-print';
    const d = document.createElement('div');
    d.className = 'kerdez-doboz'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
    if (cim) { const c = document.createElement('h2'); c.textContent = cim; d.append(c); d.setAttribute('aria-label', cim); } else d.setAttribute('aria-label', 'Megerősítés');
    const p = document.createElement('p'); p.textContent = szoveg; p.id = 'kerdez-szoveg'; d.setAttribute('aria-describedby', p.id);
    const g = document.createElement('div'); g.className = 'kerdez-gombok';
    const gomb = (t, cls, v) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = cls; b.addEventListener('click', (e) => { e.stopPropagation(); zar(v); }); g.append(b); return b; };
    const zar = (v) => {
      if (!nyitott) return; nyitott = null;
      document.removeEventListener('keydown', bill, true); window.removeEventListener('hashchange', el);
      h.remove(); elozo?.focus?.({ preventScroll: true }); kesz(v);
    };
    const el = () => zar(null); // Esc, mellékattintás, oldalváltás: nincs válasz (null), ez sem igen, sem kimondott nem
    const bill = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); zar(null); }
      if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === a ? b : a).focus(); }
    };
    const b = gomb(nem, 'kerdez-nem', false); const a = gomb(igen, 'kerdez-igen', true);
    d.append(p, g); h.append(d);
    h.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === h) zar(null); });
    nyitott = zar;
    document.addEventListener('keydown', bill, true); window.addEventListener('hashchange', el);
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    (fs && fs !== document.documentElement ? fs : document.body).append(h);
    a.focus({ preventScroll: true });
  });
}
