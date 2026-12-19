// Birodalom 4.3 – maga a játék (/birodalom/vilag/:id). Az állapotot a szerver adja, a felület csak mutatja és kéri a műveleteket.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from '../hero.jsx';
import { BR, FAZ, IMG, LVL, MUT, RES, STY, TEAM, art, colorOf, epul, fazis, fits, halad, ido, mente, ora, setUtem, lv, name, price, remember, rpc, teacherToken, tokenFor } from './api.js';
import Tudas from './Tudas.jsx';
import { nyitva, zarva } from './Vissza.jsx';
import Terkep from './Terkep.jsx';
import { Jaro, jarat, orjarat } from './Jaro.jsx';
import { Esszek, Gyorsit, Nevek } from './Kiegeszitok.jsx';
import './vilag.css';

const TABS = [['telep', '🏘️', 'Település'], ['terkep', '🗺️', 'Térkép'], ['tudas', '📚', 'Tudás'], ['iranyit', '🏛️', 'Irányítás'], ['kapcs', '🤝', 'Kapcsolatok'], ['rang', '🏆', 'Rangsor']];
export const Cost = ({ c, res }) => <span className="bv-cost">{c.map((v, i) => (v ? <span key={i} className={res && res[i] < v ? 'no' : ''} title={RES[i][0]}>{RES[i][1]} {v}<span className="sr-only"> {RES[i][0]}</span></span> : null))}</span>;
const hatra = (q, left) => ora((q.left - 1) * (hatra.len || 20) + left);   // egy munka hátralévő valódi ideje

