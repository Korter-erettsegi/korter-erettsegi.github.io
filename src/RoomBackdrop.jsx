// A választott szoba minden oldalon: a szoba színe, és a „🏛️ Szobám” gombbal
// a szoba tárgyai (polc, asztal, ablak…) bárhonnan elérhetők, ugyanazzal a funkcióval, mint a szobában.
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './App.jsx';
import { ALL_ERAS, T } from './roomEras.js';
import { useDeskMode, useRoomKey } from './EraDesk.jsx';
import { useFeatures } from './features.js';
import { useSzobaKinezet, useSzobaKor } from './diak/szobaKinezet.jsx';
import FejlecbeVagyLebeg from './fejlecHely.jsx';

export function HatterValaszto() {
  const [mode, setMode] = useDeskMode();
  return (
    <select className="input" value={mode} onChange={(e) => setMode(e.target.value)} aria-label="Háttér">
      <option value="korszak">Tananyagnál: a korszakhoz illő asztal</option>
      <option value="szoba">Tananyagnál is: a szobám asztala</option>
      <option value="ki">Nincs háttér</option>
    </select>
  );
}

export default function RoomBackdrop() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const { isTeacher, student } = useAuth();
  const has = useFeatures();
  const room = useRoomKey();
  const [szobaBe] = useSzobaKinezet(); const kor = useSzobaKor();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  const era = ALL_ERAS.find((e) => e.key === room) || ALL_ERAS.find((e) => e.key === 'jelen');
  // a kezdőoldalon maga a szoba látszik, a kivetítős játéknézetben nincs háttér
  const home = pathname === '/' || pathname === '/szoba';
  const hidden = /^\/(tanar\/jatek|jatek)\//.test(pathname) || !(isTeacher || student);
  // a választott szoba színe a belső felületen. A tanári oldalak és a kivetítős játéknézet a megszokott színű marad.
  const szin = szobaBe && (isTeacher || student) && !/^\/(tanar|jatek\/)/.test(pathname) ? kor.key : '';
  useEffect(() => { const h = document.documentElement; if (szin) h.dataset.szoba = szin; return () => { delete h.dataset.szoba; }; }, [szin]);
  if (hidden) return null;
  const spots = era.spots.filter((s) => s[0] !== 'ul' && T[s[0]] && (s[0] !== 'szobeli' || has('szobeli')) && (s[0] !== 'tanar' || isTeacher));
  const go = (k) => {
    const t = T[k]; setOpen(false);
    if (t[3] === 'mentor') window.dispatchEvent(new Event('kortar-open-mentor'));
    else nav(t[3]);
  };
  return (
    <>
      {!home && (
        <FejlecbeVagyLebeg mindig><div className="room-dock no-print">
          {open && (
            <div className="room-dock-panel" role="dialog" aria-label="A szobám tárgyai">
              <div className="row space"><b>{era.icon} {era.short} – a szobám</b><button className="btn btn-sm" onClick={() => setOpen(false)} aria-label="Bezárás">✕</button></div>
              <p className="small muted">{era.place}. A szoba tárgyai innen is működnek:</p>
              <div className="room-dock-list">
                {spots.map(([k, , , , , hint]) => (
                  <button key={k + hint} onClick={() => go(k)}>
                    <span className="rd-ico">{T[k][0]}</span>
                    <span><b>{T[k][1]}</b><small>{hint.split(' – ')[0]}</small></span>
                  </button>
                ))}
              </div>
              <div className="row gap wrap mt-s">
                <Link className="btn btn-sm" to="/szoba">🚪 Vissza a szobába</Link>
                <HatterValaszto />
              </div>
            </div>
          )}
          <button className="room-dock-btn" onClick={() => setOpen((o) => !o)} title="A szobám tárgyai – bárhonnan">
            <span className="rd-thumb" style={{ backgroundImage: `url(./szobak/${era.img}-kicsi.jpg)` }} />
            <span>{era.icon} Szobám</span>
          </button>
        </div></FejlecbeVagyLebeg>
      )}
    </>
  );
}
