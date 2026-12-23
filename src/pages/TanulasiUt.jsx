// Tanulási út: szintfelmérés, heti terv, hibákra épülő ismétlés, érettségi szimuláció, napi kvíz és széria.
// A kérdések a meglévő érettségi lexikából készülnek, a válaszok a fogalommemóriába is bekerülnek.
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { loadLexika, levelMatch } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useSubject } from '../subject.jsx';
import { useLexMemory } from '../useLexMemory.js';
import { reviewQueue, summarize } from '../lexMemory.js';
import { useAuth } from '../App.jsx';
import { SUBJECTS, legacyLevelFor, levelKey, markMistake, mistakeItems, mistakesKey } from '../tanulasiUt.js';
import { szintOk } from '../szimulacio.js';
import { SZINTFELMERO } from '../szintfelmeroKerdesek.js';
import './tanulasi-ut.css';

const ErettsegiSzimulacio = lazy(() => import('./ErettsegiSzimulacio.jsx'));

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* nincs tárhely */ } };
const todayKey = () => new Date().toISOString().slice(0, 10);
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// napi széria: minden nap, amikor a diák legalább egy kérdésre válaszol, nő eggyel
function useStreak() {
  const [streak, setStreak] = useState(() => read('kortar-streak', { last: '', count: 0 }));
  const touch = () => {
    const t = todayKey();
    setStreak((s) => {
      if (s.last === t) return s;
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const next = { last: t, count: s.last === yesterday ? s.count + 1 : 1 };
      write('kortar-streak', next);
      return next;
    });
  };
  return [streak, touch];
}

// kérdés készítése egy lexikaelemből, három rossz válasz ugyanabból a kategóriából
function makeQuestion(item, pool) {
  const wrong = shuffle(pool.filter((i) => i.id !== item.id && i.c === item.c && i.x)).slice(0, 3);
  if (wrong.length < 3 || !item.x) return null;
  const options = shuffle([item, ...wrong]).map((i) => ({ id: i.id, text: i.x }));
  return { item, options, correctId: item.id };
}
function makeSet(items, n, prefer) {
  const pool = items.filter((i) => i.x && i.t);
  const first = prefer?.length ? shuffle(prefer.filter((i) => i.x)) : [];
  const rest = shuffle(pool.filter((i) => !first.some((f) => f.id === i.id)));
  const out = [];
  for (const item of [...first, ...rest]) {
    if (out.length >= n) break;
    const q = makeQuestion(item, pool);
    if (q) out.push(q);
  }
  return out;
}

// a rosszul megválaszolt fogalmak: diákonként, a böngészőben tárolva
function useMistakes() {
  const { student } = useAuth();
  const key = mistakesKey(student?.memberId);
  const [list, setList] = useState(() => read(key, {}));
  useEffect(() => { setList(read(key, {})); }, [key]);
  const mark = (id, ok) => {
    const next = markMistake(read(key, {}), id, ok, Date.now());
    write(key, next); setList(next);
  };
  return [list, mark];
}


// szintfelmérő kérdéssor a kész kérdéssorból, tantárgy és szint szerint, közép és emelt külön
function makeFelmeres(subject, szint) {
  const bank = SZINTFELMERO[subject]?.[szint] || [];
  return shuffle(bank).map((qq, idx) => {
    const options = shuffle(qq.valaszok.map((text, i) => ({ id: `${subject}-${szint}-${idx}-${i}`, text, helyes: i === qq.helyes })));
    return {
      item: { id: `szintfelmero-${subject}-${szint}-${idx}`, t: qq.tk, x: qq.valaszok[qq.helyes], c: qq.tipus, tk: qq.tk },
      options,
      correctId: options.find((o) => o.helyes).id,
      prompt: qq.kerdes,
      helyesSzoveg: qq.valaszok[qq.helyes],
      magyarazat: qq.magyarazat,
      forras: qq.forras,
    };
  });
}

