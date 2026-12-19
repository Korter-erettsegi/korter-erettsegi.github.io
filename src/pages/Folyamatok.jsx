// Nagy ívek (/folyamatok): hosszú folyamatok az ókortól napjainkig, egyetemes és magyar sáv egymás alatt, közös időrendben.
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { shuffle } from '../data.js';
import { THREADS, EPOCHS, SHIFTS } from '../folyamatok/data.js';
import { DIMS } from '../dontes/deepRules.js';
import { Chips } from './DontesDeep.jsx';
import { Step } from './Nyomozas.jsx';
import './mely.css';

const VIEWS = [['szal', 'Egy szál végig'], ['korszak', 'Egy korszak egyben'], ['gyakorlas', 'Gyakorlás']];
export default function Folyamatok() {
  const [sp, setSp] = useSearchParams(); const get = (k, ok, d) => (ok.includes(sp.get(k)) ? sp.get(k) : d);
  const view = get('nezet', VIEWS.map((v) => v[0]), 'szal'); const th = get('szal', THREADS.map((t) => t[0]), 'hatalom'); const ep = get('kor', EPOCHS.map((e) => e.id), 'kelet');
  const set = (p) => setSp((o) => { const n = new URLSearchParams(o); Object.entries(p).forEach(([k, v]) => n.set(k, v)); return n; }, { replace: true });
  const T = THREADS.find((t) => t[0] === th); const ei = EPOCHS.findIndex((e) => e.id === ep); const E = EPOCHS[ei];
  return (
    <div className="container page ny ml">
      <h1>🕰️ Nagy ívek</h1><p className="lead">Az ókori templomgazdaságtól napjainkig: mi változott, mi hajtotta, és mit éltek meg belőle az emberek? Felül az egyetemes, alatta a magyar történelem.</p>
      <div className="study-tabs" role="tablist" aria-label="Nézet">{VIEWS.map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'active' : ''} onClick={() => set({ nezet: k })}>{t}</button>)}</div>
      {view !== 'korszak' && <div className="ml-chips" role="group" aria-label="Szál">{THREADS.map(([k, ic, t]) => <button key={k} type="button" className={`ml-chip${th === k ? ' on' : ''}`} aria-pressed={th === k} onClick={() => set({ szal: k })}>{ic} {t}</button>)}</div>}
      {view === 'szal' && <>
        <p><b>{T[3]}</b> <span className="small muted">Görgess oldalra az időben!</span></p>
        <div className="ml-lanes" tabIndex={0} role="region" aria-label={`${T[2]}: egyetemes és magyar sáv`}><div className="ml-grid">
          <div className="ml-lane">Korszak</div>{EPOCHS.map((e) => <div key={e.id} className="ml-ep"><b>{e.t}</b><small>{e.y}</small></div>)}
          <div className="ml-lane">🌍 Egyetemes</div>{EPOCHS.map((e) => <div key={e.id} className="ml-cell w"><b>{e.w[th][0]}</b><span>{e.w[th][1]}</span></div>)}
          <div className="ml-lane">🇭🇺 Magyar</div>{EPOCHS.map((e) => <div key={e.id} className="ml-cell h"><b>{e.h[th][0]}</b><span>{e.h[th][1]}</span></div>)}
          <div className="ml-lane">Mi hajtotta?</div>{EPOCHS.map((e, i) => <div key={e.id} className="ml-why">{SHIFTS[i] ? <><b>{SHIFTS[i].m}</b><br />{SHIFTS[i][{ hatalom: 'p', agak: 'p', vezeto: 'p', tarsadalom: 't', gazdasag: 'g', elet: 't' }[th]]}</> : 'Itt indul a történet: az állam és az írás megjelenésével.'}</div>)}
        </div></div>
        <p className="small muted">A korszakhatárok kerekítettek, a folyamatok országonként más ütemben zajlottak.</p></>}
      {view === 'korszak' && <>
        <div className="ml-chips" role="group" aria-label="Korszak">{EPOCHS.map((e) => <button key={e.id} type="button" className={`ml-chip${ep === e.id ? ' on' : ''}`} aria-pressed={ep === e.id} onClick={() => set({ kor: e.id })}>{e.t}</button>)}</div>
        <h2>{E.t} <small className="muted">{E.y}</small></h2>
        {SHIFTS[ei] && <section className="panel"><h3>Mi hozta el ezt a kort? {SHIFTS[ei].m}</h3><div className="ml-out">{['p', 'g', 't'].map((k, j) => <div key={k}><h3>{DIMS[j][0]} {DIMS[j][1]}</h3><p>{SHIFTS[ei][k]}</p></div>)}</div></section>}
        <div className="ml-cross mt"><div className="ml-pair"><h3>📅 Egy időben</h3><p><small>Egyetemes</small>{E.yw.join(' · ')}</p><p className="h"><small>Magyar</small>{E.yh.join(' · ')}</p></div>
          {THREADS.map(([k, ic, t]) => <div key={k} className="ml-pair"><h3>{ic} {t}</h3><p><small>Egyetemes</small><b>{E.w[k][0]}.</b> {E.w[k][1]}</p><p className="h"><small>Magyar</small><b>{E.h[k][0]}.</b> {E.h[k][1]}</p></div>)}</div>
        <h3>A kor kulcsfogalmai</h3><Chips ids={E.k} />
        <div className="row gap wrap mt">{ei > 0 && <button type="button" className="btn" onClick={() => set({ kor: EPOCHS[ei - 1].id })}>← {EPOCHS[ei - 1].t}</button>}{ei < EPOCHS.length - 1 && <button type="button" className="btn btn-primary" onClick={() => set({ kor: EPOCHS[ei + 1].id })}>{EPOCHS[ei + 1].t} →</button>}</div></>}
      {view === 'gyakorlas' && <Practice key={th} th={th} />}
    </div>
  );
}
const pick5 = () => shuffle(EPOCHS.map((_, i) => i)).slice(0, 5).sort((a, b) => a - b);
function Practice({ th }) {
  const [round, setRound] = useState(0); const [st, setSt] = useState(0); const [side, setSide] = useState('w'); const T = THREADS.find((t) => t[0] === th);
  const [set, setSet] = useState(pick5);
  return <>
    <div className="ml-row" role="group" aria-label="Sáv">{[['w', '🌍 Egyetemes'], ['h', '🇭🇺 Magyar']].map(([k, t]) => <button key={k} type="button" className={`btn${side === k ? ' btn-primary' : ''}`} aria-pressed={side === k} onClick={() => { setSide(k); setSt(0); setSet(pick5()); setRound(round + 1); }}>{t}</button>)}</div>
    {st === 0 && <Step key={`o${round}`} title={`Folyamat: ${T[2].toLowerCase()}`} note="Gondold végig, melyik állapotból következhetett a másik!" task={() => ({ type: 'order', prompt: 'Rakd időrendbe, a legrégebbitől napjaink felé!', items: set.map((i) => `${EPOCHS[i][side][th][0]}`) })} onDone={() => setSt(1)} />}
    {st === 1 && <Step key={`m${round}`} title="Melyik korban?" task={() => ({ type: 'match', prompt: 'Párosítsd a leírást a korszakkal!', pairs: set.slice(0, 4).map((i) => [EPOCHS[i][side][th][1], EPOCHS[i].t]) })} onDone={() => setSt(2)} />}
    {st === 2 && <section className="panel mt" role="status"><h2>Összeállt a folyamat</h2><ol>{set.map((i) => <li key={i}><b>{EPOCHS[i].t}:</b> {EPOCHS[i][side][th][0]}</li>)}</ol><div className="row gap wrap"><button type="button" className="btn btn-primary" onClick={() => { setSet(pick5()); setSt(0); setRound(round + 1); }}>Másik öt korszak</button><Link className="btn" to={`/folyamatok?szal=${th}`}>Vissza az idővonalra</Link></div></section>}
  </>;
}
