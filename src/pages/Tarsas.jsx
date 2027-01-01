// Idővándor – történelmi társasjáték (a korábbi „Időút” helyén, ugyanazon az útvonalon: /tarsas).
// 36 mezős út a barlangtól a koronáig, hat állomás ereklyékkel, három elágazás (kockázatos rövidítés),
// egyéni játék gépi ellenfelekkel, helyi többjátékos mód, és legfeljebb 30 fős osztálytermi csapatjáték
// szóvivőváltással, A–B–C válaszkártyákkal. A kérdések az Idővándor saját bankjából vagy a KorTér tananyagából jönnek.
// A tábla nappali / éjszakai képe az alkalmazás világos / sötét módját követi.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { shuffle } from '../data.js';
import { felulre } from '../games/felulre.js';
import { Indul, MenetVege, useGyors, useMenet } from '../games/Menet.jsx';
import { kerdesBej, szovegBej } from '../games/tudas.js';
import { useFullscreen } from '../FullscreenBox.jsx';
import { useGameScope } from '../games/ui.jsx';
import { makeQuestion, CAT_LABEL } from '../games/pool.js';
import BANK from '../games/idovandorKerdesek.js';
import { BOT_LEVELS, botHit } from '../games/bots.js';

const COLORS = ['#ba342c', '#1858b1', '#087253', '#87388d', '#a95a05', '#176573'];
const HOUSES = ['Sólyom', 'Holló', 'Szarvas', 'Griff', 'Oroszlán', 'Delfin'];
const LETTERS = 'ABC';
const RELICS = ['🪨 Tűzkő', '🪲 Szkarabeusz', '🌿 Babérkoszorú', '👑 Korona', '🧭 Iránytű', '⏱️ Zsebóra'];
const GATES = [6, 12, 18, 24, 30, 36];
const FORKS = [8, 20, 32];
const LEVELS = ['Vegyes', 'Alap', 'Haladó'];
const MODES = ['Egyedül', 'Többen', 'Osztály'];

// a saját kérdésbank: 13 soros blokkok (témacím + 6 alap + 6 haladó kérdés)
const LINES = BANK.trim().split('\n');
const TOPICS = LINES.filter((x) => !x.includes('|'));
const OWN = LINES.map((s, i) => ({ s, i })).filter(({ s }) => s.includes('|')).map(({ s, i }) => {
  const [text, a, ...w] = s.split('|');
  const t = Math.floor(i / 13); const lvl = i % 13 <= 6 ? 1 : 2;
  return { text, correct: a, wrong: w, topic: t, lvl, tag: `${TOPICS[t]} · ${lvl === 1 ? 'Alap' : 'Haladó'}` };
});

// az út mezőinek helye a 1536×1024-es táblán (kígyózó sorok, enyhe hullámzással)
const COORDS = (() => {
  const pts = [];
  for (let i = 0; i < 36; i++) {
    const r = Math.floor(i / 6); const c = r % 2 ? 5 - (i % 6) : i % 6;
    const x = [480, 442, 360, 470, 325, 465][r] + c * [111, 133, 164, 119, 178, 132][r];
    const y = [823, 692, 563, 425, 295, 165][r] + Math.round(20 * Math.sin(c * 1.35 + r));
    pts.push([x, y]);
  }
  return [null, ...pts];
})();

// a KorTér tananyagából háromválasztós kérdések (alap: leírásból a fogalom, haladó: fogalomból a magyarázat)
function korterQuestions(items, pool, level) {
  const out = [];
  for (const it of shuffle(items)) {
    const rev = level === 1 ? true : level === 2 ? false : Math.random() < 0.6;
    const q = makeQuestion(it, pool, it.c === 'évszám' ? undefined : rev);
    if (!q) continue;
    out.push({ kq: q, text: q.prompt, ask: q.ask, correct: q.correct, wrong: q.wrong.slice(0, 2), tag: `${CAT_LABEL[it.c]} · ${it.tk || ''}`, long: q.promptIsLong });
    if (out.length >= 240) break;
  }
  return out;
}

