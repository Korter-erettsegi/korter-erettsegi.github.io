// Időutazó séta: a Korszakok csarnokai görgethető 3D-s bejárása. A termek, tárgyak és kártyák a meglévő adatokból jönnek.
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import '@fontsource/cinzel/latin-600.css';
import '@fontsource/cinzel/latin-ext-600.css';
import { imgOf, LEVEL_NAME } from '../halls/data.js';
import { useObjects } from '../halls/Objects.jsx';
import { WALKS, STEP, clamp, hallTime, roomTime, sstep, total, where } from '../halls/seta/plan.js';
import './hallswalk.css';

const VH = 42; // egy „görgetési másodperc” ennyi képernyőmagasság-százalék
const saved = (b) => { try { return Number(sessionStorage.getItem(`korter-seta:${b}`)) || 0; } catch { return 0; } };
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function HallsWalk() {
  const { branch } = useParams(); const walk = WALKS[branch];
  const [rooms, setRooms] = useState(null); const [err, setErr] = useState('');
  useEffect(() => {
    setRooms(null); if (!walk) return;
    fetch(new URL('./data/csarnokok/teremkatalogus.json', document.baseURI)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((c) => setRooms(walk.rooms.map((id) => { const r = c.rooms.find((q) => q.id === id); return { ...r, img: new URL(imgOf(r.image), document.baseURI).href }; })))
      .catch(() => setErr('A termek adatai most nem tölthetők be.'));
  }, [branch]);
  if (!walk) return <div className="hl-page"><p>Nincs ilyen séta. <Link to="/csarnokok">Vissza a csarnokokhoz</Link></p></div>;
  return createPortal(<div className="sw" role="region" aria-label={`Időutazó séta – ${walk.name}`}>{rooms ? <Walk key={branch} branch={branch} walk={walk} rooms={rooms} /> : <Note text={err || 'Betöltés…'} branch={branch} />}</div>, document.body);
}
const Note = ({ text, branch }) => <div className="sw-note"><p>{text}</p><Link className="sw-btn" to={`/csarnokok/ag/${branch}`}>Termek listában</Link></div>;

function Walk({ branch, walk, rooms }) {
  const nav = useNavigate();
  const canvas = useRef(null); const scroller = useRef(null); const eng = useRef(null); const pins = useRef([]); const bars = useRef([]); const veil = useRef(null);
  const live = useRef({ cur: saved(branch), goal: 0, jump: 0 });
  const [phase, setPhase] = useState('tolt'); // tolt → kesz → bent | hiba
  const [ui, setUi] = useState({ i: 0, text: 'csarnok', pins: false, end: false });
  const [hot, setHot] = useState(null);
  const room = rooms[ui.i]; const ob = useObjects(room); const other = branch === 'magyar' ? 'egyetemes' : 'magyar';
  const resumed = useMemo(() => saved(branch) > 1, [branch]);
  const T = total(rooms.length);

  useEffect(() => {
    const reduced = reducedMotion(); const L = live.current; const e = createWalk0({ canvas: canvas.current, rooms, reduced });
    let raf = 0; let last = performance.now(); let time = 0; let shown = ''; let off = false; let slow = 0; let n = 0; let savedAt = 0;
    e.then((w) => {
      if (off) { w.dispose(); return; }
      eng.current = w; const sc = scroller.current;
      const max = () => sc.scrollHeight - sc.clientHeight;
      sc.scrollTop = clamp(L.cur / T) * max();
      const size = () => { const p = L.cur / T; w.resize(); sc.scrollTop = p * max(); };
      const move = (ev) => { if (ev.pointerType === 'mouse') { w.pointer.x = ev.clientX / window.innerWidth * 2 - 1; w.pointer.y = ev.clientY / window.innerHeight * 2 - 1; } };
      window.addEventListener('resize', size); window.addEventListener('pointermove', move);
      const lost = (ev) => { ev.preventDefault(); setPhase('hiba'); }; canvas.current.addEventListener('webglcontextlost', lost);
      const frame = (now) => {
        raf = requestAnimationFrame(frame); const took = now - last; last = now; const dt = Math.min(0.1, took / 1000); time += dt;
        if (L.entered && took < 250) { n++; if (took > 30) slow++; if (n >= 80) { if (slow > 40) w.slower(); n = slow = 0; } }
        L.goal = max() > 0 ? clamp(sc.scrollTop / max()) * T : 0;
        if (reduced) { const q = where(L.goal, rooms.length); L.cur = q.part === 'terem' ? roomTime(q.i) : hallTime(q.i) + (q.part === 'atkeles' ? STEP - 1e-3 : 0); } else {
          const d = (L.goal - L.cur) * (1 - Math.exp(-dt * 4)); L.cur += Math.sign(d) * Math.min(Math.abs(d), 3.6 * dt);
          if (Math.abs(L.goal - L.cur) < 1e-3) L.cur = L.goal;
        }
        if (L.jump) { L.cur = L.goal; L.jump--; }
        const s = w.render(L.cur, time, dt);
        if (!L.entered && s.ready) setPhase((p) => (p === 'tolt' ? 'kesz' : p));
        const inRoom = s.part === 'terem' && s.u > 0.06; const pinsOn = s.part === 'terem' && s.u > 0.12 && s.u < 0.97;
        const next = s.open > 0.55 && !s.last; const end = s.last && s.part === 'atkeles' && s.u > 0.45;
        const v = { i: next ? s.i + 1 : s.i, text: next || (s.part === 'csarnok' && s.u < 0.55) ? 'csarnok' : inRoom ? 'terem' : '', pins: pinsOn, end };
        const key = JSON.stringify(v); if (key !== shown) { shown = key; setUi(v); }
        if (veil.current) veil.current.style.opacity = s.last && s.part === 'atkeles' ? sstep(0.15, 0.7, s.u) * 0.9 : 0;
        bars.current.forEach((b, i) => { if (b) b.style.transform = `scaleX(${clamp((L.cur - i * STEP) / STEP)})`; });
        if (pinsOn) rooms[s.i].hotspots.forEach((h, k) => {
          const el = pins.current[k]; if (!el) return; const p = w.pin((h.rect[0] + h.rect[2] / 2) / 100, (h.rect[1] + h.rect[3] / 2) / 100);
          const ok = p && p[0] > 12 && p[0] < window.innerWidth - 12 && p[1] > 60 && p[1] < window.innerHeight - 30;
          el.style.visibility = ok ? '' : 'hidden'; if (ok) el.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`;
        });
        if (now - savedAt > 700) { savedAt = now; try { sessionStorage.setItem(`korter-seta:${branch}`, L.cur.toFixed(2)); } catch { /* nincs tárhely */ } }
      };
      raf = requestAnimationFrame(frame);
      L.stop = () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('pointermove', move); canvas.current?.removeEventListener('webglcontextlost', lost); w.dispose(); };
    }).catch(() => { if (!off) setPhase('hiba'); });
    const was = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { off = true; L.stop?.(); L.stop = null; document.body.style.overflow = was; };
  }, []);

  useEffect(() => { setHot(null); }, [ui.i, ui.pins]);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') { if (hot) setHot(null); else nav('/csarnokok'); } };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [hot]);

  const enter = () => { live.current.entered = true; setPhase('bent'); scroller.current.focus({ preventScroll: true }); };
  const go = (t) => { // ugrás egy korszakhoz: rövid elsötétítés, nem végigrepülés
    const sc = scroller.current; const f = canvas.current; f.style.opacity = 0;
    setTimeout(() => { sc.scrollTop = clamp(t / T) * (sc.scrollHeight - sc.clientHeight); live.current.jump = 2; setTimeout(() => { f.style.opacity = 1; }, 120); }, 260);
    sc.focus({ preventScroll: true });
  };
  const pick = (h) => { ob.onSpot(h); setHot(h); };
  const cards = hot && ob.cards?.[hot.id];
  const seen = (h) => (ob.cards?.[h.id] || []).length > 0 && ob.cards[h.id].every((c) => ob.prog.seen.includes(c.id));
  if (phase === 'hiba') return <Note text="Ezen az eszközön a 3D-s séta most nem indul el. A termek listából is bejárhatók." branch={branch} />;
  return (
    <div className={`sw-in${phase === 'bent' ? ' on' : ''}${room.sensitive ? ' quiet' : ''}`}>
      <div className="sw-scroll" ref={scroller} tabIndex={phase === 'bent' ? 0 : -1} aria-label="Görgess a sétához">
        <div className="sw-stage">
          <canvas ref={canvas} aria-hidden />
          <div className="sw-shade" aria-hidden /><div className="sw-veil" ref={veil} aria-hidden />

          {phase === 'bent' && <>
            <div className={`sw-title${ui.text === 'csarnok' && !ui.end ? ' on' : ''}`} aria-hidden={ui.text !== 'csarnok'}>
              <p>{room.period} · {ui.i + 1}/{rooms.length}</p><h1>{room.title}</h1>
            </div>
            <div className={`sw-room${ui.text === 'terem' && !hot ? ' on' : ''}`} inert={ui.text === 'terem' && !hot ? undefined : ''}>
              <p className="sw-k">{room.period}</p><h2>{room.title}</h2>
              {room.sensitive && <p className="sw-small">Ez a terem háborúkról, diktatúrákról, üldöztetésről is szól. <Link to="/csarnokok/emlekezet">Dokumentáció és emlékezet</Link></p>}
              <Link className="sw-btn" to={`/csarnokok/terem/${room.id}`}>Belépek a terembe</Link>
            </div>
            {ui.pins && <div className="sw-pins">{room.hotspots.map((h, k) => (
              <button key={`${room.id}/${h.id}`} ref={(el) => { pins.current[k] = el; }} type="button" className={`sw-pin${seen(h) && !room.sensitive ? ' seen' : ''}${hot?.id === h.id ? ' act' : ''}`} style={{ visibility: 'hidden' }} onClick={() => pick(h)}><i aria-hidden /><span>{h.name}</span></button>
            ))}</div>}
            {hot && <aside className="sw-card" role="dialog" aria-label={hot.name}>
              <button type="button" className="sw-x" onClick={() => setHot(null)} aria-label="Bezárás" autoFocus>×</button>
              <h2>{hot.name}</h2>
              {(cards || []).map((c) => <article key={c.id}><small>{c.type} · {LEVEL_NAME[c.level]}</small><h3>{c.t}</h3><p>{c.x}</p><p><b>Miért fontos?</b> {c.m}</p></article>)}
              {!cards && <p>Ehhez a tárgyhoz most nem tölthető be kártya.</p>}
              <Link className="sw-btn" to={`/csarnokok/terem/${room.id}`}>Tovább a terem gyűjteményéhez</Link>
            </aside>}
            <div className={`sw-end${ui.end ? ' on' : ''}`} inert={ui.end ? undefined : ''}>
              <h2>A séta végére értél</h2>
              <div><button type="button" className="sw-btn main" onClick={() => go(0)}>Újra az elejéről</button><Link className="sw-btn" to={`/csarnokok/seta/${other}`}>{WALKS[other].name}</Link><Link className="sw-btn" to="/csarnokok/ismetles">Ismétlés</Link></div>
            </div>
            <nav className="sw-rail" aria-label="Korszakok">{rooms.map((r, i) => (
              <button key={r.id} type="button" aria-current={i === ui.i ? 'step' : undefined} aria-label={`${r.period}: ${r.title}`} onClick={() => go(roomTime(i))}><i><b ref={(el) => { bars.current[i] = el; }} /></i><span>{r.period}</span></button>
            ))}</nav>
          </>}

          <header className="sw-top"><Link to="/csarnokok">← Csarnokok</Link><span className="sw-illu">Illusztráció, nem korabeli forrás</span></header>
          {phase !== 'bent' && <div className="sw-gate">
            <p className="sw-k">{walk.name}</p><h1>Időutazó séta</h1>
            <p>Görgess: a csarnokból berepülsz a képbe, a képből pedig a következő korszakba.</p>
            <button type="button" className="sw-btn main" disabled={phase !== 'kesz'} onClick={enter}>{phase !== 'kesz' ? 'Betöltés…' : resumed ? 'Folytatom' : 'Belépek'}</button>
            {resumed && phase === 'kesz' && <button type="button" className="sw-link" onClick={() => { scroller.current.scrollTop = 0; live.current.jump = 2; enter(); }}>Kezdem elölről</button>}
          </div>}
        </div>
        <div style={{ height: `${T * VH}vh` }} aria-hidden />
      </div>
    </div>
  );
}
// a three.js csak akkor töltődik le, amikor tényleg elindul a séta
const createWalk0 = (o) => import('../halls/seta/engine.js').then((m) => m.createWalk(o));
