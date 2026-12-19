// Birodalom 4.3 – maga a játék (/birodalom/vilag/:id). Az állapotot a szerver adja, a felület csak mutatja és kéri a műveleteket.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from '../hero.jsx';
import { BR, IMG, LVL, RES, TEAM, TERR, art, colorOf, fits, lv, name, price, remember, rpc, teacherToken, tokenFor } from './api.js';
import Tudas from './Tudas.jsx';
import './vilag.css';

const TABS = [['telep', '🏘️', 'Település'], ['terkep', '🗺️', 'Térkép'], ['tudas', '📚', 'Tudás'], ['iranyit', '🏛️', 'Irányítás'], ['kapcs', '🤝', 'Kapcsolatok'], ['rang', '🏆', 'Rangsor']];
export const Cost = ({ c, res }) => <span className="bv-cost">{c.map((v, i) => (v ? <span key={i} className={res && res[i] < v ? 'no' : ''} title={RES[i][0]}>{RES[i][1]} {v}<span className="sr-only"> {RES[i][0]}</span></span> : null))}</span>;
const mp = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function Jatek() {
  const { id } = useParams(); const nav = useNavigate(); const [tok, setTok] = useState(() => tokenFor(id)); const [st, setSt] = useState(null); const [err, setErr] = useState(null); const [tab, setTab] = useState('telep'); const [busy, setBusy] = useState(false);
  const full = useRef({}); const at = useRef(0); const dead = useRef(false); const seq = useRef(0); const [now, setNow] = useState(Date.now());
  const take = useCallback((s, n) => { if (n && n < seq.current) return; if (s.rules) full.current.rules = s.rules; if (s.map) full.current.map = s.map; at.current = Date.now(); setErr(null); setSt(s); }, []);
  const load = useCallback(async (all) => {
    const n = ++seq.current;
    try { const s = await rpc('bv_state', tok, { p_world: id, p_full: !!all || !full.current.map }); take(s, n); } catch (e) { if (!dead.current) setErr(e); }
  }, [id, tok, take]);
  useEffect(() => { dead.current = false; load(true); return () => { dead.current = true; }; }, [load]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  // frissítés a kör végén, közben ritkán; háttérben lévő lapon nem kérdez
  const left = st ? Math.max(0, st.next_in - (now - at.current) / 1000) : 0;
  useEffect(() => {
    if (!st || document.hidden) return; const age = (now - at.current) / 1000;
    if (st.state === 'lobby' ? age > 4 : st.state === 'paused' ? age > 8 : st.state === 'running' && ((age > st.next_in + .6 && age > 2) || age > (st.len > 60 ? 30 : 12))) { at.current = Date.now(); load(); }
  }, [now, st, load]);
  useEffect(() => { const f = () => { if (!document.hidden) load(); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, [load]);

  const act = useCallback(async (a, p = {}) => {
    setBusy(true); const n = ++seq.current;
    try { const r = await rpc('bv_act', tok, { p_world: id, p_act: a, p }); take(r.state, n); toast(r.msg, 'ok'); return true; } catch (e) { toast(e.message, 'bad'); load(); return false; } finally { setBusy(false); }
  }, [id, tok, take, load]);
  const adm = async (a, p = {}) => { setBusy(true); try { const r = await rpc('bv_admin', tok, { p_world: id, p_act: a, p }); if (r.deleted) { nav('/birodalom/vilagok'); return; } if (a === 'start') full.current.map = null; await load(true); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); } };
  const joinMe = async () => { try { const t = await teacherToken(st.cls); await rpc('bv_admin', t, { p_world: id, p_act: 'join' }); remember(id, t); full.current.map = null; setTok(t); } catch (e) { toast(e.message, 'bad'); } };

  if (!st) return <div className="container page bv"><p className="small"><Link to="/birodalom/vilagok">← Világok</Link></p>{err ? <p className="feedback bad" role="alert">{err.message}</p> : <p>A világ betöltése…</p>}</div>;
  const R = full.current.rules; const me = st.me; const ctx = { st, R, me, act, busy, map: full.current.map || [], camp: st.s.camp, setTab };
  const tabs = me ? TABS : TABS.filter((t) => ['terkep', 'rang'].includes(t[0])); const T = tabs.some((t) => t[0] === tab) ? tab : tabs[0][0];
  return (
    <div className="container page bv bv-jatek">
      <div className="row space wrap center-v"><p className="small"><Link to="/birodalom/vilagok">← Világok</Link></p>{err && <p className="small bv-off" role="status">⚠️ {err.message}</p>}</div>
      <header className="bv-top"><div><h1>{me ? me.town : st.title}</h1><p className="small">{R.camp[st.s.camp].n} · {me ? st.title : 'tanári nézet'}{me?.team ? ` · ${TEAM[me.team]}` : ''}</p></div>
        {st.state === 'running' && <div className="bv-ora" title="A következő kör"><b>{st.round}. kör{st.s.rounds ? ` / ${st.s.rounds}` : ''}</b><span className="bv-bar"><i style={{ width: `${Math.min(100, 100 - (left / st.len) * 100)}%` }} /></span><small>{st.s.rounds ? `vége: ${mp((st.s.rounds - st.round - 1) * 20 + left)}` : st.len > 60 ? `otthoni tempó · ${mp(left)}` : `következő: ${Math.ceil(left)} mp`}</small></div>}</header>
      {st.host && st.state !== 'lobby' && st.state !== 'ended' && <div className="bv-host"><b>Vezérlés</b>
        {st.state === 'running' ? <button type="button" className="btn btn-sm" disabled={busy} onClick={() => adm('pause')}>⏸ Szünet</button> : <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => adm('resume')}>▶ Folytatás</button>}
        {!st.s.rounds && st.s.tipus !== 'solo' && st.state === 'running' && (st.len > 60 ? <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => adm('fast')}>⏩ Órai tempó (45 perc)</button> : <button type="button" className="btn btn-sm" disabled={busy} onClick={() => adm('slow')}>🌙 Otthoni tempó</button>)}
        {!me && st.teacher && <button type="button" className="btn btn-sm" disabled={busy} onClick={joinMe}>🎮 Beszállok én is</button>}
        <button type="button" className="btn btn-sm" disabled={busy} onClick={() => window.confirm('Lezárod a játékot és kihirdeted az eredményt?') && adm('end')}>🏁 Lezárás</button></div>}
      {st.state === 'paused' && <p className="feedback" role="status">⏸ Szünet. A játék vezetője indítja újra.</p>}
      {st.state === 'lobby' ? <Lobby {...ctx} adm={adm} joinMe={joinMe} /> : st.state === 'ended' ? <Vege {...ctx} adm={adm} /> : <>
        {me && <Keszlet me={me} />}
        <nav className="bv-tabs" aria-label="Játéknézetek">{tabs.map(([k, ic, t]) => <button key={k} type="button" className={T === k ? 'on' : ''} aria-current={T === k ? 'page' : undefined} onClick={() => setTab(k)}><span aria-hidden="true">{ic}</span>{t}{k === 'telep' && me?.event && <i aria-label="döntés vár">•</i>}{k === 'kapcs' && st.pacts.some((p) => p[1] === me.id && !p[2]) && <i aria-label="új ajánlat">•</i>}</button>)}</nav>
        {T === 'telep' && me.event && <Esemeny {...ctx} />}{T === 'telep' && <Telep {...ctx} />}{T === 'terkep' && <Terkep {...ctx} />}{T === 'tudas' && <Tudas {...ctx} tok={tok} id={id} reload={load} />}{T === 'iranyit' && <Iranyit {...ctx} />}{T === 'kapcs' && <Kapcs {...ctx} />}{T === 'rang' && <Rang {...ctx} />}
      </>}
    </div>
  );
}

