// Történelmi atlasz: a digitális atlasz saját oldala a történelem tantárgynál, diáknak is nyitva. A térkép a public/terepasztalok
// alkalmazásban fut, itt a keret, a témaválasztó és a vissza gomb van. Az útvonal végén megadható a cél: lásd atlaszCel.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import '@fontsource/cinzel/latin-600.css';
import '@fontsource/cinzel/latin-ext-600.css';
import { TEMASOR, atlaszCel } from '../toriatlasz.js';
import { useAuth } from '../App.jsx';
import TananyagPanel from '../TananyagPanel.jsx';
import './toriatlasz.css';

const MARKA = 'KorTér';

export default function Toriatlasz() {
  const { cel = '' } = useParams();
  const nav = useNavigate();
  const { film, src } = atlaszCel(cel);
  const [panel, setPanel] = useState(false); const [tananyag, setTananyag] = useState(false); const { isTeacher } = useAuth(); const keret = useRef(null);
  const gomb = useRef(null);
  // a térkép alatt ne görögjön az oldal
  useEffect(() => {
    const regi = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e) => { if (e.key === 'Escape') setPanel(false); };
    addEventListener('keydown', esc);
    return () => { document.body.style.overflow = regi; removeEventListener('keydown', esc); };
  }, []);
  // az animáció „Vissza a térképhez” gombja az atlasz azonos évére vált
  useEffect(() => {
    const uz = (e) => { const c = e.origin === location.origin && /~tort(m?\d{1,4})$/.exec(e.data?.foldlabor || ''); if (c) nav(`/tori-atlasz/karpat_${c[1]}`); const a = e.origin === location.origin && e.data?.atlaszcel; if (typeof a === 'string') nav(`/tori-atlasz/${a}`); };
    addEventListener('message', uz);
    return () => removeEventListener('message', uz);
  }, [nav]);
  const megnyit = (c) => { setPanel(false); nav(`/tori-atlasz/${c}`); };
  return createPortal(
    <main className="ta-lap">
      <div className="ta-sav">
        <Link to="/tanulok" aria-label={`Vissza: ${MARKA}`}>← <span>{MARKA}</span></Link>
        <h1>Történelmi atlasz</h1>
        <nav aria-label="Nézetek">
          <button type="button" aria-current={film ? undefined : 'page'} onClick={() => film && megnyit('karpat_1526')}>Atlasz</button>
          <button type="button" aria-current={film ? 'page' : undefined} aria-expanded={panel} onClick={() => setPanel(!panel)}>Animált térképek</button>
        </nav>
        {isTeacher && <button type="button" className="ta-tan" aria-expanded={tananyag} onClick={() => setTananyag(!tananyag)}>Tananyag</button>}
        <button ref={gomb} type="button" className="ta-tm" aria-expanded={panel} onClick={() => setPanel(!panel)}>Témák</button>
      </div>
      <div ref={keret} className={`ta-keret tp-tarto${tananyag ? ' nyitva' : ''}`}>
        <iframe key={src} src={src} title="Történelmi atlasz: interaktív 3D térkép" allow="fullscreen" allowFullScreen />
        {panel && (
          <section className="ta-temak" aria-label="Témák korszakonként">
            <header><h2>Témák korszakonként</h2><button type="button" onClick={() => { setPanel(false); gomb.current?.focus(); }}>Bezárás</button></header>
            {TEMASOR.map(([t, l]) => (
              <div key={t}><h3>{t}</h3><p>{l.map(([n, c]) => <button key={c} type="button" aria-current={c === cel ? 'true' : undefined} onClick={() => megnyit(c)}>{n}</button>)}</p></div>
            ))}
          </section>
        )}
        {tananyag && isTeacher && <TananyagPanel targy="tortenelem" keret={keret} film={film} magyar={!cel || cel.startsWith('karpat')} onClose={() => setTananyag(false)} />}
      </div>
    </main>,
    document.body,
  );
}

// a régi, Földlaborba vezető hivatkozások (/geoflow/tortenelem~karpat_1526) átirányítása
export function regiCel(cel = '') {
  const m = /^(tortenelem|animaciok)(?:~([a-z0-9_]+))?$/.exec(cel);
  return m ? `/tori-atlasz${m[2] ? `/${m[1] === 'animaciok' ? 'film-' : ''}${m[2]}` : m[1] === 'animaciok' ? '/film-tatarjaras' : ''}` : '';
}
export function RegiAtlasz({ cel }) { return <Navigate to={regiCel(cel)} replace />; }
