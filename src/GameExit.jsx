// Egységes kilépési lehetőség a Játékok főoldal minden játékából, alképernyőről és élő kvízből.
import { cloneElement, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { kerdez } from './kerdez.js';
import HosTars from './games/HosTars.jsx';
import './game-exit.css';
import './games/jatekter.css';
import './games/jatekdizajn.css';

export function isGameRoute(pathname, roots) {
  const path = pathname.replace(/\/+$/, '') || '/';
  return roots.some((root) => path === root || path.startsWith(root + '/'))
    || /^\/(?:tanar\/)?jatek\/[^/]+(?:\/|$)/.test(path)
    || path === '/aranyletra';
}

const currentFullscreen = () => document.fullscreenElement || document.webkitFullscreenElement || null;

// vissza: a „← Vissza” gomb. Játékban a kilépősávban áll, máshol külön sorban a fejléc alatt.
export default function GameExit({ roots, vissza = null }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const active = isGameRoute(pathname, roots);
  const [fullscreen, setFullscreen] = useState(currentFullscreen);
  useEffect(() => {
    const update = () => setFullscreen(currentFullscreen());
    document.addEventListener('fullscreenchange', update);
    document.addEventListener('webkitfullscreenchange', update);
    return () => {
      document.removeEventListener('fullscreenchange', update);
      document.removeEventListener('webkitfullscreenchange', update);
    };
  }, []);
  // rögzített játéktér: telefonon minden játékútvonalon csak a játéktér görög, a kilépősáv és a méret nem változik (jatekter.css)
  useEffect(() => { document.documentElement.classList.toggle('jatekter', active); return () => document.documentElement.classList.remove('jatekter'); }, [active]);
  useEffect(() => { document.querySelector('main')?.scrollTo?.(0, 0); }, [pathname]);
  if (!active) return vissza;
  const nested = fullscreen && fullscreen !== document.documentElement && fullscreen !== document.body;
  const quit = async (e) => {
    e.stopPropagation();
    if (!(await kerdez('Visszatérsz a Játékok oldalra? A nem mentett menet megszakadhat.', { cim: 'Kilépsz a játékból?', igen: 'Kilépek', nem: 'Maradok' }))) return;
    if (currentFullscreen()) {
      try { await (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); } catch { /* a navigáció akkor is megtörténik */ }
    }
    // A játékok meglévő mentési/leszerelési logikája fut le; a szerveres meccset nem töröljük.
    navigate('/jatek', { replace: true });
  };
  const bar = (
    <nav className={`game-exit-bar no-print${nested ? ' game-exit-native' : ''}`} aria-label="Kilépés a játékból">
      <div className="game-exit-inner">
        <button type="button" className="game-exit-button" onClick={quit} aria-label="Kilépés – vissza a Játékokhoz">
          <span className="game-exit-symbol" aria-hidden="true">↪</span>
          <span>Kilépés<span className="game-exit-hosszu"> – Játékok</span></span>
        </button>
        {!/^\/(osztalymod|varfoglalo\/osztaly)\/?$/.test(pathname) && <HosTars />}
        {!nested && vissza && cloneElement(vissza, { savban: true })}
      </div>
    </nav>
  );
  // A valódi teljes képernyőben csak a teljes képernyős elem lesz látható, ezért ide helyezzük a gombot.
  return nested ? createPortal(bar, fullscreen) : bar;
}
