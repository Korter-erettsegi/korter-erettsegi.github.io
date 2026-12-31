import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ANIMS, ANIM_GROUPS, ANIMS_BY_LEX, commonsUrl, isVideoFile, phetUrl, animPage } from '../animations.js';
import { loadLexika, normalize } from '../data.js';
import { useAsync } from '../useAsync.js';
import FullscreenBox from '../FullscreenBox.jsx';
import { useVisitReward } from '../hero.jsx';
import LabTabs from '../models/LabTabs.jsx';
import { MOZGASBAN } from '../mozgasban.js';

function Media({ a, big }) {
  if (a.kind === 'p') {
    return big
      ? <iframe className="an-frame" src={phetUrl(a.sim)} title={a.t} allowFullScreen />
      : <div className="an-ph">🧪<span>Interaktív szimuláció</span></div>;
  }
  const url = a.kind === 'v' ? a.url : commonsUrl(a.file);
  const video = a.kind === 'v' || isVideoFile(a.file);
  if (video) {
    return big
      ? <video className="an-video" src={url} controls loop playsInline preload="metadata" />
      : <div className="an-ph">🎬<span>Videó</span></div>;
  }
  return <img className={big ? 'an-img' : 'an-thumb'} src={big ? url : commonsUrl(a.file, 400)} alt={a.t} loading="lazy" />;
}

export default function Animaciok() {
  const lex = useAsync(loadLexika, []);
  const [sp, setSp] = useSearchParams();
  const [group, setGroup] = useState('');
  const [view, setView] = useState('tema');
  const [q, setQ] = useState('');
  const openId = sp.get('a');
  const term = sp.get('fogalom');
  const byId = useMemo(() => new Map((lex.data || []).map((i) => [i.id, i])), [lex.data]);
  const open = ANIMS.find((a) => a.id === openId);
  useVisitReward('felfedezes', open ? `anim:${open.id}` : null, 'az animáció megnézéséért 🎬', 15000);
  const setOpen = (id) => { const n = new URLSearchParams(sp); if (id) n.set('a', id); else n.delete('a'); setSp(n, { replace: !id }); };
  useEffect(() => { if (term) setView('tema'); }, [term]);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape' && !document.fullscreenElement) setOpen(null); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open]);

  const list = useMemo(() => {
    const nq = normalize(q);
    return ANIMS.filter((a) => (!group || a.g === group) && (!term || a.lex.includes(term))
      && (!nq || normalize(`${a.t} ${a.d} ${a.lex.map((l) => byId.get(l)?.t || '').join(' ')}`).includes(nq)));
  }, [group, q, term, byId]);

  const terms = useMemo(() => [...ANIMS_BY_LEX.keys()].map((k) => byId.get(k)).filter(Boolean)
    .filter((t) => !q || normalize(t.t).includes(normalize(q)))
    .sort((x, y) => x.t.localeCompare(y.t, 'hu')), [byId, q]);

  return (
    <div className="container page">
      <LabTabs />
      <h1>🎬 Animációk</h1>
      <p className="lead">Természetföldrajzi animációk, videók és szimulációk az internetről, a fogalomtár fogalmaihoz kötve. Kattints egy kártyára a nagy nézethez – teljes képernyőre is kiteheted.</p>
      {!term && !q && (
        <section className="mt" aria-labelledby="an-leckek">
          <h2 className="m0" id="an-leckek">Animált leckék</h2>
          <p className="small muted">Öt rövid lecke négy lépésben, magyar feliratokkal és ellenőrző kérdésekkel.</p>
          <div className="an-grid">
            {MOZGASBAN.map((m) => (
              <Link key={m.id} to={`/mozgasban/${m.id}`} className="card an-card" style={{ textDecoration: 'none' }}>
                <div className="an-media"><img className="an-thumb" src={`./mozgasban/assets/${m.id}.webp`} alt="" loading="lazy" /></div>
                <b>{m.t}</b>
                <span className="small muted">{m.d}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {term && byId.get(term) && (
        <div className="notice">Szűrés fogalomra: <b>{byId.get(term).t}</b> <button className="btn btn-sm" onClick={() => { const n = new URLSearchParams(sp); n.delete('fogalom'); setSp(n); }}>✕ Összes animáció</button></div>
      )}
      <div className="row gap wrap center-v mt-s">
        <div className="seg seg-sm">
          <button className={view === 'tema' ? 'on' : ''} onClick={() => setView('tema')}>Témák szerint</button>
          <button className={view === 'fogalom' ? 'on' : ''} onClick={() => setView('fogalom')}>Fogalmak szerint</button>
        </div>
        <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder="🔎 Keresés (pl. monszun, cunami, Kepler)" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {view === 'tema' ? (
        <>
          <div className="an-chips">
            <button className={!group ? 'on' : ''} onClick={() => setGroup('')}>Mind ({ANIMS.length})</button>
            {ANIM_GROUPS.map(([g, label]) => <button key={g} className={group === g ? 'on' : ''} onClick={() => setGroup(g)}>{label} ({ANIMS.filter((a) => a.g === g).length})</button>)}
          </div>
          {ANIM_GROUPS.filter(([g]) => !group || g === group).map(([g, label, sub]) => {
            const items = list.filter((a) => a.g === g);
            if (!items.length) return null;
            return (
              <section key={g} className="mt">
                <h2 className="m0">{label}</h2>
                <p className="small muted">{sub}</p>
                <div className="an-grid">
                  {items.map((a) => (
                    <button key={a.id} className="card an-card" onClick={() => setOpen(a.id)}>
                      <div className="an-media"><Media a={a} /></div>
                      <b>{a.t}</b>
                      <span className="small muted">{a.lex.map((l) => byId.get(l)?.t).filter(Boolean).slice(0, 4).join(' · ')}</span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
          {!list.length && <p className="muted mt">Nincs találat.</p>}
        </>
      ) : (
        <div className="an-terms mt">
          {terms.map((t) => (
            <div key={t.id} className="an-term">
              <b>{t.t}</b>
              <div className="row gap wrap">
                {ANIMS_BY_LEX.get(t.id).map((a) => <button key={a.id} className="chip" onClick={() => setOpen(a.id)}>🎬 {a.t}</button>)}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="small muted mt">
        Források: Wikimedia Commons (szabad licencű fájlok – a szerző és a licenc a fájl lapján olvasható), NASA Scientific Visualization Studio és NOAA (közkincs),
        PhET Interactive Simulations, University of Colorado Boulder (CC BY 4.0). A tartalmakat a forrásoldalakról töltjük be.
      </p>

      {open && (
        <div className="atl-modal" onClick={() => setOpen(null)}>
          <FullscreenBox className="an-box" onClick={(e) => e.stopPropagation()}>
            <div className="an-head">
              <h2 className="m0">{open.t}</h2>
              <button className="btn btn-sm" onClick={() => setOpen(null)}>✕ Bezárás</button>
            </div>
            <div className="an-stage"><Media a={open} big /></div>
            <p className="m0">{open.d}</p>
            {open.lex.length > 0 && (
              <dl className="md-terms">
                {open.lex.map((l) => byId.get(l)).filter(Boolean).map((t) => (
                  <div key={t.id}><dt>{t.t}</dt><dd>{t.x}</dd></div>
                ))}
              </dl>
            )}
            <p className="small muted m0">Forrás: {open.src} · <a href={animPage(open)} target="_blank" rel="noreferrer">eredeti oldal ↗</a></p>
          </FullscreenBox>
        </div>
      )}
    </div>
  );
}