// az alkalmazás világos / sötét módja (a <html data-theme> figyelésével)
function useDark() {
  const get = () => document.documentElement.dataset.theme === 'dark';
  const [dark, setDark] = useState(get);
  useEffect(() => {
    const mo = new MutationObserver(() => setDark(get()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return dark;
}
const toggleAppTheme = () => document.querySelector('button[aria-label="Világos / sötét mód"]')?.click();

const loadCfg = () => { try { return JSON.parse(localStorage.getItem('kortar-idovandor') || 'null'); } catch { return null; } };
const teamSize = (i, n, kids) => Math.floor(kids / n) + (i < kids % n ? 1 : 0);

export default function Tarsas() {
  const scope = useGameScope();
  const menet = useMenet('tarsas');
  const dark = useDark();
  const fs = useFullscreen();
  const saved = useMemo(loadCfg, []);
  const [mode, setMode] = useState(saved?.mode ?? 0);
  const [n, setN] = useState(saved?.n ?? 2);
  const [bots, setBots] = useState(saved?.bots ?? 1);
  const [botLv, setBotLv] = useState(saved?.botLv ?? 2);
  const [kids, setKids] = useState(saved?.kids ?? 30);
  const [mins, setMins] = useState(saved?.mins ?? 20);
  const [level, setLevel] = useState(saved?.level ?? 0);
  const [src, setSrc] = useState(saved?.src2 ?? 'korter');
  const [chosen, setChosen] = useState(() => (saved?.chosen?.length === TOPICS.length ? saved.chosen : TOPICS.map(() => true)));
  const [names, setNames] = useState(saved?.names || []);
  const [g, setG] = useState(null);
  const [dlg, setDlg] = useState(null);
  const [clock, setClock] = useState(0);
  const timers = useRef({ token: 0, last: Date.now() });
  const gRef = useRef(g); gRef.current = g;
  const dlgRef = useRef(dlg); dlgRef.current = dlg;

  useEffect(() => { try { localStorage.setItem('kortar-idovandor', JSON.stringify({ mode, n, bots, botLv, kids, mins, level, src2: src, chosen, names })); } catch { /* nincs */ } }, [mode, n, bots, botLv, kids, mins, level, src, chosen, names]);

  const teams = mode === 2 ? Math.max(2, Math.min(n, kids, 6)) : n;
  const ownPool = useMemo(() => OWN.filter((q) => chosen[q.topic] && (!level || q.lvl === level)), [chosen, level]);
  const total = src === 'sajat' ? ownPool.length : scope.items.length;

  const finish = useCallback(() => {
    timers.current.token++;
    setG((s) => (s && s.phase !== 'end' ? { ...s, phase: 'end' } : s));
  }, []);

  // időmérő: szünet (párbeszédablak) alatt áll; lejártakor a folyamatban lévő kérdés még befejeződik
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now(); const s = gRef.current;
      if (s && s.mins && !dlgRef.current && ['ready', 'ask', 'show', 'rolling'].includes(s.phase)) {
        s.remaining = Math.max(0, s.remaining - (now - timers.current.last));
        setClock(s.remaining);
        if (!s.remaining && ['ready', 'show'].includes(s.phase)) finish();
      }
      timers.current.last = now;
    }, 250);
    const t = timers.current;
    return () => { clearInterval(id); t.token++; };
  }, [finish]);

  // gyors: egyedül, egy gépi ellenféllel, öt perc, alapszintű kérdések
  const start = (gyors = false) => {
    const G = gyors === true; const mode0 = G ? 0 : mode; const mins0 = G ? 5 : mins; const level0 = G ? 1 : level; const lv0 = G ? 2 : botLv; const src0 = G ? 'korter' : src;
    const pool = src0 === 'sajat' ? ownPool : korterQuestions(scope.items, scope.pool, level0);
    if (pool.length < 3) { setDlg({ kind: 'msg', text: src0 === 'sajat' ? 'Válassz legalább egy témát!' : 'Ebben a körben kevés a kérdés – válassz bővebb kört!' }); return; }
    const count = G ? 2 : mode ? teams : bots + 1;
    const players = Array.from({ length: count }, (_, i) => ({
      name: !mode0 && i ? `${HOUSES[i]} · ${BOT_LEVELS[lv0 - 1][1].replace(/^\S+\s/, '').toLowerCase()} gép` : (names[i] || '').trim() || (mode0 === 2 ? HOUSES[i] : `Vándor ${i + 1}`),
      pos: 1, hits: 0, used: [], bag: [], bot: !mode0 && i > 0, delta: 0, loot: [],
    }));
    timers.current.token++;
    timers.current.last = Date.now();
    setClock(mins0 * 60000);
    setDlg(null); menet.uj();
    setG({ id: Date.now(), gyors: G, mode: mode0, n: count, kids, mins: mins0, level: level0, botLv: lv0, players, pool, deck: [], round: 0, die: 0, phase: 'ready', q: null, opts: [], votes: [], risks: [], mistakes: [], remaining: mins0 * 60000 });
    felulre();
  };
  const { indul } = useGyors(!scope.loading && scope.items.length >= 6, () => start(true), !scope.loading && scope.items.length < 6);

  const fork = (p, die) => FORKS.find((x) => p.pos <= x && p.pos + die >= x && !p.used.includes(x));

  const roll = useCallback(() => {
    const s = gRef.current;
    if (!s || !['ready', 'show'].includes(s.phase)) return;
    const die = 1 + Math.floor(Math.random() * 6);
    setG({ ...s, round: s.round + 1, phase: 'rolling', die, votes: s.players.map(() => -1), risks: s.players.map(() => false) });
    const id = ++timers.current.token;
    setTimeout(() => {
      if (timers.current.token !== id) return;
      setG((t) => {
        if (!t || t.phase !== 'rolling') return t;
        const deck = t.deck.length ? [...t.deck] : shuffle(t.pool);
        const q = deck.pop();
        return { ...t, deck, q, opts: shuffle([q.correct, ...q.wrong]), phase: 'ask' };
      });
    }, 560);
  }, []);

  const vote = (i, j) => setG((s) => (s.phase !== 'ask' ? s : { ...s, votes: s.votes.map((v, k) => (k === i ? j : v)) }));
  const setRisk = (i, on) => setG((s) => ({ ...s, risks: s.risks.map((v, k) => (k === i ? on : v)) }));

  const reveal = useCallback(() => {
    const s = gRef.current;
    if (!s || s.phase !== 'ask' || s.players.some((p, i) => !p.bot && s.votes[i] < 0)) return;
    const answer = s.opts.indexOf(s.q.correct);
    const votes = [...s.votes]; const risks = [...s.risks]; const bad = [];
    const players = s.players.map((p0, i) => {
      const p = { ...p0, used: [...p0.used], bag: [...p0.bag] };
      const f = fork(p, s.die);
      if (p.bot) {
        votes[i] = botHit(s.botLv || 2, s.level === 2 ? 0.12 : 0) ? answer : (answer + 1 + Math.floor(Math.random() * 2)) % 3;
        risks[i] = !!f && Math.random() < [0.3, 0.5, 0.7][(s.botLv || 2) - 1];
      }
      const ok = votes[i] === answer; const old = p.pos;
      if (f && (risks[i] || (ok && p.pos + s.die > f))) p.used.push(f);
      if (ok) p.hits++; else if (!p.bot) bad.push(p.name);
      p.pos = Math.min(36, Math.max(1, p.pos + (ok ? s.die + (risks[i] ? 2 : 0) : risks[i] ? -1 : 0)));
      p.delta = p.pos - old;
      p.loot = GATES.map((gt, j) => (old < gt && p.pos >= gt && !p.bag.includes(j) ? j : -1)).filter((j) => j >= 0);
      p.bag = p.bag.concat(p.loot);
      return p;
    });
    if (s.mode === 0) menet.valasz(votes[0] === answer, s.q.kq ? { ...kerdesBej(s.q.kq, s.opts[votes[0]]), opts: s.opts } : szovegBej('tarsas', s.q.text, s.opts, s.q.correct, s.opts[votes[0]], s.q.correct));
    const mistakes = bad.length ? [...s.mistakes, [s.q.text, s.q.correct, bad.join(', ')]] : s.mistakes;
    setG({ ...s, players, votes, risks, mistakes, phase: 'show' });
  }, [menet.valasz]);

  // billentyűzet: A/B/C vagy 1/2/3 – az első még nem szavazott játékosnak; Enter / szóköz: felfedés vagy dobás
  useEffect(() => {
    const k = (e) => {
      const s = gRef.current; if (!s || dlgRef.current || /input|select|textarea|button/i.test(e.target.tagName)) return;
      const key = e.key.toLowerCase(); const map = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 };
      if (s.phase === 'ask' && key in map) { const i = s.players.findIndex((p, j) => !p.bot && s.votes[j] < 0); if (i >= 0) vote(i, map[key]); }
      else if (e.key === 'Enter' || e.key === ' ') {
        if (s.phase === 'ask') { e.preventDefault(); reveal(); }
        else if (['ready', 'show'].includes(s.phase) && !s.players.some((p) => p.pos === 36) && !(s.mins && !s.remaining)) { e.preventDefault(); roll(); }
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [reveal, roll]);

  const home = () => { timers.current.token++; setG(null); setDlg(null); };
  const printCards = () => {
    document.body.classList.add('iv-printing');
    setTimeout(() => { window.print(); document.body.classList.remove('iv-printing'); }, 60);
  };
  useEffect(() => () => document.body.classList.remove('iv-printing'), []);

  const secs = Math.ceil(clock / 1000);
  const clockText = g ? (g.mins ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` : '∞') : '';
  const printTeams = Math.max(teams, 2);

  if (indul) return <Indul />;
  return (
    <div className="container page iv-page">
      <div ref={fs.ref} className={`iv${dark ? ' n' : ''}${g ? ' play' : ''}${g && ['ask', 'show'].includes(g.phase) ? ' asking' : ''}${fs.on ? ' iv-fs' : ''}${fs.pseudo ? ' iv-pseudo' : ''}`}>
        <header className="iv-head">
          <strong>✦ IDŐVÁNDOR</strong>
          <div className="iv-row">
            {clockText && <span className="iv-clock" aria-label="Hátralévő idő">⏱ {clockText}</span>}
            <button type="button" onClick={toggleAppTheme}>{dark ? '☀ Nappali királyság' : '☾ Éjféli királyság'}</button>
            <button type="button" onClick={() => setDlg({ kind: 'help' })}>Szabályok</button>
            <button type="button" onClick={fs.toggle}>{fs.on ? '✕ Kilépés' : '⛶ Teljes képernyő'}</button>
          </div>
        </header>
        <main className="iv-main">
          <div className="iv-left">
            <Board players={g?.players || []} dark={dark} />
            {g && <QuestionPanel g={g} />}
            <footer className="iv-foot">
              <span>⚑ Rajt &nbsp; ◆ Ereklye &nbsp; ⋯ Kockázatos rövidítés &nbsp; ♛ Cél</span>
              <span>{g ? `${g.round}. kör · ${g.mode === 2 ? `${g.kids} fő` : `${g.players.length} bábu`}` : '36 mező · 6 állomás'}</span>
            </footer>
          </div>
          <aside className="iv-side">
            {!g && (
              <>
                <div><div className="iv-tag">Történelmi társasjáték</div><h1>Kalandok a múltban</h1><div>Juss el a barlangtól a koronáig!</div></div>
                <div className="iv-modes">
                  {MODES.map((m, i) => <button key={m} type="button" className={i === mode ? 'active' : ''} onClick={() => { setMode(i); setN(i === 2 ? Math.min(6, kids) : 2); }}>{m}</button>)}
                </div>
                {mode === 0 && bots > 0 && (
                  <div>
                    <div className="iv-label">A gépi ellenfelek erőssége</div>
                    <div className="iv-modes">{BOT_LEVELS.map(([k, l, d]) => <button key={k} type="button" title={d} className={botLv === k ? 'active' : ''} onClick={() => setBotLv(k)}>{l}</button>)}</div>
                  </div>
                )}
                {mode === 2 && (
                  <label className="iv-row">Diákok száma (2–30)
                    <input type="number" min={2} max={30} value={kids} onChange={(e) => { const k = Math.min(30, Math.max(2, Math.floor(+e.target.value || 2))); setKids(k); setN((x) => Math.min(k, x, 6)); }} />
                  </label>
                )}
                <label className="iv-row">{['Gépi ellenfelek', 'Játékosok', 'Csapatok'][mode]}
                  <select style={{ width: 90 }} value={mode ? teams : bots} onChange={(e) => (mode ? setN(+e.target.value) : setBots(+e.target.value))}>
                    {(mode ? Array.from({ length: (mode === 2 ? Math.min(kids, 6) : 6) - 1 }, (_, j) => j + 2) : [0, 1, 2, 3, 4, 5]).map((i) => <option key={i} value={i}>{i}</option>)}
                  </select>
                </label>
                {mode === 2 && (
                  <div className="iv-notice">Oszd ki sorban az 1–{teams} számokat. Az azonos számú diákok alkotnak csapatot. Kivetítő és csapatonként három válaszkártya (A, B, C) kell.
                    <div className="iv-row iv-mt"><button type="button" onClick={printCards}>🖨️ A–B–C kártyák nyomtatása</button><a href="idovandor/Valaszkartyak.pdf" target="_blank" rel="noreferrer">PDF letöltése</a></div>
                  </div>
                )}
                <div className="iv-grid">
                  {Array.from({ length: mode ? teams : 1 }, (_, i) => (
                    <label key={i}>{mode === 2 ? `${i + 1}. csapat · ${teamSize(i, teams, kids)} fő` : `${i + 1}. játékos`}
                      <input type="text" maxLength={18} value={names[i] || ''} placeholder={mode === 2 ? HOUSES[i] : `Vándor ${i + 1}`} onChange={(e) => setNames((a) => { const b = [...a]; b[i] = e.target.value; return b; })} />
                    </label>
                  ))}
                </div>
                <div className="iv-grid">
                  <label>Játékidő<select value={mins} onChange={(e) => setMins(+e.target.value)}>{[5, 10, 20, 40, 0].map((t) => <option key={t} value={t}>{t ? `${t} perc` : 'Időkorlát nélkül'}</option>)}</select></label>
                  <label>Nehézség<select value={level} onChange={(e) => setLevel(+e.target.value)}>{LEVELS.map((s, i) => <option key={s} value={i}>{s}</option>)}</select></label>
                </div>
                <div>
                  <div className="iv-label">Kérdések forrása</div>
                  <div className="iv-modes iv-two">
                    <button type="button" className={src === 'sajat' ? 'active' : ''} onClick={() => setSrc('sajat')}>Idővándor kérdései</button>
                    <button type="button" className={src === 'korter' ? 'active' : ''} onClick={() => setSrc('korter')}>KorTér tananyaga</button>
                  </div>
                </div>
                {src === 'sajat' ? (
                  <details>
                    <summary>Tanári témaválasztás · {total} kérdés</summary>
                    {TOPICS.map((s, i) => <label key={s} className="iv-check"><input type="checkbox" checked={chosen[i]} onChange={(e) => setChosen((c) => c.map((v, k) => (k === i ? e.target.checked : v)))} /> {s}</label>)}
                  </details>
                ) : (
                  <details open className="iv-scope">
                    <summary>Tananyag kiválasztása · {scope.loading ? 'betöltés…' : `${total} elem`}</summary>
                    {scope.ui}
                    <p className="small">Alap: a leírásból kell felismerni a fogalmat, személyt, helyet. Haladó: a fogalomhoz kell kiválasztani a helyes magyarázatot.</p>
                  </details>
                )}
                <button type="button" className="iv-cta" onClick={() => start()} disabled={src === 'korter' && scope.loading}>Indulás →</button>
              </>
            )}
            {g && g.phase !== 'end' && <Side g={g} fork={fork} vote={vote} setRisk={setRisk} reveal={reveal} roll={roll} finish={finish} pause={() => setDlg({ kind: 'pause' })} />}
            {g && g.phase === 'end' && <Result g={g} again={() => start(g.gyors)} home={home} menet={menet} />}
          </aside>
        </main>
        {dlg && (
          <div className="iv-dlg-back" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setDlg(null)}>
            <div className="iv-dlg">
              {dlg.kind === 'help' && <Help close={() => setDlg(null)} />}
              {dlg.kind === 'msg' && <><p>{dlg.text}</p><button type="button" className="iv-cta" onClick={() => setDlg(null)}>Rendben</button></>}
              {dlg.kind === 'pause' && (
                <>
                  <h2>Szünet</h2><p>Az óra áll. A beállításokhoz visszatérve az aktuális játék elvész.</p>
                  <button type="button" className="iv-cta" onClick={() => { timers.current.last = Date.now(); setDlg(null); }}>Folytatás</button>
                  <div className="iv-row iv-mt">
                    {g && ['ready', 'show'].includes(g.phase) && <button type="button" onClick={() => { finish(); setDlg(null); }}>Eredmények</button>}
                    <button type="button" onClick={home}>Vissza a beállításokhoz</button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      {createPortal(
        <div className="iv-printcards" aria-hidden="true">
          {Array.from({ length: Math.ceil(printTeams / 3) }, (_, o) => (
            <div key={o} className="iv-sheet">
              {Array.from({ length: 9 }, (_, i) => { const t = o * 3 + 1 + Math.floor(i / 3); return t <= printTeams ? <div key={i} className="iv-pcard">{LETTERS[i % 3]}<span>Idővándor · {t}. csapat<small>TöriFlow · toriflow.hu</small></span></div> : <div key={i} />; })}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}

const ROAD = COORDS.slice(1).map((p) => p.join(',')).join(' ');

function Board({ players, dark }) {
  return (
    <div className="iv-map" style={{ backgroundImage: `url(idovandor/${dark ? 'ejjel' : 'nappal'}.webp), ${dark ? 'linear-gradient(#102342, #20556d)' : 'linear-gradient(#77b9c9, #7ba363)'}` }}>
      <svg viewBox="0 0 1536 1024" role="img" aria-label="36 mezős útvonal a barlangtól a koronáig">
        {[['#492e23', 36], ['#f5c980', 26], ['#b97d40', 5]].map(([stroke, w]) => <polyline key={stroke} stroke={stroke} strokeWidth={w} strokeLinejoin="round" fill="none" points={ROAD} />)}
        {FORKS.map((f) => {
          const [x, y] = COORDS[f]; const [u, v] = COORDS[f + 2];
          const d = `M${x} ${y} Q${(x + u) / 2} ${(y + v) / 2 + 150} ${u} ${v}`;
          return <g key={f}><path d={d} stroke="#42281a" strokeWidth="16" fill="none" /><path d={d} stroke="#ffcd55" strokeDasharray="14 9" strokeWidth="10" fill="none" /></g>;
        })}
        {COORDS.slice(1).map(([x, y], j) => {
          const i = j + 1; const gate = GATES.includes(i); const fk = FORKS.includes(i);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <ellipse cy="8" rx="40" ry="33" fill="#613d21" />
              <ellipse rx="39" ry="33" stroke="#f8d07d" strokeWidth="5" fill={gate ? '#8a3026' : fk ? '#196063' : '#ffedbd'} />
              <text textAnchor="middle" y="11" fontSize="32" fill={gate || fk ? '#fff' : '#362821'} fontWeight="800">{i}</text>
              {(gate || i === 1) && <text y="-38" fontSize="46" textAnchor="middle" stroke="#432615" strokeWidth="5" paintOrder="stroke" fill="#ffda66">{i === 1 ? '⚑' : i === 36 ? '♛' : '◆'}</text>}
            </g>
          );
        })}
        <g>
          {players.map((p, i) => {
            const same = players.filter((t) => t.pos === p.pos); const j = same.indexOf(p);
            const [x, y] = COORDS[p.pos];
            const tx = x + ((j % 3) - (Math.min(same.length, 3) - 1) / 2) * 44; const ty = y - 18 - 54 * Math.floor(j / 3);
            return (
              <g key={i} className="iv-pawn" style={{ transform: `translate(${tx}px, ${ty}px)` }}>
                <path d="M-12 -40 Q-13 -21 -24 -12 Q-24 4 0 4 Q24 4 24 -12 Q13 -21 12 -40" fill={COLORS[i]} stroke="#fff" strokeWidth="3" />
                <circle cy="-46" r="23" fill={COLORS[i]} stroke="white" strokeWidth="4" />
                <text y="-36" textAnchor="middle" fill="white" fontSize="28" fontWeight="bold">{i + 1}</text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

function QuestionPanel({ g }) {
  if (!['ask', 'show'].includes(g.phase) || !g.q) return null;
  const answer = g.phase === 'show' ? g.opts.indexOf(g.q.correct) : -1;
  return (
    <section className="iv-q">
      <div className="iv-tag">{g.q.tag}</div>
      {g.q.ask && <div className="iv-ask">{g.q.ask}</div>}
      <div className={`iv-question${g.q.long ? ' long' : ''}`}>{g.q.text}</div>
      <div className="iv-opts">
        {g.opts.map((a, i) => <div key={i} className={`iv-option${i === answer ? ' ok' : ''}`}><strong>{LETTERS[i]}</strong> {a}{i === answer ? ' ✓' : ''}</div>)}
      </div>
    </section>
  );
}

const Dot = ({ i }) => <span className="iv-dot" style={{ background: COLORS[i] }}>{i + 1}</span>;

function Side({ g, fork, vote, setRisk, reveal, roll, finish, pause }) {
  const asking = g.phase === 'ask'; const show = g.phase === 'show';
  const end = g.players.some((p) => p.pos === 36) || (g.mins && !g.remaining);
  const waiting = g.players.some((p, i) => !p.bot && g.votes[i] < 0);
  return (
    <>
      <div className="iv-row">
        <h2 className="iv-tight">{g.round || 1}. kör</h2>
        <span className={`iv-die${g.phase === 'rolling' ? ' spin' : ''}`} aria-label={`Dobás: ${g.die || 0}`}>{'⚀⚁⚂⚃⚄⚅'[(g.die || 1) - 1]}</span>
        <b>{g.die ? `${g.die} lépés` : 'Rajt'}</b>
      </div>
      {asking && <div>{g.mode === 2 ? 'Mutassátok fel egyszerre a betűket! A tanár rögzíti a tippeket.' : 'Jelöld a választ a neved mellett!'}</div>}
      {asking && g.players.some((p) => fork(p, g.die)) && <small className="iv-notice">A +2 jelölés gyorsút. Jó tippért +2, hibánál egyet vissza.</small>}
      {g.players.map((p, i) => (
        <div key={i} className="iv-score">
          <div><Dot i={i} /><strong>{p.name}</strong> <small>{p.pos}/36 · ◆ {p.bag.length}</small>
            {g.mode === 2 && asking && <><br /><small>Szóvivő: {((g.round - 1) % teamSize(i, g.n, g.kids)) + 1}. diák</small></>}
          </div>
          {asking && !p.bot ? (g.votes[i] < 0 ? (
            <div className="iv-votes">
              {LETTERS.split('').map((a, j) => <button key={a} type="button" className="iv-opt" onClick={() => vote(i, j)} aria-label={`${p.name}: ${a}`}>{a}</button>)}
              {fork(p, g.die) && <label className="iv-check"><input type="checkbox" checked={!!g.risks[i]} onChange={(e) => setRisk(i, e.target.checked)} /> +2</label>}
            </div>
          ) : <button type="button" className="iv-opt" onClick={() => vote(i, -1)}>✓ Javítás</button>)
            : show ? <strong>{LETTERS[g.votes[i]]} {p.delta > 0 ? `✓ +${p.delta}` : `✕ ${p.delta}`}{p.loot.length ? ` · ${p.loot.map((j) => RELICS[j]).join(', ')}` : ''}</strong>
              : <small>{p.hits} jó válasz</small>}
        </div>
      ))}
      {show && <div className="iv-notice">Helyes válasz<br /><strong>{g.q.correct}</strong></div>}
      {asking ? <button type="button" className="iv-cta" onClick={reveal} disabled={waiting}>Válaszok felfedése</button>
        : g.phase === 'rolling' ? <button type="button" className="iv-cta" disabled>Gurul a kocka…</button>
          : show && end ? <button type="button" className="iv-cta" onClick={finish}>Eredményhirdetés</button>
            : <button type="button" className="iv-cta" onClick={roll}>{show ? 'Következő dobás' : 'Dobás'} →</button>}
      <div className="iv-row"><button type="button" onClick={pause}>Szünet / Kilépés</button><small>{g.mins ? `${g.mins} perces játék` : 'Nincs időkorlát'}</small></div>
    </>
  );
}

function Result({ g, again, home, menet }) {
  const a = [...g.players].sort((x, y) => y.pos - x.pos || y.hits - x.hits);
  const w = a.filter((p) => p.pos === a[0].pos && p.hits === a[0].hits);
  return (
    <>
      <div className="iv-tag">Végeredmény · {g.round} kör</div>
      <h2>{g.players.length === 1 ? (a[0].pos === 36 ? 'Célba értél!' : 'Az utad véget ért') : `${w.length > 1 ? 'Holtverseny' : 'Győztes'} · ${w.map((p) => p.name).join(', ')}`}</h2>
      {a.map((p) => {
        const i = g.players.indexOf(p);
        return <div key={i} className="iv-score"><strong><Dot i={i} />{p.name}</strong> {p.pos}/36 · {p.hits}/{g.round} jó válasz<small className="iv-relics">{p.bag.map((j) => RELICS[j]).join(' · ')}</small></div>;
      })}
      {g.mode === 0 ? <MenetVege menet={menet} onUj={again} ujCim={g.gyors ? '▶ Új gyors menet' : 'Új játék'}><button type="button" className="btn" onClick={home}>Beállítások</button></MenetVege> : <>
      <button type="button" className="iv-cta" onClick={again}>Új játék</button>
      <button type="button" onClick={home}>Beállítások</button></>}
      {g.mode !== 0 && <section className="iv-q iv-review">
        <h3>Közös ismétlés</h3>
        {g.mistakes.length ? g.mistakes.map(([s, ans, who], k) => <p key={k}>{s}<br /><b>{ans}</b><br /><small>Gyakorolhatja: {who}</small></p>) : <p>Nem volt hibás játékosválasz.</p>}
      </section>}
    </>
  );
}

function Help({ close }) {
  return (
    <>
      <h2>Hogyan játsszátok?</h2>
      <p><b>1. Közös dobás.</b> Mindenki ugyanazt a kérdést kapja. Helyes válasszal a dobott értéket léped, hibával maradsz. A bábuk az 1-es mezőről indulnak.</p>
      <p><b>2. Titkos választás.</b> Egy gépen felváltva kattintsatok (vagy nyomjátok meg az A, B, C billentyűt). Osztályban mindenki előbb írja le a saját tippjét, majd egyeztessetek. A szóvivők egyszerre mutassanak A, B vagy C kártyát. A tanár rögzíti a válaszokat. A csapatban a tagok ülésrendben kapnak sorszámot, a szóvivő körönként vált.</p>
      <p><b>3. Elágazás.</b> Ha a 8., 20. vagy 32. mezőt elérnéd vagy onnan indulsz, a gyorsút jó válasszal két extra lépést ad, hibánál egyet visszalépsz. Minden elágazás egyszer használható csapatonként.</p>
      <p><b>4. Győzelem.</b> Minden hatodik mező elérésekor ereklyét kapsz. Aki először eléri a 36-ot, nyer. Ha lejár az idő, az aktuális kérdést még befejezitek. A távolság dönt, egyezéskor a több jó válasz, végül közös győzelem. Egyedül a cél az időn belüli beérkezés.</p>
      <p>A kérdések az Idővándor saját bankjából vagy a KorTér tananyagából jönnek; a kiválasztott készlet elfogyása után újrakeverednek. A tábla a KorTér világos / sötét módját követi.</p>
      <button type="button" className="iv-cta" onClick={close}>Vissza</button>
    </>
  );
}
