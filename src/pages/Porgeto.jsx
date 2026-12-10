import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadLexika, SUBJECTS, LEVELS, CATEGORIES, shuffle, uniqueInOrder } from '../data.js';
import { useAsync } from '../useAsync.js';

const CAT_LABEL = Object.fromEntries(CATEGORIES.map(([k, , one]) => [k, one]));
const REVERSE_ASK = {
  fogalom: 'Melyik fogalomra illik a leírás?',
  személy: 'Kire illik a leírás?',
  topográfia: 'Melyik helyre illik a leírás?',
};

// Kérdés készítése egy elemből. Két irány: kifejezés → magyarázat, vagy magyarázat → kifejezés.
function makeQuestion(item, pool) {
  const same = pool.filter((p) => p.c === item.c && p.id !== item.id);
  const sameTopic = same.filter((p) => p.tk === item.tk);
  const isYear = item.c === 'évszám' && item.e;
  const reverse = Math.random() < 0.5;

  // mit kérdezünk és mit kell választani
  const prompt = isYear ? (reverse ? item.t : item.e) : reverse ? item.x : item.t;
  const answerOf = (p) => (isYear ? (reverse ? p.e : p.t) : reverse ? p.t : p.x);
  const correct = answerOf(item);

  const candidates = shuffle(sameTopic.length >= 6 ? sameTopic : same).concat(shuffle(same));
  const wrong = [];
  const seen = new Set([correct]);
  for (const c of candidates) {
    const a = answerOf(c);
    if (a && !seen.has(a)) {
      seen.add(a);
      wrong.push(a);
    }
    if (wrong.length === 3) break;
  }
  if (wrong.length < 3) return null;

  let ask;
  if (isYear) ask = reverse ? 'Mi történt ekkor?' : 'Mikor történt?';
  else if (reverse) ask = REVERSE_ASK[item.c] || 'Melyikre illik a leírás?';
  else ask = 'Mi a helyes magyarázat?';

  return {
    item,
    ask,
    prompt,
    promptIsLong: !isYear && reverse,
    options: shuffle([correct, ...wrong]),
    correct,
  };
}

function Track({ pos, total }) {
  const pct = Math.min(100, (pos / total) * 100);
  return (
    <div className="track" aria-label={`${pos} / ${total}`}>
      <div className="track-fill" style={{ width: `${pct}%` }} />
      <span className="runner" style={{ left: `calc(${pct}% - 14px)` }}>🏃</span>
      <span className="finish">🏁</span>
    </div>
  );
}

