// Tanári fül: hányan nézték meg a(z) KorTér oldalát, és hány diák új vagy aktív. Csak tanárnak jelenik meg.
import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import Regisztraltak, { Forrasok } from './Regisztraltak.jsx';
import './latogatottsag.css';

const nap = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' });
const szam = (n) => Number(n || 0).toLocaleString('hu-HU');

function Szam({ n, children }) {
  return <div className="card"><b className="fb-big">{szam(n)}</b><span>{children}</span></div>;
}

function NapiGrafikon({ napok }) {
  const [itt, setItt] = useState(null);
  const max = Math.max(...napok.map((x) => x.latogato), 1);
  const teto = max <= 4 ? 4 : Math.ceil(max / 4) * 4;
  const x = itt === null ? null : napok[itt];
  return (
    <div className="lt-graf" onMouseLeave={() => setItt(null)}>
      <p className="lt-olvas" aria-live="polite">{x ? <><b>{nap(x.nap)}</b> {x.latogato} látogató, {x.uj} új diák</> : 'Mutass vagy koppints egy oszlopra a napi számokért.'}</p>
      <div className="lt-ter">
        <div className="lt-racs" aria-hidden="true">{[teto, teto / 2, 0].map((n) => <span key={n}>{n}</span>)}</div>
        <div className="lt-oszlopok" role="group" aria-label="Napi látogatók az elmúlt 30 napban">
          {napok.map((d, i) => (
            <button key={d.nap} type="button" className={itt === i ? 'on' : ''} aria-label={`${nap(d.nap)}: ${d.latogato} látogató, ${d.uj} új diák`}
              onMouseEnter={() => setItt(i)} onFocus={() => setItt(i)} onClick={() => setItt(i)}>
              {d.latogato > 0 && <i style={{ height: `${(d.latogato / teto) * 100}%` }} />}
            </button>
          ))}
        </div>
      </div>
      <div className="lt-tengely" aria-hidden="true">{[0, 10, 20, 29].map((i) => <span key={i}>{nap(napok[i].nap)}</span>)}</div>
      <details>
        <summary>Napi adatok táblázatban</summary>
        <table className="lt-tabla"><thead><tr><th>Nap</th><th>Látogató</th><th>Új diák</th></tr></thead>
          <tbody>{[...napok].reverse().map((d) => <tr key={d.nap}><td>{nap(d.nap)}</td><td>{d.latogato}</td><td>{d.uj}</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}

export default function Latogatottsag() {
  const { isTeacher, ready } = useAuth();
  const [a, setA] = useState(null);
  const [hiba, setHiba] = useState('');
  const [kor, setKor] = useState(0); // a Frissítés gomb a forrásokat és a listát is újratölti
  const load = useCallback(async () => {
    setHiba('');
    const { data, error } = await supabase.rpc('latogatottsag');
    if (error) setHiba(error.message); else setA(data);
  }, []);
  useEffect(() => { if (isTeacher) load(); }, [isTeacher, load]);
  if (ready && !isTeacher) return <Navigate to="/tanar" replace />;
  return (
    <div className="container page lt-oldal">
      <div className="lt-fej"><h1>Látogatottság</h1><button type="button" className="btn btn-sm" onClick={() => { load(); setKor((k) => k + 1); }}>Frissítés</button></div>
      <p className="lead">Hányan nézik a KorTér oldalát, és hány diák használja. Ezt csak te látod.</p>
      {hiba && <p className="notice error" role="alert">Nem sikerült betölteni az adatokat: {hiba}</p>}
      {!a && !hiba && <p className="muted">Betöltés…</p>}
      {a && (
        <>
          <section aria-labelledby="lt-lat">
            <h2 id="lt-lat" className="h3">Látogatók</h2>
            <div className="fb-summary">
              <Szam n={a.latogatok.ma}>ma</Szam>
              <Szam n={a.latogatok.d7}>az elmúlt 7 napban</Szam>
              <Szam n={a.latogatok.d30}>az elmúlt 30 napban</Szam>
              <Szam n={a.latogatok.ossz}>összesen{a.latogatok.kezdet ? `, ${nap(a.latogatok.kezdet)} óta` : ''}</Szam>
            </div>
            <NapiGrafikon napok={a.napok} />
            <p className="small muted">A szám böngészőket jelent: aki telefonon és gépen is megnézi, kettőnek számít. A saját látogatásaid nem számítanak bele, ha tanárként be vagy lépve.</p>
          </section>
          <Forrasok key={`f${kor}`} cim="https://korter-erettsegi.github.io/" />
          <section aria-labelledby="lt-diak">
            <h2 id="lt-diak" className="h3">Diákok</h2>
            <div className="fb-summary">
              <Szam n={a.diakok.ossz}>diákprofil összesen</Szam>
              <Szam n={a.diakok.uj7}>új az elmúlt 7 napban</Szam>
              <Szam n={a.diakok.d7}>belépett az elmúlt 7 napban, {szam(a.diakok.ma)} ma</Szam>
              <Szam n={a.diakok.d30}>belépett az elmúlt 30 napban</Szam>
            </div>
          </section>
          <Regisztraltak key={`r${kor}`} kiadas="korter" />
        </>
      )}
    </div>
  );
}
