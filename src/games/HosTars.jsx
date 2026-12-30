// A hős mint játéktárs: a kilépősávban áll (nem takar semmit), minden válaszra reagál, és koppintásra elmondja a menet állását.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useHero } from '../hero.jsx';
import { RolePortrait, useWorld } from '../gameworld/World.jsx';
import { ROLES, xpOf } from '../gameworld/model.js';
import { allas } from '../gameworld/fejlodes.js';
import { allapot, figyel, hosIndul, hosNyugi, jelen, kiJatszik } from './hosJel.js';
import { betolt, gyakorolhato, hibak, PONT } from './tudas.js';
import { useKi } from './Menet.jsx';
import './hostars.css';

export const useHosJel = () => useSyncExternalStore(figyel, allapot);
const JEL = { jo: '✓', rossz: '↻', jav: '★' };

// ugyanaz az arc látszik a sávban és a menet végén: a tanuló által választott hősosztály (a KorHős oldalon cserélhető)
export const HosArc = () => <RolePortrait role={useWorld().p.role} small />;
export const HosAlak = () => <span className="ht-alak"><RolePortrait role={useWorld().p.role} /></span>;

export default function HosTars() {
  const j = useHosJel(); const a = useHero()?.avatar; const ki = useKi(); const { pathname } = useLocation();
  const [nyit, setNyit] = useState(false); const doboz = useRef(null);
  useEffect(() => { kiJatszik(ki); }, [ki]);
  useEffect(() => { hosIndul(); setNyit(false); }, [pathname]);
  // a reakció néhány másodperc után átadja a helyét a menet állásának
  useEffect(() => { if (j.hang === 'alap' || j.vege) return undefined; const t = setTimeout(hosNyugi, 5000); return () => clearTimeout(t); }, [j.db]);
  useEffect(() => {
    if (!nyit) return undefined;
    const k = (e) => { if (e.key === 'Escape') setNyit(false); }; const p = (e) => { if (!doboz.current?.contains(e.target)) setNyit(false); };
    window.addEventListener('keydown', k); window.addEventListener('pointerdown', p);
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('pointerdown', p); };
  }, [nyit]);
  const { p, change } = useWorld(); const szerep = ROLES[p.role]; const nev = szerep.name; const all = allas(xpOf(p), p.floor);
  const tar = nyit ? betolt(ki) : null; const h2 = tar ? hibak(tar).filter(gyakorolhato).length : 0;
  // elrejtve a játék üzenetei újra buborékban jelennek meg
  useEffect(() => { if (p.hidden) return undefined; jelen(true); return () => jelen(false); }, [p.hidden]);
  if (p.hidden) return <div className="ht"><button type="button" className="btn btn-sm" onClick={() => change({ hidden: false })}>Hős mutatása</button></div>;
  return (
    <div className="ht" ref={doboz}>
      <button type="button" className={`ht-gomb ht-${j.hang}`} aria-expanded={nyit} aria-label={`${nev}: ${j.uz} Részletek`} onClick={() => setNyit((x) => !x)}>
        <span className="ht-arc" key={j.hang === 'alap' ? 'alap' : j.db}><HosArc />{JEL[j.hang] && <i aria-hidden="true">{JEL[j.hang]}</i>}</span>
        <span className="ht-uz">{j.uz}</span>
      </button>
      <span className="sr-only" role="status">{j.hang === 'alap' ? '' : j.uz}</span>
      {nyit && (
        <div className="ht-lap" role="dialog" aria-label={`${nev}, a játéktársad`}>
          <div className="ht-lap-fej"><b>{nev}</b><button type="button" className="ht-zar" onClick={() => setNyit(false)} aria-label="Bezárás">✕</button></div>
          <p className="ht-lap-uz">„{j.uz}”</p>
          <p>{all.szint}. szint, {all.rang.nev}{all.max ? '' : `, a következőig ${all.hatra} XP`}</p>
          <p className="ht-tanacs"><b>{szerep.ability}:</b> {szerep.help}</p>
          <dl>
            <div><dt>Ebben a menetben</dt><dd>{j.ismetles ? `${j.jo} kijavított hiba` : j.n ? `${j.jo} helyes, ${j.n - j.jo} hibás` : 'még nincs válasz'}</dd></div>
            <div><dt>Tudáspontod összesen</dt><dd>{tar.pont}</dd></div>
            <div><dt>Kijavításra vár</dt><dd>{h2} kérdés</dd></div>
          </dl>
          <p className="small">A hősöd a tudásodból fejlődik: a helyes válasz {PONT.jo}, a kijavított hiba {PONT.jo + PONT.javitas} tudáspont. Megjegyzi, mit rontottál el, és a menet végén azt gyakoroltatja veled.</p>
          {!a && <p className="small muted">Az állásod ebben a böngészőben marad meg.</p>}
          <div className="row gap wrap"><Link className="btn btn-sm" to="/hos">Hőst cserélek</Link><button type="button" className="btn btn-sm" onClick={() => change({ hidden: true })}>Elrejtem</button></div>
        </div>
      )}
    </div>
  );
}
