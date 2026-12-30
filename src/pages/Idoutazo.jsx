// Időutazó: az eseménykártyákat évszám nélkül kapod, és a saját idővonaladon a jó helyre kell illesztened őket.
import { tovabbFokusz, useFelulre } from '../games/felulre.js';
import { Indul, MenetVege, useGyors, useKi, useMenet } from '../games/Menet.jsx';
import { betolt, elemBej, sorsol } from '../games/tudas.js';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { shuffle } from '../data.js';
import { useGameScope, BotPicker } from '../games/ui.jsx';
import { botHit, botName } from '../games/bots.js';
import { parseYear } from '../games/pool.js';

const fmtYear = (y) => (y < 0 ? `Kr. e. ${Math.round(-y)}` : String(Math.floor(y)));
const yearLabel = (p) => (String(p.t).length <= 24 ? p.t : fmtYear(p.y));

export default function Idoutazo({ szett = null }) {
  const ki = useKi();
  const scope = useGameScope();
  const [len, setLen] = useState(12);
  const [rival, setRival] = useState(0);
  const [game, setGame] = useState(null);
  const cards = useMemo(() => {
    const seen = new Set();
    return (szett ? szett.items : scope.items).filter((i) => i.c === 'évszám' && (i.e || i.x)).map((i) => ({ ...i, y: parseYear(i.t) }))
      .filter((i) => i.y != null && !seen.has(i.e || i.x) && seen.add(i.e || i.x));
  }, [scope.items, szett]);
  const best = (() => { try { return Number(localStorage.getItem('kortar-idoutazo-best') || 0); } catch { return 0; } })();

  const start = (gyors = false) => {
    const deck = gyors ? (szett ? shuffle(cards) : sorsol(cards, 9, betolt(ki), shuffle)) : shuffle(cards).slice(0, len + 1);
    setGame({ id: Date.now(), gyors, placed: [deck[0]], deck: deck.slice(1), lives: 3, score: 0, streak: 0, res: null, hint: false, total: deck.length - 1, rival: rival && !gyors ? { lv: rival, lives: 3, score: 0, streak: 0, n: 0, last: null } : null });
  };

  const { indul } = useGyors(!szett && !scope.loading && cards.length >= 5, () => start(true), !scope.loading && cards.length < 5);
  useEffect(() => { if (szett && !game) start(true); }, [szett]);

  if (game) return <Play key={game.id} game={game} setGame={setGame} onRestart={() => start(game.gyors)} title={szett?.cim || scope.title} best={best} onVege={szett?.onVege} onLog={szett?.onLog} />;
  if (indul || szett) return <Indul />;
  return (
    <div className="container page">
      <h1>⏳ Időzavar</h1>
      <p className="lead">Eseménykártyákat kapsz évszám nélkül. Illeszd mindegyiket a saját idővonaladon a jó helyre – a korábbi események fölé, a későbbiek alá! Minden jó lerakás után felfordul az évszám. Három életed van, és minél több kártya kerül az idővonalra, annál szűkebbek a rések.</p>
      <div className="panel">
        {scope.ui}
        <label className="field-label">Kártyák száma</label>
        <div className="seg">{[5, 8, 12, 20].map((n) => <button key={n} className={len === n ? 'on' : ''} onClick={() => setLen(n)}>{n}</button>)}</div>
        <BotPicker lv={rival} setLv={setRival} label="🤖 Gépi ellenfél (ugyanazokat a kártyákat rakja le)" />
        <div className="row gap center-v mt">
          <button className="btn btn-primary btn-lg" onClick={() => start()} disabled={scope.loading || cards.length < 4}>▶ Indulás</button>
          <span className="muted">{scope.loading ? 'Betöltés…' : cards.length < 4 ? 'Ebben a körben kevés az évszám – válassz bővebb kört!' : `${cards.length} esemény a pakliban`}</span>
          {best > 0 && <span className="muted">Legjobb: <b>{best}</b> pont</span>}
        </div>
      </div>
    </div>
  );
}

