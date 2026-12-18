// Birodalom: választóoldal (/birodalom), történelmi kampányok (/birodalom/kampany/:id), rövid szcenáriók (/birodalom/szcenario/:id).
// A szabad építés változatlanul a /birodalom/szabad útvonalon él.
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useHero, toast } from '../hero.jsx';
import { useAllowed } from '../subject.jsx';
import { TaskView, useDialog } from '../escape/Player.jsx';
import { checkTask, ready } from '../escape/check.js';
import { mixOptions } from '../missions/rules.js';
import { CAMPAIGNS } from '../kampany/campaigns.js';
import { SCENARIOS } from '../kampany/scenarios.js';
import * as E from '../kampany/engine.js';
import './kampany.css';

const IMG = './assets/korter/'; const spr = (a) => `${IMG}jatek/${a}.webp`;
const useWho = () => useAuth().student?.memberId || 'vendeg';
// jutalom: a szerver hivatkozásonként egyszer fizet, ezért az ismétlés nem gyűjthető
const usePay = () => { const h = useHero(); return (ref) => { if (h?.avatar) h.earn('birodalom', ref, null, 'a feldolgozott forrásért 🏛️'); }; };

// ---------- választó ----------
export function BirodalomHome() {
  const { student, isTeacher } = useAuth(); const who = useWho(); const hist = useAllowed().includes('tortenelem');
  return (
    <div className="container page ka">
      <h1>👑 Trónra fel!</h1>
      <p className="lead">Építs szabadon, vagy járj végig egy valódi történelmi korszakot.</p>
      <Link to="/birodalom/szabad" className="ka-free"><span><b>{student ? 'Saját birodalmam' : isTeacher ? 'Az osztályok birodalmai' : 'Szabad építés'}</b><small>{student || !isTeacher ? 'Szabad építés négy világban: folyóparti város, maja, inka és azték település.' : 'A diákok birodalmainak áttekintése.'}</small></span><em>Megnyitás →</em></Link>
      {hist && <>
        <h2 className="mt">Történelmi kampányok</h2>
        <p className="muted">Három fejezet, forrásfeladatok, építkezés és döntések. 20–40 perc, bármikor folytatható.</p>
        <div className="ka-cards">{CAMPAIGNS.map((c) => { const s = E.load(who, c); const st = s && E.stats(c, s); return (
          <Link key={c.id} to={`/birodalom/kampany/${c.id}`} className="ka-card"><img src={`${IMG}birodalom/${c.image}`} alt="" loading="lazy" /><span><small>{c.date}</small><b>{c.title}</b><span className="muted small">{c.role}</span><em>{!s ? 'Indítás' : s.finished ? '✓ Teljesítve' : `Folytatás: ${s.phase + 1}. fejezet, ${st.done}/${st.total} helyszín`} →</em></span></Link>); })}</div>
        <h2 className="mt">Rövid szcenáriók</h2>
        <p className="muted">Négy állomás és egy döntés. Egy-egy téma 10–15 perc.</p>
        <div className="ka-cards small">{SCENARIOS.map((x) => { const s = E.loadScen(who, x.id); return (
          <Link key={x.id} to={`/birodalom/szcenario/${x.id}`} className="ka-card"><img src={IMG + x.image} alt="" loading="lazy" /><span><small>{x.date}{x.sensitive ? ' · dokumentáló modul' : ''}</small><b>{x.title}</b><em>{s.choice != null ? '✓ Feldolgozva' : s.done.length ? `Folytatás: ${s.done.length}/4` : 'Indítás'} →</em></span></Link>); })}</div>
        <p className="small muted">A képek mai illusztrációk, nem korabeli források.</p>
      </>}
    </div>
  );
}

