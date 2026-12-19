// Birodalom 4.3 – Tudás: kutatási ágak, feladatok, kutatások. A helyes választ a szerver ellenőrzi.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from '../hero.jsx';
import { BR, KIND, rpc } from './api.js';

const MIT = { gaz: 'műhelyek, földek, piac', ved: 'falak, őrség', all: 'igazgatás, jog', kul: 'iskola, nyomda, tér' };
const ICO = { fogalom: '💡', evszam: '📅', krono: '⏳', terkep: '🗺️' };
const MAS = [['/forrasok', '📜', 'Forráselemzés', 'forras'], ['/esszemuhely', '✍️', 'Értékelt esszé', 'essze'], ['/tanulas', '📖', 'Tananyagfejezet', 'forras'], ['/porgeto', '🎡', 'Feleletválasztós kérdések', 'valaszt'], ['/csarnokok', '🏛️', 'Fogalmak és évszámok felidézése', 'fogalom']];

export default function Tudas({ R, me, act, busy, tok, id, reload }) {
  const [br, setBr] = useState('ved'); const [q, setQ] = useState(null); const [a, setA] = useState(null); const [wait, setWait] = useState(false);
  const ask = async (kind) => { setWait(true); try { setQ(await rpc('bv_ask', tok, { p_world: id, p_branch: br, p_kind: kind })); setA(null); } catch (e) { toast(e.message, 'bad'); } finally { setWait(false); } };
  const pick = async (i) => { if (a || wait) return; setWait(true); try { const r = await rpc('bv_answer', tok, { p_world: id, p_choice: i }); setA({ ...r, i }); reload(); } catch (e) { toast(e.message, 'bad'); setQ(null); } finally { setWait(false); } };
  return <div>
    <section className="panel"><h2>Mire használod a tudásod?</h2>
      <div className="bv-br" role="group" aria-label="Kutatási ág">{['gaz', 'ved', 'all', 'kul'].map((k) => <button key={k} type="button" className={br === k ? 'on' : ''} aria-pressed={br === k} disabled={!!q && !a} onClick={() => { setBr(k); setQ(null); setA(null); }}><span aria-hidden="true">{BR[k][1]}</span><b>{BR[k][0]}</b><small>{MIT[k]}</small><em>🔬 {me.kp[k]}</em></button>)}</div>
      <p className="small">Általános pont, bármelyik ágban: <b>⭐ {me.kp.alt}</b> (a KorTér többi feladatából). 1 pont egy körrel rövidíti az építkezést, vagy kutatásra költhető.</p>
      {!q ? <><h3>Válassz feladatot!</h3><div className="bv-kinds">{Object.entries(KIND).map(([k, t]) => <button key={k} type="button" className="btn" disabled={wait} onClick={() => ask(k)}>{ICO[k]} {t}<small>+{R.learn[k][0]} 🪙 +{R.learn[k][1]} 🔬</small></button>)}</div></>
        : <div className="bv-q1"><p className="small muted">{ICO[q.kind]} {KIND[q.kind]} · {BR[q.branch][0]} · {q.kp ? `+${q.gold} 🪙 +${q.kp} 🔬` : 'ezt már tudtad: +1 🪙'}</p><p className="bv-kerd">{q.q}</p>
          <div className="bv-val">{q.o.map((o, i) => <button key={o} type="button" disabled={!!a || wait} className={a ? (i === a.correct ? 'jo' : i === a.i ? 'rossz' : '') : ''} onClick={() => pick(i)}>{a && i === a.correct ? '✓ ' : a && i === a.i ? '✗ ' : ''}{o}</button>)}</div>
          <div role="status">{a && <div className={`feedback ${a.ok ? 'ok' : 'bad'}`}><b>{a.ok ? `Helyes! +${a.gold} 🪙${a.kp ? ` +${a.kp} 🔬 ${BR[a.branch][0]}` : ''}` : `A helyes válasz: ${a.answer}`}</b>{a.x && <p>{a.x}</p>}</div>}</div>
          {a && <div className="row gap wrap"><button type="button" className="btn btn-primary" autoFocus disabled={wait} onClick={() => ask(q.kind)}>Következő</button><button type="button" className="btn" onClick={() => { setQ(null); setA(null); }}>Másik feladattípus</button></div>}</div>}
      <p className="small muted">Egy feladat egyszer ad teljes jutalmat. Rossz válaszért nincs levonás.</p></section>

    <section className="panel mt"><h2>Nagyobb feladatok a KorTérben</h2><p>Nyugodtan menj át ezekre: a településed közben is fejlődik, a jutalom pedig magától megérkezik.</p><div className="bv-mas">{MAS.map(([to, ic, t, k]) => <Link key={to} to={to}><span aria-hidden="true">{ic}</span><b>{t}</b><small>+{R.learn[k][0]} 🪙 +{R.learn[k][1]} ⭐</small></Link>)}</div></section>

    <section className="panel mt"><h2>Kutatások</h2><div className="bv-techs">{['gaz', 'ved', 'all', 'kul'].map((k) => <div key={k}><h3>{BR[k][1]} {BR[k][0]}</h3>{Object.entries(R.tech).filter(([, t]) => t.br === k).sort((x, y) => x[1].c - y[1].c).map(([tid, t], i, arr) => { const van = me.tech.includes(tid); const elo = i === 0 || me.tech.includes(arr[i - 1][0]); const have = me.kp[k] + me.kp.alt; return <article key={tid} className={van ? 'van' : elo ? '' : 'zar'}><b>{van ? '✓ ' : ''}{t.n}</b><em>{t.e}</em><p>{t.d}</p>{!van && <button type="button" className="btn btn-sm" disabled={busy || !elo || have < t.c} onClick={() => act('tech', { id: tid })}>🔬 {Math.min(have, t.c)}/{t.c}{elo ? '' : ' · előbb az előző'}</button>}</article>; })}</div>)}</div></section>
  </div>;
}
