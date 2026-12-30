// Ki vagyok én? – egyre konkrétabb tippekből kell kitalálni egy személyt, fogalmat vagy helyszínt.
// Minél kevesebb tippből sikerül, annál több pont jár. Egyedül vagy csapatokban (osztályban kivetítve) is játszható.
import { tovabbFokusz, useFelulre } from '../games/felulre.js';
import { Indul, MenetVege, useGyors, useKi, useMenet } from '../games/Menet.jsx';
import { betolt, elemBej, sorsol } from '../games/tudas.js';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, shuffle } from '../data.js';
import FullscreenBox from '../FullscreenBox.jsx';
import { useGameScope, TeamSetup, teamName, TEAM_COLORS, BotPicker } from '../games/ui.jsx';
import { botHit, botName } from '../games/bots.js';
import { CAT_LABEL, CAT_ICON, mask, sentencesOf, similar } from '../games/pool.js';

const KINDS = ['személy', 'fogalom', 'topográfia'];
const WHO = { személy: 'Ki vagyok én?', fogalom: 'Mi vagyok én?', topográfia: 'Hol vagyok én?' };

// A leírás tagmondatokra bontva, a név kitakarva: minden tipp a fogalomhoz/személyhez/helyhez kötődő információ.
// Sorrend: a mellékes részletektől a meghatározásig (az első mondat eleje a legárulkodóbb), végül a kezdőbetű.
const LINK = /^(amely(et|nek|ben|re|ről|ből|hez|től|ek)?|aki(t|nek|vel|ről)?|ahol|ahonnan|ahova|és|de|majd|ezzel|ezért|mert|illetve|valamint|így|ekkor|mivel)\s+/i;
const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
function cluesOf(item) {
  const out = [];
  sentencesOf(item.x).forEach((sent, si) => {
    const parts = sent.replace(/[.!?]+$/, '').split(/,\s+(?=(?:és|de|majd|ezzel|ezért|mert|illetve|valamint|így|ekkor|mivel)(?!\p{L}))|;\s+/iu);
    let buf = '';
    parts.forEach((pt, pi) => {
      buf = buf ? `${buf}, ${pt}` : pt;
      if (buf.length >= 28 || pi === parts.length - 1) { out.push({ si, pi, t: buf }); buf = ''; }
    });
  });
  const clean = (x) => { const m = mask(x, item.t).replace(LINK, '').trim(); return m.replace(/▒▒▒/g, '').replace(/[\s,.()–-]/g, '').length > 12 ? `${cap(m)}.` : null; };
  const head = out.find((o) => o.si === 0 && o.pi === 0);
  const rest = out.filter((o) => o !== head).reverse().map((o) => clean(o.t)).filter(Boolean);
  const def = head ? clean(head.t) : null;
  return [...rest.slice(0, 3), def].filter(Boolean);
}

function buildRound(item, pool) {
  const content = cluesOf(item);
  const clues = [...content, `Kezdőbetűm: „${item.t.trim()[0].toUpperCase()}”, ${item.t.trim().length} karakter vagyok.`];
  const ctx = [CAT_LABEL[item.c], item.tk, item.tm && !item.tk.includes(item.tm) && !item.tm.includes(item.tk.replace(/^\d+\.\s*/, '')) ? item.tm : null].filter(Boolean).join(' · ');
  // a legjobban összetéveszthető nevek: azonos fajta (pl. város–város, uralkodó–uralkodó), téma, korszak
  const names = similar(item, pool, 5);
  return { item, clues, ctx, options: shuffle([item.t, ...names]), shown: 1, out: [], res: null };
}

export default function KiVagyokEn({ szett = null }) {
  const ki = useKi();
  const scope = useGameScope();
  const [kinds, setKinds] = useState(KINDS);
  const [rounds, setRounds] = useState(10);
  const [n, setN] = useState(1);
  const [names, setNames] = useState([]);
  const [game, setGame] = useState(null);
  const [rival, setRival] = useState(0);
  const playable = useMemo(() => scope.items.filter((i) => kinds.includes(i.c) && i.x && i.x.length > 40), [scope.items, kinds]);
  const counts = useMemo(() => Object.fromEntries(KINDS.map((k) => [k, scope.items.filter((i) => i.c === k).length])), [scope.items]);

  const start = (gyors = false) => {
    const deck = gyors ? (szett ? szett.items : sorsol(playable, 5, betolt(ki), shuffle)) : shuffle(playable).slice(0, rounds); const pool = szett ? szett.pool : scope.pool;
    if (gyors) { setGame({ id: Date.now(), gyors, pool, deck, i: 0, cur: buildRound(deck[0], pool), scores: [0], n: 1, names: [], rival: null }); return; }
    setGame({ id: Date.now(), pool, deck, i: 0, cur: buildRound(deck[0], scope.pool), scores: Array(n).fill(0), n, names, rival: n === 1 && rival ? { lv: rival, score: 0, last: null } : null });
  };

  const { indul } = useGyors(!szett && !scope.loading && playable.length >= 6, () => start(true), !scope.loading && playable.length < 6);
  useEffect(() => { if (szett && !game) start(true); }, [szett]);

  if (game) return <Play key={game.id} game={game} setGame={setGame} pool={game.pool} onRestart={() => start(Boolean(game.gyors))} onVege={szett?.onVege} onLog={szett?.onLog} />;
  if (indul || szett) return <Indul />;
  return (
    <div className="container page">
      <h1>🎭 Álarc mögött</h1>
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
        {n === 1 && <BotPicker lv={rival} setLv={setRival} label="🤖 Gépi ellenfél (ugyanazokat a rejtvényeket fejti)" />}
        <div className="row gap center-v mt">
          <button className="btn btn-primary btn-lg" onClick={() => start()} disabled={scope.loading || playable.length < 6}>▶ Kezdjük!</button>
          <span className="muted">{scope.loading ? 'Betöltés…' : `${playable.length} rejtvény`}</span>
        </div>
      </div>
    </div>
  );
}