function Keszlet({ me }) {
  const kp = Object.values(me.kp).reduce((a, b) => a + b, 0);
  return <div className="bv-res">{RES.map(([n, ic], i) => <div key={n} title={`${n}: a raktár ${me.cap} egységig telik`}><span aria-hidden="true">{ic}</span><div><small>{n}</small><b className={i < 5 && me.res[i] >= me.cap ? 'full' : ''}>{me.res[i]}</b><em className={me.net[i] < 0 ? 'neg' : ''}>{me.net[i] >= 0 ? '+' : ''}{me.net[i]}</em></div></div>)}
    <div title="Kutatási pont"><span aria-hidden="true">🔬</span><div><small>Kutatás</small><b>{kp}</b></div></div><div title="Népesség és lakóhely"><span aria-hidden="true">👥</span><div><small>Lakók</small><b>{me.pop}/{me.housing}</b><em>{me.free} szabad</em></div></div><div title="Közösségi bizalom"><span aria-hidden="true">🤲</span><div><small>Bizalom</small><b className={me.trust < 50 ? 'neg' : ''}>{me.trust}%</b><em className={me.dtrust < 0 ? 'neg' : ''}>{me.dtrust > 0 ? '+' : ''}{me.dtrust}</em></div></div><div title="Biztonság / jelenlegi kockázat"><span aria-hidden="true">🛡️</span><div><small>Biztonság</small><b className={me.sec < me.risk ? 'neg' : ''}>{me.sec}</b><em>kell: {me.risk}</em></div></div></div>;
}
function Esemeny({ R, me, act, busy }) {
  const e = R.events[me.event];
  return <section className="panel bv-ev"><h2>📣 {e.n}</h2><p>{e.d}</p><div className="bv-opts">{e.o.map((o, i) => <button key={o.n} type="button" disabled={busy} onClick={() => act('event', { i })}><b>{o.n}</b><span>{o.c.some((v) => v > 0) && <Cost c={o.c.map((v) => Math.max(0, v))} res={me.res} />}{o.c.some((v) => v < 0) && <span className="ok"> kapsz: <Cost c={o.c.map((v) => Math.max(0, -v))} /></span>} bizalom {o.tr > 0 ? '+' : ''}{o.tr}</span></button>)}</div><p className="small muted">A játék közben is halad. 15 kör után a tanács dönt helyetted.</p></section>;
}

