// Szóbeli érettségi modul: tételkártya, 12 perces feleletút, kulcsszókártyák, „Mondd el!” beszédfelismeréssel,
// vizsgaszimuláció (tételhúzás), felolvasás. Csak azok az osztályok látják, amelyeknek a tanár megnyitotta.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSubject, useAllowed, subjOf, setSubject as setGlobalSubject } from '../subject.jsx';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { askAI, mdToHtml } from '../ai.js';
import { toast, useHero } from '../hero.jsx';
import EraDesk, { eraFor } from '../EraDesk.jsx';
import { useReader, hasPartB, partIdx, partOf, buildMp3, mp3Name } from '../oralAudio.js';
import FullscreenBox from '../FullscreenBox.jsx';
import { TopicMap, TopicOutline, TopicCornell, TopicCheck, FullBatch } from './OralFull.jsx';
import { useEmeltAccess } from '../features.js';

const load = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* nincs tárhely */ } };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const color = (p) => (p >= 80 ? '#2e9d6a' : p >= 60 ? '#8ab83a' : p >= 40 ? '#e0a030' : p > 0 ? '#d0603a' : '#b9b3a6');

async function loadTopics(isTeacher, student) {
  if (isTeacher) {
    const { data, error } = await supabase.from('oral_topics').select('*').order('idx').order('title');
    if (error) throw new Error(error.message);
    return (data || []).map((t) => ({ ...t, best: 0, cards: {}, tries: 0 }));
  }
  const { data, error } = await supabase.rpc('oral_list', { p_token: student.token });
  if (error) throw new Error(error.message);
  return data || [];
}

export default function Oral() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const { isTeacher, student } = useAuth();
  const [topics, setTopics] = useState(null);
  const [err, setErr] = useState('');
  const reload = async () => { try { setTopics(await loadTopics(isTeacher, student)); } catch (e) { setErr(e.message); } };
  useEffect(() => { if (isTeacher || student) reload(); }, [isTeacher, student?.token]);

  if (!isTeacher && !student) return <div className="container page"><p>Lépj be.</p></div>;
  if (err) return <div className="container page"><h1>🎓 Szóbeli érettségi</h1><div className="notice error">{err}</div></div>;
  if (!topics) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  const topic = id && topics.find((t) => t.id === id);
  if (id && topic) return <TopicView key={id + sp.get('mod')} topic={topic} topics={topics.filter((t) => (t.subject || 'tortenelem') === (topic.subject || 'tortenelem'))} exam={sp.get('mod') === 'vizsga'} isTeacher={isTeacher} student={student} onChange={reload} />;
  return <TopicList all={topics} isTeacher={isTeacher} onChange={reload} />;
}

const SUBJ = [['tortenelem', '🏛️ Történelem'], ['foldrajz', '🌍 Földrajz']];
// a témakör csak akkor jelenik meg, ha valóban mond valamit (nem csak „Földrajz” vagy „12. tétel”)
const themeOf = (t) => (t.theme && !/^(földrajz|történelem)$/i.test(t.theme.trim()) && !/tétel/i.test(t.theme) ? t.theme : '');

// ---------- tétellista ----------
function TopicList({ all, isTeacher, onChange }) {
  const nav = useNavigate();
  const emeltOk = useEmeltAccess();
  const ok = useAllowed();
  const have = SUBJ.filter(([k]) => ok.includes(k));
  const [subj, setSubj] = useSubject();
  // mindig a kiválasztott tantárgy tételei látszanak, a másik tantárgyé soha
  const cur = subj;
  const other = SUBJ.find(([k]) => k !== cur && ok.includes(k) && all.some((t) => (t.subject || 'tortenelem') === k));
  const topics = all.filter((t) => (t.subject || 'tortenelem') === cur);
  const [date, setDate] = useState(() => load('kortar-oral-date', ''));
  const days = date ? Math.ceil((new Date(date) - new Date()) / 86400000) : null;
  const ready = topics.filter((t) => t.best >= 60).length;
  const next = [...topics].sort((a, b) => a.best - b.best || a.idx - b.idx)[0];
  const perDay = days && days > 0 ? Math.max(1, Math.ceil((topics.length - ready) / days)) : null;
  const draw = () => { if (topics.length) nav(`/szobeli/${topics[Math.floor(Math.random() * topics.length)].id}?mod=vizsga`); };
  return (
    <div className="container page oral-page">
      <section className="oral-hero">
        <div>
          <p className="emp-kicker">🎓 Szóbeli érettségi · {cur === 'foldrajz' ? 'földrajz' : 'történelem'}</p>
          {have.length > 1 && <div className="seg oral-subj">{have.map(([k, l]) => <button key={k} className={cur === k ? 'on' : ''} onClick={() => { setSubj(k); save('kortar-oral-subj', k); }}>{l}</button>)}</div>}
          <h1>12 perc – tételről tételre</h1>
          <p className="lead">Tanuld meg a tételeket a 12 perces feleletút mentén, mondd el hangosan, és a Mentor megmondja, mi maradt ki. A végén húzz tételt, mint a vizsgán!</p>
          <div className="row gap wrap">
            <button className="btn btn-primary btn-lg" onClick={draw} disabled={!topics.length}>🎲 Tételhúzás – vizsgaszimuláció</button>
            {next && <Link className="btn btn-lg" to={`/szobeli/${next.id}`}>▶ Következő: {next.idx}. tétel</Link>}
          </div>
        </div>
        <div className="oral-stats">
          <div className="oral-stat"><b>{ready}/{topics.length}</b><span>tétel megy már (60%+)</span></div>
          <div className="oral-stat">
            {days != null ? <><b>{days > 0 ? days : 0}</b><span>nap a vizsgáig{perDay ? ` · napi ${perDay} tétel` : ''}</span></> : <span>Állítsd be a vizsga napját:</span>}
            <input type="date" className="input" value={date} onChange={(e) => { setDate(e.target.value); save('kortar-oral-date', e.target.value); }} />
          </div>
        </div>
      </section>
      {emeltOk && cur === 'tortenelem' && (
        <section className="panel" style={{ padding: 16, marginTop: 14 }}>
          <h2 style={{ marginTop: 0 }}>🎓 Emelt szóbeli 2027</h2>
          <p>A hivatalos 2027-es emelt tematika 30 témaköre kidolgozva, 15 perces feleletre méretezve, Cornell-jegyzetekkel és gyakorló időzítővel.</p>
          <Link className="btn btn-primary" to="/szobeli-emelt">Emelt témakörök megnyitása</Link>
        </section>
      )}

      {!topics.length && (
        <div className="empty">
          {cur === 'foldrajz' ? 'Földrajzból' : 'Történelemből'} még nincs szóbeli tétel. {isTeacher ? 'Lent a „Tételek készítése” résznél töltheted fel őket egy tananyagból.' : 'A tanár hamarosan feltölti őket.'}
          {other && <p className="mt"><button className="btn" onClick={() => setSubj(other[0])}>Átváltok: {other[1]}</button></p>}
        </div>
      )}
      <div className="oral-grid">
        {topics.map((t) => (
          <Link key={t.id} to={`/szobeli/${t.id}`} className={`oral-card${t.published === false ? ' hidden' : ''}`} style={{ '--c': color(t.best) }}>
            <span className="oral-num">{t.idx || '•'}</span>
            <span className="oral-ring" style={{ '--p': `${t.best}%` }}><span>{t.best ? `${t.best}%` : '–'}</span></span>
            <b>{t.title}</b>
            {themeOf(t) && <small>{themeOf(t)}</small>}
            <small className="muted">{t.tries ? `${t.tries} próbafelelet` : 'még nem gyakoroltad'}{t.published === false ? ' · rejtett' : ''}</small>
          </Link>
        ))}
      </div>
      {isTeacher && <TeacherPanel topics={topics} all={all} subject={cur} onChange={onChange} />}
    </div>
  );
}

