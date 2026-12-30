// Szabadulószoba – játékmotor: szobakép kattintható tárgyakkal, feladatok, háromfokozatú segítség,
// feloldási feltételek, időkorlát, láda és kijárat, értékelés és egyéni kilépőkártya.
import { kerdez } from '../kerdez.js';
import TudasProba from '../games/TudasProba.jsx';
import { MenetVege, useMenet } from '../games/Menet.jsx';
import { feladatBej, szovegBej } from '../games/tudas.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { shuffle } from '../data.js';
import { useAuth } from '../App.jsx';
import { useHero } from '../hero.jsx';
import { useFullscreen } from '../FullscreenBox.jsx';
import { ROLES } from './rooms.js';
import { checkTask, ready } from './check.js';
import { writeSave, readSave, clearSave, resumeState, claimAward } from './save.js';

const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// párbeszédablak billentyűzettel: Esc bezár, a Tab az ablakban marad, bezáráskor a fókusz visszatér a tárgyra
export function useDialog(openKey, onClose) {
  const ref = useRef(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    if (!openKey) return undefined;
    const back = document.activeElement;
    const box = ref.current;
    const list = () => [...(box?.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href], summary') || [])].filter((x) => x.offsetParent !== null);
    if (box && !box.contains(document.activeElement)) box.focus();
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close.current?.(); return; }
      if (e.key !== 'Tab') return;
      const f = list(); if (!f.length) return;
      const at = document.activeElement;
      if (!box.contains(at) || (e.shiftKey && (at === f[0] || at === box))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      else if (!e.shiftKey && at === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); if (back?.isConnected) back.focus?.(); };
  }, [openKey]);
  return ref;
}

// ---- feladat-megjelenítők ----
// csoportosítás: húzással, vagy kártya + csoport kiválasztásával (érintés, billentyűzet)
function SortBins({ task, ans, setAns, solved }) {
  const a = ans || {};
  const order = useMemo(() => shuffle(task.items.map((_, k) => k)), [task]);
  const [sel, setSel] = useState(null);
  const put = (k, g) => { if (solved || !task.items[k]) return; setAns({ ...a, [k]: g }); setSel(null); };
  const back = (k) => { if (solved) return; const b = { ...a }; delete b[k]; setAns(b); };
  const rest = order.filter((k) => a[k] == null);
  return (
    <div className="sz-sort">
      {!solved && <p className="small muted">Húzd a kártyát a csoportjába, vagy válaszd ki a kártyát, majd a csoport gombját. Az elhelyezett kártyára kattintva visszaveheted.</p>}
      {rest.length > 0 && <div className="sz-cards-pool" role="group" aria-label="Elhelyezendő kártyák">
        {rest.map((k) => <button key={k} type="button" draggable className={`sz-frag${sel === k ? ' on' : ''}`} aria-pressed={sel === k} onClick={() => setSel(sel === k ? null : k)} onDragStart={(e) => e.dataTransfer.setData('text/plain', String(k))}>{task.items[k].s}</button>)}
      </div>}
      <div className="sz-bins">
        {task.groups.map((g, gi) => (
          <div key={g} className={`sz-bin${sel != null ? ' ready' : ''}`} role="group" aria-label={g} onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const t = e.dataTransfer.getData('text/plain'); if (/^\d+$/.test(t)) put(Number(t), gi); }}>
            <button type="button" className="sz-bin-h" disabled={solved || sel == null} onClick={() => put(sel, gi)}>{g}{!solved && sel != null ? ' – ide teszem' : ''}</button>
            {order.filter((k) => a[k] === gi).map((k) => <button key={k} type="button" className="sz-frag in" disabled={solved} aria-label={`${task.items[k].s} – visszaveszem`} onClick={() => back(k)}>{task.items[k].s}{!solved && <span aria-hidden="true"> ×</span>}</button>)}
          </div>
        ))}
      </div>
    </div>
  );
}
// széttépett irat: a darabokat kattintással kell egymás után illeszteni
function Reconstruct({ task, ans, setAns, solved }) {
  const a = ans || [];
  const parts = useMemo(() => { let x = shuffle(task.items); for (let i = 0; i < 6 && x.every((v, k) => v === task.items[k]); i++) x = shuffle(task.items); return x; }, [task]);
  return (
    <div className="sz-rec">
      <div className="sz-paper" role="group" aria-label="A helyreállított szöveg">
        {!a.length && <span className="muted">Kattints az iratdarabokra a helyes sorrendben!</span>}
        {a.map((t) => <button key={t} type="button" className="sz-frag in" disabled={solved} aria-label={`${t} – visszaveszem`} onClick={() => setAns(a.filter((y) => y !== t))}>{t}</button>)}
      </div>
      {!solved && <div className="sz-cards-pool" role="group" aria-label="Iratdarabok">{parts.filter((t) => !a.includes(t)).map((t) => <button key={t} type="button" className="sz-frag" onClick={() => setAns([...a, t])}>{t}</button>)}</div>}
    </div>
  );
}

