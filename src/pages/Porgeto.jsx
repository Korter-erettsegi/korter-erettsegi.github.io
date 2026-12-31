import { tovabbFokusz, useFelulre } from '../games/felulre.js';
import { Indul, MenetVege, useGyors, useKi, useMenet } from '../games/Menet.jsx';
import { betolt, kerdesBej, sorsol } from '../games/tudas.js';
import { useSubject } from '../subject.jsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadLexikaAll, levelMatch, SUBJECTS, LEVELS, CATEGORIES, shuffle, uniqueInOrder } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { makeQuestion, lessonItems } from '../games/pool.js';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { KOR_URES } from '../kerdesKor.js';
import { alapSzint, BotPicker } from '../games/ui.jsx';
import { botHit, botName } from '../games/bots.js';
import gyuru from '../games/arculat/tudaskerek_bronz_gyuru.webp';
import tengely from '../games/arculat/tudaskerek_tengely.webp';
import mutato from '../games/arculat/tudaskerek_mutato.webp';
import '../games/arculat/tudaskerek.css';

const SKILL_OF = { fogalom: 'fogalom', 'évszám': 'kronologia', 'személy': 'ismeret', 'topográfia': 'topografia' };

const CAT_LABEL = Object.fromEntries(CATEGORIES.map(([k, , one]) => [k, one]));

function Track({ pos, total, rival }) {
  const pct = Math.min(100, (pos / total) * 100);
  const rp = rival != null ? Math.min(100, (rival / total) * 100) : null;
  return (
    <div className="track" aria-label={`${pos} / ${total}`}>
      <div className="track-fill" style={{ width: `${pct}%` }} />
      <span className="runner" style={{ left: `calc(${pct}% - 14px)` }}>🏃</span>
      {rp != null && <span className="runner runner-bot" style={{ left: `calc(${rp}% - 14px)` }}>🤖</span>}
      <span className="finish">🏁</span>
    </div>
  );
}

