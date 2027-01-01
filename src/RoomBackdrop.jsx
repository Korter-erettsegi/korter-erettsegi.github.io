// A választott szoba minden oldalon: háttérként a szoba asztala, és a „🏛️ Szobám” gombbal
// a szoba tárgyai (polc, asztal, ablak…) bárhonnan elérhetők, ugyanazzal a funkcióval, mint a szobában.
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './App.jsx';
import { ALL_ERAS, T } from './roomEras.js';
import { ROOM_DESK, deskUrls, roomUrls, useDeskMode, useRoomKey } from './EraDesk.jsx';
import { useFeatures } from './features.js';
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
  const [mode] = useDeskMode();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  const era = ALL_ERAS.find((e) => e.key === room) || ALL_ERAS.find((e) => e.key === 'jelen');
  // a kezdőoldalon maga a szoba látszik, a kivetítős játéknézetben nincs háttér
  const home = pathname === '/' || pathname === '/szoba';
  const sima = ['/tanulok', '/gyakorlok', '/erettsegi', '/jatek'].includes(pathname); // a gyűjtőoldalak nyugodt, sima háttéren vannak
  const hidden = /^\/(tanar\/jatek|jatek)\//.test(pathname) || !(isTeacher || student);
  if (hidden) return null;
  const desk = ROOM_DESK[era.key];
  // minden oldalon a szoba képe az asztalokkal; a tanulófelületeken közelebb hajolunk: az asztal a lappal
  const style = !era.pending ? roomUrls(era.img) : deskUrls(desk || 'jelenkor');
  const spots = era.spots.filter((s) => s[0] !== 'ul' && T[s[0]] && (s[0] !== 'szobeli' || has('szobeli')) && (s[0] !== 'tanar' || isTeacher));
  const go = (k) => {
    const t = T[k]; setOpen(false);
    if (t[3] === 'mentor') window.dispatchEvent(new Event('kortar-open-mentor'));
    else nav(t[3]);
  };
  return (
    <>
      {!home && !sima && mode !== 'ki' && <div className="room-backdrop" style={style} aria-hidden="true" />}
      {!home && (
        <FejlecbeVagyLebeg><div className="room-dock no-print">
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
