// Nagy ívek: kattintható korszakválasztó, egyetemes és magyar sáv párhuzamosan, két korszak összevetése – oldalirányú görgetés nélkül.
import { useRef, useState } from 'react';
import { EPOCHS, SHIFTS } from '../folyamatok/data.js';
import { AGAK, BRANCHES } from '../folyamatok/agak.js';
import { DIMS } from '../dontes/deepRules.js';
import './korszakvalto.css';

const ROV = { kelet: 'Ókori Kelet', antik: 'Görög–római ókor', kora: 'Korai középkor', keso: 'Városok, rendek', ujkor: 'Kora újkor', polgari: 'Polgári kor', ipari: 'Nagyipar kora', haboruk: 'Világháborúk', hideg: 'Hidegháború', ma: 'Napjaink' };
const DIM = { hatalom: 0, agak: 0, vezeto: 0, gazdasag: 1, tarsadalom: 2, elet: 2 }; const SAV = { w: '🌍 Egyetemes', h: '🇭🇺 Magyar' };
const sorok = (e, th, T) => (th === 'agak' ? BRANCHES.map((b, i) => ({ ic: b[0], t: b[1], q: b[2], w: AGAK[e.id].w.b[i], h: AGAK[e.id].h.b[i] })) : [{ ic: T[1], t: T[2], q: T[3], w: e.w[th], h: e.h[th] }]);
const Fok = ({ e, s }) => { const [f, t] = AGAK[e.id][s].s; return <span className={`kv-fok f${f}`}>{t}</span>; };

function Cella({ cim, d, rejt, cls = '' }) {
  const [nyit, setNyit] = useState(false);
  return <div className={`kv-cella ${cls}`}><small>{cim}</small>{rejt && !nyit ? <button type="button" className="kv-fed" onClick={() => setNyit(true)} aria-label={`${cim}: válasz megmutatása`}>Mondd ki magadban, aztán koppints!</button> : <><b>{d[0]}</b><p>{d[1]}</p></>}</div>;
}

export default function KorszakValto({ T, ep, masik, sav, set }) {
  const th = T[0]; const [rejt, setRejt] = useState(false); const fej = useRef(null);
  const i = EPOCHS.findIndex((e) => e.id === ep); const E = EPOCHS[i]; const M = EPOCHS.find((e) => e.id === masik && e.id !== ep); const S = SHIFTS[i]; const P = EPOCHS[i - 1]; const D = DIM[th];
  const lep = (id) => { set({ kor: id }); requestAnimationFrame(() => { fej.current?.scrollIntoView({ block: 'start' }); fej.current?.focus({ preventScroll: true }); }); };
  const nyil = (ev) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; const n = d && EPOCHS[i + d]; if (!n) return; ev.preventDefault(); set({ kor: n.id }); ev.currentTarget.children[i + d].focus(); };
  const A = sorok(E, th, T); const B = M && sorok(M, th, T);
  return (
    <div className="kv">
      <div className="kv-sav" role="group" aria-label="Korszakválasztó" onKeyDown={nyil}>{EPOCHS.map((e, k) => <button key={e.id} type="button" className={`${e.id === ep ? 'on' : ''}${M?.id === e.id ? ' masik' : ''}`} aria-pressed={e.id === ep} onClick={() => set({ kor: e.id })}><i aria-hidden="true">{k + 1}</i>{ROV[e.id]}</button>)}</div>

      <div className="kv-fej"><div><h2 ref={fej} tabIndex={-1}>{E.t}</h2><p className="muted">{E.y}</p></div>
        <div className="kv-eszk"><label>Összevetés: <select className="input" value={M?.id || ''} onChange={(ev) => set({ masik: ev.target.value })}><option value="">nincs</option>{EPOCHS.filter((e) => e.id !== ep).map((e) => <option key={e.id} value={e.id}>{e.t}</option>)}</select></label>
          <button type="button" className={`btn${rejt ? ' btn-primary' : ''}`} aria-pressed={rejt} onClick={() => setRejt(!rejt)}>🙈 Felidézés</button></div></div>

      {M && <div className="ml-row" role="group" aria-label="Melyik sávot veted össze?">{Object.entries(SAV).map(([k, t]) => <button key={k} type="button" className={`ml-chip${sav === k ? ' on' : ''}`} aria-pressed={sav === k} onClick={() => set({ sav: k })}>{t}</button>)}</div>}
      {th === 'agak' && !rejt && <div className="kv-ket kv-allapot">{M ? [E, M].map((e) => <div key={e.id}><b>{e.t}</b> <Fok e={e} s={sav} /></div>) : ['w', 'h'].map((s) => <div key={s}><b>{SAV[s]}</b> <Fok e={E} s={s} /></div>)}</div>}

      {A.map((r, k) => <section key={`${ep}-${th}-${M?.id}-${sav}-${rejt}-${r.t}`} className="kv-sor"><h3><span aria-hidden="true">{r.ic}</span> {r.t} <small>{r.q}</small></h3>
        <div className="kv-ket">{M ? <><Cella cim={E.t} d={r[sav]} rejt={rejt} cls={sav} /><Cella cim={M.t} d={B[k][sav]} rejt={rejt} cls={sav} /></> : <><Cella cim={SAV.w} d={r.w} rejt={rejt} cls="w" /><Cella cim={SAV.h} d={r.h} rejt={rejt} cls="h" /></>}</div></section>)}

      {th === 'agak' && !rejt && <p className="kv-jegy"><b>Jegyezd meg!</b> {AGAK[ep].n}{M && <><br /><b>{M.t}:</b> {AGAK[M.id].n}</>}</p>}

      <section className="kv-miert"><h3>💡 Miért változott?</h3>
        {S ? <><p className="kv-ok"><span>{P.t} →</span><b>{S.m}</b><span>→ {E.t}</span></p><p className="kv-fo">{S[['p', 'g', 't'][D]]}</p>
          <details key={ep}><summary>A másik két ok is kell hozzá</summary>{[0, 1, 2].filter((d) => d !== D).map((d) => <p key={d}><b>{DIMS[d][0]} {DIMS[d][1]}:</b> {S[['p', 'g', 't'][d]]}</p>)}</details></>
          : <p className="kv-fo">Itt indul a történet: az állam és az írás megjelenésével.</p>}</section>

      <div className="row gap wrap mt">{P && <button type="button" className="btn" onClick={() => lep(P.id)}>← {P.t}</button>}{EPOCHS[i + 1] && <button type="button" className="btn btn-primary" onClick={() => lep(EPOCHS[i + 1].id)}>{EPOCHS[i + 1].t} →</button>}</div>

      <details className="kv-ossz"><summary>Az egész ív egyben (10 korszak)</summary><ol>{EPOCHS.map((e) => <li key={e.id} className={e.id === ep ? 'on' : ''}><button type="button" onClick={() => lep(e.id)}><b>{e.t}</b><span>🌍 {th === 'agak' ? AGAK[e.id].w.s[1] : e.w[th][0]}</span><span>🇭🇺 {th === 'agak' ? AGAK[e.id].h.s[1] : e.h[th][0]}</span></button></li>)}</ol></details>
      <p className="small muted">A korszakhatárok kerekítettek, a folyamatok országonként más ütemben zajlottak.</p>
    </div>
  );
}
