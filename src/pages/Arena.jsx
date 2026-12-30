// Aréna: területfoglaló kvízcsata a Kárpát-medence hatszögtérképén, aranytéttel
import { kerdez } from '../kerdez.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSubject, SubjectTabs, subjOf, getSubject, setSubject as setGlobal } from '../subject.jsx';
import { supabase } from '../supabase.js';
import { getStudent } from '../student.js';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import { loadLexika, uniqueInOrder } from '../data.js';
import { toast, useHero } from '../hero.jsx';
import { arenaLink, BelepoQr } from '../JoinLink.jsx';
import { Indul, MenetVege, useGyors, useMenet } from '../games/Menet.jsx';
import { szovegBej } from '../games/tudas.js';
import { ensureLexikon } from '../lexikonSync.js';

export const COLORS = ['#e74c3c', '#2e86de', '#27ae60', '#f39c12', '#8e44ad', '#16a085', '#d35400', '#c2185b', '#5d6d7e', '#7cb342', '#00838f', '#6d4c41'];
const CATS = [
  ['kronologia', '⏳ Kronológia', 'tortenelem'],
  ['évszám', '📅 Évszámok', 'tortenelem'],
  ['fogalom', '💡 Fogalmak', null],
  ['személy', '👤 Személyek', 'tortenelem'],
  ['topográfia', '🗺️ Topográfia', null],
];
const LEVELS = [['konnyu', 'Könnyű (középszint)'], ['vegyes', 'Vegyes'], ['nehez', 'Nehéz (emelt szint)']];

// A tanár saját játékosa osztályonként (token), és melyik meccsben játszik vele
const TT_KEY = 'kortar-tanar-jatekos';
const TA_KEY = 'kortar-tanar-arena';
const readJ = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
const writeJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* nincs tárhely */ } };
export async function teacherToken(classId) {
  const m = readJ(TT_KEY);
  if (m[classId]) return m[classId];
  const { data, error } = await supabase.rpc('teacher_arena_token', { p_class: classId });
  if (error) throw new Error(error.message);
  writeJ(TT_KEY, { ...m, [classId]: data });
  return data;
}
const rememberArena = (arenaId, tok) => writeJ(TA_KEY, { ...readJ(TA_KEY), [arenaId]: tok });
const arenaToken = (arenaId) => readJ(TA_KEY)[arenaId] || null;

// diák: token; tanár: a saját játékos-tokenje, vagy p_token = null (nézői/vezetői mód)
async function call(fn, args = {}, tok) {
  if (!supabase) throw new Error('A tárhely nincs beállítva.');
  const st = getStudent();
  const { data, error } = await supabase.rpc(fn, { p_token: tok !== undefined ? tok : (st?.token ?? null), ...args });
  if (error) {
    if (/Could not find the function|does not exist/i.test(error.message)) throw new Error('Az Aréna most nem érhető el, próbáld később!');
    throw new Error(error.message);
  }
  return data;
}

// a térkép mezőin a vendég, a diákfiók és a gép neve röviden fér el
const terkepNev = (n) => String(n || '').replace(/^(Vendég|Diák) [0-9A-F]{6}$/, '$1').replace(' (gép)', '');

function describe(s) {
  const cats = (s.cats || []).map((c) => CATS.find((x) => x[0] === c)?.[1]).filter(Boolean).join(', ') || 'minden téma';
  const goal = s.mode === 'points' ? `${s.target} pontig` : `${s.minutes} perc`;
  return `${cats} · ${LEVELS.find((l) => l[0] === s.level)?.[1] || ''} · ${goal} · ${s.stake ? `tét: ${s.stake} 🪙` : 'ingyenes'}`;
}

// ---------- Lista és új meccs ----------
// egykoppintásos meccs: három perc, egy haladó gépi ellenfél, tét nélkül
async function gyorsMeccs(subject, tok, cls = null) {
  const id = await call('arena_create', { p_class: cls, p_settings: { map: 'hex', title: 'Gyors meccs', subject, cats: subject === 'foldrajz' ? ['fogalom', 'topográfia'] : ['kronologia', 'évszám', 'fogalom', 'személy'], eras: [], level: 'konnyu', mode: 'time', minutes: 3, target: 200, stake: 0, seconds: 25 } }, tok);
  await call('arena_bot', { p_arena: id, p_level: 2, p_remove: null }, tok); await call('arena_start', { p_arena: id }, tok); return id;
}

