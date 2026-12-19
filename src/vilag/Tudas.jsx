// Birodalom 4.3 – Tudásközpont: kutatási ágak, feladatok, kutatások. A helyes választ a szerver ellenőrzi.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from '../hero.jsx';
import { BR, IMG, KIND, rpc } from './api.js';

const MIT = { gaz: 'műhelyek, földek, piac', ved: 'falak, őrség', all: 'igazgatás, jog', kul: 'iskola, nyomda, tér' };
const ICO = { fogalom: '💡', evszam: '📅', krono: '⏳', terkep: '🗺️' };
const MAS = [['/forrasok', '📜', 'Forráselemzés', 'forras', '60%-tól'], ['/szobeli', '🎤', 'Szóbeli felelet', 'forras', '60 ponttól'], ['/feladatok', '📝', 'Kiadott kvíz', 'valaszt', 'jó válaszonként, legfeljebb 5'], ['/hosproba', '🛡️', 'Hőspróba', 'valaszt', 'jó válaszonként'], ['/toronyostrom', '🏰', 'Toronyroham', 'valaszt', 'szintenként, legfeljebb 3'], ['/arena', '⚔️', 'TérHarc', 'valaszt', 'jó válaszonként, legfeljebb 3']];

export default function Tudas({ st, R, me, act, busy, tok, id, reload }) {
  const [br, setBr] = useState('ved'); const [q, setQ] = useState(null); const [a, setA] = useState(null); const [wait, setWait] = useState(false);
  const ask = async (kind) => { setWait(true); try { setQ(await rpc('bv_ask', tok, { p_world: id, p_branch: br, p_kind: kind })); setA(null); } catch (e) { toast(e.message, 'bad'); } finally { setWait(false); } };
  const pick = async (i) => { if (a || wait) return; setWait(true); try { const r = await rpc('bv_answer', tok, { p_world: id, p_choice: i }); setA({ ...r, i }); reload(); } catch (e) { toast(e.message, 'bad'); setQ(null); } finally { setWait(false); } };
  return <div>
    <section className="panel bv-tudfej"><img src={`${IMG}tudos.webp`} alt="" /><div><h2>Tudásközpont</h2><p>A településed tanulás nélkül is fejlődik. A megoldott feladat <b>aranyat</b> és <b>kutatási pontot</b> ad, ezekkel gyorsíthatod.</p><Keret st={st} /></div></section>
    <section className="panel mt"><h2>Mire használod a tudásod?</h2>
      <div className="bv-br" role="group" aria-label="Kutatási ág">{['gaz', 'ved', 'all', 'kul'].map((k) => <button key={k} type="button" className={br === k ? 'on' : ''} aria-pressed={br === k} disabled={!!q && !a} onClick={() => { setBr(k); setQ(null); setA(null); }}><span aria-hidden="true">{BR[k][1]}</span><b>{BR[k][0]}</b><small>{MIT[k]}</small><em>🔬 {me.kp[k]}</em></button>)}</div>
      <p className="small">Általános pont, bármelyik ágban: <b>⭐ {me.kp.alt}</b> (a KorTér többi feladatából).</p>
      {!q ? <><h3>Válassz feladatot!</h3><div className="bv-kinds">{Object.entries(KIND).map(([k, t]) => <button key={k} type="button" className="btn" disabled={wait} onClick={() => ask(k)}>{ICO[k]} {t}<small>+{R.learn[k][0]} 🪙 +{R.learn[k][1]} 🔬</small></button>)}</div></>
        : <div className="bv-q1"><p className="small muted">{ICO[q.kind]} {KIND[q.kind]} · {BR[q.branch][0]} · {q.kp ? `+${q.gold} 🪙 +${q.kp} 🔬` : 'ezt már megoldottad: gyakorlás, jutalom nélkül'}</p><p className="bv-kerd">{q.q}</p>
          <div className="bv-val">{q.o.map((o, i) => <button key={o} type="button" disabled={!!a || wait} className={a ? (i === a.correct ? 'jo' : i === a.i ? 'rossz' : '') : ''} onClick={() => pick(i)}>{a && i === a.correct ? '✓ ' : a && i === a.i ? '✗ ' : ''}{o}</button>)}</div>
          <div role="status">{a && <div className={`feedback ${a.ok ? 'ok' : 'bad'}`}><b>{a.ok ? (a.cap ? 'Helyes! A mostani jutalomkereted már betelt.' : `Helyes!${a.gold || a.kp ? ` +${a.gold} 🪙 +${a.kp} 🔬 ${BR[a.branch][0]}` : ''}`) : `A helyes válasz: ${a.answer}`}</b>{a.x && <p>{a.x}</p>}</div>}</div>
          {a && <div className="row gap wrap"><button type="button" className="btn btn-primary" autoFocus disabled={wait} onClick={() => ask(q.kind)}>Következő</button><button type="button" className="btn" onClick={() => { setQ(null); setA(null); }}>Másik feladattípus</button></div>}</div>}
      <p className="small muted">Egy feladat egyszer ad teljes jutalmat. Rossz válaszért nincs levonás.</p></section>

    <section className="panel mt"><h2>Nagyobb feladatok a KorTérben</h2><p>Nyugodtan menj át ezekre: a világ közben is halad. A jutalom abba a világba érkezik, amelyet utoljára megnyitottál.</p><div className="bv-mas">{MAS.map(([to, ic, t, k, f]) => <Link key={to} to={to}><span aria-hidden="true">{ic}</span><b>{t}</b><small>+{R.learn[k][0]} 🪙 +{R.learn[k][1]} ⭐<br />{f}</small></Link>)}</div></section>

    <Essze st={st} tok={tok} id={id} reload={reload} />
    <section className="panel mt"><h2>Mire költheted?</h2><div className="bv-kolt"><div><b>⏩ Gyorsítás</b><p>8 🪙 és 2 🔬: egy legalább 4 körös munka negyedével hamarabb kész. A Település fülön, munkánként egyszer.</p></div><div><b>🪵 🪨 Vásárlás</b><p>5 🪙: 10 fa vagy 10 kő, körönként egyszer.</p><span className="row gap wrap">{[[2, '10 fa'], [3, '10 kő']].map(([r, t]) => <button key={r} type="button" className="btn btn-sm" disabled={busy || me.gold < 5 || me.buy_at === st.round} onClick={() => act('goldbuy', { r })}>{t}</button>)}</span></div><div><b>🏷️ Anyagkedvezmény</b><p>2 🔬: a következő ide tartozó épület 10%-kal olcsóbb.{me.disc && <> Most él: <b>{BR[me.disc][0]}</b>.</>}</p><span className="row gap wrap">{['gaz', 'ved', 'all', 'kul'].map((k) => <button key={k} type="button" className="btn btn-sm" disabled={busy || !!me.disc || me.kp[k] + me.kp.alt < 2} onClick={() => act('disc', { br: k })}>{BR[k][0]}</button>)}</span></div></div></section>
    <section className="panel mt"><h2>Kutatások</h2><p className="small muted">Egy kutatás egyben tudásjelvény. A játékosok közti határvitában nem ad előnyt.</p><div className="bv-techs">{['gaz', 'ved', 'all', 'kul'].map((k) => <div key={k}><h3>{BR[k][1]} {BR[k][0]}</h3>{Object.entries(R.tech).filter(([, t]) => t.br === k).sort((x, y) => x[1].c - y[1].c).map(([tid, t], i, arr) => { const van = me.tech.includes(tid); const elo = i === 0 || me.tech.includes(arr[i - 1][0]); const have = me.kp[k] + me.kp.alt; return <article key={tid} className={van ? 'van' : elo ? '' : 'zar'}><b>{van ? '✓ ' : ''}{t.n}</b><em>{t.e}</em><p>{t.d}</p>{!van && <button type="button" className="btn btn-sm" disabled={busy || !elo || have < t.c} onClick={() => act('tech', { id: tid })}>🔬 {Math.min(have, t.c)}/{t.c}{elo ? '' : ' · előbb az előző'}</button>}</article>; })}</div>)}</div></section>
  </div>;
}

