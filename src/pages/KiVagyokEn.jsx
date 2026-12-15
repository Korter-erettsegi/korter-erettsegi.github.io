// Ki vagyok én? – egyre konkrétabb tippekből kell kitalálni egy személyt, fogalmat vagy helyszínt.
// Minél kevesebb tippből sikerül, annál több pont jár. Egyedül vagy csapatokban (osztályban kivetítve) is játszható.
import { useMemo, useState } from 'react';
import { CATEGORIES, shuffle } from '../data.js';
import { useHero } from '../hero.jsx';
import FullscreenBox from '../FullscreenBox.jsx';
import { useGameScope, TeamSetup, teamName, TEAM_COLORS } from '../games/ui.jsx';
import { CAT_LABEL, CAT_ICON, mask, sentencesOf } from '../games/pool.js';

const KINDS = ['személy', 'fogalom', 'topográfia'];
const WHO = { személy: 'Ki vagyok én?', fogalom: 'Mi vagyok én?', topográfia: 'Hol vagyok én?' };

function buildRound(item, pool) {
  const ss = sentencesOf(item.x).map((s) => mask(s, item.t)).filter((s) => s.replace(/▒▒▒/g, '').trim().length > 12);
  const clues = [
    `${CAT_LABEL[item.c]} vagyok · ${item.tk}${item.tm ? ` · ${item.tm}` : ''}`,
    ...ss.slice(1).reverse().slice(0, 2),
    ss[0],
    `Kezdőbetűm: „${item.t.trim()[0].toUpperCase()}”, ${item.t.trim().length} karakter vagyok.`,
  ].filter(Boolean);
  const same = pool.filter((p) => p.c === item.c && p.t !== item.t);
  const near = shuffle(same.filter((p) => p.tk === item.tk));
  const names = [];
  for (const p of [...near, ...shuffle(same)]) { if (!names.includes(p.t)) names.push(p.t); if (names.length === 5) break; }
  return { item, clues, options: shuffle([item.t, ...names]), shown: 1, out: [], res: null };
}

export default function KiVagyokEn() {
  const scope = useGameScope();
  const [kinds, setKinds] = useState(KINDS);
  const [rounds, setRounds] = useState(10);
  const [n, setN] = useState(1);
  const [names, setNames] = useState([]);
  const [game, setGame] = useState(null);
  const playable = useMemo(() => scope.items.filter((i) => kinds.includes(i.c) && i.x && i.x.length > 40), [scope.items, kinds]);
  const counts = useMemo(() => Object.fromEntries(KINDS.map((k) => [k, scope.items.filter((i) => i.c === k).length])), [scope.items]);

  const start = () => {
    const deck = shuffle(playable).slice(0, rounds);
    setGame({ deck, i: 0, cur: buildRound(deck[0], scope.pool), scores: Array(n).fill(0), n, names });
  };

  if (game) return <Play game={game} setGame={setGame} pool={scope.pool} onRestart={start} />;
  return (
    <div className="container page">
      <h1>🎭 Ki vagyok én?</h1>
      <p className="lead">Egy személy, fogalom vagy helyszín beszél magáról – először csak homályosan, aztán egyre konkrétabban. Találd ki minél kevesebb tippből! Az első tippnél még 5 pont jár, minden újabb tipp eggyel kevesebbet ér. Csapatokban kivetítve is játszhatjátok.</p>
      <div className="panel">
        {scope.ui}
        <label className="field-label">Mit kell kitalálni?</label>
        <div className="seg wrap">
          {CATEGORIES.filter(([k]) => KINDS.includes(k)).map(([k, label]) => (
            <button key={k} className={kinds.includes(k) ? 'on' : ''} disabled={!counts[k]} onClick={() => setKinds((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]))}>{CAT_ICON[k]} {label} <span className="count">{counts[k] || 0}</span></button>
          ))}
        </div>
        <label className="field-label">Körök száma</label>
        <div className="seg">{[5, 10, 15, 20].map((k) => <button key={k} className={rounds === k ? 'on' : ''} onClick={() => setRounds(k)}>{k}</button>)}</div>
        <TeamSetup n={n} setN={setN} names={names} setNames={setNames} />
        <div className="row gap center-v mt">
          <button className="btn btn-primary btn-lg" onClick={start} disabled={scope.loading || playable.length < 6}>▶ Kezdjük!</button>
          <span className="muted">{scope.loading ? 'Betöltés…' : `${playable.length} rejtvény`}</span>
        </div>
      </div>
    </div>
  );
}

