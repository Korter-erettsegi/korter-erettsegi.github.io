// Korszakok csarnokai: múzeumi termek a meglévő lexikon rekordjaival, állampolgári csarnok, dokumentációs és emlékezeti szárny,
// valamint külön földrajzi gyűjtemény. A tartalom a KorTér lexikonjából jön (ID alapján), új rekord nem keletkezik.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { srpc } from '../ai.js';
import { supabase } from '../supabase.js';
import { useHero, toast } from '../hero.jsx';
import { loadHalls, imgOf, CAT_NAME, CAT_ONE, LEVEL_NAME, hotspotFilter } from '../halls/data.js';
import { LexVisual } from '../LexVisual.jsx';
import ObjectPanel, { useObjects } from '../halls/Objects.jsx';
import './halls.css';
import './kidont.css';

const BRANCH = {
  magyar: { name: 'Magyar történelem', test: (r) => r.branch === 'Magyar' && r.id !== 'allampolgari' },
  egyetemes: { name: 'Egyetemes történelem', test: (r) => r.branch === 'Egyetemes' },
};
const STATE_NAME = { '': 'Még nem tanult', megtekintve: 'Megnézte (még nem tanult)', gyakorlom: 'Gyakorlom', tudom: 'Biztosan tudom' };
const ONTO = { fogalom: 'fogalomra', szemely: 'személyre', evszam: 'évszámra', topografia: 'helyszínre' };
const today = () => new Date(Date.now() + 3600e3).toISOString().slice(0, 10);

function useData() {
  const [d, setD] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { loadHalls().then(setD).catch((e) => setErr(e.message)); }, []);
  return [d, err];
}

// tanulási állapot: a szerveren, ID-nként (ugyanaz a rekord bármelyik teremből ugyanazt az állapotot mutatja)
function useLexState() {
  const { student } = useAuth();
  const hero = useHero();
  const [st, setSt] = useState({});
  useEffect(() => { if (student) srpc('lex_state_get').then((x) => setSt(x || {})).catch(() => {}); }, [student?.token]);
  const mark = useCallback(async (id, result, memorial) => {
    if (!student) return null;
    try {
      const r = await srpc('lex_state_set', { p_item: id, p_result: result });
      setSt((s) => ({ ...s, [id]: { s: r.s, st: r.st, due: r.due, ok: r.ok } }));
      // jutalom csak sikeres, napon belül első felidézésért – emlékezeti rekordért soha (a szerver is tiltja)
      if (r.reward && !memorial && hero?.avatar) hero.earn('csarnok', `${id}:${r.st}`, null, 'a felidézésért 🧠');
      return r;
    } catch (e) { toast(e.message, 'bad'); return null; }
  }, [student, hero]);
  return [st, mark, !!student];
}

function Shell({ children, crumbs = [] }) {
  return (
    <div className="hl-page">
      <nav className="hl-crumbs" aria-label="Útvonal">
        <Link to="/csarnokok">Korszakok csarnokai</Link>
        {crumbs.map(([to, l]) => <span key={l}> › {to ? <Link to={to}>{l}</Link> : <b>{l}</b>}</span>)}
      </nav>
      {children}
    </div>
  );
}

