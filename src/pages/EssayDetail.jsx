import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { loadEsszek, ESSAY_KINDS, LEVELS, normalize, wordCount, essayLimit } from '../data.js';
import { useAsync } from '../useAsync.js';
import EraDesk, { eraFor } from '../EraDesk.jsx';
import { useHero } from '../hero.jsx';
import { EssaySources, EssaySourceKeys, useEssaySourceKeys } from '../ValogatottForrasok.jsx';

// ---------- Értékelési szempontok (a 2024-től érvényes javítási-értékelési útmutató betűjelei) ----------
const CRIT = {
  T: { name: 'Tájékozódás térben és időben', hint: 'évszámok, helyszínek, időrend' },
  E: { name: 'Történelmi gondolkodás és ismeretek', hint: 'események, folyamatok, okok és következmények' },
  F: { name: 'Ismeretszerzés, forráshasználat', hint: 'a forrásból kiolvasott tény és a hozzá fűzött megállapítás' },
  K: { name: 'Kommunikáció, szaknyelv', hint: 'szakszerű fogalomhasználat, összefüggő szöveg' },
};
const CRIT_KEYS = ['T', 'E', 'F', 'K'];

const PALETTE = [
  ['vilagoskek', 'Világoskék', '#bfe0ff'],
  ['egkek', 'Égkék', '#93c5f4'],
  ['turkiz', 'Türkiz', '#aeeae4'],
  ['mentazold', 'Mentazöld', '#c2efd4'],
  ['citrom', 'Citromzöld', '#e2f3a4'],
  ['napsarga', 'Napsárga', '#ffe98a'],
  ['barack', 'Barack', '#ffd6a5'],
  ['lazac', 'Lazac', '#ffc4b3'],
  ['rozsa', 'Rózsa', '#ffc6df'],
  ['levendula', 'Levendula', '#dcd0ff'],
];
const PAL = Object.fromEntries(PALETTE.map(([k, n, c]) => [k, { n, c }]));
const DEFAULT_COLORS = { T: 'vilagoskek', E: 'levendula', F: 'mentazold', K: 'lazac' };
const COLOR_KEY = 'kortar-essay-colors';
const PREVIEW = {
  T: '1867-ben Bécsben és Pesten megszületett a kiegyezés.',
  E: 'A kiegyezés után gyors gazdasági fejlődés indult.',
  F: 'A forrás szerint a közös ügyeket delegációk intézték.',
  K: 'A dualizmus két egyenrangú állam szövetsége volt.',
};

function useColors() {
  const [cols, setCols] = useState(() => {
    try { return { ...DEFAULT_COLORS, ...JSON.parse(localStorage.getItem(COLOR_KEY) || '{}') }; } catch { return { ...DEFAULT_COLORS }; }
  });
  const save = (next) => { setCols(next); try { localStorage.setItem(COLOR_KEY, JSON.stringify(next)); } catch { /* nincs tárhely */ } };
  return [cols, save];
}
const colorOf = (cols, k) => (PAL[cols[k]] || PAL[DEFAULT_COLORS[k]]).c;
const cssVars = (cols) => Object.fromEntries(CRIT_KEYS.map((k) => [`--c-${k}`, colorOf(cols, k)]));

// ---------- segédek ----------
const GLOSS = [
  ['ido', 'Idő (évszámok)'],
  ['ter', 'Tér (helyszínek)'],
  ['altalanos', 'Általános fogalmak'],
  ['konkret', 'Konkrét fogalmak'],
  ['szemelyek', 'Személyek'],
];

// Egyszerű ellenőrzés: szerepel-e a fogalom (vagy töve) a szövegben.
function usedIn(text, term) {
  const t = normalize(text);
  return normalize(term)
    .split(/[\s/,()–-]+/)
    .filter((w) => w.length >= 3)
    .slice(0, 2)
    .some((w) => t.includes(w.length > 5 ? w.slice(0, w.length - 2) : w));
}

function useStored(key, init) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); return s == null ? init : JSON.parse(s); } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* nincs tárhely */ } }, [key, v]);
  return [v, setV];
}

const SUGGESTED_MIN = { rovid: 25, hosszu: 40, komplex: 55 };