function Play({ game, setGame, onRestart, title, best, onVege, onLog }) {
  const menet = useMenet('idoutazo', onLog);
  const cur = game.deck[0];
  const done = !cur || game.lives <= 0;
  const vege = done && !game.res;
  useFelulre(vege);
  useEffect(() => { if (vege) onVege?.(menet.log); }, [vege]);

  const place = (g) => {
    if (game.res || !cur) return;
    const P = game.placed;
    const ok = (g === 0 || P[g - 1].y <= cur.y) && (g === P.length || cur.y <= P[g].y);
    const at = ok ? g : P.filter((p) => p.y <= cur.y).length;
    const placed = [...P.slice(0, at), cur, ...P.slice(at)];
    const gain = ok ? (game.hint ? 50 : 100) + game.streak * 20 : 0;
    menet.valasz(ok, elemBej(cur, 'Mikor történt?', cur.e || cur.x, ok ? null : 'rossz helyre tetted az idővonalon'), 'jatek', 'kronologia');
    // a gép ugyanazt a kártyát rakja le; minél sűrűbb az idővonal, annál nehezebb
    const R = game.rival; let rival = R;
    if (R && R.lives > 0) {
      const near = Math.min(...P.map((p) => Math.abs(p.y - cur.y)));
      const bok = botHit(R.lv, (near < 15 ? 0.2 : near < 50 ? 0.1 : 0) + P.length * 0.008);
      rival = { ...R, lives: bok ? R.lives : R.lives - 1, score: R.score + (bok ? 100 + R.streak * 20 : 0), streak: bok ? R.streak + 1 : 0, n: R.n + (bok ? 1 : 0), last: bok };
    }
    setGame((s) => ({ ...s, rival, placed, res: { ok, at, gain }, score: s.score + gain, streak: ok ? s.streak + 1 : 0, lives: ok ? s.lives : s.lives - 1 }));
  };
  const next = () => setGame((s) => ({ ...s, deck: s.deck.slice(1), res: null, hint: false }));

  if (vege) {
    try { if (game.score > best) localStorage.setItem('kortar-idoutazo-best', String(game.score)); } catch { /* nincs */ }
    return (
      <div className="container page narrow">
        <h1>{game.lives > 0 ? 'Megérkeztél! 🏁' : 'Elfogyott az időüzemanyag ⛽'}</h1>
        <div className="stat-row">
          <div className="stat"><b>{game.score}</b><span>pont</span></div>
          <div className="stat"><b>{game.placed.length - 1}/{game.total}</b><span>kártya</span></div>
          <div className="stat"><b>{'❤️'.repeat(Math.max(0, game.lives)) || '–'}</b><span>megmaradt élet</span></div>
          {game.rival && <div className="stat"><b>🤖 {game.rival.score}</b><span>a gép pontja</span></div>}
        </div>
        {game.rival && <h2>{game.score > game.rival.score ? '🏆 Legyőzted a gépi ellenfelet!' : game.score === game.rival.score ? '🤝 Döntetlen a géppel.' : '🤖 Most a gép nyert – próbáld újra!'}</h2>}
        {onVege ? <MenetVege menet={menet} /> : <MenetVege menet={menet} onUj={onRestart} ujCim={game.gyors ? '▶ Új gyors menet' : 'Új utazás'}><button className="btn" onClick={() => setGame(null)}>Beállítások</button></MenetVege>}
        <h2 className="mt">A te idővonalad</h2>
        <Line placed={game.placed} />
      </div>
    );
  }

  const res = game.res;
  return (
    <div className="container page narrow">
      <div className="row space center-v wrap gap">
        <span className="muted small">{title}</span>
        <span>{'❤️'.repeat(game.lives)}{'🖤'.repeat(3 - game.lives)}</span>
        <span className="score">{game.score} pont{game.streak > 1 ? ` · 🔥${game.streak}` : ''}</span>
      </div>
      <p className="muted small">{game.placed.length - 1 - (res ? 1 : 0)}/{game.total} kártya az idővonalon</p>
      {game.rival && <p className="small">{botName(0, game.rival.lv)}: <b>{game.rival.score}</b> pont · {'❤️'.repeat(Math.max(0, game.rival.lives)) || 'kiesett'}{res ? (game.rival.last ? ' · ezt is jó helyre tette' : game.rival.last === false ? ' · ezt elrontotta' : '') : ''}</p>}
      {cur && (
        <div className="to-cur">
          <div className="to-card to-new"><span className="to-q">{res ? '✓' : '?'}</span><div><b>{cur.e || cur.x}</b>{cur.tm && <div className="small muted">{cur.tm}</div>}</div></div>
          <div className="row gap center-v to-sor">
            <span className="small">{res ? 'A kártya a helyére került.' : 'Koppints oda, ahová illik: ⬇️'}</span>
            {!res && !game.hint && <button className="btn btn-sm" onClick={() => setGame((s) => ({ ...s, hint: true }))}>💡 Tipp (fél pont)</button>}
            {!res && game.hint && <span className="small"><b>Tipp:</b> {cur.y < 0 ? 'Kr. e. ' : ''}{Math.floor(Math.abs(cur.y) / 100) + 1}. század</span>}
          </div>
        </div>
      )}
      <Line placed={game.placed} gaps halvany={!!res} onGap={place} mark={res} />
      {res && (
        <div className={res.ok ? 'feedback ok' : 'feedback bad'}>
          <b>{res.ok ? `Pontos érkezés! +${res.gain} pont` : 'Rossz helyre tetted – a kártya a helyére került, egy életet vesztettél.'}</b>
          <div className="mt-s"><b>{cur.t}</b> – {cur.e}: {cur.x}</div>
          <button className="btn btn-primary mt-s" onClick={next} ref={tovabbFokusz}>Következő kártya ↵</button>
        </div>
      )}
      {!onVege && <><button className="btn btn-ghost mt" onClick={() => setGame(null)}>{game.gyors ? 'Beállítások' : 'Kilépés'}</button>
      <p className="small muted"><Link to="/jatek">← Vissza a játékokhoz</Link></p></>}
    </div>
  );
}

function Line({ placed, gaps, halvany, onGap, mark }) {
  const Gap = ({ g }) => (gaps ? <button className="to-gap" disabled={halvany} style={halvany ? { visibility: 'hidden' } : undefined} onClick={() => onGap(g)} aria-label={`Ide teszem (${g + 1}. hely)`}>⬇ ide</button> : null);
  return (
    <div className="to-line">
      <Gap g={0} />
      {placed.map((p, k) => (
        <div key={p.id + k}>
          <div className={`to-card${mark && mark.at === k ? (mark.ok ? ' to-ok' : ' to-bad') : ''}`}>
            <span className="to-year">{yearLabel(p)}</span>
            <div><b>{p.e || p.x}</b>{mark && mark.at === k && <div className="small muted">{p.t}</div>}</div>
          </div>
          <Gap g={k + 1} />
        </div>
      ))}
    </div>
  );
}
