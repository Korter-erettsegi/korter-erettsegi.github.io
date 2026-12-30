// GeoFlow Földlabor: a public/geoflow mappában lévő önálló térképalkalmazás megnyitása a KorTéren belül.
// Az útvonal végén megadható lecke (pl. /geoflow/ora-9-1054) vagy a csillagászat (/geoflow/csillagaszat).
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import './geoflow.css';

const JO_CEL = /^(ora-\d{1,2}-\d{4}|csillagaszat)$/;

export default function Geoflow() {
  const { cel } = useParams();
  const hash = JO_CEL.test(cel || '') ? `#${cel}` : '';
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
        <h1>GeoFlow Földlabor</h1>
      </div>
      <iframe key={hash} src={`./geoflow/index.html${hash}`} title="GeoFlow Földlabor: interaktív domborzati térkép és földgömb" allow="fullscreen" allowFullScreen />
    </main>,
    document.body,
  );
}
