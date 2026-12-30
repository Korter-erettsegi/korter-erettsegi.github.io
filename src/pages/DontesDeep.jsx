// Bővített döntési szimulátor: tanácsadók, jóslat, három terület hatása, csoportok hangulata, késleltetett következmények, fogalmi kérdés.
import TudasProba from '../games/TudasProba.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DIMS, MAX, runDeep, cleanDeep, impactTask, worst } from '../dontes/deepRules.js';
import { byId } from '../fogalmak/data.js';
import { stable } from '../stable.js';
import { useSaved, Step } from './Nyomozas.jsx';
import { MenetVege, useMenetCtx } from '../games/Menet.jsx';
import { szovegBej } from '../games/tudas.js';
import './mely.css';

const sign = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0');
const MOOD = ['nyílt ellenállás', 'elégedetlen', 'bizalmatlan', 'kivár', 'támogató', 'lelkes'];
export function Chips({ ids }) { return <div className="ml-chips">{ids.map((k) => <Link key={k} to={`/fogalomfejto/${k}`}>💡 {byId[k].t}</Link>)}</div>; }

export default function DontesDeep({ sc }) {
  const [s, put, finish, reset] = useSaved(`mely-${sc.id}`, cleanDeep, sc);
  const menet = useMenetCtx();
  const [pick, setPick] = useState(null); const [guess, setGuess] = useState(null); const [adv, setAdv] = useState([]);
  const { v, g, log } = runDeep(sc, s.picks); const n = sc.steps.length;
  const showing = s.seen < s.picks.length; const ended = s.seen === n;
  const i = showing ? s.picks.length - 1 : Math.min(s.picks.length, n - 1); const st = sc.steps[i]; const last = log[log.length - 1];
  const head = useRef(null); const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus(); setPick(null); setGuess(null); setAdv([]); }, [i, showing, ended, s.stage]);
  const set = (key, val) => { const a = [...s[key]]; a[i] = val; put({ [key]: a }); };
  const decide = () => put({ picks: [...s.picks, pick], guess: [...s.guess, guess], q: [...s.q, null], seen: s.picks.length });
  const opts = stable(st.o, `${sc.id}${i}`); const qs = stable(st.q[1], `${sc.id}q${i}`);
  const real = last ? last.v.map((x, k) => x - last.before[k]) : null; const asked = last ? st.o[last.o]?.[1] : null;
  return (
    <div className="container page ny ml">
      <p className="small"><Link to="/dontes">← Helyzetek</Link></p>
      <h1>{sc.icon} {sc.title}</h1><p className="muted">{sc.era}</p>
      {s.picks.length === 0 && <><p className="lead">{sc.role}</p><p><b>A fő kérdés:</b> {sc.goal}</p>{sc.note && <p className="small muted">{sc.note}</p>}<Chips ids={sc.k} /></>}
      <div className="panel ml-state">
        <div className="ml-dims" role="group" aria-label="Három terület">{DIMS.map(([ic, name], k) => (
          <div key={name}><span><span aria-hidden="true">{ic}</span> {name}</span><b>{v[k]}/{MAX}{showing && real[k] !== 0 && <em className={real[k] > 0 ? 'up' : 'down'}> {sign(real[k])}</em>}</b>
            <div className="ml-bar" aria-hidden="true"><i className={v[k] <= 2 ? 'low' : ''} style={{ width: `${v[k] * 10}%` }} /></div></div>))}</div>
        <ul className="ml-groups" aria-label="Csoportok hangulata">{sc.groups.map(([ic, name], k) => <li key={name} className={`m${g[k]}`}><span aria-hidden="true">{ic}</span> {name}: <b>{MOOD[g[k]]}</b></li>)}</ul>
      </div>
      {!ended && !showing && (
        <section className="panel mt">
          <p className="small muted">{i + 1}. döntés / {n} · {st.y}</p>
          <h2 ref={head} tabIndex={-1}>{st.t}</h2><p>{st.s}</p>
          <h3>Kérj tanácsot!</h3>
          <div className="ml-adv">{st.adv.map(([who, x], k) => <button key={who} type="button" aria-expanded={adv.includes(k)} onClick={() => setAdv(adv.includes(k) ? adv.filter((a) => a !== k) : [...adv, k])}><b>{who}</b>{adv.includes(k) && <span>„{x}”</span>}</button>)}</div>
          <h3>Hogyan döntesz?</h3>
          <div className="sz-opts" role="group" aria-label="Lehetséges döntések">{opts.map(([o, k]) => <button key={k} type="button" className={`sz-opt${pick === k ? ' on' : ''}`} aria-pressed={pick === k} onClick={() => setPick(k)}>{pick === k ? '◉' : '○'} {o[0]}</button>)}</div>
          {pick != null && <><h3>Jósold meg: melyik területnek lesz a legrosszabb ez a döntés?</h3>
            <div className="ml-row" role="group" aria-label="Jóslat">{DIMS.map(([ic, name], k) => <button key={name} type="button" className={`btn${guess === k ? ' btn-primary' : ''}`} aria-pressed={guess === k} onClick={() => setGuess(k)}>{ic} {name}</button>)}</div></>}
          <button type="button" className="btn btn-primary mt" disabled={pick == null || guess == null} onClick={decide}>Így döntök</button>
        </section>
      )}
      {!ended && showing && (
        <section className="panel mt">
          <p className="small muted">{i + 1}. döntés / {n} · {st.y}</p>
          <h2 ref={head} tabIndex={-1}>Mi lett belőle?</h2><p><b>Döntésed:</b> {st.o[last.o][0]}</p>
          <div className="ml-out">{DIMS.map(([ic, name], k) => <div key={name} className={asked[k] > 0 ? 'up' : asked[k] < 0 ? 'down' : ''}><h3><span aria-hidden="true">{ic}</span> {name} <em>{sign(asked[k])}</em></h3><p>{st.o[last.o][3 + k]}</p></div>)}</div>
          {last.later.map(([p0, , d, x]) => <p key={x} className="dn-echo"><b>Visszahat egy korábbi döntésed ({p0 + 1}.):</b> {x} <span className="small">({DIMS.map((D, k) => (d[k] ? `${D[1].toLowerCase()} ${sign(d[k])}` : null)).filter(Boolean).join(', ')})</span></p>)}
          {last.turn.map((k) => <p key={k} className="dn-echo"><b>Fordulat:</b> elfogyott a türelme ennek a csoportnak: {sc.groups[k][1].toLowerCase()}. Nyíltan szembefordultak a vezetéssel. <span className="small">(politika −1, társadalom −1)</span></p>)}
          {s.guess[i] != null && <p className="small"><b>Jóslatod:</b> {DIMS[s.guess[i]][1].toLowerCase()}. {worst(asked).includes(s.guess[i]) ? 'Jól láttad előre!' : `A döntésed leginkább ezt terhelte: ${worst(asked).map((k) => DIMS[k][1].toLowerCase()).join(', ')}.`}</p>}
          <div className="dn-real"><b>Ahogyan valójában történt, illetve működik</b><p>{st.r}</p></div>
          <h3>{st.q[0]}</h3>
          <div className="sz-opts">{qs.map(([o, k]) => <button key={k} type="button" disabled={s.q[i] != null} className={`sz-opt${s.q[i] != null && k === 0 ? ' on' : ''}`} onClick={() => { menet.valasz(k === 0, szovegBej('dontes', `${st.t} ${st.q[0]}`, st.q[1], st.q[1][0], o, st.q[2]), 'jatek', 'ismeret'); set('q', k); }}>{s.q[i] != null ? (k === 0 ? '✓' : k === s.q[i] ? '✗' : '·') : '○'} {o}</button>)}</div>
          <div role="status">{s.q[i] != null && <div className={`feedback mt-s ${s.q[i] === 0 ? 'ok' : 'bad'}`}><b>{s.q[i] === 0 ? 'Pontosan!' : 'Nem ez a lényeg.'}</b> {st.q[2]}</div>}</div>
          <button type="button" className="btn btn-primary mt" disabled={s.q[i] == null} onClick={() => put({ seen: s.picks.length })}>{i + 1 < n ? 'Következő helyzet' : 'Összegzés'}</button>
        </section>
      )}
      {ended && (
        <section className="panel mt">
          <h2 ref={head} tabIndex={-1}>Mérleg</h2>
          <p>Nincs győztes út: minden döntés segített valakinek, és terhet rakott másra. {v.some((x) => x <= 2) ? `Nálad ez a terület került veszélybe: ${DIMS.filter((_, k) => v[k] <= 2).map((d) => d[1].toLowerCase()).join(', ')}.` : 'Nálad egyik terület sem omlott össze.'} A fogalmi kérdésekből {s.q.filter((x) => x === 0).length}/{n} sikerült elsőre.</p>
          <div className="ml-table"><table><caption>Döntéseid útja a három területen</caption><thead><tr><th scope="col">Döntés</th>{DIMS.map((d) => <th key={d[1]} scope="col">{d[1]}</th>)}</tr></thead>
            <tbody>{log.map((l, k) => <tr key={k}><th scope="row">{sc.steps[k].y}: {sc.steps[k].o[l.o][0]}</th>{l.v.map((x, d) => <td key={d}>{x} <small>({sign(x - l.before[d])})</small></td>)}</tr>)}</tbody></table></div>
        </section>
      )}
      {ended && !s.done && s.stage === 0 && <Step key="a" title="1. Melyik terület?" note="Saját döntéseid következményeit válogatod szét." task={() => ({ ...impactTask(sc, s.picks), prompt: 'Politikai, gazdasági vagy társadalmi hatás? Tedd a helyére!' })} onDone={() => put({ stage: 1 })} />}
      {ended && !s.done && s.stage === 1 && <Step key="b" title="2. Ok és következmény" note="Az egyik lépés kiváltja vagy előkészíti a másikat." task={() => ({ type: 'order', items: sc.order, prompt: 'Rakd össze a valódi folyamatot az elsőtől az utolsóig!' })} onDone={() => put({ stage: 2 })} />}
      {ended && !s.done && s.stage === 2 && (
        <section className="panel mt"><h2>3. Mondd el a saját szavaiddal!</h2><p>{sc.goal}</p>
          <label className="small" htmlFor="ml-w">Írj legalább két mondatot, amelyben szerepel egy politikai, egy gazdasági és egy társadalmi hatás.</label>
          <textarea id="ml-w" rows={5} maxLength={1200} value={s.words} onChange={(e) => put({ words: e.target.value })} />
          <p className="small muted">A szöveg csak ezen az eszközön marad meg, senki sem osztályozza. Utána összevetheted egy mintával.</p>
          <button type="button" className="btn btn-primary" disabled={s.words.trim().length < 40} onClick={() => finish({})}>Kész, mutasd a mintát!</button></section>
      )}
      {s.done && <section className="panel mt" role="status"><h2>Mintamagyarázat</h2><p>{sc.sum}</p>{s.words && <><h3>A te magyarázatod</h3><p className="ml-words">{s.words}</p></>}<h3>Ismételd át a fogalmakat!</h3><Chips ids={sc.k} /></section>}
      {s.done && <MenetVege menet={menet} />}
      {s.done && <TudasProba kor={sc.era} />}
      {ended && <div className="row gap wrap mt"><Link className="btn" to="/dontes">Másik helyzet</Link><button type="button" className="btn" onClick={reset}>↻ Újra, más döntésekkel</button></div>}
      <p className="small muted mt">A számok egy egyszerűsített oktatási modell értékei, nem történeti adatok.</p>
    </div>
  );
}