export function TaskView({ task, ans, setAns, solved, clues }) {
  const rights = useMemo(() => (task.type === 'match' ? shuffle(task.pairs.map((p) => p[1])) : []), [task]);
  // az időrendi feladat már az első pillanatban összekeverve látszik
  const pre = useMemo(() => { if (task.type !== 'order') return null; let a = shuffle(task.items); for (let i = 0; i < 6 && a.every((x, k) => x === task.items[k]); i++) a = shuffle(task.items); return a; }, [task]);
  useEffect(() => { if (task.type === 'order' && !ans) setAns(pre); }, [task]);
  if (task.type === 'order') {
    const a = ans || pre;
    const mv = (k, d) => { const b = [...a]; [b[k], b[k + d]] = [b[k + d], b[k]]; setAns(b); };
    const drop = (e, to) => { e.preventDefault(); const t = e.dataTransfer.getData('text/plain'); if (solved || !/^\d+$/.test(t) || Number(t) >= a.length) return; const b = [...a]; const [x] = b.splice(Number(t), 1); b.splice(to, 0, x); setAns(b); };
    return (
      <ol className="sz-order">
        {a.map((it, k) => (
          <li key={`${k}-${it}`} draggable={!solved} onDragStart={(e) => e.dataTransfer.setData('text/plain', String(k))} onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(e, k)}><span>{it}</span>
            {!solved && <span className="sz-mv"><button type="button" disabled={!k} onClick={() => mv(k, -1)} aria-label={`Feljebb: ${it}`}>▲</button><button type="button" disabled={k === a.length - 1} onClick={() => mv(k, 1)} aria-label={`Lejjebb: ${it}`}>▼</button></span>}
          </li>
        ))}
      </ol>
    );
  }
  if (task.type === 'sort') return <SortBins task={task} ans={ans} setAns={setAns} solved={solved} />;
  if (task.type === 'reconstruct') return <Reconstruct task={task} ans={ans} setAns={setAns} solved={solved} />;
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
        <input className="input" value={ans || ''} disabled={solved} onChange={(e) => setAns(e.target.value)} placeholder="Megfejtés…" aria-label="Megfejtés" maxLength={80} autoFocus />
      </div>
    );
  }
  return null;
}