function Play({ game, setGame, pool, onRestart }) {
  const hero = useHero();
  const r = game.cur;
  const team = game.i % game.n;
  const max = r.clues.length;
  const pts = Math.max(1, 5 - (r.shown - 1));

  const set = (f) => setGame((g) => ({ ...g, cur: { ...g.cur, ...f(g.cur) } }));
  const more = () => set((c) => ({ shown: Math.min(max, c.shown + 1) }));
  const guess = (opt) => {
    if (r.res || r.out.includes(opt)) return;
    if (opt === r.item.t) {
      if (game.n === 1) hero?.answer?.(true, 'jatek', r.item.c === 'topográfia' ? 'topografia' : r.item.c === 'fogalom' ? 'fogalom' : 'ismeret');
      setGame((g) => ({ ...g, scores: g.scores.map((s, k) => (k === team ? s + pts : s)), cur: { ...g.cur, res: { ok: true, pts }, shown: max } }));
      return;
    }
    if (r.shown >= max) { setGame((g) => ({ ...g, cur: { ...g.cur, out: [...g.cur.out, opt], res: { ok: false } } })); return; }
    set((c) => ({ out: [...c.out, opt], shown: c.shown + 1 }));
  };
  const next = () => setGame((g) => (g.i + 1 >= g.deck.length ? { ...g, done: true } : { ...g, i: g.i + 1, cur: buildRound(g.deck[g.i + 1], pool) }));

  if (game.done) {
    const order = game.scores.map((s, k) => [s, k]).sort((a, b) => b[0] - a[0]);
    return (
      <div className="container page narrow">
        <h1>Vége a játéknak! 🎉</h1>
        {game.n === 1
          ? <div className="stat-row"><div className="stat"><b>{game.scores[0]}</b><span>pont ({game.deck.length * 5}-ből)</span></div></div>
          : <ol className="gm-podium">{order.map(([s, k], p) => <li key={k} style={{ borderColor: TEAM_COLORS[k] }}>{['🥇', '🥈', '🥉', '4.'][p]} <b>{teamName(game.names, k)}</b> – {s} pont</li>)}</ol>}
        <div className="row gap mt"><button className="btn btn-primary" onClick={onRestart}>Új játék</button><button className="btn" onClick={() => setGame(null)}>Beállítások</button></div>
      </div>
    );
  }

  return (
    <div className="container page narrow">
      <FullscreenBox className="panel kv-box">
        <div className="row space center-v wrap gap">
          <span className="muted">{game.i + 1}. rejtvény / {game.deck.length}</span>
          {game.n > 1
            ? <span className="gm-teams">{game.scores.map((s, k) => <span key={k} className={k === team ? 'on' : ''} style={{ borderColor: TEAM_COLORS[k] }}>{teamName(game.names, k)}: <b>{s}</b></span>)}</span>
            : <span className="score">{game.scores[0]} pont</span>}
        </div>
        {game.n > 1 && <p className="kv-turn" style={{ color: TEAM_COLORS[team] }}>▶ {teamName(game.names, team)} következik</p>}
        <h2 className="kv-who">{CAT_ICON[r.item.c]} {WHO[r.item.c]}</h2>
        <ol className="kv-clues">
          {r.clues.slice(0, r.shown).map((c, k) => <li key={k} className={k === r.shown - 1 && !r.res ? 'new' : ''}>{c}</li>)}
        </ol>
        {!r.res && (
          <div className="row gap center-v">
            <span className="kv-pts">Most még <b>{pts}</b> pontot ér</span>
            {r.shown < max && <button className="btn btn-sm" onClick={more}>💬 Kérek még egy tippet</button>}
          </div>
        )}
        <div className="kv-opts">
          {r.options.map((o) => (
            <button key={o} className={`option${r.res ? (o === r.item.t ? ' correct' : r.out.includes(o) ? ' wrong' : ' dim') : r.out.includes(o) ? ' wrong' : ''}`} disabled={!!r.res || r.out.includes(o)} onClick={() => guess(o)}>{o}</button>
          ))}
        </div>
        {r.res && (
          <div className={r.res.ok ? 'feedback ok' : 'feedback bad'}>
            <b>{r.res.ok ? `Eltaláltad! +${r.res.pts} pont` : 'Ez most nem sikerült.'}</b>
            <div className="mt-s"><b>{r.item.t}</b>: {r.item.x}</div>
            <button className="btn btn-primary mt-s" onClick={next} autoFocus>{game.i + 1 >= game.deck.length ? 'Eredmény' : 'Következő rejtvény'} ↵</button>
          </div>
        )}
      </FullscreenBox>
      <button className="btn btn-ghost mt" onClick={() => setGame(null)}>Kilépés</button>
    </div>
  );
}
