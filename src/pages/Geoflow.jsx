// GeoFlow Földlabor: egy kerettel az összes földrajzi térkép. A fülek a GeoFlow világtérképet (public/geoflow), a Magyarország terepasztalt
// (public/magyarorszag) és az országok, térségek terepasztalait (public/terepasztalok) váltják. Az útvonal végén megadható a cél: lásd celBont.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { TANMENET, TERKEPEK, celBont } from '../foldlabor.js';
import { RegiAtlasz, regiCel } from './Toriatlasz.jsx';
import { useAuth } from '../App.jsx';
import TananyagPanel from '../TananyagPanel.jsx';
import { SharePicker } from '../EmeltCard.jsx';
import { FOLDLABOR_FEATURE } from '../features.js';
import './geoflow.css';

export default function Geoflow({ alap = '' }) {
  const { cel = alap } = useParams();
  return regiCel(cel) ? <RegiAtlasz cel={cel} /> : <Foldlabor cel={cel} />;
}

function Foldlabor({ cel }) {
  const nav = useNavigate();
  const { id, src } = celBont(cel);
  // legfeljebb két térkép marad életben, így visszaváltáskor nem kell újra betölteni, de a gép sem terhelődik túl
  const [nyitott, setNyitott] = useState([{ id, src }]);
  const [panel, setPanel] = useState(false); const [tananyag, setTananyag] = useState(false); const { isTeacher } = useAuth(); const keret = useRef(null);
  const [kik, setKik] = useState(false);
  const fulek = useRef(null);
  useEffect(() => {
    setNyitott((l) => {
      const volt = l.find((x) => x.id === id);
      if (volt && (volt.src === src || cel === id)) return [volt, ...l.filter((x) => x !== volt)];
      return [{ id, src }, ...l.filter((x) => x.id !== id)].slice(0, 2);
    });
    fulek.current?.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [id, src, cel]);
  // a térkép alatt ne görögjön az oldal
  useEffect(() => {
    const regi = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e) => { if (e.key === 'Escape') setPanel(false); };
    addEventListener('keydown', esc);
    return () => { document.body.style.overflow = regi; removeEventListener('keydown', esc); };
  }, []);
  // a terepasztal „Részletes térkép” gombja kéri a váltást
  useEffect(() => {
    const uz = (e) => { const c = e.origin === location.origin && e.data?.foldlabor; if (typeof c === 'string' && celBont(c).id) nav(`/geoflow/${c}`); };
    addEventListener('message', uz);
    return () => removeEventListener('message', uz);
  }, [nav]);
  const megnyit = (c) => { setPanel(false); nav(c ? `/geoflow/${c}` : '/geoflow'); };
  const cim = TERKEPEK.find((t) => t[0] === id)[1];
  return createPortal(
    <main className="gf-lap">
      <div className="gf-sav">
        <Link to="/tanulok" aria-label="Vissza a KorTérbe">← <span>KorTér</span></Link>
        <h1>GeoFlow Földlabor: {cim}</h1>
        <button type="button" className="gf-tm" aria-expanded={panel} onClick={() => setPanel(!panel)}>Tanmenet</button>
        {isTeacher && <button type="button" className="gf-tm" aria-expanded={tananyag} onClick={() => setTananyag(!tananyag)}>Tananyag</button>}
        {isTeacher && <button type="button" className="gf-tm" aria-haspopup="dialog" onClick={() => setKik(true)}>Megosztás</button>}
        <nav ref={fulek} aria-label="Térképek">
          {TERKEPEK.map(([k, n]) => <button key={k} type="button" aria-current={k === id ? 'page' : undefined} onClick={() => megnyit(k)}>{n}</button>)}
        </nav>
      </div>
      <div ref={keret} className={`gf-keret tp-tarto${tananyag ? ' nyitva' : ''}`}>
        {[...nyitott].sort((a, b) => a.id.localeCompare(b.id)).map((x) => (
          <iframe key={x.src} hidden={x.id !== id} src={x.src} title={`${TERKEPEK.find((t) => t[0] === x.id)[1]}: interaktív 3D térkép`} allow="fullscreen" allowFullScreen />
        ))}
        {panel && (
          <section className="gf-tanmenet" aria-label="Tanmenet">
            <header><h2>Tanmenet a térképen</h2><button type="button" onClick={() => setPanel(false)}>Bezárás</button></header>
            {TANMENET.map((e) => (
              <div key={e.evf}><h3>{e.evf}</h3>
                {e.sor.map(([o, t, l]) => (
                  <div className="gf-ora" key={t}><b>{!o ? '' : o.endsWith('.') ? `${o} évf.` : `${o}. óra`}</b><span>{t}</span>
                    <p>{l.map(([n, c]) => <button key={c} type="button" onClick={() => megnyit(c)}>{n}</button>)}</p>
                  </div>
                ))}
              </div>
            ))}
          </section>
        )}
        {tananyag && isTeacher && <TananyagPanel targy="foldrajz" keret={keret} id={id} onClose={() => setTananyag(false)} />}
      </div>
      {kik && <SharePicker feature={FOLDLABOR_FEATURE} rejto="nincs_foldrajz" cim="Ki láthatja a Földlabort?" link={`${location.href.split(/[?#]/)[0]}#/geoflow${cel ? `/${cel}` : ''}`}
        leiras="Válassz osztályt, és pipáld ki a diákot. Neki a következő oldalbetöltéskor megjelenik a menüben a Földlabor, a földrajz többi része rejtve marad. A lenti link a most megnyitott térképre visz." onClose={() => setKik(false)} />}
    </main>,
    document.body,
  );
}
