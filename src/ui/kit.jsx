// Közös felületi elemek a KorTér egységes arculatához.
// Minden grafika a graphics.js-en keresztül töltődik, a sötét/világos mód szerinti mappából.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGraphic, useMode, getGraphic } from '../graphics.js';
import { useAllowed, useSubject } from '../subject.jsx';

// Kezelőfelületi ikon (menu mappa). label nélkül díszítő (üres alt), labellel önálló.
export function MenuIcon({ name, size = 24, label = '', className = '' }) {
  const src = useGraphic('menu', name);
  return <img className={`kt-ic ${className}`} src={src} width={size} height={size} alt={label} aria-hidden={label ? undefined : true} loading="lazy" decoding="async" />;
}

// Altéma ikonja (256×256 PNG, a méretet a CSS adja)
export function SubIcon({ id, size = 48, className = '' }) {
  const src = useGraphic('ikon', id);
  return <img className={`kt-subic ${className}`} src={src} width={size} height={size} alt="" aria-hidden loading="lazy" decoding="async" />;
}

// Sötét / világos mód kapcsoló
export function ThemeSwitcher({ className = '' }) {
  const [mode, setMode] = useMode();
  const dark = mode === 'dark';
  const label = dark ? 'Váltás világos módra' : 'Váltás sötét módra';
  return (
    <button type="button" className={`kt-iconbtn ${className}`} onClick={() => setMode(dark ? 'light' : 'dark')} title={label} aria-label={label}>
      <MenuIcon name={dark ? 'vilagos' : 'sotet'} />
    </button>
  );
}

// Haladási sáv (türkiz), fokozatos feltöltődéssel
export function ProgressBar({ value, label = 'Haladás', className = '' }) {
  const v = Math.max(0, Math.min(100, Math.round(value || 0)));
  const [w, setW] = useState(0);
  useEffect(() => { const t = requestAnimationFrame(() => setW(v)); return () => cancelAnimationFrame(t); }, [v]);
  return (
    <div className={`kt-prog ${className}`} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <i style={{ width: `${w}%` }} />
    </div>
  );
}

// Tantárgyváltó fülek (Történelem / Földrajz), arany alsó vonallal, újratöltés nélkül
// extra: további, nem tantárgyi fül az oldalon belül ({ label, icon, on, set(bool) })
export function SubjectSwitcher({ className = '', extra = null, children }) {
  const [s, set] = useSubject();
  const ok = useAllowed();
  const tabs = [['tortenelem', 'Történelem', 'tortenelem'], ['foldrajz', 'Földrajz', 'foldrajz']].filter(([k]) => ok.includes(k));
  return (
    <div className={`kt-subjbar ${className}`}>
      {tabs.length + (extra ? 1 : 0) > 1 && (
        <div className="kt-subjtabs" role="tablist" aria-label="Tantárgy">
          {tabs.map(([k, t, ic]) => (
            <button key={k} type="button" role="tab" aria-selected={s === k && !extra?.on} className={s === k && !extra?.on ? 'on' : ''} onClick={() => { set(k); extra?.set(false); }}>
              <MenuIcon name={ic} size={22} />{t}
            </button>
          ))}
          {extra && <button type="button" role="tab" aria-selected={extra.on} className={extra.on ? 'on' : ''} onClick={() => extra.set(true)}><MenuIcon name={extra.icon} size={22} />{extra.label}</button>}
        </div>
      )}
      {children}
    </div>
  );
}

// Tananyagkártya: ikon · függőleges elválasztó · cím és rövid magyarázat; az egész kártya kattintható
export function LearningCard({ to, icon, title, desc, subIcon, img, featured = false, className = '' }) {
  return (
    <Link to={to} className={`kt-lcard${featured ? ' featured' : ''} ${className}`}>
      <span className="kt-lcard-ic">{img ? <img className="kt-lcard-img" src={img} alt="" aria-hidden loading="lazy" /> : subIcon ? <SubIcon id={subIcon} size={52} /> : <MenuIcon name={icon} size={featured ? 52 : 46} />}</span>
      <span className="kt-lcard-sep" aria-hidden />
      <span className="kt-lcard-body">
        <span className="kt-lcard-t">{title}</span>
        {desc && <span className="kt-lcard-d">{desc}</span>}
      </span>
      {featured && <span className="kt-lcard-go" aria-hidden><MenuIcon name="folytatom" size={24} /></span>}
    </Link>
  );
}