function Keret({ st }) {
  const g = st.s.capg; const k = st.s.capk; const c = st.cap || [0, 0]; if (!g && !k) return <p className="small muted">Ebben a világban nincs jutalomkeret.</p>;
  return <div className="bv-keret">{[[c[0], g, '🪙'], [c[1], k, '🔬']].map(([v, m, i]) => <div key={i}><span>{i} {v}{m ? ` / ${m}` : ''}</span>{m > 0 && <i><u style={{ width: `${Math.min(100, (100 * v) / m)}%` }} /></i>}</div>)}<small>{st.s.rounds ? 'erre a játékra' : 'mai keret'}</small></div>;
}
function Essze({ st, tok, id, reload }) {
  const [cim, setCim] = useState(''); const [sz, setSz] = useState(''); const [b, setB] = useState(false);
  const kuld = async (e) => { e.preventDefault(); setB(true); try { await rpc('bv_essay_send', tok, { p_world: id, p_title: cim, p_body: sz }); toast('Beadva. A jutalom a tanár elfogadása után érkezik.', 'ok'); setCim(''); setSz(''); reload(); } catch (x) { toast(x.message, 'bad'); } finally { setB(false); } };
  return <section className="panel mt"><h2>Esszé beadása</h2><p>Írd meg az <Link to="/esszemuhely">Esszéműhelyben</Link>, és másold ide. +18 🪙 +6 ⭐ jár érte, amikor a tanár elfogadja.</p>
    <details><summary>Beadom</summary><form className="bv-form egy" onSubmit={kuld}><label>Cím<input className="input" value={cim} maxLength={120} required onChange={(e) => setCim(e.target.value)} /></label><label>Szöveg ({sz.trim().length} karakter, legalább 300)<textarea className="input" rows={8} maxLength={12000} value={sz} required onChange={(e) => setSz(e.target.value)} /></label><button type="submit" className="btn btn-primary" disabled={b || sz.trim().length < 300}>Beadás</button></form></details>
    {(st.essays || []).length > 0 && <ul className="bv-off-l">{st.essays.map((e, i) => <li key={i}><span><b>{e.title}</b> {e.note && <small className="muted">{e.note}</small>}</span><small>{{ pending: '⏳ Értékelésre vár', accepted: '✓ Elfogadva', returned: '↩ Javításra visszakaptad' }[e.state]}</small></li>)}</ul>}</section>;
}
