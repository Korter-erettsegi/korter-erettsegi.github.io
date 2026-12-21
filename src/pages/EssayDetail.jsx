import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { loadEsszek, ESSAY_KINDS, LEVELS, normalize, wordCount, essayLimit } from '../data.js';
import { useAsync } from '../useAsync.js';
import EraDesk, { eraFor } from '../EraDesk.jsx';
import { useHero } from '../hero.jsx';
import { EssaySources, EssaySourceKeys } from '../ValogatottForrasok.jsx';

const GLOSS = [
  ['ido', 'Idő (évszámok)'],
  ['ter', 'Tér (helyszínek)'],
  ['altalanos', 'Általános fogalmak'],
  ['konkret', 'Konkrét fogalmak'],
  ['szemelyek', 'Személyek'],
];

const MARK_HELP = {
  T: 'Tájékozódás térben és időben',
  F: 'Forráshasználat',
  E: 'Eseménytörténeti ismeret',
  K: 'Kapcsolódás, összehasonlítás',
};

// Egyszerű ellenőrzés: szerepel-e a fogalom (vagy töve) a szövegben.
function usedIn(text, term) {
  const t = normalize(text);
  return normalize(term)
    .split(/[\s/,()–-]+/)
    .filter((w) => w.length >= 3)
    .slice(0, 2)
    .some((w) => t.includes(w.length > 5 ? w.slice(0, w.length - 2) : w));
}

function Timer() {
  const [start, setStart] = useState(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!start) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [start]);
  const secs = start ? Math.floor((now - start) / 1000) : 0;
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return (
    <span className="row gap center-v">
      <span className="timer">⏱ {mm}:{ss}</span>
      {!start
        ? <button className="btn btn-sm" onClick={() => { setStart(Date.now()); setNow(Date.now()); }}>Indítás</button>
        : <button className="btn btn-sm" onClick={() => setStart(null)}>Nullázás</button>}
    </span>
  );
}