// forrásrészlet vagy térképleírás a szintfelmérő kérdéséhez
const Forras = ({ f }) => (
  <figure className="tu-forras">
    <figcaption>{f.cim}</figcaption>
    <blockquote>{f.szoveg}</blockquote>
    {f.hely && <cite>{f.hely}</cite>}
  </figure>
);

// közös kvízfelület Előző és Következő gombbal, billentyűzettel is irányítható
function Quiz({ questions, onAnswer, onDone, timed }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState({});
  const [left, setLeft] = useState(timed ? timed * 60 : null);
  const doneRef = useRef(false);
  const q = questions[i];

  useEffect(() => {
    if (!timed) return undefined;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [timed]);
  useEffect(() => { if (left === 0 && !doneRef.current) finish(); }, [left]); // eslint-disable-line

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const results = questions.map((qq) => ({ q: qq, answered: Boolean(picked[qq.item.id]), ok: picked[qq.item.id] === qq.correctId }));
    onDone(results);
  };
  const pick = (id) => {
    if (picked[q.item.id] && !timed) return;
    setPicked((p) => ({ ...p, [q.item.id]: id }));
    if (!timed) onAnswer?.(q.item, id === q.correctId);
  };
  useEffect(() => {
    const key = (e) => {
      if (e.target.matches?.('input, textarea, select')) return;
      if (e.key >= '1' && e.key <= '4') pick(q.options[Number(e.key) - 1].id);
      if (e.key === 'ArrowRight' && i < questions.length - 1) setI(i + 1);
      if (e.key === 'ArrowLeft' && i > 0) setI(i - 1);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  });

  if (!q) return null;
  const chosen = picked[q.item.id];
  const mm = left != null ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : null;
  return (
    <div className="tu-quiz">
      <div className="tu-quiz-head">
        <span>{i + 1} / {questions.length} kérdés</span>
        <span className="muted small">{q.item.c} · {q.item.tk}</span>
        {mm && <b className={left < 60 ? 'tu-time-low' : ''}>⏱ {mm}</b>}
      </div>
      <div className="tu-bar"><i style={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>
      {q.forras && <Forras f={q.forras} />}
      <h3>{q.prompt || `Mit jelent: ${q.item.t}?`}</h3>
      <div className="tu-options" role="radiogroup" aria-label="Válaszlehetőségek">
        {q.options.map((o, idx) => {
          const state = chosen ? (o.id === q.correctId ? 'ok' : o.id === chosen ? 'bad' : '') : '';
          return (
            <button key={o.id} type="button" role="radio" aria-checked={chosen === o.id}
              className={`tu-option ${timed && chosen === o.id ? 'picked' : ''} ${timed ? '' : state}`}
              onClick={() => pick(o.id)}>
              <b>{idx + 1}.</b> {o.text}
            </button>
          );
        })}
      </div>
      {!timed && chosen && (
        <p className={chosen === q.correctId ? 'tu-good' : 'tu-bad'}>
          {chosen === q.correctId ? `Helyes válasz, ügyes vagy. ${q.magyarazat || ''}` : `Nem ez a helyes. A jó válasz: ${q.helyesSzoveg || q.item.x}${q.magyarazat ? `. ${q.magyarazat}` : ''}`}
        </p>
      )}
      <div className="tu-nav">
        <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Előző</button>
        {i < questions.length - 1
          ? <button type="button" className="btn btn-primary" onClick={() => setI(i + 1)}>Következő →</button>
          : <button type="button" className="btn btn-primary" onClick={finish}>Befejezés és eredmény</button>}
      </div>
      <p className="muted small">Billentyűzettel is megy, az 1–4 számokkal válaszolsz, a nyilakkal lépsz.</p>
    </div>
  );
}

function Result({ results, title, onRestart }) {
  const ok = results.filter((r) => r.ok).length;
  const pct = Math.round((ok / Math.max(1, results.length)) * 100);
  const grade = pct >= 80 ? 5 : pct >= 60 ? 4 : pct >= 40 ? 3 : pct >= 25 ? 2 : 1;
  const weak = [...new Set(results.filter((r) => !r.ok).map((r) => r.q.item.tk))];
  return (
    <div className="tu-result">
      <h3>{title}: {ok} / {results.length} helyes, {pct} százalék</h3>
      <p>Ez nagyjából {grade}-ös szintnek felel meg. {pct >= 80 ? 'Erős alap, jöhet a nehezebb gyakorlás.' : pct >= 40 ? 'Jó úton jársz, a hibák ismétlése sokat segít.' : 'Semmi baj, a heti terv lépésről lépésre felépíti.'}</p>
      {weak.length > 0 && <p>Erősítendő témakörök: {weak.join(', ')}.</p>}
      <ul className="tu-review">
        {results.filter((r) => !r.ok).map((r) => <li key={r.q.item.id}><b>{r.q.prompt || r.q.item.t}</b>{r.q.prompt ? ' ' : ', '}{r.q.item.x}{r.q.forras && <details><summary>{r.q.forras.cim}</summary><Forras f={r.q.forras} /></details>}</li>)}
      </ul>
      <button type="button" className="btn" onClick={onRestart}>Új kör</button>
    </div>
  );
}

export default function TanulasiUt() {
  const [subject] = useSubject();
  const lex = useAsync(loadLexika, []);
  const { mem, answer } = useLexMemory();
  const [streak, touchStreak] = useStreak();
  // a belépőoldal „Próba →” kártyájáról: a szimuláció gombja kap fókuszt (az óra csak kattintásra indul)
  const [params] = useSearchParams();
  const simRef = useRef(null);
  useEffect(() => { if (params.get('resz') === 'szimulacio') { simRef.current?.scrollIntoView({ block: 'center' }); simRef.current?.focus(); } }, []); // eslint-disable-line
  const [mode, setMode] = useState(null); // felmeres, napi, ismetles, szimulacio
  const [questions, setQuestions] = useState([]);
  const [results, setResults] = useState(null);
  const [examLevel, setExamLevel] = useState(() => (read('kortar-tanulasi-szint', 'kozep') === 'emelt' ? 'emelt' : 'kozep')); // a diák választja, a böngésző megjegyzi
  const szintValt = (sz) => { setExamLevel(sz); write('kortar-tanulasi-szint', sz); };
  const [levels, setLevels] = useState(() => Object.fromEntries(SUBJECTS.flatMap((s) => ['kozep', 'emelt'].map((sz) => [`${s}:${sz}`, read(levelKey(s, sz), null)])).concat(SUBJECTS.map((s) => [s, read(levelKey(s), null)]))));
  const [mistakes, markWrong] = useMistakes();
  const weekKey = `kortar-heti:${new Date().toISOString().slice(0, 4)}-${Math.ceil((((Date.now() - new Date(new Date().getFullYear(), 0, 1)) / 86400000) + 1) / 7)}`;
  const [weekDone, setWeekDone] = useState(() => read(weekKey, {}));

  const items = useMemo(() => (lex.data || []).filter((i) => i.s === subject && levelMatch(i, 'kozos')), [lex.data, subject]);
  const now = Date.now();
  const stats = useMemo(() => summarize(items, mem, now), [items, mem]); // eslint-disable-line
  const due = useMemo(() => reviewQueue(items, mem, now, 20), [items, mem]); // eslint-disable-line
  const topics = useMemo(() => [...new Set(items.map((i) => i.tk).filter(Boolean))], [items]);
  // a választott szint fogalmai: középszinten csak középszintű, emelt szinten minden
  const szintu = useMemo(() => items.filter((i) => szintOk(i, examLevel)), [items, examLevel]);
  const szintNev = examLevel === 'emelt' ? 'emelt szint' : 'középszint';
  // a másik szint hibái is megmaradnak a listán, csak itt nem látszanak
  const wrong = useMemo(() => mistakeItems(szintu, mistakes), [szintu, mistakes]);
  // tantárgyanként külön eredmény; a korábbi közös eredmény a saját tantárgyánál marad meg
  const level = levels[`${subject}:${examLevel}`] || levels[`${subject}:kozep`] || levels[subject] || legacyLevelFor(read('kortar-szint', null), topics);
  const weakTopics = level?.weak?.length ? level.weak : topics.slice(0, 3);

  // tantárgyváltáskor a megkezdett kvíz bezárul, mert a kérdései a másik tantárgyból valók
  useEffect(() => { setMode(null); setResults(null); setQuestions([]); }, [subject]);

  const start = (m) => {
    setResults(null);
    if (m === 'ismetles' && !wrong.length) { setMode(null); return; }
    if (m === 'felmeres') setQuestions(makeFelmeres(subject, examLevel));
    if (m === 'napi') {
      setQuestions(makeSet(szintu, 5, reviewQueue(szintu, mem, Date.now(), 20)));
    }
    if (m === 'ismetles') setQuestions(wrong.slice(0, 15).map((i) => makeQuestion(i, szintu.filter((x) => x.t))).filter(Boolean));
    setMode(m);
  };
  const onAnswer = (item, ok) => { if (!String(item.id).startsWith('szintfelmero-')) { answer(item.id, ok); markWrong(item.id, ok); } touchStreak(); };
  const onDone = (res) => {
    touchStreak();
    if (mode === 'felmeres') {
      const ok = res.filter((r) => r.ok).length;
      const weak = [...new Set(res.filter((r) => !r.ok).map((r) => r.q.item.tk))];
      const lv = { date: todayKey(), pct: Math.round((ok / res.length) * 100), weak };
      const lv2 = { ...lv, szint: examLevel };
      write(levelKey(subject, examLevel), lv2); setLevels((l) => ({ ...l, [`${subject}:${examLevel}`]: lv2 }));
    }
    setResults(res);
  };

  const days = ['Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat', 'Vasárnap'];
  const plan = days.map((d, idx) => {
    const topic = weakTopics[idx % Math.max(1, weakTopics.length)] || 'általános ismétlés';
    const tasks = [
      [`Ismételd át a hibáidat, téma: ${topic}`, '/erettsegi-fogalmak'],
      [`Olvass el egy leckét, téma: ${topic}`, '/tanulas'],
      ['Napi kvíz és fogalomismétlés', '/tanulasi-ut'],
      [`Gyakorolj érettségi feladatot, téma: ${topic}`, '/erettsegi-feladatok'],
      ['Esszé vagy forráselemzés gyakorlás', '/esszemuhely'],
      ['Játékos gyakorlás, kvíz vagy térkép', '/jatek'],
      ['Próbaérettségi szimuláció és pihenés', '/tanulasi-ut'],
    ];
    return { day: d, text: tasks[idx][0], to: tasks[idx][1] };
  });

  return (
    <div className="container page tu-page">
      <h1>🧭 Tanulási út</h1>
      <p className="muted">Szintfelmérés, heti terv, hibákra épülő ismétlés és próbaérettségi egy helyen. Minden nap egy kicsi, így épül fel a tudás.</p>

      <div className="tu-cards">
        <div className="tu-card"><b>🔥 {streak.count} nap</b><span>napi széria</span></div>
        <div className="tu-card"><b>{stats.known} / {stats.total}</b><span>ismert fogalom és adat</span></div>
        <div className="tu-card"><b>{wrong.length}</b><span>javítandó hiba, {szintNev}</span></div>
        <div className="tu-card"><b>{due.length}</b><span>ismétlésre váró elem</span></div>
        <div className="tu-card"><b>{level ? `${level.pct} százalék` : 'még nincs'}</b><span>utolsó szintfelmérés{level?.szint ? `, ${level.szint === 'emelt' ? 'emelt szint' : 'középszint'}` : ''}{level ? `, ${level.date}` : ''}</span></div>
      </div>

      {!mode && (
        <>
          <div className="tu-actions">
            <div className="tu-level" role="group" aria-label="Érettségi szint">
              <span>Szint a szintfelméréshez, a napi kvízhez és a hibák ismétléséhez:</span>
              <button type="button" className={`btn ${examLevel === 'kozep' ? 'btn-primary' : ''}`} aria-pressed={examLevel === 'kozep'} onClick={() => szintValt('kozep')}>Középszint</button>
              <button type="button" className={`btn ${examLevel === 'emelt' ? 'btn-primary' : ''}`} aria-pressed={examLevel === 'emelt'} onClick={() => szintValt('emelt')}>Emelt szint</button>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => start('felmeres')}>🎯 Szintfelmérés, {examLevel === 'emelt' ? 'emelt szint' : 'középszint'}, 24 kérdés</button>
            <button type="button" className="btn" onClick={() => start('napi')}>☀️ Napi kvíz, {examLevel === 'emelt' ? 'emelt szint' : 'középszint'}, 5 kérdés</button>
            <button type="button" className="btn" disabled={!wrong.length} onClick={() => start('ismetles')}>🔁 Hibák ismétlése, {szintNev}{wrong.length ? `, ${wrong.length} elem` : ', most nincs hibád'}</button>
            <button ref={simRef} type="button" className="btn" onClick={() => start('szimulacio')}>⏱ Érettségi szimuláció, valódi időkerettel</button>
          </div>

          <h2>Heti terv</h2>
          <p className="muted small">A terv a szintfelmérés gyenge témaköreire épül. Pipáld ki, amit megcsináltál.</p>
          <ol className="tu-plan">
            {plan.map((p, idx) => (
              <li key={p.day} className={weekDone[idx] ? 'done' : ''}>
                <label>
                  <input type="checkbox" checked={Boolean(weekDone[idx])} onChange={(e) => {
                    const next = { ...weekDone, [idx]: e.target.checked };
                    setWeekDone(next); write(weekKey, next);
                  }} />
                  <b>{p.day}</b>
                </label>
                <span>{p.text}</span>
                <Link to={p.to}>Megnyitás</Link>
              </li>
            ))}
          </ol>
          <p className="muted small">További gyakorlás: <Link to="/erettsegi-fogalmak">Érettségi fogalmak</Link>, <Link to="/haladasom">Haladásom</Link>, <Link to="/pontszamito">Pontszámító</Link>.</p>
        </>
      )}

      {mode === 'szimulacio' && (
        <Suspense fallback={<p className="muted">Betöltés…</p>}>
          <ErettsegiSzimulacio key={subject} subject={subject} onClose={() => setMode(null)}
            onFinish={(l) => { touchStreak(); l.forEach((x) => markWrong(x.id, x.ok)); }} />
        </Suspense>
      )}
      {mode && mode !== 'szimulacio' && !results && questions.length > 0 && (
        <>
          <button type="button" className="btn" onClick={() => setMode(null)}>← Vissza a tanulási úthoz</button>
          <Quiz questions={questions} onAnswer={onAnswer} onDone={onDone} timed={null} />
        </>
      )}
      {mode && results && (
        <>
          <Result results={results} title={mode === 'felmeres' ? `Szintfelmérés eredménye, ${examLevel === 'emelt' ? 'emelt szint' : 'középszint'}` : 'Eredmény'}
            onRestart={() => start(mode)} />
          <p><button type="button" className="btn btn-primary" onClick={() => { setMode(null); setResults(null); }}>Vissza a heti tervhez</button></p>
        </>
      )}
      {lex.loading && <p className="muted">Betöltés…</p>}
    </div>
  );
}
