// Birodalom: választóoldal (/birodalom), történelmi kampányok (/birodalom/kampany/:id), rövid szcenáriók (/birodalom/szcenario/:id).
// A szabad építés változatlanul a /birodalom/szabad útvonalon él.
import { kerdez } from '../kerdez.js';
import TudasProba from '../games/TudasProba.jsx';
import { MenetKeret, MenetVege, useMenetCtx } from '../games/Menet.jsx';
import { feladatBej } from '../games/tudas.js';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useHero, toast } from '../hero.jsx';
import { useAllowed } from '../subject.jsx';
import { TaskView, useDialog } from '../escape/Player.jsx';
import { checkTask, ready } from '../escape/check.js';
import { mixOptions } from '../missions/rules.js';
import { CAMPAIGNS } from '../kampany/campaigns.js';
import { SCENARIOS } from '../kampany/scenarios.js';
import * as E from '../kampany/engine.js';
import { ERAS, VOICES } from '../kampany/korok.js';
import { BUILDINGS, PEOPLE, building, person } from '../kampany/tar.js';
import { byId } from '../fogalmak/data.js';
import './kampany.css';

const IMG = './assets/korter/'; const spr = (a) => (a.startsWith('epulet/') ? `${IMG}birodalom/${a}.webp` : `${IMG}jatek/${a}.webp`); const fig = (id) => `${IMG}birodalom/szereplo/${id}.webp`;
const picOf = (a) => (a.startsWith('epulet/') ? building[a.slice(7)] : null);
const useWho = () => { const s = useAuth().student; return s && !s.potlek ? s.memberId : 'vendeg'; };
// jutalom: a szerver hivatkozásonként egyszer fizet, ezért az ismétlés nem gyűjthető
const usePay = () => { const h = useHero(); return (ref) => { if (h?.avatar) h.earn('birodalom', ref, null, 'a feldolgozott forrásért 🏛️'); }; };