export function ArenaList() {
  const [subject] = useSubject();
  const inSubj = (a) => { const k = a.settings?.subject || 'tortenelem'; return k === 'mind' || k === subject; };
  const { isTeacher, student } = useAuth();
  const teacher = isTeacher && !student;
  const nav = useNavigate();
  const [cls, setCls] = useState('');
  const classes = useAsync(async () => {
    if (!teacher || !supabase) return [];
    const { data } = await supabase.from('classes').select('id,name').order('name');
    return data || [];
  }, [teacher]);
  useEffect(() => { if (teacher && !cls && classes.data?.length) setCls(classes.data[0].id); }, [classes.data]);
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [lexMsg, setLexMsg] = useState('');
  useEffect(() => { if (teacher) ensureLexikon(setLexMsg); }, [teacher]);
  // tanár: játékosként (saját tokennel) vagy csak vezetőként
  const [play, setPlay] = useState(() => localStorage.getItem('kortar-tanar-jatszik') !== '0');
  const [tok, setTok] = useState(undefined);
  useEffect(() => {
    if (!teacher || !cls) { setTok(undefined); return; }
    try { localStorage.setItem('kortar-tanar-jatszik', play ? '1' : '0'); } catch { /* nincs tárhely */ }
    if (!play) { setTok(null); return; }
    teacherToken(cls).then(setTok).catch((e) => { setErr(e.message); setTok(null); });
  }, [teacher, cls, play]);
  const ready = !teacher || (cls && tok !== undefined);
  const myTok = teacher ? tok : undefined;
  const challenges = useAsync(async () => {
    if (!ready || (teacher && !tok)) return [];
    return call('arena_my_challenges', {}, myTok);
  }, [ready, tok, list?.length]);

  const [gyHiba, setGyHiba] = useState(false);
  const { indul } = useGyors(Boolean(ready && (student || (teacher && tok))), () => gyorsMeccs(subject, myTok, teacher ? cls : null).then((id) => { if (teacher) rememberArena(id, tok); nav(`/arena/${id}`, { replace: true }); }).catch((e) => { setGyHiba(true); toast(e.message, 'bad'); }), gyHiba || (teacher && classes.data?.length === 0));

  const load = useCallback(async () => {
    if (!ready) return;
    try { setList(await call('arena_list', { p_class: teacher ? cls : null }, myTok)); setErr(''); }
    catch (e) { setErr(e.message); }
  }, [teacher, cls, ready, myTok]);
  useEffect(() => { load(); const id = setInterval(load, 5000); return () => clearInterval(id); }, [load]);

  const join = async (a) => {
    try {
      if (!a.joined && (!teacher || tok) && a.state !== 'end') await call('arena_join', { p_arena: a.id }, myTok);
      if (teacher && tok) rememberArena(a.id, tok);
      nav(`/arena/${a.id}`);
    } catch (e) { toast(e.message, 'bad'); }
  };

  if (indul && !gyHiba) return <Indul />;
  return (
    <div className="container page arena-page">
      <section className="arena-hero">
        <div>
          <p className="emp-kicker">⚔️ TérHarc</p>
          <h1>Foglald el a Kárpát-medencét!</h1>
          <p className="lead">Válaszolj helyesen, és a mező a tiéd. Ellenfél mezőjét is elfoglalhatod – ő pontot veszít. A győztes elviszi a teljes tétet, és új tartományt kap a birodalmába.</p>
        </div>
        <div className="arena-hero-map" aria-hidden="true"><MiniHex /></div>
      </section>

      <div className="row gap wrap" style={{ alignItems: 'center', marginBottom: 14 }}>
        {teacher && (
          <>
            <select className="input" value={cls} onChange={(e) => setCls(e.target.value)}>
              {(classes.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="seg">
              <button className={play ? 'active' : ''} onClick={() => setPlay(true)}>🎮 Én is játszom</button>
              <button className={!play ? 'active' : ''} onClick={() => setPlay(false)}>📺 Csak vezetem (kivetítő)</button>
            </div>
          </>
        )}
        <button className="btn btn-primary" onClick={() => setShowNew((x) => !x)}>{showNew ? 'Mégse' : '＋ Új meccs'}</button>
        {!teacher && <Link className="btn" to="/birodalom">🏰 Birodalmam</Link>}
      </div>

      {lexMsg && <p className="muted">{lexMsg}</p>}
      {(challenges.data || []).length > 0 && (
        <div className="arena-challenges">
          {challenges.data.map((c) => (
            <div key={c.id} className="arena-challenge">
              <span className="arena-ch-icon">⚔️</span>
              <span><b>{c.from}</b> kihívott: „{c.title}” {Number(c.stake) ? `· tét: ${c.stake} 🪙` : '· ingyenes'}</span>
              <button className="btn btn-primary btn-sm" onClick={() => join({ id: c.id, joined: false, state: 'lobby' })}>Elfogadom!</button>
            </div>
          ))}
        </div>
      )}
      {showNew && ready && <NewArena teacher={teacher} cls={cls} tok={myTok} onCreated={(id) => { if (teacher && tok) rememberArena(id, tok); nav(`/arena/${id}`); }} />}
      {err && <p className="error">{err}</p>}

      <h2>Meccsek</h2>
      {list && list.filter(inSubj).length === 0 && <p className="muted">{subject === 'foldrajz' ? 'Földrajzból' : 'Történelemből'} még nincs meccs. Indíts egyet!</p>}
      <div className="arena-list">
        {(list || []).filter(inSubj).map((a) => (
          <div key={a.id} className={`card arena-item state-${a.state}`}>
            <div>
              <h3>{a.title} {a.invited && a.state === 'lobby' && !a.joined && <span className="badge badge-hot">⚔️ Kihívtak!</span>} <span className={`badge badge-${a.state}`}>{a.state === 'lobby' ? 'Várakozik' : a.state === 'running' ? 'Folyik' : 'Véget ért'}</span></h3>
              <p className="small muted">{describe(a.settings)}</p>
              {(a.host_name || a.invited_names?.length > 0) && <p className="small">{a.host_name && <>🛡️ {a.host_name}</>}{a.invited_names?.length > 0 && <> · kihívottak: {a.invited_names.join(', ')}</>}</p>}
              <p className="small">👥 {a.players} játékos · 💰 kassza: {a.pot} 🪙
                {a.result?.winners?.length > 0 && <> · 🏆 {a.result.winners.map((w) => w.nickname).join(', ')}</>}</p>
            </div>
            <div>
              {a.state === 'end'
                ? <Link className="btn btn-sm" to={`/arena/${a.id}`}>Eredmény</Link>
                : <button className="btn btn-primary btn-sm" onClick={() => join(a)}>
                    {teacher && !tok ? 'Megnyitás' : a.joined ? 'Vissza a meccsbe' : a.state === 'lobby' ? (a.settings.stake ? `Belépés (${a.settings.stake} 🪙)` : 'Belépés (ingyenes)') : 'Beszállás'}
                  </button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const MAP_ERA = {
  okor: ['1. Az ókor'], istvan: ['2. A középkor'], kozepkor: ['2. A középkor'], ketresz: ['3. A kora újkor'], haromresz: ['3. A kora újkor'],
  habsburg: ['3. A kora újkor', '4. Az újkor'], monarchia: ['4. Az újkor'], becsi: ['5. A világháborúk kora'], hideghaboru: ['6. A hidegháború kora'], ma: ['7. A jelenkor'],
};
const MAP_TITLE = {
  hex: 'Aréna', okor: 'Harc Pannoniáért', istvan: 'Szent István vármegyéi', kozepkor: 'A Magyar Királyság', ketresz: 'Ferdinánd vagy János?', haromresz: 'A hódoltság kora',
  habsburg: 'A Habsburg Birodalom', monarchia: 'A Monarchia', becsi: 'A bécsi döntések', hideghaboru: 'A szovjet blokk', ma: 'Megyék csatája',
};

function NewArena({ teacher, cls, tok, onCreated }) {
  const lex = useAsync(loadLexika, []);
  const roster = useAsync(async () => {
    try { return await call('class_roster', { p_class: teacher ? cls : null }, tok); } catch { return []; }
  }, [cls, tok]);
  const [invite, setInvite] = useState([]);
  const maps = useAsync(async () => {
    const { data } = await supabase.rpc('arena_map_list_get');
    return data || [];
  }, []);
  const [s, setS] = useState({ map: 'hex', title: 'Aréna', subject: getSubject(), cats: ['kronologia', 'évszám', 'fogalom', 'személy'], eras: [], level: 'vegyes', mode: 'time', minutes: 8, target: 200, stake: 10, seconds: 20 });
  const [busy, setBusy] = useState(false);
  const eras = useMemo(() => uniqueInOrder((lex.data || []).filter((x) => s.subject === 'mind' || x.s === s.subject).map((x) => x.tk)), [lex.data, s.subject]);
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const toggle = (k, v) => setS((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));
  const cats = CATS.filter(([, , subj]) => !subj || s.subject !== 'foldrajz');

  const create = async () => {
    setBusy(true);
    try {
      const body = { ...s, cats: s.cats.filter((c) => cats.some((x) => x[0] === c)) };
      const id = await call('arena_create', { p_class: teacher ? cls : null, p_settings: body }, tok);
      if (invite.length) await call('arena_invite', { p_arena: id, p_members: invite }, tok);
      onCreated(id);
    } catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  };

  return (
    <div className="card arena-new">
      <div className="arena-form">
        <label className="field-label">A meccs neve</label>
        <input className="input" value={s.title} maxLength={50} onChange={(e) => set('title', e.target.value)} />

        <label className="field-label">Csatatér</label>
        <div className="map-pick">
          {(maps.data || [{ id: 'hex', name: 'Kárpát-medence várai', period: 'Hatszögtérkép', tiles: 32 }]).map((m) => (
            <button key={m.id} type="button" className={`map-card${s.map === m.id ? ' active' : ''}`}
              onClick={() => setS((x) => ({ ...x, map: m.id, title: x.title === 'Aréna' || Object.values(MAP_TITLE).includes(x.title) ? (MAP_TITLE[m.id] || x.title) : x.title, eras: MAP_ERA[m.id] && x.subject !== 'foldrajz' ? MAP_ERA[m.id] : x.eras }))}>
              <span className="map-thumb">{m.id === 'hex' ? <MiniHex /> : <GeoMap mapId={m.id} tiles={[]} players={[]} small />}</span>
              <b>{m.name}</b>
              <span className="small muted">{m.period} · {m.tiles} terület</span>
            </button>
          ))}
        </div>
        <p className="small muted">A térkép kiválasztásakor a kérdések korszakát is beállítom hozzá – lent módosíthatod.</p>

        <label className="field-label">Tantárgy</label>
        <div className="seg">
          {[['tortenelem', 'Történelem'], ['foldrajz', 'Földrajz']].map(([k, l]) => (
            <button key={k} className={s.subject === k ? 'active' : ''} onClick={() => { setGlobal(k); setS((x) => ({ ...x, subject: k, eras: [] })); }}>{l}</button>
          ))}
        </div>

        <label className="field-label">Témák</label>
        <div className="chips">
          {cats.map(([k, l]) => <button key={k} className={`chip${s.cats.includes(k) ? ' active' : ''}`} onClick={() => toggle('cats', k)}>{l}</button>)}
        </div>

        <label className="field-label">Korszak / témakör <span className="muted small">(ha egyiket sem jelölöd: mind)</span></label>
        <div className="chips">
          {eras.map((e) => <button key={e} className={`chip${s.eras.includes(e) ? ' active' : ''}`} onClick={() => toggle('eras', e)}>{e}</button>)}
        </div>

        <label className="field-label">Nehézség</label>
        <div className="seg">
          {LEVELS.map(([k, l]) => <button key={k} className={s.level === k ? 'active' : ''} onClick={() => set('level', k)}>{l}</button>)}
        </div>

        <label className="field-label">Meddig tart?</label>
        <div className="seg">
          <button className={s.mode === 'time' ? 'active' : ''} onClick={() => set('mode', 'time')}>⏱️ Időre</button>
          <button className={s.mode === 'points' ? 'active' : ''} onClick={() => set('mode', 'points')}>🎯 Pontcélig</button>
        </div>
        <div className="row gap wrap" style={{ marginTop: 8 }}>
          {s.mode === 'time'
            ? <label className="arena-num">Játékidő <input className="input" type="number" min="2" max="45" value={s.minutes} onChange={(e) => set('minutes', +e.target.value)} /> perc</label>
            : <label className="arena-num">Pontcél <input className="input" type="number" min="50" max="1000" step="10" value={s.target} onChange={(e) => set('target', +e.target.value)} /> pont</label>}
          <label className="arena-num">Idő kérdésenként <input className="input" type="number" min="10" max="60" value={s.seconds} onChange={(e) => set('seconds', +e.target.value)} /> mp</label>
        </div>

        <label className="field-label">Kit hívsz ki? <span className="muted small">(ha senkit sem jelölsz: bárki beléphet)</span></label>
        <div className="chips">
          {(roster.data || []).map((r) => (
            <button key={r.id} type="button" className={`chip${invite.includes(r.id) ? ' active' : ''}`}
              onClick={() => setInvite((x) => (x.includes(r.id) ? x.filter((y) => y !== r.id) : [...x, r.id]))}>
              {r.recent ? '🟢 ' : ''}{r.teacher ? '🎓 ' : ''}{r.nickname}{r.level ? ` · ${r.level}. szint` : ''}
            </button>
          ))}
          {roster.data?.length === 0 && <span className="small muted">Még nincs más az osztályban.</span>}
        </div>
        {invite.length > 0 && <p className="small">⚔️ {invite.length} játékost hívsz ki – a kezdőlapjukon és az Arénában is megjelenik a kihívás.</p>}

        <label className="field-label">Tét (arany / fő)</label>
        <div className="row gap" style={{ alignItems: 'center' }}>
          <input type="range" min="0" max="50" step="5" value={s.stake} onChange={(e) => set('stake', +e.target.value)} />
          <b>{s.stake ? `${s.stake} 🪙` : 'Ingyenes meccs'}</b>
        </div>
        <p className="small muted">Mindenki ennyit tesz be a kasszába (legfeljebb 50); a győztes viszi az egészet, és új tartományt kap. 0 = ingyenes meccs: nincs tét, a győztes tartományt akkor is kap.</p>
        <button className="btn btn-primary" disabled={busy || !s.cats.length} onClick={create}>Meccs létrehozása</button>
      </div>
    </div>
  );
}

// ---------- Hatszögtérkép ----------
const R = 30;
const hexXY = (q, r) => [R * Math.sqrt(3) * (q + r / 2), R * 1.5 * r];
const hexPts = (x, y, rr = R - 1.5) => Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 180) * (60 * i - 30);
  return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`;
}).join(' ');

function HexMap({ tiles, players, me, onPick, targets, flash }) {
  const colorOf = useMemo(() => Object.fromEntries((players || []).map((p) => [p.id, COLORS[p.color % COLORS.length]])), [players]);
  const nameOf = useMemo(() => Object.fromEntries((players || []).map((p) => [p.id, terkepNev(p.nickname)])), [players]);
  const xs = tiles.map((t) => [t.x, t.y]);
  const minX = Math.min(...xs.map((p) => p[0])) - R - 6, maxX = Math.max(...xs.map((p) => p[0])) + R + 6;
  const minY = Math.min(...xs.map((p) => p[1])) - R - 6, maxY = Math.max(...xs.map((p) => p[1])) + R + 6;
  return (
    <svg className="hexmap" viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} role="img" aria-label="Az aréna térképe">
      <defs>
        <pattern id="hm-water" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 6 q3 -3 6 0 t6 0" stroke="#bfe0f5" fill="none" /></pattern>
      </defs>
      <rect x={minX} y={minY} width={maxX - minX} height={maxY - minY} fill="url(#hm-water)" />
      {tiles.map((t) => {
        const [x, y] = [t.x, t.y];
        const own = t.owner;
        const isMine = own && own === me;
        const can = targets?.has(t.tile);
        const c = own ? colorOf[own] : null;
        return (
          <g key={t.tile} className={`hex${can ? ' can' : ''}${isMine ? ' mine' : ''}${flash === t.tile ? ' flash' : ''}`} onClick={() => can && onPick?.(t.tile)}>
            <polygon points={hexPts(x, y)} fill={c || '#e9e1c8'} fillOpacity={c ? 0.85 : 1} stroke={can ? '#ffd23f' : '#9c8b6a'} strokeWidth={can ? 3 : 1.2} />
            {own && <polygon points={hexPts(x, y, R - 7)} fill="none" stroke="#fff" strokeOpacity=".5" />}
            <text x={x} y={y - 3} textAnchor="middle" fontSize={t.name.length > 12 ? 6.2 : t.name.length > 9 ? 7.2 : 8.5} fontWeight="700" fill={c ? '#fff' : '#4a3b2a'}>{t.name}</text>
            <text x={x} y={y + 10} textAnchor="middle" fontSize="8" fill={c ? '#fff' : '#8a7a5a'}>{own ? nameOf[own] : can ? '⚔️' : ''}</text>
            {isMine && <text x={x} y={y + 20} textAnchor="middle" fontSize="9">🏰</text>}
          </g>
        );
      })}
    </svg>
  );
}

// Valódi történelmi térkép (előre vetített SVG-útvonalak, public/map/arena/*.json)
const geoCache = {};
function useGeo(id) {
  const [g, setG] = useState(geoCache[id] || null);
  useEffect(() => {
    if (!id || id === 'hex' || geoCache[id]) { setG(geoCache[id] || null); return; }
    fetch(`./map/arena/${id}.json`).then((r) => r.json()).then((d) => { geoCache[id] = d; setG(d); }).catch(() => setG(null));
  }, [id]);
  return g;
}

function GeoMap({ mapId, tiles, players, me, onPick, targets, flash, small }) {
  const geo = useGeo(mapId);
  const colorOf = useMemo(() => Object.fromEntries((players || []).map((p) => [p.id, COLORS[p.color % COLORS.length]])), [players]);
  const nameOf = useMemo(() => Object.fromEntries((players || []).map((p) => [p.id, terkepNev(p.nickname)])), [players]);
  const byTile = useMemo(() => new Map((tiles || []).map((t) => [t.tile, t])), [tiles]);
  if (!geo) return <div className="geomap-loading">Térkép betöltése…</div>;
  const fs = (a) => Math.max(7, Math.min(15, Math.sqrt(a) / 8.5));
  return (
    <div className="geomap-wrap">
      <svg className="geomap" viewBox={`0 0 ${geo.w} ${geo.h}`} role="img" aria-label={geo.name}>
        <defs>
          <filter id="gm-shadow" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity=".25" /></filter>
        </defs>
        <rect width={geo.w} height={geo.h} fill="#cfe3f0" />
        <path d={geo.outline} fill="#fff" filter="url(#gm-shadow)" />
        {geo.tiles.map((f) => {
          const t = byTile.get(f.tile) || {};
          const own = t.owner;
          const can = targets?.has(f.tile);
          const fill = own ? colorOf[own] : (geo.zones[f.zone]?.color || '#eee');
          return (
            <path key={f.tile} d={f.d} className={`geo-tile${can ? ' can' : ''}${flash === f.tile ? ' flash' : ''}${own && own === me ? ' mine' : ''}`}
              fill={fill} fillOpacity={own ? 0.82 : 1} stroke={can ? '#ffb400' : '#6f604a'} strokeWidth={can ? 2.6 : 0.8}
              onClick={() => can && onPick?.(f.tile)}>
              <title>{f.name}{own ? ` – ${nameOf[own]}` : ''}</title>
            </path>
          );
        })}
        {geo.lakes.map((d, i) => <path key={`l${i}`} d={d} fill="#9cc9ea" pointerEvents="none" />)}
        {geo.rivers.map((r, i) => <path key={`r${i}`} d={r.d} fill="none" stroke="#5a9fd6" strokeWidth={Math.max(0.7, 2.6 - r.w * 0.25)} strokeLinecap="round" pointerEvents="none" opacity=".85" />)}
        {!small && geo.tiles.map((f) => {
          const t = byTile.get(f.tile) || {};
          const own = t.owner;
          const size = fs(f.a);
          return (
            <g key={`t${f.tile}`} pointerEvents="none" className="geo-label">
              <text x={f.x} y={f.y} textAnchor="middle" fontSize={size} fontWeight="700" fill={own ? '#fff' : '#3a2e1e'} stroke={own ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.8)'} strokeWidth="2.4" paintOrder="stroke">{f.name}</text>
              {own && <text x={f.x} y={f.y + size + 2} textAnchor="middle" fontSize={size * 0.85} fill="#fff" stroke="rgba(0,0,0,.35)" strokeWidth="2" paintOrder="stroke">{own === me ? '🏰 ' : ''}{nameOf[own]}</text>}
              {!own && targets?.has(f.tile) && <text x={f.x} y={f.y + size + 3} textAnchor="middle" fontSize={size}>⚔️</text>}
            </g>
          );
        })}
      </svg>
      {!small && (
        <div className="geo-legend">
          <b>{geo.name}</b> <span className="muted">· {geo.period}</span>
          <div className="geo-zones">
            {Object.entries(geo.zones).map(([k, z]) => <span key={k}><i style={{ background: z.color }} />{z.name}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}

function MiniHex() {
  const cells = [[0, 0, 0], [1, 0, 1], [2, 0, -1], [0, 1, 2], [1, 1, 0], [-1, 1, 1], [-1, 2, 2], [0, 2, -1], [1, 2, 3]];
  return (
    <svg viewBox="-80 -40 230 150">
      {cells.map(([q, r, o], i) => {
        const [x, y] = hexXY(q, r);
        return <polygon key={i} points={hexPts(x, y)} fill={o >= 0 ? COLORS[o] : '#e9e1c8'} stroke="#fff" strokeWidth="2" className="mini-hex" style={{ animationDelay: `${i * 0.3}s` }} />;
      })}
    </svg>
  );
}

// ---------- A meccs ----------
export function ArenaGame() { const { id } = useParams(); return <Meccs key={id} id={id} />; }
function Meccs({ id }) {
  const { isTeacher, student } = useAuth();
  const teacher = isTeacher && !student;
  const [tok, setTok] = useState(() => (isTeacher && !student ? arenaToken(id) : undefined));
  const hero = useHero(); const menet = useMenet('arena'); const [ujul, setUjul] = useState(false); const nav = useNavigate();
  const [st, setSt] = useState(null);
  const teamPaid = useRef(false);
  const [err, setErr] = useState('');
  const [ask, setAsk] = useState(null);
  const [res, setRes] = useState(null);
  const [left, setLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(null);
  const skew = useRef(0);

  const load = useCallback(async () => {
    try {
      const s = await call('arena_state', { p_arena: id }, tok);
      skew.current = Date.parse(s.now) - Date.now();
      setSt(s);
      if (s.ask && !ask) setAsk({ ...s.ask, at: Date.now() - (((s.settings.seconds || 20) - s.ask.left) * 1000) });
      setErr('');
    } catch (e) { setErr(e.message); }
  }, [id, ask, tok]);
  useEffect(() => { load(); const t = setInterval(load, 1500); return () => clearInterval(t); }, [load]);

  // visszaszámláló a kérdésre
  useEffect(() => {
    if (!ask) return;
    const lim = st?.settings?.seconds || 20;
    const t = setInterval(() => setLeft(Math.max(0, lim - (Date.now() - ask.at) / 1000)), 200);
    return () => clearInterval(t);
  }, [ask, st?.settings?.seconds]);

  const [clock, setClock] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setClock(Date.now()), 1000); return () => clearInterval(t); }, []);

  const me = st?.me;
  const targets = useMemo(() => {
    if (!st || st.state !== 'running' || !me || ask) return new Set();
    const mine = st.tiles.filter((t) => t.owner === me);
    const byTile = new Map(st.tiles.map((t) => [t.tile, t]));
    const out = new Set();
    if (mine.length) {
      mine.forEach((t) => (t.nb || []).forEach((k) => { const n = byTile.get(k); if (n && n.owner !== me) out.add(n.tile); }));
    } else {
      const free = st.tiles.filter((t) => !t.owner);
      (free.length ? free : st.tiles).forEach((t) => out.add(t.tile));
    }
    return out;
  }, [st, me, ask]);

  const pick = async (tile) => {
    if (busy) return;
    setBusy(true); setRes(null);
    try {
      const q = await call('arena_ask', { p_arena: id, p_tile: tile }, tok);
      setAsk({ ...q, at: Date.now() });
    } catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    if (st?.state === 'end' && !teamPaid.current && !teacher && !st.result?.cancelled) { teamPaid.current = true; hero?.team?.('arena', id); }
  }, [st?.state]);
  const answer = async (i) => {
    if (busy || !ask) return;
    setBusy(true);
    try {
      const r = await call('arena_answer', { p_arena: id, p_choice: i }, tok);
      setRes({ ...r, picked: i, ask });
      if (!teacher && ask.o?.length) menet.valasz(!!r.ok, szovegBej('arena', ask.q, ask.o, ask.o[r.correct], i < 0 ? 'lejárt az idő' : ask.o[i], ''), 'arena', 'topografia');
      if (r.ok) setFlash(ask.tile);
      setTimeout(() => { setRes(null); setAsk(null); setFlash(null); load(); }, r.ok ? 1300 : 2200);
    } catch (e) { toast(e.message, 'bad'); setAsk(null); }
    finally { setBusy(false); }
  };
  // lejárt idő → automatikusan rossz válasz
  useEffect(() => { if (ask && !res && left <= 0 && Date.now() - ask.at > 1500) answer(-1); }, [left]);

  // A tanár vezetői nézetből beszállhat játékosként
  const teacherJoin = async () => {
    try {
      const { data: cls, error } = await supabase.rpc('arena_class_of', { p_arena: id });
      if (error || !cls) throw new Error(error?.message || 'Nem található az osztály.');
      const t = await teacherToken(cls);
      await call('arena_join', { p_arena: id }, t);
      rememberArena(id, t);
      setTok(t);
      toast('Beszálltál a meccsbe! ⚔️', 'ok');
    } catch (e) { toast(e.message, 'bad'); }
  };

  const bot = async (lv, remove) => {
    try { await call('arena_bot', { p_arena: id, p_level: lv || 2, p_remove: remove || null }, tok); load(); }
    catch (e) { toast(e.message, 'bad'); }
  };
  const control = async (fn, okMsg) => {
    try { await call(fn, { p_arena: id }, tok); if (okMsg) toast(okMsg, 'ok'); load(); hero?.refresh?.(); }
    catch (e) { toast(e.message, 'bad'); }
  };

  // QR-kódról érkező, még be nem lépett diák: az osztálymeccshez az osztálya kell, belépés után ide jut vissza
  if (err && !st && !teacher && (student?.potlek || student?.className === 'Vendég')) return <div className="container page narrow"><h1>⚔️ Osztálymeccs</h1><p>Ehhez a meccshez az osztályoddal kell belépned: osztálykód, becenév, PIN. Belépés után egyből a meccsbe jutsz.</p><Link className="btn btn-primary btn-lg" to={`/?vissza=${encodeURIComponent(`/arena/${id}`)}`}>Belépés az osztályommal</Link><p className="mt"><Link to="/arena?gyors=1">Inkább egyedül játszom, gépi ellenféllel</Link></p></div>;
  if (err && !st) return <div className="container page"><p className="error">{err}</p><Link to="/arena">← Vissza</Link></div>;
  if (!st) return <div className="container page"><p className="muted">Betöltés…</p></div>;

  const remain = st.ends_at ? Math.max(0, Math.round((Date.parse(st.ends_at) - (clock + skew.current)) / 1000)) : 0;
  const mm = `${Math.floor(remain / 60)}:${String(remain % 60).padStart(2, '0')}`;
  const leader = st.players[0];
  const target = st.settings.target;

  return (
    <div className="container page arena-game">
      <div className="arena-top">
        <div>
          <Link to="/arena" className="small">← Aréna</Link>
          <h1>⚔️ {st.title}</h1>
          <p className="small muted">{describe(st.settings)}</p>
        </div>
        <div className="arena-hud">
          <span className="arena-pot">💰 {st.pot} 🪙</span>
          {st.state === 'running' && (st.settings.mode === 'time'
            ? <span className={`arena-clock${remain < 30 ? ' hot' : ''}`}>⏱️ {mm}</span>
            : <span className="arena-clock">🎯 {target} pontig</span>)}
        </div>
      </div>

      {st.state === 'lobby' && (
        <div className="card arena-lobby">
          <h2>Várakozás a játékosokra…</h2>
          <div className="arena-players">
            {st.players.map((p) => (
              <span key={p.id} className="arena-pl" style={{ '--pc': COLORS[p.color % 12] }}>
                {p.bot ? '🤖 ' : ''}{p.nickname}{p.hero ? ` · ${p.hero}` : ''}
                {p.bot && (st.host || st.teacher) && <button type="button" className="arena-pl-x" aria-label="Gépi ellenfél eltávolítása" onClick={() => bot(null, p.id)}>✕</button>}
              </span>
            ))}
          </div>
          {(st.host || st.teacher) && (
            <div className="arena-bots row gap wrap center-v">
              <b>🤖 Gépi ellenfél:</b>
              {[[1, 'Kezdő'], [2, 'Haladó'], [3, 'Mester']].map(([lv, l]) => <button key={lv} type="button" className="btn btn-sm" onClick={() => bot(lv)}>+ {l}</button>)}
              <span className="small muted">Egyedül is játszhatsz: adj hozzá egy vagy több gépi ellenfelet. Gépi meccsen nincs tét és jutalom, csak gyakorlás.</span>
            </div>
          )}
          {(st.host || st.teacher) && !st.settings.bots && <div className="arena-qr"><BelepoQr url={arenaLink(id)} nagy={260} /><p><b>Belépés QR-kóddal:</b> olvassátok be a telefonnal. Az osztály diákjai a saját belépésükkel egyből ebbe a meccsbe jutnak.</p></div>}
          <p className="small muted">Legalább 2 játékos kell (a gépi ellenfél is számít). {st.settings.bots ? 'Gyakorlómeccs – nincs tét.' : `Tét: ${st.settings.stake} arany fejenként.`}</p>
          <div className="row gap wrap">
            {!st.teacher && !me && <button className="btn btn-primary" onClick={() => control('arena_join', 'Beléptél!')}>Belépés ({st.settings.stake} 🪙)</button>}
            {st.teacher && <button className="btn btn-primary" onClick={teacherJoin}>🎮 Beszállok én is</button>}
            {(st.host || st.teacher) && <button className="btn btn-primary" disabled={st.players.length < 2} onClick={() => control('arena_start')}>▶ Indítás</button>}
            {me && !st.host && <button className="btn" onClick={() => control('arena_leave', 'Kiléptél, a tét visszajár.')}>Kilépés</button>}
            {(st.host || st.teacher) && <button className="btn" onClick={async () => { if ((await kerdez('Törlöd a meccset? Mindenki visszakapja a tétjét.'))) control('arena_end'); }}>Meccs törlése</button>}
          </div>
        </div>
      )}

      {st.state === 'end' && (
        <div className="card arena-result" style={{ marginBottom: 14 }}>
          {st.result?.cancelled ? <h2>A meccs elmaradt – a tétek visszajártak.</h2>
            : st.result?.refund ? <h2>Senki sem szerzett pontot – mindenki visszakapta a tétjét.</h2>
            : (
              <>
                <div className="arena-trophy">🏆</div>
                <h2>{st.result?.winners?.map((w) => w.nickname).join(' és ')} nyert!</h2>
                {st.settings.bots ? <p>{st.result?.top} pont · gyakorlómeccs gépi ellenféllel (nincs tét és jutalom).</p>
                  : <p>{st.result?.top} pont · a kassza ({st.result?.pot} 🪙) a győztesé{st.result?.winners?.length > 1 ? 'ké, egyenlő részben' : ''}, és új tartomány a birodalmába.</p>}
                {me && leader && !st.settings.bots && st.result?.winners?.some((w) => w.nickname === st.players.find((p) => p.id === me)?.nickname) && <p className="arena-win">Gratulálok! +{st.result.share} 🪙 és +1 🗺️ tartomány – alapíts új várat a <Link to="/birodalom">Birodalomban</Link>!</p>}
              </>
            )}
          {!teacher || tok ? <MenetVege menet={menet} ujCim={ujul ? 'Indul…' : '▶ Új gyors meccs'} onUj={ujul ? () => {} : () => { setUjul(true); gyorsMeccs(st.settings.subject === 'foldrajz' ? 'foldrajz' : 'tortenelem', tok, null).then((uj) => { if (teacher) rememberArena(uj, tok); nav(`/arena/${uj}`, { replace: true }); }).catch((e) => { setUjul(false); toast(e.message, 'bad'); }); }}><Link className="btn" to="/arena">Beállítások</Link></MenetVege> : <Link className="btn" to="/arena">Új meccs</Link>}
        </div>
      )}

      {st.state !== 'lobby' && (
        <div className="arena-board">
          <div className="card arena-map-card">
            {st.map && st.map !== 'hex'
              ? <GeoMap mapId={st.map} tiles={st.tiles} players={st.players} me={me} targets={targets} onPick={pick} flash={flash} />
              : <HexMap tiles={st.tiles} players={st.players} me={me} targets={targets} onPick={pick} flash={flash} />}
            {st.state === 'running' && me && !ask && <p className="small muted center">Kattints egy ⚔️ mezőre a területed mellett!</p>}
            {st.state === 'running' && st.teacher && <p className="small muted center">Kivetítőn is mutathatod: a térkép élőben frissül.</p>}
          </div>
          <aside className="card arena-score">
            <h3>Állás</h3>
            {st.players.map((p, i) => (
              <div key={p.id} className={`arena-row${p.id === me ? ' me' : ''}`}>
                <span className="arena-rank">{i + 1}.</span>
                <span className="arena-sw" style={{ background: COLORS[p.color % 12] }} />
                <span className="arena-name">{p.nickname}</span>
                <span className="arena-tiles">⬢ {p.tiles}</span>
                <b className="arena-pts">{p.score}</b>
                {st.settings.mode === 'points' && <span className="arena-bar"><span style={{ width: `${Math.min(100, (p.score / target) * 100)}%`, background: COLORS[p.color % 12] }} /></span>}
              </div>
            ))}
            <p className="small muted">Szabad mező: +10 · ellenfél mezője: +15 (ő −5)</p>
            {st.teacher && st.state === 'running' && <button className="btn btn-sm btn-primary" onClick={teacherJoin}>🎮 Beszállok én is</button>}
            {(st.host || st.teacher) && st.state === 'running' && <button className="btn btn-sm" onClick={async () => { if ((await kerdez('Lezárod most a meccset?'))) control('arena_end'); }}>Meccs lezárása</button>}
          </aside>
        </div>
      )}

      {ask && (
        <div className="arena-modal" role="dialog" aria-modal="true">
          <div className="arena-q">
            <div className="arena-q-head">
              <span className="badge">{ask.cat}</span>
              <span>⚔️ {st.tiles.find((t) => t.tile === ask.tile)?.name}</span>
              <span className={`arena-q-time${left < 6 ? ' hot' : ''}`}>{Math.ceil(left)} mp</span>
            </div>
            <div className="arena-q-bar"><span style={{ width: `${(left / (st.settings.seconds || 20)) * 100}%` }} /></div>
            <p className="arena-q-text">{ask.q}</p>
            <div className="arena-opts">
              {ask.o.map((o, i) => {
                let cls = '';
                if (res) { if (i === res.correct) cls = 'ok'; else if (i === res.picked) cls = 'bad'; }
                return <button key={i} className={`arena-opt ${cls}`} disabled={!!res || busy} onClick={() => answer(i)}>{o}</button>;
              })}
            </div>
            {res && <p className={`arena-feedback ${res.ok ? 'ok' : 'bad'}`}>{res.ok ? (res.stolen ? `Elfoglaltad! +${res.gain} pont ⚔️` : res.gain ? `A mező a tiéd! +${res.gain} pont` : 'Helyes!') : res.late ? 'Lejárt az idő.' : 'Nem talált – a mező marad.'}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