// ---------- egy tétel ----------
const TABS = [['kartya', '📋 Tételkártya'], ['ut', '🗣️ 12 perces felelet és 🎧 felolvasás'], ['terkep', '🧠 Gondolattérkép'], ['vazlat', '🕰️ Vázlat és időszalag'], ['cornell', '📓 Cornell-jegyzet'], ['kartyak', '🃏 Kulcsszókártyák'], ['mondd', '🎤 Mondd el!'], ['ellenorzes', '✅ Források, ellenőrzés']];

function TopicView({ topic, topics, exam, isTeacher, student, onChange }) {
  const [tab, setTab] = useState(exam ? 'vizsga' : 'kartya');
  // ha egy linkről a másik tantárgy tételére érkezik, az egész oldal arra a tantárgyra vált
  useEffect(() => { setGlobalSubject(subjOf(topic)); }, [topic.id]);
  const d = topic.data || {};
  const i = topics.indexOf(topic);
  return (
    <div className="container page oral-page">
      <EraDesk era={eraFor({ subject: topic.subject, text: `${topic.title} ${themeOf(topic) || ''}` })}>
      <p className="row space wrap"><Link to="/szobeli">← Tételek</Link>
        <span className="row gap">{i > 0 && <Link to={`/szobeli/${topics[i - 1].id}`}>‹ Előző</Link>}{i < topics.length - 1 && <Link to={`/szobeli/${topics[i + 1].id}`}>Következő ›</Link>}</span></p>
      <p className="emp-kicker">{topic.subject === 'foldrajz' ? '🌍 Földrajz' : '🏛️ Történelem'} · {topic.idx}. tétel{themeOf(topic) ? ` · ${themeOf(topic)}` : ''} · {topic.level === 'emelt' ? 'emelt' : 'közép'}szint</p>
      <h1>{topic.title}</h1>
      {!exam && (
        <div className="study-tabs">
          {TABS.map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>
      )}
      <FullscreenBox className="panel study-panel">
        {tab === 'kartya' && <Card d={d} onListen={() => setTab('ut')} />}
        {tab === 'terkep' && <TopicMap topic={topic} isTeacher={isTeacher} onChange={onChange} />}
        {tab === 'vazlat' && <TopicOutline topic={topic} isTeacher={isTeacher} onChange={onChange} />}
        {tab === 'cornell' && <TopicCornell topic={topic} isTeacher={isTeacher} onChange={onChange} />}
        {tab === 'ellenorzes' && <TopicCheck topic={topic} isTeacher={isTeacher} onChange={onChange} />}
        {tab === 'ut' && <Path topic={topic} />}
        {tab === 'kartyak' && <Flash topic={topic} student={student} isTeacher={isTeacher} />}
        {tab === 'mondd' && <Speak topic={topic} kind="mondd" onDone={onChange} />}
        {tab === 'vizsga' && <Exam topic={topic} onDone={onChange} />}
      </FullscreenBox>
      </EraDesk>
    </div>
  );
}

function Card({ d, onListen }) {
  return (
    <div className="oral-cardview">
      {d.sections?.length > 0 && <p className="row gap wrap center-v m0"><button className="btn btn-sm" onClick={onListen}>📖 Kidolgozott felelet és 🎧 felolvasás, MP3 letöltés →</button></p>}
      <div className="oral-task"><b>Feladat:</b> {d.task || '–'}</div>
      {d.points?.length > 0 && <><h3>Válaszában térjen ki…</h3><ol className="oral-points">{d.points.map((p) => <li key={p}>{p}</li>)}</ol></>}
      {d.sources?.length > 0 && <><h3>📜 Források és hogyan használd őket</h3><ul>{d.sources.map((s) => <li key={s.title}><b>{s.title}</b> – {s.use}</li>)}</ul></>}
      {d.tips?.length > 0 && <div className="oral-tips"><h3>💡 Így könnyebb megjegyezni</h3><ul>{d.tips.map((t) => <li key={t}>{t}</li>)}</ul></div>}
      <div className="oral-facts">
        {[['📅 Évszámok', d.dates], ['💡 Fogalmak', d.concepts], ['👤 Személyek', d.people], ['📍 Helyszínek', d.places]].map(([h, list]) => (list?.length ? (
          <div key={h}><h4>{h}</h4><ul>{list.map((x) => <li key={x.n}><b>{x.n}</b> – {x.x}</li>)}</ul></div>
        ) : null))}
      </div>
    </div>
  );
}

// A felelet útja percekre bontva, kidolgozással és felolvasással
function Path({ topic }) {
  const d = topic.data || {};
  const secs = d.sections || [];
  const total = secs.reduce((a, s) => a + (Number(s.minutes) || 0), 0) || 12;
  const [open, setOpen] = useState(0);
  const rd = useReader(secs, setOpen);
  const ab = hasPartB(secs);
  const play = (p, label) => { if (!rd.start(partIdx(secs, p), label)) toast('A böngésződ nem tud felolvasni. Töltsd le MP3-ban!', 'bad'); };
  let acc = 0;
  return (
    <div>
      <Listen topic={topic} secs={secs} ab={ab} rd={rd} play={play} />
      <div className="oral-bar">
        {secs.map((s, k) => {
          const from = acc; acc += Number(s.minutes) || 0;
          return <button key={k} className={`${open === k ? 'on' : ''}${rd.k === k ? ' reading' : ''}`} style={{ flex: Number(s.minutes) || 1 }} onClick={() => setOpen(k)} title={s.title}><b>{ab ? <i className={`oral-part p-${partOf(s)}`}>{partOf(s)}</i> : null}{mmss(from * 60)}</b><span>{s.title}</span></button>;
        })}
      </div>
      {d.full?.words ? <p className="small"><b>🗣️ Mintafelelet: {d.full.words} szó ≈ {Math.round(d.full.words / 120)} perc beszéd.</b> Minden szakasz alatt látod, melyik szempontot fejti ki – a felelet-értékelő ezeket kéri számon.</p> : null}
      <p className="small muted">Összesen kb. {total} perc. Kattints egy szakaszra a kidolgozásért; a „Felolvasás innen” gomb onnan a tétel végéig olvas.</p>
      {secs.map((s, k) => (
        <details key={k} className={`oral-sec${rd.k === k ? ' reading' : ''}`} open={open === k} onToggle={(e) => e.currentTarget.open && setOpen(k)}>
          <summary><span className="oral-min">{s.minutes} p</span> {ab && <i className={`oral-part p-${partOf(s)}`}>{partOf(s)} tétel</i>} {s.title} <span className="oral-kw">{(s.keywords || []).map((w) => <i key={w}>{w}</i>)}</span></summary>
          {s.covers?.length > 0 && <p className="oral-covers">✔ Kifejtett szempont: {s.covers.map((n) => <span key={n} title={(d.points || [])[n - 1]}>{n}. {(d.points || [])[n - 1] || ''}</span>)}</p>}
          <div dangerouslySetInnerHTML={{ __html: mdToHtml(s.text) }} />
          {rd.k === k
            ? <button className="btn btn-sm" onClick={rd.stop}>⏹ Állj</button>
            : <button className="btn btn-sm" onClick={() => { if (!rd.start(secs.map((_, j) => j).filter((j) => j >= k), 'innen a végéig')) toast('A böngésződ nem tud felolvasni.', 'bad'); }}>🔊 Felolvasás innen</button>}
        </details>
      ))}
    </div>
  );
}

// Hallgatás: egyben felolvasás (A, B, A+B) és MP3 letöltés
function Listen({ topic, secs, ab, rd, play }) {
  const [dl, setDl] = useState({ busy: '', step: 0, of: 0, err: '' });
  const [files, setFiles] = useState({}); // p → { url, name, size }
  useEffect(() => () => Object.values(files).forEach((f) => URL.revokeObjectURL(f.url)), []);
  const make = async (p) => {
    if (files[p]) { save(files[p]); return; }
    setDl({ busy: p, step: 0, of: 0, err: '' });
    try {
      const blob = await buildMp3(topic, partIdx(secs, p), (step, of) => setDl((x) => ({ ...x, step, of })));
      const f = { url: URL.createObjectURL(blob), name: mp3Name(topic, p), size: blob.size };
      setFiles((x) => ({ ...x, [p]: f }));
      save(f);
      setDl({ busy: '', step: 0, of: 0, err: '' });
    } catch (e) { setDl({ busy: '', step: 0, of: 0, err: e.message }); }
  };
  const save = (f) => { const a = document.createElement('a'); a.href = f.url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); };
  const PARTS = ab ? [['AB', 'Teljes tétel (A + B)'], ['A', 'A tétel'], ['B', 'B tétel']] : [['AB', 'Teljes tétel']];
  const label = (p) => PARTS.find(([k]) => k === p)?.[1] || '';
  return (
    <div className="oral-listen">
      <div className="ol-row">
        <b className="ol-h">🎧 Meghallgatom</b>
        {PARTS.map(([p, l], i) => <button key={p} className={`btn${i === 0 ? ' btn-primary' : ''}`} onClick={() => play(p, l)}>▶ {l}</button>)}
      </div>
      {rd.on && (
        <div className="ol-now">
          <span className="ol-dot" /> <span>Felolvasás – {rd.label}: <b>{secs[rd.k]?.title}</b> <span className="muted">({rd.step}/{rd.total}. szakasz)</span></span>
          {rd.paused ? <button className="btn btn-sm" onClick={rd.resume}>▶ Tovább</button> : <button className="btn btn-sm" onClick={rd.pause}>⏸ Szünet</button>}
          <button className="btn btn-sm" onClick={rd.stop}>⏹ Állj</button>
        </div>
      )}
      <div className="ol-row">
        <b className="ol-h">⬇ Letöltés MP3-ban</b>
        {PARTS.map(([p, l]) => <button key={p} className="btn" disabled={!!dl.busy} onClick={() => make(p)}>{dl.busy === p ? `Készül… ${dl.step}/${dl.of}` : `${files[p] ? '✓ ' : ''}${l}`}</button>)}
      </div>
      <p className="small muted m0">Telefonra letöltve buszon, séta közben, internet nélkül is hallgatható. Az első letöltés szakaszonként kb. fél percig készül, utána bárkinek azonnal megvan.</p>
      {dl.busy && <div className="notice mt"><span className="spinner" /> Hangfájl készül ({label(dl.busy)}): {dl.step}/{dl.of}. szakasz… Ne zárd be az oldalt.</div>}
      {dl.err && <div className="notice error mt">{dl.err}</div>}
      {Object.entries(files).map(([p, f]) => (
        <div key={p} className="ol-file"><span>🎵 {label(p)} · {(f.size / 1048576).toFixed(1)} MB</span><audio controls preload="none" src={f.url} /></div>
      ))}
    </div>
  );
}