// szett: az osztálymód által összeállított menet ({ items, pool, onVege }), ilyenkor a beállítások nem látszanak
export default function Porgeto({ szett = null }) {
  const ki = useKi();
  const lex = useAsync(loadLexikaAll, []);
  const [sp] = useSearchParams();
  const [subject, setSubject] = useSubject();
  const [level, setLevel] = useState(sp.get('szint') || alapSzint());
  const [cats, setCats] = useState(['fogalom', 'évszám', 'személy', 'topográfia']);
  const [topic, setTopic] = useState(sp.get('tk') || '');
  const [themes, setThemes] = useState(() => (sp.get('tema') ? sp.get('tema').split('|') : []));
  const [rounds, setRounds] = useState(20);
  const [game, setGame] = useState(null);
  const [lesson, setLesson] = useState(null); // { title, items } – egy lecke anyagából
  const kor = useKor();
  useEffect(() => { if (sp.get('lecke') && supabase) lessonItems(sp.get('lecke')).then((l) => setLesson(l && l.items.length >= 4 ? l : false)); }, []);

  const all = useMemo(() => (lex.data || []).filter((i) => i.s === subject && levelMatch(i, level)), [lex.data, subject, level]);
  const pool = useMemo(() => (lesson ? [...lesson.items, ...all] : all), [all, lesson]);
  const topics = useMemo(() => uniqueInOrder(all.map((i) => i.tk)), [all]);
  const themeList = useMemo(() => uniqueInOrder(all.filter((i) => !topic || i.tk === topic).map((i) => i.tm).filter(Boolean)), [all, topic]);
  const inScope = useCallback((i) => (lesson ? String(i.id).startsWith('L-') : kor.mas ? kor.szuro(i) : (!topic || i.tk === topic) && (!themes.length || themes.includes(i.tm))), [lesson, topic, themes, kor.mas, kor.szuro]);
  const counts = useMemo(() => {
    const c = {};
    pool.filter(inScope).forEach((i) => (c[i.c] = (c[i.c] || 0) + 1));
    return c;
  }, [pool, inScope]);
  const playable = useMemo(() => pool.filter((i) => cats.includes(i.c) && inScope(i)), [pool, cats, inScope]);

  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } setTopic(''); setThemes([]); }, [subject, level]);
  const elozo = useRef(subject); useEffect(() => { if (elozo.current !== subject) { elozo.current = subject; kor.setKor({ ...KOR_URES }); } }, [subject]);
  useEffect(() => { if (level === 'alt') kor.setKor({ ...KOR_URES }); }, [level]);
  useEffect(() => { setThemes((t) => t.filter((x) => themeList.includes(x))); }, [themeList]);

  const toggleCat = (k) => setCats((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));

  const [auto, setAuto] = useState(true);
  const [rival, setRival] = useState(0);

  const start = () => {
    const activeCats = cats.filter((c) => playable.some((i) => i.c === c));
    if (!activeCats.length) return;
    setGame({
      id: Date.now(), pool, playable, cats: activeCats, rounds: Math.min(rounds, playable.length), auto,
      qs: [], used: [], i: 0, phase: 'spin', rot: 0, landed: null,
      score: 0, right: 0, answered: null, wrong: [], done: false,
      rival: rival ? { lv: rival, right: 0, score: 0 } : null,
    });
  };

  // egy koppintással induló menet: nyolc kérdés, köztük a korábban elrontottak
  const gyorsStart = () => {
    const l = szett ? szett.items : sorsol(playable, 8, betolt(ki), shuffle);
    setGame({
      id: Date.now(), pool: szett ? szett.pool : pool, playable: l, cats: uniqueInOrder(l.map((i) => i.c)), rounds: l.length, auto: true, gyors: true,
      qs: [], used: [], i: 0, phase: 'spin', rot: 0, landed: null, score: 0, right: 0, answered: null, wrong: [], done: false, rival: null,
    });
  };
  const tolt = lex.loading || kor.tolt || (Boolean(sp.get('lecke')) && lesson === null);
  const { indul } = useGyors(!szett && !tolt && playable.length >= 4, gyorsStart, !tolt && playable.length < 4);
  useEffect(() => { if (szett && !game) gyorsStart(); }, [szett]);

  if (game) return <Game key={game.id} game={game} setGame={setGame} onRestart={game.gyors ? gyorsStart : start} onVege={szett?.onVege} onLog={szett?.onLog} />;
  if (indul || szett) return <Indul />;

  const best = (() => { try { return Number(localStorage.getItem('kortar-porgeto-best') || 0); } catch { return 0; } })();

  return (
    <div className="container page">
      <h1>🎡 Korpörgető</h1>
      <p className="lead">
        Pörgesd meg a kereket, és válaszolj a kidobott évszámra, fogalomra, személyre vagy topográfiai névre!
        Minden jó válasszal előrébb futsz, és a hősöd aranyat kap. Nem a gyorsaság számít, hanem a tudás: gondold át nyugodtan!
        Billentyűzettel az 1–4 gombokkal is válaszolhatsz.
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

        {lesson ? (
          <div className="pg-lesson">
            <b>📚 Ebből a leckéből játszol:</b> {lesson.title}
            <button className="btn btn-sm" onClick={() => setLesson(false)}>Inkább korszakot, témát választok</button>
          </div>
        ) : (
          <KorValaszto k={kor} targy={subject} elemek={all} min={4} alt={level === 'alt'} bovebb={level === 'kozep' ? <button type="button" className="btn btn-sm" onClick={() => setLevel('kozos')}>Emelt szintű elemekkel is</button> : null} tema={<>
            {lesson === false && sp.get('lecke') && <p className="small muted">Ebben a leckében még kevés a játszható elem – válassz korszakot vagy témát!</p>}
            <label className="field-label">Korszak (témakör)</label>
            <select className="input" value={topic} onChange={(e) => { setTopic(e.target.value); setThemes([]); }}>
              <option value="">Minden korszak</option>
              {topics.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <label className="field-label">Témák <span className="muted small">(egyet vagy többet is kijelölhetsz; ha egyiket sem, mindegyikből kérdez)</span></label>
            <div className="study-chips pg-themes">
              {themeList.map((t) => <button key={t} type="button" className={`study-chip${themes.includes(t) ? ' active' : ''}`} onClick={() => setThemes((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))}>{t}</button>)}
            </div>
          </>} />
        )}

        <label className="field-label">Kérdések száma</label>
        <div className="seg">
          {[5, 10, 20, 30].map((n) => (
            <button key={n} className={rounds === n ? 'on' : ''} onClick={() => setRounds(n)}>{n}</button>
          ))}
        </div>

        <BotPicker lv={rival} setLv={setRival} label="🤖 Gépi ellenfél (versenyfutás)" />

        <label className="check mt">
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> A kerék magától pörög a következő kérdés előtt
        </label>

        <div className="row gap center-v mt">
          <button className="btn btn-primary btn-lg" onClick={start} disabled={lex.loading || playable.length < 4}>▶ Rajt</button>
          <span className="muted">{lex.loading ? 'Betöltés…' : `${playable.length} elem a játékban`}</span>
          {best > 0 && <span className="muted">Legjobb eredményed: <b>{best}</b> pont</span>}
        </div>
      </div>
    </div>
  );
}

