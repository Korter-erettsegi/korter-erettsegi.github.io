// Szabadulószoba – játékmotor: szobakép kattintható tárgyakkal, feladatok, háromfokozatú segítség,
// feloldási feltételek, időkorlát, láda és kijárat, értékelés és egyéni kilépőkártya.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { shuffle, normalize } from '../data.js';
import { useHero } from '../hero.jsx';
import { useFullscreen } from '../FullscreenBox.jsx';
import { ROLES } from './rooms.js';

const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---- ellenőrzés: { ok, bad } (bad = hány elem rossz) ----
export function checkTask(task, ans) {
  if (!task) return { ok: true, bad: 0 };
  switch (task.type) {
    case 'order': { const bad = task.items.filter((it, k) => ans?.[k] !== it).length; return { ok: !bad, bad }; }
    case 'choice': return { ok: ans === task.answer, bad: ans === task.answer ? 0 : 1 };
    case 'multi': {
      const want = new Set(task.answers); const got = new Set(ans || []);
      const bad = task.options.filter((_, k) => want.has(k) !== got.has(k)).length; return { ok: !bad, bad };
    }
    case 'match': { const bad = task.pairs.filter(([l, r]) => (ans || {})[l] !== r).length; return { ok: !bad, bad }; }
    case 'truefalse': { const bad = task.items.filter((it, k) => (ans || {})[k] !== it.t).length; return { ok: !bad, bad }; }
    case 'code': {
      const n = (s) => normalize(String(s || '')).replace(/[^a-z0-9]/g, '');
      const ok = (task.answers || []).some((a) => n(a) && n(a) === n(ans)); return { ok, bad: ok ? 0 : 1 };
    }
    default: return { ok: true, bad: 0 };
  }
}
const ready = (task, ans) => {
  if (!task) return true;
  if (task.type === 'order') return true;
  if (task.type === 'choice') return ans != null;
  if (task.type === 'multi') return (ans || []).length > 0;
  if (task.type === 'match') return task.pairs.every(([l]) => (ans || {})[l]);
  if (task.type === 'truefalse') return task.items.every((_, k) => (ans || {})[k] != null);
  if (task.type === 'code') return String(ans || '').trim().length > 0;
  return true;
};

