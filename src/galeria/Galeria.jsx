// A nyitóoldal első része: bejárható galéria, a falakon a KorTér funkcióival. A 3D külön csomagban, a nyitókép után töltődik;
// ha nem indul el, az állókép marad, a szárnyak gombjai pedig közvetlenül a funkciók leírását nyitják.
import { useEffect, useRef, useState } from 'react';
import { FUNKCIOK, KINEK, SZARNYAK, ELSO } from './funkciok.js';
import { useMode } from '../graphics.js';
import './galeria.css';

const ugras = (id) => { const e = document.getElementById(id); e?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return e; };
export const belepes = () => { const kod = document.getElementById('code'); ugras('lf-belepes'); document.getElementById(kod?.value.trim() ? 'nick' : 'code')?.focus({ preventScroll: true }); };
const Nyil = ({ jobbra }) => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={jobbra ? 'M3 10h14m-6-6 6 6-6 6' : 'M17 10H3m6-6-6 6 6 6'} /></svg>;

export function FunkcioAblak({ i, onZar, onIndul }) {
  const ref = useRef(null); const f = FUNKCIOK[i];
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="ga-ablak" aria-labelledby="ga-ablak-cim" onClose={onZar} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="ga-ablak-bel">
        <button type="button" className="ga-zar" aria-label="Bezárás" onClick={() => ref.current.close()}>×</button>
        <figure><img src={f.kepernyo} width="1280" height="720" alt={f.kepernyo === f.kep ? `Tabló: ${f.cim}` : `Képernyőkép: ${f.cim}`} /></figure>
        <div>
          <h2 id="ga-ablak-cim">{f.cim}</h2><p className="ga-alcim">{f.alcim}</p>
          {f.jel && <p className="ga-jel">{f.jel}</p>}
          <ul>{f.tud.map((t) => <li key={t}>{t}</li>)}</ul>
          <dl><div><dt>Év közben, dolgozathoz</dt><dd>{f.evkozben}</dd></div><div><dt>Érettségihez</dt><dd>{f.erettsegihez}</dd></div></dl>
          {f.feladat && <p className="ga-feladat"><b>Gondold végig:</b> {f.feladat}</p>}
          <p className="ga-gombok"><button type="button" className="ga-gomb fo" onClick={() => { ref.current.close(); onIndul?.(f.ut); }}>Belépés és indulás</button><button type="button" className="ga-gomb" onClick={() => ref.current.close()}>Vissza a galériába</button></p>
        </div>
      </div>
    </dialog>
  );
}

export default function Galeria({ onIndul, cim, alcim, mitId, mitCim }) {
  const hely = useRef(null); const terem = useRef(null);
  const [tema] = useMode(); const temaMost = useRef(tema); temaMost.current = tema;
  const [kesz, setKesz] = useState(false); const [aktiv, setAktiv] = useState(0); const [kozel, setKozel] = useState(null); const [nyitott, setNyitott] = useState(null);
  useEffect(() => {
    let el = true; let idozito = 0;
    const bont = () => { terem.current?.bont(); terem.current = null; };
    const hiba = () => { bont(); if (el) { setKesz(false); setKozel(null); } };
    if (!navigator.connection?.saveData) {
      idozito = setTimeout(() => import('./terem.js').then((m) => el && m.epitTerem({
        hely: hely.current, funkciok: FUNKCIOK, tema: temaMost.current, nyugodt: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onAktiv: setAktiv, onFokusz: setKozel, onNyit: setNyitott, onHiba: hiba,
      })).then((t) => { if (!t) return; if (!el) { t.bont(); return; } terem.current = t; t.tema(temaMost.current); setKesz(true); }).catch(() => { /* marad az állókép */ }), 300);
    }
    return () => { el = false; clearTimeout(idozito); bont(); };
  }, []);
  // témaváltáskor ugyanaz a terem marad, csak a fények és a színek váltanak: az állomás és a kamera helye nem változik
  useEffect(() => { terem.current?.tema(tema); }, [tema]);
  useEffect(() => {
    if (kozel === null) return undefined;
    const esc = (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) terem.current?.vissza(); };
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc);
  }, [kozel]);
  const f = FUNKCIOK[kozel ?? aktiv];
  return (
    <div className={`ga${kesz ? ' kesz' : ''}${kozel !== null ? ' kozel' : ''}`}>
      <div className="ga-terem" ref={hely} /><div className="ga-arny" aria-hidden="true" />
      <div className="ga-cim" inert={kozel !== null ? '' : undefined}>
        <h1 id="lf-title">{cim}</h1>
        <p>{alcim}</p>
        <p className="ga-gombok"><button type="button" className="ga-gomb fo" onClick={belepes}>Belépés osztálykóddal</button><button type="button" className="ga-gomb" onClick={() => ugras(mitId)}>{mitCim}</button></p>
      </div>
      <div className="ga-kozel" inert={kozel === null ? '' : undefined} aria-live="polite">
        <h2>{f.cim}</h2><p>{f.alcim}</p>
        <p className="ga-gombok"><button type="button" className="ga-gomb fo" onClick={() => setNyitott(f.i)}>Megnézem, mit tud</button><button type="button" className="ga-gomb" onClick={() => terem.current?.vissza()}>Vissza a folyosóra</button></p>
      </div>
      {kesz && <div className="ga-nyilak"><p>Húzd oldalra a képet a sétához.<br />Kattints egy képre, ha közelebb mennél.</p>
        <button type="button" aria-label="Előző funkció" onClick={() => terem.current?.leptet(-1)}><Nyil /></button><button type="button" aria-label="Következő funkció" onClick={() => terem.current?.leptet(1)}><Nyil jobbra /></button></div>}
      <nav className="ga-sav" aria-label="A galéria szárnyai">{SZARNYAK.map(([n, d], k) => (
        <button key={n} type="button" aria-current={kesz && FUNKCIOK[aktiv].szarny === k ? 'true' : undefined} onClick={() => (terem.current ? terem.current.fokusz(ELSO[k]) : setNyitott(ELSO[k]))}><b>{n}</b><small>{d}</small></button>
      ))}</nav>
      {nyitott !== null && <FunkcioAblak i={nyitott} onZar={() => setNyitott(null)} onIndul={onIndul} />}
    </div>
  );
}

// Mind a 15 tabló listában, a 3D nélkül is teljes értékűen.
export function FunkcioLista({ onIndul }) {
  const [nyitott, setNyitott] = useState(null);
  return (
    <section className="ga-lista" id="funkciok" aria-labelledby="ga-lista-cim"><div>
      <h2 id="ga-lista-cim">Nem csak érettségizőknek</h2>
      <p className="ga-bev">A KorTér a történelem- és földrajztanulás társa: a mai órától a jövő heti dolgozaton át az érettségiig.</p>
      <div className="ga-kinek">{KINEK.map(([c, s]) => <div key={c}><h3>{c}</h3><p>{s}</p></div>)}</div>
      {SZARNYAK.map(([n, d], k) => (
        <section key={n} aria-label={n}><h3>{n}</h3><p>{d}</p>
          <div className="ga-kartyak">{FUNKCIOK.filter((f) => f.szarny === k).map((f) => (
            <button key={f.i} type="button" onClick={() => setNyitott(f.i)}><img src={f.kep} width="1280" height="720" alt="" loading="lazy" decoding="async" /><b>{f.cim}</b><span>{f.alcim}</span></button>
          ))}</div>
        </section>
      ))}
      {nyitott !== null && <FunkcioAblak i={nyitott} onZar={() => setNyitott(null)} onIndul={onIndul} />}
    </div></section>
  );
}