// ---------- közös feladatablak ----------
function Modal({ title, onClose, children }) {
  const ref = useDialog(title, onClose);
  return <div className="sz-modal-back" onClick={(e) => e.target === e.currentTarget && onClose()}><div ref={ref} tabIndex={-1} className="sz-modal" role="dialog" aria-modal="true" aria-label={title}><div className="row space center-v"><h2>{title}</h2><button type="button" className="btn btn-sm" aria-label="Bezárás" onClick={onClose}>✕</button></div>{children}</div></div>;
}
function Task({ task, onSolved, onClose, label = 'Vissza' }) {
  const [t] = useState(() => mixOptions(task)); const [ans, setAns] = useState(null); const [bad, setBad] = useState(null); const [tries, setTries] = useState(0); const [ok, setOk] = useState(false);
  const check = () => { const r = checkTask(t, ans); setTries(tries + 1); if (r.ok) { setBad(null); setOk(true); onSolved(tries === 0); } else setBad(r.bad); };
  const hint = t.type === 'order' ? 'Keresd meg előbb a legkorábbi és a legkésőbbi eseményt!' : t.type === 'choice' ? 'Olvasd el újra a leírást, és figyelj az időrendre!' : 'Kezdd azzal, amiben a legbiztosabb vagy!';
  return (
    <div className="ka-task"><p className="sz-prompt">{t.prompt}</p>
      <TaskView task={t} ans={ans} setAns={(v) => { setAns(v); setBad(null); }} solved={ok} clues={[]} />
      <div role="status">{bad != null && <div className="feedback bad mt-s">{t.type === 'choice' ? 'Nem ez a helyes válasz.' : `${bad} elem nincs a helyén.`} {hint}</div>}{ok && <div className="feedback ok mt-s"><b>Helyes!</b> {t.explain}</div>}</div>
      <div className="row gap mt">{ok ? <button type="button" className="btn btn-primary" onClick={onClose}>{label}</button> : <button type="button" className="btn btn-primary" disabled={!ready(t, ans)} onClick={check}>Ellenőrzés</button>}</div>
    </div>
  );
}

// ---------- kampány ----------
export function CampaignPage() {
  const { id } = useParams(); const who = useWho(); const c = CAMPAIGNS.find((x) => x.id === id);
  if (!c) return <div className="container page"><p>Nincs ilyen kampány.</p><Link className="btn" to="/birodalom">← Birodalom</Link></div>;
  return <Campaign key={`${who}:${id}`} c={c} who={who} />;
}
const PINS = [[27, 45], [73, 66]];
const pos = (c, l) => { const [a, b, x, y] = c.bounds; return [10 + (80 * (l.lon - x)) / (y - x), 14 + (68 * (b - l.lat)) / (b - a)]; };
// tájékozódási segítség: a két folyó hozzávetőleges mai futása [szélesség, hosszúság]
const RIVERS = [['Duna', [[48.2, 16.4], [48.14, 17.11], [47.74, 18.12], [47.8, 18.74], [47.79, 18.97], [47.8, 19.12], [47.5, 19.05], [46.62, 18.87], [46.18, 18.93], [45.85, 18.83], [45.35, 19], [45.25, 19.85], [44.83, 20.45]], [47, 18.93]],
  ['Tisza', [[48.0, 23.7], [48.13, 22.33], [48.42, 22.17], [48.12, 21.42], [47.65, 20.7], [47.17, 20.2], [46.71, 20.14], [46.25, 20.15], [45.6, 20.15], [45.15, 20.28]], [47.0, 20.17]]];
const Rivers = ({ c }) => <svg className="ka-riv" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{RIVERS.map(([n, l]) => <polyline key={n} points={l.map(([lat, lon]) => pos(c, { lat, lon }).join(',')).join(' ')} vectorEffect="non-scaling-stroke" />)}</svg>;
const Cost = ({ c, a, sign = '', none = '' }) => { const l = a.map((v, i) => (v ? <span key={i} className="ka-cost" title={c.resources[i][1]}>{c.resources[i][0]} {sign}{v}<span className="ka-sr"> {c.resources[i][1]}</span></span> : null)).filter(Boolean); return l.length ? <>{l}</> : none; };