// Kulcsszókártyák – ötdobozos ismétlő rendszer
function Flash({ topic, student, isTeacher }) {
  const hero = useHero();
  const d = topic.data || {};
  const all = useMemo(() => [
    ...(d.dates || []).map((x) => ({ id: `d:${x.n}`, q: x.n, a: x.x, t: 'Mi történt ekkor?' })),
    ...(d.concepts || []).map((x) => ({ id: `c:${x.n}`, q: x.n, a: x.x, t: 'Mit jelent?' })),
    ...(d.people || []).map((x) => ({ id: `p:${x.n}`, q: x.n, a: x.x, t: 'Ki volt?' })),
    ...(d.places || []).map((x) => ({ id: `h:${x.n}`, q: x.n, a: x.x, t: 'Mi köthető ide?' })),
  ], [topic.id]);
  const [boxes, setBoxes] = useState(() => ({ ...(topic.cards || {}) }));
  const deck = useMemo(() => [...all].sort((a, b) => (boxes[a.id] || 1) - (boxes[b.id] || 1) || Math.random() - 0.5).slice(0, 10), [all.length]);
  const [k, setK] = useState(0);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState(false);
  if (!all.length) return <p className="muted">Ehhez a tételhez nincsenek kártyák.</p>;
  const c = deck[k];
  const answer = async (ok) => {
    if (student && !isTeacher) hero?.answer?.(ok, 'szobeli_kartya', 'forras');
    const nb = { ...boxes, [c.id]: ok ? Math.min(5, (boxes[c.id] || 1) + 1) : 1 };
    setBoxes(nb); setFlip(false);
    if (k + 1 < deck.length) setK(k + 1);
    else {
      setDone(true);
      if (student && !isTeacher) await supabase.rpc('oral_cards', { p_token: student.token, p_topic: topic.id, p_cards: nb });
    }
  };
  const mastered = all.filter((x) => (boxes[x.id] || 1) >= 4).length;
  if (done) return (
    <div className="center">
      <h3>Kör vége! 🎉</h3>
      <p>{mastered} / {all.length} kártya már biztos (4–5. dobozban).</p>
      <button className="btn btn-primary" onClick={() => { setK(0); setDone(false); }}>Még egy kör</button>
    </div>
  );
  return (
    <div className="oral-flash">
      <div className="oral-boxes">{[1, 2, 3, 4, 5].map((b) => <span key={b}>{b}. doboz: <b>{all.filter((x) => (boxes[x.id] || 1) === b).length}</b></span>)}</div>
      <button className={`oral-fcard${flip ? ' flip' : ''}`} onClick={() => setFlip(!flip)}>
        <small>{c.t}</small>
        <b>{c.q}</b>
        {flip ? <span>{c.a}</span> : <span className="muted small">Gondold végig, aztán kattints a válaszért</span>}
      </button>
      <p className="small muted center">{k + 1} / {deck.length}</p>
      {flip && <div className="row gap center"><button className="btn" onClick={() => answer(false)}>❌ Még nem</button><button className="btn btn-primary" onClick={() => answer(true)}>✅ Tudtam</button></div>}
    </div>
  );
}