// ---------- Település ----------
const LAY = [[34, 28], [47, 23], [63, 27], [74, 35], [22, 39], [54, 36], [20, 52], [27, 63], [80, 47], [78, 60], [67, 63], [38, 40], [40, 65], [57, 66], [66, 46], [33, 52]];
function Telep({ R, me, act, busy, camp, setTab }) {
  const [sel, setSel] = useState(me.b.find((x) => x.b === 'hall')?.p ?? 0); const box = useRef(null);
  const jobs = Object.fromEntries(me.q.map((q) => [q.p, q])); const slots = Math.min(3, lv(me.b, 'hall')); const pick = (p) => { setSel(p); if (window.innerWidth < 900) requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); };
  const wall = me.fort || (jobs[-1] ? 1 : 0);
  return <div className="bv-ket">
    <div><div className="bv-stage" style={{ backgroundImage: `url(${IMG}terep.webp)` }}>
      {wall > 0 && <img className={`bv-wall${me.fort ? '' : ' terv'}`} src={`${IMG}fal${wall}.webp`} alt={me.fort ? R.wall[me.fort].n : 'Épülő fapalánk'} />}
      <button type="button" className={`bv-sq s${me.square}${sel === -2 ? ' on' : ''}`} onClick={() => pick(-2)}><b>{me.square > 1 ? R.square[me.square].n : 'Falutér'}</b>{jobs[-2] && <i>⚒ {jobs[-2].left}</i>}</button>
      {LAY.map(([x, y], p) => { const b = me.b.find((z) => z.p === p); const j = jobs[p]; const id = b?.b || j?.b; const l = b?.l || j?.l; return <button key={p} type="button" className={`bv-plot${id ? '' : ' ures'}${sel === p ? ' on' : ''}${!b && j ? ' epul' : ''}`} style={{ left: `${x}%`, top: `${y}%`, zIndex: 10 + y }} aria-pressed={sel === p} aria-label={id ? `${name(R, id, l)}, ${l}. szint${j ? `, még ${j.left} kör` : ''}` : `Szabad telek (${p + 1}.)`} onClick={() => pick(p)}>{id ? <img src={art(id, l, camp)} alt="" draggable="false" /> : <span>＋</span>}{b && <em>{b.l}</em>}{j && <i>⚒ {j.left}</i>}</button>; })}
      <div className="bv-orseg" aria-label={`${me.guard} őrségi csapat`}>{Array.from({ length: Math.min(5, me.guard) }, (_, i) => <img key={i} src={`${IMG}soldier.webp`} alt="" />)}</div>
    </div>
      <div className="bv-sor"><button type="button" className={`btn btn-sm${sel === -1 ? ' btn-primary' : ''}`} onClick={() => pick(-1)}>🧱 {me.fort ? R.wall[me.fort].n : 'Fal építése'}</button><button type="button" className={`btn btn-sm${sel === -3 ? ' btn-primary' : ''}`} onClick={() => pick(-3)}>💂 Őrség: {me.guard}</button><span className="small">Építőcsoport: {me.q.length}/{slots} dolgozik</span></div>
      <div className="bv-q">{me.q.map((q) => <Munka key={q.p} q={q} R={R} me={me} act={act} busy={busy} setTab={setTab} />)}</div>
      <label className="bv-check small"><input type="checkbox" checked={me.auto} disabled={busy} onChange={(e) => act('set', { k: 'auto', v: e.target.checked ? 'be' : 'ki' })} /> Ha nem vagyok itt, a tanács építkezzen helyettem</label></div>
    <section ref={box} className="panel bv-box">{sel === -3 ? <Orseg R={R} me={me} act={act} busy={busy} /> : sel < 0 ? <Kozter k={sel === -1 ? 'wall' : 'square'} R={R} me={me} act={act} busy={busy} /> : <Telek key={sel} p={sel} R={R} me={me} act={act} busy={busy} camp={camp} />}</section>
  </div>;
}
function Munka({ q, R, me, act, busy, setTab }) {
  const br = q.b === 'wall' ? 'ved' : q.b === 'square' ? 'kul' : R.b[q.b].br; const have = me.kp[br] + me.kp.alt; const n = Math.min(have, q.left - 1);
  return <div className="bv-job"><span><b>{q.b === 'wall' || q.b === 'square' ? R[q.b][q.l].n : `${name(R, q.b, q.l)} ${q.l}.`}</b> még {q.left} kör</span>{q.left > 1 && (n > 0 ? <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => act('speed', { p: q.p, n })}>🔬 {n} ponttal −{n} kör</button> : <button type="button" className="btn btn-sm" onClick={() => setTab('tudas')}>📚 Tanulással gyorsítható</button>)}<button type="button" className="btn btn-sm" disabled={busy} aria-label="Építkezés leállítása" onClick={() => act('cancel', { p: q.p })}>✕</button></div>;
}
const SOR = ['house', 'farm', 'wood', 'stone', 'metal', 'storage', 'hall', 'market', 'workshop', 'mill', 'watch', 'culture'];
const gain = (d, l) => { const f = 1 + (l - 1) * .65; const o = []; d.e?.forEach((v, i) => v && o.push(`+${Math.floor(v * f)} ${RES[i][1]}`)); if (d.h) o.push(`+${d.h * l} lakóhely`); if (d.cap) o.push(`+${d.cap * l} raktár`); if (d.def) o.push(`+${d.def * l} biztonság`); if (d.tr) o.push(`+${Math.min(2, d.tr * l)} bizalom`); if (d.in) o.push(`−${d.in * l} ⛏️`); return o.join(' · '); };
function Telek({ p, R, me, act, busy, camp }) {
  const b = me.b.find((x) => x.p === p); const j = me.q.find((x) => x.p === p);
  if (j) return <><h2>{name(R, j.b, j.l)}</h2><p>Épül a(z) {j.l}. szint, még {j.left} kör.</p><p className="small">{R.b[j.b].d}</p></>;
  if (b) { const d = R.b[b.b]; const c = b.l < 4 && price(d.c, R.lvf, b.l + 1); return <><h2>{name(R, b.b, b.l)} <small>{b.l}. szint</small></h2><p>{d.d}</p><p className="bv-gain">{gain(d, b.l)}</p>{c ? <><h3>{b.l + 1}. szint: {name(R, b.b, b.l + 1)}</h3><p className="bv-gain">{gain(d, b.l + 1)}</p><p><Cost c={c} res={me.res} /> · {d.t + 2 * b.l} kör</p><button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('build', { p, b: b.b })}>Fejlesztés</button></> : <p className="ok">Ez már a legfejlettebb szint.</p>}</>; }
  const hall = lv(me.b, 'hall');
  return <><h2>Szabad telek</h2><p className="small">Mit építsetek ide?</p><div className="bv-kat">{SOR.filter((id) => !(R.b[id].one && lv(me.b, id))).map((id) => [id, R.b[id]]).map(([id, d]) => { const zar = (d.hall || 1) > hall; return <button key={id} type="button" disabled={busy || zar} onClick={() => act('build', { p, b: id })}><img src={art(id, 1, camp)} alt="" loading="lazy" /><span><b>{d.n}</b><small>{zar ? `${d.hall}. szintű igazgatási udvar kell` : gain(d, 1)}</small><Cost c={d.c} res={me.res} /></span></button>; })}</div></>;
}
function Kozter({ k, R, me, act, busy }) {
  const l = k === 'wall' ? me.fort : me.square; const d = R[k][l + 1]; const j = me.q.find((q) => q.p === (k === 'wall' ? -1 : -2)); const f = k === 'wall' && me.tech.includes('kovar');
  return <><h2>{k === 'wall' ? 'Városfal' : 'Központi tér'}</h2><p>{k === 'wall' ? 'A fal távol tartja a portyázókat, és megvédi a falvaidat a határvitákban.' : 'A tér a vásár és a közösségi élet helye: bizalmat és bevételt ad.'}</p><p>Most: <b>{l ? R[k][l]?.n || 'Falutér' : 'nyílt település'}</b></p>{j ? <p>Épül: {R[k][j.l].n}, még {j.left} kör.</p> : d ? <><h3>{d.n}</h3><p className="bv-gain">{k === 'wall' ? `+${[18, 35][l]} biztonság · −${l + 1} 🪙 fenntartás körönként` : `+${l} bizalom · +${[0, 1, 3][l]} 🪙`}</p><p><Cost c={price(d.c, R.lvf, 1, f ? .75 : 1)} res={me.res} /> · {f ? Math.floor(d.t / 2) : d.t} kör</p><button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('public', { k })}>Építés</button></> : <p className="ok">Ez már a legfejlettebb szint.</p>}</>;
}
function Orseg({ R, me, act, busy }) {
  return <><h2>Őrség: {me.guard} csapat</h2><p>Minden csapat +{me.tech.includes('banderium') ? 10 : 7} biztonságot ad. Körönként 2 élelmet és 1 aranyat fogyaszt, és egy dolgozót leköt.</p><p>Biztonságod <b>{me.sec}</b>, a portyázók ellen most <b>{me.risk}</b> kell. Ez idővel nő.</p><p><Cost c={R.guard} res={me.res} /></p><div className="row gap wrap"><button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('guard', { n: 1 })}>Új csapat</button><button type="button" className="btn" disabled={busy || !me.guard} onClick={() => act('guard', { n: -1 })}>Egy csapat elbocsátása</button></div>{!lv(me.b, 'watch') && <p className="small muted">Előbb őrtornyot kell építened.</p>}</>;
}