function Glossary({ e, text }) {
  return (
    <div className="glossary">
      {GLOSS.map(([k, label]) =>
        e.glossary?.[k]?.length ? (
          <div key={k}>
            <div className="eyebrow">{label}</div>
            <ul>
              {e.glossary[k].map((g) => {
                const ok = text && usedIn(text, g.term);
                return (
                  <li key={g.term} className={ok ? 'used' : ''}>
                    <span className="tick">{ok ? '✓' : '○'}</span>
                    <b>{g.term}</b> <span className="muted">– {g.hint}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null
      )}
    </div>
  );
}

function Key({ e }) {
  const Row = ({ r }) => (
    <li>
      <span className="badge">{r.label}</span>{' '}
      {r.what || (
        <>
          <div><b>Tényrögzítés:</b> {r.fact}</div>
          {r.statement && <div><b>Megállapítás:</b> {r.statement}</div>}
        </>
      )}
    </li>
  );
  return (
    <div className="key">
      <h3>Feladatmegértés</h3>
      <p>{e.fm}</p>
      <h3>Tájékozódás térben és időben</h3>
      <ul className="key-list">{e.T.map((r) => <Row key={r.label} r={r} />)}</ul>
      <EssaySourceKeys essay={e} />
      <h3>Eseménytörténeti ismeretek</h3>
      <ul className="key-list">{e.E.map((r) => <Row key={r.label} r={r} />)}</ul>
    </div>
  );
}

function Sample({ e }) {
  const [marks, setMarks] = useState(true);
  const paras = useMemo(() => {
    const out = [];
    e.essay.forEach((s, i) => {
      if (i === 0 || s.para) out.push([]);
      out[out.length - 1].push(s);
    });
    return out;
  }, [e]);
  return (
    <div>
      <label className="check">
        <input type="checkbox" checked={marks} onChange={(ev) => setMarks(ev.target.checked)} /> Pontozás jelölése
      </label>
      {marks && (
        <p className="muted small">
          A jelölés mutatja, melyik mondat melyik szempont pontját hozza.{' '}
          <span className="hl hl-1">sárga</span> = tényrögzítés, <span className="hl hl-2">zöld</span> = megállapítás (összefüggés).{' '}
          {Object.entries(MARK_HELP).map(([k, v]) => `${k} = ${v}`).join(' · ')}
        </p>
      )}
      <div className="sample">
        {paras.map((p, i) => (
          <p key={i}>
            {p.map((s, j) => (
              <span key={j} className={marks && s.tick ? `hl hl-${s.tick}` : ''}>
                {s.text}
                {marks && s.marks.length > 0 && <sup className="mark">{s.marks.join(', ')}</sup>}{' '}
              </span>
            ))}
          </p>
        ))}
      </div>
      <div className="muted small">{wordCount(e.essay.map((s) => s.text).join(' '))} szó{(() => { const l = essayLimit(e.level, e.kind); return l ? ` (előírás: ${l[0]}–${l[1]} szó)` : ''; })()}</div>
    </div>
  );
}

function HeroClaim({ e, wc }) {
  const hero = useHero();
  const key = `kortar-essay-claim-${e.id}`;
  const [claimed, setClaimed] = useState(() => { try { return !!localStorage.getItem(key); } catch { return false; } });
  if (!hero?.avatar) return null;
  const need = essayLimit(e.level, e.kind)?.[0] ?? (e.kind === 'rovid' ? 100 : 210);
  if (claimed) return <div className="tip">✔ Ezért az esszéért már megkaptad az aranyat. Mutasd meg a tanárodnak is!</div>;
  return (
    <div className="claim">
      <span>{wc < need ? `Még ${need - wc} szó, és a hősöd jutalmat kap ✍️` : 'Kész az esszéd? A hősöd jutalmat kap érte!'}</span>
      <button className="btn btn-primary btn-sm" disabled={wc < need} title={`Legalább ${need} szó kell (a vizsgán előírt minimum).`} onClick={async () => {
        const r = await hero.reward(e.kind === 'rovid' ? 5 : 10, 'essze', 'forras');
        if (r) { try { localStorage.setItem(key, '1'); } catch { /* nincs tárhely */ } setClaimed(true); }
      }}>Kész vagyok 🪙</button>
    </div>
  );
}

// Terjedelemjelző: a vizsgaleírás szerinti min–max szószám, kb. 8 szó = 1 sor a vizsgalapon
function WordMeter({ e, wc }) {
  const lim = essayLimit(e.level, e.kind);
  if (!lim) return <span>{wc} szó</span>;
  const [lo, hi] = lim;
  const st = wc === 0 ? '' : wc < lo ? 'low' : wc > hi ? 'high' : 'ok';
  const msg = wc === 0 ? '' : wc < lo ? `még legalább ${lo - wc} szó` : wc > hi ? `${wc - hi} szóval túl hosszú` : 'megfelelő terjedelem ✓';
  const pct = Math.min(100, Math.round((wc / hi) * 100));
  return (
    <span className={`wordmeter ${st}`} title={`Előírt terjedelem: ${lo}–${hi} szó (kb. ${Math.round(lo / 8)}–${Math.round(hi / 8)} sor)`}>
      <b>{wc}</b> / {lo}–{hi} szó{msg && <> · {msg}</>}
      <i className="wordmeter-bar"><i style={{ width: `${pct}%` }} /><i className="wordmeter-lo" style={{ left: `${Math.round((lo / hi) * 100)}%` }} /></i>
    </span>
  );
}

function Writer({ e, text, setText, showGloss, setShowGloss }) {
  const wc = wordCount(text);
  return (
    <div className="writer">
      <div className="row space center-v wrap gap">
        <label className="check">
          <input type="checkbox" checked={showGloss} onChange={(ev) => setShowGloss(ev.target.checked)} /> Szószedet mutatása
          (kikapcsolva: vizsgakörülmények)
        </label>
        <Timer />
      </div>
      <div className={showGloss ? 'writer-grid' : ''}>
        <div>
          <textarea
            className="input essay-input"
            placeholder="Ide írd az esszédet… A szöveg automatikusan mentődik ezen az eszközön."
            value={text}
            onChange={(ev) => setText(ev.target.value)}
          />
          <div className="row space muted small">
            <WordMeter e={e} wc={wc} />
            <span className="row gap">
              <button className="btn btn-sm" onClick={() => navigator.clipboard?.writeText(text)}>Másolás</button>
              <button className="btn btn-sm" onClick={() => { if (confirm('Biztosan törlöd a szöveget?')) setText(''); }}>Törlés</button>
            </span>
          </div>
        </div>
        {showGloss && <Glossary e={e} text={text} />}
      </div>
      <HeroClaim e={e} wc={wc} />
      {e.intro_tip && <div className="tip"><b>Bevezetés:</b> {e.intro_tip}</div>}
      {e.closing_tip && <div className="tip"><b>Befejezés:</b> {e.closing_tip}</div>}
    </div>
  );
}

const TABS = [
  ['iras', 'Írás'],
  ['forrasok', 'Források'],
  ['szoszedet', 'Szószedet'],
  ['kulcs', 'Javítókulcs'],
  ['minta', 'Mintaesszé'],
];

export default function EssayDetail() {
  const { id } = useParams();
  return <EssayPage key={id} id={id} />;
}

function EssayPage({ id }) {
  const ess = useAsync(loadEsszek, []);
  const e = ess.data?.find((x) => x.id === id);
  const [tab, setTab] = useState('iras');
  const [showGloss, setShowGloss] = useState(true);
  const storeKey = `kortar-essay-${id}`;
  const [text, setText] = useState(() => {
    try { return localStorage.getItem(storeKey) || ''; } catch { return ''; }
  });
  const saveTimer = useRef();
  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try { localStorage.setItem(storeKey, text); } catch { /* nincs tárhely */ }
    }, 400);
  }, [text, storeKey]);

  const insert = (s) => setText((x) => (x.trim() ? `${x.trimEnd()}\n\n${s}` : s));

  if (ess.loading) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  if (!e) return <div className="container page"><h1>Nincs ilyen feladat</h1><Link to="/esszemuhely">Vissza</Link></div>;

  return (
    <div className="container page">
      <EraDesk era={eraFor({ scope: e.scope, text: `${e.title} ${e.tema || ''} ${e.tk || ''} ${e.task || ''}` })}>
      <p><Link to="/esszemuhely">← Esszéműhely</Link></p>
      <div className="badges">
        <span className="badge">{e.code}</span>
        <span className="badge">{ESSAY_KINDS[e.kind]}</span>
        <span className={`badge lvl-${e.level}`}>{LEVELS[e.level]}</span>
        <span className="badge">{e.scope}</span>
        <span className="badge">{e.period}</span>
      </div>
      <h1>{e.title}</h1>
      <div className="task-box">
        <div className="eyebrow">Feladat · {e.tema}</div>
        <p className="task">{e.task}</p>
      </div>

      <div className="tabs">
        {TABS.map(([k, v]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{v}</button>
        ))}
      </div>

      {tab === 'iras' && (
        <>
          <details className="mb" open>
            <summary>Források</summary>
            <EssaySources essay={e} onInsert={insert} />
          </details>
          <Writer e={e} text={text} setText={setText} showGloss={showGloss} setShowGloss={setShowGloss} />
        </>
      )}
      {tab === 'forrasok' && <EssaySources essay={e} onInsert={insert} />}
      {tab === 'szoszedet' && <Glossary e={e} text={text} />}
      {tab === 'kulcs' && <Key e={e} />}
      {tab === 'minta' && <Sample e={e} />}
      </EraDesk>
    </div>
  );
}
