// Animált földrajzleckék: a public/mozgasban mappában lévő önálló alkalmazás megnyitása a KorTéren belül.
// A lecke az útvonal végén adható meg (pl. /mozgasban/tsunami). A keret kinézete közös a GeoFlow oldaléval.
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import { MOZGASBAN } from '../mozgasban.js';
import './geoflow.css';

export default function Mozgasban() {
  const { id } = useParams();
  const cel = MOZGASBAN.some((m) => m.id === id) ? `#${id}` : '';
  useEffect(() => {
    const regi = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = regi; };
  }, []);
  return createPortal(
    <main className="gf-lap">
      <div className="gf-sav">
        <Link to="/animaciok">← Vissza az animációkhoz</Link>
        <h1>Animált földrajzleckék</h1>
      </div>
      <iframe key={cel} src={`./mozgasban/index.html${cel}`} title="Animált földrajzleckék" allow="fullscreen" allowFullScreen />
    </main>,
    document.body,
  );
}
