// Jönnek a tatárok! – /tatar (játék), /tatar/kiralysag (saját királyság), /tatar/verseny (tanári kivetítő), /tatar/verseny/:kod (csatlakozás)
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BelepoQr } from '../JoinLink.jsx';
import { useAuth } from '../App.jsx';
import { supabase } from '../supabase.js';
import { useHero } from '../hero.jsx';
import { useGyors } from '../games/Menet.jsx';
import TudasProba from '../games/TudasProba.jsx';
import { loadLexika, shuffle } from '../data.js';
import Game, { preload } from '../tatar/Game.jsx';
import { TOWNS, REAL, B, TOTAL, saved } from '../tatar/engine.js';
import { ALLITASOK, lexAllitas } from '../tatar/kerdesek.js';
import { UPG, load, store, afterGame, upgrade, today } from '../tatar/save.js';
import { sfx, wakeSound } from '../tatar/sound.js';
import './tatar.css';

const useSave = () => { const { student } = useAuth(); const who = student?.memberId || 'vendeg'; const [s, setS] = useState(() => load(who)); useEffect(() => setS(load(who)), [who]); return [s, (n) => { setS(n); store(who, n); }]; };
const Full = ({ children }) => { useEffect(() => { document.body.classList.add('tj-on'); return () => document.body.classList.remove('tj-on'); }, []); return <div className="tj-full">{children}</div>; };
const Stars = ({ n }) => <div className="tj-stars" aria-label={`${n} csillag a háromból`}>{[1, 2, 3].map((i) => <span key={i} className={i <= n ? 'on' : ''} style={{ animationDelay: `${i * 0.22}s` }}>★</span>)}</div>;

// a tanulság a diák saját adataiból
export function lesson(r) {
  if (r.kovar > 0 && r.palank > 0) return `Kőváraid: ${r.kovar}, ebből ${r.kovar - r.kovarEl} állva maradt. Palánkjaid: ${r.palank}, ebből csak ${Math.max(0, r.palank - r.palankEl)}. Most már érted, miért adott IV. Béla földet annak, aki kővárat épít.`;
  if (r.kovar > 0) return `Kőváraid: ${r.kovar}, ebből ${r.kovar - r.kovarEl} állva maradt. Ezért kért IV. Béla a tatárjárás után mindenkitől kővárat.`;
  if (r.palank > 0) return `Palánkod ${r.palank} volt, ebből ${Math.max(0, r.palank - r.palankEl)} maradt meg. 1241-ben is így jártak: a legtöbb vár fából és földből épült.`;
  return 'Vár nélkül nem volt hol megállítani őket. 1241-ben alig volt kővár az országban.';
}