function Campaign({ c, who }) {
  const pay = usePay();
  const [s, setS] = useState(() => E.load(who, c) || E.fresh(c)); const [open, setOpen] = useState(null); const [geo, setGeo] = useState(false); const [msg, setMsg] = useState(''); const [lost, setLost] = useState(false);
  const top = useRef(null);
  const run = (r) => { setMsg(r.msg); if (r.ok) { setS(r.s); setLost(!E.save(who, c.id, r.s)); } return r.ok; };
  const ph = c.phases[s.phase]; const inc = E.income(c, s); const ck = E.checks(c, s); const all = ck.every((x) => x.ok); const loc = open && E.allLocs(c).find((l) => l.id === open);
  const past = E.allLocs(c).filter((l) => s.done.includes(l.id) && !ph.locations.includes(l));
  const dec = s.decisions[s.phase]; const D = ph.decision;
  const next = () => { if (run(E.advance(c, s))) top.current?.focus(); };
  const reset = () => { if (confirm('Elölről kezded ezt a kampányt? A benne elért haladásod törlődik, a többi megmarad.')) { const n = E.fresh(c); setS(n); setLost(!E.save(who, c.id, n)); setMsg('Új kampány indult.'); } };
  return (
    <div className="container page ka">
      <p className="small"><Link to="/birodalom">← Birodalom</Link></p>
      <h1 ref={top} tabIndex={-1}>{c.title}</h1><p className="muted">{c.date} · {c.role}</p>
      {s.turn === 1 && !s.done.length && <p>{c.intro}</p>}
      {lost && <div className="notice error" role="alert">A böngésző nem engedi a mentést. Játszhatsz tovább, de az oldal bezárásakor elvész a haladásod.</div>}
      <ol className="ka-line">{c.phases.map((p, i) => <li key={p.title} className={i === s.phase && !s.finished ? 'now' : i < s.phase || s.finished ? 'ok' : ''} aria-current={i === s.phase && !s.finished ? 'step' : undefined}><small>{i < s.phase || s.finished ? '✓ ' : ''}{p.date}</small><b>{p.title}</b></li>)}</ol>
      {s.finished ? <Summary c={c} s={s} reset={reset} /> : <>
        <div className="ka-res" role="group" aria-label="Erőforrások">
          {c.resources.map(([ic, n], i) => <div key={n}><span aria-hidden="true">{ic}</span><span><small>{n}</small><b>{s.res[i]}</b> <small>+{inc[i]}/kör</small></span></div>)}
          <div><span aria-hidden="true">🤝</span><span><small>{c.trust}</small><b>{s.trust}</b> <small>/100</small></span></div>
          <button type="button" className="btn btn-primary" onClick={() => run(E.turn(c, s))}>{s.turn}. kör lezárása</button>
        </div>
        <p role="status" className="ka-msg">{msg}</p>
        <div className="ka-main">
          <div>
            <div className={`ka-board${geo ? ' geo' : ''}`} style={geo ? undefined : { backgroundImage: `url(${IMG}birodalom/${c.image})` }}>
              {geo && <><Rivers c={c} />{RIVERS.map(([n, , [lat, lon]]) => { const [x, y] = pos(c, { lat, lon }); return <i key={n} className="ka-rn" style={{ left: `${x}%`, top: `${y}%` }}>{n}</i>; })}</>}
              {geo && past.map((l) => { const [x, y] = pos(c, l); return <span key={l.id} className="ka-dot" style={{ left: `${x}%`, top: `${y}%` }}><small>{l.name}</small></span>; })}
              {ph.locations.map((l, j) => { const [x, y] = geo ? pos(c, l) : PINS[j]; const pr = ph.projects.find((p) => p.loc === l.id && s.projects[p.id]); const q = pr && s.projects[pr.id]; return (
                <button key={l.id} type="button" className={`ka-pin${s.done.includes(l.id) ? ' done' : ''}${geo && j ? ' below' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setOpen(l.id)}>
                  {!geo && <img src={spr(q?.done ? pr.art : l.art)} alt="" />}<span>{q && !q.done ? `🔨 ${q.left} ` : s.done.includes(l.id) ? '✓ ' : ''}{l.name}</span></button>); })}
            </div>
            <div className="row space center-v wrap gap mt-s"><p className="small muted ka-cap">{geo ? 'Vázlat a helyszínek mai koordinátáival, a Duna és a Tisza hozzávetőleges mai futásával. Korabeli határokat nem mutat.' : 'A terepasztal a korszak illusztrációja, nem térkép.'}</p><button type="button" className="btn btn-sm" aria-pressed={geo} onClick={() => setGeo(!geo)}>{geo ? '🏞️ Terepasztal' : '🗺️ Térképvázlat'}</button></div>
            <section className="panel mt"><h2>{ph.title}</h2><p>{ph.brief}</p>
              <div className="ka-locs">{ph.locations.map((l) => <button key={l.id} type="button" className="ka-loc" onClick={() => setOpen(l.id)}><img src={spr(l.art)} alt="" /><span><b>{l.name}</b><small>{s.done.includes(l.id) ? '✓ Feldolgozva, ismételhető' : 'Forrás és feladat'}</small></span></button>)}</div></section>
            <section className="panel mt"><h2>Projektek</h2>
              {ph.projects.map((p) => { const why = E.buildBlock(c, s, p); const q = s.projects[p.id]; return (
                <div key={p.id} className="ka-proj"><img src={spr(p.art)} alt="" /><div><b>{p.name}</b> <small className="muted">{p.required ? 'kötelező' : 'választható'}</small><p className="small">{p.desc}</p>
                  <p className="small">Ára: <Cost c={c} a={p.cost} /> · {p.turns} kör{p.effect.some(Boolean) && <> · elkészülve: <Cost c={c} a={p.effect} sign="+" /></>}{p.bonus.some(Boolean) && <> · körönként: <Cost c={c} a={p.bonus} sign="+" /></>}</p>{why && <p className="small ka-why">{why}</p>}</div>
                  {!q && <button type="button" className="btn btn-sm" disabled={!!why} aria-label={`Építés: ${p.name}`} onClick={() => run(E.build(c, s, p.id))}>Építés</button>}</div>); })}</section>
            <section className="panel mt"><h2>Tanácsi döntés: {D.title}</h2><p>{D.prompt}</p>
              <div className="ka-opts">{D.options.map((o, i) => { const why = dec === undefined ? E.decideBlock(c, s, i) : ''; return (
                <div key={o.label} className={`ka-opt${dec === i ? ' on' : ''}`}><b>{dec === i ? '✓ ' : ''}{o.label}</b><p className="small">{o.desc}</p><p className="small">Ára: <Cost c={c} a={o.cost} none="nincs" /><br />Hatása: <Cost c={c} a={o.gain} sign="+" /> 🤝 {o.trust > 0 ? '+' : '−'}{Math.abs(o.trust)}</p>
                  {why && <p className="small ka-why">{why}</p>}{dec === undefined && <button type="button" className="btn btn-sm" disabled={!!why} aria-label={`Ezt választom: ${o.label}`} onClick={() => run(E.decide(c, s, i))}>Ezt választom</button>}</div>); })}</div>
              {dec !== undefined && <div className="ka-real"><b>Ami valóban történt</b><p>{D.history}</p></div>}</section>
          </div>
          <aside className="panel ka-side"><h2>A fejezet céljai</h2><ul>{ck.map((x) => <li key={x.label} className={x.ok ? 'ok' : ''}><span aria-hidden="true">{x.ok ? '✓' : '○'}</span> {x.label}<span className="ka-sr">{x.ok ? ': kész' : ': hátravan'}</span></li>)}</ul>
            <button type="button" className="btn btn-primary" disabled={!all} onClick={next}>{s.phase < 2 ? 'Következő fejezet' : 'Kampány lezárása'}</button>
            <p className="small muted">Ha kevés az erőforrásod, zárd le a kört: mindig érkezik bevétel.</p>
            <details><summary>Krónika</summary><ul className="small">{[...s.log].reverse().map((l, i) => <li key={s.log.length - i}>{l.turn}. kör: {l.text}</li>)}</ul></details>
            <button type="button" className="btn btn-sm btn-ghost" onClick={reset}>Újrakezdés</button></aside>
        </div></>}
      {loc && <Modal title={loc.name} onClose={() => setOpen(null)}><p>{loc.desc}</p><Task key={loc.id} task={loc.task} onClose={() => setOpen(null)} label="Vissza a terepasztalhoz" onSolved={(first) => { const had = s.done.includes(loc.id); if (run(E.completeTask(c, s, loc.id, first)) && !had) pay(`kampany:${c.id}:${loc.id}`); }} /></Modal>}
    </div>
  );
}
function Summary({ c, s, reset }) {
  const st = E.stats(c, s);
  return (
    <section><div className="feedback ok" role="status"><b>Végigértél a kampányon, {s.turn} kör alatt.</b></div>
      <div className="ka-stat">{[['Helyszínek', `${st.done}/${st.total}`], ['Elsőre helyes', `${st.first}/${st.total}`], ['Projektek', `${st.builds}/${st.totalBuilds}`], [c.trust, `${s.trust}/100`]].map(([a, b]) => <div key={a}><b>{b}</b><small>{a}</small></div>)}</div>
      <h2>Mit tanultál?</h2>
      {c.phases.map((p, i) => <div key={p.title} className="panel mt-s"><h3>{p.title}</h3>{p.locations.map((l) => <p key={l.id}><b>{l.name}:</b> {l.task.explain}</p>)}<p><b>Döntésed:</b> {p.decision.options[s.decisions[i]].label}. {p.decision.options[s.decisions[i]].desc}</p><div className="ka-real"><b>Ami valóban történt</b><p>{p.decision.history}</p></div></div>)}
      <div className="row gap wrap mt"><Link className="btn btn-primary" to="/birodalom">Másik kampány</Link><button type="button" className="btn" onClick={reset}>↻ Újra, más döntésekkel</button></div></section>
  );
}

// ---------- rövid szcenárió ----------
export function ScenarioPage() {
  const { id } = useParams(); const who = useWho(); const x = SCENARIOS.find((y) => y.id === id);
  if (!x) return <div className="container page"><p>Nincs ilyen szcenárió.</p><Link className="btn" to="/birodalom">← Birodalom</Link></div>;
  return <Scenario key={`${who}:${id}`} x={x} who={who} />;
}
function Scenario({ x, who }) {
  const pay = usePay(); const [s, setS] = useState(() => E.loadScen(who, x.id)); const [open, setOpen] = useState(null); const [lost, setLost] = useState(false);
  const put = (n) => { setS(n); setLost(!E.save(who, `rovid-${x.id}`, n)); };
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const n = open != null && x.nodes[open]; const all = s.done.length === 4;
  const solved = (first) => { if (s.done.includes(open)) return; put({ ...s, done: [...s.done, open], first: first ? [...s.first, open] : s.first }); if (!x.sensitive) pay(`szcenario:${x.id}:${open}`); };
  return (
    <div className="container page ka">
      <p className="small"><Link to="/birodalom">← Birodalom</Link></p><h1>{x.title}</h1><p className="muted">{x.date}</p>
      <div className="ka-cover" style={{ backgroundImage: `url(${IMG}${x.image})` }} role="img" aria-label="Illusztráció a korszakhoz" /><p className="mt-s">{x.intro}</p>
      {lost && <div className="notice error" role="alert">A böngésző nem engedi a mentést, ezért az oldal bezárásakor elvész a haladásod.</div>}
      <p className="small"><b>{s.done.length}/4 állomás kész</b></p>
      <div className="ka-locs">{x.nodes.map((y, i) => <button key={y.name} type="button" className="ka-loc" onClick={() => setOpen(i)}>{!x.sensitive && <img src={spr(y.art)} alt="" />}<span><b>{y.name}</b><small>{s.done.includes(i) ? '✓ Feldolgozva' : y.desc}</small></span></button>)}</div>
      <section className="panel mt"><h2>{x.decision.title}</h2>{!all ? <p className="muted">A négy állomás után nyílik meg.</p> : <><p>{x.decision.prompt}</p>
        <div className="ka-opts">{x.decision.options.map((o, i) => <div key={o.label} className={`ka-opt${s.choice === i ? ' on' : ''}`}><b>{s.choice === i ? '✓ ' : ''}{o.label}</b>{s.choice === i && <p className="small">{o.desc}</p>}{s.choice !== i && <button type="button" className="btn btn-sm" aria-label={`Ezt választom: ${o.label}`} onClick={() => put({ ...s, choice: i })}>{s.choice == null ? 'Ezt választom' : 'Inkább ezt'}</button>}</div>)}</div>
        {s.choice != null && <div className="ka-real" role="status"><b>Történelmi háttér</b><p>{x.decision.history}</p></div>}</>}</section>
      {s.choice != null && <section className="panel mt"><h2>Mit tanultál?</h2>{x.nodes.map((y) => <p key={y.name}><b>{y.name}:</b> {y.task.explain}</p>)}<div className="row gap wrap"><Link className="btn btn-primary" to="/birodalom">Másik téma</Link><button type="button" className="btn" onClick={() => put(E.cleanScen(null))}>↻ Újra</button></div></section>}
      {n && <Modal title={n.name} onClose={() => setOpen(null)}><p>{n.desc}</p><Task key={open} task={n.task} onSolved={solved} onClose={() => setOpen(null)} /></Modal>}
    </div>
  );
}
