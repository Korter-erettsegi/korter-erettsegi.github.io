// Magyarország terepasztal: a public/magyarorszag mappában lévő önálló alkalmazás megnyitása a KorTéren belül.
// A keret kinézete közös a GeoFlow oldaléval (geoflow.css).
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import './geoflow.css';

export default function Magyarorszag() {
  // a térkép alatt ne görögjön az oldal
  useEffect(() => {
    const regi = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = regi; };
  }, []);
  return createPortal(
    <main className="gf-lap">
      <div className="gf-sav">
        <Link to="/tanulok">← Vissza a KorTérbe</Link>
        <h1>Magyarország terepasztal</h1>
      </div>
      <iframe src="./magyarorszag/index.html" title="Magyarország terepasztal: interaktív 3D domborzati térkép" allow="fullscreen" allowFullScreen />
    </main>,
    document.body,
  );
}