// ---------- Kezdő választó ----------
export function HallsHome() {
  const [d, err] = useData();
  const [st] = useLexState();
  const { isTeacher } = useAuth();
  const due = useMemo(() => Object.entries(st).filter(([, v]) => v.due && v.due <= today()).map(([k]) => k), [st]);
  return (
    <div className="hl-page">
      <header className="hl-hero">
        <img src={imgOf('03_ereklye_atlasz.webp')} alt="" aria-hidden />
        <div>
          <p className="hl-kicker">KorTér múzeum</p>
          <h1>Korszakok csarnokai</h1>
          <p>Járd be a termeket, nyisd ki a tárgyak gyűjteményeit, és idézd fel emlékezetből a fogalmakat, személyeket, évszámokat és helyszíneket. A képek generált illusztrációk, nem korabeli források.</p>
        </div>
      </header>
      {err && <div className="notice error">{err}</div>}
      {due.length > 0 && <div className="notice"><b>Esedékes ismétlés: {due.length} tétel.</b> <Link to="/csarnokok/ismetles">Ismétlés most →</Link></div>}
      <section className="hl-walk">
        <div><h2>Időutazó séta</h2><p>Repülj végig a korszakokon: a képek teremmé nyílnak, a tárgyak kattinthatók.</p></div>
        <div className="row gap wrap"><Link className="btn btn-primary" to="/csarnokok/seta/magyar">Magyar történelem</Link><Link className="btn btn-primary" to="/csarnokok/seta/egyetemes">Egyetemes történelem</Link></div>
      </section>
      <div className="hl-doors">
        <Door to="/csarnokok/ag/magyar" img="02_arpad_kor_magyar.webp" title="Magyar történelem" desc="A magyar királyoktól a rendszerváltoztatásig." />
        <Door to="/csarnokok/ag/egyetemes" img="01_okor_egyetemes.webp" title="Egyetemes történelem" desc="Antik civilizációktól a globalizációig." />
        <Door to="/csarnokok/terem/allampolgari" img="allampolgari.webp" title="Állampolgári ismeretek" desc="Államszervezet, választás, jog, önkormányzat, EU, pénzügyek." />
        <Door to="/csarnokok/terem/alapozo" img="alapozo.webp" title="Alapozó galéria" desc="Az 5–8. évfolyam történelmi alapjai." />
        <Door to="/csarnokok/emlekezet" img="emlek_holokauszt.webp" title="Dokumentáció és emlékezet" desc="Csendes, áldozatközpontú tárlat – játékelemek nélkül." quiet />
      </div>
      <section className="hl-sec">
        <h2>Földrajz – külön tantárgyi gyűjtemény</h2>
        <p className="muted">A földrajzi követelmények saját, a történelmi szárnytól független rendben.</p>
        <Link className="btn" to="/csarnokok/foldrajz">🌍 Földrajzi gyűjtemény megnyitása</Link>
        <Link className="btn" to="/csarnokok/kepek" style={{ marginLeft: 8 }}>🖼️ Képes lexikon</Link>
        {isTeacher && <Link className="btn" to="/csarnokok/ellenorzes" style={{ marginLeft: 8 }}>🧾 Hozzárendelés ellenőrzése (tanári)</Link>}
      </section>
      {d && <p className="muted small">{d.histItems.length} történelmi és {d.geoItems.length} földrajzi rekord a KorTér lexikonjából. A hozzárendelések tanári ellenőrzése folyamatban ({d.report.unreviewed} még ellenőrizetlen).</p>}
    </div>
  );
}
function Door({ to, img, title, desc, quiet }) {
  return (
    <Link to={to} className={`hl-door${quiet ? ' quiet' : ''}`}>
      <img src={imgOf(img)} alt="" loading="lazy" />
      <span><b>{title}</b><small>{desc}</small></span>
    </Link>
  );
}

export function HallsBranch() {
  const { branch } = useParams();
  const [d] = useData();
  const B = BRANCH[branch];
  if (!B) return <Shell><p>Ismeretlen szárny.</p></Shell>;
  const rooms = d ? d.cat.rooms.filter(B.test) : [];
  return (
    <Shell crumbs={[[null, B.name]]}>
      <h1 className="hl-title">{B.name}</h1>
      <div className="hl-rooms">
        {rooms.map((r) => (
          <Link key={r.id} to={`/csarnokok/terem/${r.id}`} className="hl-room">
            <img src={imgOf(r.image)} alt="" loading="lazy" />
            <span><small>{r.period}</small><b>{r.title}</b><small>{d.histItems.filter((i) => i.roomId === r.id).length} rekord · {r.topics.length} téma</small></span>
          </Link>
        ))}
      </div>
    </Shell>
  );
}

