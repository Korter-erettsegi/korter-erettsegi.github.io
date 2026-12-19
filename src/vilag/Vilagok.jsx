// Birodalom 4.3 – világválasztó és új játék (/birodalom/vilagok)
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { supabase } from '../supabase.js';
import { useAsync } from '../useAsync.js';
import { getStudent } from '../student.js';
import { toast } from '../hero.jsx';
import { IMG, LVL, STY, TK, TKF, remember, rpc, teacherToken } from './api.js';
import './vilag.css';

const CAMPS = [['free', 'Szabad birodalomépítés', 'középkori–kora újkori modell'], ['tatar', 'Újjáépítés a tatárjárás után', '1242 utáni modell'], ['hunyadi', 'A Hunyadiak kora', '15. századi modell'], ['reform', 'A reformkor', '19. századi modell']];
const MODES = [
  { id: 'solo', ic: '👤', t: 'Egyjátékos', d: 'Te a gépi ellenfelek ellen.', tipus: 'solo', bots: [1, 2, 3], teams: 0, perc: 0 },
  { id: 'ora', ic: '⏱️', t: 'Tanórai verseny', d: 'Közös térkép, időre. A végén eredményhirdetés.', tipus: 'kozos', bots: [], teams: 0, perc: 30 },
  { id: 'csapat', ic: '🤝', t: 'Csapatjáték', d: 'Az osztály szövetségekre oszlik.', tipus: 'kozos', bots: [], teams: 2, perc: 30 },
  { id: 'vegyes', ic: '🤖', t: 'Vegyes', d: 'Diákok és gépi ellenfelek egy világban.', tipus: 'kozos', bots: [2, 2, 3, 4], teams: 0, perc: 30 },
  { id: 'hosszu', ic: '🏰', t: 'Hosszú kampány', d: 'Több órán át tart. Órán gyorsan, otthon lassan, csak napközben halad.', tipus: 'kozos', bots: [], teams: 0, perc: 0 },
];
const KERET = { alap: [40, 15], dupla: [80, 30], nincs: [0, 0] };
const ST = { lobby: 'Gyülekező', running: 'Fut', paused: 'Szünet', ended: 'Befejezve' };