// Témaköri fejléc: a panoráma vagy az altéma összeállított fejléce, a cím a kép bal oldali sávjában
// (az ikon utáni terület, kb. a szélesség 14–37%-a), keskeny kijelzőn a kép alatt.
export function TopicBanner({ type = 'tema', id, kicker, title, sub, progress, children }) {
  const src = useGraphic(type, id);
  return (
    <header className={`kt-banner kt-banner-${type}${type === 'fejlec' && String(title || '').length > 34 ? ' long' : ''}`}>
      <div className="kt-banner-img"><img src={src} alt="" aria-hidden decoding="async" /></div>
      <div className="kt-banner-text">
        {kicker && <p className="kt-kicker">{kicker}</p>}
        <h1 className="kt-banner-t">{title}</h1>
        {sub && <p className="kt-banner-sub">{sub}</p>}
        {progress != null && <div className="kt-banner-prog"><ProgressBar value={progress} /><span>{progress}%</span></div>}
        {children}
      </div>
    </header>
  );
}

// Altémakártya: saját ikon, szám, cím, valós haladás
export function SubtopicCard({ sub, to, progress, count }) {
  return (
    <Link to={to} className="kt-subcard">
      <SubIcon id={sub.id} size={56} />
      <span className="kt-subcard-body">
        <span className="kt-subcard-num">{sub.num}.</span>
        <span className="kt-subcard-t">{sub.title}</span>
        {count != null && <span className="kt-subcard-meta">{count} lecke</span>}
        {progress != null && <span className="kt-subcard-prog"><ProgressBar value={progress} label={`${sub.title} – haladás`} /><b>{progress}%</b></span>}
      </span>
    </Link>
  );
}

// Főtémakör kártya a panorámával
export function TopicCard({ topic, to, progress }) {
  const src = useGraphic('tema', topic.key);
  return (
    <Link to={to} className="kt-topiccard">
      <span className="kt-topiccard-img"><img src={src} alt="" aria-hidden loading="lazy" decoding="async" /></span>
      <span className="kt-topiccard-body">
        <span className="kt-topiccard-num">{topic.num}. témakör</span>
        <span className="kt-topiccard-t">{topic.title}</span>
        {progress != null && <span className="kt-subcard-prog"><ProgressBar value={progress} label={`${topic.title} – haladás`} /><b>{progress}%</b></span>}
      </span>
    </Link>
  );
}

// „Itt tartottál” / „Kezdjük el a tanulást” kártya
export function ContinueLearningCard({ last, progress, startTo }) {
  const [mode] = useMode();
  const img = last?.graphic ? getGraphic(last.graphic.type, last.graphic.id, mode) : getGraphic('tema', 'T01', mode);
  if (!last) {
    return (
      <section className="kt-continue" aria-label="Kezdjük el a tanulást">
        <div className="kt-continue-text">
          <p className="kt-kicker">Első lépés</p>
          <h2 className="kt-continue-t">Kezdjük el a tanulást</h2>
          <p className="kt-continue-sub">Válassz egy témakört, vagy indulj a leckékkel időrendben.</p>
          <Link to={startTo} className="kt-btn-gold">Indulás <span aria-hidden>→</span></Link>
        </div>
        <div className="kt-continue-img" aria-hidden><img src={img} alt="" /></div>
      </section>
    );
  }
  return (
    <section className="kt-continue" aria-label="Itt tartottál">
      <div className="kt-continue-text">
        <p className="kt-kicker">Itt tartottál</p>
        <h2 className="kt-continue-t">{last.title}</h2>
        {last.sub && <p className="kt-continue-sub">{last.sub}</p>}
        {progress != null && (
          <div className="kt-continue-prog"><span>Haladás {progress}%</span><ProgressBar value={progress} /></div>
        )}
        <Link to={last.to} className="kt-btn-gold">Folytatom <span aria-hidden>→</span></Link>
      </div>
      <div className="kt-continue-img" aria-hidden><img src={img} alt="" /></div>
    </section>
  );
}

// Arany alsó vonal, ami az aktív menüpont alá csúszik
export function useSlidingIndicator(deps) {
  const ref = useRef(null);
  const [box, setBox] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const a = el.querySelector('.active');
      if (!a) { setBox(null); return; }
      setBox({ left: a.offsetLeft, width: a.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, deps);
  return [ref, box];
}