export default function Tatar() {
  const [s, put] = useSave(); const hero = useHero(); const [run, setRun] = useState(null); const [res, setRes] = useState(null); const [pause, setPause] = useState(false); const { isTeacher } = useAuth(); const nav = useNavigate(); const [code, setCode] = useState('');
  useEffect(preload, []);
  useEffect(() => { const f = () => { if (document.hidden) setPause(true); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  const start = () => { wakeSound(); setRes(null); setPause(false); setRun({ id: Date.now(), opts: { seed: (Date.now() % 1e6) + 1, level: s.level, base: s.base } }); };
  useGyors(true, start); const [proba, setProba] = useState(false);
  const end = (r) => { setRes(r); const lv = run.opts.level; put(afterGame(s, r)); if (r.won && r.stars > 0 && hero?.avatar) hero.earn('birodalom', `tatar:szint:${lv}`, null, 'a megmentett országért 🏰'); };
  if (proba) return <div className="container page tj"><p className="small"><button type="button" className="btn btn-sm" onClick={() => setProba(false)}>← Jönnek a tatárok!</button></p><h1>Mit tudsz a tatárjárás koráról?</h1><TudasProba azonnal jatek="tatar" temak={['A magyar nép eredete és az Árpád-kor']} /></div>;
  if (run) return (
    <Full><div className="tj-top"><button type="button" onClick={() => setPause(!pause)} aria-label={pause ? 'Folytatás' : 'Szünet'}>{pause ? '▶' : '⏸'}</button><b>{run.opts.level}. szint</b><button type="button" onClick={() => put({ ...s, mute: !s.mute })} aria-label={s.mute ? 'Hang be' : 'Hang ki'}>{s.mute ? '🔇' : '🔊'}</button></div>
      <Game key={run.id} opts={run.opts} sound={!s.mute} paused={pause || !!res} tutorial={s.games === 0} onEnd={end} />
      {pause && !res && <div className="tj-over"><div className="tj-box"><h2>Szünet</h2><button type="button" className="tj-go" onClick={() => setPause(false)}>▶ Folytatom</button><button type="button" className="tj-sec" onClick={start}>↻ Újrakezdem</button><button type="button" className="tj-sec" onClick={() => setRun(null)}>Kilépek</button></div></div>}
      {res && <div className="tj-over"><div className="tj-box" role="dialog" aria-label="Eredmény"><h2>{res.won ? 'Túlélted! Kivonultak.' : 'Elfogtak a lovasok!'}</h2><Stars n={res.stars} />
        <div className="tj-nums"><span><b>{res.saved}%</b>megmentve</span><span><b>{res.score}</b>pont{res.score >= s.best && s.games > 1 ? ' · rekord!' : ''}</span><span><b>+{res.stones}</b>🪨 kő</span></div>
        <p>{lesson(res)}</p>{res.won && res.stars < 3 && <p className="small">A 3 csillaghoz 65% kell.</p>}{!res.won && <p className="small">Tipp: ha a nyomodban vannak, menekülj egy kész kővárba!</p>}
        <button type="button" className="tj-go" onClick={start}>{res.won && res.stars > 0 ? `▶ ${s.level}. szint` : '↻ Még egyszer!'}</button><button type="button" className="tj-sec" onClick={() => { setRun(null); setRes(null); setProba(true); }}>🎯 5 kérdés a korszakról, aranyért</button><Link className="tj-sec" to="/tatar/kiralysag">🪨 Építem a királyságom</Link><button type="button" className="tj-sec" onClick={() => setRun(null)}>Kezdőképernyő</button></div></div>}
    </Full>
  );
  return (
    <div className="container page tj"><section className="tj-hero"><div><h1>Jönnek a tatárok!</h1><p>1241. Te vagy a király. Van egy éved, kevés aranyad, és mindenki tőled vár segítséget.</p>
      <button type="button" className="tj-go" onClick={start}>▶ Játék{s.games > 0 ? ` – ${s.level}. szint` : ''}</button>{s.best > 0 && <p className="small">Rekordod: {s.best} pont</p>}</div></section>
      <ol className="tj-how"><li><b>👆 Koppints egy városra</b>Odavágtatsz, és beszeded az adót.</li><li><b>🏰 Parancsolj!</b>Kővár, palánk vagy menekítés: mindenre nem futja.</li><li><b>❄️ Bírd ki tavaszig!</b>A Duna megállítja őket. Amíg be nem fagy.</li></ol>
      <div className="tj-modes"><Link to="/tatar/kiralysag" className="tj-mode"><span aria-hidden="true">🪨</span><div><b>Az én királyságom</b><small>Fejleszd a városaidat a megszerzett kőből. Nálad most: {s.stones} kő.</small></div></Link>
        {isTeacher ? <Link to="/tatar/verseny" className="tj-mode"><span aria-hidden="true">🏆</span><div><b>Osztályverseny indítása</b><small>Kivetítőre: a diákok telefonról csatlakoznak, egyszerre játszanak.</small></div></Link>
          : <form className="tj-mode" onSubmit={(e) => { e.preventDefault(); if (/^\d{5}$/.test(code)) nav(`/tatar/verseny/${code}`); }}><span aria-hidden="true">🏆</span><div><b>Osztályverseny</b><label className="tj-code"><span className="tj-sr">Ötjegyű kód</span><input inputMode="numeric" maxLength={5} placeholder="Kód a kivetítőről" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /><button type="submit" disabled={code.length !== 5}>Belépek</button></label></div></form>}</div>
      <p className="small muted">Játék, nem pontos rekonstrukció: az arany, az idő és a városok száma egyszerűsített. A betörések irányai, a Duna szerepe és a kővárak ereje valós. <Link to="/birodalom/szcenario/tatar">Háttér a tatárjárásról</Link></p></div>
  );
}

// ---------- saját királyság ----------
export function Kiralysag() {
  const [s, put] = useSave(); const [sel, setSel] = useState(null); const [q, setQ] = useState(null); const done = Object.values(s.base).reduce((a, b) => a + b, 0); const t = sel && TOWNS[sel]; const n = sel ? s.base[sel] || 0 : 0;
  const lex = useRef([]);
  useEffect(() => { loadLexika().then((l) => { lex.current = l.filter((i) => i.s === 'tortenelem' && i.l === 'kozep' && (i.tm === 'A magyar nép eredete és az Árpád-kor' || (i.tm === 'Hódító birodalmak' && /mongol|tatár/i.test(`${i.t} ${i.x}`)))); }).catch(() => {}); }, []);
  const ask = () => setQ({ item: (Math.random() < 0.5 && lexAllitas(lex.current)) || shuffle(ALLITASOK)[0], a: null });
  const ans = (a) => { const ok = a === q.item[1]; sfx(ok ? 'jo' : 'rossz', !s.mute); setQ({ ...q, a, ok }); put({ ...s, stones: s.stones + (ok ? 4 : 0), day: { d: today(), n: s.day.n + 1 } }); };
  const buy = () => { const u = upgrade(s, sel); if (u) { put(u); sfx('kovar', !s.mute); } };
  return (
    <div className="container page tj"><p className="small"><Link to="/tatar">← Jönnek a tatárok!</Link></p><h1>Az én királyságom</h1>
      <div className="tj-stat"><span>🪨 <b>{s.stones}</b> kő</span><span>🏘️ <b>{done}</b>/{REAL.length * 3} fejlesztés</span><span>⚔️ <b>{s.level}.</b> szint</span></div>
      <div className="tj-scroll" ref={(e) => { if (e && !e.dataset.ok) { e.dataset.ok = 1; e.scrollLeft = 150; } }}><div className="tj-map"><img src="./assets/korter/birodalom/terkep/map_tatar.webp" alt="" />{REAL.map((id) => { const c = TOWNS[id]; const l = s.base[id] || 0; return <button key={id} type="button" className={`l${l}${sel === id ? ' on' : ''}`} style={{ left: `${(c.x / 1400) * 100}%`, top: `${(c.y / 989) * 100}%` }} onClick={() => setSel(id)} aria-label={`${c.name}, ${l}. fokozat`}><img src={`./assets/korter/${l >= 3 ? 'birodalom/epulet/buda_1243' : l === 2 ? 'birodalom/epulet/medieval_granary_1250' : l === 1 ? 'jatek/okor_kozepkor/piacter' : 'jatek/okor_kozepkor/paraszthaz'}.webp`} alt="" /><span>{c.name}</span></button>; })}</div></div>
      {t ? <section className="panel mt"><h2>{t.name} <small className="muted">{n}/3</small></h2>{n < 3 ? <div className="tj-upg"><span aria-hidden="true">{UPG[n][0]}</span><div><b>{UPG[n][1]}</b><p>{UPG[n][2]}</p></div><button type="button" className="btn btn-primary" disabled={s.stones < UPG[n][3]} onClick={buy}>{UPG[n][3]} 🪨</button></div> : <p>Minden fejlesztés kész. 🎉</p>}</section> : <p className="muted mt">Koppints egy városra, és fejleszd! A fejlesztés a következő játékodban segít.</p>}
      <section className="panel mt"><h2>⛏️ Kőfejtő</h2>{q ? <div className="tj-q"><p>{q.item[0]}</p>{q.a === null ? <div className="row gap"><button type="button" className="tj-yes" onClick={() => ans(true)}>✓ Igaz</button><button type="button" className="tj-no" onClick={() => ans(false)}>✗ Hamis</button></div> : <div role="status"><div className={`feedback ${q.ok ? 'ok' : 'bad'}`}><b>{q.ok ? '+4 kő!' : 'Nem talált.'}</b> {q.item[2]}</div><button type="button" className="btn btn-primary mt-s" onClick={s.day.n < 10 ? ask : () => setQ(null)}>{s.day.n < 10 ? 'Következő' : 'Kész'}</button></div>}</div>
        : s.day.n < 10 ? <><p>Igaz vagy hamis? Minden jó válasz 4 kő. Ma még {10 - s.day.n} van hátra.</p><button type="button" className="btn btn-primary" onClick={ask}>Fejtek követ</button></> : <p>Mára kifogyott a bánya. Gyere vissza holnap, vagy szerezz követ játékkal!</p>}</section>
      <p className="small muted mt">A királyságod ezen az eszközön mentődik.</p></div>
  );
}

// ---------- osztályverseny ----------
const chan = (code, part) => supabase.channel(`tatar-${code}-${part}`, { config: { broadcast: { self: false } } });
const LEVELS = [[1, 'Könnyű'], [4, 'Közepes'], [8, 'Nehéz']];
const clip = (t) => String(t || '').replace(/[<>]/g, '').trim().slice(0, 18);
export function VersenyHost() {
  const { isTeacher } = useAuth(); const [code] = useState(() => String(10000 + Math.floor(Math.random() * 90000))); const [ph, setPh] = useState('lobby'); const [lv, setLv] = useState(1); const [rows, setRows] = useState({}); const [t0, setT0] = useState(0); const [now, setNow] = useState(Date.now()); const [live, setLive] = useState(false);
  const out = useRef(null); const st = useRef({}); const ban = useRef(new Set()); const url = `${window.location.origin}${window.location.pathname}#/tatar/verseny/${code}`;
  st.current = { ...st.current, ph, lv };
  useEffect(() => {
    if (!supabase || !isTeacher) return undefined;
    const inn = chan(code, 'be').on('broadcast', { event: 'me' }, ({ payload: p }) => { if (!p || typeof p.id !== 'string' || ban.current.has(p.id)) return; const num = (v, m) => Math.max(0, Math.min(m, Number(v) || 0)); setRows((r) => (Object.keys(r).length >= 60 && !r[p.id] ? r : { ...r, [p.id]: { id: p.id, name: clip(p.name) || 'Névtelen', saved: num(p.saved, 100), guards: num(p.guards, 3), score: num(p.score, 9999), st: ['lobby', 'play', 'won', 'lost'].includes(p.st) ? p.st : 'lobby', round: num(p.round, 1e14), seen: Date.now() } })); }).subscribe();
    out.current = chan(code, 'ki'); out.current.subscribe((x) => setLive(x === 'SUBSCRIBED'));
    const beat = () => out.current?.send({ type: 'broadcast', event: 'host', payload: { ph: st.current.ph, lv: st.current.lv, seed: st.current.seed, round: st.current.round, ban: [...ban.current].slice(0, 40) } }); st.current.beat = beat;
    const a = setInterval(beat, 1500); const b = setInterval(() => setNow(Date.now()), 500);
    return () => { clearInterval(a); clearInterval(b); supabase.removeChannel(inn); supabase.removeChannel(out.current); };
  }, [code, isTeacher]);
  const go = () => { const round = Date.now(); st.current = { ...st.current, seed: (round % 1e6) + 1, round, ph: 'go' }; setPh('go'); setT0(round); st.current.beat?.(); };
  const list = Object.values(rows); const cur = ph === 'lobby' ? list.filter((r) => now - r.seen < 12000) : list.filter((r) => r.round === st.current.round).sort((a, b) => b.score - a.score || b.saved - a.saved);
  const fin = ph === 'go' && cur.length > 0 && cur.every((r) => r.st === 'won' || r.st === 'lost'); const late = ph === 'go' && now - t0 > (TOTAL + 25) * 1000;
  useEffect(() => { if (fin || late) { const t = setTimeout(() => { st.current.ph = 'end'; setPh('end'); sfx('tavasz'); }, 2500); return () => clearTimeout(t); } return undefined; }, [fin, late]);
  if (!isTeacher) return <div className="container page"><p>Versenyt tanári belépéssel lehet indítani.</p><Link className="btn" to="/tatar">← Vissza</Link></div>;
  const kick = (id) => { ban.current.add(id); setRows(({ [id]: _, ...r }) => r); };
  return (
    <div className="container page tj tj-host"><p className="small"><Link to="/tatar">← Jönnek a tatárok!</Link></p>
      {ph === 'lobby' && <div className="tj-lobby"><div className="tj-qr"><BelepoQr url={url} /></div><div><h1>Osztályverseny</h1><p>Olvassátok be a kódot, vagy a KorTérben: <b>Játék → Jönnek a tatárok!</b></p><p className="tj-big" aria-label={`Kód: ${code}`}>{code}</p><div className="row gap wrap" role="group" aria-label="Nehézség">{LEVELS.map(([l, n]) => <button key={l} type="button" className={`btn${lv === l ? ' btn-primary' : ''}`} aria-pressed={lv === l} onClick={() => setLv(l)}>{n}</button>)}</div>
        <button type="button" className="tj-go mt" disabled={!cur.length || !live} onClick={go}>▶ Indítás ({cur.length})</button>{!live && <p className="small">Kapcsolódás az élő szerverhez…</p>}</div></div>}
      {ph === 'lobby' && <div className="tj-names">{cur.length ? cur.map((r) => <span key={r.id}>{r.name}<button type="button" aria-label={`${r.name} eltávolítása`} onClick={() => kick(r.id)}>✕</button></span>) : <p className="muted">Várjuk a csapatokat…</p>}</div>}
      {ph !== 'lobby' && <><div className="row space center-v wrap"><h1>{ph === 'end' ? '🏆 Végeredmény' : 'Megy a játék!'}</h1>{ph === 'go' ? <p className="tj-clock">{Math.max(0, Math.ceil(TOTAL + 4 - (now - t0) / 1000))} mp</p> : <button type="button" className="tj-go" onClick={() => setPh('lobby')}>Új kör</button>}</div>
        <ol className="tj-race">{cur.map((r, i) => <li key={r.id} className={r.st}><b className="n">{ph === 'end' ? ['🥇', '🥈', '🥉'][i] || `${i + 1}.` : `${i + 1}.`}</b><span className="nm">{r.name}</span><span className="bar"><i style={{ width: `${r.saved}%` }} /><em>{r.saved}%</em></span><span className="s">{r.st === 'lost' ? '⛓️ elfogták' : r.st === 'won' ? '✓ túlélte' : '❤️'.repeat(r.guards)}</span><b className="p">{r.score}</b></li>)}</ol>{!cur.length && <p className="muted">Várjuk az első adatokat…</p>}
        {ph === 'go' && <button type="button" className="btn mt" onClick={() => { st.current.ph = 'end'; setPh('end'); }}>Kör lezárása</button>}
        {ph === 'end' && <section className="panel mt"><h2>Beszéljétek meg!</h2><ul><li>Mi ment jobban: sok palánk vagy kevés kővár? Miért?</li><li>Mikor változott meg a helyzet a Dunántúlon?</li><li>Kit nem tudtatok megmenteni, és miért épp őt hagytátok?</li></ul></section>}</>}
    </div>
  );
}
export function VersenyJoin() {
  const { kod } = useParams(); const { student } = useAuth(); const hero = useHero(); const [s] = useSave(); const [name, setName] = useState(student?.nickname || ''); const [inn, setInn] = useState(false); const [host, setHost] = useState(null); const [run, setRun] = useState(null); const [res, setRes] = useState(null); const [cnt, setCnt] = useState(0); const [out, setOut] = useState(false); const [seen, setSeen] = useState(Date.now());
  const me = useMemo(() => { try { const k = 'korter.tatar.id'; const v = sessionStorage.getItem(k) || crypto.randomUUID(); sessionStorage.setItem(k, v); return v; } catch { return String(Math.random()); } }, []); const up = useRef(null); const last = useRef({ st: 'lobby', saved: 0, guards: 3, score: 0, round: 0 });
  useEffect(() => { if (!inn || !supabase) return undefined; preload();
    const k = chan(kod, 'ki').on('broadcast', { event: 'host' }, ({ payload: p }) => { if (!p) return; if ((p.ban || []).includes(me)) { setOut(true); return; } setHost(p); setSeen(Date.now()); }).subscribe(); up.current = chan(kod, 'be');
    // csak küldünk ezen a csatornán, ezért nem iratkozunk fel rá: így egy osztálynyi telefon sem terheli egymást
    const send = () => { const body = { id: me, name: clip(name), ...last.current }; const c = up.current; if (!c) return; const ws = () => c.send({ type: 'broadcast', event: 'me', payload: body }); if (c.viaWs) { ws(); return; }
      // ha a szerver nem ismeri a feliratkozás nélküli küldést, áttérünk a hagyományos csatornára
      const back = () => { if (!c.viaWs) { c.viaWs = true; c.subscribe((x) => { if (x === 'SUBSCRIBED') ws(); }); } }; if (c.httpSend) c.httpSend('me', body).catch(back); else back(); };
    send(); const t = setInterval(send, 2400 + Math.random() * 600); last.current.send = undefined; up.current.now = send;
    return () => { clearInterval(t); supabase.removeChannel(k); supabase.removeChannel(up.current); }; }, [inn, kod]);
  useEffect(() => { if (!host) return; if (host.ph === 'go' && host.round && last.current.round !== host.round) { last.current = { st: 'play', saved: 100, guards: 3, score: 0, round: host.round }; setRes(null); setRun(null); setCnt(3); } if (host.ph === 'lobby' && last.current.st !== 'lobby') { last.current = { ...last.current, st: 'lobby' }; setRun(null); setRes(null); } }, [host]);
  useEffect(() => { if (cnt <= 0) return undefined; const t = setTimeout(() => { setCnt(cnt - 1); sfx('jo', !s.mute); if (cnt === 1) setRun({ id: host.round, opts: { seed: host.seed, level: host.lv } }); }, 900); return () => clearTimeout(t); }, [cnt]);
  const tick = (g) => { const v = saved(g); last.current = { ...last.current, saved: v, guards: g.guards, score: g.over ? last.current.score : Math.round((v * 5 * g.t) / TOTAL) }; };
  const end = (r) => { last.current = { ...last.current, st: r.won ? 'won' : 'lost', saved: r.saved, score: r.score }; setRes(r); up.current?.now?.(); if (hero?.avatar) hero.earn('birodalom', `tatar-verseny:${today()}`, null, 'a közös csatáért 🏆'); };
  if (!supabase) return <div className="container page"><p>A versenyhez internetkapcsolat kell.</p></div>;
  if (out) return <div className="container page"><p>A tanár eltávolított ebből a versenyből.</p><Link className="btn" to="/tatar">← Vissza</Link></div>;
  if (!inn) return <div className="container page tj"><h1>Osztályverseny</h1><p>Kód: <b>{kod}</b></p><form className="tj-join" onSubmit={(e) => { e.preventDefault(); if (clip(name)) { wakeSound(); setInn(true); } }}><label htmlFor="tj-n">Csapatnév vagy becenév</label><input id="tj-n" maxLength={18} value={name} onChange={(e) => setName(e.target.value)} /><p className="small muted">A kivetítőn látszik, ezért ne a teljes neved írd be!</p><button type="submit" className="tj-go" disabled={!clip(name)}>Csatlakozom</button></form></div>;
  if (run) return <Full><div className="tj-top"><b>{clip(name)}</b></div><Game key={run.id} opts={run.opts} sound={!s.mute} paused={!!res} tutorial onEnd={end} onTick={tick} />{res && <div className="tj-over"><div className="tj-box"><h2>{res.won ? 'Túlélted!' : 'Elfogtak!'}</h2><Stars n={res.stars} /><div className="tj-nums"><span><b>{res.saved}%</b>megmentve</span><span><b>{res.score}</b>pont</span></div><p>{lesson(res)}</p><p><b>Nézd a kivetítőt!</b></p></div></div>}</Full>;
  return <div className="container page tj tj-wait"><h1>{cnt > 0 ? cnt : host ? `Bent vagy, ${clip(name)}!` : 'Keresem a versenyt…'}</h1>{!cnt && <p>{host ? (host.ph === 'go' ? 'Ez a kör már megy, a következőben te is játszol.' : 'Várj, amíg a tanár elindítja.') : 'Ha sokáig tart, ellenőrizd a kódot!'}</p>}{host && Date.now() - seen > 8000 && <p className="small">Gyenge a kapcsolat…</p>}</div>;
}