// ---- feladat-megjelenítők ----
function TaskView({ task, ans, setAns, solved, clues }) {
  const rights = useMemo(() => (task.type === 'match' ? shuffle(task.pairs.map((p) => p[1])) : []), [task]);
  // az időrendi feladat már az első pillanatban összekeverve látszik
  const pre = useMemo(() => { if (task.type !== 'order') return null; let a = shuffle(task.items); for (let i = 0; i < 6 && a.every((x, k) => x === task.items[k]); i++) a = shuffle(task.items); return a; }, [task]);
  useEffect(() => { if (task.type === 'order' && !ans) setAns(pre); }, [task]);
  if (task.type === 'order') {
    const a = ans || pre;
    const mv = (k, d) => { const b = [...a]; [b[k], b[k + d]] = [b[k + d], b[k]]; setAns(b); };
    return (
      <ol className="sz-order">
        {a.map((it, k) => (
          <li key={`${k}-${it}`}><span>{it}</span>
            {!solved && <span className="sz-mv"><button type="button" disabled={!k} onClick={() => mv(k, -1)} aria-label="Feljebb">▲</button><button type="button" disabled={k === a.length - 1} onClick={() => mv(k, 1)} aria-label="Lejjebb">▼</button></span>}
          </li>
        ))}
      </ol>
    );
  }
  if (task.type === 'choice' || task.type === 'multi') {
    const multi = task.type === 'multi'; const sel = multi ? new Set(ans || []) : null;
    return (
      <div className="sz-opts">
        {task.options.map((o, k) => {
          const on = multi ? sel.has(k) : ans === k;
          return <button key={k} type="button" className={`sz-opt${on ? ' on' : ''}`} disabled={solved} aria-pressed={on}
            onClick={() => setAns(multi ? (on ? [...sel].filter((x) => x !== k) : [...sel, k]) : k)}>{multi ? (on ? '☑' : '☐') : (on ? '◉' : '○')} {o}</button>;
        })}
      </div>
    );
  }
  if (task.type === 'match') {
    return (
      <div className="sz-match">
        {task.pairs.map(([l]) => (
          <label key={l}><b>{l}</b>
            <select value={(ans || {})[l] || ''} disabled={solved} onChange={(e) => setAns({ ...(ans || {}), [l]: e.target.value })}>
              <option value="">– válassz –</option>
              {rights.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>
        ))}
      </div>
    );
  }
  if (task.type === 'truefalse') {
    return (
      <div className="sz-tf">
        {task.items.map((it, k) => (
          <div key={k} className="sz-tf-row"><span>{it.s}</span>
            <span className="sz-tf-b">
              {[[true, 'Igaz'], [false, 'Hamis']].map(([v, l]) => <button key={l} type="button" disabled={solved} className={(ans || {})[k] === v ? 'on' : ''} onClick={() => setAns({ ...(ans || {}), [k]: v })}>{l}</button>)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (task.type === 'code') {
    return (
      <div className="sz-code">
        {clues.length > 0 && <p className="sz-clues-line">Bizonyítékaid: {clues.map((c) => <b key={c.id} title={c.name}>{c.clue}</b>)}</p>}
        <input className="input" value={ans || ''} disabled={solved} onChange={(e) => setAns(e.target.value)} placeholder="Megfejtés…" autoFocus />
      </div>
    );
  }
  return null;
}

export default function Player({ room, onExit, onEdit }) {
  const hero = useHero();
  const fs = useFullscreen();
  const [setup, setSetup] = useState({ mode: 'egyeni', team: '', size: 3, minutes: room.minutes ?? 25, teams: 6 });
  const [st, setSt] = useState(null); // játékállapot
  const [open, setOpen] = useState(null); // nyitott tárgy azonosítója
  const [ans, setAns] = useState({});
  const [msg, setMsg] = useState(null);
  const [now, setNow] = useState(Date.now());
  const pausedAt = useRef(null);
  const objs = room.objects || [];
  const byId = useMemo(() => Object.fromEntries(objs.map((o) => [o.id, o])), [objs]);

  const start = () => {
    const per = Object.fromEntries(objs.map((o) => [o.id, { solved: false, wrong: 0, hints: 0 }]));
    setSt({ per, started: Date.now(), limit: setup.minutes ? setup.minutes * 60000 : 0, paused: 0, phase: 'play', exit: {}, exitDone: false });
    setAns({}); setOpen(null); setMsg(null);
  };
  useEffect(() => { if (!st || st.phase !== 'play') return undefined; const id = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(id); }, [st?.phase]);
  const elapsed = st ? (st.ended || (pausedAt.current || now)) - st.started - st.paused : 0;
  const left = st?.limit ? st.limit - elapsed : null;
  useEffect(() => { if (st?.phase === 'play' && st.limit && left <= 0) { setSt((s) => ({ ...s, phase: 'timeout', ended: Date.now() })); setOpen(null); } }, [left, st?.phase]);
  // a nyitott feladat alatt nem áll az óra – de a szünet gomb igen
  const pause = (on) => {
    if (on) { pausedAt.current = Date.now(); setSt((s) => ({ ...s, phase: 'pause' })); }
    else { const d = Date.now() - (pausedAt.current || Date.now()); pausedAt.current = null; setSt((s) => ({ ...s, paused: s.paused + d, phase: 'play' })); }
  };

  const unlocked = (o) => (o.requires || []).every((r) => st?.per[r]?.solved);
  const clues = objs.filter((o) => o.role === 'alap' && st?.per[o.id]?.solved && o.clue);
  const cur = open ? byId[open] : null;

  const check = () => {
    if (!cur) return;
    const r = checkTask(cur.task, ans[cur.id]);
    if (r.ok) {
      hero?.answer?.(true, 'szabaduloszoba', 'ismeret');
      setSt((s) => {
        const per = { ...s.per, [cur.id]: { ...s.per[cur.id], solved: true } };
        const escaped = cur.role === 'ajto';
        return { ...s, per, phase: escaped ? 'won' : s.phase, ended: escaped ? Date.now() : s.ended };
      });
      setMsg({ ok: true, text: cur.role === 'ajto' ? '🔓 Az ajtó kinyílt!' : cur.role === 'lada' ? '🗝️ A láda kinyílt – benne a kulcs!' : `✔ Megoldva! ${cur.clue ? `Bizonyíték: „${cur.clue}”` : ''}` });
    } else {
      setSt((s) => ({ ...s, per: { ...s.per, [cur.id]: { ...s.per[cur.id], wrong: s.per[cur.id].wrong + 1 } } }));
      setMsg({ ok: false, text: cur.task.type === 'code' || cur.task.type === 'choice' ? 'Ez nem nyitja a zárat. Próbáld újra!' : `Még ${r.bad} elem nem stimmel. Próbáld újra!` });
    }
  };
  const hint = () => setSt((s) => ({ ...s, per: { ...s.per, [cur.id]: { ...s.per[cur.id], hints: Math.min(3, s.per[cur.id].hints + 1) } } }));

  // pontozás: feladatonként 100, hibánként −10, segítségenként −15 (legalább 20), maradék időért percenként +5
  const score = useMemo(() => {
    if (!st) return null;
    const rows = objs.map((o) => { const p = st.per[o.id]; return { o, ...p, pts: p.solved ? Math.max(20, 100 - p.wrong * 10 - p.hints * 15) : 0 }; });
    const base = rows.reduce((a, r) => a + r.pts, 0);
    const bonus = st.phase === 'won' && st.limit ? Math.floor(Math.max(0, st.limit - elapsed) / 60000) * 5 : 0;
    const max = objs.length * 100;
    const stars = st.phase !== 'won' ? 0 : base >= max * 0.85 ? 3 : base >= max * 0.6 ? 2 : 1;
    return { rows, base, bonus, total: base + bonus, stars, wrong: rows.reduce((a, r) => a + r.wrong, 0), hints: rows.reduce((a, r) => a + r.hints, 0) };
  }, [st, elapsed]);

  const printSheet = () => { document.body.classList.add('sz-printing'); setTimeout(() => { window.print(); document.body.classList.remove('sz-printing'); }, 60); };
  useEffect(() => () => document.body.classList.remove('sz-printing'), []);

  const hud = st && (
    <div className="sz-hud">
      <span className="sz-time">{st.limit ? `⏳ ${fmt(left)}` : `⏱ ${fmt(elapsed)}`}</span>
      <span>🔎 {objs.filter((o) => st.per[o.id].solved).length}/{objs.length}</span>
      <span>❌ {score?.wrong}</span><span>💡 {score?.hints}</span>
      {setup.mode !== 'egyeni' && setup.team && <span>👥 {setup.team}</span>}
    </div>
  );

  return (
    <div className="container page sz-page">
      <div ref={fs.ref} className={`sz${fs.on ? ' sz-fs' : ''}${fs.pseudo ? ' sz-pseudo' : ''}`}>
        <header className="sz-head">
          <div><span className="sz-kicker">🔐 Szabadulószoba · {room.place || room.era}</span><h1>{room.title}</h1></div>
          <div className="row gap wrap center-v">
            {hud}
            {st?.phase === 'play' && <button type="button" className="btn btn-sm" onClick={() => pause(true)}>⏸ Szünet</button>}
            <button type="button" className="btn btn-sm" onClick={fs.toggle}>{fs.on ? '✕ Kilépés' : '⛶ Teljes képernyő'}</button>
          </div>
        </header>

        {!st && (
          <div className="sz-intro">
            <div className="sz-scene" style={{ backgroundImage: `url(${room.bg})` }} aria-hidden="true" />
            <div className="sz-intro-card">
              <p className="sz-story">{room.intro}</p>
              <label className="field-label">Hogyan játszotok?</label>
              <div className="seg wrap">
                {[['egyeni', '👤 Egyedül'], ['csapat', '👥 Csapatban (1–5 fő)'], ['osztaly', '🏫 Osztályban (kivetítve)']].map(([k, l]) => <button key={k} type="button" className={setup.mode === k ? 'on' : ''} onClick={() => setSetup({ ...setup, mode: k })}>{l}</button>)}
              </div>
              {setup.mode !== 'egyeni' && (
                <>
                  <input className="input mt-s" placeholder={setup.mode === 'osztaly' ? 'Csapat neve (ha a csapatok külön eszközön játszanak)' : 'Csapat neve'} value={setup.team} onChange={(e) => setSetup({ ...setup, team: e.target.value })} />
                  <div className="sz-roles">
                    <b>Szerepek (minden tagnak saját felelőssége van):</b>
                    <ul>{ROLES.map(([r, d]) => <li key={r}><b>{r}</b> – {d}</li>)}</ul>
                  </div>
                </>
              )}
              {setup.mode === 'osztaly' && (
                <div className="sz-class">
                  <p className="small">30 fős osztálynál 6 ötfős csapat javasolt. Egy tanári gép és kivetítő is elég: a csapatok a csapatlapra dolgoznak, a megoldásokat a tanár írja be. Ha minden csapatnak saját eszköze van, mindegyik a saját játékát játssza.</p>
                  <button type="button" className="btn btn-sm" onClick={printSheet}>🖨️ Csapatlapok nyomtatása</button>
                </div>
              )}
              <label className="field-label">Játékidő</label>
              <div className="seg">{[[25, '25 perc'], [35, '35 perc'], [0, 'Időkorlát nélkül']].map(([m, l]) => <button key={m} type="button" className={setup.minutes === m ? 'on' : ''} onClick={() => setSetup({ ...setup, minutes: m })}>{l}</button>)}</div>
              <div className="row gap mt">
                <button type="button" className="btn btn-primary btn-lg" onClick={start}>🔓 Belépés a szobába</button>
                {onEdit && <button type="button" className="btn" onClick={onEdit}>✏️ Szerkesztés</button>}
                <button type="button" className="btn btn-ghost" onClick={onExit}>← Vissza</button>
              </div>
            </div>
          </div>
        )}

        {st && ['play', 'pause'].includes(st.phase) && (
          <div className="sz-main">
            <div className="sz-room" style={{ backgroundImage: `url(${room.bg})` }}>
              {objs.map((o) => {
                const p = st.per[o.id]; const lock = !unlocked(o);
                return (
                  <button key={o.id} type="button" className={`sz-spot${p.solved ? ' done' : ''}${lock ? ' locked' : ''} sz-${o.role}`}
                    style={{ left: `${o.x}%`, top: `${o.y}%`, width: `${o.w}%`, height: `${o.h}%` }}
                    onClick={() => { setOpen(o.id); setMsg(null); }} aria-label={`${o.name}${lock ? ' (zárva)' : p.solved ? ' (megoldva)' : ''}`}>
                    <span className="sz-pin">{p.solved ? '✔' : lock ? '🔒' : o.icon}</span>
                    <span className="sz-label">{o.name}</span>
                  </button>
                );
              })}
            </div>
            <aside className="sz-side">
              <h3>Tárgyak</h3>
              <ul className="sz-list">
                {objs.map((o) => {
                  const p = st.per[o.id]; const lock = !unlocked(o);
                  return (
                    <li key={o.id}>
                      <button type="button" className={`sz-item${p.solved ? ' done' : ''}${lock ? ' locked' : ''}`} onClick={() => { setOpen(o.id); setMsg(null); }}>
                        <span>{p.solved ? '✔' : lock ? '🔒' : o.icon}</span><span>{o.name}<small>{o.skill}</small></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <h3>Bizonyítékok</h3>
              <div className="sz-clues">{objs.filter((o) => o.role === 'alap').map((o) => <span key={o.id} className={st.per[o.id].solved ? 'got' : ''} title={o.name}>{st.per[o.id].solved ? o.clue || '✔' : '?'}</span>)}</div>
              <button type="button" className="btn btn-ghost btn-sm mt" onClick={() => { if (confirm('Kilépsz a szobából? Az eredményed elvész.')) { setSt(null); } }}>Kilépés a szobából</button>
            </aside>
          </div>
        )}

        {st?.phase === 'pause' && (
          <div className="sz-modal-back"><div className="sz-modal"><h2>⏸ Szünet</h2><p>Az óra áll.</p><button type="button" className="btn btn-primary" onClick={() => pause(false)}>Folytatás</button></div></div>
        )}

        {cur && st?.phase === 'play' && (
          <div className="sz-modal-back" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
            <div className="sz-modal" role="dialog" aria-label={cur.name}>
              <div className="row space center-v"><h2>{cur.icon} {cur.name}</h2><button type="button" className="btn btn-sm" onClick={() => setOpen(null)}>✕</button></div>
              <p className="small muted">{cur.skill}</p>
              {!unlocked(cur) ? (
                <p className="sz-locked">🔒 Ez még zárva van. Előbb oldjátok meg: {(cur.requires || []).filter((r) => !st.per[r]?.solved).map((r) => byId[r]?.name).join(', ')}.</p>
              ) : (
                <>
                  <p className="sz-prompt">{cur.task.prompt}</p>
                  <TaskView task={cur.task} ans={ans[cur.id]} setAns={(v) => setAns((a) => ({ ...a, [cur.id]: v }))} solved={st.per[cur.id].solved} clues={clues} />
                  {st.per[cur.id].hints > 0 && (
                    <ol className="sz-hints">{(cur.hints || []).slice(0, st.per[cur.id].hints).map((h, k) => <li key={k}>💡 {h}</li>)}</ol>
                  )}
                  {msg && <div className={msg.ok ? 'feedback ok' : 'feedback bad'}><b>{msg.text}</b>{msg.ok && cur.explain && <div className="mt-s">{cur.explain}</div>}</div>}
                  <div className="row gap wrap mt">
                    {!st.per[cur.id].solved && <button type="button" className="btn btn-primary" disabled={!ready(cur.task, ans[cur.id])} onClick={check}>Ellenőrzés</button>}
                    {!st.per[cur.id].solved && st.per[cur.id].hints < Math.min(3, (cur.hints || []).filter(Boolean).length) && <button type="button" className="btn" onClick={hint}>💡 Segítség ({st.per[cur.id].hints + 1}/3)</button>}
                    {st.per[cur.id].solved && <button type="button" className="btn btn-primary" onClick={() => setOpen(null)}>Vissza a szobába</button>}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {st && ['won', 'timeout'].includes(st.phase) && (
          <Result room={room} st={st} setSt={setSt} score={score} elapsed={elapsed} onExit={onExit} again={start} team={setup.team}
            resume={() => { setSt((s) => ({ ...s, phase: 'play', limit: 0, ended: null, paused: s.paused })); }} />
        )}
      </div>
      {createPortal(<TeamSheet room={room} teams={setup.teams} />, document.body)}
    </div>
  );
}

function Result({ room, st, setSt, score, elapsed, onExit, again, resume, team }) {
  const won = st.phase === 'won';
  const ex = room.exit || [];
  const exAns = st.exit || {};
  const exScore = ex.filter((q, k) => exAns[k] === q.a).length;
  return (
    <div className="sz-result">
      <div className={`sz-door${won ? ' open' : ''}`} aria-hidden="true"><span>🚪</span></div>
      <h2>{won ? `🎉 Kijutottatok! ${'⭐'.repeat(score.stars)}` : '⌛ Lejárt az idő'}</h2>
      {team && <p className="muted">Csapat: <b>{team}</b></p>}
      {!won && <p>A futár elment… De a nyomozás folytatható: fejezzétek be idő nélkül, vagy nézzétek meg az értékelést.</p>}
      <div className="stat-row">
        <div className="stat"><b>{score.total}</b><span>pont</span></div>
        <div className="stat"><b>{fmt(elapsed)}</b><span>idő</span></div>
        <div className="stat"><b>{score.rows.filter((r) => r.solved).length}/{score.rows.length}</b><span>megoldott tárgy</span></div>
        <div className="stat"><b>{score.wrong}</b><span>hibás próbálkozás</span></div>
        <div className="stat"><b>{score.hints}</b><span>segítség</span></div>
      </div>
      <table className="table sz-table">
        <thead><tr><th>Tárgy</th><th>Készség</th><th>Állapot</th><th>Hibák</th><th>Segítség</th><th>Pont</th></tr></thead>
        <tbody>{score.rows.map((r) => <tr key={r.o.id}><td>{r.o.icon} {r.o.name}</td><td>{r.o.skill}</td><td>{r.solved ? '✔' : '–'}</td><td>{r.wrong}</td><td>{r.hints}</td><td>{r.pts}</td></tr>)}</tbody>
      </table>
      {score.bonus > 0 && <p className="small">Időbónusz: +{score.bonus} pont</p>}
      {room.debrief && <div className="sz-debrief"><h3>Közös megbeszélés</h3><p>{room.debrief}</p></div>}
      <details className="sz-sol"><summary>Megoldások és magyarázatok</summary>
        {room.objects.map((o) => <p key={o.id}><b>{o.icon} {o.name}:</b> {o.explain || ''}</p>)}
      </details>
      {ex.length > 0 && (
        <div className="sz-exit">
          <h3>🎟️ Egyéni kilépőkártya</h3>
          {ex.map((q, k) => (
            <div key={k} className="sz-exq"><p><b>{k + 1}.</b> {q.q}</p>
              <div className="sz-opts">{q.o.map((o, j) => {
                const picked = exAns[k] === j; const show = st.exitDone;
                return <button key={j} type="button" disabled={st.exitDone} className={`sz-opt${picked ? ' on' : ''}${show && j === q.a ? ' good' : ''}${show && picked && j !== q.a ? ' bad' : ''}`} onClick={() => setSt((s) => ({ ...s, exit: { ...s.exit, [k]: j } }))}>{o}</button>;
              })}</div>
            </div>
          ))}
          {!st.exitDone ? <button type="button" className="btn btn-primary" disabled={Object.keys(exAns).length < ex.length} onClick={() => setSt((s) => ({ ...s, exitDone: true }))}>Kilépőkártya ellenőrzése</button>
            : <p><b>Kilépőkártya: {exScore}/{ex.length}</b></p>}
        </div>
      )}
      <div className="row gap wrap mt">
        {!won && <button type="button" className="btn btn-primary" onClick={resume}>▶ Folytatás idő nélkül</button>}
        <button type="button" className="btn" onClick={again}>↻ Újra</button>
        <button type="button" className="btn btn-ghost" onClick={onExit}>← Szobák</button>
      </div>
    </div>
  );
}

// nyomtatható csapatlap: szerepek, tárgyankénti válaszmezők, bizonyítékok, kilépőkártya
function TeamSheet({ room, teams }) {
  return (
    <div className="sz-print" aria-hidden="true">
      {Array.from({ length: teams }, (_, t) => (
        <div key={t} className="sz-psheet">
          <h2>🔐 {room.title} – {t + 1}. csapat</h2>
          <p>{room.place}</p>
          <p><b>Szerepek:</b> {ROLES.map(([r, d]) => `${r} (${d}): ……………`).join(' · ')}</p>
          {room.objects.map((o) => <div key={o.id} className="sz-pbox"><b>{o.name}</b> – {o.task.prompt}<div className="sz-pline" /><div className="sz-pline" />{o.clue ? <span>Bizonyíték: ☐</span> : null}</div>)}
          <p><b>Láda kódja:</b> ☐ ☐ ☐ ☐ ☐</p>
        </div>
      ))}
    </div>
  );
}