// ---------- Térkép ----------
const S = 30; const W3 = Math.sqrt(3); const hx = (q, r) => [S * W3 * (q + r / 2), S * 1.5 * r]; const PTS = Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 180) * (60 * i - 30); return `${(S * Math.cos(a)).toFixed(1)},${(S * Math.sin(a)).toFixed(1)}`; }).join(' ');
const dist = (a, b) => (Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) + Math.abs(a[1] + a[2] - b[1] - b[2])) / 2;
function Terkep({ st, R, me, act, busy, map, setTab }) {
  const T = useMemo(() => Object.fromEntries(st.towns.map((t) => [t.id, t])), [st.towns]); const home = me ? map.find((m) => m[0] === me.tile) : null; const rad = Math.max(1, ...map.map((m) => Math.abs(m[1])));
  const [sel, setSel] = useState(me?.tile ?? null); const [v, setV] = useState(() => (home && rad > 4 ? { c: hx(home[1], home[2]), z: 4 } : { c: [0, 0], z: rad })); const drag = useRef(null);
  const w = (v.z * 2 + 1.6) * S * W3; const h = w * .82; const mine = map.filter((m) => st.own?.[m[0]] === me?.id && me); const s = map.find((m) => m[0] === sel); const own = s && T[st.own?.[sel]];
  const near = s && me && mine.some((m) => dist(m, s) === 1); const cost = me && price(R.annex, R.lvf, 1, 1 + .25 * me.vill); const safe = st.safe?.[sel]; const ally = own && me && (own.id === me.id || (own.team && own.team === me.team) || st.pacts.some((p) => p[2] && [p[0], p[1]].includes(own.id) && [p[0], p[1]].includes(me.id)));
  const down = (e) => { drag.current = { x: e.clientX, y: e.clientY, c: v.c, k: w / e.currentTarget.getBoundingClientRect().width, m: false }; };
  const move = (e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; const dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 8) d.m = true; if (d.m) { const L = rad * S * W3; const cl = (n) => Math.max(-L, Math.min(L, n)); setV({ ...v, c: [cl(d.c[0] - dx * d.k), cl(d.c[1] - dy * d.k)] }); } };
  const tap = (n) => { if (!drag.current?.m) setSel(n); };
  const keys = (e, m) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(m[0]); } };
  return <div className="bv-ket"><div className="bv-mapbox"><svg className="bv-map" viewBox={`${v.c[0] - w / 2} ${v.c[1] - h / 2} ${w} ${h}`} role="group" aria-label="A világ térképe" onPointerDown={down} onPointerMove={move} onPointerLeave={() => { drag.current = null; }}>
    {map.map((m) => { const [x, y] = hx(m[1], m[2]); const o = T[st.own?.[m[0]]]; const hm = o?.tile === m[0]; return <g key={m[0]} transform={`translate(${x} ${y})`} className={`t-${m[3]}`} role="button" tabIndex={sel === m[0] ? 0 : -1} aria-label={`${m[4]}, ${R.kinds[m[3]].n}${o ? `, ${o.town}` : ', független'}`} onClick={() => tap(m[0])} onKeyDown={(e) => keys(e, m)}><polygon points={PTS} />{o && <polygon points={PTS} className="own" style={{ fill: colorOf(o.color), stroke: colorOf(o.color) }} />}<text className="ic" y={hm ? 2 : 7}>{hm ? '🏰' : TERR[m[3]]}</text>{sel === m[0] && <polygon points={PTS} className="sel" />}</g>; })}
    {st.towns.map((t) => { const m = map.find((x) => x[0] === t.tile); if (!m) return null; const [x, y] = hx(m[1], m[2]); return <text key={t.id} className="nm" x={x} y={y + 21}>{t.town}</text>; })}
  </svg><div className="bv-zoom"><button type="button" aria-label="Közelítés" onClick={() => setV({ ...v, z: Math.max(2, v.z - 1) })}>＋</button><button type="button" aria-label="Távolítás" onClick={() => setV({ ...v, z: Math.min(rad, v.z + 1) })}>−</button><button type="button" aria-label="Egész térkép" onClick={() => setV({ c: [0, 0], z: rad })}>🌍</button>{home && <button type="button" aria-label="Saját település" onClick={() => setV({ c: hx(home[1], home[2]), z: Math.min(rad, 4) })}>🏰</button>}</div></div>
    <section className="panel bv-box">{!s ? <p>Válassz egy mezőt a térképen!</p> : <><h2>{TERR[s[3]]} {s[4]}</h2><p>{R.kinds[s[3]].n} · körönként {R.kinds[s[3]].y.map((y, i) => (y ? `+${y} ${RES[i][1]}` : '')).filter(Boolean).join(' ')}</p>
      {own ? <p><span className="bv-dot" style={{ background: colorOf(own.color) }} /> <b>{own.town}</b> – {own.name}{own.bot ? ` (${LVL[own.bot][0].toLowerCase()})` : ''}<br /><small>{R.gov[own.gov].n} · biztonság {own.sec} · {own.score} pont</small></p> : <p>Független falu.</p>}
      {me && !own && (near ? <><p>Csatlakozás: <Cost c={cost} res={me.res} /></p><button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('annex', { n: sel })}>Csatlakozási szerződés</button><p className="small muted">2. szintű igazgatási udvar, piac és 55% bizalom kell. Kapacitásod: {me.vill + 1}/{me.admin} település.{me.vill + 1 >= me.admin ? ' Ennél több már rontja a bizalmat: fejleszd az államszervezetet!' : ''}</p></> : <p className="small muted">Csak a területeddel szomszédos falu csatlakozhat.</p>)}
      {me && own && !ally && own.tile !== sel && st.s.rival && near && <><h3>Határvita</h3><p>A te erőd: <b>{me.push}</b> · a védelem: <b>{own.sec}</b>. {me.push > own.sec ? 'Most te vagy az erősebb.' : 'Most a másik fél az erősebb.'}</p><p><Cost c={[15, 0, 0, 0, 25]} res={me.res} /> · 2 őrségi csapat</p><button type="button" className="btn" disabled={busy || !!safe || st.round < 25} onClick={() => act('push', { n: sel })}>Igényt jelentek be</button><p className="small muted">{st.round < 25 ? 'A 25. körtől lehetséges.' : safe ? `Nyugalom még ${safe - st.round} körig.` : 'A siker 5, a kudarc 4 bizalomba kerül, kudarcnál egy csapat is elvész.'}</p></>}
      {me && own && own.id !== me.id && <button type="button" className="btn btn-sm" onClick={() => setTab('kapcs')}>🤝 Kapcsolatok</button>}</>}</section></div>;
}

