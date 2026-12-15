// Időút társasjáték: kanyargó ösvény a választott korszakon át, dobókockával, színes kérdésmezőkkel
// és különleges mezőkkel (Időkapu, Párbaj, Szerencsekártya, Vár). 2–4 játékos egy eszközön vagy kivetítve.
import { useMemo, useState } from 'react';
import { shuffle } from '../data.js';
import FullscreenBox from '../FullscreenBox.jsx';
import { useGameScope, TeamSetup, teamName, TEAM_COLORS, TEAM_TOKENS, QCard } from '../games/ui.jsx';
import { makeQuestion, parseYear, CAT_COLOR, CAT_ICON, CAT_LABEL } from '../games/pool.js';

const N = 36; const COLS = 6;
const SPECIAL = { 5: 'kapu', 19: 'kapu', 9: 'parbaj', 26: 'parbaj', 13: 'szerencse', 23: 'szerencse', 31: 'szerencse', 16: 'var', 29: 'var' };
const SP_INFO = {
  kapu: ['⏳', 'Időkapu', 'Rakj sorba 3 eseményt – ha sikerül, 4 mezőt ugrasz előre!'],
  parbaj: ['⚔️', 'Párbaj', 'Ha jól válaszolsz, a hozzád legközelebbi ellenfél 2 mezőt visszalép. Ha rosszul, te lépsz vissza 2-t.'],
  szerencse: ['📜', 'Szerencsekártya', 'Húzz egy kártyát!'],
  var: ['🏰', 'Vár', 'Biztonságban vagy, pihenhetsz.'],
};
const FORTUNE = [
  ['Királyi adományt kaptál – lépj előre 2 mezőt!', 2], ['Kitört a pestis – lépj vissza 2 mezőt!', -2],
  ['Új kereskedelmi út nyílt – lépj előre 3 mezőt!', 3], ['Árvíz pusztított – lépj vissza 1 mezőt!', -1],
  ['Győztes csata – lépj előre 1 mezőt!', 1], ['Elfogtak a határon – lépj vissza 3 mezőt!', -3],
  ['A krónikás megörökítette tetteidet – dobj még egyszer!', 'again'], ['Országgyűlést hívtak össze – egy körből kimaradsz.', 'skip'],
  ['Felfedezőútra indultál – lépj előre 2 mezőt!', 2], ['Lázadás tört ki – lépj vissza 2 mezőt!', -2],
];

// a mező típusa: különleges, vagy egy kategória kérdése (a játékban lévő kategóriák körbe)
const fieldType = (k, cats) => (k === 0 ? 'start' : k === N - 1 ? 'cel' : SPECIAL[k] || cats[k % cats.length]);
// kígyózó elrendezés: soronként váltakozó irány
const cellPos = (k) => { const r = Math.floor(k / COLS); const c = r % 2 ? COLS - 1 - (k % COLS) : k % COLS; return { r, c }; };

export default function Tarsas() {
  const scope = useGameScope();
  const [n, setN] = useState(2);
  const [names, setNames] = useState([]);
  const [game, setGame] = useState(null);
  const cats = useMemo(() => ['fogalom', 'évszám', 'személy', 'topográfia'].filter((c) => scope.items.filter((i) => i.c === c).length >= 3), [scope.items]);
  const start = () => setGame({ pos: Array(n).fill(0), skip: Array(n).fill(false), turn: 0, phase: 'roll', die: null, n, names, cats, used: [], log: 'Dobj a kockával!', title: scope.title });
  if (game) return <Play game={game} setGame={setGame} items={scope.items} pool={scope.pool} onRestart={start} />;
  return (
    <div className="container page">
      <h1>🎲 Időút – társasjáték</h1>
      <p className="lead">Kanyargó ösvény a korszakon át! Dobj a kockával, lépj, és válaszolj a mező színe szerinti kérdésre: 🔵 fogalom, 🟡 évszám, 🟢 személy, 🔴 helyszín. Jó válasz után még egy mezőt léphetsz, rossz válasz után kettőt vissza kell lépned. Vigyázz a különleges mezőkkel: ⏳ Időkapu, ⚔️ Párbaj, 📜 Szerencsekártya, 🏰 Vár. Aki elsőként ér a korszak végére, nyer!</p>
      <div className="panel">
        {scope.ui}
        <TeamSetup n={n} setN={setN} names={names} setNames={setNames} min={2} label="Játékosok / csapatok" />
        <div className="row gap center-v mt">
          <button className="btn btn-primary btn-lg" onClick={start} disabled={scope.loading || !cats.length}>▶ Kezdődjön a játék!</button>
          <span className="muted">{scope.loading ? 'Betöltés…' : !cats.length ? 'Ebben a körben kevés az elem – válassz tágabb korszakot!' : `Kérdések: ${cats.map((c) => CAT_LABEL[c]).join(', ')}`}</span>
        </div>
      </div>
    </div>
  );
}

