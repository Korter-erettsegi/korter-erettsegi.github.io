// Tévés vetélkedő (Tudásfal): kategóriák × pontértékek tábla, csapatok felváltva választanak.
// Rossz válasznál a következő csapat fél pontért „lophat”. Egy mező titokban duplát ér. Kivetítésre készült.
import { tovabbFokusz, useFelulre } from '../games/felulre.js';
import { Indul, MenetVege, useGyors, useMenet } from '../games/Menet.jsx';
import { kerdesBej } from '../games/tudas.js';
import { useEffect, useMemo, useState } from 'react';
import { shuffle } from '../data.js';
import FullscreenBox from '../FullscreenBox.jsx';
import { useGameScope, TeamSetup, teamName as humanName, TEAM_COLORS, QCard, BotPicker } from '../games/ui.jsx';
import { botHit, botName, botSecs } from '../games/bots.js';

// csapatnév: emberi csapat vagy gépi ellenfél
const teamName = (names, k, bots = []) => (bots[k] ? botName(k, bots[k]) : humanName(names, k));
import { makeQuestion, CAT_LABEL, CAT_ICON } from '../games/pool.js';

const VALUES = [100, 200, 300, 400, 500];
const GYORS = [100, 300, 500]; // a gyors menet kisebb fala
const CATS = ['fogalom', 'évszám', 'személy', 'topográfia'];

function buildBoard(items, pool, ertekek = VALUES, maxOszlop = 4) {
  const cols = [];
  const used = new Set();
  for (const c of maxOszlop < 4 ? shuffle(CATS) : CATS) {
    if (cols.length >= maxOszlop) break;
    const its = shuffle(items.filter((i) => i.c === c));
    if (its.length < ertekek.length) continue;
    const cells = [];
    for (const v of ertekek) {
      // 100–200: kifejezésből a magyarázat, 300–500: leírásból a kifejezés (nehezebb)
      let q = null;
      for (const it of its) {
        if (used.has(it.id)) continue;
        q = makeQuestion(it, pool, v >= 300);
        if (q) { used.add(it.id); break; }
      }
      cells.push(q ? { v, q, used: false } : null);
    }
    if (cells.every(Boolean)) cols.push({ c, cells });
  }
  // vegyes oszlop, ha kevés kategória jött össze
  if (cols.length && cols.length < maxOszlop) {
    const rest = shuffle(items.filter((i) => !used.has(i.id)));
    const cells = [];
    for (const v of ertekek) {
      for (const it of rest) { if (used.has(it.id)) continue; const q = makeQuestion(it, pool, v >= 300); used.add(it.id); if (q) { cells.push({ v, q, used: false }); break; } }
    }
    if (cells.length === ertekek.length) cols.push({ c: 'vegyes', cells });
  }
  const all = cols.flatMap((col, a) => col.cells.map((_, b) => [a, b])).filter(([, b]) => b >= 1);
  if (all.length && maxOszlop === 4) { const [a, b] = all[Math.floor(Math.random() * all.length)]; cols[a].cells[b].double = true; }
  return cols;
}