export default function Porgeto() {
  const lex = useAsync(loadLexika, []);
  const [subject, setSubject] = useState('tortenelem');
  const [level, setLevel] = useState('kozep');
  const [cats, setCats] = useState(['fogalom', 'évszám', 'személy', 'topográfia']);
  const [topic, setTopic] = useState('');
  const [rounds, setRounds] = useState(20);
  const [game, setGame] = useState(null);

  const pool = useMemo(
    () => (lex.data || []).filter((i) => i.s === subject && (level === 'kozos' || i.l === level)),
    [lex.data, subject, level]
  );
  const topics = useMemo(() => uniqueInOrder(pool.map((i) => i.tk)), [pool]);
  const counts = useMemo(() => {
    const c = {};
    pool.filter((i) => !topic || i.tk === topic).forEach((i) => (c[i.c] = (c[i.c] || 0) + 1));
    return c;
  }, [pool, topic]);
  const playable = useMemo(
    () => pool.filter((i) => cats.includes(i.c) && (!topic || i.tk === topic)),
    [pool, cats, topic]
  );

  useEffect(() => { setTopic(''); }, [subject]);

  const toggleCat = (k) => setCats((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));

  const start = () => {
    const picked = [];
    for (const it of shuffle(playable)) {
      const q = makeQuestion(it, pool);
      if (q) picked.push(q);
      if (picked.length === rounds) break;
    }
    if (!picked.length) return;
    setGame({ qs: picked, i: 0, score: 0, right: 0, answered: null, startedAt: Date.now(), wrong: [], done: false });
  };

  if (game) return <Game game={game} setGame={setGame} onRestart={start} />;

  const best = (() => { try { return Number(localStorage.getItem('kortar-porgeto-best') || 0); } catch { return 0; } })();

  return (
    <div className="container page">
      <h1>Pörgető</h1>
      <p className="lead">
        Gyors kvíz az érettségi követelmények lexikáiból. Minden jó válasszal előrébb futsz, a gyors válasz több
        pontot ér. A válaszok után elolvashatod a magyarázatot. Billentyűzettel az 1–4 gombokkal is válaszolhatsz.
      </p>

      <div className="panel">
        <label className="field-label">Tantárgy</label>
        <div className="seg">
          {Object.entries(SUBJECTS).map(([k, v]) => (
            <button key={k} className={subject === k ? 'on' : ''} onClick={() => setSubject(k)}>{v}</button>
          ))}
        </div>

        <label className="field-label">Szint</label>
        <div className="seg">
          {Object.entries(LEVELS).map(([k, v]) => (
            <button key={k} className={level === k ? 'on' : ''} onClick={() => setLevel(k)}>{v}</button>
          ))}
        </div>

        <label className="field-label">Kategóriák</label>
        <div className="seg wrap">
          {CATEGORIES.map(([k, label]) => (
            <button key={k} className={cats.includes(k) ? 'on' : ''} disabled={!counts[k]} onClick={() => toggleCat(k)}>
              {label} <span className="count">{counts[k] || 0}</span>
            </button>
          ))}
        </div>

        <label className="field-label">Témakör</label>
        <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">Minden témakör</option>
          {topics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>

        <label className="field-label">Kérdések száma</label>
        <div className="seg">
          {[10, 20, 30].map((n) => (
            <button key={n} className={rounds === n ? 'on' : ''} onClick={() => setRounds(n)}>{n}</button>
          ))}
        </div>

        <div className="row gap center-v mt">
          <button className="btn btn-primary btn-lg" onClick={start} disabled={lex.loading || playable.length < 4}>▶ Rajt</button>
          <span className="muted">{lex.loading ? 'Betöltés…' : `${playable.length} elem a játékban`}</span>
          {best > 0 && <span className="muted">Legjobb eredményed: <b>{best}</b> pont</span>}
        </div>
      </div>
    </div>
  );
}

function Game({ game, setGame, onRestart }) {
  const q = game.qs[game.i];
  const askedAt = useRef(Date.now());
  useEffect(() => { askedAt.current = Date.now(); }, [game.i]);

  const answer = useCallback((opt) => {
    if (game.answered || game.done) return;
    const ok = opt === q.correct;
    const secs = (Date.now() - askedAt.current) / 1000;
    const gain = ok ? 100 + Math.max(0, Math.round(50 - secs * 5)) : 0;
    setGame((g) => ({
      ...g,
      answered: { opt, ok, gain },
      score: g.score + gain,
      right: g.right + (ok ? 1 : 0),
      wrong: ok ? g.wrong : [...g.wrong, q],
    }));
  }, [game.answered, game.done, q, setGame]);

  const next = useCallback(() => {
    setGame((g) => {
      if (g.i + 1 >= g.qs.length) {
        try {
          const best = Number(localStorage.getItem('kortar-porgeto-best') || 0);
          if (g.score > best) localStorage.setItem('kortar-porgeto-best', String(g.score));
        } catch { /* nincs tárhely */ }
        return { ...g, done: true };
      }
      return { ...g, i: g.i + 1, answered: null };
    });
  }, [setGame]);

  useEffect(() => {
    const onKey = (e) => {
      if (game.done) return;
      const n = Number(e.key);
      if (!game.answered && n >= 1 && n <= 4) answer(q.options[n - 1]);
      else if (game.answered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, q, answer, next]);

  if (game.done) {
    const pct = Math.round((game.right / game.qs.length) * 100);
    return (
      <div className="container page narrow">
        <h1>Célba értél! 🏁</h1>
        <div className="stat-row">
          <div className="stat"><b>{game.score}</b><span>pont</span></div>
          <div className="stat"><b>{game.right}/{game.qs.length}</b><span>helyes</span></div>
          <div className="stat"><b>{pct}%</b><span>pontosság</span></div>
        </div>
        <div className="row gap mt">
          <button className="btn btn-primary" onClick={onRestart}>Új futam ugyanezzel</button>
          <button className="btn" onClick={() => setGame(null)}>Beállítások</button>
        </div>
        {game.wrong.length > 0 && (
          <section className="mt">
            <h2>Ezeket érdemes átismételni</h2>
            <div className="lex-list">
              {game.wrong.map((w) => (
                <div key={w.item.id} className="lex-item">
                  <div className="lex-term">{w.item.t}{w.item.e && <span className="lex-event"> – {w.item.e}</span>}</div>
                  <div className="lex-desc">{w.item.x}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  const a = game.answered;
  return (
    <div className="container page narrow">
      <div className="row space center-v">
        <span className="muted">{game.i + 1}. kérdés / {game.qs.length}</span>
        <span className="score">{game.score} pont</span>
      </div>
      <Track pos={game.right} total={game.qs.length} />

      <div className="quiz-card">
        <div className="row gap center-v">
          <span className="badge">{CAT_LABEL[q.item.c]}</span>
          <span className="muted small">{q.item.tk}</span>
        </div>
        <div className="muted mt-s">{q.ask}</div>
        <div className={q.promptIsLong ? 'quiz-prompt long' : 'quiz-prompt'}>{q.prompt}</div>
        <div className="options">
          {q.options.map((opt, idx) => {
            let cls = 'option';
            if (a) {
              if (opt === q.correct) cls += ' correct';
              else if (opt === a.opt) cls += ' wrong';
              else cls += ' dim';
            }
            return (
              <button key={idx} className={cls} onClick={() => answer(opt)} disabled={!!a}>
                <span className="opt-key">{idx + 1}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
        {a && (
          <div className={a.ok ? 'feedback ok' : 'feedback bad'}>
            <b>{a.ok ? `Helyes! +${a.gain} pont` : 'Nem ez a helyes válasz.'}</b>
            <div className="mt-s"><b>{q.item.t}</b>{q.item.e ? ` – ${q.item.e}` : ''}: {q.item.x}</div>
            <button className="btn btn-primary mt-s" onClick={next} autoFocus>
              {game.i + 1 >= game.qs.length ? 'Eredmény' : 'Következő'} ↵
            </button>
          </div>
        )}
      </div>
      <button className="btn btn-ghost mt" onClick={() => setGame(null)}>Kilépés</button>
    </div>
  );
}