const WHEEL_COLORS = { fogalom: '#0b2f8a', 'évszám': '#d99a0c', 'személy': '#0e7a38', 'topográfia': '#a80f1e' };

// A kerék szeletei: a választott kategóriák ismételve, hogy legalább 8 szelet legyen
function wheelSlices(cats) {
  const out = [];
  while (out.length < 8) out.push(...cats);
  return out.slice(0, Math.max(8, cats.length));
}

function Wheel({ cats, rot, spinning, landed, mp = 2.6 }) {
  const slices = wheelSlices(cats);
  const n = slices.length;
  const r = 140;
  const seg = (2 * Math.PI) / n;
  return (
    <div className="wheel-wrap">
      <svg viewBox="-150 -150 300 300" className="wheel" style={{ transform: `rotate(${rot}deg)`, transition: spinning ? `transform ${mp}s cubic-bezier(.17,.67,.2,1)` : 'none' }}>
        {slices.map((c, k) => {
          const a0 = k * seg - Math.PI / 2;
          const a1 = a0 + seg;
          const mid = (a0 + a1) / 2;
          const large = seg > Math.PI ? 1 : 0;
          const d = `M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 ${large} 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`;
          const tx = 88 * Math.cos(mid);
          const ty = 88 * Math.sin(mid);
          let deg = (mid * 180) / Math.PI;
          if (deg > 90 && deg < 270) deg += 180; // a bal oldali feliratok ne álljanak fejjel lefelé
          return (
            <g key={k}>
              <path d={d} fill={WHEEL_COLORS[c]} stroke="#f0cf8a" strokeWidth="2" opacity={landed && !spinning && landed.k !== k ? 0.8 : 1} />
              <text x={tx} y={ty} fill="#fff" fontSize="15" fontWeight="700" textAnchor="middle" dominantBaseline="middle"
                transform={`rotate(${deg} ${tx} ${ty})`}>{CAT_LABEL[c]}</text>
            </g>
          );
        })}
      </svg>
      <img className="kerek-gyuru" src={gyuru} alt="" aria-hidden="true" /><img className="kerek-tengely" src={tengely} alt="" aria-hidden="true" /><img className="kerek-mutato" src={mutato} alt="" aria-hidden="true" />
    </div>
  );
}