export default function Vetelkedo() {
  const scope = useGameScope();
  const [n, setN] = useState(2);
  const [names, setNames] = useState([]);
  const [botLv, setBotLv] = useState(0);
  const [botN, setBotN] = useState(1);
  const [timer, setTimer] = useState(30);
  const [game, setGame] = useState(null);
  useEffect(() => { if (n === 1 && !botLv) setBotLv(2); }, [n, botLv]);
  const board = useMemo(() => (scope.loading ? [] : buildBoard(scope.items, scope.pool)), [scope.items, scope.pool, scope.loading]);

  const nb = botLv ? Math.min(botN, 4 - n) : 0;
  const start = () => setGame({ id: Date.now(), cols: buildBoard(scope.items, scope.pool), scores: Array(n + nb).fill(0), turn: 0, open: null, n: n + nb, names, bots: [...Array(n).fill(0), ...Array(nb).fill(botLv)], timer, title: scope.title });

  const gyorsStart = () => setGame({ id: Date.now(), gyors: true, cols: buildBoard(scope.items, scope.pool, GYORS, 3), scores: [0, 0], turn: 0, open: null, n: 2, names: ['Te'], bots: [0, 2], timer: 0, title: scope.title });
  const { indul } = useGyors(!scope.loading && board.length >= 2, gyorsStart, !scope.loading && board.length < 2);

  if (game) return <Play key={game.id} game={game} setGame={setGame} onRestart={game.gyors ? gyorsStart : start} />;
  if (indul) return <Indul />;
  return (
    <div className="container page">
      <h1>📺 Kvízcsata</h1>
      <p className="lead">Mint a tévében: a csapatok felváltva választanak egy mezőt a falon (kategória és pontérték). A nagyobb érték nehezebb kérdést rejt. Ha a csapat rosszul válaszol, a következő csapat fél pontért „lecsaphat” a kérdésre. Valahol egy <b>dupla</b> mező is lapul! Kivetítve, teljes képernyőn az igazi.</p>
      <div className="panel">
        {scope.ui}
        <TeamSetup n={n} setN={setN} names={names} setNames={setNames} min={1} />
        {n < 4 && <BotPicker lv={botLv} setLv={setBotLv} count={Math.min(botN, 4 - n)} setCount={setBotN} max={4 - n} label="🤖 Gépi ellenfelek" allowNone={n > 1} />}
        <label className="field-label">Gondolkodási idő</label>
        <div className="seg">{[[0, 'Nincs'], [20, '20 mp'], [30, '30 mp'], [45, '45 mp']].map(([k, l]) => <button key={k} className={timer === k ? 'on' : ''} onClick={() => setTimer(k)}>{l}</button>)}</div>
        <div className="row gap center-v mt">
          <button className="btn btn-primary btn-lg" onClick={start} disabled={scope.loading || board.length < 2 || n + nb < 2}>▶ Indul a műsor!</button>
          <span className="muted">{n + nb < 2 ? 'Egyedül egy vagy több gépi ellenféllel játszhatsz.' : scope.loading ? 'Betöltés…' : board.length < 2 ? 'Ebben a körben kevés az elem – válassz bővebb kört!' : `${board.length} kategória × 5 kérdés`}</span>
        </div>
      </div>
    </div>
  );
}

