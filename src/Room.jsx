// Kattintható korszakszoba a kezdőlapon: a funkciók a szoba tárgyai mögött vannak.
// Korszakválasztó idősáv, „A korszakról” információs fül, szoba- és asztalnézet (ráközelítés az asztalra).
// Ha egy korszak festett képe még nincs meg, a rajzolt (SVG) szoba jelenik meg helyette.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './App.jsx';
import { ROOM_ERAS } from './roomEras.js';
import { T, RoomView, DeskView } from './RoomSvg.jsx';

const load = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* nincs tárhely */ } };

export default function Room() {
  const nav = useNavigate();
  const { isTeacher } = useAuth();
  const [eraKey, setEraKey] = useState(() => { const k = load('kortar-room-era2', 'jelen'); return ROOM_ERAS.some((e) => e.key === k) ? k : 'jelen'; });
  const [view, setView] = useState(() => load('kortar-room-view', 'szoba'));
  const [tab, setTab] = useState('szoba');
  const [hover, setHover] = useState(null);
  const [labels, setLabels] = useState(false);
  const [missing, setMissing] = useState({});
  const era = ROOM_ERAS.find((e) => e.key === eraKey) || ROOM_ERAS[0];
  const idx = ROOM_ERAS.indexOf(era);

  const pickEra = (k) => { setEraKey(k); setHover(null); save('kortar-room-era2', k); };
  const pickView = (v) => { setView(v); setHover(null); save('kortar-room-view', v); };
  const go = (key) => {
    const t = T[key];
    if (!t) return;
    if (t[3] === 'mentor') window.dispatchEvent(new Event('kortar-open-mentor'));
    else if (t[3] === 'sit') pickView(view === 'asztal' ? 'szoba' : 'asztal');
    else nav(t[3]);
  };

  // billentyűzet: nyilakkal lapozható a korszak
  useEffect(() => {
    const onKey = (e) => {
      if (!e.target.closest?.('.room')) return;
      if (e.key === 'ArrowRight' && idx < ROOM_ERAS.length - 1) pickEra(ROOM_ERAS[idx + 1].key);
      if (e.key === 'ArrowLeft' && idx > 0) pickEra(ROOM_ERAS[idx - 1].key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const spots = useMemo(() => {
    const list = era.spots.map(([k, x0, y0, x1, y1, hint]) => ({ k, hint, l: (x0 / era.W) * 100, t: (y0 / era.H) * 100, w: ((x1 - x0) / era.W) * 100, h: ((y1 - y0) / era.H) * 100 }));
    // a kisebb tárgyak legyenek felül, hogy a nagyobbak ne takarják el őket
    return list.sort((a, b) => b.w * b.h - a.w * a.h);
  }, [era]);
  const useImg = !missing[era.key];
  const zoom = view === 'asztal';
  const allKeys = ['tanulas', 'tananyag', 'lexikon', 'forras', 'essze', 'arena', 'birodalom', 'torony', 'foldgomb', 'porgeto', 'feladat', 'hos', 'mentor', ...(isTeacher ? ['tanar'] : [])];
  const hint = (k) => spots.find((s) => s.k === k)?.hint;
  const h = { hover, setHover, go, labels };

  return (
    <section className="room">
      {/* korszakválasztó idősáv */}
      <div className="room-eras2" role="tablist" aria-label="Korszak választása">
        {ROOM_ERAS.map((e) => (
          <button key={e.key} role="tab" aria-selected={e.key === era.key} className={e.key === era.key ? 'on' : ''} onClick={() => pickEra(e.key)}>
            <span className="re-ico">{e.icon}</span><span className="re-name">{e.short}</span>
          </button>
        ))}
      </div>

      <div className="room-head">
        <div>
          <b className="room-title">{era.icon} {era.short}</b> <span className="room-years">{era.years}</span>
          <div className="small muted">{era.place}</div>
        </div>
        <div className="room-tools">
          <div className="seg" role="tablist">
            <button className={tab === 'szoba' ? 'on' : ''} onClick={() => setTab('szoba')}>🖼️ Szoba</button>
            <button className={tab === 'info' ? 'on' : ''} onClick={() => setTab('info')}>ℹ️ A korszakról</button>
          </div>
          {tab === 'szoba' && (
            <div className="seg">
              <button className={!zoom ? 'on' : ''} onClick={() => pickView('szoba')}>🛏️ Szoba</button>
              <button className={zoom ? 'on' : ''} onClick={() => pickView('asztal')}>🪑 Asztal</button>
            </div>
          )}
          {tab === 'szoba' && <label className="small room-lbl"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Feliratok</label>}
        </div>
      </div>

      {tab === 'info' ? (
        <EraInfo era={era} idx={idx} onPrev={() => pickEra(ROOM_ERAS[idx - 1].key)} onNext={() => pickEra(ROOM_ERAS[idx + 1].key)} onRoom={() => setTab('szoba')} />
      ) : (
        <>
          <div className={`room-stage${labels ? ' show' : ''}`}>
            {useImg ? (
              <div className="room-zoom" style={{ transformOrigin: `${era.focus[0]}% ${era.focus[1]}%`, transform: zoom ? 'scale(1.9)' : 'none' }}>
                <img key={era.key} src={`./szobak/${era.img}.jpg`} srcSet={`./szobak/${era.img}-kicsi.jpg 800w, ./szobak/${era.img}.jpg 1600w`} sizes="(max-width: 820px) 100vw, 1120px"
                  alt={`${era.place}`} className="room-img" onError={() => setMissing((m) => ({ ...m, [era.key]: true }))} />
                {spots.map((s) => (
                  <button key={s.k + s.l} className={`room-hot${hover === s.k ? ' on' : ''}`} style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%` }}
                    onMouseEnter={() => setHover(s.k)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.k)} onBlur={() => setHover(null)}
                    onClick={() => go(s.k)} aria-label={`${T[s.k][1]} – ${s.hint}`}>
                    <span className="room-tag" style={zoom ? { transform: 'translateX(-50%) scale(.55)' } : undefined}>{T[s.k][0]} {T[s.k][1]}</span>
                  </button>
                ))}
              </div>
            ) : (zoom ? <DeskView era={era.svg} isTeacher={isTeacher} {...h} /> : <RoomView era={era.svg} isTeacher={isTeacher} {...h} />)}
            {zoom && <button className="room-stand" onClick={() => pickView('szoba')}>⬅ Felállok</button>}
            <button className="room-infobtn" onClick={() => setTab('info')} aria-label="A korszakról">ℹ️ {era.short}</button>
            {idx > 0 && <button className="room-nav prev" onClick={() => pickEra(ROOM_ERAS[idx - 1].key)} aria-label={`Előző korszak: ${ROOM_ERAS[idx - 1].short}`}>‹</button>}
            {idx < ROOM_ERAS.length - 1 && <button className="room-nav next" onClick={() => pickEra(ROOM_ERAS[idx + 1].key)} aria-label={`Következő korszak: ${ROOM_ERAS[idx + 1].short}`}>›</button>}
            {hover && T[hover] && (
              <div className="room-info">
                <b>{T[hover][0]} {T[hover][1]}</b>
                <span>{hint(hover) ? `${hint(hover)} · ` : ''}{T[hover][2]}</span>
              </div>
            )}
          </div>
          {/* tárgylista: telefonon és táblagépen ezzel a legkényelmesebb */}
          <div className="room-list">
            {allKeys.map((k) => (
              <button key={k} className="room-chip" onClick={() => go(k)} title={T[k][2]}>
                <span>{T[k][0]}</span><b>{T[k][1]}</b>{hint(k) && <small>{hint(k)}</small>}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function EraInfo({ era, idx, onPrev, onNext, onRoom }) {
  return (
    <div className="room-era-info">
      <div className="rei-media" onClick={onRoom} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onRoom()}>
        <img src={`./szobak/${era.img}-kicsi.jpg`} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <span>🖼️ Vissza a szobába</span>
      </div>
      <div className="rei-text">
        <p className="emp-kicker">{idx + 1}. korszak / {ROOM_ERAS.length}</p>
        <h3>{era.icon} {era.short} <small>{era.years}</small></h3>
        <p className="small muted">{era.place}</p>
        <p>{era.text}</p>
        <h4>Jellemzők</h4>
        <ul>{era.facts.map((f) => <li key={f}>{f}</li>)}</ul>
        <p className="rei-hu">🇭🇺 <b>Magyar vonatkozás:</b> {era.hu}</p>
        <div className="row gap wrap">
          {idx > 0 && <button className="btn btn-sm" onClick={onPrev}>‹ {ROOM_ERAS[idx - 1].short}</button>}
          {idx < ROOM_ERAS.length - 1 && <button className="btn btn-sm" onClick={onNext}>{ROOM_ERAS[idx + 1].short} ›</button>}
        </div>
      </div>
    </div>
  );
}