function Game({ game, setGame, onRestart, onVege, onLog }) {
  const q = game.phase === 'question' ? game.qs[game.i] : null;
  const menet = useMenet('porgeto', onLog);
  useFelulre(`${game.i}${game.phase}${game.done}`);
  useEffect(() => { if (game.done) onVege?.(menet.log); }, [game.done]);
  const mp = game.gyors ? 1.1 : 2.6; // a gyors menetben rövidebb a pörgés

  // Pörgetés: véletlen kategória, a kerék arra a szeletre áll be, utána jön a kérdés
  const spin = useCallback(() => {
    if (game.phase !== 'spin' || game.spinning) return;
    const usedSet = new Set(game.used);
    const avail = game.cats.filter((c) => game.playable.some((i) => i.c === c && !usedSet.has(i.id)));
    if (!avail.length) { setGame((g) => ({ ...g, done: true })); return; }
    const cat = avail[Math.floor(Math.random() * avail.length)];
    const slices = wheelSlices(game.cats);
    const options = slices.map((c, k) => (c === cat ? k : -1)).filter((k) => k >= 0);
    const k = options[Math.floor(Math.random() * options.length)];
    const segDeg = 360 / slices.length;
    const jitter = (Math.random() - 0.5) * segDeg * 0.6;
    const target = 360 - (k * segDeg + segDeg / 2) + jitter;
    const base = game.rot - (game.rot % 360);
    const rot = base + 360 * 5 + ((target % 360) + 360) % 360;
    setGame((g) => ({ ...g, spinning: true, rot, landed: { k, cat } }));
    setTimeout(() => {
      setGame((g) => {
        const used = new Set(g.used);
        let question = null;
        for (const it of shuffle(g.playable.filter((i) => i.c === cat && !used.has(i.id)))) {
          used.add(it.id);
          question = makeQuestion(it, g.pool);
          if (question) break;
        }
        if (!question) return { ...g, spinning: false, used: [...used] };
        return { ...g, spinning: false, phase: 'question', used: [...used], qs: [...g.qs.slice(0, g.i), question] };
      });
    }, mp * 1000 + 200);
  }, [game, setGame]);

  useEffect(() => {
    if (game.phase === 'spin' && !game.spinning && game.auto && !game.done) {
      const id = setTimeout(spin, game.gyors ? 150 : game.i === 0 ? 400 : 700);
      return () => clearTimeout(id);
    }
  }, [game.phase, game.spinning, game.auto, game.done, game.i, spin]);

  const answer = useCallback((opt) => {
    if (!q || game.answered || game.done) return;
    const ok = opt === q.correct;
    const gain = ok ? 100 : 0;
    menet.valasz(ok, kerdesBej(q, opt), 'porgeto', SKILL_OF[q.item.c]).then((r) => {
      if (r?.coins) setGame((g) => (g ? { ...g, answered: g.answered ? { ...g.answered, coins: r.coins } : g.answered } : g));
    });
    // a gépi ellenfél ugyanerre a kérdésre válaszol
    const bok = game.rival ? botHit(game.rival.lv, q.item.l === 'emelt' ? 0.08 : 0) : null;
    const bgain = bok ? 100 : 0;
    setGame((g) => ({
      ...g,
      rival: g.rival ? { ...g.rival, right: g.rival.right + (bok ? 1 : 0), score: g.rival.score + bgain, last: bok } : null,
      answered: { opt, ok, gain },
      score: g.score + gain,
      right: g.right + (ok ? 1 : 0),
      wrong: ok ? g.wrong : [...g.wrong, q],
    }));
  }, [game.answered, game.done, q, setGame, menet.valasz]);

  const next = useCallback(() => {
    setGame((g) => {
      if (g.i + 1 >= g.rounds) {
        try {
          const best = Number(localStorage.getItem('kortar-porgeto-best') || 0);
          if (g.score > best) localStorage.setItem('kortar-porgeto-best', String(g.score));
        } catch { /* nincs tárhely */ }
        return { ...g, done: true };
      }
      return { ...g, i: g.i + 1, answered: null, phase: 'spin' };
    });
  }, [setGame]);

  useEffect(() => {
    const onKey = (e) => {
      if (game.done) return;
      if (game.phase === 'spin') {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin(); }
        return;
      }
      const n = Number(e.key);
      if (q && !game.answered && n >= 1 && n <= 4) answer(q.options[n - 1]);
      else if (game.answered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, q, answer, next, spin]);

  if (game.done) {
    const asked = game.qs.filter((x, idx) => idx < game.i || game.answered).length || 1;
    const pct = Math.round((game.right / asked) * 100);
    return (
      <div className="container page narrow">
        <h1>Célba értél! 🏁</h1>
        <div className="stat-row">
          <div className="stat"><b>{game.score}</b><span>pont</span></div>
          <div className="stat"><b>{game.right}/{asked}</b><span>helyes</span></div>
          <div className="stat"><b>{pct}%</b><span>pontosság</span></div>
          {game.rival && <div className="stat"><b>🤖 {game.rival.score}</b><span>a gép pontja</span></div>}
        </div>
        {game.rival && <h2>{game.score > game.rival.score ? '🏆 Legyőzted a gépi ellenfelet!' : game.score === game.rival.score ? '🤝 Döntetlen a géppel.' : '🤖 Most a gép nyert – próbáld újra!'}</h2>}
        {onVege ? <MenetVege menet={menet} /> : <MenetVege menet={menet} onUj={onRestart} ujCim={game.gyors ? '▶ Új gyors menet' : 'Új futam ugyanezzel'}><button className="btn" onClick={() => setGame(null)}>Beállítások</button></MenetVege>}
      </div>
    );
  }

  const a = game.answered;
  return (
    <div className="container page narrow kerek-lap">
      <div className="row space center-v">
        <span className="muted">{game.i + 1}. kérdés / {game.rounds}</span>
        <span className="score">{game.score} pont</span>
      </div>
      <Track pos={game.right} total={game.rounds} rival={game.rival ? game.rival.right : null} />
      {game.rival && <p className="small muted">{botName(0, game.rival.lv)}: <b>{game.rival.score}</b> pont · {game.rival.right} helyes</p>}

      {game.phase === 'spin' && (
        <div className="kerek-tarto"><div className="quiz-card center kerek-ter">
          <p className="kerek-cim" aria-hidden="true">Korpörgető</p>
          <Wheel cats={game.cats} mp={mp} rot={game.rot} spinning={game.spinning} landed={game.landed} />
          {game.spinning ? (
            <p className="spin-msg">Pörög a kerék…</p>
          ) : game.landed ? (
            <p className="spin-msg">A kerék kidobta: <b>{CAT_LABEL[game.landed.cat]}</b></p>
          ) : null}
          {!game.spinning && !game.auto && <button className="btn btn-primary btn-lg" onClick={spin}>🎡 Pörgetés</button>}
        </div></div>
      )}

      {q && (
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
            <b>{a.ok ? `Helyes! +${a.gain} pont${a.coins ? ` · +${a.coins} 🪙` : ''}` : 'Nem ez a helyes válasz.'}</b>
            <div className="mt-s"><b>{q.item.t}</b>{q.item.e ? ` – ${q.item.e}` : ''}: {q.item.x}</div>
            {game.rival && <div className="small mt-s">🤖 A gépi ellenfél {game.rival.last ? 'is eltalálta.' : 'most hibázott.'}</div>}
            <button className="btn btn-primary mt-s" onClick={next} ref={tovabbFokusz}>
              {game.i + 1 >= game.rounds ? 'Eredmény' : 'Pörgetés'} ↵
            </button>
          </div>
        )}
      </div>
      )}
      {!onVege && <button className="btn btn-ghost mt" onClick={() => setGame(null)}>{game.gyors ? 'Beállítások' : 'Kilépés'}</button>}
    </div>
  );
}