function Play({ game, setGame, onRestart }) {
  const { cols, scores, turn, open } = game;
  const bots = game.bots || [];
  const menet = useMenet('vetelkedo');
  const left = cols.reduce((s, c) => s + c.cells.filter((x) => !x.used).length, 0);
  const pick = (a, b) => { if (!open && !cols[a].cells[b].used) setGame((g) => ({ ...g, open: { a, b, team: g.turn, steal: false, reveal: !!g.cols[a].cells[b].double } })); };
  useFelulre(`${!left}${open ? `${open.a}${open.b}${open.team}` : ''}`);
  const cell = open ? cols[open.a].cells[open.b] : null;
  const worth = cell ? cell.v * (cell.double ? 2 : 1) : 0;

  const egyedul = scores.length - bots.filter(Boolean).length === 1;
  const done = (ok, opt) => { if (egyedul && open && !bots[open.team] && cell) menet.valasz(ok, kerdesBej(open.q2 || cell.q, opt)); lezar(ok); };
  const lezar = (ok) => setGame((g) => {
    const o = g.open;
    const gain = o.steal ? Math.round(worth / 2) : worth;
    const scores2 = g.scores.map((s, k) => (k === o.team && ok ? s + gain : s));
    // rossz válasz: egyszer a következő csapat lecsaphat
    if (!ok && !o.steal && g.n > 1) {
      const t2 = (o.team + 1) % g.n;
      return { ...g, scores: scores2, open: { ...o, team: t2, steal: true, ask: !(g.bots || [])[t2], q2: (g.bots || [])[t2] ? makeAlt(g.cols[o.a].cells[o.b].q) : undefined } };
    }
    const c2 = g.cols.map((col, a) => (a !== o.a ? col : { ...col, cells: col.cells.map((x, b) => (b === o.b ? { ...x, used: true, by: ok ? o.team : null } : x)) }));
    return { ...g, cols: c2, scores: scores2, open: null, turn: (g.turn + 1) % g.n };
  });
  const skipSteal = () => setGame((g) => {
    const o = g.open;
    const c2 = g.cols.map((col, a) => (a !== o.a ? col : { ...col, cells: col.cells.map((x, b) => (b === o.b ? { ...x, used: true, by: null } : x)) }));
    return { ...g, cols: c2, open: null, turn: (g.turn + 1) % g.n };
  });

  // gépi csapat választ mezőt: a mester inkább a nagy értékeket, a kezdő a kicsiket
  useEffect(() => {
    if (open || !left || !bots[turn]) return undefined;
    const t = setTimeout(() => {
      const free = cols.flatMap((col, a) => col.cells.map((x, b) => [a, b, x])).filter(([, , x]) => !x.used);
      const lv = bots[turn];
      free.sort((x, y) => (lv === 3 ? y[2].v - x[2].v : lv === 1 ? x[2].v - y[2].v : 0) + (Math.random() - 0.5) * 300);
      const [a, b] = free[0];
      setGame((g) => ({ ...g, open: { a, b, team: g.turn, steal: false, reveal: !!g.cols[a].cells[b].double } }));
    }, 1300);
    return () => clearTimeout(t);
  }, [open, turn, left]);
  useEffect(() => {
    if (!open?.reveal || !bots[open.team]) return undefined;
    const t = setTimeout(() => setGame((g) => ({ ...g, open: { ...g.open, reveal: false } })), 1600);
    return () => clearTimeout(t);
  }, [open?.reveal]);

  const order = scores.map((s, k) => [s, k]).sort((x, y) => y[0] - x[0]);
  return (
    <div className="container page">
      <FullscreenBox className="panel tv-box">
        <div className="tv-head">
          <b>📺 Tudásfal</b><span className="muted small">{game.title}</span>
        </div>
        <div className="tv-teams">
          {scores.map((s, k) => <div key={k} className={`tv-team${k === (open ? open.team : turn) ? ' on' : ''}`} style={{ '--tc': TEAM_COLORS[k] }}><span>{teamName(game.names, k, bots)}</span><b>{s}</b></div>)}
        </div>
        {!left ? (
          <div className="tv-end">
            <h2>Vége a műsornak! 🎉</h2>
            <ol className="gm-podium">{order.map(([s, k], p) => <li key={k} style={{ borderColor: TEAM_COLORS[k] }}>{['🥇', '🥈', '🥉', '4.'][p]} <b>{teamName(game.names, k, bots)}</b> – {s} pont</li>)}</ol>
            <MenetVege menet={menet} onUj={onRestart} ujCim={game.gyors ? '▶ Új gyors menet' : 'Új adás'}><button className="btn" onClick={() => setGame(null)}>Beállítások</button></MenetVege>
          </div>
        ) : open ? (
          open.reveal ? (
            <div className="tv-double"><div>🎰 DUPLA!</div><p>Ez a kérdés {worth} pontot ér.</p><button className="btn btn-primary btn-lg" onClick={() => setGame((g) => ({ ...g, open: { ...g.open, reveal: false } }))}>Jöhet a kérdés ↵</button></div>
          ) : open.ask ? (
            <div className="tv-double tv-steal"><div style={{ color: TEAM_COLORS[open.team] }}>⚡ Lecsapás!</div><p><b>{teamName(game.names, open.team, bots)}</b>, fél pontért ({Math.round(worth / 2)}) megpróbáljátok?</p>
              <div className="row gap center"><button className="btn btn-primary btn-lg" onClick={() => setGame((g) => ({ ...g, open: { ...g.open, ask: false, q2: makeAlt(cell.q) } }))}>Igen!</button><button className="btn btn-lg" onClick={skipSteal}>Passz</button></div></div>
          ) : (
            bots[open.team] ? <BotQ key={`${open.a}-${open.b}-${open.team}`} q={open.q2 || cell.q} lv={bots[open.team]} hard={(cell.v - 100) / 1600} onDone={done}
              who={<span className="badge" style={{ background: TEAM_COLORS[open.team], color: '#fff' }}>{teamName(game.names, open.team, bots)} · {open.steal ? Math.round(worth / 2) : worth} pont</span>} /> :
            <QCard q={open.q2 || cell.q} timer={game.timer} onDone={done}
              extra={<span className="badge" style={{ background: TEAM_COLORS[open.team], color: '#fff' }}>{teamName(game.names, open.team, bots)} · {open.steal ? Math.round(worth / 2) : worth} pont</span>} />
          )
        ) : (
          <>
            <p className="tv-turn" style={{ color: TEAM_COLORS[turn] }}>▶ {teamName(game.names, turn, bots)} választ</p>
            <div className="tv-board" style={{ gridTemplateColumns: `repeat(${cols.length}, 1fr)` }}>
              {cols.map((col) => <div key={col.c} className="tv-cat">{col.c === 'vegyes' ? '🎲 Vegyes' : `${CAT_ICON[col.c]} ${CAT_LABEL[col.c]}`}</div>)}
              {cols[0].cells.map((_, b) => cols.map((col, a) => {
                const x = col.cells[b];
                return <button key={`${a}-${b}`} className={`tv-cell${x.used ? ' used' : ''}`} disabled={x.used} onClick={() => pick(a, b)}
                  style={x.used && x.by != null ? { background: TEAM_COLORS[x.by] } : undefined}>{x.used ? (x.by != null ? '✓' : '✗') : x.v}</button>;
              }))}
            </div>
          </>
        )}
      </FullscreenBox>
      <button className="btn btn-ghost mt" onClick={() => setGame(null)}>{game.gyors ? 'Beállítások' : 'Kilépés'}</button>
    </div>
  );
}