// ---------- Irányítás ----------
const Seg = ({ t, k, v, o, act, busy }) => <div className="bv-seg"><b>{t}</b><div role="group" aria-label={t}>{o.map(([id, n, x]) => <button key={id} type="button" className={v === id ? 'on' : ''} aria-pressed={v === id} disabled={busy || v === id} onClick={() => act('set', { k, v: id })}>{n}<small>{x}</small></button>)}</div></div>;
function Iranyit({ st, R, me, act, busy, camp }) {
  const G = R.gov[me.gov]; const L = R.loc[me.loc]; const hall = lv(me.b, 'hall'); const req = (d, gov) => [`${d.hall}. szintű udvar${hall >= d.hall ? ' ✓' : ''}`, d.mk && `piac${lv(me.b, 'market') ? ' ✓' : ''}`, gov && d.min > 1 && `${d.min} település${me.vill + 1 >= d.min ? ' ✓' : ''}`].filter(Boolean).join(', ');
  const lap = (id, d, gov) => { const most = id === (gov ? me.gov : me.loc); return <article key={id} className={`panel bv-gov${most ? ' on' : ''}`}><h3>{d.n}</h3><p>{d.d}</p><dl><div><dt>📜 Törvényhozás</dt><dd>{d.law}</dd></div><div><dt>🏛️ Végrehajtás</dt><dd>{d.ex}</dd></div><div><dt>⚖️ Ítélkezés</dt><dd>{d.ct}</dd></div></dl><p className="bv-gain">{[gov && `kapacitás ${d.cap}`, d.tr && `${d.tr > 0 ? '+' : ''}${d.tr} bizalom`, d.m && `+${d.m} 🪙`, d.def && `+${d.def} biztonság`].filter(Boolean).join(' · ') || 'nincs külön hatása'}</p>{most ? <b className="ok">Most ez működik</b> : <><p className="small muted">Kell: {req(d, gov)}</p><button type="button" className="btn btn-sm" disabled={busy} onClick={() => act(gov ? 'gov' : 'loc', { id })}>Bevezetés · {gov ? d.cost : d.fee} 🪙</button></>}</article>; };
  return <div><section className="panel"><h2>A hatalom rendje nálatok</h2><p><b>{G.n}</b>, helyben <b>{L.n.toLowerCase()}</b>. Igazgatási kapacitás: <b className={me.vill + 1 > me.admin ? 'neg' : ''}>{me.vill + 1}/{me.admin}</b> település.</p>
    <Seg t="Adó" k="tax" v={me.tax} act={act} busy={busy} o={[['low', 'Alacsony', '+1 bizalom'], ['normal', 'Közepes', '+2 🪙'], ['high', 'Magas', '+5 🪙, −3 bizalom']]} />
    <Seg t="Hatáskör" k="power" v={me.power} act={act} busy={busy} o={[['local', 'Helyi autonómia', '+1 bizalom'], ['balanced', 'Megosztott', 'semleges'], ['central', 'Központosítás', '+3 biztonság, −1 bizalom']]} />
    <Seg t="A falvak hozzájárulása" k="tribute" v={me.tribute} act={act} busy={busy} o={[['none', 'Nincs', '0'], ['moderate', 'Mérsékelt', `+${me.vill} 🪙`], ['high', 'Magas', `+${me.vill * 3} 🪙, −1 bizalom`]]} />
    <div className="row gap wrap center-v"><b>Közös program (10 🪙):</b><button type="button" className="btn btn-sm" disabled={busy || st.round - me.prog_at < 5} onClick={() => act('program', { k: 'food' })}>Ellátás: +5 🌾, +3 bizalom</button><button type="button" className="btn btn-sm" disabled={busy || st.round - me.prog_at < 5} onClick={() => act('program', { k: 'infra' })}>Infrastruktúra: +4 🪵, +4 🪨</button></div></section>
    <h2 className="mt">Államszervezet</h2><p className="small muted">Nincs kötelező fejlődési sor: mindegyiknek más az ára és a haszna.</p><div className="bv-govs">{Object.entries(R.gov).filter(([, d]) => fits(d, camp)).sort((a, b) => a[1].cost - b[1].cost).map(([id, d]) => lap(id, d, true))}</div>
    <h2 className="mt">Helyi irányítás</h2><div className="bv-govs">{Object.entries(R.loc).filter(([, d]) => fits(d, camp)).sort((a, b) => a[1].fee - b[1].fee).map(([id, d]) => lap(id, d, false))}</div></div>;
}