// Beszédfelismerés (Chrome, Edge, Android): folyamatos magyar leirat
function useSpeech() {
  const Rec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const [text, setText] = useState('');
  const [interim, setInterim] = useState('');
  const [on, setOn] = useState(false);
  const ref = useRef(null);
  const want = useRef(false);
  const start = () => {
    if (!Rec) return;
    want.current = true;
    const r = new Rec();
    r.lang = 'hu-HU'; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => {
      let fin = '', mid = '';
      for (let j = e.resultIndex; j < e.results.length; j += 1) {
        if (e.results[j].isFinal) fin += e.results[j][0].transcript; else mid += e.results[j][0].transcript;
      }
      if (fin) setText((t) => `${t}${t && !t.endsWith(' ') ? ' ' : ''}${fin.trim()}`);
      setInterim(mid);
    };
    r.onerror = (e) => { if (e.error === 'not-allowed') { want.current = false; toast('Engedélyezd a mikrofont a böngészőben.', 'bad'); } };
    r.onend = () => { if (want.current) { try { r.start(); } catch { /* újraindul */ } } else setOn(false); };
    ref.current = r;
    try { r.start(); setOn(true); } catch { /* már fut */ }
  };
  const stop = () => { want.current = false; ref.current?.stop(); setOn(false); setInterim(''); };
  useEffect(() => () => { want.current = false; ref.current?.stop(); }, []);
  return { supported: Boolean(Rec), text, setText, interim, on, start, stop };
}

function Speak({ topic, kind, onDone, hideHelp }) {
  const hero = useHero();
  const d = topic.data || {};
  const secs = d.sections || [];
  const sp = useSpeech();
  const [t0, setT0] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  useEffect(() => { if (!t0) return undefined; const x = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(x); }, [t0]);
  const sec = t0 ? (now - t0) / 1000 + elapsed : elapsed;
  let acc = 0; let cur = -1;
  secs.forEach((s, k) => { if (sec / 60 >= acc) cur = k; acc += Number(s.minutes) || 0; });
  const begin = () => { setRes(null); setT0(Date.now()); if (sp.supported) sp.start(); };
  const end = () => { if (t0) setElapsed(sec); setT0(null); sp.stop(); };
  const check = async () => {
    end();
    setBusy(true);
    try {
      const r = await askAI({ action: 'oral_check', topic_id: topic.id, transcript: sp.text, seconds: Math.round(sec), kind });
      setRes(r); onDone?.();
      if (r?.score != null) hero?.earn?.('szobeli', `${topic.id}:${kind}`, Math.max(2, Math.round(r.score / 12)), r.score >= 80 ? '– kiváló felelet! 🌟' : r.score >= 50 ? '– szép munka, így tovább!' : '– gyakorolj még, egyre jobb leszel!');
    } catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  };
  return (
    <div className="oral-speak">
      <div className="oral-clock">
        <span className={`oral-time${sec > 13 * 60 ? ' over' : ''}`}>{mmss(sec)}</span>
        <div className="oral-prog"><span style={{ width: `${Math.min(100, (sec / 720) * 100)}%` }} /></div>
        <span className="small muted">cél: 12:00</span>
      </div>
      {!hideHelp && secs.length > 0 && (
        <div className="oral-bar small">
          {secs.map((s, k) => <span key={k} className={cur === k && t0 ? 'on' : ''} style={{ flex: Number(s.minutes) || 1 }}><span>{s.title}</span>{cur === k && t0 && <em>{(s.keywords || []).slice(0, 4).join(' · ')}</em>}</span>)}
        </div>
      )}
      <div className="row gap wrap">
        {!t0 ? <button className="btn btn-primary btn-lg" onClick={begin}>{sec ? '▶ Folytatom' : '🎤 Kezdem a feleletet'}</button>
          : <button className="btn btn-lg" onClick={end}>⏸ Szünet</button>}
        <button className="btn btn-primary btn-lg" disabled={busy || sp.text.trim().length < 40} onClick={check}>{busy ? 'A Mentor értékel…' : '✅ Kész, értékeld!'}</button>
        {(sec > 0 || sp.text) && <button className="btn" onClick={() => { end(); setElapsed(0); sp.setText(''); setRes(null); }}>↺ Újra</button>}
      </div>
      {!sp.supported && <p className="notice small">A böngésződ nem ismeri a beszédfelismerést (Chrome vagy Edge ajánlott). Telefonon a billentyűzet 🎤 gombjával is diktálhatsz az alábbi mezőbe, vagy írd be vázlatosan.</p>}
      {sp.on && <p className="small oral-live">🔴 Hallgatlak… beszélj nyugodtan, folyamatosan.</p>}
      <textarea className="input oral-text" rows={8} value={sp.text + (sp.interim ? ` ${sp.interim}` : '')} onChange={(e) => sp.setText(e.target.value)} placeholder="Itt jelenik meg, amit mondasz (javíthatod is)…" />
      {res && <OralResult r={res} />}
    </div>
  );
}