function Play({ game, setGame, pool, onRestart, onVege, onLog }) {
  const menet = useMenet('kivagyoken', onLog);
  useFelulre(`${game.i}${game.done}`);
  useEffect(() => { if (game.done) onVege?.(menet.log); }, [game.done]);
  const r = game.cur;
  const team = game.i % game.n;
  const max = r.clues.length;
  const pts = Math.max(1, 5 - (r.shown - 1));

  const set = (f) => setGame((g) => ({ ...g, cur: { ...g.cur, ...f(g.cur) } }));
  const more = () => set((c) => ({ shown: Math.min(max, c.shown + 1) }));
  const naplo = (ok, adott) => menet.valasz(ok, { ...elemBej(r.item, WHO[r.item.c], r.clues.slice(0, -1).join(' ') || r.ctx, ok ? null : adott), opts: r.options });
  const guess = (opt) => {
    if (r.res || r.out.includes(opt)) return;
    if (opt === r.item.t) {
      // elsőre eltalált rejtvény számít tudásnak; ha előbb mást jelölt, a rejtvény a hibalistára kerül
      if (game.n === 1) naplo(!r.out.length, r.out[0]);
      setGame((g) => ({ ...g, rival: botRound(g), scores: g.scores.map((s, k) => (k === team ? s + pts : s)), cur: { ...g.cur, res: { ok: true, pts }, shown: max } }));
      return;
    }
    if (r.shown >= max) { if (game.n === 1) naplo(false, r.out[0] || opt); setGame((g) => ({ ...g, rival: botRound(g), cur: { ...g.cur, out: [...g.cur.out, opt], res: { ok: false } } })); return; }
    set((c) => ({ out: [...c.out, opt], shown: c.shown + 1 }));
  };
  // a gép a forduló végén „fejti meg” ugyanezt: minél több tippet lát, annál biztosabb
  const botRound = (g) => {
    if (!g.rival) return g.rival;
    let pts = 0;
    for (let k = 1; k <= max; k++) if (botHit(g.rival.lv, 0.42 - k * 0.1)) { pts = Math.max(1, 5 - (k - 1)); break; }
    return { ...g.rival, score: g.rival.score + pts, last: pts };
  };
  const next = () => setGame((g) => (g.i + 1 >= g.deck.length ? { ...g, done: true } : { ...g, i: g.i + 1, cur: buildRound(g.deck[g.i + 1], pool) }));

  if (game.done) {
    const order = game.scores.map((s, k) => [s, k]).sort((a, b) => b[0] - a[0]);
    return (
      <div className="container page narrow">
        <h1>Vége a játéknak! 🎉</h1>
        {game.n === 1
          ? <>
            <div className="stat-row"><div className="stat"><b>{game.scores[0]}</b><span>pont ({game.deck.length * 5}-ből)</span></div>
              {game.rival && <div className="stat"><b>🤖 {game.rival.score}</b><span>a gép pontja</span></div>}</div>
            {game.rival && <h2>{game.scores[0] > game.rival.score ? '🏆 Legyőzted a gépi ellenfelet!' : game.scores[0] === game.rival.score ? '🤝 Döntetlen a géppel.' : '🤖 Most a gép nyert – próbáld újra!'}</h2>}
          </>
          : <ol className="gm-podium">{order.map(([s, k], p) => <li key={k} style={{ borderColor: TEAM_COLORS[k] }}>{['🥇', '🥈', '🥉', '4.'][p]} <b>{teamName(game.names, k)}</b> – {s} pont</li>)}</ol>}
        {onVege ? <MenetVege menet={menet} /> : <MenetVege menet={menet} onUj={onRestart} ujCim={game.gyors ? '▶ Új gyors menet' : 'Új játék'}><button className="btn" onClick={() => setGame(null)}>Beállítások</button></MenetVege>}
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
            : <span className="score">{game.scores[0]} pont{game.rival ? ` · 🤖 ${game.rival.score}` : ''}</span>}
        </div>
        {game.n > 1 && <p className="kv-turn" style={{ color: TEAM_COLORS[team] }}>▶ {teamName(game.names, team)} következik</p>}
        <h2 className="kv-who">{CAT_ICON[r.item.c]} {WHO[r.item.c]}</h2>
        <p className="kv-ctx">{r.ctx}</p>
        <ol className="kv-clues" ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }}>
          {r.clues.slice(0, r.shown).map((c, k) => <li key={k} className={k === r.shown - 1 && !r.res ? 'new' : ''}>{c}</li>)}
        </ol>
        {(
          <div className="row gap center-v kv-seged" style={r.res ? { visibility: 'hidden' } : undefined}>
            <span className="kv-pts">Most még <b>{pts}</b> pontot ér</span>
            <button className="btn btn-sm" disabled={r.shown >= max} onClick={more}>💬 Még egy tipp</button>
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
            {game.rival && <div className="small mt-s">{botName(0, game.rival.lv)}: {game.rival.last ? `+${game.rival.last} pont` : 'nem találta ki'}</div>}
            <button className="btn btn-primary mt-s" onClick={next} ref={tovabbFokusz}>{game.i + 1 >= game.deck.length ? 'Eredmény' : 'Következő rejtvény'} ↵</button>
          </div>
        )}
      </FullscreenBox>
      {!onVege && <button className="btn btn-ghost mt" onClick={() => setGame(null)}>{game.gyors ? 'Beállítások' : 'Kilépés'}</button>}
    </div>
  );
}