// ---------- Kapcsolatok ----------
function Kapcs({ st, me, act, busy }) {
  const T = Object.fromEntries(st.towns.map((t) => [t.id, t])); const [o, setO] = useState({ give: 2, give_n: 20, want: 3, want_n: 15, to: '' }); const [m, setM] = useState({ r: 2, n: 10 }); const mk = lv(me.b, 'market') > 0;
  const rel = (t) => { const p = st.pacts.find((x) => (x[0] === me.id && x[1] === t.id) || (x[1] === me.id && x[0] === t.id)); if (t.team && t.team === me.team) return 'csapat'; return !p ? '' : p[2] ? 'ok' : p[0] === me.id ? 'ki' : 'be'; };
  const num = (k, v, f) => <input className="input" type="number" min="1" max={k === 'n' ? 20 : 60} value={v} aria-label="Mennyiség" onChange={(e) => f(k, Math.max(0, +e.target.value || 0))} />; const sel = (k, v, f, n = 5) => <select className="input" value={v} aria-label="Nyersanyag" onChange={(e) => f(k, +e.target.value)}>{RES.slice(0, n).map((r, i) => <option key={r[0]} value={i + 1}>{r[1]} {r[0]}</option>)}</select>;
  const so = (k, v) => setO({ ...o, [k]: v }); const sm = (k, v) => setM({ ...m, [k]: v }); const buy = me.tech.includes('hitel') ? 2 : 3;
  return <div className="bv-ket egy"><section className="panel"><h2>Vásár</h2>{!mk && <p className="feedback">Kereskedni piaccal lehet. Előbb fejleszd 2. szintre az igazgatási udvart, aztán építs piacot!</p>}
    <h3>Gyors csere</h3><div className="bv-sor">{num('n', m.n, sm)}{sel('r', m.r, sm, 4)}<button type="button" className="btn btn-sm" disabled={busy || !mk} onClick={() => act('market', { ...m, d: 'buy' })}>Veszek ({m.n * buy} 🪙)</button><button type="button" className="btn btn-sm" disabled={busy || !mk} onClick={() => act('market', { ...m, d: 'sell' })}>Eladok (+{m.n} 🪙)</button></div>
    <h3>Ajánlat a többieknek</h3><div className="bv-sor">Adok {num('give_n', o.give_n, so)}{sel('give', o.give, so)} kérek {num('want_n', o.want_n, so)}{sel('want', o.want, so)}<select className="input" value={o.to} aria-label="Kinek" onChange={(e) => so('to', e.target.value)}><option value="">bárkinek</option>{st.towns.filter((t) => t.id !== me.id).map((t) => <option key={t.id} value={t.id}>{t.town}</option>)}</select><button type="button" className="btn btn-sm btn-primary" disabled={busy || !mk} onClick={() => act('offer', { ...o, to: o.to || null })}>Kiírom</button></div>
    <ul className="bv-off-l">{st.offers.map((f) => <li key={f.id}><span><b>{f.a === me.id ? 'Te' : T[f.a]?.town}</b>{f.to ? ` → ${f.to === me.id ? 'neked' : T[f.to]?.town}` : ''}: ad {f.give_n} {RES[f.give - 1][1]}, kér {f.want_n} {RES[f.want - 1][1]} <small className="muted">({f.left} körig)</small></span>{f.a === me.id ? <button type="button" className="btn btn-sm" disabled={busy} onClick={() => act('recall', { id: f.id })}>Visszavonom</button> : <button type="button" className="btn btn-sm btn-primary" disabled={busy || me.res[f.want - 1] < f.want_n} onClick={() => act('take', { id: f.id })}>Elfogadom</button>}</li>)}{!st.offers.length && <li className="muted">Most nincs ajánlat.</li>}</ul></section>
    <section className="panel"><h2>Szövetségek</h2><p className="small">Szövetségesenként +5 biztonság, legfeljebb hárommal. Szövetségessel nincs határvita.</p><ul className="bv-off-l">{[...st.towns].filter((t) => t.id !== me.id).sort((a, b) => (rel(b) ? 1 : 0) - (rel(a) ? 1 : 0)).map((t) => { const r = rel(t); return <li key={t.id}><span><span className="bv-dot" style={{ background: colorOf(t.color) }} /> <b>{t.town}</b> <small className="muted">{t.name} · {t.score} pont</small></span>{r === 'csapat' ? <small className="ok">csapattárs</small> : r === 'ok' ? <button type="button" className="btn btn-sm" disabled={busy} onClick={() => window.confirm('Felbontod a szövetséget? 5 bizalomba kerül.') && act('pact', { to: t.id, k: 'break' })}>Szövetséges ✓ · felbontás</button> : r === 'ki' ? <small className="muted">ajánlat elküldve</small> : r === 'be' ? <span className="row gap"><button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => act('pact', { to: t.id })}>Elfogadom</button><button type="button" className="btn btn-sm" disabled={busy} onClick={() => act('pact', { to: t.id, k: 'no' })}>Nem</button></span> : <button type="button" className="btn btn-sm" disabled={busy} onClick={() => act('pact', { to: t.id })}>Szövetséget ajánlok</button>}</li>; })}</ul></section></div>;
}