// ---------- Kép + kattintható területek (azonos képarány és %-os transzformáció) ----------
function Scene({ image, hotspots, onPick, active, label }) {
  return (
    <div className="hl-scene" role="group" aria-label={label}>
      <img src={imgOf(image)} alt={`${label} – illusztráció (generált kép, nem korabeli forrás)`} />
      {hotspots.map((h) => (
        <button key={h.id} className={`hl-hot${active === h.id ? ' on' : ''}`} style={{ left: `${h.rect[0]}%`, top: `${h.rect[1]}%`, width: `${h.rect[2]}%`, height: `${h.rect[3]}%` }}
          onClick={() => onPick(h)} aria-pressed={active === h.id}>
          <span>{h.name}</span>
        </button>
      ))}
      <span className="hl-illu">Illusztráció</span>
    </div>
  );
}

export function HallsRoom() {
  const { roomId, topicId } = useParams();
  const [d, err] = useData();
  const [st, mark, isStudent] = useLexState();
  const [hot, setHot] = useState(null);
  const [view, setView] = useState('kep');
  const [cat, setCat] = useState('');
  const listRef = useRef(null);
  const objRef = useRef(null);
  const ob = useObjects(d?.cat.rooms.find((r) => r.id === roomId));
  const nav = useNavigate();
  useEffect(() => { setHot(null); setCat(''); }, [roomId, topicId]);
  if (err) return <Shell><div className="notice error">{err}</div></Shell>;
  if (!d) return <Shell><p className="muted">Betöltés…</p></Shell>;
  const room = d.cat.rooms.find((r) => r.id === roomId);
  if (!room) return <Shell><p>Nincs ilyen terem.</p></Shell>;
  const topic = topicId ? room.topics.find((t) => t.id === topicId) : null;
  const items = d.histItems.filter((i) => i.roomId === room.id && (!topic || i.topicId === topic.id));
  const branchKey = room.branch === 'Egyetemes' ? 'egyetemes' : 'magyar';
  const civic = room.id === 'allampolgari';
  const scene = topic ? (topic.image ? { image: topic.image, hotspots: topic.sceneHotspots || [] } : null) : { image: room.image, hotspots: room.hotspots };
  const pick = (h) => {
    setHot(h.id);
    if (h.topicIds?.length === 1) { nav(`/csarnokok/terem/${room.id}/${h.topicIds[0]}`); return; }
    // tárgykártyás terem: a kép alatt a tárgy vizsgálata nyílik meg, a gyűjtemény onnan egy kattintás
    if (!topic && ob.cards) {
      const searching = ob.clue && !ob.clue.done;
      if (!ob.onSpot(h)) return;
      setCat(hotspotFilter(h) || '');
      if (!searching) setTimeout(() => objRef.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }), 50);
      return;
    }
    setCat(hotspotFilter(h) || '');
    setTimeout(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };
  return (
    <Shell crumbs={[...(civic || room.id === 'alapozo' ? [] : [[`/csarnokok/ag/${branchKey}`, BRANCH[branchKey].name]]), [topic ? `/csarnokok/terem/${room.id}` : null, room.title], ...(topic ? [[null, topic.title]] : [])]}>
      <div className="hl-head">
        <div><p className="hl-kicker">{room.period} · {room.branch}</p><h1 className="hl-title">{topic ? topic.title : room.title}</h1></div>
        {scene && <div className="seg" role="tablist"><button className={view === 'kep' ? 'on' : ''} onClick={() => setView('kep')}>🖼️ Terem</button><button className={view === 'lista' ? 'on' : ''} onClick={() => setView('lista')}>☰ Lista</button></div>}
      </div>
      {room.sensitive && <p className="notice small">Ez a terem diktatúrákról, háborúkról, üldöztetésről is szól. A kapcsolódó emlékezeti témák a <Link to="/csarnokok/emlekezet">Dokumentáció és emlékezet</Link> szárnyban, csendes, játékelemek nélküli formában is megtalálhatók.</p>}
      {scene && view === 'kep' && <Scene image={scene.image} hotspots={scene.hotspots} onPick={pick} active={hot} label={topic ? topic.title : room.title} />}
      {!topic && <div ref={objRef}><ObjectPanel room={room} ob={ob} hot={hot} onPick={pick} toList={() => listRef.current?.scrollIntoView({ block: 'start' })} /></div>}
      {!topic && (
        <section className="hl-sec">
          <h2>Témák a teremben</h2>
          <div className="hl-topics">
            {room.topics.map((t) => {
              const n = d.histItems.filter((i) => i.roomId === room.id && i.topicId === t.id);
              const known = n.filter((i) => st[i.id]?.s === 'tudom').length;
              return (
                <Link key={t.id} to={`/csarnokok/terem/${room.id}/${t.id}`} className="hl-topic">
                  {t.image && <img src={imgOf(t.image)} alt="" loading="lazy" />}
                  <b>{t.title}</b><small>{n.length} rekord{isStudent && n.length ? ` · ${known} biztosan tudom` : ''}{t.image ? ' · külön terem' : ''}</small>
                </Link>
              );
            })}
          </div>
        </section>
      )}
      {civic && !topic && <CivicQuiz d={d} mark={mark} />}
      <div ref={listRef}><Collection items={items} st={st} mark={mark} isStudent={isStudent} d={d} initialCat={cat} key={`${room.id}/${topicId || ''}/${cat}`} /></div>
    </Shell>
  );
}

