// Birodalom 2 – közös, izometrikus világ, amelyet a valódi ismeretek alkalmazása fejleszt.
// Négy önálló világ: fiktív európai folyóparti város (5 korszak), maja városállam, inka hegyvidéki település, azték tavi város.
import { kerdez } from '../kerdez.js';
import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { srpc } from '../ai.js';
import { useMenet } from '../games/Menet.jsx';
import { szovegBej } from '../games/tudas.js';
import { useAuth } from '../App.jsx';
import { useHero, toast } from '../hero.jsx';
import { loadLexika } from '../data.js';
import { WORLDS, CATS, TERRAIN, FOODS, CROPS, foodAllowed, spr } from '../empire2/data.js';
import { generate, makeView, tart, toCell, canPlace, neigh, at } from '../empire2/engine.js';
import { draw, telepKep, ujKepnel } from '../empire2/taj.js';
import Empire from './Empire.jsx';
import './empire2.css';
import './kidont.css';

const NS = { europa: 18, maja: 15, inka: 15, aztek: 15 };
const GEN = { europa: 'river', maja: 'maja', inka: 'andok', aztek: 'to' };
const GEO_TK = { 1: '3. A geoszférák földrajza', 2: '4. A geoszférák kölcsönhatásai, a földrajzi övezetesség', 3: '6. A nemzetgazdaságtól a globális világgazdaságig', 4: '5. Átalakuló települések, eltérő demográfiai problémák a 21. században', 5: '10. Helyi problémák, globális kihívások, a fenntartható jövő dilemmái' };
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function freshState(world) {
  const seed = Math.floor(Math.random() * 1e9);
  const N = NS[world];
  return { v: 1, world, seed, N, era: 1, res: { anyag: 40, tudas: 10 }, cells: generate(GEN[world], seed, N), answered: [], known: [], flooded: [], days: 0, log: [] };
}

export default function Empire2() {
  const { student, isTeacher } = useAuth();
  if (!student) return isTeacher ? <Empire /> : <div className="container page"><p className="muted">A Birodalomhoz lépj be diákként.</p></div>;
  return <World />;
}

function World() {
  const hero = useHero();
  const [all, setAll] = useState(null);
  const [world, setWorld] = useState(() => localStorage.getItem('kortar-e2-world') || 'europa');
  const [st, setSt] = useState(null);
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState('');
  const dirty = useRef(false);

  useEffect(() => {
    srpc('empire2_get').then((d) => setAll(d || {})).catch((e) => { setErr(e.message); setAll({}); });
  }, []);
  useEffect(() => {
    if (!all) return;
    try { localStorage.setItem('kortar-e2-world', world); } catch { /* nincs */ }
    const s = all[world]?.state;
    setSt(s && Array.isArray(s.cells) ? s : null);
  }, [all, world]);

  // mentés: változás után rövid késleltetéssel; a szerver tárolja, így más gépen is visszatöltődik
  useEffect(() => {
    if (!st || !dirty.current) return undefined;
    setSaved('Mentés…');
    const id = setTimeout(() => {
      srpc('empire2_save', { p_world: st.world, p_state: st })
        .then(() => { dirty.current = false; setSaved('Mentve ✓'); setAll((a) => ({ ...a, [st.world]: { state: st } })); })
        .catch((e) => setSaved(`Nem sikerült menteni: ${e.message}`));
    }, 1200);
    return () => clearTimeout(id);
  }, [st]);
  const update = useCallback((fn) => { dirty.current = true; setSt((s) => fn(structuredClone(s))); }, []);

  if (!all) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  const W = WORLDS[world];
  return (
    <div className="e2-page">
      <div className="e2-worlds" role="tablist" aria-label="Világ">
        {Object.entries(WORLDS).map(([k, w]) => (
          <button key={k} role="tab" aria-selected={world === k} className={world === k ? 'on' : ''} onClick={() => setWorld(k)}>
            <b>{w.name}</b><span>{w.tag}</span>
          </button>
        ))}
        <Link to="/birodalom" className="e2-quest">📜 Történelmi kampányok</Link>
        <Link to="/ki-dont" className="e2-old">⚖️ Birodalmi küldetés: Ki dönt?</Link>
        <Link to="/birodalom/regi" className="e2-old">Régi birodalmam</Link>
      </div>
      {err && <div className="notice error">{err}</div>}
      {!st ? (
        <section className="e2-start panel">
          <h1>{W.name}</h1>
          <p className="lead">{W.intro}</p>
          <p>A település a tanult ismeretek alkalmazásával fejlődik: minden új épülettípushoz egy kérdésre kell helyesen válaszolnod, a <b>Tudáspróba</b> pedig építőanyagot és tudást hoz. Nincs pusztulás és nincs büntetés – a hibás döntést magyarázat és újratervezés követi.</p>
          <button className="btn btn-primary" onClick={() => { dirty.current = true; setSt(freshState(world)); }}>Megalapítom</button>
        </section>
      ) : <Boundary key={st.world}><Game st={st} update={update} hero={hero} saved={saved} /></Boundary>}
    </div>
  );
}

