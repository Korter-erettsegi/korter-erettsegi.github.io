// Tévés vetélkedő (Tudásfal): kategóriák × pontértékek tábla, csapatok felváltva választanak.
// Rossz válasznál a következő csapat fél pontért „lophat”. Egy mező titokban duplát ér. Kivetítésre készült.
import { useMemo, useState } from 'react';
import { shuffle } from '../data.js';
import FullscreenBox from '../FullscreenBox.jsx';
import { useGameScope, TeamSetup, teamName, TEAM_COLORS, QCard } from '../games/ui.jsx';
import { makeQuestion, CAT_LABEL, CAT_ICON } from '../games/pool.js';

const VALUES = [100, 200, 300, 400, 500];
const CATS = ['fogalom', 'évszám', 'személy', 'topográfia'];

function buildBoard(items, pool) {
  const cols = [];
  const used = new Set();
  for (const c of CATS) {
    const its = shuffle(items.filter((i) => i.c === c));
    if (its.length < 5) continue;
    const cells = [];
    for (const v of VALUES) {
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
  if (cols.length && cols.length < 4) {
    const rest = shuffle(items.filter((i) => !used.has(i.id)));
    const cells = [];
    for (const v of VALUES) {
      for (const it of rest) { if (used.has(it.id)) continue; const q = makeQuestion(it, pool, v >= 300); used.add(it.id); if (q) { cells.push({ v, q, used: false }); break; } }
    }
    if (cells.length === 5) cols.push({ c: 'vegyes', cells });
  }
  const all = cols.flatMap((col, a) => col.cells.map((_, b) => [a, b])).filter(([, b]) => b >= 1);
  if (all.length) { const [a, b] = all[Math.floor(Math.random() * all.length)]; cols[a].cells[b].double = true; }
  return cols;
}

export default function Vetelkedo() {
  const scope = useGameScope();
  const [n, setN] = useState(2);
  const [names, setNames] = useState([]);
  const [timer, setTimer] = useState(30);
  const [game, setGame] = useState(null);
  const board = useMemo(() => (scope.loading ? [] : buildBoard(scope.items, scope.pool)), [scope.items, scope.pool, scope.loading]);

  const start = () => setGame({ cols: buildBoard(scope.items, scope.pool), scores: Array(n).fill(0), turn: 0, open: null, n, names, timer, title: scope.title });

  if (game) return <Play game={game} setGame={setGame} onRestart={start} />;
  return (
    <div className="container page">
      <h1>📺 Tudásfal – tévés vetélkedő</h1>
      <p className="lead">Mint a tévében: a csapatok felváltva választanak egy mezőt a falon (kategória és pontérték). A nagyobb érték nehezebb kérdést rejt. Ha a csapat rosszul válaszol, a következő csapat fél pontért „lecsaphat” a kérdésre. Valahol egy <b>dupla</b> mező is lapul! Kivetítve, teljes képernyőn az igazi.</p>
      <div className="panel">
        {scope.ui}
        <TeamSetup n={n} setN={setN} names={names} setNames={setNames} min={2} />
        <label className="field-label">Gondolkodási idő</label>
        <div className="seg">{[[0, 'Nincs'], [20, '20 mp'], [30, '30 mp'], [45, '45 mp']].map(([k, l]) => <button key={k} className={timer === k ? 'on' : ''} onClick={() => setTimer(k)}>{l}</button>)}</div>
        <div className="row gap center-v mt">
          <button className="btn btn-primary btn-lg" onClick={start} disabled={scope.loading || board.length < 2}>▶ Indul a műsor!</button>
          <span className="muted">{scope.loading ? 'Betöltés…' : board.length < 2 ? 'Ebben a körben kevés az elem – válassz tágabb korszakot!' : `${board.length} kategória × 5 kérdés`}</span>
        </div>
      </div>
    </div>
  );
}

function Play({ game, setGame, onRestart }) {
  const { cols, scores, turn, open } = game;
  const left = cols.reduce((s, c) => s + c.cells.filter((x) => !x.used).length, 0);
  const pick = (a, b) => { if (!open && !cols[a].cells[b].used) setGame((g) => ({ ...g, open: { a, b, team: g.turn, steal: false, reveal: !!g.cols[a].cells[b].double } })); };
  const cell = open ? cols[open.a].cells[open.b] : null;
  const worth = cell ? cell.v * (cell.double ? 2 : 1) : 0;

  const done = (ok) => setGame((g) => {
    const o = g.open;
    const gain = o.steal ? Math.round(worth / 2) : worth;
    const scores2 = g.scores.map((s, k) => (k === o.team && ok ? s + gain : s));
    // rossz válasz: egyszer a következő csapat lecsaphat
    if (!ok && !o.steal && g.n > 1) return { ...g, scores: scores2, open: { ...o, team: (o.team + 1) % g.n, steal: true, ask: true } };
    const c2 = g.cols.map((col, a) => (a !== o.a ? col : { ...col, cells: col.cells.map((x, b) => (b === o.b ? { ...x, used: true, by: ok ? o.team : null } : x)) }));
    return { ...g, cols: c2, scores: scores2, open: null, turn: (g.turn + 1) % g.n };
  });
  const skipSteal = () => setGame((g) => {
    const o = g.open;
    const c2 = g.cols.map((col, a) => (a !== o.a ? col : { ...col, cells: col.cells.map((x, b) => (b === o.b ? { ...x, used: true, by: null } : x)) }));
    return { ...g, cols: c2, open: null, turn: (g.turn + 1) % g.n };
  });

  const order = scores.map((s, k) => [s, k]).sort((x, y) => y[0] - x[0]);
  return (
    <div className="container page">
      <FullscreenBox className="panel tv-box">
        <div className="tv-head">
          <b>📺 Tudásfal</b><span className="muted small">{game.title}</span>
        </div>
        <div className="tv-teams">
          {scores.map((s, k) => <div key={k} className={`tv-team${k === (open ? open.team : turn) ? ' on' : ''}`} style={{ '--tc': TEAM_COLORS[k] }}><span>{teamName(game.names, k)}</span><b>{s}</b></div>)}
        </div>
        {!left ? (
          <div className="tv-end">
            <h2>Vége a műsornak! 🎉</h2>
            <ol className="gm-podium">{order.map(([s, k], p) => <li key={k} style={{ borderColor: TEAM_COLORS[k] }}>{['🥇', '🥈', '🥉', '4.'][p]} <b>{teamName(game.names, k)}</b> – {s} pont</li>)}</ol>
            <div className="row gap mt"><button className="btn btn-primary" onClick={onRestart}>Új adás</button><button className="btn" onClick={() => setGame(null)}>Beállítások</button></div>
          </div>
        ) : open ? (
          open.reveal ? (
            <div className="tv-double"><div>🎰 DUPLA!</div><p>Ez a kérdés {worth} pontot ér.</p><button className="btn btn-primary btn-lg" onClick={() => setGame((g) => ({ ...g, open: { ...g.open, reveal: false } }))}>Jöhet a kérdés ↵</button></div>
          ) : open.ask ? (
            <div className="tv-double tv-steal"><div style={{ color: TEAM_COLORS[open.team] }}>⚡ Lecsapás!</div><p><b>{teamName(game.names, open.team)}</b>, fél pontért ({Math.round(worth / 2)}) megpróbáljátok?</p>
              <div className="row gap center"><button className="btn btn-primary btn-lg" onClick={() => setGame((g) => ({ ...g, open: { ...g.open, ask: false, q2: makeAlt(cell.q) } }))}>Igen!</button><button className="btn btn-lg" onClick={skipSteal}>Passz</button></div></div>
          ) : (
            <QCard q={open.q2 || cell.q} timer={game.timer} onDone={done}
              extra={<span className="badge" style={{ background: TEAM_COLORS[open.team], color: '#fff' }}>{teamName(game.names, open.team)} · {open.steal ? Math.round(worth / 2) : worth} pont</span>} />
          )
        ) : (
          <>
            <p className="tv-turn" style={{ color: TEAM_COLORS[turn] }}>▶ {teamName(game.names, turn)} választ</p>
            <div className="tv-board" style={{ gridTemplateColumns: `repeat(${cols.length}, 1fr)` }}>
              {cols.map((col) => <div key={col.c} className="tv-cat">{col.c === 'vegyes' ? '🎲 Vegyes' : `${CAT_ICON[col.c]} ${CAT_LABEL[col.c]}`}</div>)}
              {VALUES.map((_, b) => cols.map((col, a) => {
                const x = col.cells[b];
                return <button key={`${a}-${b}`} className={`tv-cell${x.used ? ' used' : ''}`} disabled={x.used} onClick={() => pick(a, b)}
                  style={x.used && x.by != null ? { background: TEAM_COLORS[x.by] } : undefined}>{x.used ? (x.by != null ? '✓' : '✗') : x.v}</button>;
              }))}
            </div>
          </>
        )}
      </FullscreenBox>
      <button className="btn btn-ghost mt" onClick={() => setGame(null)}>Kilépés</button>
    </div>
  );
}

// lecsapásnál ugyanaz a kérdés, összekevert válaszokkal (a rossz választ a többiek már látták)
const makeAlt = (q) => ({ ...q, options: shuffle(q.options) });
