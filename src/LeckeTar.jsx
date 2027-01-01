// A témakörhöz tartozó tankönyvi leckék (lenyitva a tankönyv oldalai) és a nyomtatott atlasz lapjai. A felkészítő használja mindkét tantárgynál.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AtlasMaps from './AtlasMaps.jsx';
import PageZoom from './PageZoom.jsx';
import { TkPages } from './pages/FullText.jsx';
import { lapCim } from './fajlJegy.js';
import { atlaszLap, lapJavit } from './foldAtlasz.js';
import { lessonsOfSub } from './altemak.js';
import { useLessons } from './lessonsData.js';
import './lecketar.css';

export const leckeUt = (l) => `${l.to}&ful=${l.s?.tk?.length ? 'tankonyv' : 'teljes'}`;
// a lecke címe a sorszám ismétlése nélkül, elöl az évfolyammal: „9/1.2” → 9. évfolyam, 1.2.
export const leckeCim = (l) => (l.subject === 'foldrajz' && /^\d+\//.test(l.num) ? `${l.num.split('/')[0]}. évf. ${l.label}` : l.label);
export function temaLeckei(leckek, alt) { const k = new Set(); return alt.flatMap((a) => lessonsOfSub(leckek, a)).filter((l) => !k.has(l.key) && k.add(l.key)); }
export function leckeTerkepei(leckek, lapok = []) {
  const ki = []; const van = new Set(); for (const m of [...lapok.map(atlaszLap), ...leckek.flatMap((l) => l.s?.maps || []).map(lapJavit)]) { const k = `${m.src}#${m.ref}`; if (!van.has(k)) { van.add(k); ki.push(m); } } return ki;
}

// a tankönyv oldalképei: történelemnél az OH-tankönyv hozzárendelt leckéi, földrajznál a lecke saját oldalai
export function TankonyvOldalak({ l }) {
  const [z, setZ] = useState(null); const kepek = (l.s?.imgs || []).map(lapCim);
  if (l.s?.tk?.length) return <TkPages tk={l.s.tk} />;
  if (!kepek.length) return <p className="muted">Ehhez a leckéhez nincs külön tankönyvi oldalkép, a szövege a lecke oldalán olvasható.</p>;
  return (
    <div className="pdfp-pages">
      {kepek.map((k, i) => <img key={k} className="pdfp-page pz-open" src={k} alt={`${leckeCim(l)}, ${i + 1}. oldal`} loading="lazy" style={{ width: '100%', maxWidth: 1000 }} onClick={() => setZ(i)} />)}
      {z != null && <PageZoom srcs={kepek} captions={kepek.map((_, i) => `${leckeCim(l)} · ${i + 1}. oldal`)} start={z} onClose={() => setZ(null)} />}
    </div>
  );
}

function Lecke({ l }) {
  const [nyit, setNyit] = useState(false); const tk = (l.s?.tk || []).map((t) => `${t.b}. évf. ${t.n}. lecke: ${t.t}`).join(', ');
  return (
    <details className="lt-lecke" onToggle={(e) => setNyit(e.currentTarget.open)}>
      <summary><span><b>{leckeCim(l)}</b>{tk && <small>Tankönyv: {tk}</small>}</span></summary>
      {nyit && <div className="lt-benne"><p className="no-print"><Link className="btn btn-sm" to={leckeUt(l)}>A lecke megnyitása</Link></p><TankonyvOldalak l={l} /></div>}
    </details>
  );
}

export default function LeckeTar({ alt, lapok }) {
  const { data, error } = useLessons(); const leckek = useMemo(() => temaLeckei(data || [], alt), [data, alt]); const terkepek = useMemo(() => leckeTerkepei(leckek, lapok), [leckek, lapok]);
  return (
    <>
      <h3>Tankönyvi leckék{leckek.length ? ` (${leckek.length})` : ''}</h3>
      {error ? <p className="notice error">A leckék most nem tölthetők be. Frissítsd az oldalt!</p> : !data ? <p className="muted">Betöltés…</p> : !leckek.length ? <p className="muted">Ehhez a témakörhöz nincs külön tankönyvi lecke.</p>
        : <div className="lt-leckek">{leckek.map((l) => <Lecke key={l.key} l={l} />)}</div>}
      {terkepek.length > 0 && <AtlasMaps maps={terkepek} />}
    </>
  );
}