// lecsapásnál ugyanaz a kérdés, összekevert válaszokkal (a rossz választ a többiek már látták)
const makeAlt = (q) => ({ ...q, options: shuffle(q.options) });

// a gépi csapat „gondolkodik”, majd válaszol; utána a helyes válasz és a magyarázat látszik
function BotQ({ q, lv, hard, onDone, who }) {
  const [pick, setPick] = useState(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const wrong = q.options.filter((o) => o !== q.correct);
      setPick(botHit(lv, hard) ? q.correct : wrong[Math.floor(Math.random() * wrong.length)]);
    }, botSecs(lv) * 1000);
    return () => clearTimeout(t);
  }, [q, lv, hard]);
  const ok = pick === q.correct;
  return (
    <div className="quiz-card gm-q">
      <div className="row gap center-v"><span className="badge">{CAT_LABEL[q.item.c]}</span><span className="muted small">{q.item.tk}</span>{who}</div>
      <div className="muted mt-s">{q.ask}</div>
      <div className={q.promptIsLong ? 'quiz-prompt long' : 'quiz-prompt'}>{q.prompt}</div>
      <div className="options">
        {q.options.map((opt, idx) => <div key={idx} className={`option${pick ? (opt === q.correct ? ' correct' : opt === pick ? ' wrong' : ' dim') : ''}`}><span className="opt-key">{idx + 1}</span><span>{opt}</span></div>)}
      </div>
      {!pick && <p className="tv-think">🤖 A gép gondolkodik…</p>}
      {pick && (
        <div className={ok ? 'feedback ok' : 'feedback bad'}>
          <b>{ok ? '🤖 A gép eltalálta.' : '🤖 A gép tévedett.'}</b>
          <div className="mt-s"><b>{q.item.t}</b>{q.item.e ? ` – ${q.item.e}` : ''}: {q.item.x}</div>
          <button className="btn btn-primary mt-s" onClick={() => onDone(ok)} ref={tovabbFokusz}>Tovább ↵</button>
        </div>
      )}
    </div>
  );
}
