// Az egységes diákfelület építőkockái: oldal, fő kártya, csoportos lista, kétállású váltó, lenyíló rész, keresőlap.
// Minden gyűjtőoldal ezekből áll, így a diák mindenhol ugyanazt a felépítést találja.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { MenuIcon } from '../ui/kit.jsx';
import { useGraphic } from '../graphics.js';
import { useAllowed, useSubject } from '../subject.jsx';
import Kereso from '../Kereso.jsx';
import './diak.css';

export function Valto({ cim, ertek, opciok, onValt }) {
  return (
    <div className="dk-valto" role="group" aria-label={cim}>
      {opciok.map(([k, t]) => <button key={k} type="button" aria-pressed={ertek === k} className={ertek === k ? 'on' : ''} onClick={() => onValt(k)}>{t}</button>)}
    </div>
  );
}

// csak akkor látszik, ha mindkét tantárgy engedélyezett
export function TargyValto() {
  const [s, set] = useSubject();
  const ok = useAllowed();
  if (ok.length < 2) return null;
  return <Valto cim="Tantárgy" ertek={s} onValt={set} opciok={[['tortenelem', 'Történelem'], ['foldrajz', 'Földrajz']]} />;
}

export function Oldal({ cim, children }) {
  return <div className="dk-oldal"><h1 className="dk-cim">{cim}</h1>{children}</div>;
}

// oldalanként egy van belőle: a legfontosabb teendő
export function FoKartya({ felirat, cim, al, gomb, to, onClick }) {
  return (
    <section className="dk-fo">
      <p className="dk-felirat">{felirat}</p>
      <h2>{cim}</h2>
      {al && <p className="dk-al">{al}</p>}
      <Link className="dk-gomb" to={to} onClick={onClick}>{gomb}</Link>
    </section>
  );
}

// a témakör saját képe a lista elején
function TemaKep({ id }) { return <img className="dk-sor-kep" src={useGraphic('tema', id)} alt="" width="68" height="48" loading="lazy" decoding="async" />; }

export function Sor({ to, ikon, tema, cim, al, jel, onClick }) {
  return (
    <Link className="dk-sor" to={to} onClick={onClick}>
      {tema ? <TemaKep id={tema} /> : <MenuIcon name={ikon} size={26} />}
      <span className="dk-sor-t"><b>{cim}</b>{al && <small>{al}</small>}</span>
      {jel != null && <span className="dk-jel">{jel}</span>}
      <span className="dk-nyil" aria-hidden="true">›</span>
    </Link>
  );
}

// sorok: [{ to, ikon, cim, al, jel, onClick }], az üres helyek kimaradnak
export function Csoport({ cim, sorok }) {
  const l = sorok.filter(Boolean);
  if (!l.length) return null;
  return (
    <section className="dk-csoport">
      {cim && <h2>{cim}</h2>}
      <div className="dk-lista">{l.map((s) => <Sor key={s.to + s.cim} {...s} />)}</div>
    </section>
  );
}

// a tartalma csak nyitáskor töltődik be, így az oldal rövid és gyors marad
export function Lenyilo({ cim, children }) {
  const [nyitva, setNyitva] = useState(false);
  return (
    <section className={`dk-lenyilo${nyitva ? ' nyitva' : ''}`}>
      <button type="button" aria-expanded={nyitva} onClick={() => setNyitva(!nyitva)}>{cim}<span className="dk-nyil" aria-hidden="true">›</span></button>
      {nyitva && <div className="dk-lenyilo-t">{children}</div>}
    </section>
  );
}

// a fejléc Keresés gombja: a kereső teljes szélességben, felülről nyílik
export function KeresesGomb() {
  const [nyitva, setNyitva] = useState(false);
  const { pathname, search } = useLocation();
  const gomb = useRef(null);
  const bezar = () => { setNyitva(false); gomb.current?.focus(); };
  useEffect(() => { setNyitva(false); }, [pathname, search]);
  useEffect(() => {
    if (!nyitva) return undefined;
    const esc = (e) => { if (e.key === 'Escape') bezar(); };
    document.addEventListener('keydown', esc); return () => document.removeEventListener('keydown', esc);
  }, [nyitva]);
  return (
    <>
      <button ref={gomb} type="button" className="dk-fejgomb" onClick={() => setNyitva(true)} aria-haspopup="dialog" aria-expanded={nyitva}><MenuIcon name="kereses" size={22} /><b>Keresés</b></button>
      {nyitva && createPortal(
        <div className="dk-kereso-hatter" onClick={(e) => { if (e.target === e.currentTarget) bezar(); }}>
          <div className="dk-kereso-lap" role="dialog" aria-modal="true" aria-label="Keresés">
            <div className="dk-kereso-fej"><b>Mit keresel?</b><button type="button" onClick={bezar}>Bezárás</button></div>
            <Kereso autoFocus />
          </div>
        </div>, document.body)}
    </>
  );
}