export default function Vilagok() {
  const { isTeacher, student } = useAuth(); const teacher = isTeacher && !student; const nav = useNavigate();
  const [cls, setCls] = useState(''); const [play, setPlay] = useState(true); const [list, setList] = useState(null); const [err, setErr] = useState(''); const [neu, setNeu] = useState(null); const [busy, setBusy] = useState(false);
  const classes = useAsync(async () => { if (!teacher || !supabase) return []; const { data } = await supabase.from('classes').select('id,name').order('name'); return data || []; }, [teacher]);
  useEffect(() => { if (teacher && !cls && classes.data?.length) setCls(classes.data[0].id); }, [classes.data, teacher, cls]);
  const tokOf = useCallback(async (need) => (teacher ? (need ? teacherToken(cls) : null) : getStudent()?.token), [teacher, cls]);
  const load = useCallback(async () => {
    if (teacher && !cls) return; if (!teacher && !getStudent()) return;
    try { setList(await rpc('bv_list', await tokOf(play), { p_class: teacher ? cls : null })); setErr(''); } catch (e) { setErr(e.message); }
  }, [teacher, cls, play, tokOf]);
  useEffect(() => { load(); const t = setInterval(load, 8000); return () => clearInterval(t); }, [load]);

  const go = (id, tok) => { if (teacher && tok) remember(id, tok); nav(`/birodalom/vilag/${id}`); };
  const open = async (w, join) => {
    setBusy(true);
    try { const tok = await tokOf(play); if (join && tok && !w.joined) await rpc('bv_admin', tok, { p_world: w.id, p_act: 'join' }); go(w.id, tok); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); }
  };
  const create = async () => {
    setBusy(true);
    try {
      const tok = await tokOf(play || neu.tipus === 'solo');
      const id = await rpc('bv_create', tok, { p_class: teacher ? cls : null, p: { tipus: neu.tipus, title: neu.title, camp: neu.camp, perc: neu.perc, teams: neu.teams, rival: neu.rival, szint: neu.szint, targy: neu.targy, topics: neu.topics.filter((t) => neu.targy === 'vegyes' || (neu.targy === 'foldrajz') === TKF.some((x) => x[0] === t)), bots: neu.bots, style: neu.style, tick: neu.tick, home: neu.home, capg: KERET[neu.keret][0], capk: KERET[neu.keret][1], town: neu.town, empire: neu.empire } });
      go(id, tok);
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); }
  };
  if (!teacher && !student) return <div className="container page bv"><h1>🏰 Közös Birodalom</h1><p>A játékhoz lépj be az osztálykódoddal.</p></div>;
  const up = (p) => setNeu({ ...neu, ...p });
  return (
    <div className="container page bv">
      <p className="small"><Link to="/birodalom">← Trónra fel!</Link></p>
      <h1>🏰 Közös Birodalom</h1>
      <p className="lead">A településed akkor is termel és épül, amíg feladatot oldasz meg. Az igazolt tudásod arannyal és kutatási ponttal gyorsítja a fejlődést.</p>
      {teacher && <div className="row gap wrap center-v bv-tan"><label>Osztály: <select className="input" value={cls} onChange={(e) => setCls(e.target.value)}>{(classes.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div className="seg" role="group" aria-label="Tanári szerep"><button type="button" className={play ? 'on active' : ''} aria-pressed={play} onClick={() => setPlay(true)}>🎮 Én is játszom</button><button type="button" className={!play ? 'on active' : ''} aria-pressed={!play} onClick={() => setPlay(false)}>📺 Csak vezetem</button></div></div>}
      {err && <p className="feedback bad" role="alert">{err}</p>}

      <h2>Új játék</h2>
      <div className="bv-modes">{MODES.map((m) => <button key={m.id} type="button" className={neu?.id === m.id ? 'on' : ''} aria-pressed={neu?.id === m.id} onClick={() => setNeu({ ...m, title: '', camp: neu?.camp || 'free', rival: true, szint: 'kozep', targy: 'vegyes', topics: [], tick: 20, home: 'nappal', keret: m.perc || m.tipus !== 'solo' ? 'alap' : 'dupla', style: '', town: '', empire: '' })}><span aria-hidden="true">{m.ic}</span><b>{m.t}</b><small>{m.d}</small></button>)}</div>
      {neu && <section className="panel bv-new">
        <div className="bv-camps" role="group" aria-label="Korszak">{CAMPS.map(([k, t, y]) => <button key={k} type="button" className={neu.camp === k ? 'on' : ''} aria-pressed={neu.camp === k} onClick={() => up({ camp: k })}><img src={`${IMG}k_${k}.webp`} alt="" /><b>{t}</b><small>{y}</small></button>)}</div>
        <div className="bv-form">
          <label>A világ neve<input className="input" maxLength={50} value={neu.title} placeholder={neu.tipus === 'solo' ? 'Saját birodalom' : 'Osztálybirodalom'} onChange={(e) => up({ title: e.target.value })} /></label>
          <label>Időtartam<select className="input" value={neu.perc} onChange={(e) => up({ perc: +e.target.value })}><option value={0}>Hosszú kampány, nincs vége</option>{[10, 20, 30, 40, 45, 60].map((n) => <option key={n} value={n}>{n} perc</option>)}</select></label>
          {neu.tipus !== 'solo' && <label>Csapatok<select className="input" value={neu.teams} onChange={(e) => up({ teams: +e.target.value })}><option value={0}>Mindenki magáért</option>{[2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} csapat</option>)}</select></label>}
          <label>Tempó<select className="input" value={neu.tick} onChange={(e) => up({ tick: +e.target.value })}><option value={20}>élénk: 20 másodpercenként termel</option><option value={60}>közepes: percenként termel</option><option value={120}>nyugodt: 2 percenként termel</option></select></label>
          {!neu.perc && neu.tipus !== 'solo' && <label>Két óra között<select className="input" value={neu.home} onChange={(e) => up({ home: e.target.value })}><option value="nappal">lassan halad, 7 és 20 óra között</option><option value="ki">áll az idő</option></select></label>}
          <label>Tanulási jutalom kerete<select className="input" value={neu.keret} onChange={(e) => up({ keret: e.target.value })}><option value="alap">40 arany, 15 kutatási pont</option><option value="dupla">80 arany, 30 kutatási pont</option><option value="nincs">Nincs keret</option></select></label>
          {(!teacher || play || neu.tipus === 'solo') && <><label>Településed neve<input className="input" maxLength={24} value={neu.town} placeholder="ha üres, a térkép ad nevet" onChange={(e) => up({ town: e.target.value })} /></label><label>Birodalmad neve<input className="input" maxLength={24} value={neu.empire} placeholder="később is megadhatod" onChange={(e) => up({ empire: e.target.value })} /></label></>}
          <label>Feladatok tárgya<select className="input" value={neu.targy} onChange={(e) => up({ targy: e.target.value })}><option value="vegyes">Mindkettő, a játékos választ</option><option value="tortenelem">Csak történelem</option><option value="foldrajz">Csak földrajz</option></select></label>
          <label>Feladatok szintje<select className="input" value={neu.szint} onChange={(e) => up({ szint: e.target.value })}><option value="kozep">Középszint</option><option value="mind">Közép és emelt</option></select></label>
          <label className="bv-check"><input type="checkbox" checked={neu.rival} onChange={(e) => up({ rival: e.target.checked })} /> Határvita engedélyezve (kezdővédelem után)</label>
        </div>
        <fieldset><legend>Gépi ellenfelek ({neu.bots.length})</legend><div className="bv-bots">{[1, 2, 3, 4].map((l) => { const n = neu.bots.filter((b) => b === l).length; return <div key={l}><b>{LVL[l][0]}</b><small>{LVL[l][1]}</small><span className="bv-step"><button type="button" aria-label={`${LVL[l][0]}: kevesebb`} disabled={!n} onClick={() => { const b = [...neu.bots]; b.splice(b.indexOf(l), 1); up({ bots: b }); }}>−</button><output>{n}</output><button type="button" aria-label={`${LVL[l][0]}: több`} disabled={neu.bots.length >= 12} onClick={() => up({ bots: [...neu.bots, l] })}>＋</button></span></div>; })}</div><label className="bv-check">Játékstílus: <select className="input" value={neu.style} onChange={(e) => up({ style: e.target.value })}><option value="">vegyes</option>{Object.entries(STY).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label><p className="small muted">A gép ugyanazokkal a szabályokkal és költségekkel játszik, mint te. Csak a döntései jobbak.</p></fieldset>
        <fieldset><legend>A feladatok témája</legend>{[['tortenelem', '📜 Történelem', TK.map((t) => [t, t.slice(3)])], ['foldrajz', '🌍 Földrajz', TKF]].filter(([k]) => neu.targy === 'vegyes' || neu.targy === k).map(([k, c, l]) => <div key={k}>{neu.targy === 'vegyes' && <b className="small">{c}</b>}<div className="bv-topics">{l.map(([t, n]) => <label key={t} className="bv-check"><input type="checkbox" checked={neu.topics.includes(t)} onChange={() => up({ topics: neu.topics.includes(t) ? neu.topics.filter((x) => x !== t) : [...neu.topics, t] })} /> {n}</label>)}</div></div>)}<p className="small muted">Ha egyet sem jelölsz be, a kutatási ág adja a témát: védelemhez például az Árpád-kor és a török kor.</p></fieldset>
        <button type="button" className="btn btn-primary" disabled={busy || (neu.tipus === 'solo' && !neu.bots.length) || (teacher && !cls)} onClick={create}>{neu.tipus === 'solo' ? 'Indítás' : 'Világ létrehozása'}</button>{neu.tipus === 'solo' && !neu.bots.length && <span className="small muted"> Válassz legalább egy ellenfelet!</span>}
      </section>}

      <h2 className="mt">{teacher ? 'Az osztály világai' : 'Világaim és az osztály világai'}</h2>
      {list && !list.length && <p className="muted">Még nincs világ. Indíts egyet!</p>}
      <div className="bv-list">{(list || []).map((w) => <article key={w.id} className="panel"><img src={`${IMG}k_${w.s.camp}.webp`} alt="" /><div><h3>{w.title}</h3><p className="small muted">{w.s.tipus === 'solo' ? 'Egyjátékos' : w.s.rounds ? 'Időre' : 'Hosszú kampány'}{w.s.teams ? ` · ${w.s.teams} csapat` : ''} · {w.people} játékos{w.n > w.people ? `, ${w.n - w.people} gép` : ''} · {w.host}</p><p><span className={`bv-st ${w.state}`}>{ST[w.state]}</span> {w.state !== 'lobby' && <small>{w.round}. kör</small>}</p></div>
        <div className="bv-go">{w.joined || w.state === 'ended' || (teacher && !play) ? <button type="button" className="btn btn-primary" disabled={busy} onClick={() => open(w)}>{w.state === 'ended' ? 'Eredmény' : 'Megnyitás'}</button> : <button type="button" className="btn btn-primary" disabled={busy || w.n >= 40} onClick={() => open(w, true)}>Csatlakozom</button>}</div></article>)}</div>
    </div>
  );
}
