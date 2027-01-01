// A lecke három nézete: Tananyag, Jegyzet, Gyakorlás. A többi rész az Eszközök alatt nyílik, ugyanazon az oldalon.
import { useEffect, useRef, useState } from 'react';
import './diak.css';

export const NEZETEK = [
  ['tananyag', 'Tananyag', [['teljes', 'Teljes szöveg'], ['vazlat', 'Vázlat'], ['tankonyv', 'Tankönyv oldalai']]],
  ['jegyzet', 'Jegyzet', [['cornell', 'Cornell-jegyzet'], ['terkep', 'Gondolattérkép']]],
  ['gyakorlas', 'Gyakorlás', [['lepesek', 'Lépésről lépésre'], ['fogalmak', 'Tanulókártyák'], ['dontes', 'Döntések, fogalmak']]],
];
export const ESZKOZOK = [['evszamok', 'Évszámok'], ['szemelyek', 'Személyek és helyek'], ['ok', 'Ok és okozat'], ['forrasok', 'Források'], ['kerdezz', 'Kérdezz a Mentortól'], ['video', 'Videók']];

// van(kulcs): ebben a leckében létezik-e a rész. children: a leckéből indítható játékok és feladatok az Eszközök alján.
export default function LeckeNezetek({ tab, setTab, van, className = '', children }) {
  const nezetek = NEZETEK.map(([k, t, r]) => [k, t, r.filter(([x]) => van(x))]);
  const akt = nezetek.find(([, , r]) => r.some(([k]) => k === tab));
  const eszkoz = !akt;
  const [nyitva, setNyitva] = useState(false);
  const utolso = useRef({}); // nézetenként az utoljára olvasott rész, ide tér vissza
  useEffect(() => { if (akt) utolso.current[akt[0]] = tab; }, [tab, akt?.[0]]);
  const gombok = (l, cim) => (
    <div className="ln-reszek" role="group" aria-label={cim}>
      {l.map(([k, t]) => <button key={k} type="button" aria-pressed={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}
    </div>
  );
  return (
    <div className={`ln ${className}`}>
      <div className="ln-fo" role="group" aria-label="A lecke nézetei">
        {nezetek.map(([k, t, r]) => (
          <button key={k} type="button" aria-pressed={akt?.[0] === k} className={akt?.[0] === k ? 'on' : ''} onClick={() => { setNyitva(false); if (akt?.[0] !== k) setTab(utolso.current[k] || r[0][0]); }}>{t}</button>
        ))}
        <button type="button" className={`ln-eszkoz${eszkoz ? ' on' : ''}`} aria-expanded={nyitva || eszkoz} onClick={() => setNyitva(!nyitva)}>Eszközök</button>
      </div>
      {akt && !nyitva && akt[2].length > 1 && gombok(akt[2], akt[1])}
      {(nyitva || eszkoz) && (
        <div className="ln-panel">
          {gombok(ESZKOZOK.filter(([k]) => van(k)), 'Eszközök')}
          {children && <div className="ln-reszek ln-jatek" role="group" aria-label="Játék és feladat ebből a leckéből">{children}</div>}
        </div>
      )}
    </div>
  );
}