function Play({ game, setGame, items, pool, onRestart }) {
  const { pos, turn, phase } = game;
  const me = teamName(game.names, turn);
  const nextTurn = (g, extra = {}) => {
    let t = (g.turn + 1) % g.n; const skip = [...(extra.skip || g.skip)];
    for (let i = 0; i < g.n && skip[t]; i++) { skip[t] = false; t = (t + 1) % g.n; }
    return { ...g, ...extra, skip, turn: t, phase: 'roll', q: null, order: null, fortune: null };
  };
  const clamp = (x) => Math.max(0, Math.min(N - 1, x));
  const winCheck = (g) => (g.pos.some((p) => p >= N - 1) ? { ...g, phase: 'win', winner: g.pos.findIndex((p) => p >= N - 1) } : g);

  const pickQ = (g, cat) => {
    const used = new Set(g.used);
    const cand = shuffle(items.filter((i) => (!cat || i.c === cat) && !used.has(i.id)));
    for (const it of cand.length ? cand : shuffle(items)) { const q = makeQuestion(it, pool); if (q) return { q, used: [...g.used, it.id] }; }
    return { q: null, used: g.used };
  };

  const roll = () => {
    const d = 1 + Math.floor(Math.random() * 6);
    setGame((g) => {
      const p = [...g.pos]; p[g.turn] = clamp(p[g.turn] + d);
      let s = winCheck({ ...g, pos: p, die: d });
      if (s.phase === 'win') return s;
      const ft = fieldType(p[g.turn], g.cats);
      if (ft === 'var') return { ...s, phase: 'info', log: `${d}-ast dobtál. 🏰 Várba értél – pihenhetsz.` };
      if (ft === 'szerencse') { const f = FORTUNE[Math.floor(Math.random() * FORTUNE.length)]; return { ...s, phase: 'fortune', fortune: f, log: `${d}-ast dobtál. 📜 Szerencsekártya:` }; }
      if (ft === 'kapu') {
        const ev = shuffle(items.filter((i) => i.c === 'évszám' && i.e && parseYear(i.t) != null));
        const three = []; const ys = new Set();
        for (const e of ev) { const y = parseYear(e.t); if (!ys.has(y)) { ys.add(y); three.push({ ...e, y }); } if (three.length === 3) break; }
        if (three.length === 3) return { ...s, phase: 'kapu', order: { cards: three, picked: [] }, log: `${d}-ast dobtál. ⏳ Időkapu! Kattints az eseményekre időrendben, a legkorábbival kezdve.` };
      }
      const { q, used } = pickQ(s, ft === 'parbaj' || ft === 'kapu' ? null : ft);
      if (!q) return nextTurn(s, { log: 'Nincs több kérdés ezen a mezőn.' });
      return { ...s, used, q, duel: ft === 'parbaj', phase: 'q', log: `${d}-ast dobtál. ${ft === 'parbaj' ? '⚔️ Párbaj!' : `${CAT_ICON[ft] || ''} ${CAT_LABEL[ft] || 'Kérdés'}`}` };
    });
  };

  const answered = (ok) => {
    setGame((g) => {
      const p = [...g.pos];
      let log;
      if (g.duel) {
        if (ok) {
          const others = p.map((x, k) => [Math.abs(x - p[g.turn]), k]).filter(([, k]) => k !== g.turn).sort((a, b) => a[0] - b[0]);
          const foe = others[0][1]; p[foe] = clamp(p[foe] - 2);
          log = `⚔️ Megnyerted a párbajt! ${teamName(g.names, foe)} 2 mezőt visszalép.`;
        } else { p[g.turn] = clamp(p[g.turn] - 2); log = '⚔️ Elvesztetted a párbajt – 2 mezőt visszalépsz.'; }
      } else if (ok) { p[g.turn] = clamp(p[g.turn] + 1); log = '✓ Helyes! Egy mezőt előreléphetsz.'; } else { p[g.turn] = clamp(p[g.turn] - 2); log = '✗ Nem talált – 2 mezőt visszalépsz.'; }
      const s = winCheck({ ...g, pos: p });
      return s.phase === 'win' ? s : nextTurn(s, { log });
    });
  };

  const applyFortune = () => setGame((g) => {
    const [, eff] = g.fortune;
    if (eff === 'again') return { ...g, phase: 'roll', fortune: null, log: `${me} még egyszer dobhat!` };
    if (eff === 'skip') { const skip = [...g.skip]; skip[g.turn] = true; return nextTurn(g, { skip, log: `${me} egy körből kimarad.` }); }
    const p = [...g.pos]; p[g.turn] = clamp(p[g.turn] + eff);
    const s = winCheck({ ...g, pos: p });
    return s.phase === 'win' ? s : nextTurn(s, { log: g.fortune[0] });
  });

  const pickOrder = (k) => setGame((g) => {
    const o = g.order; if (o.picked.includes(k) || o.res) return g;
    const picked = [...o.picked, k];
    if (picked.length < 3) return { ...g, order: { ...o, picked } };
    const ys = picked.map((x) => o.cards[x].y);
    const ok = ys[0] <= ys[1] && ys[1] <= ys[2];
    return { ...g, order: { ...o, picked, res: { ok } } };
  });
  const finishKapu = () => setGame((g) => {
    const p = [...g.pos]; if (g.order.res.ok) p[g.turn] = clamp(p[g.turn] + 4);
    const s = winCheck({ ...g, pos: p });
    return s.phase === 'win' ? s : nextTurn(s, { log: g.order.res.ok ? '⏳ Átjutottál az Időkapun – 4 mezőt ugrottál!' : '⏳ Az Időkapu zárva maradt.' });
  });

  return (
    <div className="container page">
      <FullscreenBox className="panel ts-box">
        <div className="tv-head"><b>🎲 Időút</b><span className="muted small">{game.title}</span></div>
        <div className="ts-wrap">
          <Board pos={pos} cats={game.cats} turn={turn} />
          <div className="ts-side">
            <div className="ts-players">
              {pos.map((p, k) => <div key={k} className={`ts-pl${k === turn && phase !== 'win' ? ' on' : ''}`} style={{ '--tc': TEAM_COLORS[k] }}>{TEAM_TOKENS[k]} {teamName(game.names, k)} <b>{p + 1}/{N}</b>{game.skip[k] && ' 💤'}</div>)}
            </div>
            {phase === 'win' ? (
              <div className="tv-end"><h2>🏆 {teamName(game.names, game.winner)} nyert!</h2><p>Elsőként ért a korszak végére.</p>
                <div className="row gap"><button className="btn btn-primary" onClick={onRestart}>Új játék</button><button className="btn" onClick={() => setGame(null)}>Beállítások</button></div></div>
            ) : (
              <>
                <p className="ts-turn" style={{ color: TEAM_COLORS[turn] }}>▶ {me} következik</p>
                {game.log && <p className="ts-log">{game.log}</p>}
                {phase === 'roll' && <button className="btn btn-primary btn-lg ts-roll" onClick={roll}>🎲 Dobás{game.die ? <span className="ts-die">{'⚀⚁⚂⚃⚄⚅'[game.die - 1]}</span> : ''}</button>}
                {phase === 'info' && <button className="btn btn-primary" onClick={() => setGame((g) => nextTurn(g, { log: '' }))}>Tovább ↵</button>}
                {phase === 'fortune' && <div className="ts-card"><p>📜 {game.fortune[0]}</p><button className="btn btn-primary" onClick={applyFortune}>Rendben ↵</button></div>}
                {phase === 'kapu' && (
                  <div className="ts-order">
                    {game.order.cards.map((c, k) => {
                      const at = game.order.picked.indexOf(k);
                      return <button key={k} className={`option${at >= 0 ? ' on' : ''}`} onClick={() => pickOrder(k)} disabled={!!game.order.res}>{at >= 0 && <b className="ts-n">{at + 1}.</b>} {c.e}{game.order.res && <span className="muted"> – {c.t}</span>}</button>;
                    })}
                    {game.order.res && <div className={game.order.res.ok ? 'feedback ok' : 'feedback bad'}><b>{game.order.res.ok ? 'Jó sorrend! ⏳ +4 mező' : 'Nem jó a sorrend.'}</b><button className="btn btn-primary mt-s" onClick={finishKapu}>Tovább ↵</button></div>}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        {phase === 'q' && game.q && <QCard key={game.used.length} q={game.q} onDone={answered} extra={<span className="badge" style={{ background: TEAM_COLORS[turn], color: '#fff' }}>{me}</span>} />}
      </FullscreenBox>
      <button className="btn btn-ghost mt" onClick={() => setGame(null)}>Kilépés</button>
    </div>
  );
}

function Board({ pos, cats, turn }) {
  return (
    <div className="ts-board" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
      {Array.from({ length: N }, (_, k) => {
        const { r, c } = cellPos(k); const ft = fieldType(k, cats);
        const sp = SP_INFO[ft];
        const bg = CAT_COLOR[ft] || (ft === 'start' ? '#6b5a45' : ft === 'cel' ? '#8a6a3d' : '#fffdf6');
        return (
          <div key={k} className={`ts-cell ts-${ft}`} style={{ gridRow: r + 1, gridColumn: c + 1, background: bg }} title={sp ? `${sp[1]}: ${sp[2]}` : CAT_LABEL[ft] || ''}>
            <span className="ts-num">{k + 1}</span>
            <span className="ts-ic">{ft === 'start' ? '🚩' : ft === 'cel' ? '🏆' : sp ? sp[0] : CAT_ICON[ft]}</span>
            <span className="ts-tokens">{pos.map((p, i) => (p === k ? <span key={i} className={i === turn ? 'cur' : ''}>{TEAM_TOKENS[i]}</span> : null))}</span>
          </div>
        );
      })}
    </div>
  );
}