export default function Player({ room, onExit, onEdit, onGyors = null }) {
  const hero = useHero(); const menet = useMenet('szabaduloszoba');
  const { student } = useAuth();
  const who = student?.memberId || 'vendeg';
  const fs = useFullscreen();
  const [setup, setSetup] = useState({ mode: 'egyeni', team: '', size: 3, minutes: room.minutes ?? 25, teams: 6 });
  const [st, setSt] = useState(null); // játékállapot
  const [open, setOpen] = useState(null); // nyitott tárgy azonosítója
  const [ans, setAns] = useState({});
  const [msg, setMsg] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [saved, setSaved] = useState(() => readSave(room, who)); // félbehagyott játék
  const [held, setHeld] = useState(null); // a tárgytáskából kézbe vett tárgy
  const [keyMsg, setKeyMsg] = useState('');
  const pausedAt = useRef(null);
  const objs = room.objects || [];
  const byId = useMemo(() => Object.fromEntries(objs.map((o) => [o.id, o])), [objs]);

  const start = () => {
    const per = Object.fromEntries(objs.map((o) => [o.id, { solved: false, wrong: 0, hints: 0 }]));
    setSt({ per, started: Date.now(), limit: setup.minutes && !room.gyors ? setup.minutes * 60000 : 0, paused: 0, phase: 'play', exit: {}, exitDone: false });
    pausedAt.current = null; setNow(Date.now());
    setAns({}); setOpen(null); setMsg(null); setHeld(null); setSaved(null); menet.uj();
  };
  // a gyors szoba beállítások és időkorlát nélkül, azonnal indul
  useEffect(() => { if (room.gyors && !st) start(); }, [room.gyors]);
  const resumeSaved = () => {
    if (!saved) return;
    pausedAt.current = null;
    setSetup((s) => ({ ...s, ...saved.setup })); setAns(saved.ans); setNow(Date.now()); setSt(resumeState(saved));
    setOpen(null); setMsg(null); setHeld(null); setSaved(null);
  };
  useEffect(() => { if (!st || st.phase !== 'play') return undefined; const id = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(id); }, [st?.phase]);
  const elapsed = st ? (st.ended || (pausedAt.current || now)) - st.started - st.paused : 0;
  const left = st?.limit ? st.limit - elapsed : null;
  useEffect(() => { if (st?.phase === 'play' && st.limit && left <= 0) { setSt((s) => ({ ...s, phase: 'timeout', ended: Date.now() })); setOpen(null); } }, [left, st?.phase]);
  // automatikus mentés: minden változásnál, 5 másodpercenként, és amikor a lap háttérbe kerül vagy bezárul
  const snap = useRef(null);
  snap.current = st && st.phase !== 'won' ? { st, ans, setup } : null;
  const save = useCallback(() => {
    const x = snap.current; if (!x) return;
    writeSave(room, who, { ...x, elapsed: (x.st.ended || pausedAt.current || Date.now()) - x.st.started - x.st.paused });
  }, [room, who]);
  useEffect(() => { if (st?.phase === 'won') clearSave(room, who); else save(); }, [st, ans, save]);
  useEffect(() => {
    const id = setInterval(save, 5000);
    const hide = () => save();
    window.addEventListener('pagehide', hide); document.addEventListener('visibilitychange', hide);
    return () => { save(); clearInterval(id); window.removeEventListener('pagehide', hide); document.removeEventListener('visibilitychange', hide); };
  }, [save]);
  const leave = () => { save(); setSt(null); setOpen(null); setSaved(readSave(room, who)); };
  // a nyitott feladat alatt nem áll az óra – de a szünet gomb igen
  const pause = (on) => {
    if (on) { pausedAt.current = Date.now(); setSt((s) => ({ ...s, phase: 'pause' })); }
    else { const d = Date.now() - (pausedAt.current || Date.now()); pausedAt.current = null; setSt((s) => ({ ...s, paused: s.paused + d, phase: 'play' })); }
  };

  const unlocked = (o) => (o.requires || []).every((r) => st?.per[r]?.solved);
  const clues = objs.filter((o) => o.role === 'alap' && st?.per[o.id]?.solved && o.clue);
  const cur = open ? byId[open] : null;
  // tárgytáska: a megoldott bizonyítékok és a ládából előkerült kulcs; az ajtó csak a kulccsal nyílik
  const keyFrom = (o) => (o?.role === 'ajto' ? (o.requires || []).map((r) => byId[r]).find((x) => x?.role === 'lada') : null);
  const bag = st ? objs.filter((o) => o.role !== 'ajto' && st.per[o.id]?.solved).map((o) => (o.role === 'lada' ? { id: o.id, key: true, icon: '🗝️', name: 'Kulcs', text: `${o.name} rejtette. Válaszd ki, majd kattints a kijáratra!` } : { id: o.id, icon: o.icon, name: o.name, clue: o.clue, text: o.explain })) : [];
  const needKey = !!cur && !!keyFrom(cur) && unlocked(cur) && !st.per[cur.id].solved && held !== keyFrom(cur).id;
  const tryItem = (b) => { if (b.id === keyFrom(cur).id) { setHeld(b.id); setKeyMsg(''); } else setKeyMsg(`${b.name}: ez nem illik a zárba.`); };
  const openObj = (id) => { setOpen(id); setMsg(null); setKeyMsg(''); };
  const dlg = useDialog(st?.phase === 'play' ? open : st?.phase === 'pause' ? 'szunet' : null, () => { if (open) setOpen(null); else pause(false); });

  const check = () => {
    if (!cur) return;
    const r = checkTask(cur.task, ans[cur.id]);
    // tárgyanként az első próbálkozás kerül a naplóba (a számzár nem tudáskérdés)
    if (cur.task.type !== 'code' && !st.per[cur.id].wrong && !st.per[cur.id].solved) menet.jegyezd(r.ok, feladatBej('szabaduloszoba', cur.task, cur.explain, cur.name));
    if (r.ok) {
      if (claimAward(room, who, cur.id)) hero?.answer?.(true, 'szabaduloszoba', 'ismeret');
      setSt((s) => {
        const per = { ...s.per, [cur.id]: { ...s.per[cur.id], solved: true } };
        const escaped = cur.role === 'ajto';
        return { ...s, per, phase: escaped ? 'won' : s.phase, ended: escaped ? Date.now() : s.ended };
      });
      setMsg({ ok: true, text: cur.role === 'ajto' ? '🔓 Az ajtó kinyílt!' : cur.role === 'lada' ? '🗝️ A láda kinyílt – a kulcs a tárgytáskádba került!' : `✔ Megoldva! ${cur.clue ? `Bizonyíték: „${cur.clue}”` : ''}` });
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
    const bonus = 0; // a gyorsaságért nem jár pont, csak a megoldásért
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

        {!st && !room.gyors && (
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
              <div className="seg">{[...[25, 35, ...(room.minutes && ![25, 35].includes(room.minutes) ? [room.minutes] : [])].sort((x, y) => x - y).map((m) => [m, `${m} perc`]), [0, 'Időkorlát nélkül']].map(([m, l]) => <button key={m} type="button" className={setup.minutes === m ? 'on' : ''} onClick={() => setSetup({ ...setup, minutes: m })}>{l}</button>)}</div>
              {saved && (
                <div className="sz-saved">
                  <b>Félbehagyott játékod van.</b>
                  <span>{objs.filter((o) => saved.st.per[o.id].solved).length}/{objs.length} tárgy megoldva · {saved.st.phase === 'timeout' ? 'lejárt az idő' : saved.st.limit ? `${fmt(saved.st.limit - saved.elapsed)} van hátra` : 'időkorlát nélkül'}</span>
                  <button type="button" className="btn btn-primary" onClick={resumeSaved}>▶ Folytatom</button>
                </div>
              )}
              <div className="row gap wrap mt">
                <button type="button" className={`btn btn-lg${saved ? '' : ' btn-primary'}`} onClick={async () => { if (!saved || (await kerdez('Új játékot kezdesz? A félbehagyott játékod elvész.'))) start(); }}>{saved ? '↻ Új játék' : '🔓 Belépés a szobába'}</button>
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
                    onClick={() => openObj(o.id)} aria-label={`${o.name}${lock ? ' (zárva)' : p.solved ? ' (megoldva)' : ''}`}>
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
                      <button type="button" className={`sz-item${p.solved ? ' done' : ''}${lock ? ' locked' : ''}`} onClick={() => openObj(o.id)}>
                        <span>{p.solved ? '✔' : lock ? '🔒' : o.icon}</span><span>{o.name}<small>{o.skill}</small></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <h3>Bizonyítékok</h3>
              <div className="sz-clues">{objs.filter((o) => o.role === 'alap').map((o) => <span key={o.id} className={st.per[o.id].solved ? 'got' : ''} title={o.name}>{st.per[o.id].solved ? o.clue || '✔' : '?'}</span>)}</div>
              <h3>🎒 Tárgytáska</h3>
              {!bag.length && <p className="small muted">Még üres. A megoldott tárgyak ide kerülnek.</p>}
              <div className="sz-bag">{bag.map((b) => <button key={b.id} type="button" className={`sz-bagitem${held === b.id ? ' on' : ''}${b.key ? ' key' : ''}`} aria-pressed={held === b.id} onClick={() => setHeld(held === b.id ? null : b.id)}><span aria-hidden="true">{b.icon}</span><small>{b.name}</small></button>)}</div>
              {bag.filter((b) => b.id === held).map((b) => <p key={b.id} className="sz-held small" role="status"><b>{b.name}:</b> {b.text}</p>)}
              {bag.some((b) => !b.key && b.text) && <details className="sz-log"><summary>📓 Nyomnapló ({bag.filter((b) => !b.key && b.text).length})</summary>{bag.filter((b) => !b.key && b.text).map((b) => <p key={b.id} className="small"><b>{b.name}{b.clue ? ` [${b.clue}]` : ''}:</b> {b.text}</p>)}</details>}
              <button type="button" className="btn btn-ghost btn-sm mt" onClick={leave}>💾 Mentés és kilépés</button>
            </aside>
          </div>
        )}

        {st?.phase === 'pause' && (
          <div className="sz-modal-back"><div ref={dlg} tabIndex={-1} className="sz-modal" role="dialog" aria-modal="true" aria-label="Szünet"><h2>⏸ Szünet</h2><p>Az óra áll.</p><button type="button" className="btn btn-primary" onClick={() => pause(false)}>Folytatás</button></div></div>
        )}

        {cur && st?.phase === 'play' && (
          <div className="sz-modal-back" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
            <div ref={dlg} tabIndex={-1} className="sz-modal" role="dialog" aria-modal="true" aria-label={cur.name}>
              <div className="row space center-v"><h2>{cur.icon} {cur.name}</h2><button type="button" className="btn btn-sm" aria-label="Bezárás" onClick={() => setOpen(null)}>✕</button></div>
              <p className="small muted">{cur.skill}</p>
              {!unlocked(cur) ? (
                <p className="sz-locked">🔒 Ez még zárva van. Előbb oldjátok meg: {(cur.requires || []).filter((r) => !st.per[r]?.solved).map((r) => byId[r]?.name).join(', ')}.</p>
              ) : needKey ? (
                <div className="sz-keyhole">
                  <p className="sz-prompt">A zárhoz kulcs kell. Mit veszel elő a tárgytáskából?</p>
                  <div className="sz-bag">{bag.map((b) => <button key={b.id} type="button" className="sz-bagitem" onClick={() => tryItem(b)}><span aria-hidden="true">{b.icon}</span><small>{b.name}</small></button>)}</div>
                  <p role="status" className="small">{keyMsg}</p>
                </div>
              ) : (
                <>
                  <p className="sz-prompt">{cur.task.prompt}</p>
                  <TaskView task={cur.task} ans={ans[cur.id]} setAns={(v) => setAns((a) => ({ ...a, [cur.id]: v }))} solved={st.per[cur.id].solved} clues={clues} />
                  {st.per[cur.id].hints > 0 && (
                    <ol className="sz-hints">{(cur.hints || []).slice(0, st.per[cur.id].hints).map((h, k) => <li key={k}>💡 {h}</li>)}</ol>
                  )}
                  {<div role="status">{msg && <div className={msg.ok ? 'feedback ok' : 'feedback bad'}><b>{msg.text}</b>{msg.ok && cur.explain && <div className="mt-s">{cur.explain}</div>}</div>}</div>}
                  <div className="row gap wrap mt">
                    {!st.per[cur.id].solved && <button type="button" className="btn btn-primary" disabled={!ready(cur.task, ans[cur.id])} onClick={check}>Ellenőrzés</button>}
                    {!room.hintsOff && !st.per[cur.id].solved && st.per[cur.id].hints < Math.min(3, (cur.hints || []).filter(Boolean).length) && <button type="button" className="btn" onClick={hint}>💡 Segítség ({st.per[cur.id].hints + 1}/3)</button>}
                    {st.per[cur.id].solved && <button type="button" className="btn btn-primary" onClick={() => setOpen(null)}>Vissza a szobába</button>}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {st && ['won', 'timeout'].includes(st.phase) && (
          <Result individual={setup.mode === 'egyeni'} menet={menet} onGyors={onGyors} room={room} st={st} setSt={setSt} score={score} elapsed={elapsed} onExit={onExit} again={start} team={setup.team}
            resume={() => { setSt((s) => ({ ...s, phase: 'play', limit: 0, ended: null, paused: s.paused })); }} />
        )}
      </div>
      {createPortal(<TeamSheet room={room} teams={setup.teams} />, document.body)}
    </div>
  );
}

function Result({ individual, menet, onGyors, room, st, setSt, score, elapsed, onExit, again, resume, team }) {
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
      <div className="sz-tablewrap"><table className="table sz-table">
        <thead><tr><th>Tárgy</th><th>Készség</th><th>Állapot</th><th>Hibák</th><th>Segítség</th><th>Pont</th></tr></thead>
        <tbody>{score.rows.map((r) => <tr key={r.o.id}><td>{r.o.icon} {r.o.name}</td><td>{r.o.skill}</td><td>{r.solved ? '✔' : '–'}</td><td>{r.wrong}</td><td>{r.hints}</td><td>{r.pts}</td></tr>)}</tbody>
      </table></div>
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
          {!st.exitDone ? <button type="button" className="btn btn-primary" disabled={Object.keys(exAns).length < ex.length} onClick={() => { ex.forEach((q, k) => menet.valasz(exAns[k] === q.a, szovegBej('szabaduloszoba', q.q, q.o, q.o[q.a], q.o[exAns[k]], ''))); setSt((s) => ({ ...s, exitDone: true })); }}>Kilépőkártya ellenőrzése</button>
            : <p><b>Kilépőkártya: {exScore}/{ex.length}</b></p>}
        </div>
      )}
      {(!won || !ex.length || st.exitDone) && <MenetVege menet={menet} onUj={onGyors} ujCim="▶ Új gyors szoba" />}
      {won && !room.gyors && <TudasProba individual={individual} temak={room.era ? [room.era] : null} kor={room.place} />}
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