function Timer({ kind, exam }) {
  const [start, setStart] = useState(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!start) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [start]);
  const limit = (SUGGESTED_MIN[kind] || 40) * 60;
  const secs = start ? Math.floor((now - start) / 1000) : 0;
  const shown = exam ? Math.max(0, limit - secs) : secs;
  const mm = String(Math.floor(shown / 60)).padStart(2, '0');
  const ss = String(shown % 60).padStart(2, '0');
  const late = exam && start && secs > limit;
  return (
    <span className="row gap center-v">
      <span className={`timer${late ? ' late' : ''}`} title={exam ? `Javasolt időkeret: ${SUGGESTED_MIN[kind] || 40} perc (nem hivatalos, saját időbeosztásodhoz)` : 'Stopper'}>
        ⏱ {mm}:{ss}{exam && !start ? ` (${SUGGESTED_MIN[kind] || 40} perc)` : ''}{late ? ' – lejárt' : ''}
      </span>
      {!start
        ? <button className="btn btn-sm" onClick={() => { setStart(Date.now()); setNow(Date.now()); }}>Indítás</button>
        : <button className="btn btn-sm" onClick={() => setStart(null)}>Nullázás</button>}
    </span>
  );
}

function Glossary({ e, text, compact }) {
  return (
    <div className={`glossary${compact ? ' compact' : ''}`}>
      {GLOSS.map(([k, label]) =>
        e.glossary?.[k]?.length ? (
          <div key={k}>
            <div className="eyebrow">{label}</div>
            <ul>
              {e.glossary[k].map((g) => {
                const ok = text && usedIn(text, g.term);
                return (
                  <li key={g.term} className={ok ? 'used' : ''} title={g.hint}>
                    <span className="tick">{ok ? '✓' : '○'}</span>
                    <b>{g.term}</b>{!compact && <span className="muted"> – {g.hint}</span>}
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
      <h3>Történelmi gondolkodás és ismeretek</h3>
      <ul className="key-list">{e.E.map((r) => <Row key={r.label} r={r} />)}</ul>
      <h3>Kommunikáció, szaknyelv</h3>
      <p className="small">Szakszerű általános és konkrét fogalomhasználat (lásd a Szószedetet), valamint logikusan felépített, mondatokból álló, bekezdésekre tagolt szöveg.</p>
    </div>
  );
}

// ---------- magyarázat: miért ér pontot egy mondat ----------
function explainMark(e, label, tick, src) {
  const L = label[0];
  if (L === 'T') {
    const r = e.T.find((x) => x.label === label) || e.T[0];
    return { why: 'Időben és/vagy térben elhelyezi az eseményt (évszám, korszak, helyszín).', key: r?.what || r?.fact };
  }
  if (L === 'E') {
    const r = e.E.find((x) => x.label === label);
    if (tick === 2) return { why: 'Összefüggést, okot vagy következményt fogalmaz meg, ezért megállapítás.', key: r?.statement, other: r?.fact && `Hozzá tartozó tényrögzítés: ${r.fact}` };
    return { why: 'Pontos tényt rögzít: ki, mi, mikor, hol történt.', key: r?.fact, other: r?.statement && `Erre épülhet a megállapítás: ${r.statement}` };
  }
  if (L === 'F') {
    const i = parseInt(label.slice(1), 10) - 1;
    const k = src.keys[i];
    const t = src.titles[i];
    return {
      why: tick === 2 ? 'A forrásból kiolvasott információhoz következtetést fűz, ezért megállapítás.' : 'A forrásból kiolvasható információt rögzít (forráshasználat).',
      key: k ? (tick === 2 ? k[1] : k[0]) : null,
      other: t ? `Forrás: ${t}` : null,
    };
  }
  if (L === 'K') return { why: 'Szakszerűen használja a téma általános és konkrét fogalmait.', key: null };
  return { why: '', key: null };
}

function Explain({ e, sel, src }) {
  if (!sel) return <p className="small muted">Kattints a mintaesszé egy kiemelt mondatára: itt látod, melyik szempontra és miért kap pontot.</p>;
  return (
    <div className="ew-explain" aria-live="polite">
      <div className="eyebrow">Miért ér pontot?</div>
      <blockquote>{sel.text}</blockquote>
      {sel.marks.map((m) => {
        const x = explainMark(e, m, sel.tick, src);
        const L = m[0];
        return (
          <div key={m} className="ew-ex-row">
            <div><span className="ew-chip" style={{ background: `var(--c-${L})` }}>{m}</span> <b>{CRIT[L]?.name}</b>{L !== 'T' && L !== 'K' && <span className="muted small"> · {sel.tick === 2 ? 'megállapítás' : 'tényrögzítés'}</span>}</div>
            <div className="small">{x.why}</div>
            {x.key && <div className="small ew-key"><b>A javítókulcs szerint:</b> {x.key}</div>}
            {x.other && <div className="small muted">{x.other}</div>}
          </div>
        );
      })}
    </div>
  );
}

// ---------- jelölt mintaesszé ----------
function paragraphs(essay) {
  const out = [];
  essay.forEach((s, i) => {
    if (i === 0 || s.para) out.push([]);
    out[out.length - 1].push(s);
  });
  return out;
}

function SampleText({ e, marks, filter, sel, onPick }) {
  const paras = useMemo(() => paragraphs(e.essay), [e]);
  return (
    <div className="sample">
      {paras.map((p, i) => (
        <p key={i}>
          {p.map((s, j) => {
            const crits = [...new Set(s.marks.map((m) => m[0]))];
            const c = filter ? (crits.includes(filter) ? filter : null) : crits[0];
            const on = marks && c;
            const shownMarks = filter ? s.marks.filter((m) => m[0] === filter) : s.marks;
            return (
              <span
                key={j}
                className={on ? `ew-hl t${s.tick}${sel === s ? ' sel' : ''}` : (marks && filter && crits.length ? 'ew-dim' : '')}
                style={on ? { '--c': `var(--c-${c})` } : undefined}
                role={on ? 'button' : undefined}
                tabIndex={on ? 0 : undefined}
                onClick={on ? () => onPick(s) : undefined}
                onKeyDown={on ? (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onPick(s); } } : undefined}
              >
                {s.text}
                {on && shownMarks.length > 0 && <sup className="mark">{shownMarks.join(', ')}</sup>}{' '}
              </span>
            );
          })}
        </p>
      ))}
      <div className="muted small">{wordCount(e.essay.map((s) => s.text).join(' '))} szó{(() => { const l = essayLimit(e.level, e.kind); return l ? ` (előírás: ${l[0]}–${l[1]} szó)` : ''; })()}</div>
    </div>
  );
}

// ---------- jobb oldali panel: értékelési szempontok ----------
function ColorSettings({ cols, setCols }) {
  return (
    <details className="ew-colors">
      <summary>🎨 Színek beállítása</summary>
      {CRIT_KEYS.map((k) => (
        <div key={k} className="ew-color-row">
          <div className="row space center-v gap">
            <span><span className="ew-chip" style={{ background: colorOf(cols, k) }}>{k}</span> <span className="small">{CRIT[k].name}</span></span>
            <select className="input ew-sel" aria-label={`${k} színe`} value={cols[k]} onChange={(ev) => setCols({ ...cols, [k]: ev.target.value })}>
              {PALETTE.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
          </div>
          <div className="ew-preview"><span className="ew-hl t1" style={{ '--c': colorOf(cols, k) }}>{PREVIEW[k]}</span></div>
        </div>
      ))}
      <button className="btn btn-sm" onClick={() => setCols({ ...DEFAULT_COLORS })}>↺ Alapértelmezett színek visszaállítása</button>
    </details>
  );
}

function Criteria({ e, marks, setMarks, filter, setFilter, cols, setCols, sel, src }) {
  const counts = useMemo(() => {
    const c = { T: 0, E: 0, F: 0, K: 0 };
    e.essay.forEach((s) => new Set(s.marks.map((m) => m[0])).forEach((L) => { if (L in c) c[L] += 1; }));
    return c;
  }, [e]);
  return (
    <>
      <div className="row space center-v">
        <h3 className="ew-side-h">Értékelési szempontok</h3>
      </div>
      <label className="check">
        <input type="checkbox" checked={marks} onChange={(ev) => setMarks(ev.target.checked)} /> Pontozási jelölések
      </label>
      {sel && <Explain e={e} sel={sel} src={src} />}
      <ul className="ew-legend">
        <li className="ew-fm" title={e.fm}>
          <span className="ew-chip neutral">✓</span>
          <span><b>Feladatmegértés</b><br /><span className="small muted">Az esszé egésze a feladatról szól (nincs külön betűjele, nem mondathoz kötött).</span></span>
        </li>
        {CRIT_KEYS.map((k) => (
          <li key={k}>
            <button className={`ew-crit${filter === k ? ' on' : ''}`} onClick={() => setFilter(filter === k ? '' : k)} aria-pressed={filter === k} disabled={!counts[k]}>
              <span className="ew-chip" style={{ background: `var(--c-${k})` }}>{k}</span>
              <span><b>{CRIT[k].name}</b><br /><span className="small muted">{CRIT[k].hint}{counts[k] ? ` · ${counts[k]} mondat` : ' · ebben az esszében nincs külön jelölve'}</span></span>
            </button>
          </li>
        ))}
      </ul>
      {filter && <button className="btn btn-sm" onClick={() => setFilter('')}>Minden szempont mutatása</button>}
      <div className="ew-kinds small">
        <div><span className="ew-hl t1" style={{ '--c': 'var(--c-E)' }}>Tényrögzítés</span> = kitöltött kiemelés: ki, mi, mikor, hol.</div>
        <div><span className="ew-hl t2" style={{ '--c': 'var(--c-E)' }}>Megállapítás</span> = kiemelés + vastag aláhúzás: ok, következmény, összefüggés.</div>
      </div>
      {!sel && <Explain e={e} sel={sel} src={src} />}
      <ColorSettings cols={cols} setCols={setCols} />
    </>
  );
}

// ---------- írás ----------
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

function Writer({ e, text, setText, saved, exam, split, setSplit, insert, onFinish }) {
  const wc = wordCount(text);
  const area = (
    <div>
      <textarea
        className="input essay-input"
        placeholder="Ide írd az esszédet… A szöveg automatikusan mentődik ezen az eszközön."
        value={text}
        onChange={(ev) => setText(ev.target.value)}
        spellCheck
      />
      <div className="row space muted small wrap gap">
        <WordMeter e={e} wc={wc} />
        <span className="row gap center-v">
          {saved && <span className="ew-saved" title="Automatikus mentés ezen az eszközön">💾 Mentve {saved}</span>}
          <button className="btn btn-sm" onClick={() => navigator.clipboard?.writeText(text)}>Másolás</button>
          <button className="btn btn-sm" onClick={() => { if (confirm('Biztosan törlöd a szöveget?')) setText(''); }}>Törlés</button>
        </span>
      </div>
    </div>
  );
  return (
    <div className="writer">
      <div className="row space center-v wrap gap">
        <label className="check">
          <input type="checkbox" checked={split} onChange={(ev) => setSplit(ev.target.checked)} /> Források a szöveg mellett
        </label>
        <Timer kind={e.kind} exam={exam} />
      </div>
      {split ? (
        <div className="ew-split">
          <div className="ew-split-src"><EssaySources essay={e} onInsert={exam ? null : insert} hideKeys={exam} /></div>
          {area}
        </div>
      ) : area}
      {exam
        ? <div className="row gap mt"><button className="btn btn-primary" onClick={onFinish}>Befejeztem → önellenőrzés</button></div>
        : <HeroClaim e={e} wc={wc} />}
      {!exam && e.intro_tip && <div className="tip"><b>Bevezetés:</b> {e.intro_tip}</div>}
      {!exam && e.closing_tip && <div className="tip"><b>Befejezés:</b> {e.closing_tip}</div>}
    </div>
  );
}

// ---------- vázlat ----------
function Outline({ plan, setPlan, e }) {
  const set = (k, v) => setPlan({ ...plan, [k]: v });
  const pts = plan.points?.length ? plan.points : ['', '', '', ''];
  return (
    <div className="ew-outline">
      <p className="small muted">Írás előtt 3–5 perc vázlat: a bevezetés kerete (idő, hely, téma), a tárgyalás fő gondolatai bekezdésenként, és egy összegző befejezés. A vázlat ezen az eszközön mentődik, és írás közben is látod a jobb oldalon.</p>
      <label htmlFor="ol-b">Bevezetés: idő, helyszín, a téma kerete</label>
      <textarea id="ol-b" className="input" rows={2} value={plan.intro || ''} onChange={(ev) => set('intro', ev.target.value)} placeholder="Pl. 1867, Bécs–Pest; a kiegyezés megszületése…" />
      <label>Tárgyalás: bekezdésenként egy fő gondolat (tény → megállapítás)</label>
      {pts.map((p, i) => (
        <div key={i} className="row gap center-v">
          <span className="badge">{i + 1}.</span>
          <input className="input grow" value={p} aria-label={`${i + 1}. pont`} onChange={(ev) => { const n = [...pts]; n[i] = ev.target.value; set('points', n); }} placeholder={i === 0 ? 'Pl. előzmények, okok' : i === 1 ? 'Pl. a forrás alapján…' : ''} />
        </div>
      ))}
      {pts.length < 7 && <button className="btn btn-sm" onClick={() => set('points', [...pts, ''])}>+ pont</button>}
      <label htmlFor="ol-z">Befejezés: összegzés, jelentőség</label>
      <textarea id="ol-z" className="input" rows={2} value={plan.close || ''} onChange={(ev) => set('close', ev.target.value)} />
      {e.kind === 'komplex' && <div className="tip">Korszakokon átívelő esszénél a bekezdések időrendben haladjanak (kronologikus szerkesztés, T3), és minden szakaszban legyen évszám és helyszín.</div>}
    </div>
  );
}

function OutlineMini({ plan }) {
  const pts = (plan.points || []).filter((p) => p.trim());
  if (!plan.intro && !pts.length && !plan.close) return <p className="small muted">Még nincs vázlatod. A Vázlat fülön készíthetsz egyet.</p>;
  return (
    <ol className="ew-plan-mini small">
      {plan.intro && <li><b>Bevezetés:</b> {plan.intro}</li>}
      {pts.map((p, i) => <li key={i}>{p}</li>)}
      {plan.close && <li><b>Befejezés:</b> {plan.close}</li>}
    </ol>
  );
}

// ---------- önellenőrzés ----------
function SelfCheck({ e, text, checks, setChecks, src }) {
  const lim = essayLimit(e.level, e.kind);
  const wc = wordCount(text);
  const terms = GLOSS.flatMap(([k]) => (e.glossary?.[k] || []).map((g) => g.term));
  const usedTerms = terms.filter((t) => text && usedIn(text, t));
  const items = [
    ['fm', 'Feladatmegértés', 'Az esszém végig a feladatról szól, minden kérdésére válaszoltam.'],
    ...e.T.map((r) => [`t-${r.label}`, r.label, r.what || r.fact]),
    ...e.E.flatMap((r) => [[`e-${r.label}-1`, `${r.label} tény`, r.fact], ...(r.statement ? [[`e-${r.label}-2`, `${r.label} megállapítás`, r.statement]] : [])]),
    ...src.keys.flatMap((k, i) => (k ? [[`f-${i}-1`, `F${i + 1} tény`, k[0]], [`f-${i}-2`, `F${i + 1} megállapítás`, k[1]]] : [])),
    ['k3', 'Szövegalkotás', 'Bevezetés, bekezdésekre tagolt tárgyalás és befejezés; teljes mondatok.'],
  ];
  const done = items.filter(([id]) => checks[id]).length;
  const lenOk = lim ? wc >= lim[0] && wc <= lim[1] : wc > 0;
  return (
    <div className="ew-self">
      <p className="small muted">Olvasd át a saját esszédet, és pipáld ki, amit valóban leírtál. A javítókulcs elemei mellett más helyes tény és megállapítás is elfogadható. Forrásból nem kell mindet felhasználni.</p>
      <div className="ew-self-auto">
        <div className={lenOk ? 'ok' : 'bad'}>{lenOk ? '✓' : '✗'} Terjedelem: {wc} szó{lim ? ` (előírás ${lim[0]}–${lim[1]})` : ''}</div>
        <div className={usedTerms.length >= Math.min(4, terms.length) ? 'ok' : 'bad'}>{usedTerms.length >= Math.min(4, terms.length) ? '✓' : '✗'} Fogalomhasználat: {usedTerms.length} / {terms.length} szószedet-fogalom szerepel</div>
      </div>
      <ul className="ew-self-list">
        {items.map(([id, label, txt]) => (
          <li key={id}>
            <label>
              <input type="checkbox" checked={!!checks[id]} onChange={(ev) => setChecks({ ...checks, [id]: ev.target.checked })} />
              <span className="ew-chip" style={{ background: /^[tefk]/.test(id) && id !== 'fm' ? `var(--c-${id[0].toUpperCase()})` : undefined }}>{label}</span>
              <span className="small">{txt}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="ew-self-sum">
        <b>{done} / {items.length}</b> elem kipipálva ({Math.round((done / items.length) * 100)}%)
        <i className="wordmeter-bar"><i style={{ width: `${Math.round((done / items.length) * 100)}%` }} /></i>
        <button className="btn btn-sm" onClick={() => setChecks({})}>Pipák törlése</button>
      </div>
    </div>
  );
}

// ---------- összehasonlítás ----------
function Compare({ e, text, marks, filter, sel, onPick }) {
  const wc = wordCount(text);
  return (
    <div className="ew-compare">
      <div>
        <h3>Saját esszéd</h3>
        {text.trim()
          ? <div className="sample own">{text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}<div className="muted small"><WordMeter e={e} wc={wc} /></div></div>
          : <p className="muted">Még nem írtál semmit. Az Írás fülön kezdheted.</p>}
      </div>
      <div>
        <h3>Mintaesszé</h3>
        <SampleText e={e} marks={marks} filter={filter} sel={sel} onPick={onPick} />
      </div>
    </div>
  );
}

const TABS = [
  ['iras', 'Írás'],
  ['vazlat', 'Vázlat'],
  ['forrasok', 'Források'],
  ['szoszedet', 'Szószedet'],
  ['kulcs', 'Javítókulcs'],
  ['minta', 'Mintaesszé'],
  ['osszevet', 'Összevetés'],
  ['onell', 'Önellenőrzés'],
];
const EXAM_TABS = ['iras', 'vazlat', 'forrasok'];

export default function EssayDetail() {
  const { id } = useParams();
  return <EssayPage key={id} id={id} />;
}

function EssayPage({ id }) {
  const ess = useAsync(loadEsszek, []);
  const e = ess.data?.find((x) => x.id === id);
  if (ess.loading) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  if (!e) return <div className="container page"><h1>Nincs ilyen feladat</h1><Link to="/esszemuhely">Vissza</Link></div>;
  return <Workshop e={e} />;
}

function Workshop({ e }) {
  const id = e.id;
  const [tab, setTab] = useState('iras');
  const [mode, setMode] = useStored('kortar-essay-mode', 'gyakorlo');
  const exam = mode === 'vizsga';
  const [split, setSplit] = useStored('kortar-essay-split', false);
  const [marks, setMarks] = useState(true);
  const [filter, setFilter] = useState('');
  const [sel, setSel] = useState(null);
  const [cols, setCols] = useColors();
  const [plan, setPlan] = useStored(`kortar-essay-plan-${id}`, {});
  const [checks, setChecks] = useStored(`kortar-essay-check-${id}`, {});
  const src = useEssaySourceKeys(e);

  const storeKey = `kortar-essay-${id}`;
  const [text, setText] = useState(() => {
    try { return localStorage.getItem(storeKey) || ''; } catch { return ''; }
  });
  const [saved, setSaved] = useState('');
  const saveTimer = useRef();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try { localStorage.setItem(storeKey, text); setSaved(new Date().toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })); } catch { /* nincs tárhely */ }
    }, 400);
    return () => clearTimeout(saveTimer.current);
  }, [text, storeKey]);

  const insert = (s) => setText((x) => (x.trim() ? `${x.trimEnd()}\n\n${s}` : s));
  const tabs = exam ? TABS.filter(([k]) => EXAM_TABS.includes(k)) : TABS;
  const goTab = (k) => { setTab(k); };
  useEffect(() => { if (exam && !EXAM_TABS.includes(tab)) setTab('iras'); }, [exam, tab]);

  const pick = (s) => setSel((x) => (x === s ? null : s));
  const markTabs = ['minta', 'osszevet', 'kulcs', 'forrasok'];

  let side;
  if (exam) {
    side = (
      <>
        <h3 className="ew-side-h">Vizsgamód</h3>
        <p className="small">Szószedet, javítókulcs és mintaesszé nélkül, időre írsz – mint az érettségin. Ha végeztél, nyomd meg a „Befejeztem” gombot, és ellenőrizd magad.</p>
        <div className="eyebrow">Vázlatod</div>
        <OutlineMini plan={plan} />
      </>
    );
  } else if (tab === 'iras' || tab === 'vazlat') {
    side = (
      <>
        <h3 className="ew-side-h">Írás közben</h3>
        <div className="eyebrow">Vázlatod</div>
        <OutlineMini plan={plan} />
        <div className="eyebrow mt">Szószedet – amit már használtál ✓</div>
        <Glossary e={e} text={text} compact />
      </>
    );
  } else {
    side = <Criteria e={e} marks={marks} setMarks={setMarks} filter={filter} setFilter={setFilter} cols={cols} setCols={setCols} sel={sel} src={src} />;
  }

  return (
    <div className="container page ew-page" style={cssVars(cols)}>
      <EraDesk era={eraFor({ scope: e.scope, text: `${e.title} ${e.tema || ''} ${e.tk || ''} ${e.task || ''}` })}>
      <p><Link to="/esszemuhely">← Esszéműhely</Link></p>
      <div className="badges">
        <span className="badge">{e.code}</span>
        <span className="badge">{e.atfogo ? 'Komplex · korszakokon átívelő' : ESSAY_KINDS[e.kind]}</span>
        <span className={`badge lvl-${e.level}`}>{LEVELS[e.level]}</span>
        <span className="badge">{e.scope}</span>
        <span className="badge">{e.period}</span>
        {e.vizsga && <span className="badge" title="Ebben a vizsgaidőszakban szerepelt ez a téma az érettségin">📋 {e.vizsga}</span>}
      </div>
      <div className="row space center-v wrap gap">
        <h1 className="ew-title">{e.title}</h1>
        <div className="seg" role="group" aria-label="Mód">
          <button className={!exam ? 'on' : ''} onClick={() => setMode('gyakorlo')} title="Szószedet, javítókulcs, mintaesszé elérhető">📘 Gyakorlómód</button>
          <button className={exam ? 'on' : ''} onClick={() => setMode('vizsga')} title="Csak a feladat és a források, visszaszámláló időmérővel">⏳ Vizsgamód</button>
        </div>
      </div>
      <div className="task-box">
        <div className="eyebrow">Feladat · {e.tema}</div>
        <p className="task">{e.task}</p>
      </div>

      <div className="ew-layout">
        <div className="ew-main">
          <div className="tabs">
            {tabs.map(([k, v]) => (
              <button key={k} className={tab === k ? 'on' : ''} onClick={() => goTab(k)}>{v}</button>
            ))}
          </div>

          {tab === 'iras' && (
            <Writer e={e} text={text} setText={setText} saved={saved} exam={exam} split={split} setSplit={setSplit} insert={insert}
              onFinish={() => { setMode('gyakorlo'); setTab('onell'); }} />
          )}
          {tab === 'vazlat' && <Outline plan={plan} setPlan={setPlan} e={e} />}
          {tab === 'forrasok' && <EssaySources essay={e} onInsert={exam ? null : insert} hideKeys={exam} />}
          {tab === 'szoszedet' && <Glossary e={e} text={text} />}
          {tab === 'kulcs' && <Key e={e} />}
          {tab === 'minta' && (
            <>
              <p className="small muted">A színek a szempontokat jelölik, a kitöltés a tényrögzítést, a vastag aláhúzás a megállapítást. Kattints egy mondatra a magyarázatért.</p>
              <SampleText e={e} marks={marks} filter={filter} sel={sel} onPick={pick} />
            </>
          )}
          {tab === 'osszevet' && <Compare e={e} text={text} marks={marks} filter={filter} sel={sel} onPick={pick} />}
          {tab === 'onell' && <SelfCheck e={e} text={text} checks={checks} setChecks={setChecks} src={src} />}
        </div>
        <aside className={`ew-side${markTabs.includes(tab) && !exam ? ' crit' : ''}`}>{side}</aside>
      </div>
      </EraDesk>
    </div>
  );
}
