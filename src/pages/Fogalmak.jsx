// Fogalomfejtő (/fogalomfejto): fogalmak egyszerűen, és felismerésük új helyzetekben.
import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { shuffle } from '../data.js';
import { CONCEPTS, GROUPS, byId } from '../fogalmak/data.js';
import { EPOCHS } from '../folyamatok/data.js';
import { DEEP } from '../dontes/deep.js';
import { stable } from '../stable.js';
import { useSaved } from './Nyomozas.jsx';
import './mely.css';

const clean = (x) => { const ok = {}; CONCEPTS.forEach((c) => { const v = x?.ok?.[c.id]; if (Array.isArray(v)) ok[c.id] = [!!v[0], !!v[1]]; }); return { ok }; };
const useKnown = () => { const [s, put] = useSaved('fogalmak', clean, null); return [s.ok, (id, k) => { const v = [...(s.ok[id] || [false, false])]; if (v[k]) return; v[k] = true; put({ ok: { ...s.ok, [id]: v } }); }]; };
function Case({ c, k, onDone }) {
  const [a, setA] = useState(null); const opts = useMemo(() => stable([c.id, ...c.m], `${c.id}${k}`).map(([x]) => x), [c, k]);
  return (
    <section className="panel mt"><p className="ml-big">{c.h[k]}</p><h3>Melyik fogalom illik rá?</h3>
      <div className="sz-opts">{opts.map((id) => <button key={id} type="button" className={`sz-opt${a === id ? ' on' : ''}`} disabled={a === c.id} aria-pressed={a === id} onClick={() => { setA(id); if (id === c.id) onDone(a == null); }}>{a === id ? (id === c.id ? '✓' : '✗') : '○'} {byId[id].t}</button>)}</div>
      <div role="status">{a && (a === c.id ? <div className="feedback ok mt-s"><b>Igen: {c.t}.</b> {c.s}</div> : <div className="feedback bad mt-s"><b>{byId[a].t}</b> mást jelent: {byId[a].s} Olvasd el újra a helyzetet, és próbáld meg még egyszer!</div>)}</div></section>
  );
}
export default function Fogalmak() {
  const { id } = useParams(); const [sp] = useSearchParams(); const [known, mark] = useKnown();
  if (id === 'gyakorlas') return <Mix key={sp.get('cs') || 'm'} g={sp.get('cs')} mark={mark} />;
  const c = byId[id]; if (c) return <One key={id} c={c} known={known} mark={mark} />;
  const full = CONCEPTS.filter((x) => known[x.id]?.every(Boolean)).length;
  return (
    <div className="container page ny ml"><h1>💡 Fogalomfejtő</h1><p className="lead">Nem bemagolni kell: érteni. Minden fogalomhoz egyszerű magyarázat, ismérvek és két helyzet tartozik, amelyben fel kell ismerned.</p>
      <p>Felismert fogalmak: <b>{full}/{CONCEPTS.length}</b> · <Link to="/folyamatok">Nézd meg őket folyamatban: Nagy ívek</Link></p>
      <Link className="btn btn-primary" to="/fogalomfejto/gyakorlas">Vegyes gyakorlás (10 helyzet)</Link>
      {GROUPS.map(([g, ic, t]) => <section key={g} className="mt"><div className="row space wrap"><h2>{ic} {t}</h2><Link to={`/fogalomfejto/gyakorlas?cs=${g}`}>Gyakorlás ebből</Link></div>
        <div className="ml-cards">{CONCEPTS.filter((x) => x.g === g).map((x) => { const n = (known[x.id] || []).filter(Boolean).length; return <Link key={x.id} className="ml-card" to={`/fogalomfejto/${x.id}`}><b>{x.t}</b><span>{x.s}</span>{n > 0 && <em>{n === 2 ? '✓ Felismered' : '1/2 helyzet'}</em>}</Link>; })}</div></section>)}
    </div>
  );
}
function One({ c, known, mark }) {
  const eps = EPOCHS.filter((e) => e.k.includes(c.id)); const sims = DEEP.filter((d) => d.k.includes(c.id)); const g = GROUPS.find((x) => x[0] === c.g);
  const list = CONCEPTS.filter((x) => x.g === c.g); const next = list[(list.indexOf(c) + 1) % list.length];
  return (
    <div className="container page ny ml"><p className="small"><Link to="/fogalomfejto">← Fogalomfejtő</Link> · {g[1]} {g[2]}</p><h1>{c.t}</h1><p className="ml-big">{c.s}</p>
      <h2>Erről ismered fel</h2><ul>{c.j.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="ml-warn"><b>Ne keverd!</b> {c.n}</p><div className="ml-chips">{c.m.map((m) => <Link key={m} to={`/fogalomfejto/${m}`}>{byId[m].t}</Link>)}</div>
      <h2 className="mt">Felismered helyzetben is?</h2>{[0, 1].map((k) => <Case key={k} c={c} k={k} onDone={() => mark(c.id, k)} />)}
      {known[c.id]?.every(Boolean) && <p className="feedback ok mt">Mindkét helyzetben felismerted.</p>}
      {(eps.length > 0 || sims.length > 0) && <><h2 className="mt">Hol találkozol vele?</h2><div className="ml-chips">{eps.map((e) => <Link key={e.id} to={`/folyamatok?nezet=korszak&kor=${e.id}`}>🕰️ {e.t}</Link>)}{sims.map((d) => <Link key={d.id} to={`/dontes/${d.id}`}>🏛️ {d.title}</Link>)}</div></>}
      <p className="mt"><Link className="btn" to={`/fogalomfejto/${next.id}`}>Következő: {next.t} →</Link></p></div>
  );
}
function Mix({ g, mark }) {
  const mk = () => shuffle(CONCEPTS.filter((c) => !g || c.g === g).flatMap((c) => [[c, 0], [c, 1]])).slice(0, 10);
  const [q, setQ] = useState(mk); const [i, setI] = useState(0); const [ok, setOk] = useState(0); const [done, setDone] = useState(false); const [bad, setBad] = useState([]);
  const step = (first) => { const [c, k] = q[i]; mark(c.id, k); if (first) setOk(ok + 1); else setBad([...bad, c]); setDone(true); };
  const name = GROUPS.find((x) => x[0] === g)?.[2] || 'Vegyes gyakorlás';
  if (i >= q.length) return <div className="container page ny ml"><h1>{ok}/{q.length} elsőre</h1>{bad.length > 0 && <><p>Ezeket érdemes újra elolvasnod:</p><div className="ml-chips">{[...new Set(bad)].map((c) => <Link key={c.id} to={`/fogalomfejto/${c.id}`}>{c.t}</Link>)}</div></>}<div className="row gap wrap mt"><button type="button" className="btn btn-primary" onClick={() => { setQ(mk()); setI(0); setOk(0); setBad([]); setDone(false); }}>Új tíz helyzet</button><Link className="btn" to="/fogalomfejto">Fogalmak</Link></div></div>;
  const [c, k] = q[i];
  return <div className="container page ny ml"><p className="small"><Link to="/fogalomfejto">← Fogalomfejtő</Link></p><h1>{name}</h1><p className="muted">{i + 1}/{q.length}</p><Case key={`${c.id}${k}`} c={c} k={k} onDone={step} /><button type="button" className="btn btn-primary mt" disabled={!done} onClick={() => { setI(i + 1); setDone(false); }}>Tovább</button></div>;
}