// ---------- Rangsor, krónika ----------
function Tabla({ st, me }) {
  const teams = {}; st.towns.forEach((t) => { if (t.team) (teams[t.team] ||= []).push(t.score); });
  return <>{Object.keys(teams).length > 0 && <div className="bv-teams">{Object.entries(teams).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length), v.length]).sort((a, b) => b[1] - a[1]).map(([k, s, n]) => <div key={k}><b>{TEAM[k]}</b><span>{s} pont átlag</span><small>{n} település</small></div>)}</div>}
    <ol className="bv-rank">{st.towns.map((t) => <li key={t.id} className={t.id === me?.id ? 'on' : ''}><span className="bv-dot" style={{ background: colorOf(t.color) }} /><span><b>{t.town}</b> <small className="muted">{t.name}{t.teacher ? ' · tanár' : ''}{t.bot ? ` · ${LVL[t.bot][0].toLowerCase()} gép` : ''}{t.team ? ` · ${TEAM[t.team]}` : ''}{t.on ? ' · itt van' : ''}</small></span><span className="bv-pts"><b>{t.score}</b><small>{t.bot ? `${t.pop} lakó` : `📚 ${t.learned}${t.wrong != null ? ` / ✗ ${t.wrong}` : ''}`}</small></span></li>)}</ol></>;
}
function Rang({ st, me }) {
  return <div className="bv-ket egy"><section className="panel"><h2>Rangsor</h2><Tabla st={st} me={me} /><details><summary>Miből áll a pontszám?</summary><p className="small">Lakók + a bizalom fele + épületszintenként 5 + falvanként 25 + falszintenként 15 + térszintenként 10 + kutatásonként 12 + őrségenként 3 + a készletek kis része. A 📚 a helyesen megoldott feladatok száma.</p></details></section><section className="panel"><h2>Krónika</h2><ul className="bv-log">{st.log.map((l, i) => <li key={`${l[0]}${i}`} className={l[2] ? 'own' : ''}><small>{l[0]}.</small> {l[1]}</li>)}</ul></section></div>;
}
function Vege({ st, me, adm, ...c }) {
  const r = st.result?.towns || []; const win = st.result?.teams?.[0]; const hely = me ? r.findIndex((t) => t.id === me.id) + 1 : 0; const tud = [...r].filter((t) => !t.bot && t.learned).sort((a, b) => b.learned - a.learned)[0];
  return <><section className="panel bv-vege"><h2>🏁 Vége a játéknak</h2><p className="lead">{win ? <>Győztes csapat: <b>{TEAM[win.team]}</b> ({win.score} pont átlag)</> : r[0] && <>Az első helyezett: <b>{r[0].town}</b> – {r[0].name}</>}</p>{hely > 0 && <p>A te helyezésed: <b>{hely}.</b> a {r.length} településből, {me.learned} helyes válasszal.</p>}{tud && <p>📚 Legtöbb helyes válasz: <b>{tud.name}</b> ({tud.learned})</p>}
    <h3>Beszéljétek meg!</h3><ul><li>Melyik államforma kinek kedvezett, és ki maradt ki a döntésekből?</li><li>Mikor nőtt az adóbevétel, és mikor csökkent miatta a bizalom?</li><li>Hol volt jobb a központosítás, és hol a helyi önállóság?</li></ul>{st.host && <button type="button" className="btn btn-sm" onClick={() => window.confirm('Törlöd ezt a világot az eredményekkel együtt?') && adm('delete')}>Világ törlése</button>}</section><Rang st={st} me={me} {...c} /></>;
}
function Lobby({ st, me, adm, joinMe, busy }) {
  return <section className="panel"><h2>Gyülekező</h2><p>{st.towns.length}/32 település. {st.host ? 'Ha mindenki itt van, indítsd el a játékot!' : 'A játék vezetője hamarosan indít.'}</p>
    {me && st.s.teams > 1 && <div className="bv-sor"><b>Csapatod:</b>{Array.from({ length: st.s.teams }, (_, i) => i + 1).map((n) => <button key={n} type="button" className={`btn btn-sm${me.team === n ? ' btn-primary' : ''}`} disabled={busy} onClick={() => adm('team', { team: n })}>{TEAM[n]}</button>)}</div>}
    <ul className="bv-lob">{st.towns.map((t) => <li key={t.id}><span className="bv-dot" style={{ background: colorOf(t.color) }} /><b>{t.name}</b> <small className="muted">{t.bot ? LVL[t.bot][0] : t.teacher ? 'tanár' : ''}{t.team ? ` ${TEAM[t.team]}` : ''}</small>{st.host && t.id !== me?.id && <button type="button" aria-label={`${t.name} eltávolítása`} disabled={busy} onClick={() => adm('unbot', { town: t.id })}>✕</button>}</li>)}</ul>
    {st.host && <><div className="bv-sor"><b>Gépi ellenfél:</b>{[1, 2, 3, 4].map((l) => <button key={l} type="button" className="btn btn-sm" disabled={busy || st.towns.length >= 32} title={LVL[l][1]} onClick={() => adm('bot', { lvl: l })}>＋ {LVL[l][0]}</button>)}</div>
      <div className="bv-sor mt"><button type="button" className="btn btn-primary" disabled={busy || st.towns.length < 2} onClick={() => adm('start')}>▶ Indítás</button>{!me && st.teacher && <button type="button" className="btn" disabled={busy} onClick={joinMe}>🎮 Én is játszom</button>}<button type="button" className="btn btn-sm" disabled={busy} onClick={() => window.confirm('Törlöd ezt a világot?') && adm('delete')}>Törlés</button></div></>}
    {me && !st.host && <button type="button" className="btn btn-sm" disabled={busy} onClick={async () => { await adm('leave'); }}>Kilépek</button>}</section>;
}