function Game({ st, update, hero, saved }) {
  const W = WORLDS[st.world];
  const catalog = useMemo(() => Object.fromEntries(W.buildings.map((b) => [b.id, b])), [W]);
  const era = W.eras[Math.min(st.era, W.eras.length) - 1];
  const wrap = useRef(null); const cvs = useRef(null);
  const [view, setView] = useState(null);
  const [zoom, setZoom] = useState(window.innerWidth < 760 ? 2.6 : 2.1);
  const [cur, setCur] = useState([Math.floor(st.N / 2), Math.floor(st.N / 2)]);
  const [tool, setTool] = useState(null); // épület-azonosító | 'ut' | null
  const [cat, setCat] = useState('lakas');
  const [quiz, setQuiz] = useState(null);
  const [dayMode, setDayMode] = useState(reduced() ? 'nap' : 'auto');
  const anim = useRef({});
  const people = useRef([]);
  const drag = useRef(null);
  const lex = useRef(null);
  useEffect(() => { loadLexika().then((d) => { lex.current = d; }).catch(() => {}); }, []);

  // ---------- statisztika ----------
  const stats = useMemo(() => {
    const s = { pop: 0, food: 0, income: 0, material: 0, knowledge: 0, culture: 0, energy: 0, water: 0, trade: 0, n: 0, thisEra: 0, pollution: 0, green: 0 };
    const fl = new Set(st.flooded || []);
    for (const c of st.cells) {
      const b = c.b && catalog[c.b]; if (!b) continue;
      s.n += 1; if (b.era === st.era) s.thisEra += 1;
      if (fl.has(`${c.x},${c.y}`)) continue;
      s.pop += b.pop || 0; s.food += b.food || 0; s.income += b.income || 0; s.material += b.material || 0; s.knowledge += b.knowledge || 0;
      s.culture += b.culture || 0; s.energy += b.energy || 0; s.water += b.water || 0; s.trade += b.trade ? 1 : 0; s.pollution += b.pollution || 0; s.green += b.green ? 1 : 0;
    }
    s.people = Math.min(s.pop, s.food * 3 + (st.world === 'europa' ? 0 : s.water * 2));
    return s;
  }, [st, catalog]);

  // ---------- méret és nézet ----------
  useEffect(() => {
    const el = wrap.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth; const h = Math.max(420, Math.min(760, w * 0.7));
      setView((v) => { const u = makeView(st.N, w, h, zoom); if (!v) { u.panY = h / 2 - u.oy - (st.N - 1) * u.hh; return tart(u); } const k = u.s / v.s; const kx = (v.w / 2 - v.ox - v.panX) * k; const ky = (v.h / 2 - v.oy - v.panY) * k; return tart({ ...u, panX: w / 2 - u.ox - kx, panY: h / 2 - u.oy - ky }); });   // nagyításkor a kép közepe marad a helyén
    });
    ro.observe(el); return () => ro.disconnect();
  }, [st.N, zoom]);

  // ---------- lakók (csak az európai világban van lakóatlasz) ----------
  useEffect(() => {
    if (!W.living) { people.current = []; return; }
    // a lakók az épületek melletti szabad földön és az utakon járnak
    const land = st.cells.filter((c) => !c.b && TERRAIN[c.t].build && (c.road || neigh(st.cells, st.N, c.x, c.y).some((n) => n.b)));
    const n = Math.min(window.innerWidth < 760 ? 16 : 34, stats.n ? 3 + Math.round(stats.people / 5) : 0);
    const sprites = Object.entries(W.living).filter(([e]) => Number(e) <= st.era).flatMap(([e, l]) => l.map((s) => [Number(e), s]));
    const recent = sprites.filter(([e]) => e >= st.era - 1);
    people.current = Array.from({ length: land.length ? n : 0 }, (_, i) => {
      const c = land[(i * 7 + Math.floor(i / land.length)) % land.length]; const pool = recent.length ? recent : sprites;
      return { x: c.x, y: c.y, tx: c.x, ty: c.y, wait: 400 + (i % 9) * 600, dir: 1, sprite: pool[i % pool.length][1] };
    });
  }, [stats.n, stats.people > 60, st.era, W]);

  // ---------- rajzolás (animáció, ha nincs csökkentett mozgás) ----------
  const frame = useRef(0);
  useEffect(() => {
    if (!view || !cvs.current) return undefined;
    const c = cvs.current; const dpr = window.devicePixelRatio || 1;
    c.width = view.w * dpr; c.height = view.h * dpr; c.style.width = `${view.w}px`; c.style.height = `${view.h}px`;
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const still = reduced();
    let raf = 0; let last = performance.now();
    const tick = (t) => {
      const dt = Math.min(100, t - last); last = t;
      // a lakók sétálnak: lassan, megállásokkal, csak járható mezőn (út, épület melletti föld)
      if (!still) for (const p of people.current) {
        const dx = p.tx - p.x; const dy = p.ty - p.y; const d = Math.hypot(dx, dy);
        if (d < 0.01) {
          p.wait -= dt; if (p.wait > 0) continue;
          const cell = at(st.cells, st.N, Math.round(p.x), Math.round(p.y));
          const opts = cell ? neigh(st.cells, st.N, cell.x, cell.y).filter((n) => !TERRAIN[n.t].water && !TERRAIN[n.t].rock && !TERRAIN[n.t].forest && (!n.b || n.road)) : [];
          if (opts.length) { const n = opts[Math.floor(Math.random() * opts.length)]; p.tx = n.x + (Math.random() - 0.5) * 0.5; p.ty = n.y + (Math.random() - 0.5) * 0.5; }
          p.wait = Math.random() < 0.6 ? 0 : 1200 + Math.random() * 4000;
        } else {
          const sp = 0.00034 * dt; p.x += (dx / d) * Math.min(sp, d); p.y += (dy / d) * Math.min(sp, d);
          p.dir = (dx - dy) < 0 ? -1 : 1;
        }
      }
      const night = dayMode === 'est' ? 0.32 : dayMode === 'auto' && !still ? Math.max(0, Math.sin(t / 60000 - 0.6) * 0.26) : 0;
      const b = tool && tool !== 'ut' ? catalog[tool] : null;
      const pv = b && cur && at(st.cells, st.N, cur[0], cur[1]) ? { img: b.img, ok: canPlace(st, cur[0], cur[1], b).ok } : null;
      draw(ctx, view, st, { t: still ? 0 : t, hover: cur, preview: pv, catalog, living: people.current, night, anim: anim.current, epit: b, csakUt: tool === 'ut' });
      if (!still) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // a képek betöltése után még egyszer (csökkentett mozgásnál is)
    let var_ = 0; if (still) ujKepnel(() => { clearTimeout(var_); var_ = setTimeout(() => requestAnimationFrame(tick), 120); });
    const again = setTimeout(() => requestAnimationFrame(tick), 600);
    frame.current += 1;
    return () => { cancelAnimationFrame(raf); clearTimeout(again); clearTimeout(var_); ujKepnel(null); };
  }, [view, st, cur, tool, dayMode, catalog]);

  // ---------- műveletek ----------
  const cellAt = (x, y) => at(st.cells, st.N, x, y);
  const selected = cur ? cellAt(cur[0], cur[1]) : null;

  const award = async (ref) => {
    if (!hero?.avatar) return;
    await hero.earn('birodalom', ref, null, 'a birodalom fejlesztéséért 🏛️');
  };

  const place = (x, y) => {
    if (!tool) return;
    if (tool === 'ut') {
      const c = cellAt(x, y);
      if (!c || c.b || !TERRAIN[c.t].build) { toast('Utat csak üres, beépíthető mezőre építhetsz.', 'info'); return; }
      if (c.road) return;
      if (st.res.anyag < 1) { toast('Nincs elég építőanyag. Oldj meg egy Tudáspróbát!', 'info'); return; }
      update((s) => { const k = at(s.cells, s.N, x, y); k.road = true; s.res.anyag -= 1; return s; });
      return;
    }
    const b = catalog[tool];
    if (!b) { setTool(null); return; }
    const chk = canPlace(st, x, y, b);
    if (!chk.ok) { toast(chk.why, 'bad'); return; }
    const need = b.cost;
    if ((st.res.anyag || 0) < (need.anyag || 0) || (st.res.tudas || 0) < (need.tudas || 0)) { toast('Nincs elég nyersanyag ehhez az épülethez. A Tudáspróba építőanyagot és tudást ad.', 'info'); return; }
    const doBuild = () => update((s) => {
      const c = at(s.cells, s.N, x, y); c.b = b.id; c.road = false;
      if (b.crop) c.crop = foodAllowed(b.crop, s.world, s.era) ? b.crop : null;
      s.res.anyag -= need.anyag || 0; s.res.tudas -= need.tudas || 0;
      if (!s.known.includes(b.id)) s.known.push(b.id);
      // a védőművek (csatorna, vizes élőhely) a közeli elöntött épületeket helyreállítják
      if (b.protect) s.flooded = (s.flooded || []).filter((k) => { const [fx, fy] = k.split(',').map(Number); return Math.abs(fx - x) + Math.abs(fy - y) > 4; });
      s.log = [`${era.name}: ${b.name} épült.`, ...(s.log || [])].slice(0, 30);
      anim.current[`${x},${y}`] = performance.now();
      return s;
    });
    if (!st.known.includes(b.id)) {
      const [q, ch, a0, why] = b.q;
      const order = ch.map((_, i) => i).sort(() => Math.random() - 0.5);
      const choices = order.map((i) => ch[i]); const a = order.indexOf(a0);
      setQuiz({ kind: 'build', title: `Új épület: ${b.name}`, q, choices, a, why, onOk: () => { doBuild(); award(`b:${st.world}:${b.id}`); } });
    } else doBuild();
  };

  const lexQuestion = (tk) => {
    const L = lex.current || [];
    const pool = L.filter((i) => i.tk === tk && i.x && i.x.length > 30 && !st.answered.includes(i.id));
    if (pool.length < 3) return null;
    const it = pool[Math.floor(Math.random() * pool.length)];
    const others = L.filter((o) => o.tk === tk && o.c === it.c && o.t !== it.t);
    const ds = []; while (ds.length < 2 && others.length) { const o = others.splice(Math.floor(Math.random() * others.length), 1)[0]; if (!ds.includes(o.t)) ds.push(o.t); }
    if (ds.length < 2) return null;
    const masked = it.x.replace(new RegExp(it.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '…');
    const choices = [it.t, ...ds].sort(() => Math.random() - 0.5);
    return { id: it.id, q: `Melyik ${it.c === 'személy' ? 'személyre' : it.c === 'évszám' ? 'évszámra' : it.c === 'topográfia' ? 'helyre' : 'fogalomra'} illik a leírás?`, text: masked, choices, a: choices.indexOf(it.t), why: it.x };
  };

  const tudasproba = () => {
    if (!lex.current) { toast('A kérdések még töltődnek…', 'info'); return; }
    const tk = Math.random() < 0.5 || st.world !== 'europa' ? era.tk : GEO_TK[st.era];
    const q = lexQuestion(tk) || lexQuestion(era.tk) || lexQuestion(GEO_TK[1]);
    if (!q) { toast('Ebből a témakörből minden kérdést megoldottál! 🎉', 'ok'); return; }
    setQuiz({ kind: 'lex', title: 'Tudáspróba', ...q, onOk: () => {
      const gain = 6 + stats.income + stats.material; const know = 3 + stats.knowledge;
      update((s) => { s.answered.push(q.id); s.days = (s.days || 0) + 1; s.res.anyag += gain; s.res.tudas += know; return s; });
      toast(`+${gain} építőanyag, +${know} tudás`, 'gold');
      award(`lex:${q.id}`);
    } });
  };

  const eraUp = () => {
    const next = W.eras[st.era];
    if (!next) return;
    const qs = [lexQuestion(next.tk), lexQuestion(GEO_TK[st.era + 1] || next.tk), lexQuestion(next.tk)].filter(Boolean);
    let k = 0;
    const ask = () => {
      const q = qs[k];
      if (!q) { // minden kérdés helyes → korszakváltás; árvízkockázat az ártéren védőmű nélkül
        update((s) => {
          s.era += 1;
          if (s.world === 'europa') {
            const prot = s.cells.filter((c) => c.b && catalog[c.b]?.protect);
            const fl = s.cells.filter((c) => c.b && c.t === 'arter' && !catalog[c.b]?.farm && !catalog[c.b]?.protect && !prot.some((p) => Math.abs(p.x - c.x) + Math.abs(p.y - c.y) <= 4)).map((c) => `${c.x},${c.y}`);
            s.flooded = [...new Set([...(s.flooded || []), ...fl])];
            if (fl.length) s.log = [`Áradás! ${fl.length} ártéri épületet elöntött a víz – nem pusztultak el, de amíg nincs a közelükben csatorna vagy vizes élőhely, nem termelnek.`, ...(s.log || [])];
          }
          s.log = [`Új korszak: ${next.name}.`, ...(s.log || [])].slice(0, 30);
          return s;
        });
        toast(`Új korszak: ${next.name}! Az eddigi épületek megmaradnak. 🎉`, 'ok');
        return;
      }
      setQuiz({ kind: 'era', title: `Korszakváltás – ${k + 1}/${qs.length}`, ...q, onOk: () => { award(`lex:${q.id}`); update((s) => { s.answered.push(q.id); return s; }); k += 1; setTimeout(ask, 50); } });
    };
    ask();
  };

  const demolish = async () => {
    if (!selected) return;
    if (selected.b) {
      const b = catalog[selected.b];
      if (!(await kerdez(`Lebontod: ${b.name}? Az építőanyag felét visszakapod.`))) return;
      update((s) => { const c = at(s.cells, s.N, selected.x, selected.y); c.b = null; c.crop = null; s.res.anyag += Math.floor((b.cost.anyag || 0) / 2); s.flooded = (s.flooded || []).filter((f) => f !== `${c.x},${c.y}`); return s; });
    } else if (selected.road) update((s) => { at(s.cells, s.N, selected.x, selected.y).road = false; return s; });
  };

  const setCrop = (food) => update((s) => { at(s.cells, s.N, selected.x, selected.y).crop = food; return s; });

  // ---------- egér, érintés, billentyűzet ----------
  const pos = (e) => { const r = cvs.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const onDown = (e) => { drag.current = { x: e.clientX, y: e.clientY, px: view.panX, py: view.panY, moved: false }; cvs.current.setPointerCapture?.(e.pointerId); };
  const onMove = (e) => {
    if (!view) return;
    if (drag.current) {
      const dx = e.clientX - drag.current.x; const dy = e.clientY - drag.current.y;
      // a húzás értékeit most olvassuk ki: a setView később fut le, amikor az egér már elengedve lehet (drag.current = null)
      if (Math.abs(dx) + Math.abs(dy) > 6) { drag.current.moved = true; const nx = drag.current.px + dx; const ny = drag.current.py + dy; setView((v) => tart({ ...v, panX: nx, panY: ny })); return; }
    }
    const c = toCell(view, ...pos(e)); if (c && (c[0] !== cur?.[0] || c[1] !== cur?.[1])) setCur(c);
  };
  const onUp = (e) => {
    const d = drag.current; drag.current = null;
    if (d?.moved) return;
    const c = toCell(view, ...pos(e)); if (!c) return;
    setCur(c);
    if (tool) place(c[0], c[1]);
  };
  const onKey = (e) => {
    const mv = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (mv) { e.preventDefault(); setCur(([x, y]) => [Math.max(0, Math.min(st.N - 1, x + mv[0])), Math.max(0, Math.min(st.N - 1, y + mv[1]))]); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (tool && cur) place(cur[0], cur[1]); }
    if (e.key === 'Escape') setTool(null);
    if (e.key === '+') setZoom((z) => Math.min(5, z + 0.3));
    if (e.key === '-') setZoom((z) => Math.max(1, z - 0.3));
  };

  const avail = W.buildings.filter((b) => b.era <= st.era);
  const cats = [...new Set(avail.map((b) => b.cat))];
  const nextEra = W.eras[st.era];
  const canEra = nextEra && stats.thisEra >= 4;
  const T = selected ? TERRAIN[selected.t] : null;
  const selB = selected?.b ? catalog[selected.b] : null;
  const flooded = selected && (st.flooded || []).includes(`${selected.x},${selected.y}`);
  const cropOpts = selB?.farm ? (selB.id === 'gyumolcsos' ? CROPS.orchard : CROPS.farm) : [];

  return (
    <div className="e2-game">
      <header className="e2-top">
        <div className="e2-title"><h1>{W.name}</h1><span>{era.name} · {W.tag}</span></div>
        <div className="e2-res" aria-label="Erőforrások">
          <span title="Építőanyag">🧱 <b>{st.res.anyag}</b></span>
          <span title="Tudás">📜 <b>{st.res.tudas}</b></span>
          <span title="Élelem (termelés)">🌾 <b>{stats.food}</b></span>
          <span title="Lakók (az élelem és a lakóhelyek szerint)">👥 <b>{stats.people}</b>/{stats.pop}</span>
          {stats.water > 0 && <span title="Vízellátás">💧 <b>{stats.water}</b></span>}
          {stats.energy > 0 && <span title="Megújuló energia">⚡ <b>{stats.energy}</b></span>}
        </div>
        <div className="e2-actions">
          <button className="btn btn-primary" onClick={tudasproba}>📜 Tudáspróba</button>
          {nextEra && <button className="btn" disabled={!canEra} onClick={eraUp} title={canEra ? '' : `Ehhez 4 épület kell ebből a korszakból (most ${stats.thisEra})`}>⏳ Új korszak: {nextEra.name}{!canEra ? ` (${stats.thisEra}/4)` : ''}</button>}
          <span className="e2-saved" aria-live="polite">{saved}</span>
        </div>
      </header>

      <div className="e2-layout">
        <aside className="e2-left" aria-label="Építés">
          <div className="e2-cats" role="tablist">
            {cats.map((c) => <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{CATS[c]}</button>)}
            <button role="tab" aria-selected={cat === 'ut'} className={cat === 'ut' ? 'on' : ''} onClick={() => { setCat('ut'); setTool('ut'); }}>Út</button>
          </div>
          <div className="e2-blist">
            {cat === 'ut' ? <p className="small muted">Kattints a mezőkre az út megépítéséhez (1 🧱/mező). Az út összeköti az épületeket.</p>
              : avail.filter((b) => b.cat === cat).map((b) => (
                <button key={b.id} className={`e2-bcard${tool === b.id ? ' on' : ''}`} aria-pressed={tool === b.id} onClick={() => setTool(tool === b.id ? null : b.id)}>
                  <img src={telepKep(b.img)} alt="" loading="lazy" />
                  <span><b>{b.name}</b><small>🧱 {b.cost.anyag || 0}{b.cost.tudas ? ` · 📜 ${b.cost.tudas}` : ''}{!st.known.includes(b.id) ? ' · ❓ kérdés' : ''}</small></span>
                </button>
              ))}
          </div>
          {tool && <button className="btn btn-sm full" onClick={() => setTool(null)}>Építés vége (Esc)</button>}
        </aside>

        <div className="e2-center">
          <div ref={wrap} className="e2-canvaswrap" style={{ background: `linear-gradient(${era.sky}, #9cb48a)` }}>
            <canvas ref={cvs} className="e2-canvas" tabIndex={0} role="application"
              aria-label={`${W.name} térképe. Nyilakkal mozoghatsz, Enterrel építhetsz, + és − gombbal nagyíthatsz.`}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={() => { drag.current = null; }} onKeyDown={onKey}
              onWheel={(e) => { if (e.ctrlKey || e.metaKey) return; setZoom((z) => Math.max(1, Math.min(5, z - Math.sign(e.deltaY) * 0.2))); }} />
            <div className="e2-zoom">
              <button onClick={() => setZoom((z) => Math.min(5, z + 0.3))} aria-label="Nagyítás">＋</button>
              <button onClick={() => setZoom((z) => Math.max(1, z - 0.3))} aria-label="Kicsinyítés">－</button>
              <button onClick={() => setView((v) => tart({ ...v, panX: 0, panY: v.h / 2 - v.oy - (st.N - 1) * v.hh }))} aria-label="Középre">⌖</button>
              <button onClick={() => setDayMode((m) => (m === 'nap' ? 'est' : m === 'est' ? (reduced() ? 'nap' : 'auto') : 'nap'))} aria-label="Napszak">{dayMode === 'nap' ? '☀️' : dayMode === 'est' ? '🌙' : '🌗'}</button>
            </div>
          </div>
          <p className="e2-sr" aria-live="polite">{selected ? `${selected.x + 1}. oszlop, ${selected.y + 1}. sor: ${T?.name}${selB ? `, ${selB.name}` : ''}` : ''}</p>
        </div>

        <aside className="e2-right panel" aria-label="Kiválasztott mező">
          {selected ? <>
            <h2 className="h3">{selB ? selB.name : T.name}</h2>
            <p className="small muted">{T.name}{T.info ? ` – ${T.info}` : ''}{selected.road ? ' · út' : ''}</p>
            {selB && <>
              {selB.img && <img className="e2-selimg" src={telepKep(selB.img)} alt="" />}
              <ul className="small e2-props">
                {selB.pop ? <li>👥 {selB.pop} lakó</li> : null}{selB.food ? <li>🌾 {selB.food} élelem</li> : null}{selB.income ? <li>🧱 +{selB.income} anyag / tudáspróba</li> : null}
                {selB.material ? <li>🪨 +{selB.material} kő</li> : null}{selB.knowledge ? <li>📜 +{selB.knowledge} tudás</li> : null}{selB.water ? <li>💧 {selB.water} vízellátás</li> : null}
                {selB.energy ? <li>⚡ {selB.energy} megújuló energia</li> : null}{selB.protect ? <li>🛡️ árvízvédelem a környéken</li> : null}
              </ul>
              {flooded && <p className="notice small">🌊 Elöntötte az áradás. Építs a közelébe csatornát (vagy később ártéri vizes élőhelyet), és újra működik. Tanulság: az ártér termékeny, de a lakó- és középületeknek jobb a magaspart.</p>}
              {cropOpts.length > 0 && (
                <div className="e2-crops">
                  <div className="field-label">Termény</div>
                  {cropOpts.map((f) => {
                    const ok = foodAllowed(f, st.world, st.era);
                    return (
                      <button key={f} className={`e2-crop${selected.crop === f ? ' on' : ''}`} disabled={!ok} onClick={() => setCrop(f)} title={FOODS[f].note || ''}>
                        <img src={spr(`elelmiszer/${f}`)} alt="" />{FOODS[f].name}{!ok && <small>{FOODS[f].worlds[st.world] ? ` – ${W.eras[FOODS[f].worlds[st.world] - 1]?.name || ''}tól` : ' – itt nem elérhető'}</small>}
                      </button>
                    );
                  })}
                  {selected.crop && FOODS[selected.crop]?.note && <p className="small muted">{FOODS[selected.crop].note}</p>}
                </div>
              )}
            </>}
            {(selB || selected.road) && <button className="btn btn-sm" onClick={demolish}>Lebontás</button>}
            {!selB && T.build && !tool && <p className="small">Válassz bal oldalt egy épületet, és tedd erre a mezőre.</p>}
          </> : <p className="muted">Válassz mezőt a térképen.</p>}
          <details className="e2-log"><summary>Krónika</summary><ul className="small">{(st.log || []).map((l, i) => <li key={i}>{l}</li>)}</ul></details>
          <details className="e2-foods"><summary>Élelmiszerek ebben a világban</summary>
            <div className="e2-foodgrid">{Object.entries(FOODS).map(([k, f]) => { const ok = foodAllowed(k, st.world, st.era); return <span key={k} className={ok ? '' : 'no'} title={f.note || ''}><img src={spr(`elelmiszer/${k}`)} alt="" />{f.name}</span>; })}</div>
            <p className="small muted">A halványak ebben a világban vagy korszakban nem érhetők el (pl. a kukorica, burgonya, paradicsom és kakaó a középkori Európában még ismeretlen; a prekolumbián Amerikában nincs búza, olíva, európai sajt).</p>
          </details>
        </aside>
      </div>
      <p className="muted small e2-note">{W.intro}</p>

      {quiz && <Quiz quiz={quiz} onClose={() => setQuiz(null)} />}
    </div>
  );
}

// hiba esetén ne legyen üres a képernyő: üzenet és újratöltés, a mentett állapot megmarad
class Boundary extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { try { window.Sentry?.captureException?.(err); } catch { /* nincs */ } console.error(err); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="panel e2-start" role="alert">
        <h2 className="h3">Hiba történt a térkép rajzolásakor</h2>
        <p>A birodalmad el van mentve, nem veszett el semmi. Kattints az újratöltésre.</p>
        <p className="muted small">{String(this.state.err?.message || this.state.err)}</p>
        <button className="btn btn-primary" onClick={() => this.setState({ err: null })}>Újratöltés</button>
      </div>
    );
  }
}

