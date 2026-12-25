// Korszakok összefoglalása és összehasonlítása – interaktív történelmi atlasz.
// A 2024-es érettségi követelmények 7 témakörére épül (public/data/korszakok.json).
// Osztályonként kapcsolható (Tanári felület → Osztályok → Korszakok).
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '@fontsource/cinzel/latin-600.css';
import '@fontsource/cinzel/latin-ext-600.css';
import { useFeatures } from '../features.js';
import { getMode, useMode } from '../graphics.js';
import './korszakok.css';

// Korszakonként egy panoráma; `pos`: a kártyán látszó kivágás vízszintes helye.
// Képcsere: elég itt átírni a fájlnevet (1520×320-as, jobbra komponált kép).
// világos témában a világos (elefántcsont alapú) változat, sötétben a sötét
const DIR = () => `assets/korter/${getMode() === 'dark' ? 'sotet' : 'vilagos'}/fejlec/`;
const ART = {
  okor: { src: 'T01_2', pos: 84 },
  kozepkor: { src: 'T02_2', pos: 72 },
  koraujkor: { src: 'T03_1', pos: 64 },
  ujkor: { src: 'T04_2', pos: 66 },
  vilaghaboruk: { src: 'T05_1', pos: 68 },
  hideghaboru: { src: 'T06_1', pos: 92 },
  jelenkor: { src: 'T07_2', pos: 78 },
};
const art = (id) => new URL(`${DIR()}${(ART[id] || ART.okor).src}.webp`, document.baseURI).href;

const ICONS = {
  politika: <><path d="M4 18 24 7l20 11z" /><path d="M7 22h34M9 22v16M17 22v16M24 22v16M31 22v16M39 22v16M6 38h36M4 42h40" /></>,
  tarsadalom: <><circle cx="24" cy="14" r="6" /><path d="M13 38v-4a11 11 0 0 1 22 0v4" /><circle cx="9" cy="20" r="4.2" /><path d="M2 38v-3a7 7 0 0 1 8-7" /><circle cx="39" cy="20" r="4.2" /><path d="M46 38v-3a7 7 0 0 0-8-7" /></>,
  gazdasag: <><ellipse cx="31" cy="11" rx="12" ry="5" /><path d="M19 11v7c0 2.800 5.400 5 12 5s12-2.200 12-5v-7M43 18v7c0 2.500-4 4.500-9.500 5M43 25v7c0 2.200-3 4-7.500 4.700" /><ellipse cx="17" cy="27" rx="12" ry="5" /><path d="M5 27v7c0 2.800 5.400 5 12 5s12-2.200 12-5v-7M5 34v6c0 2.800 5.400 5 12 5s12-2.200 12-5v-6" /></>,
  kultura: <><path d="M21 43C9 40 4 30 8 15M27 43c12-3 17-13 13-28" /><path d="M8 15c-3-3-3-7-1-10 3 3 4 7 1 10zM6.500 24C3 23 1 20 1 16c4 1 6 4 5.500 8zM9 33c-4 0-7-2-8-6 4 0 7 2 8 6zM15 40c-4 1-7 0-9-3 4-1 7 0 9 3zM8 24c0-4 2-6 6-7 0 4-2 7-6 7zM11 33c0-4 2-6 6-7 0 4-2 7-6 7z" /><path d="M40 15c3-3 3-7 1-10-3 3-4 7-1 10zM41.500 24c3.500-1 5.500-4 5.500-8-4 1-6 4-5.500 8zM39 33c4 0 7-2 8-6-4 0-7 2-8 6zM33 40c4 1 7 0 9-3-4-1-7 0-9 3zM40 24c0-4-2-6-6-7 0 4 2 7 6 7zM37 33c0-4-2-6-6-7 0 4 2 7 6 7z" /></>,
};
const TRAITS = [['politika', 'Politika, állam'], ['tarsadalom', 'Társadalom'], ['gazdasag', 'Gazdaság'], ['kultura', 'Kultúra, vallás']];
const Icon = ({ name }) => <svg className="ka-icon" viewBox="0 0 48 48" aria-hidden="true">{ICONS[name]}</svg>;

function EraCard({ era, active, onSelect }) {
  return (
    <button type="button" className={`ka-era${active ? ' on' : ''}`} aria-pressed={active} onClick={() => onSelect(era.id)}>
      <img src={art(era.id)} alt="" style={{ objectPosition: `${ART[era.id]?.pos ?? 80}% 50%` }} />
      <span className="ka-era-t"><b>{era.name}</b><span>{era.period}</span></span>
    </button>
  );
}