// ---------- választó ----------
export function BirodalomHome() {
  const { student, isTeacher } = useAuth(); const who = useWho(); const hist = useAllowed().includes('tortenelem');
  return (
    <div className="container page ka">
      <h1>👑 Trónra fel!</h1>
      <p className="lead">Építs szabadon, vagy járj végig egy valódi történelmi korszakot.</p>
      {hist && <Link to="/birodalom/vilagok" className="ka-free"><span><b>🏰 Közös Birodalom – új!</b><small>Egyedül a gép ellen vagy az osztállyal egy térképen (2–32 játékos). A településed akkor is fejlődik, amíg tanulsz.</small></span><em>Belépés →</em></Link>}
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
        <Link to="/birodalom/tar" className="ka-free mt"><span><b>Épülettár és szereplőtár</b><small>{BUILDINGS.length} épület és emlékhely, {PEOPLE.length} szereplő, közösség és életmódkép magyarázattal.</small></span><em>Megnyitás →</em></Link>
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
// a menet hibái és pontjai a kampány vagy a szcenárió végén
function Zaro() { const menet = useMenetCtx(); return menet?.log.length ? <section className="panel mt"><MenetVege menet={menet} /></section> : null; }
function Task({ task, onSolved, onClose, label = 'Vissza' }) {
  const [t] = useState(() => mixOptions(task)); const [ans, setAns] = useState(null); const [bad, setBad] = useState(null); const [tries, setTries] = useState(0); const [ok, setOk] = useState(false);
  const menet = useMenetCtx();
  const check = () => { const r = checkTask(t, ans); if (!tries) menet?.jegyezd(r.ok, feladatBej('birodalom', t, t.explain, '')); setTries(tries + 1); if (r.ok) { setBad(null); setOk(true); onSolved(tries === 0); } else setBad(r.bad); };
  const hint = t.type === 'order' ? 'Keresd meg előbb a legkorábbi és a legkésőbbi eseményt!' : t.type === 'choice' ? 'Olvasd el újra a leírást, és figyelj az időrendre!' : 'Kezdd azzal, amiben a legbiztosabb vagy!';
  return (
    <div className="ka-task"><p className="sz-prompt">{t.prompt}</p>
      <TaskView task={t} ans={ans} setAns={(v) => { setAns(v); setBad(null); }} solved={ok} clues={[]} />
      <div role="status">{bad != null && <div className="feedback bad mt-s">{t.type === 'choice' ? 'Nem ez a helyes válasz.' : `${bad} elem nincs a helyén.`} {hint}</div>}{ok && <div className="feedback ok mt-s"><b>Helyes!</b> {t.explain}</div>}</div>
      <div className="row gap mt">{ok ? <button type="button" className="btn btn-primary" onClick={onClose}>{label}</button> : <button type="button" className="btn btn-primary" disabled={!ready(t, ans)} onClick={check}>Ellenőrzés</button>}</div>
    </div>
  );
}

// ---------- közös elemek: térkép, megszólalók, szereplők, korszakpróba ----------
// számozott tűk a valódi koordinátán; a szám szükség esetén félrecsúszik, vonal köti a ponthoz
function EraMap({ id, pins, labels = true }) {
  const e = ERAS[id]; const at = E.place(e.b, pins.map((p) => p.at));
  return (
    <div className="ka-map"><img src={`${IMG}birodalom/terkep/map_${id}.webp`} alt="" />
      {labels && e.labels.map(([la, lo, t]) => <i key={t} className="ka-ml" style={{ left: `${((lo - e.b[2]) / (e.b[3] - e.b[2])) * 100}%`, top: `${((e.b[1] - la) / (e.b[1] - e.b[0])) * 100}%` }}>{t}</i>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{at.map((a, i) => <line key={i} x1={a.x} y1={a.y} x2={a.bx} y2={a.by} vectorEffect="non-scaling-stroke" />)}</svg>
      {at.map((a, i) => <span key={i} className="ka-md" style={{ left: `${a.x}%`, top: `${a.y}%` }} aria-hidden="true" />)}
      {pins.map((p, i) => (p.on ? <button key={p.name + i} type="button" className={`ka-mp${p.done ? ' done' : ''}`} style={{ left: `${at[i].bx}%`, top: `${at[i].by}%` }} aria-label={`${p.n}. ${p.name}${p.done ? ', feldolgozva' : ''}`} title={p.name} onClick={p.on}>{p.done ? '✓' : p.n}</button>
        : <span key={p.name + i} className="ka-mp old" style={{ left: `${at[i].bx}%`, top: `${at[i].by}%` }} title={p.name}>✓</span>))}
    </div>
  );
}
const MapNote = ({ id }) => <p className="small muted ka-cap">{ERAS[id].city ? 'Vázlat a Duna és a helyszínek mai koordinátáival.' : 'Mai partvonal, folyók és domborzat (Natural Earth). Korabeli határokat szándékosan nem mutat; a feliratok csak tájékoztatnak.'}</p>;
const PicNote = ({ art }) => { const b = picOf(art); return b ? <details className="ka-pic"><summary>Mit látsz a képen?</summary><Building id={b.id} /></details> : null; };
function Say({ list }) {
  if (!list?.length) return null;
  return <div className="ka-say"><h3>Hallgasd meg az érintetteket!</h3><ul>{list.map(([n, f, t]) => <li key={n}>{f ? <img src={fig(f)} alt="" loading="lazy" /> : <span aria-hidden="true" className="ka-nof">💬</span>}<p><b>{n}</b>„{t}”</p></li>)}</ul><p className="small muted">Kitalált megszólalások a korszak valós érdekei alapján.</p></div>;
}
function Figure({ id, onClose }) { const p = person[id]; return <Modal title={p.name} onClose={onClose}><div className="ka-fig"><img src={fig(id)} alt="" /><div><p className="muted">{p.cat} · {p.date}</p><p>{p.text}</p><p className="small muted">{p.portrait ? 'Értelmezett illusztráció, nem hiteles portré.' : 'Típust bemutató illusztráció: a csoport tagjai a valóságban sokfélék voltak.'}</p></div></div></Modal>; }
function Building({ id }) { const b = building[id]; return <div className="ka-fig wide"><img src={spr(`epulet/${id}`)} alt="" /><div><p className="muted">{b.date} · {b.kind}</p><p>{b.description}</p>{b.url && <p className="small">Háttér: <a href={b.url} target="_blank" rel="noreferrer">{b.source}</a></p>}</div></div>; }
function Era({ id, soc, onSoc }) {
  const e = ERAS[id]; const [who, setWho] = useState(null); const [t, setT] = useState(null);
  const tasks = [{ type: 'match', prompt: 'Kinek vagy minek mi volt a szerepe?', pairs: e.str, explain: e.gov }, { type: 'choice', prompt: e.q[0], options: e.q[1], answer: 0, explain: e.q[2] }];
  return (
    <section className="panel mt"><h2>Hatalom és társadalom</h2><p>{e.gov}</p>
      {e.who.length > 0 && <div className="ka-who">{e.who.map((w) => <button key={w} type="button" onClick={() => setWho(w)}><img src={fig(w)} alt="" loading="lazy" /><span>{person[w].name}</span></button>)}</div>}
      <div className="row gap wrap mt-s">{['Szerepek párosítása', 'Korszakkérdés'].map((n, i) => <button key={n} type="button" className="btn btn-sm" onClick={() => setT(i)}>{soc.includes(i) ? '✓ ' : ''}{n}</button>)}</div>
      <p className="small mt-s">Fogalmak: {e.k.map((k, i) => <span key={k}>{i > 0 && ', '}<Link to={`/fogalomfejto/${k}`}>{byId[k].t}</Link></span>)} · <Link to={`/folyamatok?nezet=korszak&kor=${e.epoch}`}>A korszak a Nagy íveken</Link>{e.sim && <> · <Link to={`/dontes/${e.sim[0]}`}>Döntési szimulátor: {e.sim[1]}</Link></>}</p>
      {who && <Figure id={who} onClose={() => setWho(null)} />}
      {t != null && <Modal title={t ? 'Korszakkérdés' : 'Szerepek párosítása'} onClose={() => setT(null)}><Task key={t} task={tasks[t]} onClose={() => setT(null)} onSolved={() => onSoc(t)} /></Modal>}
    </section>
  );
}
function Reflect({ q, value, onChange, sample }) {
  const [show, setShow] = useState(false);
  return <div className="ka-ref"><label htmlFor="ka-w"><b>Fogalmazd meg 2–3 mondatban:</b> {q}</label><textarea id="ka-w" rows={4} maxLength={1200} value={value} onChange={(e) => onChange(e.target.value)} /><p className="small muted">Csak ezen az eszközön marad meg, senki sem osztályozza.</p>{sample && value.trim().length >= 40 && (show ? <div className="ka-real"><b>Összevetéshez</b><p>{sample}</p></div> : <button type="button" className="btn btn-sm" onClick={() => setShow(true)}>Mutasd az összevetést!</button>)}</div>;
}

// ---------- kampány ----------
export function CampaignPage() {
  const { id } = useParams(); const who = useWho(); const c = CAMPAIGNS.find((x) => x.id === id);
  if (!c) return <div className="container page"><p>Nincs ilyen kampány.</p><Link className="btn" to="/birodalom">← Birodalom</Link></div>;
  return <MenetKeret jatek="birodalom" key={`${who}:${id}`}><Campaign c={c} who={who} /></MenetKeret>;
}
const PINS = [[27, 45], [73, 66]];
const Cost = ({ c, a, sign = '', none = '' }) => { const l = a.map((v, i) => (v ? <span key={i} className="ka-cost" title={c.resources[i][1]}>{c.resources[i][0]} {sign}{v}<span className="ka-sr"> {c.resources[i][1]}</span></span> : null)).filter(Boolean); return l.length ? <>{l}</> : none; };

function Campaign({ c, who }) {
  const pay = usePay();
  const [s, setS] = useState(() => E.load(who, c) || E.fresh(c)); const [open, setOpen] = useState(null); const [geo, setGeo] = useState(true); const [msg, setMsg] = useState(''); const [lost, setLost] = useState(false);
  const top = useRef(null);
  const run = (r) => { setMsg(r.msg); if (r.ok) { setS(r.s); setLost(!E.save(who, c.id, r.s)); } return r.ok; };
  const ph = c.phases[s.phase]; const inc = E.income(c, s); const ck = E.checks(c, s); const all = ck.every((x) => x.ok); const loc = open && E.allLocs(c).find((l) => l.id === open);
  const past = E.allLocs(c).filter((l) => s.done.includes(l.id) && !ph.locations.includes(l));
  const dec = s.decisions[s.phase]; const D = ph.decision;
  const next = () => { if (run(E.advance(c, s))) top.current?.focus(); };
  const reset = async () => { if ((await kerdez('Elölről kezded ezt a kampányt? A benne elért haladásod törlődik, a többi megmarad.'))) { const n = E.fresh(c); setS(n); setLost(!E.save(who, c.id, n)); setMsg('Új kampány indult.'); } };
  return (
    <div className="container page ka">
      <p className="small"><Link to="/birodalom">← Birodalom</Link></p>
      <h1 ref={top} tabIndex={-1}>{c.title}</h1><p className="muted">{c.date} · {c.role}</p>
      {s.turn === 1 && !s.done.length && <p>{c.intro}</p>}
      {lost && <div className="notice error" role="alert">A böngésző nem engedi a mentést. Játszhatsz tovább, de az oldal bezárásakor elvész a haladásod.</div>}
      <ol className="ka-line">{c.phases.map((p, i) => <li key={p.title} className={i === s.phase && !s.finished ? 'now' : i < s.phase || s.finished ? 'ok' : ''} aria-current={i === s.phase && !s.finished ? 'step' : undefined}><small>{i < s.phase || s.finished ? '✓ ' : ''}{p.date}</small><b>{p.title}</b></li>)}</ol>
      {s.finished ? <><Summary c={c} s={s} reset={reset} words={(w) => { const n = { ...s, words: w }; setS(n); setLost(!E.save(who, c.id, n)); }} /></> : <>
        <div className="ka-res" role="group" aria-label="Erőforrások">
          {c.resources.map(([ic, n], i) => <div key={n}><span aria-hidden="true">{ic}</span><span><small>{n}</small><b>{s.res[i]}</b> <small>+{inc[i]}/kör</small></span></div>)}
          <div><span aria-hidden="true">🤝</span><span><small>{c.trust}</small><b>{s.trust}</b> <small>/100</small></span></div>
          <button type="button" className="btn btn-primary" onClick={() => run(E.turn(c, s))}>{s.turn}. kör lezárása</button>
        </div>
        <p role="status" className="ka-msg">{msg}</p>
        <div className="ka-main">
          <div>
            {geo ? <EraMap id={c.id} pins={[...past.map((l) => ({ at: [l.lat, l.lon], name: l.name, n: 0 })), ...ph.locations.map((l, j) => ({ at: [l.lat, l.lon], name: l.name, n: j + 1, done: s.done.includes(l.id), on: () => setOpen(l.id) }))]} />
              : <div className="ka-board" style={{ backgroundImage: `url(${IMG}birodalom/${c.image})` }}>
                {ph.locations.map((l, j) => { const [x, y] = PINS[j]; const pr = ph.projects.find((p) => p.loc === l.id && s.projects[p.id]); const q = pr && s.projects[pr.id]; return (
                  <button key={l.id} type="button" className={`ka-pin${s.done.includes(l.id) ? ' done' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setOpen(l.id)}>
                    <img src={spr(q?.done ? pr.art : l.art)} alt="" /><span>{q && !q.done ? `🔨 ${q.left} ` : s.done.includes(l.id) ? '✓ ' : ''}{l.name}</span></button>); })}
              </div>}
            <div className="row space center-v wrap gap mt-s">{geo ? <MapNote id={c.id} /> : <p className="small muted ka-cap">A terepasztal a korszak illusztrációja, nem térkép.</p>}<button type="button" className="btn btn-sm" aria-pressed={geo} onClick={() => setGeo(!geo)}>{geo ? '🏞️ Terepasztal' : '🗺️ Térkép'}</button></div>
            <section className="panel mt"><h2>{ph.title}</h2><p>{ph.brief}</p>
              <div className="ka-locs">{ph.locations.map((l, j) => <button key={l.id} type="button" className="ka-loc" onClick={() => setOpen(l.id)}><img src={spr(l.art)} alt="" /><span><b>{geo ? `${j + 1}. ` : ''}{l.name}</b><small>{s.done.includes(l.id) ? '✓ Feldolgozva, ismételhető' : 'Forrás és feladat'}</small></span></button>)}</div></section>
            <section className="panel mt"><h2>Projektek</h2>
              {ph.projects.map((p) => { const why = E.buildBlock(c, s, p); const q = s.projects[p.id]; return (
                <div key={p.id} className="ka-proj"><img src={spr(p.art)} alt="" /><div><b>{p.name}</b> <small className="muted">{p.required ? 'kötelező' : 'választható'}</small><p className="small">{p.desc}</p>
                  <p className="small">Ára: <Cost c={c} a={p.cost} /> · {p.turns} kör{p.effect.some(Boolean) && <> · elkészülve: <Cost c={c} a={p.effect} sign="+" /></>}{p.bonus.some(Boolean) && <> · körönként: <Cost c={c} a={p.bonus} sign="+" /></>}</p>{why && <p className="small ka-why">{why}</p>}</div>
                  {!q && <button type="button" className="btn btn-sm" disabled={!!why} aria-label={`Építés: ${p.name}`} onClick={() => run(E.build(c, s, p.id))}>Építés</button>}</div>); })}</section>
            <section className="panel mt"><h2>Tanácsi döntés: {D.title}</h2><p>{D.prompt}</p>{dec === undefined && <Say list={VOICES[c.id]?.[s.phase]} />}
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
      {loc && <Modal title={loc.name} onClose={() => setOpen(null)}><p>{loc.desc}</p><PicNote art={loc.art} /><Task key={loc.id} task={loc.task} onClose={() => setOpen(null)} label="Vissza a terepasztalhoz" onSolved={(first) => { const had = s.done.includes(loc.id); if (run(E.completeTask(c, s, loc.id, first)) && !had) pay(`kampany:${c.id}:${loc.id}`); }} /></Modal>}
    </div>
  );
}
function Summary({ c, s, reset, words }) {
  const st = E.stats(c, s);
  return (
    <section><div className="feedback ok" role="status"><b>Végigértél a kampányon, {s.turn} kör alatt.</b></div>
      <div className="ka-stat">{[['Helyszínek', `${st.done}/${st.total}`], ['Elsőre helyes', `${st.first}/${st.total}`], ['Projektek', `${st.builds}/${st.totalBuilds}`], [c.trust, `${s.trust}/100`]].map(([a, b]) => <div key={a}><b>{b}</b><small>{a}</small></div>)}</div>
      <h2>Mit tanultál?</h2>
      {c.phases.map((p, i) => <div key={p.title} className="panel mt-s"><h3>{p.title}</h3>{p.locations.map((l) => <p key={l.id}><b>{l.name}:</b> {l.task.explain}</p>)}<p><b>Döntésed:</b> {p.decision.options[s.decisions[i]].label}. {p.decision.options[s.decisions[i]].desc}</p><div className="ka-real"><b>Ami valóban történt</b><p>{p.decision.history}</p></div></div>)}
      <section className="panel mt"><Reflect q={ERAS[c.id].w} value={s.words || ''} onChange={words} sample={`${ERAS[c.id].gov} ${ERAS[c.id].q[2]}`} /></section>
      <Zaro />
      <TudasProba kor={c.date} />
      <div className="row gap wrap mt"><Link className="btn btn-primary" to="/birodalom">Másik kampány</Link><button type="button" className="btn" onClick={reset}>↻ Újra, más döntésekkel</button></div></section>
  );
}

// ---------- rövid szcenárió ----------
export function ScenarioPage() {
  const { id } = useParams(); const who = useWho(); const x = SCENARIOS.find((y) => y.id === id);
  if (!x) return <div className="container page"><p>Nincs ilyen szcenárió.</p><Link className="btn" to="/birodalom">← Birodalom</Link></div>;
  return <MenetKeret jatek="birodalom" key={`${who}:${id}`}><Scenario x={x} who={who} /></MenetKeret>;
}
function Scenario({ x, who }) {
  const pay = usePay(); const [s, setS] = useState(() => E.loadScen(who, x.id)); const [open, setOpen] = useState(null); const [lost, setLost] = useState(false); const [pic, setPic] = useState(false); const era = ERAS[x.id];
  const put = (n) => { setS(n); setLost(!E.save(who, `rovid-${x.id}`, n)); };
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const hide = (y) => x.sensitive && !y.art.startsWith('epulet/');
  const n = open != null && x.nodes[open]; const all = s.done.length === 4;
  const solved = (first) => { if (s.done.includes(open)) return; put({ ...s, done: [...s.done, open], first: first ? [...s.first, open] : s.first }); if (!x.sensitive) pay(`szcenario:${x.id}:${open}`); };
  return (
    <div className="container page ka">
      <p className="small"><Link to="/birodalom">← Birodalom</Link></p><h1>{x.title}</h1><p className="muted">{x.date}</p>
      <p>{x.intro}</p>
      {pic ? <div className="ka-cover" style={{ backgroundImage: `url(${IMG}${x.image})` }} role="img" aria-label="Illusztráció a korszakhoz" /> : <div className={era.city ? 'ka-city' : ''}><EraMap id={x.id} pins={x.nodes.map((y, i) => ({ at: era.pins[i], name: era.pinName?.[i] || y.name, n: i + 1, done: s.done.includes(i), on: () => setOpen(i) }))} /></div>}
      <div className="row space center-v wrap gap mt-s">{pic ? <p className="small muted ka-cap">Mai illusztráció, nem korabeli forrás.</p> : <MapNote id={x.id} />}<button type="button" className="btn btn-sm" aria-pressed={pic} onClick={() => setPic(!pic)}>{pic ? '🗺️ Térkép' : '🏞️ Illusztráció'}</button></div>
      {lost && <div className="notice error" role="alert">A böngésző nem engedi a mentést, ezért az oldal bezárásakor elvész a haladásod.</div>}
      <p className="small"><b>{s.done.length}/4 állomás kész</b></p>
      <div className="ka-locs">{x.nodes.map((y, i) => <button key={y.name} type="button" className="ka-loc" onClick={() => setOpen(i)}>{!hide(y) && <img src={spr(y.art)} alt="" />}<span><b>{i + 1}. {y.name}</b><small>{s.done.includes(i) ? '✓ Feldolgozva' : y.desc}</small></span></button>)}</div>
      <Era id={x.id} soc={s.soc} onSoc={(i) => { if (s.soc.includes(i)) return; put({ ...s, soc: [...s.soc, i] }); if (!x.sensitive) pay(`korszak:${x.id}:${i}`); }} />
      <section className="panel mt"><h2>{x.decision.title}</h2>{!all ? <p className="muted">A négy állomás után nyílik meg.</p> : <><p>{x.decision.prompt}</p>{s.choice == null && <Say list={era.say} />}
        <div className="ka-opts">{x.decision.options.map((o, i) => <div key={o.label} className={`ka-opt${s.choice === i ? ' on' : ''}`}><b>{s.choice === i ? '✓ ' : ''}{o.label}</b>{s.choice === i && <p className="small">{o.desc}</p>}{s.choice !== i && <button type="button" className="btn btn-sm" aria-label={`Ezt választom: ${o.label}`} onClick={() => put({ ...s, choice: i })}>{s.choice == null ? 'Ezt választom' : 'Inkább ezt'}</button>}</div>)}</div>
        {s.choice != null && <div className="ka-real" role="status"><b>Történelmi háttér</b><p>{x.decision.history}</p></div>}</>}</section>
      {s.choice != null && <section className="panel mt"><h2>Mit tanultál?</h2>{x.nodes.map((y) => <p key={y.name}><b>{y.name}:</b> {y.task.explain}</p>)}<Reflect q={era.w} value={s.words} onChange={(w) => put({ ...s, words: w })} /><div className="row gap wrap"><Link className="btn btn-primary" to="/birodalom">Másik téma</Link><button type="button" className="btn" onClick={() => put(E.cleanScen(null))}>↻ Újra</button></div></section>}
      {s.choice != null && <Zaro />}
      {s.choice != null && !x.sensitive && <TudasProba kor={x.date} />}
      {n && <Modal title={n.name} onClose={() => setOpen(null)}><p>{n.desc}</p>{!hide(n) && <PicNote art={n.art} />}<Task key={open} task={n.task} onSolved={solved} onClose={() => setOpen(null)} /></Modal>}
    </div>
  );
}

// ---------- épülettár és szereplőtár ----------
export function Tar() {
  const [sp, setSp] = useSearchParams(); const ep = sp.get('nezet') !== 'szereplo'; const [f, setF] = useState(''); const [open, setOpen] = useState(null);
  const list = ep ? BUILDINGS : PEOPLE; const key = ep ? 'group' : 'cat'; const groups = ep ? [...new Set(BUILDINGS.map((b) => b.group))] : ['Név szerint ismert személyek', 'Csoportok és közösségek', 'Életmód és eszközök'];
  const of = (x) => (ep ? x[key] : x.portrait ? groups[0] : x.id.startsWith('person_') ? groups[1] : groups[2]);
  const tab = (v) => { setSp({ nezet: v }, { replace: true }); setF(''); };
  return (
    <div className="container page ka"><p className="small"><Link to="/birodalom">← Birodalom</Link></p><h1>{ep ? 'Épülettár' : 'Szereplőtár'}</h1>
      <p className="muted">A képek mai, értelmezett illusztrációk: segítenek elképzelni a kort, de nem bizonyítékok.</p>
      <div className="row gap wrap">{[['epulet', 'Épületek'], ['szereplo', 'Szereplők']].map(([v, t]) => <button key={v} type="button" className={`btn${(v === 'epulet') === ep ? ' btn-primary' : ''}`} aria-pressed={(v === 'epulet') === ep} onClick={() => tab(v)}>{t}</button>)}
        <label className="ka-filt"><span className="ka-sr">Szűrés</span><select value={f} onChange={(e) => setF(e.target.value)}><option value="">Mind ({list.length})</option>{groups.map((g) => <option key={g} value={g}>{g} ({list.filter((x) => of(x) === g).length})</option>)}</select></label></div>
      <div className={`ka-tar mt${ep ? '' : ' ppl'}`}>{list.filter((x) => !f || of(x) === f).map((x) => <button key={x.id} type="button" onClick={() => setOpen(x.id)}><img src={ep ? spr(`epulet/${x.id}`) : fig(x.id)} alt="" loading="lazy" /><b>{x.name}</b><small>{x.date}</small></button>)}</div>
      {open && (ep ? <Modal title={building[open].name} onClose={() => setOpen(null)}><Building id={open} /></Modal> : <Figure id={open} onClose={() => setOpen(null)} />)}
    </div>
  );
}