function Quiz({ quiz, onClose }) {
  const menet = useMenet('birodalom');
  const [pick, setPick] = useState(null);
  const ok = pick === quiz.a;
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="e2-modal" role="dialog" aria-modal="true" aria-labelledby="e2q" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="e2-modal-in panel" ref={ref} tabIndex={-1}>
        <p className="e2-kicker">{quiz.title}</p>
        <h2 id="e2q" className="h3">{quiz.q}</h2>
        {quiz.text && <blockquote className="e2-def">{quiz.text}</blockquote>}
        <div className="e2-choices">
          {quiz.choices.map((c, i) => (
            <button key={c} className={`kd-choice${pick === i ? (i === quiz.a ? ' right' : ' wrong') : ''}`} disabled={ok} onClick={() => { if (pick === null) menet.jegyezd(i === quiz.a, szovegBej('birodalom', [quiz.q, quiz.text].filter(Boolean).join(' '), quiz.choices, quiz.choices[quiz.a], c, quiz.why)); setPick(i); }}>
              <span className="kd-letter" aria-hidden>{'ABC'[i]}</span>{c}
            </button>
          ))}
        </div>
        {pick !== null && <p className={`kd-why ${ok ? 'ok' : 'no'}`} role="status"><b>{ok ? 'Helyes!' : 'Nem egészen – gondold át, és próbáld újra.'}</b> {ok ? quiz.why : ''}</p>}
        <div className="row gap">
          {ok ? <button className="btn btn-primary" onClick={() => { onClose(); quiz.onOk(); }}>Tovább</button> : <button className="btn" onClick={onClose}>Most nem</button>}
        </div>
      </div>
    </div>
  );
}