function OralResult({ r }) {
  const st = { teljes: ['✅', 'ok'], 'részben': ['🟡', 'mid'], 'hiányzik': ['❌', 'bad'] };
  return (
    <div className="oral-res">
      <div className="oral-score" style={{ '--c': color(r.score) }}><b>{r.score}%</b><span>becsült eredmény</span></div>
      <h3>Szempontok</h3>
      <ul className="oral-check">{(r.points || []).map((p, k) => { const s = st[p.status] || ['•', '']; return <li key={k} className={s[1]}><span>{s[0]}</span><div><b>{p.point}</b><br /><span className="small">{p.note}</span></div></li>; })}</ul>
      <p><b>Felépítés:</b> {r.structure}</p>
      <p><b>Szaknyelv:</b> {r.language}</p>
      <div className="oral-two">
        <div><h4>👍 Erősségek</h4><ul>{(r.strengths || []).map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div><h4>🔧 Javítanivaló</h4><ul>{(r.improve || []).map((x) => <li key={x}>{x}</li>)}</ul></div>
      </div>
      {r.next && <p className="rei-hu">➡️ <b>Legközelebb:</b> {r.next}</p>}
    </div>
  );
}

// Vizsgaszimuláció: felkészülési idő jegyzetlappal, majd felelet kidolgozás nélkül
function Exam({ topic, onDone }) {
  const d = topic.data || {};
  const [prepMin, setPrepMin] = useState(() => Number(load('kortar-oral-prep', '15')) || 15);
  const [phase, setPhase] = useState('start');
  const [left, setLeft] = useState(prepMin * 60);
  const [notes, setNotes] = useState('');
  useEffect(() => {
    if (phase !== 'prep') return undefined;
    const x = setInterval(() => setLeft((l) => { if (l <= 1) { clearInterval(x); setPhase('answer'); return 0; } return l - 1; }), 1000);
    return () => clearInterval(x);
  }, [phase]);
  if (phase === 'start') return (
    <div className="center oral-exam">
      <h2>🎲 Ezt a tételt húztad!</h2>
      <p>Ahogy a vizsgán: először felkészülési idő (jegyzetelhetsz), aztán kb. 12 perc önálló felelet. A kidolgozást most nem látod.</p>
      <label className="row gap center-v center">Felkészülési idő: <input type="number" min="3" max="30" className="input" style={{ width: 80 }} value={prepMin} onChange={(e) => { setPrepMin(Number(e.target.value)); save('kortar-oral-prep', e.target.value); setLeft(Number(e.target.value) * 60); }} /> perc</label>
      <button className="btn btn-primary btn-lg mt" onClick={() => { setLeft(prepMin * 60); setPhase('prep'); }}>⏳ Indul a felkészülés</button>
    </div>
  );
  return (
    <div>
      <div className="oral-task"><b>Feladat:</b> {d.task}</div>
      {d.points?.length > 0 && <ol className="oral-points">{d.points.map((p) => <li key={p}>{p}</li>)}</ol>}
      {d.sources?.length > 0 && <p className="small"><b>Források:</b> {d.sources.map((s) => s.title).join(' · ')}</p>}
      {phase === 'prep' ? (
        <>
          <div className="oral-clock"><span className="oral-time">{mmss(left)}</span><span className="small muted">felkészülési idő</span>
            <button className="btn btn-sm" onClick={() => setPhase('answer')}>Kész vagyok, felelek →</button></div>
          <textarea className="input oral-text" rows={10} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Vázlat: kulcsszavak, évszámok, sorrend…" />
        </>
      ) : (
        <>
          {notes && <details className="mt"><summary>📝 A vázlatod</summary><pre className="oral-notes">{notes}</pre></details>}
          <Speak topic={topic} kind="vizsga" onDone={onDone} hideHelp />
        </>
      )}
    </div>
  );
}

// ---------- tanári rész ----------
function TeacherPanel({ topics, all, subject, onChange }) {
  const sLabel = subject === 'foldrajz' ? 'földrajz' : 'történelem';
  useEffect(() => { if (window.location.hash.includes('feltoltes')) setTimeout(() => document.getElementById('feltoltes')?.scrollIntoView({ behavior: 'smooth' }), 400); }, []);
  const [classes, setClasses] = useState([]);
  const [open, setOpen] = useState(new Set());
  const [mats, setMats] = useState([]);
  const [mat, setMat] = useState('');
  const [level, setLevel] = useState('kozep');
  const [found, setFound] = useState(null);
  const [pick, setPick] = useState(new Set());
  const [busy, setBusy] = useState('');
  const [ov, setOv] = useState({ cls: '', rows: [] });
  useEffect(() => {
    (async () => {
      const [{ data: c }, { data: f }, { data: m }] = await Promise.all([
        supabase.from('classes').select('id,name').order('name'),
        supabase.from('feature_classes').select('class_id,feature').in('feature', ['szobeli_tortenelem', 'szobeli_foldrajz']),
        supabase.from('materials').select('id,title,folder,subject,topic').order('title'),
      ]);
      setClasses(c || []); setOpen(new Set((f || []).map((x) => `${x.class_id}:${x.feature.slice(8)}`))); setMats(m || []);
    })();
  }, []);
  // osztályonként és tantárgyanként: szobeli_tortenelem / szobeli_foldrajz; a 'szobeli' akkor van, ha bármelyik nyitva
  const toggleClass = async (cid, subj) => {
    const k = `${cid}:${subj}`;
    const on = open.has(k);
    const f = `szobeli_${subj}`;
    const { error } = on ? await supabase.from('feature_classes').delete().eq('feature', f).eq('class_id', cid) : await supabase.from('feature_classes').insert({ feature: f, class_id: cid });
    if (error) { toast(error.message, 'bad'); return; }
    const n = new Set(open); if (on) n.delete(k); else n.add(k); setOpen(n);
    const any = n.has(`${cid}:tortenelem`) || n.has(`${cid}:foldrajz`);
    await supabase.from('feature_classes').delete().eq('feature', 'szobeli').eq('class_id', cid);
    if (any) await supabase.from('feature_classes').insert({ feature: 'szobeli', class_id: cid });
    toast(on ? 'Elrejtve ennél az osztálynál.' : 'Megnyitva ennek az osztálynak.', 'ok');
  };
  const find = async () => {
    setBusy('A Mentor megkeresi a tételeket a dokumentumban…'); setFound(null);
    try { const r = await askAI({ action: 'oral_list', material_id: mat }); setFound(r.topics); setPick(new Set(r.topics.map((t) => t.idx))); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(''); }
  };
  const build = async () => {
    const list = found.filter((t) => pick.has(t.idx));
    for (let j = 0; j < list.length; j += 1) {
      const t = list[j];
      setBusy(`Kidolgozás: ${t.idx}. ${t.title} (${j + 1}/${list.length}) – tételenként kb. 30–90 mp`);
      const ex = topics.find((x) => x.material_id === mat && x.title === t.title);
      try { await askAI({ action: 'oral_topic', material_id: mat, idx: t.idx, title: t.title, theme: t.theme, level, topic_id: ex?.id }); }
      catch (e) { toast(`${t.title}: ${e.message}`, 'bad'); break; }
    }
    setBusy(''); onChange(); toast('Kész! A tételek a listában vannak.', 'ok');
  };
  const smats = mats.filter((m) => subjOf(m) === subject);
  const folders = [...new Set(smats.map((m) => m.folder).filter(Boolean))].sort();
  const [folder, setFolder] = useState('');
  const num = (m) => parseInt(m.topic || m.title.match(/(\d+)\.\s*tétel/)?.[1] || '0', 10) || 0;
  const buildFolder = async (onlyNew) => {
    // a 0. (bevezető, áttekintő) anyagokból nem készül tétel; egy sorszámhoz csak egy tétel tartozik
    const list = smats.filter((m) => m.folder === folder && num(m) > 0).sort((a, b) => num(a) - num(b));
    const byNum = new Map();
    list.forEach((m) => { const n = num(m); const has = topics.some((x) => x.material_id === m.id); if (!byNum.has(n) || has) byNum.set(n, m); });
    const one = [...byNum.values()];
    const todo = onlyNew ? one.filter((m) => !topics.some((x) => x.material_id === m.id || x.idx === num(m))) : one;
    for (let j = 0; j < todo.length; j += 1) {
      const m = todo[j];
      const title = m.title.replace(/^(Földrajz|Történelem)\s+\d+\.\s*tétel:\s*/i, '');
      setBusy(`Kidolgozás: ${num(m)}. ${title} (${j + 1}/${todo.length}) – tételenként kb. 30–90 mp`);
      const ex = topics.find((x) => x.material_id === m.id);
      try { await askAI({ action: 'oral_topic', material_id: m.id, idx: num(m), title, theme: m.subject === 'foldrajz' ? 'Földrajz' : null, level, topic_id: ex?.id }); }
      catch (e) { toast(`${m.title}: ${e.message}`, 'bad'); break; }
    }
    setBusy(''); onChange(); toast(todo.length ? 'Kész! A tételek a listában vannak (rejtettek, amíg nem teszed láthatóvá).' : 'Nincs új tétel ebben a mappában.', 'ok');
  };
  const publishAll = async (subject, on) => {
    const { error } = await supabase.from('oral_topics').update({ published: on }).eq('subject', subject);
    if (error) toast(error.message, 'bad'); else { toast(on ? 'Minden tétel látható.' : 'Minden tétel rejtve.', 'ok'); onChange(); }
  };
  const regen = async (t) => {
    if (!t.material_id) { toast('Ennek a tételnek nincs forrásanyaga.', 'bad'); return; }
    if (!window.confirm(`Újrakészíted a(z) ${t.idx}. tétel kidolgozását?\nA mostani kidolgozás és a hozzá készült hangfájl helyébe új lép.`)) return;
    setBusy(`Újra kidolgozom: ${t.title}`);
    try { await askAI({ action: 'oral_topic', material_id: t.material_id, idx: t.idx, title: t.title, theme: t.theme, level: t.level, topic_id: t.id }); onChange(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(''); }
  };
  const publish = async (t) => { await supabase.from('oral_topics').update({ published: !t.published }).eq('id', t.id); onChange(); };
  const overview = async (cid) => {
    const { data, error } = await supabase.rpc('oral_overview', { p_class: cid });
    if (error) toast(error.message, 'bad'); else setOv({ cls: cid, rows: data || [] });
  };
  return (
    <section className="panel mt oral-teacher" id="feltoltes">
      <h2>🎓 Tanári beállítások – {sLabel}</h2>
      <FullBatch topics={all} subject={subject} mats={mats} onChange={onChange} />
      <p className="small muted">A fenti tantárgyváltóval (vagy a fejlécben) válthatsz a történelem és a földrajz tételei között; itt mindig csak a kiválasztott tantárgy anyagai jelennek meg.</p>
      <h3>Kik látják a szóbeli modult?</h3>
      <table className="table oral-cls"><thead><tr><th>Osztály</th><th>📜 Érettségizik történelemből</th><th>🌍 Érettségizik földrajzból</th></tr></thead><tbody>
        {classes.map((c) => (
          <tr key={c.id}><td><b>{c.name}</b></td>
            {['tortenelem', 'foldrajz'].map((sj) => <td key={sj}><button className={open.has(`${c.id}:${sj}`) ? 'pill pill-ok' : 'pill pill-off'} onClick={() => toggleClass(c.id, sj)}>{open.has(`${c.id}:${sj}`) ? '✓ Látja' : '✕ Rejtve'}</button></td>)}
          </tr>
        ))}
      </tbody></table>
      <p className="small muted">(Ugyanez a <Link to="/tanar/osztalyok">🏫 Osztályok</Link> oldalon is állítható.) Osztályonként és tantárgyanként állíthatod: a megnyitott osztály diákjai a menüben látják a „Szóbeli” lehetőséget, és csak a bekapcsolt tantárgy tételeit kapják.</p>

      <TetelUpload subject={subject} onDone={async () => { const { data: m } = await supabase.from('materials').select('id,title,folder,subject,topic').order('title'); setMats(m || []); }} />

      <h3 className="mt">Tételek készítése tananyagból</h3>
      <p className="small muted">Töltsd fel a tételeket a Tananyagok közé (pl. „Szóbeli tételek” mappába, PDF vagy Word). Itt kiválasztod, a Mentor megkeresi benne a tételeket, és mindegyikből elkészíti a tételkártyát, a 12 perces utat és a kártyákat. Egy tétel kidolgozása egyszer fut le.</p>
      <div className="row gap wrap center-v">
        <select className="input" value={mat} onChange={(e) => setMat(e.target.value)}>
          <option value="">Válassz tananyagot…</option>
          {smats.map((m) => <option key={m.id} value={m.id}>{m.folder ? `${m.folder} / ` : ''}{m.title}</option>)}
        </select>
        <div className="seg">{[['kozep', 'Közép'], ['emelt', 'Emelt']].map(([k, l]) => <button key={k} className={level === k ? 'on' : ''} onClick={() => setLevel(k)}>{l}</button>)}</div>
        <button className="btn btn-primary" disabled={!mat || !!busy} onClick={find}>🔎 Tételek keresése</button>
      </div>
      <h3 className="mt">Egy tananyag = egy tétel (mappa)</h3>
      <p className="small muted">Ha a tételek külön-külön tananyagként vannak egy mappában (pl. „Szóbeli érettségi – Földrajz”, 20 kidolgozott tétel), válaszd ki a mappát: a Mentor mindegyikből elkészíti a tételkártyát.</p>
      <div className="row gap wrap center-v">
        <select className="input" value={folder} onChange={(e) => setFolder(e.target.value)}>
          <option value="">Válassz mappát…</option>
          {folders.map((f) => <option key={f} value={f}>{f} ({smats.filter((m) => m.folder === f).length})</option>)}
        </select>
        <button className="btn btn-primary" disabled={!folder || !!busy} onClick={() => buildFolder(true)}>✨ Új tételek kidolgozása</button>
        <button className="btn" disabled={!folder || !!busy} onClick={() => buildFolder(false)}>↻ Mind újra</button>
      </div>
      {busy && <div className="notice mt"><span className="spinner" /> {busy}</div>}
      {found && (
        <div className="mt">
          <p><b>{found.length} tételt találtam.</b> Jelöld ki, melyiket dolgozzam ki:</p>
          <div className="oral-found">{found.map((t) => (
            <label key={t.idx}><input type="checkbox" checked={pick.has(t.idx)} onChange={() => { const n = new Set(pick); if (n.has(t.idx)) n.delete(t.idx); else n.add(t.idx); setPick(n); }} /> {t.idx}. {t.title}</label>
          ))}</div>
          <button className="btn btn-primary mt" disabled={!pick.size || !!busy} onClick={build}>✨ {pick.size} tétel kidolgozása</button>
        </div>
      )}

      {topics.length > 0 && (
        <>
          <h3 className="mt">{subject === 'foldrajz' ? '🌍 Földrajz' : '🏛️ Történelem'} tételek ({topics.length})</h3>
          <p className="small muted">„Diákok látják” = a megnyitott osztályok diákjai a listában látják a tételt; kattintással elrejtheted. „Újrakészítés” = a Mentor a forrásanyagból újra kidolgozza a tételt.</p>
          <div className="row gap wrap"><button className="btn btn-sm" onClick={() => publishAll(subject, true)}>👁 Mindet láthatóvá teszem</button> <button className="btn btn-sm" onClick={() => publishAll(subject, false)}>🙈 Mindet elrejtem</button></div>
          <table className="table"><thead><tr><th>Sorszám</th><th>Tétel</th><th>Szint</th><th>Diákoknak</th><th /></tr></thead><tbody>{topics.map((t) => (
            <tr key={t.id}><td>{t.idx}.</td><td><Link to={`/szobeli/${t.id}`}>{t.title}</Link></td><td className="small">{t.level === 'emelt' ? 'emelt' : 'közép'}</td>
              <td><button className={t.published ? 'pill pill-ok' : 'pill pill-off'} title="Kattints a váltáshoz" onClick={() => publish(t)}>{t.published ? '✓ Diákok látják' : '✕ Rejtve'}</button></td>
              <td><button className="btn btn-sm" disabled={!!busy} onClick={() => regen(t)} title="A kidolgozás újragenerálása a forrásanyagból">↻ Újrakészítés</button></td></tr>
          ))}</tbody></table>
        </>
      )}

      <h3 className="mt">Diákok haladása</h3>
      <div className="study-chips">{classes.filter((c) => open.has(`${c.id}:tortenelem`) || open.has(`${c.id}:foldrajz`)).map((c) => <button key={c.id} className={`study-chip${ov.cls === c.id ? ' active' : ''}`} onClick={() => overview(c.id)}>{c.name}</button>)}</div>
      {ov.cls && (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Diák</th><th>Próbafeleletek</th><th>Átlag (legjobbak)</th>{topics.map((t) => <th key={t.id} title={t.title}>{t.idx}.</th>)}<th>Utoljára</th></tr></thead>
          <tbody>{ov.rows.map((r) => (
            <tr key={r.id}><td><b>{r.nickname}</b></td><td>{r.tries || '–'}</td><td>{r.avg_best != null ? `${r.avg_best}%` : '–'}</td>
              {topics.map((t) => { const b = r.best?.[t.id]; return <td key={t.id} style={{ background: b ? color(b) : 'transparent', color: b ? '#fff' : undefined }} className="small">{b ? `${b}` : ''}</td>; })}
              <td className="small">{r.last_at ? new Date(r.last_at).toLocaleDateString('hu-HU') : '–'}</td></tr>
          ))}{!ov.rows.length && <tr><td colSpan={4 + topics.length} className="muted">Ebben az osztályban még nincs diák.</td></tr>}</tbody>
        </table></div>
      )}
    </section>
  );
}

// ---------- érettségi tételfájlok feltöltése az adatbankba ----------
function TetelUpload({ subject, onDone }) {
  const subj = subject;
  const [lvl, setLvl] = useState('kozep');
  const [busy, setBusy] = useState('');
  const [res, setRes] = useState(null);
  const folder = `Szóbeli érettségi – ${subj === 'foldrajz' ? 'Földrajz' : 'Történelem'}`;
  const go = async (files) => {
    const list = [...files].filter((f) => /\.(docx|pdf|pptx|txt|md)$/i.test(f.name));
    if (!list.length) { toast('Word (.docx), PDF vagy PowerPoint fájlt válassz.', 'bad'); return; }
    let ok = 0;
    // egy nagy Word-fájl az összes tétellel: tételenként szétbontjuk (a Mentor így minden tételt teljes egészében lát)
    for (const f of list.filter((x) => /\.docx$/i.test(x.name))) {
      try {
        setBusy(`${f.name}: tételek keresése a fájlban…`);
        const parts = await splitDocx(f);
        if (parts.length >= 3) {
          for (let j = 0; j < parts.length; j += 1) {
            const p = parts[j];
            setBusy(`${f.name}: ${p.n}. tétel mentése (${j + 1}/${parts.length})`);
            const { error } = await supabase.from('materials').insert({ title: `${subj === 'foldrajz' ? 'Földrajz' : 'Történelem'} ${p.n}. tétel: ${p.title}`.slice(0, 250), subject: subj, topic: `${p.n}. tétel`, level: lvl === 'emelt' ? 'emelt' : 'kozep', summary: `Szóbeli érettségi tétel – ${f.name}`, body: p.body, status: 'draft', folder });
            if (error) throw error;
            ok += 1;
          }
          list.splice(list.indexOf(f), 1);
        }
      } catch (e) { toast(`${f.name}: ${e.message}`, 'bad'); }
    }
    for (let i = 0; i < list.length; i += 1) {
      const f = list[i];
      setBusy(`Feltöltés: ${i + 1} / ${list.length} – ${f.name}`);
      try {
        if (f.size > 48 * 1024 * 1024) throw new Error('túl nagy (max. 48 MB) – mentsd el tömörített képekkel');
        const n = (f.name.match(/^(\d{1,2})[\s._-]/) || [])[1];
        const title = `${subj === 'foldrajz' ? 'Földrajz' : 'Történelem'} – ${f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ')}`;
        const { data: mat, error } = await supabase.from('materials').insert({ title, subject: subj, topic: n ? `${Number(n)}. tétel` : null, level: lvl === 'emelt' ? 'emelt' : 'kozep', summary: 'Szóbeli érettségi tétel (feltöltött fájl)', body: '', status: 'draft', folder }).select('id').single();
        if (error) throw error;
        const [up] = await uploadFilesBig([f], `tetelek/${mat.id.slice(0, 8)}`);
        const { error: e2 } = await supabase.from('material_files').insert({ material_id: mat.id, path: up.path, name: up.name, mime: up.mime || f.type, size: up.size, sort: 0 });
        if (e2) throw e2;
        ok += 1;
      } catch (e) { toast(`${f.name}: ${e.message}`, 'bad'); }
    }
    setBusy(''); setRes({ ok, folder }); onDone?.();
  };
  return (
    <div className="oral-upload mt">
      <h3 className="m0">📤 Érettségi tételek feltöltése az adatbankba</h3>
      <p className="small muted">Tölts fel tételenként egy fájlt (pl. <code>01_terkep_vilagnepesseg.docx</code>), vagy egy nagy fájlt az összes tétellel. Word, PDF vagy PowerPoint is lehet, fájlonként max. 48 MB. A fájlok a Tananyagok közé, a „{folder}” mappába kerülnek (a diákok nem látják), utána lent a mappából egy kattintással kidolgoztathatod őket.</p>
      <div className="row gap wrap center-v">
        <span className="badge">{subj === 'foldrajz' ? '🌍 Földrajz' : '🏛️ Történelem'}</span>
        <div className="seg">{[['kozep', 'Közép'], ['emelt', 'Emelt']].map(([k, l]) => <button key={k} className={lvl === k ? 'on' : ''} onClick={() => setLvl(k)}>{l}</button>)}</div>
        <label className="btn btn-primary">📂 Tételfájlok kiválasztása
          <input type="file" multiple accept=".docx,.pdf,.pptx,.txt,.md" hidden disabled={!!busy} onChange={(e) => go(e.target.files)} />
        </label>
      </div>
      {busy && <div className="notice mt"><span className="spinner" /> {busy}</div>}
      {res && <div className="notice mt">✅ {res.ok} tétel feltöltve a „{res.folder}” mappába. Lent az „Egy tananyag = egy tétel (mappa)” résznél válaszd ki ezt a mappát, és indítsd a kidolgozást (egy nagy fájlnál: „Tételek készítése tananyagból”).</div>}
    </div>
  );
}

// a tételfájlok nagyobbak lehetnek, mint a szokásos 25 MB
async function uploadFilesBig(files, folder) {
  const { supabase: sb } = await import('../supabase.js');
  const { STORAGE_BUCKET } = await import('../config.js');
  const { safeName, publicUrl } = await import('../upload.js');
  const out = [];
  for (const f of files) {
    const path = `${folder}/${crypto.randomUUID().slice(0, 8)}-${safeName(f.name)}`;
    const { error } = await sb.storage.from(STORAGE_BUCKET).upload(path, f, { contentType: f.type || undefined, upsert: false });
    if (error) throw new Error(error.message);
    out.push({ path, name: f.name, mime: f.type || '', size: f.size, url: publicUrl(path) });
  }
  return out;
}

// .docx szövege bekezdésenként, majd szétvágás a „12. tétel” / „12. Tétel” sorok mentén
async function splitDocx(file) {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(file);
  const x = await zip.file('word/document.xml')?.async('string');
  if (!x) return [];
  const doc = new DOMParser().parseFromString(x, 'application/xml');
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const lines = [...doc.getElementsByTagNameNS(W, 'p')].map((p) => [...p.getElementsByTagNameNS(W, 't')].map((t) => t.textContent).join(''));
  const heads = [];
  lines.forEach((l, i) => { const m = l.trim().match(/^(\d{1,2})\.\s*[Tt][ée]tel\b\s*(.*)$/); if (m) heads.push({ i, n: Number(m[1]), rest: m[2] }); });
  // csak az első előfordulás számít (az értékelési útmutató ugyanazt a sorszámot ismételheti – az a tételhez tartozik)
  const firsts = heads.filter((h, k) => heads.findIndex((x) => x.n === h.n) === k);
  if (firsts.length < 3) return [];
  return firsts.map((h, k) => {
    const end = firsts[k + 1] ? firsts[k + 1].i : lines.length;
    // a tétel előtti „Téma:” sor (ha van) is a tételhez tartozik
    let start = h.i; while (start > 0 && start > (firsts[k - 1]?.i ?? -1) + 1 && /^(Téma|\s*[-–•]|\s*$)/.test(lines[start - 1])) start -= 1;
    const seg = lines.slice(start, end).filter((l) => l.trim());
    const tema = seg.find((l) => /^Téma:/.test(l))?.replace(/^Téma:\s*/, '') || '';
    const task = seg.slice(seg.findIndex((l) => /tétel/i.test(l)) + 1).find((l) => l.trim().length > 15) || '';
    return { n: h.n, title: (h.rest || tema || task).slice(0, 160), body: seg.join('\n') };
  });
}