// ---------- Gyűjtemény: kereshető, szűrhető tárgykártyák ----------
function Collection({ items, st, mark, isStudent, d, initialCat = '', memorial = false }) {
  const [q, setQ] = useState(''); const [cat, setCat] = useState(initialCat); const [lvl, setLvl] = useState(''); const [stf, setStf] = useState('');
  const [open, setOpen] = useState(null);
  const cats = [...new Set(items.map((i) => i.category || i.lexCat))];
  const shown = items.filter((i) => (!cat || (i.category || i.lexCat) === cat) && (!lvl || i.level === lvl) && (!stf || (stf === 'uj' ? !st[i.id] || st[i.id].s === 'megtekintve' : st[i.id]?.s === stf))
    && (!q || `${i.t} ${i.x} ${i.e}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <section className="hl-sec">
      <h2>{memorial ? 'Kapcsolódó lexikai rekordok' : 'Gyűjtemény'}</h2>
      <div className="hl-filters">
        <input className="input" type="search" placeholder="Keresés…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Keresés a gyűjteményben" />
        <div className="seg wrap" role="group" aria-label="Kategória">
          <button className={!cat ? 'on' : ''} onClick={() => setCat('')}>Mind</button>
          {cats.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{CAT_NAME[c] || c}</button>)}
        </div>
        {!memorial && <select className="input" value={lvl} onChange={(e) => setLvl(e.target.value)} aria-label="Szint"><option value="">Minden szint</option>{Object.entries(LEVEL_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}
        {isStudent && !memorial && <select className="input" value={stf} onChange={(e) => setStf(e.target.value)} aria-label="Tanulási állapot"><option value="">Minden állapot</option><option value="uj">Még nem tanult</option><option value="gyakorlom">Gyakorlom</option><option value="tudom">Biztosan tudom</option></select>}
      </div>
      <p className="muted small">{shown.length} / {items.length} rekord</p>
      <div className="hl-cards">
        {shown.slice(0, 300).map((i) => <Card key={i.id} i={i} st={st[i.id]} open={open === i.id} onOpen={() => setOpen(open === i.id ? null : i.id)} mark={mark} isStudent={isStudent} d={d} pool={items} memorial={memorial || i.memorial} wing={memorial} />)}
      </div>
      {shown.length > 300 && <p className="muted small">Az első 300 látszik – szűkíts kereséssel vagy kategóriával.</p>}
    </section>
  );
}

function Card({ i, st, open, onOpen, mark, isStudent, d, pool, memorial, wing }) {
  const [check, setCheck] = useState(null);
  const places = (d.places.get(i.id) || []);
  const startCheck = () => {
    const same = (pool.length > 8 ? pool : d.histItems).filter((o) => o.id !== i.id && (o.category || o.lexCat) === (i.category || i.lexCat) && o.t !== i.t);
    const ds = []; const c = [...same];
    while (ds.length < 2 && c.length) { const o = c.splice(Math.floor(Math.random() * c.length), 1)[0]; if (!ds.includes(o.t)) ds.push(o.t); }
    const masked = i.x.replace(new RegExp(i.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '…');
    const choices = [i.t, ...ds].sort(() => Math.random() - 0.5);
    const cat = i.category || i.lexCat;
    setCheck({ text: cat === 'evszam' && i.e ? `Mikor? – ${i.e}` : (masked || i.e), choices, a: choices.indexOf(i.t), pick: null });
  };
  const answer = async (k) => {
    setCheck((c) => ({ ...c, pick: k }));
    await mark(i.id, k === check.a ? 'jo' : 'hiba', memorial);
  };
  const state = st?.s || '';
  return (
    <article className={`hl-card s-${state || 'uj'}${open ? ' open' : ''}`}>
      <button className="hl-card-h" onClick={() => { onOpen(); if (!open && isStudent && !st) mark(i.id, 'nyitott', memorial); }} aria-expanded={open}>
        <span className={`hl-cat c-${i.category || i.lexCat}`}>{CAT_ONE[i.category || i.lexCat] || ''}</span>
        <b>{i.t}{(i.category || i.lexCat) === 'evszam' && i.e ? <span className="hl-ev"> – {i.e}</span> : null}</b>
        {i.level && <small>{LEVEL_NAME[i.level]}</small>}
        {isStudent && !wing && <small className="hl-st">{STATE_NAME[state]}</small>}{isStudent && wing && st && <small className="hl-st">Megnézted</small>}
      </button>
      {open && (
        <div className="hl-card-b">
          {/* felidézés közben a válasz rejtve marad */}
          {/* képes kártya: a kép a felidézés alatt rejtve marad, hogy ne árulja el a választ */}
          {(!check || check.pick !== null) && (
            <div className={`lv-card ${i.category || i.lexCat}`}>
              <LexVisual item={i} />
              <div>
                {(i.category || i.lexCat) === 'evszam' ? <><p className="lv-year">{i.t}</p>{i.e && <p className="hl-e">{i.e}</p>}</> : i.e && <p className="hl-e">{i.e}</p>}
                <p>{i.x}</p>
              </div>
            </div>)}
          {places.length > 1 && <p className="small muted">Itt is szerepel: {places.map((p) => p.label).join(' · ')}</p>}
          <p className="small muted">Forrás: KorTér lexikon (azonosító: {i.id}). Szövegét MI segítségével készítettük, tanári ellenőrzése folyamatos.</p>
          {isStudent && !wing && !check && <button className="btn btn-sm btn-primary" onClick={startCheck}>🧠 Felidézés – ellenőrzöm magam</button>}
          {check && (
            <div className="hl-check">
              <p className="small"><b>Melyik {ONTO[i.category || i.lexCat] || 'kifejezésre'} illik a leírás?</b></p>
              <blockquote>{check.text}</blockquote>
              {check.choices.map((c, k) => (
                <button key={c} className={`kd-choice${check.pick === k ? (k === check.a ? ' right' : ' wrong') : ''}`} disabled={check.pick !== null} onClick={() => answer(k)}>{c}</button>
              ))}
              {check.pick !== null && <p className="small">{check.pick === check.a ? 'Helyes! A következő ismétlés néhány nap múlva lesz esedékes – a „Biztosan tudom” állapothoz több, különböző napon sikeres felidézés kell.' : `Nem ez volt: „${i.t}”. Holnap újra elő fog kerülni.`}</p>}
            </div>
          )}
          {memorial && !wing && <p className="small muted">Ez a rekord az emlékezeti szárnyhoz is kapcsolódik: gyakorolhatod, de érte nem jár arany vagy tapasztalat.</p>}
        </div>
      )}
    </article>
  );
}

// ---------- Állampolgári mintakérdések (időmérő nélkül) ----------
function CivicQuiz({ d, mark }) {
  const [k, setK] = useState(0); const [pick, setPick] = useState(null);
  const q = d.civic[k];
  if (!q) return null;
  const linked = q.sourceId && d.byId.get(q.sourceId);
  return (
    <section className="hl-sec panel">
      <h2>Állampolgári tudáspróba ({k + 1}/{d.civic.length})</h2>
      {!q.sourceId && <p className="small notice">Kiegészítő életvezetési feladat – nem történelem-érettségi követelmény.</p>}
      <p><b>{q.question}</b></p>
      {q.options.map((o, i) => <button key={o} className={`kd-choice${pick === i ? (i === q.correct ? ' right' : ' wrong') : ''}`} disabled={pick === q.correct} onClick={() => { setPick(i); if (linked) mark(q.sourceId, i === q.correct ? 'jo' : 'hiba', false); }}>{o}</button>)}
      {pick !== null && <p className={`kd-why ${pick === q.correct ? 'ok' : 'no'}`}>{pick === q.correct ? q.feedback : 'Nem egészen – próbáld újra.'}{linked ? <><br /><small>Kapcsolódó fogalom: <b>{linked.t}</b></small></> : null}</p>}
      <div className="row gap"><button className="btn btn-sm" disabled={k === 0} onClick={() => { setK(k - 1); setPick(null); }}>‹ Előző</button><button className="btn btn-sm" disabled={k >= d.civic.length - 1} onClick={() => { setK(k + 1); setPick(null); }}>Következő ›</button></div>
      <p className="small muted">Az állami és jogi adatok változhatnak – ellenőrizd a hivatalos forrásokban: <a href="https://www.parlament.hu" target="_blank" rel="noreferrer">parlament.hu</a>, <a href="https://www.valasztas.hu" target="_blank" rel="noreferrer">valasztas.hu</a>, <a href="https://magyarorszag.hu" target="_blank" rel="noreferrer">magyarorszag.hu</a>, <a href="https://european-union.europa.eu" target="_blank" rel="noreferrer">europa.eu</a>.</p>
    </section>
  );
}

// ---------- Dokumentációs és emlékezeti szárny – játékelemek nélkül ----------
export function Memorial() {
  const { roomId } = useParams();
  const [d, err] = useData();
  const [st, mark, isStudent] = useLexState();
  const [ok, setOk] = useState(() => sessionStorage.getItem('kortar-emlek-ok') === '1');
  const [hot, setHot] = useState(null);
  if (err) return <Shell><div className="notice error">{err}</div></Shell>;
  if (!d) return <Shell><p className="muted">Betöltés…</p></Shell>;
  if (!ok) {
    return (
      <Shell crumbs={[[null, 'Dokumentáció és emlékezet']]}>
        <section className="hl-mem-gate panel" role="alertdialog" aria-labelledby="memg">
          <h1 id="memg" className="hl-title">Dokumentációs és emlékezeti szárny</h1>
          <p>Ebben a szárnyban jogfosztásról, üldöztetésről, népirtásról, politikai terrorról és megtorlásról van szó. A tárlat az áldozatok, a túlélők és az embermentők történeteire, a források kritikus olvasására és a megemlékezésre épül.</p>
          <p>Itt <b>nincs</b> arany, tapasztalati pont, ranglista, időmérő vagy verseny. Csak azt rögzítjük, ha megnéztél egy rekordot. A képek generált illusztrációk, nem korabeli dokumentumok.</p>
          <p className="small muted">Ha a téma személyesen megterhelő számodra, beszélj a tanároddal vagy az iskolapszichológussal.</p>
          <div className="row gap"><button className="btn btn-primary" onClick={() => { sessionStorage.setItem('kortar-emlek-ok', '1'); setOk(true); }}>Belépek a szárnyba</button><Link className="btn" to="/csarnokok">Vissza</Link></div>
        </section>
      </Shell>
    );
  }
  const room = roomId && d.mem.rooms.find((r) => r.id === roomId);
  if (!room) {
    return (
      <Shell crumbs={[[null, 'Dokumentáció és emlékezet']]}>
        <div className="hl-mem">
          <h1 className="hl-title">Dokumentáció és emlékezet</h1>
          <p className="muted">{d.mem.description}</p>
          <div className="hl-rooms">
            {d.mem.rooms.map((r) => (
              <Link key={r.id} to={`/csarnokok/emlekezet/${r.id}`} className="hl-room quiet">
                <img src={imgOf(r.image)} alt="" loading="lazy" />
                <span><b>{r.title}</b><small>{r.theme}</small></span>
              </Link>
            ))}
          </div>
        </div>
      </Shell>
    );
  }
  const items = d.memItems[room.id] || [];
  return (
    <Shell crumbs={[['/csarnokok/emlekezet', 'Dokumentáció és emlékezet'], [null, room.title]]}>
      <div className="hl-mem">
        <h1 className="hl-title">{room.title}</h1>
        <p>{room.theme}</p>
        <Scene image={room.image} hotspots={room.hotspots} onPick={(h) => setHot(h.id)} active={hot} label={room.title} />
        {hot && <p className="small muted">„{room.hotspots.find((h) => h.id === hot)?.name}” – a kapcsolódó dokumentumokat és személyes történeteket a tanár töltheti fel (szerző, keletkezés ideje, forrás megjelölésével). Addig az alábbi lexikai rekordok adják a tárlat kereteit.</p>}
        <Reflection room={room} />
        <Collection items={items} st={st} mark={mark} isStudent={isStudent} d={d} memorial key={room.id} />
        <p className="small muted">Az egyes üldöztetéseket saját történelmi összefüggésükben mutatjuk be; a tárlat nem állítja egyenlőnek és nem rangsorolja őket. A képek illusztrációk.</p>
      </div>
    </Shell>
  );
}
function Reflection({ room }) {
  const key = `kortar-reflexio-${room.id}`;
  const [t, setT] = useState(() => { try { return localStorage.getItem(key) || ''; } catch { return ''; } });
  return (
    <section className="hl-sec panel">
      <h2>Gondold végig</h2>
      <p>{room.reflection}</p>
      <label className="field"><span className="small muted">Saját jegyzet (csak ezen a gépen marad, senki nem látja és nem értékeli)</span>
        <textarea className="input" rows={3} value={t} onChange={(e) => { setT(e.target.value); try { localStorage.setItem(key, e.target.value); } catch { /* nincs */ } }} /></label>
    </section>
  );
}

// ---------- Földrajz: külön navigáció ----------
export function GeoHalls() {
  const { sectionId } = useParams();
  const [d, err] = useData();
  const [st, mark, isStudent] = useLexState();
  if (err) return <Shell><div className="notice error">{err}</div></Shell>;
  if (!d) return <Shell><p className="muted">Betöltés…</p></Shell>;
  const groups = {};
  for (const i of d.geoItems) { const g = i.tk || i.sourceTopic || 'Egyéb'; (groups[g] = groups[g] || []).push(i); }
  const sel = sectionId ? decodeURIComponent(sectionId) : null;
  return (
    <Shell crumbs={[[sel ? '/csarnokok/foldrajz' : null, 'Földrajz'], ...(sel ? [[null, sel]] : [])]}>
      <h1 className="hl-title">{sel || 'Földrajzi gyűjtemény'}</h1>
      {!sel ? (
        <div className="hl-topics">
          {Object.entries(groups).sort().map(([g, l]) => <Link key={g} to={`/csarnokok/foldrajz/${encodeURIComponent(g)}`} className="hl-topic"><b>{g}</b><small>{l.length} rekord</small></Link>)}
        </div>
      ) : <Collection items={groups[sel] || []} st={st} mark={mark} isStudent={isStudent} d={d} key={sel} />}
      <p className="small muted">Ebben a csomagban nincs külön földrajzi teremgrafika; a térképes gyakorláshoz a KorTér Topográfia és Földgömb oldalait használd.</p>
    </Shell>
  );
}

// ---------- Esedékes ismétlés ----------
export function HallsReview() {
  const [d] = useData();
  const [st, mark, isStudent] = useLexState();
  if (!d) return <Shell><p className="muted">Betöltés…</p></Shell>;
  const all = [...d.histItems, ...d.geoItems];
  const due = all.filter((i) => st[i.id]?.due && st[i.id].due <= today() && !i.memorial);
  return (
    <Shell crumbs={[[null, 'Esedékes ismétlés']]}>
      <h1 className="hl-title">Esedékes ismétlés</h1>
      <p className="muted">Késleltetett ismétlés: a sikeresen felidézett rekordok egyre ritkábban (1, 3, 7, 21 nap múlva) kerülnek elő. A kihagyott napokért nincs büntetés – a tétel egyszerűen megvárja, amíg visszajössz.</p>
      {due.length ? <Collection items={due} st={st} mark={mark} isStudent={isStudent} d={d} /> : <p>Most nincs esedékes ismétlés. 🎉</p>}
    </Shell>
  );
}

// ---------- Tanári ellenőrzés: ID-egyezés, hiánylista, osztályösszesítő ----------
export function HallsCheck() {
  const [d, err] = useData();
  const { isTeacher } = useAuth();
  const [classes, setClasses] = useState([]); const [cls, setCls] = useState(''); const [rows, setRows] = useState(null);
  useEffect(() => { if (isTeacher && supabase) supabase.from('classes').select('id,name').order('name').then(({ data }) => setClasses(data || [])); }, [isTeacher]);
  useEffect(() => { if (cls) supabase.rpc('lex_state_class', { p_class: cls }).then(({ data }) => setRows(data || [])); }, [cls]);
  if (!isTeacher) return <Shell><p>Ez az oldal tanároknak szól.</p></Shell>;
  if (err) return <Shell><div className="notice error">{err}</div></Shell>;
  if (!d) return <Shell><p className="muted">Ellenőrzés…</p></Shell>;
  const R = d.report;
  return (
    <Shell crumbs={[[null, 'Hozzárendelés ellenőrzése']]}>
      <h1 className="hl-title">Hozzárendelés ellenőrzése</h1>
      <p>Az ellenőrzés az alkalmazás éles lexikonjával (lexika.json + lexika-alt.json) fut, minden betöltéskor. Összes kapcsolt rekord: <b>{R.total}</b> (várt: {R.totalExpected}). A 120 emlékezeti hivatkozás másodlagos, nem számít bele.</p>
      <div className="hl-tablewrap"><table className="hl-table">
        <thead><tr><th>Forrás</th><th>Kapcsolat</th><th>Egyedi ID</th><th>Hiányzik a lexikonból</th><th>Duplikált</th><th>Üres magyarázat</th></tr></thead>
        <tbody>{R.sources.map((s) => (
          <tr key={s.name}><td>{s.name}</td><td>{s.total}</td><td>{s.unique}</td>
            <td className={s.missing.length ? 'bad' : 'ok'}>{s.missing.length ? s.missing.join(', ') : '0 ✓'}</td>
            <td className={s.dup.length ? 'bad' : 'ok'}>{s.dup.length ? s.dup.join(', ') : '0 ✓'}</td>
            <td className={s.empty.length ? 'bad' : 'ok'}>{s.empty.length ? s.empty.length : '0 ✓'}</td></tr>
        ))}</tbody>
      </table></div>
      <ul className="small">
        <li>Tantárgy-eltérés (történelmi kapcsolat nem történelmi rekordra): {R.histNotGeo.length ? R.histNotGeo.join(', ') : '0 ✓'}; földrajzi: {R.geoNotGeo.length ? R.geoNotGeo.join(', ') : '0 ✓'}</li>
        <li>Nem létező teremre/témára mutató hozzárendelés: {R.badRoom.length ? R.badRoom.join(', ') : '0 ✓'}</li>
        <li>Még tanárilag ellenőrizetlen hozzárendelés (reviewed: false): {R.unreviewed}</li>
        <li>Kézi javítás (overlay.json): {R.overlayCount}</li>
      </ul>
      <p className="small muted">Az adatbázis „lexikon” táblája a 3233 érettségi rekordot tartalmazza azonos azonosítókkal; az 5–8. évfolyamos (a…) rekordok csak a lexika-alt.json-ban vannak.</p>
      <section className="hl-sec">
        <h2>Osztály haladása</h2>
        <select className="input" value={cls} onChange={(e) => setCls(e.target.value)}><option value="">Válassz osztályt…</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        {rows && <div className="hl-tablewrap"><table className="hl-table"><thead><tr><th>Diák</th><th>Biztosan tudja</th><th>Gyakorolja</th><th>Esedékes ismétlés</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.nickname}><td>{r.nickname}</td><td>{r.tudom}</td><td>{r.gyakorlom}</td><td>{r.esedekes}</td></tr>)}</tbody></table></div>}
      </section>
    </Shell>
  );
}