export default function Jatek() {
  const { id } = useParams(); const nav = useNavigate(); const [tok, setTok] = useState(() => tokenFor(id)); const [st, setSt] = useState(null); const [err, setErr] = useState(null); const [tab, setTab] = useState('telep'); const [busy, setBusy] = useState(false);
  const full = useRef({}); const at = useRef(0); const dead = useRef(false); const seq = useRef(0); const [now, setNow] = useState(Date.now());
  const take = useCallback((s, n) => { if (n && n < seq.current) return; if (s.rules) full.current.rules = s.rules; if (s.map) full.current.map = s.map; at.current = Date.now(); setUtem(s.len); hatra.len = s.len; setErr(null); setSt(s); }, []);
  const load = useCallback(async (all) => {
    const n = ++seq.current;
    try { const s = await rpc('bv_state', tok, { p_world: id, p_full: !!all || !full.current.map }); take(s, n); } catch (e) { if (!dead.current) setErr(e); }
  }, [id, tok, take]);
  useEffect(() => { dead.current = false; load(true); return () => { dead.current = true; }; }, [load]);
  const futo = st?.me && ['running', 'paused', 'lobby'].includes(st.state) ? st.me.town : ''; useEffect(() => { if (futo) nyitva(id, futo); else if (st?.state === 'ended' || err?.message?.startsWith('Nincs ilyen')) zarva(id); }, [id, futo, st?.state, err]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  // frissítés a kör végén, közben ritkán; háttérben lévő lapon nem kérdez
  const left = st?.next_in != null ? Math.max(0, st.next_in - (now - at.current) / 1000) : 0;
  useEffect(() => {
    if (!st || document.hidden) return; const age = (now - at.current) / 1000;
    if (st.state === 'lobby' ? age > 4 : st.state === 'paused' ? age > 8 : st.state === 'running' && ((st.next_in != null && age > st.next_in + .6 && age > 2) || age > (st.len > 120 ? 30 : 12))) { at.current = Date.now(); load(); }
  }, [now, st, load]);
  useEffect(() => { const f = () => { if (!document.hidden) load(); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, [load]);

  const act = useCallback(async (a, p = {}) => {
    setBusy(true); const n = ++seq.current; const key = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`; const run = () => rpc('bv_act', tok, { p_world: id, p_act: a, p, p_key: key });
    try { const r = await run().catch((e) => { if (e.net) return new Promise((ok) => { setTimeout(ok, 900); }).then(run); throw e; });   // hálózati hibánál ugyanazzal a kulccsal: nem von le kétszer
       take(r.state, n); toast(r.msg, 'ok'); return true; } catch (e) { toast(e.message, 'bad'); load(); return false; } finally { setBusy(false); }
  }, [id, tok, take, load]);
  const adm = async (a, p = {}) => { setBusy(true); try { const r = await rpc('bv_admin', tok, { p_world: id, p_act: a, p }); if (r.deleted) { nav('/birodalom/vilagok'); return; } if (a === 'start') full.current.map = null; await load(true); return true; } catch (e) { toast(e.message, 'bad'); return false; } finally { setBusy(false); } };
  const joinMe = async () => { try { const t = await teacherToken(st.cls); await rpc('bv_admin', t, { p_world: id, p_act: 'join' }); remember(id, t); full.current.map = null; setTok(t); } catch (e) { toast(e.message, 'bad'); } };

  if (!st) return <div className="container page bv"><p className="small"><Link to="/birodalom/vilagok">← Világok</Link></p>{err ? <p className="feedback bad" role="alert">{err.message}</p> : <p>A világ betöltése…</p>}</div>;
  const R = full.current.rules; const me = st.me; const ctx = { st, R, me, act, busy, map: full.current.map || [], camp: st.s.camp, setTab, adm, tok, id, reload: load, kor: st.state === 'running' && st.next_in != null && st.len ? Math.min(1, Math.max(0, 1 - left / st.len)) : 0, left: st.next_in != null ? left : st.len };
  const tabs = me ? TABS : TABS.filter((t) => ['terkep', 'rang'].includes(t[0])); const T = tabs.some((t) => t[0] === tab) ? tab : tabs[0][0];
  return (
    <div className="container page bv bv-jatek">
      <div className="row space wrap center-v"><p className="small"><Link to="/birodalom/vilagok">← Világok</Link></p>{err && <p className="small bv-off" role="status">⚠️ {err.message}</p>}</div>
      <header className="bv-top"><div><h1>{me ? me.town : st.title}{me && st.state !== 'ended' && <Nevek me={me} adm={adm} busy={busy} />}</h1><p className="small">{me?.empire && <b>{me.empire} · </b>}{R.camp[st.s.camp].n} · {me ? st.title : 'tanári nézet'}{me?.team ? ` · ${TEAM[me.team]}` : ''}</p></div>
        {st.state === 'running' && <div className="bv-ora" title="Az idő magától telik. Minden termeléskor megérkezik a termés és a bevétel.">{st.next_in == null ? <small>Otthon áll az idő, órán indul tovább.</small> : <>{st.s.rounds ? <b>⏳ {ora((st.s.rounds - st.round - 1) * st.len + left)}</b> : st.len > 120 && <b>🌙 otthoni tempó</b>}<span className="bv-bar"><i style={{ width: `${Math.min(100, Math.max(0, 100 - (left / st.len) * 100))}%` }} /></span><small>termelés: {ora(left)} múlva</small></>}</div>}</header>
      {st.host && st.state !== 'lobby' && st.state !== 'ended' && <div className="bv-host"><b>Vezérlés</b>
        {st.state === 'running' ? <button type="button" className="btn btn-sm" disabled={busy} onClick={() => adm('pause')}>⏸ Szünet</button> : <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => adm('resume')}>▶ Folytatás</button>}
        {!st.s.rounds && st.s.tipus !== 'solo' && st.state === 'running' && (st.len > 120 ? <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => adm('fast')}>⏩ Órai tempó (45 perc)</button> : <button type="button" className="btn btn-sm" disabled={busy} onClick={() => adm('slow')}>🌙 Otthoni tempó</button>)}
        {!me && st.teacher && <button type="button" className="btn btn-sm" disabled={busy} onClick={joinMe}>🎮 Beszállok én is</button>}
        <button type="button" className="btn btn-sm" disabled={busy} aria-pressed={!!st.s.rival} onClick={() => adm('rule', { rival: !st.s.rival })}>⚔ Határvita: {st.s.rival ? 'be' : 'ki'}</button>
        <Esszek st={st} tok={tok} id={id} adm={adm} busy={busy} />
        <button type="button" className="btn btn-sm" disabled={busy} onClick={() => window.confirm('Lezárod a játékot és kihirdeted az eredményt?') && adm('end')}>🏁 Lezárás</button></div>}
      {st.state === 'paused' && <p className="feedback" role="status">⏸ Szünet. A játék vezetője indítja újra.</p>}
      {st.state === 'lobby' ? <Lobby {...ctx} adm={adm} joinMe={joinMe} /> : st.state === 'ended' ? <Vege {...ctx} adm={adm} /> : <>
        {me && <Keszlet me={me} />}
        <p className="small muted bv-utem">A készleteknél a kis szám a termelés: {mente()} érkezik, magától.</p>
        <nav className="bv-tabs" aria-label="Játéknézetek">{tabs.map(([k, ic, t]) => <button key={k} type="button" className={T === k ? 'on' : ''} aria-current={T === k ? 'page' : undefined} onClick={() => setTab(k)}><span aria-hidden="true">{ic}</span>{t}{k === 'telep' && me?.event && <i aria-label="döntés vár">•</i>}{k === 'kapcs' && st.pacts.some((p) => p[1] === me.id && !p[2]) && <i aria-label="új ajánlat">•</i>}</button>)}</nav>
        {T === 'telep' && me.event && <Esemeny {...ctx} />}{T === 'telep' && <Telep {...ctx} />}{T === 'terkep' && <Terkep {...ctx} />}{T === 'tudas' && <Tudas {...ctx} />}{T === 'iranyit' && <Iranyit {...ctx} />}{T === 'kapcs' && <Kapcs {...ctx} />}{T === 'rang' && <Rang {...ctx} />}
      </>}
    </div>
  );
}

function Keszlet({ me }) {
  const kp = Object.values(me.kp).reduce((a, b) => a + b, 0);
  return <div className="bv-res">{RES.map(([n, ic], i) => <div key={n} title={`${n}: a raktár ${me.cap} egységig telik`}><span aria-hidden="true">{ic}</span><div><small>{n}</small><b className={i < 5 && me.res[i] >= me.cap ? 'full' : ''}>{me.res[i]}</b><em className={me.net[i] < 0 ? 'neg' : ''}>{me.net[i] >= 0 ? '+' : ''}{me.net[i]}</em></div></div>)}
    <div title="Arany: az aranybányából és tanulásért jár"><span aria-hidden="true">🪙</span><div><small>Arany</small><b>{me.gold}</b><em>{me.spur} ⚡</em></div></div><div title="Kutatási pont: tanulásért jár"><span aria-hidden="true">🔬</span><div><small>Kutatás</small><b>{kp}</b></div></div><div title="Népesség és lakóhely"><span aria-hidden="true">👥</span><div><small>Lakók</small><b>{me.pop}/{me.housing}</b><em>{me.free} szabad</em></div></div><div title="Közösségi bizalom"><span aria-hidden="true">🤲</span><div><small>Bizalom</small><b className={me.trust < 50 ? 'neg' : ''}>{me.trust}%</b><em className={me.dtrust < 0 ? 'neg' : ''}>{me.dtrust > 0 ? '+' : ''}{me.dtrust}</em></div></div><div title="Biztonság / jelenlegi kockázat"><span aria-hidden="true">🛡️</span><div><small>Biztonság</small><b className={me.sec < me.risk ? 'neg' : ''}>{me.sec}</b><em>kell: {me.risk}</em></div></div></div>;
}
function Esemeny({ R, me, act, busy }) {
  const e = R.events[me.event];
  return <section className="panel bv-ev"><h2>📣 {e.n}</h2><p>{e.d}</p><div className="bv-opts">{e.o.map((o, i) => <button key={o.n} type="button" disabled={busy} onClick={() => act('event', { i })}><b>{o.n}</b><span>{o.c.some((v) => v > 0) && <Cost c={o.c.map((v) => Math.max(0, v))} res={me.res} />}{o.c.some((v) => v < 0) && <span className="ok"> kapsz: <Cost c={o.c.map((v) => Math.max(0, -v))} /></span>} bizalom {o.tr > 0 ? '+' : ''}{o.tr}</span></button>)}</div><p className="small muted">A játék közben is halad. Ha nem döntesz időben, minden marad a régiben.</p></section>;
}

// ---------- Település ----------
const LAY = [[34, 28], [47, 23], [63, 27], [74, 35], [22, 39], [54, 36], [18, 51], [25, 62], [82, 46], [81, 57], [70, 63], [38, 40], [36, 66], [60, 66], [66, 46], [33, 52]];
function Telep({ st, R, me, act, busy, camp, setTab, kor, left, tok, id, reload }) {
  const [sel, setSel] = useState(me.b.find((x) => x.b === 'hall')?.p ?? 0); const box = useRef(null);
  const jobs = Object.fromEntries(me.q.map((q) => [q.p, q])); const slots = Math.min(3, lv(me.b, 'hall')); const pick = (p) => { setSel(p); if (window.innerWidth < 900) requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); };
  const fj = jobs[-1]; const ff = fj && fazis(halad(fj, kor)); const gy = [];   // a régi fal a befejezésig áll, az új az utolsó fázisban takarja el
  if (me.fort && !(fj && ff === 3)) gy.push([`g${me.fort}4`, '']); if (fj) gy.push([`g${fj.l}${ff}`, me.fort && ff < 3 ? ' kint' : '']);
  const hol = (x) => { const b = [...me.b].filter((z) => z.b === x).sort((y, z) => z.l - y.l)[0]; return b && LAY[b.p]; };
  const mell = ([x, y]) => [x + (x > 60 ? -6.5 : 6.5), y + 6]; const cel = { storage: hol('storage'), market: hol('market'), munka: me.q.find((q) => q.p >= 0) && LAY[me.q.find((q) => q.p >= 0).p] };
  const lak = LAK.map(([n, b, hova]) => { const o = hol(b); const c = hova && (cel[hova] || cel.storage || [50, 49]); return o && [n, jarat(mell(o), c && mell(c))]; }).filter(Boolean);
  const mun = me.q.map((q, i) => { const [x, y] = q.p >= 0 ? LAY[q.p] : q.p === -2 ? [57, 60] : [41, 80]; return [q.p === -1 ? 'kofarago' : i % 2 ? 'favago' : 'epito', [[x - 6, y + 5.5]], q.p]; });
  return <div className="bv-ket">
    <div><div className="bv-stage" style={{ backgroundImage: `url(${IMG}terep.webp)` }}>
      {gy.map(([n, c]) => ['hat', 'elol'].map((f) => <img key={n + f} className={`bv-wall ${f}${c}`} src={`${IMG}${n}.webp`} alt={f === 'hat' && !c ? (me.fort ? R.wall[me.fort].n : `Épülő ${R.wall[1].n.toLowerCase()}`) : ''} />))}
      <button type="button" className={`bv-sq s${me.square}${sel === -2 ? ' on' : ''}`} onClick={() => pick(-2)}><b>{me.square > 1 ? R.square[me.square].n : 'Falutér'}</b><span aria-hidden="true">📚</span>{jobs[-2] && <i>⚒ {hatra(jobs[-2], left)}</i>}</button>
      {LAY.map(([x, y], p) => { const b = me.b.find((z) => z.p === p); const j = jobs[p]; const id = b?.b || j?.b; const l = b?.l || j?.l; return <button key={p} type="button" className={`bv-plot${id ? '' : ' ures'}${sel === p ? ' on' : ''}${!b && j ? ' epul' : ''}`} style={{ left: `${x}%`, top: `${y}%`, zIndex: 10 + y }} aria-pressed={sel === p} aria-label={id ? `${name(R, id, l)}, ${l}. szint${j ? `, még ${hatra(j, left)}` : ''}` : `Szabad telek (${p + 1}.)`} onClick={() => pick(p)}>{id ? <img src={b ? art(id, l, camp) : epul(id, fazis(halad(j, kor)))} alt="" draggable="false" /> : <span>＋</span>}{b && <em>{b.l}</em>}{j && <i>⚒ {hatra(j, left)}</i>}</button>; })}
      {lak.map(([n, ut], i) => <Jaro key={n} n={n} ut={ut} i={i} />)}
      {mun.map(([n, ut, p]) => <Jaro key={`m${p}`} n={n} ut={ut} i={0} z={p === -1 ? 95 : 0} />)}
      <span className="sr-only">{me.guard} őrségi csapat járőrözik.</span>{Array.from({ length: Math.min(5, me.guard) }, (_, i) => <Jaro key={`o${i}`} n="or" ut={orjarat(i)} i={i} z={90} />)}
    </div>
      <div className="bv-sor"><button type="button" className={`btn btn-sm${sel === -1 ? ' btn-primary' : ''}`} onClick={() => pick(-1)}>🧱 {me.fort ? R.wall[me.fort].n : 'Fal építése'}</button><button type="button" className={`btn btn-sm${sel === -3 ? ' btn-primary' : ''}`} onClick={() => pick(-3)}>💂 Őrség: {me.guard}</button><span className="small">Építőcsoport: {me.q.length}/{slots} dolgozik</span></div>
      <div className="bv-q">{me.q.map((q) => <Munka key={q.p} q={q} R={R} me={me} act={act} busy={busy} kor={kor} left={left} s={st.s} tok={tok} id={id} reload={reload} />)}</div>
      {me.plan.length > 0 && <div className="bv-plan"><b>Sorban:</b>{me.plan.map((x, i) => <span key={i}>{i + 1}. {x.k ? (x.k === 'wall' ? 'Városfal' : 'Központi tér') : R.b[x.b].n}<button type="button" aria-label="Kiveszem a sorból" disabled={busy} onClick={() => act('unplan', { i })}>✕</button></span>)}</div>}
      <label className="bv-check small"><input type="checkbox" checked={me.auto} disabled={busy} onChange={(e) => act('set', { k: 'auto', v: e.target.checked ? 'be' : 'ki' })} /> Ha nem vagyok itt, a tanács olcsó építkezéseket indíthat (tartalékot mindig hagy)</label></div>
    <section ref={box} className="panel bv-box">{sel === -3 ? <Orseg R={R} me={me} act={act} busy={busy} /> : sel < 0 ? <Kozter k={sel === -1 ? 'wall' : 'square'} R={R} me={me} act={act} busy={busy} setTab={setTab} kor={kor} left={left} /> : <Telek key={sel} p={sel} R={R} me={me} act={act} busy={busy} camp={camp} kor={kor} left={left} />}</section>
  </div>;
}
function Munka({ q, R, me, act, busy, kor, left, s, tok, id, reload }) {
  const h = halad(q, kor);
  const br = q.b === 'wall' ? 'ved' : q.b === 'square' ? 'kul' : R.b[q.b].br; const n = Math.min(Math.floor(q.t / 4), q.left - 1); const cim = q.b === 'wall' || q.b === 'square' ? R[q.b][q.l].n : `${name(R, q.b, q.l)} ${q.l}.`;
  return <div className="bv-job"><span><b>{q.b === 'wall' || q.b === 'square' ? R[q.b][q.l].n : `${name(R, q.b, q.l)} ${q.l}.`}</b> még {hatra(q, left)}<small className="bv-faz"><span className="bv-bar"><i style={{ width: `${h * 100}%` }} /></span>{FAZ[fazis(h)]} · {Math.floor(h * 100)}%</small></span>{q.s ? <small>⏩ gyorsítva</small> : q.t >= 4 && n > 0 && <Gyorsit q={q} n={n} br={br} cim={cim} me={me} s={s} tok={tok} id={id} act={act} busy={busy} reload={reload} />}<button type="button" className="btn btn-sm" disabled={busy} aria-label="Építkezés leállítása" onClick={() => act('cancel', { p: q.p })}>✕</button></div>;
}
// [figura, munkahelye, ahová hord vagy jár]
const LAK = [['foldmuves', 'farm', 'storage'], ['favago', 'wood', 'storage'], ['kofarago', 'stone'], ['banyasz', 'goldmine'], ['kovacs', 'workshop'], ['molnar', 'mill', 'storage'], ['fuvaros', 'storage', 'munka'], ['kereskedo', 'market', 'ter'], ['kronikas', 'culture', 'ter'], ['gyogyito', 'house', 'ter']];
// Az építés négy képe: a kész kép halvány, amíg el nem készül
const Fazisok = ({ kep, most, kesz }) => <ol className="bv-fazisok" aria-label="Az építkezés menete">{[1, 2, 3, 4].map((f) => <li key={f} className={kesz || f < most ? 'ok' : f === most ? 'most' : ''}><img src={`${IMG}${kep}${f}.webp`} alt="" loading="lazy" /><small>{['', 'alap', 'szerkezet', 'falazás', 'kész'][f]}</small></li>)}</ol>;
const FKEP = { house: 'e_house', mill: 'e_mill', watch: 'e_watch' };
const SOR = ['house', 'farm', 'wood', 'stone', 'metal', 'storage', 'hall', 'market', 'workshop', 'mill', 'goldmine', 'watch', 'culture'];
const gain = (d, l) => { const f = 1 + (l - 1) * .65; const o = []; d.e?.forEach((v, i) => v && o.push(`+${Math.floor(v * f)} ${RES[i][1]}`)); if (d.h) o.push(`+${d.h * l} lakóhely`); if (d.cap) o.push(`+${d.cap * l} raktár`); if (d.def) o.push(`+${d.def * l} biztonság`); if (d.tr) o.push(`+${Math.min(2, d.tr * l)} bizalom`); if (d.au) o.push(`+${d.au * l} 🪙 ${mente(3)}`); if (d.in) o.push(`−${d.in * l} ⛏️`); return o.join(' · '); };
function Telek({ p, R, me, act, busy, camp, kor, left }) {
  const [sor, setSor] = useState(false);
  const b = me.b.find((x) => x.p === p); const j = me.q.find((x) => x.p === p);
  if (j) return <><h2>{name(R, j.b, j.l)}</h2><p>Épül a(z) {j.l}. szint, még {hatra(j, left)}. Most: {FAZ[fazis(halad(j, kor))].toLowerCase()}.</p>{FKEP[j.b] && !b && <Fazisok kep={FKEP[j.b]} most={fazis(halad(j, kor))} />}<p className="small">{R.b[j.b].d}</p></>;
  if (b) { const d = R.b[b.b]; const c = b.l < 4 && price(d.c, R.lvf, b.l + 1); return <><h2>{name(R, b.b, b.l)} <small>{b.l}. szint</small></h2><p>{d.d}</p><p className="bv-gain">{gain(d, b.l)}</p>{c ? <><h3>{b.l + 1}. szint: {name(R, b.b, b.l + 1)}</h3><p className="bv-gain">{gain(d, b.l + 1)}</p><p><Cost c={c} res={me.res} /> · ⏱ {ido(d.t + 2 * b.l)}</p><button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('build', { p, b: b.b })}>Fejlesztés</button> <button type="button" className="btn" disabled={busy} onClick={() => act('plan', { p, b: b.b })}>Sorba teszem</button></> : <p className="ok">Ez már a legfejlettebb szint.</p>}</>; }
  const hall = lv(me.b, 'hall');
  return <><h2>Szabad telek</h2><p className="small">Mit építsetek ide?</p><label className="bv-check small"><input type="checkbox" checked={sor} onChange={(e) => setSor(e.target.checked)} /> Csak sorba teszem, induljon, ha lehet</label><div className="bv-kat">{SOR.filter((id) => !(R.b[id].one && lv(me.b, id))).map((id) => [id, R.b[id]]).map(([id, d]) => { const zar = (d.hall || 1) > hall; return <button key={id} type="button" disabled={busy || (zar && !sor)} onClick={() => act(sor ? 'plan' : 'build', { p, b: id })}><img src={art(id, 1, camp)} alt="" loading="lazy" /><span><b>{d.n}</b><small>{zar ? `${d.hall}. szintű igazgatási udvar kell` : `${gain(d, 1)} · ⏱ ${ido(d.t)}`}</small><Cost c={d.c} res={me.res} /></span></button>; })}</div></>;
}
function Kozter({ k, R, me, act, busy, setTab, kor, left }) {
  const l = k === 'wall' ? me.fort : me.square; const d = R[k][l + 1]; const j = me.q.find((q) => q.p === (k === 'wall' ? -1 : -2)); const f = k === 'wall' && me.tech.includes('kovar');
  return <><h2>{k === 'wall' ? 'Városfal' : 'Központi tér'}</h2>{k === 'square' && <button type="button" className="btn btn-primary bv-tk-gomb" onClick={() => setTab('tudas')}><img src={`${IMG}tudos.webp`} alt="" /> Tudásközpont</button>}<p>{k === 'wall' ? 'A kerítés a portákat és az állatokat óvja. A palánk és a kőfal a portyázókat is távol tartja, és védi a falvaidat a határvitákban.' : 'A tér a vásár és a közösségi élet helye: bizalmat és bevételt ad.'}</p><p>Most: <b>{l ? R[k][l]?.n || 'Falutér' : 'nyílt település'}</b></p>{j ? <p>Épül: {R[k][j.l].n}, még {hatra(j, left)}.</p> : null}{k === 'wall' && (j || d) && <Fazisok kep={`d_fal${j ? j.l : l + 1}`} most={j ? fazis(halad(j, kor)) : 0} />}{j ? null : d ? <><h3>{d.n}</h3><p className="bv-gain">{k === 'wall' ? `összesen +${[6, 18, 35][l]} biztonság${l ? ` · −${l} 💰 fenntartás termelésenként` : ''}` : `+${l} bizalom · +${[0, 1, 3][l]} 💰`}</p><p><Cost c={price(d.c, R.lvf, 1, f ? .75 : 1)} res={me.res} /> · ⏱ {ido(f ? Math.floor(d.t / 2) : d.t)}</p><button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('public', { k })}>Építés</button> <button type="button" className="btn" disabled={busy} onClick={() => act('plan', { k })}>Sorba teszem</button></> : <p className="ok">Ez már a legfejlettebb szint.</p>}</>;
}
function Orseg({ R, me, act, busy }) {
  return <><h2>Őrség: {me.guard} csapat</h2><p>Minden csapat +{me.tech.includes('banderium') ? 10 : 7} biztonságot ad. Termelésenként 2 élelmet és 1 pénzt fogyaszt, és egy dolgozót leköt.</p><p>Biztonságod <b>{me.sec}</b>, a portyázók ellen most <b>{me.risk}</b> kell. Ez idővel nő.</p><p><Cost c={R.guard} res={me.res} /></p><div className="row gap wrap"><button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('guard', { n: 1 })}>Új csapat</button><button type="button" className="btn" disabled={busy || !me.guard} onClick={() => act('guard', { n: -1 })}>Egy csapat elbocsátása</button></div>{!lv(me.b, 'watch') && <p className="small muted">Előbb őrtornyot kell építened.</p>}</>;
}

// ---------- Irányítás ----------
const Seg = ({ t, k, v, o, act, busy }) => <div className="bv-seg"><b>{t}</b><div role="group" aria-label={t}>{o.map(([id, n, x]) => <button key={id} type="button" className={v === id ? 'on' : ''} aria-pressed={v === id} disabled={busy || v === id} onClick={() => act('set', { k, v: id })}>{n}<small>{x}</small></button>)}</div></div>;
function Iranyit({ st, R, me, act, busy, camp }) {
  const G = R.gov[me.gov]; const L = R.loc[me.loc]; const hall = lv(me.b, 'hall'); const req = (d, gov) => [`${d.hall}. szintű udvar${hall >= d.hall ? ' ✓' : ''}`, d.mk && `piac${lv(me.b, 'market') ? ' ✓' : ''}`, gov && d.min > 1 && `${d.min} település${me.vill + 1 >= d.min ? ' ✓' : ''}`].filter(Boolean).join(', ');
  const lap = (id, d, gov) => { const most = id === (gov ? me.gov : me.loc); return <article key={id} className={`panel bv-gov${most ? ' on' : ''}`}><h3>{d.n}</h3><p>{d.d}</p><dl><div><dt>📜 Törvényhozás</dt><dd>{d.law}</dd></div><div><dt>🏛️ Végrehajtás</dt><dd>{d.ex}</dd></div><div><dt>⚖️ Ítélkezés</dt><dd>{d.ct}</dd></div></dl><p className="bv-gain">{[gov && `kapacitás ${d.cap}`, d.tr && `${d.tr > 0 ? '+' : ''}${d.tr} bizalom`, d.m && `+${d.m} 💰`, d.def && `+${d.def} biztonság`].filter(Boolean).join(' · ') || 'nincs külön hatása'}</p>{most ? <b className="ok">Most ez működik</b> : <><p className="small muted">Kell: {req(d, gov)}</p><button type="button" className="btn btn-sm" disabled={busy} onClick={() => act(gov ? 'gov' : 'loc', { id })}>Bevezetés · {gov ? d.cost : d.fee} 💰</button></>}</article>; };
  return <div><section className="panel"><h2>A hatalom rendje nálatok</h2><p><b>{G.n}</b>, helyben <b>{L.n.toLowerCase()}</b>. Igazgatási kapacitás: <b className={me.vill + 1 > me.admin ? 'neg' : ''}>{me.vill + 1}/{me.admin}</b> település.</p>
    <Seg t="Adó" k="tax" v={me.tax} act={act} busy={busy} o={[['low', 'Alacsony', '+1 bizalom'], ['normal', 'Közepes', '+2 💰'], ['high', 'Magas', '+5 💰, −3 bizalom']]} />
    <Seg t="Hatáskör" k="power" v={me.power} act={act} busy={busy} o={[['local', 'Helyi autonómia', '+1 bizalom'], ['balanced', 'Megosztott', 'semleges'], ['central', 'Központosítás', '+3 biztonság, −1 bizalom']]} />
    <Seg t="A falvak hozzájárulása" k="tribute" v={me.tribute} act={act} busy={busy} o={[['none', 'Nincs', '0'], ['moderate', 'Mérsékelt', `+${me.vill} 💰`], ['high', 'Magas', `+${me.vill * 3} 💰, −1 bizalom`]]} />
    <div className="row gap wrap center-v"><b>Közös program (10 💰):</b><button type="button" className="btn btn-sm" disabled={busy || st.round - me.prog_at < 5} onClick={() => act('program', { k: 'food' })}>Ellátás: +5 🌾, +3 bizalom</button><button type="button" className="btn btn-sm" disabled={busy || st.round - me.prog_at < 5} onClick={() => act('program', { k: 'infra' })}>Infrastruktúra: +4 🪵, +4 🪨</button></div></section>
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
    <h3>Gyors csere</h3><div className="bv-sor">{num('n', m.n, sm)}{sel('r', m.r, sm, 4)}<button type="button" className="btn btn-sm" disabled={busy || !mk} onClick={() => act('market', { ...m, d: 'buy' })}>Veszek ({m.n * buy} 💰)</button><button type="button" className="btn btn-sm" disabled={busy || !mk} onClick={() => act('market', { ...m, d: 'sell' })}>Eladok (+{m.n} 💰)</button></div>
    <h3>Ajánlat a többieknek</h3><div className="bv-sor">Adok {num('give_n', o.give_n, so)}{sel('give', o.give, so)} kérek {num('want_n', o.want_n, so)}{sel('want', o.want, so)}<select className="input" value={o.to} aria-label="Kinek" onChange={(e) => so('to', e.target.value)}><option value="">bárkinek</option>{st.towns.filter((t) => t.id !== me.id).map((t) => <option key={t.id} value={t.id}>{t.town}</option>)}</select><button type="button" className="btn btn-sm btn-primary" disabled={busy || !mk} onClick={() => act('offer', { ...o, to: o.to || null })}>Kiírom</button></div>
    <ul className="bv-off-l">{st.offers.map((f) => <li key={f.id}><span><b>{f.a === me.id ? 'Te' : T[f.a]?.town}</b>{f.to ? ` → ${f.to === me.id ? 'neked' : T[f.to]?.town}` : ''}: ad {f.give_n} {RES[f.give - 1][1]}, kér {f.want_n} {RES[f.want - 1][1]} <small className="muted">(még {ido(f.left)})</small></span>{f.a === me.id ? <button type="button" className="btn btn-sm" disabled={busy} onClick={() => act('recall', { id: f.id })}>Visszavonom</button> : <button type="button" className="btn btn-sm btn-primary" disabled={busy || me.res[f.want - 1] < f.want_n} onClick={() => act('take', { id: f.id })}>Elfogadom</button>}</li>)}{!st.offers.length && <li className="muted">Most nincs ajánlat.</li>}</ul></section>
    <section className="panel"><h2>Szövetségek</h2><p className="small">Szövetségesenként +5 biztonság, legfeljebb hárommal. Szövetségessel nincs határvita.</p><ul className="bv-off-l">{[...st.towns].filter((t) => t.id !== me.id).sort((a, b) => (rel(b) ? 1 : 0) - (rel(a) ? 1 : 0)).map((t) => { const r = rel(t); return <li key={t.id}><span><span className="bv-dot" style={{ background: colorOf(t.color) }} /> <b>{t.town}</b> <small className="muted">{t.name} · {t.score} pont</small></span>{r === 'csapat' ? <small className="ok">csapattárs</small> : r === 'ok' ? <button type="button" className="btn btn-sm" disabled={busy} onClick={() => window.confirm('Felbontod a szövetséget? 5 bizalomba kerül.') && act('pact', { to: t.id, k: 'break' })}>Szövetséges ✓ · felbontás</button> : r === 'ki' ? <small className="muted">ajánlat elküldve</small> : r === 'be' ? <span className="row gap"><button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => act('pact', { to: t.id })}>Elfogadom</button><button type="button" className="btn btn-sm" disabled={busy} onClick={() => act('pact', { to: t.id, k: 'no' })}>Nem</button></span> : <button type="button" className="btn btn-sm" disabled={busy} onClick={() => act('pact', { to: t.id })}>Szövetséget ajánlok</button>}</li>; })}</ul></section></div>;
}

// ---------- Rangsor, krónika ----------
function Tabla({ st, me, adm, busy }) {
  const teams = {}; st.towns.forEach((t) => { if (t.team) (teams[t.team] ||= []).push(t.score); }); const [ki, setKi] = useState(null);
  return <>{Object.keys(teams).length > 0 && <div className="bv-teams">{Object.entries(teams).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length), v.length]).sort((a, b) => b[1] - a[1]).map(([k, s, n]) => <div key={k}><b>{TEAM[k]}</b><span>{s} pont átlag</span><small>{n} település</small></div>)}</div>}
    <ol className="bv-rank">{st.towns.map((t) => <li key={t.id} className={t.id === me?.id ? 'on' : ''}><button type="button" aria-expanded={ki === t.id} onClick={() => setKi(ki === t.id ? null : t.id)}><span className="bv-dot" style={{ background: colorOf(t.color) }} /><span><b>{t.empire || t.town}</b> <small className="muted">{t.empire ? `${t.town} · ` : ''}{t.name}{t.teacher ? ' · tanár' : ''}{t.bot ? ` · ${LVL[t.bot][0].toLowerCase()} gép, ${STY[t.style]}` : ''}{t.team ? ` · ${TEAM[t.team]}` : ''}{t.on ? ' · itt van' : ''}</small></span><b>{t.score}</b></button>
      {ki === t.id && <div className="bv-mut">{MUT.map(([k, n, w]) => <div key={k}><span>{n} <small>({w}%)</small></span><i><u style={{ width: `${t.m?.[k] || 0}%` }} /></i><b>{t.m?.[k] || 0}</b></div>)}{st.host && st.state !== 'ended' && !t.bot && adm && <Nevek me={t} adm={adm} busy={busy} mas />}</div>}</li>)}</ol></>;
}
const csv = (st) => { const q = (x) => `"${String(x ?? '').replace(/"/g, '""')}"`; const L = [['Játéknév', 'Település', 'Birodalom', 'Csapat', 'Stratégiai pont (max. 800)', 'Tudás pont (max. 200)', 'Helyes válasz', 'Hibás válasz', 'Tanulási arany', 'Kutatási pont'], ...st.towns.filter((t) => !t.bot).map((t) => [t.name, t.town, t.empire, t.team ? TEAM[t.team] : '', t.score - 2 * (t.m?.k || 0), 2 * (t.m?.k || 0), t.learned, t.wrong, t.tg, t.tk])]; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`\ufeff${L.map((r) => r.map(q).join(';')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' })); a.download = `Birodalom ${st.title.replace(/[^\p{L}\p{N} ._-]/gu, '')}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
function Tanari({ st }) {
  const L = st.towns.filter((t) => !t.bot); if (!st.host || !st.teacher && !L.some((t) => t.teacher)) return null; const jo = L.reduce((n, t) => n + (t.learned || 0), 0); const ro = L.reduce((n, t) => n + (t.wrong || 0), 0);
  return <section className="panel mt"><div className="row space wrap center-v"><h2>Tanári összegzés</h2><button type="button" className="btn btn-sm" onClick={() => csv(st)}>⬇ Táblázat (CSV)</button></div><p className="small">{L.length} játékos, {jo} helyes és {ro} hibás válasz{jo + ro ? ` (${Math.round((100 * jo) / (jo + ro))}% helyes)` : ''}. Ezt csak te látod. A játékpont nem iskolai jegy.</p>
    <div className="bv-tabla"><table><thead><tr><th>Játékos</th><th>Stratégia</th><th>Tudás</th><th>✓ / ✗</th><th>🪙 / 🔬</th></tr></thead><tbody>{L.map((t) => <tr key={t.id}><td>{t.name}</td><td>{t.score - 2 * (t.m?.k || 0)}</td><td>{2 * (t.m?.k || 0)}</td><td>{t.learned} / {t.wrong}</td><td>{t.tg} / {t.tk}</td></tr>)}</tbody></table></div></section>;
}
function Rang({ st, me, adm, busy }) {
  return <><div className="bv-ket egy"><section className="panel"><h2>Rangsor</h2><p className="small muted">Koppints egy sorra: öt mutatóból áll össze a pont. A csapatpont átlag, ezért a létszám nem számít.</p><Tabla st={st} me={me} adm={adm} busy={busy} /></section><section className="panel"><h2>Krónika</h2><ul className="bv-log">{st.log.map((l, i) => <li key={`${l[0]}${i}`} className={l[2] ? 'own' : ''}><small>{l[0]}.</small> {l[1]}</li>)}</ul></section></div><Tanari st={st} /></>;
}
function Vege({ st, me, adm, ...c }) {
  const r = st.result?.towns || []; const win = st.result?.teams?.[0]; const hely = me ? r.findIndex((t) => t.id === me.id) + 1 : 0; const str = [...r].sort((a, b) => b.score - 2 * b.m.k - (a.score - 2 * a.m.k))[0]; const tm = Math.max(0, ...r.map((t) => t.m.k)); const tud = r.filter((t) => tm > 0 && t.m.k === tm); const n = (t) => t.empire || t.town; const en = st.towns.find((t) => t.id === me?.id);
  return <><section className="panel bv-vege"><h2>🏁 Vége a játéknak</h2><p className="lead">{win ? <>Győztes csapat: <b>{TEAM[win.team]}</b> ({win.score} pont átlag)</> : r[0] && <>Az első helyezett: <b>{n(r[0])}</b> – {r[0].name}</>}</p>{hely > 0 && <p>A te helyezésed: <b>{hely}.</b> a {r.length} településből, {en?.learned ?? 0} helyes válasszal.</p>}{str && <p>♟️ Legjobb stratégia: <b>{n(str)}</b> ({str.score - 2 * str.m.k} pont)</p>}{tud.length > 0 && tud.length < 6 && <p>📚 Legtöbb igazolt tudás: <b>{tud.map((t) => t.name).join(', ')}</b></p>}
    <h3>Beszéljétek meg!</h3><ul><li>Melyik államforma kinek kedvezett, és ki maradt ki a döntésekből?</li><li>Mikor nőtt az adóbevétel, és mikor csökkent miatta a bizalom?</li><li>Hol volt jobb a központosítás, és hol a helyi önállóság?</li><li>Melyik történelmi ismeret segített a legtöbbet, és miért?</li></ul>{st.host && <button type="button" className="btn btn-sm" onClick={() => window.confirm('Törlöd ezt a világot az eredményekkel együtt?') && adm('delete')}>Világ törlése</button>}</section><Rang st={st} me={me} {...c} /></>;
}
function Lobby({ st, me, adm, joinMe, busy }) {
  return <section className="panel"><h2>Gyülekező</h2><p>{st.towns.length}/40 település. {st.host ? 'Ha mindenki itt van, indítsd el a játékot!' : 'A játék vezetője hamarosan indít.'}</p>
    {me && st.s.teams > 1 && <div className="bv-sor"><b>Csapatod:</b>{Array.from({ length: st.s.teams }, (_, i) => i + 1).map((n) => <button key={n} type="button" className={`btn btn-sm${me.team === n ? ' btn-primary' : ''}`} disabled={busy} onClick={() => adm('team', { team: n })}>{TEAM[n]}</button>)}</div>}
    {me && <p><b>{me.empire || 'A birodalmadnak'}</b>{me.empire ? '' : ' még nincs neve.'} <Nevek me={me} adm={adm} busy={busy} szoveg="Elnevezem a településem és a birodalmam" /></p>}
    <ul className="bv-lob">{st.towns.map((t) => <li key={t.id}><span className="bv-dot" style={{ background: colorOf(t.color) }} /><b>{t.name}</b> <small className="muted">{t.bot ? `${LVL[t.bot][0]}, ${STY[t.style]}` : t.teacher ? 'tanár' : ''}{t.team ? ` ${TEAM[t.team]}` : ''}</small>{st.host && t.id !== me?.id && <button type="button" aria-label={`${t.name} eltávolítása`} disabled={busy} onClick={() => adm('unbot', { town: t.id })}>✕</button>}</li>)}</ul>
    {st.host && <><div className="bv-sor"><b>Gépi ellenfél:</b>{[1, 2, 3, 4].map((l) => <button key={l} type="button" className="btn btn-sm" disabled={busy || st.towns.length >= 40 || st.towns.filter((t) => t.bot).length >= 12} title={LVL[l][1]} onClick={() => adm('bot', { lvl: l })}>＋ {LVL[l][0]}</button>)}</div>
      <div className="bv-sor mt"><button type="button" className="btn btn-primary" disabled={busy || st.towns.length < 2} onClick={() => adm('start')}>▶ Indítás</button>{!me && st.teacher && <button type="button" className="btn" disabled={busy} onClick={joinMe}>🎮 Én is játszom</button>}<button type="button" className="btn btn-sm" disabled={busy} onClick={() => window.confirm('Törlöd ezt a világot?') && adm('delete')}>Törlés</button></div></>}
    {me && !st.host && <button type="button" className="btn btn-sm" disabled={busy} onClick={async () => { await adm('leave'); }}>Kilépek</button>}</section>;
}
