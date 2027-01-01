// A választott szoba a belső felületen: kép a kezdőlap tetején és a szoba színe. Alapból be van kapcsolva, a beállítást az eszköz jegyzi meg.
import { useEffect, useState } from 'react';
import { ALL_ERAS } from '../roomEras.js';
import { useRoomKey } from '../EraDesk.jsx';
import './szobasav.css';

const KULCS = 'szoba-kinezet';
const most = () => { try { return localStorage.getItem(KULCS) !== 'ki'; } catch { return true; } };

export function useSzobaKinezet() {
  const [be, setBe] = useState(most);
  useEffect(() => {
    const f = () => setBe(most());
    window.addEventListener('szoba-kinezet', f); window.addEventListener('storage', f);
    return () => { window.removeEventListener('szoba-kinezet', f); window.removeEventListener('storage', f); };
  }, []);
  const allit = (v) => { try { localStorage.setItem(KULCS, v ? 'be' : 'ki'); } catch { /* nincs tárhely */ } window.dispatchEvent(new Event('szoba-kinezet')); };
  return [be, allit];
}

// a választott szoba, ha van hozzá kép, különben a jelenkori
export function useSzobaKor() {
  const kulcs = useRoomKey();
  return ALL_ERAS.find((e) => e.key === kulcs && !e.pending) || ALL_ERAS.find((e) => e.key === 'jelen');
}

export function SzobaKapcsolo() {
  const [be, allit] = useSzobaKinezet();
  return <label className="szk"><span>A szobám képe és színe</span><input type="checkbox" role="switch" checked={be} onChange={(e) => allit(e.target.checked)} /></label>;
}

export function SzobaSav({ nev, children }) {
  const kor = useSzobaKor();
  return (
    <div className="szs">
      <img src={`./szobak/${kor.img}.jpg`} srcSet={`./szobak/${kor.img}-kicsi.jpg 800w, ./szobak/${kor.img}.jpg 1600w`} sizes="100vw" alt="" decoding="async" />
      <div className="szs-t">{nev && <p>Szia, {nev}!</p>}<h1>Mit tanulsz ma?</h1>{children}</div>
    </div>
  );
}
