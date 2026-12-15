// Kattintható korszakszoba – az alkalmazás főképernyője belépés után.
// Minden tárgyon a funkció ikonja és neve áll (pl. a fali térképen „🗺️ Térkép-aréna”), alattuk ugyanígy a kártyák.
// Belépéskor a diák (és a tanár) kiválasztja a szobáját; a „Szobaváltás” gombbal bármikor válthat.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './App.jsx';
import { ROOM_ERAS, T } from './roomEras.js';
import { useFeatures } from './features.js';
import { supabase } from './supabase.js';
import InstallButton from './Install.jsx';

const load = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* nincs tárhely */ } };

export default function Room({ greeting }) {
  const nav = useNavigate();
  const { isTeacher, student } = useAuth();
  // a választott szoba a diákhoz/tanárhoz tartozik (szerveren is), így a következő belépéskor is megmarad
  const who = isTeacher ? 'tanar' : (student?.memberId || student?.token || 'x');
  const has = useFeatures();
  const [eraKey, setEraKey] = useState(() => load(`kortar-room:${who}`, '') || load('kortar-room-era2', 'jelen'));
  const [view, setView] = useState('szoba');
  const [tab, setTab] = useState('szoba');
  const [hover, setHover] = useState(null);
  const [picker, setPicker] = useState(false);
  useEffect(() => {
    let off = false;
    if (who === 'x') return undefined; // még töltődik a bejelentkezés: ne nyissunk szobaválasztót feleslegesen
    const local = load(`kortar-room:${who}`, '');
    if (local) { setEraKey(local); setPicker(false); if (load('kortar-room-era2', '') !== local) { save('kortar-room-era2', local); window.dispatchEvent(new Event('kortar-room-change')); } return undefined; } // ezen az eszközön már választott
    (async () => {
      let era = null;
      try { const { data } = await supabase.rpc('room_get', { p_token: isTeacher ? null : (student?.token || null) }); era = data; } catch { /* nincs net */ }
      if (off) return;
      if (era && ROOM_ERAS.some((e) => e.key === era)) { setEraKey(era); setPicker(false); save(`kortar-room:${who}`, era); save('kortar-room-era2', era); window.dispatchEvent(new Event('kortar-room-change')); }
      else setPicker(true); // még sosem választott: első belépés
    })();
    return () => { off = true; };
  }, [who]);
  const era = ROOM_ERAS.find((e) => e.key === eraKey) || ROOM_ERAS.find((e) => e.key === 'jelen') || ROOM_ERAS[0];
  const idx = ROOM_ERAS.indexOf(era);

  const remember = (k) => {
    save(`kortar-room:${who}`, k); save('kortar-room-era2', k); window.dispatchEvent(new Event('kortar-room-change'));
    supabase.rpc('room_set', { p_token: isTeacher ? null : (student?.token || null), p_era: k }).then(() => {}, () => {});
  };
  const pickEra = (k) => { setEraKey(k); setHover(null); setView('szoba'); remember(k); };
  const choose = (k) => { pickEra(k); setPicker(false); setTab('szoba'); };
  const go = (key) => {
    const t = T[key];
    if (!t) return;
    if (t[3] === 'mentor') window.dispatchEvent(new Event('kortar-open-mentor'));
    else if (t[3] === 'sit') setView(view === 'asztal' ? 'szoba' : 'asztal');
    else nav(t[3]);
  };
  useEffect(() => { if (!picker) return undefined; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, [picker]);

  // A tárgyak számozva balról jobbra; a leülés („ul”) külön jel
  const spots = useMemo(() => {
    const list = era.spots.filter((s) => s[0] !== 'ul').map(([k, x0, y0, x1, y1, hint]) => ({
      k, hint, l: (x0 / era.W) * 100, t: (y0 / era.H) * 100, w: ((x1 - x0) / era.W) * 100, h: ((y1 - y0) / era.H) * 100,
    }));
    list.sort((a, b) => (a.l + a.w / 2) - (b.l + b.w / 2));
    // a címkék ne takarják egymást: ütközés esetén lejjebb (vagy feljebb) toljuk őket
    const ar = era.H / era.W;
    const placed = [];
    const out = list.map((s, i) => {
      const pw = (40 + 7.4 * T[s.k][1].length) / 11; // címke szélessége %-ban (kb. 1100 px-es képre)
      const ph = 3.2 / ar; // címke magassága %-ban
      let cx = s.l + s.w / 2; let cy = s.t + s.h / 2;
      const hit = () => placed.some((q) => Math.abs(q.cx - cx) < (q.pw + pw) / 2 && Math.abs(q.cy - cy) < ph);
      for (let k = 1; hit() && k < 12; k += 1) cy = s.t + s.h / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * ph;
      cy = Math.max(ph / 2, Math.min(100 - ph / 2, cy));
      placed.push({ cx, cy, pw });
      return { ...s, n: i + 1, obj: s.hint.split(' – ')[0], px: ((cx - s.l) / s.w) * 100, py: ((cy - s.t) / s.h) * 100 };
    });
    return out;
  }, [era]);
  // azok a funkciók, amelyeknek ebben a szobában nincs tárgya – ezek a lista alján érhetők el
  const missing = useMemo(() => Object.keys(T).filter((k) => !['tanar', 'szobeli', 'ul', 'mentor'].includes(k) && !spots.some((s) => s.k === k)), [spots]);
  const sit = era.spots.find((s) => s[0] === 'ul');
  const zoom = view === 'asztal';
  const oral = has('szobeli');

  return (
    <section className="room escape">
      <div className="esc-head">
        <div>
          <div className="esc-title">{greeting ? `${greeting} · ` : ''}{era.place}</div>
          <div className="esc-sub">{era.short} · {era.years}</div>
        </div>
        <nav className="esc-tabs" aria-label="Szoba">
          <button type="button" className={tab === 'szoba' && !zoom ? 'on' : ''} onClick={() => { setTab('szoba'); setView('szoba'); }}>Szoba</button>
          <button type="button" className={tab === 'info' ? 'on' : ''} onClick={() => setTab('info')}>A korszakról</button>
          {sit && <button type="button" className={tab === 'szoba' && zoom ? 'on' : ''} onClick={() => { setTab('szoba'); setView(zoom ? 'szoba' : 'asztal'); }}>Asztal</button>}
          <button type="button" onClick={() => setPicker(true)}>Szobaváltás</button>
        </nav>
      </div>

      {tab === 'info' ? (
        <EraInfo era={era} idx={idx} onPrev={() => pickEra(ROOM_ERAS[idx - 1].key)} onNext={() => pickEra(ROOM_ERAS[idx + 1].key)} onRoom={() => setTab('szoba')} />
      ) : (
        <>
          <div className="room-stage esc-stage">
            <div className="room-zoom" style={{ transformOrigin: `${era.focus[0]}% ${era.focus[1]}%`, transform: zoom ? 'scale(1.9)' : 'none' }}>
              <img key={era.key} src={`./szobak/${era.img}.jpg`} srcSet={`./szobak/${era.img}-kicsi.jpg 800w, ./szobak/${era.img}.jpg 1600w`} sizes="(max-width: 820px) 100vw, 1120px" alt={era.place} className="room-img" />
              {spots.map((s) => (
                <button key={s.n} className={`room-hot${hover === s.n ? ' on' : ''}`} style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%` }}
                  onMouseEnter={() => setHover(s.n)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.n)} onBlur={() => setHover(null)}
                  onClick={() => go(s.k)} aria-label={`${s.obj}: ${T[s.k][1]}`} title={`${s.obj} → ${T[s.k][1]}`}>
                  <span className="esc-pin" style={{ left: `${s.px}%`, top: `${s.py}%`, ...(zoom ? { transform: 'translate(-50%, -50%) scale(.6)' } : {}) }}><i>{T[s.k][0]}</i><em>{T[s.k][1]}</em></span>
                </button>
              ))}
              {sit && !zoom && (
                <button className="room-hot esc-sit" style={{ left: `${(sit[1] / era.W) * 100}%`, top: `${(sit[2] / era.H) * 100}%`, width: `${((sit[3] - sit[1]) / era.W) * 100}%`, height: `${((sit[4] - sit[2]) / era.H) * 100}%` }}
                  onClick={() => setView('asztal')} aria-label="Leülök az asztalhoz"><span className="esc-num esc-chair">🪑</span></button>
              )}
              {oral && <button className="esc-num esc-oral" style={{ left: '4%', top: '90%', transform: zoom ? 'translate(-50%, -50%) scale(.55)' : undefined }} onClick={() => go('szobeli')} aria-label="Szóbeli érettségi">🎓</button>}
            </div>
            {idx > 0 && <button className="room-nav prev" onClick={() => pickEra(ROOM_ERAS[idx - 1].key)} aria-label={`Előző korszak: ${ROOM_ERAS[idx - 1].short}`}>‹</button>}
            {idx < ROOM_ERAS.length - 1 && <button className="room-nav next" onClick={() => pickEra(ROOM_ERAS[idx + 1].key)} aria-label={`Következő korszak: ${ROOM_ERAS[idx + 1].short}`}>›</button>}
          </div>
          <div className="esc-install"><span>📲 Tedd fel a KorTért alkalmazásként a telefonodra vagy a gépedre – saját ikonnal indul.</span><InstallButton className="btn btn-primary btn-sm" /></div>
          <p className="esc-help">Minden tárgy oda visz, amire hasonlít: a <b>térkép</b> a térképes játékhoz, a <b>könyvespolc</b> a tananyagokhoz, a <b>toll</b> az esszéíráshoz, az <b>óra</b> a határidős feladatokhoz, a <b>lámpa/gyertya</b> a Mentorhoz, az <b>ablak</b> a birodalmadhoz. A 🪑 jellel leülhetsz az asztalhoz.</p>
          <div className="esc-list">
            {spots.map((s) => (
              <button key={s.n} className={`esc-card${hover === s.n ? ' on' : ''}`} onClick={() => go(s.k)} onMouseEnter={() => setHover(s.n)} onMouseLeave={() => setHover(null)}>
                <span className="esc-ico">{T[s.k][0]}</span>
                <span><b>{T[s.k][1]}</b><small>{s.obj} · {T[s.k][2]}</small></span>
              </button>
            ))}
            {oral && (
              <button className="esc-card esc-special" onClick={() => go('szobeli')}>
                <span className="esc-num static">🎓</span>
                <span><b>Szóbeli érettségi</b><small>Tételek · 12 perces felelet · vizsgaszimuláció</small></span>
              </button>
            )}
            {missing.map((k) => (
              <button key={k} className="esc-card esc-other" onClick={() => go(k)}>
                <span className="esc-ico">{T[k][0]}</span>
                <span><b>{T[k][1]}</b><small>{T[k][2]}</small></span>
              </button>
            ))}
            {isTeacher && (
              <button className="esc-card esc-special" onClick={() => nav('/tanar')}>
                <span className="esc-num static">🎓</span>
                <span><b>Tanári felület</b><small>Tananyagok, kvízek, diákok eredményei</small></span>
              </button>
            )}
          </div>
        </>
      )}
      {picker && <RoomPicker current={era.key} first={!load(`kortar-room:${who}`, '')} onPick={choose} onClose={() => { remember(era.key); setPicker(false); }} />}
    </section>
  );
}

// Szobaválasztó: belépés után, és később a „Szobaváltás” gombbal
function RoomPicker({ current, first, onPick, onClose }) {
  return (
    <div className="room-picker" role="dialog" aria-modal="true" aria-label="Válaszd ki a szobádat">
      <div className="rp-box">
        <div className="rp-head">
          <div>
            <h2>{first ? 'Válaszd ki a szobádat!' : 'Szobaváltás'}</h2>
            <p className="muted small">Melyik korban szeretnél tanulni? Minden szobában ugyanazok a funkciók várnak. A választásod megmarad a következő belépéskor is (más gépen is); a 🔄 Szobaváltás gombbal bármikor válthatsz.</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Bezárás">✕</button>
        </div>
        <div className="rp-grid">
          {ROOM_ERAS.map((e) => (
            <button key={e.key} className={`rp-card${e.key === current ? ' on' : ''}`} onClick={() => onPick(e.key)}>
              <span className="rp-img" style={{ backgroundImage: `url(./szobak/${e.img}-kicsi.jpg)` }}><span className="rp-ico">{e.icon}</span></span>
              <b>{e.short}</b>
              <small>{e.years}</small>
              <small className="rp-place">{e.place}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function EraInfo({ era, idx, onPrev, onNext, onRoom }) {
  return (
    <div className="room-era-info">
      <div className="rei-media" onClick={onRoom} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onRoom()}>
        <img src={`./szobak/${era.img}-kicsi.jpg`} alt="" />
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