function Concepts({ era }) {
  const [open, setOpen] = useState(era.concepts[0]);
  const def = era.defs?.[open];
  return (
    <section className="ka-box ka-concepts" aria-labelledby="ka-fogalmak">
      <h3 id="ka-fogalmak" className="ka-rule">Kulcsfogalmak</h3>
      <div className="ka-chips">
        {era.concepts.map((c) => (
          <button key={c} type="button" className={`ka-chip${open === c ? ' on' : ''}`} aria-expanded={open === c} aria-controls="ka-def" onClick={() => setOpen(open === c ? null : c)}>{c}</button>
        ))}
      </div>
      <div id="ka-def" className="ka-def" aria-live="polite">
        {open && def
          ? <><b>{open}</b>{def.cim && <span className="ka-dim"> (a lexikonban: {def.cim})</span>}<p>{def.x}</p></>
          : <p className="ka-dim">Kattints egy fogalomra a meghatározásához.</p>}
      </div>
    </section>
  );
}

function Dates({ era }) {
  const [test, setTest] = useState(false);
  const [seen, setSeen] = useState([]);
  const start = () => { setTest((t) => !t); setSeen([]); };
  return (
    <section className="ka-box" aria-labelledby="ka-evszamok">
      <div className="ka-headrow">
        <h3 id="ka-evszamok" className="ka-rule">Kulcsévszámok</h3>
        <button type="button" className="ka-mini" aria-pressed={test} onClick={start}>{test ? 'Mindet mutasd' : 'Kikérdezem magam'}</button>
      </div>
      {test && <p className="ka-dim ka-hint" aria-live="polite">Mondd ki magadban az eseményt, majd kattints az évszámra. Felfedve: {seen.length} / {era.dates.length}</p>}
      <ol className="ka-line" style={{ '--n': era.dates.length }}>
        {era.dates.map(([y, t], i) => {
          const hid = test && !seen.includes(i);
          return (
            <li key={y + t} className={hid ? 'hid' : ''}>
              {test
                ? <button type="button" className="ka-year" aria-label={hid ? `${y}: esemény felfedése` : y} onClick={() => hid && setSeen((s) => [...s, i])}>{y}</button>
                : <span className="ka-year">{y}</span>}
              <i aria-hidden="true" />
              <span className="ka-ev">{hid ? '?' : t}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function EraSummary({ era }) {
  return (
    <div aria-label={`${era.name} összefoglalója`} role="region">
      <header className="ka-hero">
        <img src={art(era.id)} alt="" />
        <div className="ka-hero-t">
          <span className="ka-num">{era.num}. témakör</span>
          <h2>{era.name}</h2>
          <p className="ka-period">{era.period}</p>
          <p>{era.bounds}</p>
        </div>
      </header>
      <p className="ka-sum">{era.summary}</p>
      <div className="ka-traits">
        {TRAITS.map(([k, label]) => (
          <section key={k} className="ka-box ka-trait"><Icon name={k} /><div><h3>{label}</h3><p>{era.traits[k]}</p></div></section>
        ))}
      </div>
      <div className="ka-two"><Concepts era={era} /><Dates era={era} /></div>
      <section className="ka-box" aria-labelledby="ka-leckek">
        <h3 id="ka-leckek" className="ka-rule">Érettségi témák és leckék</h3>
        <div className="ka-topics">
          {era.topics.map((t) => (
            <div key={t.code}>
              <h4><span>{t.code}</span> {t.title}</h4>
              <ul>{t.lessons.map((l) => <li key={l.num + l.title}>{l.url ? <Link to={l.url}><span>{l.num}</span> {l.title}</Link> : <div><span>{l.num}</span> {l.title}</div>}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Compare({ data, a, b, setA, setB }) {
  const ea = data.eras.find((e) => e.id === a) || data.eras[0];
  const eb = data.eras.find((e) => e.id === b) || data.eras[1];
  const preset = data.presets.find((p) => p.a === ea.id && p.b === eb.id);
  const side = (era, label, set) => (
    <div className="ka-side">
      <img src={art(era.id)} alt="" />
      <div>
        <label>{label}
          <select value={era.id} onChange={(e) => set(e.target.value)}>
            {data.eras.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </label>
        <span>{era.period}</span>
      </div>
    </div>
  );
  return (
    <section aria-label="Korszakok összehasonlítása">
      <div className="ka-presets">
        <span className="ka-dim">Kész összehasonlítások:</span>
        {data.presets.map((p) => <button key={p.label} type="button" className={`ka-chip${p === preset ? ' on' : ''}`} aria-pressed={p === preset} title={p.note} onClick={() => { setA(p.a); setB(p.b); }}>{p.label}</button>)}
      </div>
      {preset && <p className="ka-note">{preset.note}</p>}
      <div className="ka-sides">
        {side(ea, 'Első korszak', setA)}
        <button type="button" className="ka-swap" aria-label="A két korszak felcserélése" title="Felcserélés" onClick={() => { setA(eb.id); setB(ea.id); }}>⇄</button>
        {side(eb, 'Második korszak', setB)}
      </div>
      {ea.id === eb.id
        ? <p className="ka-box ka-dim">Válassz két különböző korszakot az összehasonlításhoz.</p>
        : (
          <div role="table" aria-label={`${ea.name} és ${eb.name}`} className="ka-cmp">
            <div role="row" className="ka-sr"><span role="columnheader">Szempont</span><span role="columnheader">{ea.name}</span><span role="columnheader">{eb.name}</span></div>
            {data.aspects.map((s) => (
              <div role="row" key={s.id} className="ka-row">
                <h3 role="rowheader">{s.label}</h3>
                <p role="cell" data-era={ea.name}>{ea.compare[s.id]}</p>
                <p role="cell" data-era={eb.name}>{eb.compare[s.id]}</p>
              </div>
            ))}
          </div>
        )}
      <p className="ka-dim">Tipp esszéhez: minden szempontnál nevezd meg a hasonlóságot és a különbséget is, és támaszd alá egy-egy konkrét példával (évszám, fogalom, esemény) mindkét korszakból.</p>
    </section>
  );
}

export default function Korszakok() {
  useMode(); // témaváltáskor újrarajzol, hogy a képek a témához illő változatra váltsanak
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [sp, setSp] = useSearchParams();
  const entitled = useFeatures()('korszakok');
  const [view, setView] = useState(sp.get('nezet') === 'osszehasonlitas' ? 'osszehasonlitas' : 'osszefoglalas');
  const [sel, setSel] = useState(sp.get('korszak') || 'okor');
  const [cmpA, setCmpA] = useState(sp.get('a') || 'okor');
  const [cmpB, setCmpB] = useState(sp.get('b') || 'kozepkor');

  useEffect(() => {
    let off = false;
    fetch(new URL('data/korszakok.json', document.baseURI), { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('betöltési hiba'))))
      .then((d) => { if (!off) setData(d); })
      .catch((e) => { if (!off) setErr(e.message); });
    return () => { off = true; };
  }, []);

  useEffect(() => {
    const p = new URLSearchParams();
    p.set('korszak', sel); p.set('a', cmpA); p.set('b', cmpB);
    if (view === 'osszehasonlitas') p.set('nezet', view);
    setSp(p, { replace: true });
  }, [sel, cmpA, cmpB, view, setSp]);

  const era = useMemo(() => data?.eras.find((e) => e.id === sel) || data?.eras[0], [data, sel]);
  const cmp = view === 'osszehasonlitas';

  if (!entitled) return <div className="container page"><div className="panel"><h1>🏛️ Korszakok</h1><p>Ez a felület jelenleg nincs megnyitva az osztályodnak. A tanárod a Tanári felület → Osztályok részben tudja bekapcsolni.</p></div></div>;

  return (
    <div className="ka"><div className="ka-in">
      <header className="ka-top">
        <div>
          <h1>Korszakok összefoglalása és összehasonlítása</h1>
          <p>Hét történelmi korszak egy helyen, a történelem érettségi témakörei szerint</p>
        </div>
        <div className="ka-seg" role="group" aria-label="Nézet">
          <button type="button" aria-pressed={!cmp} onClick={() => setView('osszefoglalas')}>Összefoglalás</button>
          <button type="button" aria-pressed={cmp} onClick={() => setView('osszehasonlitas')}>Összehasonlítás</button>
        </div>
      </header>
      {err && <p className="ka-box">A korszak-adatokat nem sikerült betölteni ({err}).</p>}
      {!data && !err && <p className="ka-dim">Korszakok betöltése…</p>}
      {data && !cmp && (
        <>
          <nav className="ka-eras" aria-label="Korszakválasztó">{data.eras.map((e) => <EraCard key={e.id} era={e} active={era.id === e.id} onSelect={setSel} />)}</nav>
          <EraSummary key={era.id} era={era} />
        </>
      )}
      {data && cmp && <Compare data={data} a={cmpA} b={cmpB} setA={setCmpA} setB={setCmpB} />}
    </div></div>
  );
}
