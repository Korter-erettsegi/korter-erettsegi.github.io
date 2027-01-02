// Tanulás – a tananyag áttekintő nézetei egységes, sötét, letisztult megjelenéssel:
//  - TimeBands: történelem (érettségi) – három nézet: korszakonként, listában vagy időskálás idővonalon
//  - LessonGrid: történelem 5–8. és földrajz 9–11. – témakör-oszlopok, sávonként a leckék
//  - GeoBoard: földrajz 5–8. – témakör-kártyák a fejezetekkel
// Mindegyikben: szűrők, kereső (címre, sorszámra és érettségi témakörre), nagyítás, teljes képernyő, súgóbuborék.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UNIVERSAL, HUNGARIAN, tpos, TICKS, yearLabel } from '../studyEras.js';
import { subtopicsOfLesson } from '../altemak.js';
import { subtopicById, topicByKey } from '../graphics.js';
import { useFullscreen } from '../FullscreenBox.jsx';
import { useVizsgaszint } from '../vizsgaszint.js';
import { isEmeltMat } from '../subject.jsx';
import { szintSzuro, korszakCsoportok } from '../idovonalNezet.js';
import './timeline.css';

// ---------- közös ----------
export const ERAS = [[476, '#10B981', 'Ókor'], [1492, '#F59E0B', 'Középkor'], [1789, '#3B82F6', 'Kora újkor'], [1914, '#8B5CF6', 'Újkor'], [Infinity, '#F43F5E', 'Jelenkor']];
const eraOfYear = (y) => ERAS.find(([to]) => y < to);
const NEUTRAL = '#64748B';
const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const words = (q) => norm(q).split(/\s+/).filter(Boolean);
// a lecke érettségi témakörei (a követelményrendszer altémái)
const topicsOf = (num, label) => subtopicsOfLesson(num, label).map((id) => {
  const s = subtopicById(id); const t = s && topicByKey(s.key);
  return s ? `${t ? `${t.title} – ` : ''}${s.title}` : null;
}).filter(Boolean);
// „1.5.1. Cím” → ['1.5.1.', 'Cím']
const splitNum = (title, num) => {
  const m = String(title || '').match(/^\s*((?:\d+\.)+\d*(?:[-–]\d+)?\.?|[IVX]+\.(?:\d+(?:[-–]\d+)?)?\.?)\s+(.*)$/);
  return m ? [m[1].replace(/\.?$/, '.'), m[2]] : [num ? `${num}.` : '', title];
};
const getStore = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const setStore = (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* nincs tárhely */ } };

function useView(key, defZoom = 1) {
  const [lane, setLane] = useState(() => getStore(`kortar-${key}-lane`, 'all'));
  const [zoom, setZoom] = useState(() => Number(getStore(`kortar-${key}-zoom`, defZoom)) || defZoom);
  const [reqOnly, setReqOnly] = useState(false);
  const [q, setQ] = useState('');
  const [tip, setTip] = useState(null);
  useEffect(() => { setStore(`kortar-${key}-lane`, lane); setStore(`kortar-${key}-zoom`, zoom); }, [lane, zoom]);
  useEffect(() => { setTip(null); }, [q, reqOnly, lane]);
  const zoomBy = (d) => setZoom((z) => Math.min(6, Math.max(0.6, Math.round((z + d) * 10) / 10)));
  const fs = useFullscreen();
  return { lane, setLane, zoom, setZoom, zoomBy, reqOnly, setReqOnly, q, setQ, tip, setTip, fs };
}

// a terület megfogása és húzása egérrel (érintőképernyőn a böngésző magától görget)
function useDragPan(ref) {
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    let st = null;
    const down = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (e.target.closest('input, button, a, .tb-scrub')) return;
      st = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop, moved: false, id: e.pointerId };
      el.dataset.dragged = '';
    };
    const move = (e) => {
      if (!st) return;
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!st.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!st.moved) { st.moved = true; el.classList.add('tb-grabbing'); el.setPointerCapture?.(st.id); window.getSelection?.()?.removeAllRanges(); }
      el.scrollLeft = st.l - dx; el.scrollTop = st.t - dy;
      e.preventDefault();
    };
    const up = () => {
      if (st?.moved) { el.dataset.dragged = '1'; setTimeout(() => { el.dataset.dragged = ''; }, 0); }
      st = null; el.classList.remove('tb-grabbing');
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);
}

// a kártya: halvány sorszám, alatta a cím legfeljebb két sorban; bal oldali színcsík
function Card({ v, acc, done, extra, num, title, tipData, to, style, onOpen }) {
  const nav = useNavigate();
  const go = (e) => { if (e?.currentTarget?.closest('.timebands-wrap')?.dataset.dragged === '1') return; if (onOpen) { v.setTip(null); onOpen(); } else nav(to); };
  const show = (e) => v.setTip({ ...tipData, x: e.clientX, y: e.clientY });
  return (
    <div className={`tb-card${done ? ' done' : ''}${extra ? ' extra' : ''}`} style={{ '--acc': acc, ...style }} role={onOpen ? 'button' : 'link'} tabIndex={0}
      aria-label={`${num} ${title}`}
      onClick={go} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }}
      onMouseEnter={show} onMouseMove={show} onMouseLeave={() => v.setTip(null)}
      onFocus={(e) => { const r = e.currentTarget.getBoundingClientRect(); v.setTip({ ...tipData, x: r.left + 20, y: r.bottom }); }} onBlur={() => v.setTip(null)}>
      {(num || done) && <span className="tb-num">{done ? '✓ ' : ''}{num}{extra ? ' · kiegészítő' : ''}</span>}
      <span className="tb-title">{title}</span>
    </div>
  );
}

function Tip({ tip }) {
  if (!tip) return null;
  return (
    <div className="tb-tip" role="tooltip" style={{ left: Math.max(8, Math.min(tip.x + 14, window.innerWidth - 340)), top: Math.max(8, Math.min(tip.y + 16, window.innerHeight - 170)) }}>
      <b>{tip.title}</b>
      {tip.sub && <div className="tb-tip-y" style={{ color: tip.acc }}>{tip.sub}</div>}
      {tip.topics?.length > 0 && <div className="tb-tip-t">📌 {tip.topics.join(' · ')}</div>}
      {tip.mat && <div className="tb-tip-m">{tip.mat}</div>}
    </div>
  );
}

function Toolbar({ v, lanes, req, zoom = true, legend, placeholder, children }) {
  return (
    <div className="tb-toolbar" role="toolbar" aria-label="Szűrés és nézet">
      {children}
      {(lanes || req) && <div className="tb-seg" role="group" aria-label="Szűrő">
        {lanes && [['all', 'Összes'], ...lanes].map(([k, t]) => (
          <button key={k} className={v.lane === k ? 'on' : ''} aria-pressed={v.lane === k} onClick={() => v.setLane(k)}>{t}</button>
        ))}
        {req && <button className={v.reqOnly ? 'on' : ''} aria-pressed={v.reqOnly} onClick={() => v.setReqOnly((x) => !x)} title="Csak az érettségi követelmény témaköreihez kapcsolt leckék">Érettségi követelmény</button>}
      </div>}
      <div className="tb-search">
        <span aria-hidden="true">🔎</span>
        <input type="search" value={v.q} onChange={(e) => v.setQ(e.target.value)} placeholder={placeholder || 'Keresés: lecke, sorszám vagy téma'} aria-label="Keresés leckére vagy témára" autoComplete="off" />
        {v.q && <button className="tb-x" onClick={() => v.setQ('')} aria-label="Keresés törlése">✕</button>}
      </div>
      {zoom && <div className="tb-zoom" role="group" aria-label="Nagyítás">
        <button onClick={() => v.zoomBy(-0.2)} aria-label="Kicsinyítés">−</button>
        <span>{Math.round(v.zoom * 100)}%</span>
        <button onClick={() => v.zoomBy(0.2)} aria-label="Nagyítás">+</button>
      </div>}
      <button className="tb-fs" onClick={v.fs.toggle} title={v.fs.on ? 'Kilépés a teljes képernyőből (Esc)' : 'Teljes képernyő'}>{v.fs.on ? '✕ Kilépés' : '⛶ Teljes képernyő'}</button>
      {legend && <div className="tb-legend" aria-hidden="true">{legend.map(([c, n]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</div>}
    </div>
  );
}

function Count({ v, n }) {
  if (!v.q && !v.reqOnly) return null;
  return <p className="tb-count">{n ? `${n} lecke felel meg.` : 'Nincs ilyen lecke. Próbálj más szót, vagy kapcsold ki a szűrőt.'}</p>;
}

const shellClass = (v) => `tb-shell${v.fs.on ? ' fs-on tb-full' : ''}${v.fs.pseudo ? ' fs-pseudo' : ''}`;

// címkék elhelyezése szintekre, hogy ne takarják egymást
function stack(items, gap = 8, maxLevels = 4) {
  const ends = [];
  return items.map((it) => {
    let l = ends.findIndex((e) => e < it.x - gap);
    if (l < 0) { l = ends.length < maxLevels ? ends.length : ends.indexOf(Math.min(...ends)); }
    ends[l] = it.x + it.w;
    return { ...it, l };
  });
}

// tpos megfordítása: helyzet (0–1) → évszám
const yearAt = (f) => { let lo = -3000, hi = 2026; for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (tpos(m) < f) lo = m; else hi = m; } return Math.round(lo); };
const SCRUB_TICKS = [-3000, -1000, 0, 500, 1000, 1500, 1800, 1900, 2000];

// csúszka az idővonal fölött: az egész időszalag kicsiben, rajta a látható szakasz ablaka
function Scrubber({ wrapRef, W, PAD, dep, onRange }) {
  const span = W - PAD - 30;
  const [win, setWin] = useState([0, 0.3]);
  const strip = useRef(null);
  const drag = useRef(null);
  const [live, setLive] = useState(null); // szél húzása közben a kijelölt szakasz
  const read = () => {
    const el = wrapRef.current; if (!el) return;
    const a = (el.scrollLeft) / span, b = (el.scrollLeft + el.clientWidth - PAD) / span;
    setWin([Math.max(0, a), Math.min(1, b)]);
  };
  useEffect(() => {
    const el = wrapRef.current; if (!el) return undefined;
    read(); el.addEventListener('scroll', read, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(read) : null; ro?.observe(el);
    return () => { el.removeEventListener('scroll', read); ro?.disconnect(); };
  }, [W, dep]);
  const goTo = (f, smooth) => { const el = wrapRef.current; if (!el) return; const w = win[1] - win[0]; el.scrollTo({ left: Math.max(0, (f - w / 2) * span), behavior: smooth ? 'smooth' : 'auto' }); };
  const fracOf = (e) => { const r = strip.current.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
  const down = (e) => {
    e.preventDefault();
    strip.current.setPointerCapture?.(e.pointerId);
    const edge = e.target.dataset?.edge;
    if (edge) { drag.current = { edge }; setLive([...win]); return; }
    const f = fracOf(e); const mid = (win[0] + win[1]) / 2; const inside = f >= win[0] && f <= win[1];
    drag.current = { off: inside ? f - mid : 0 };
    goTo(f - drag.current.off, !inside);
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const f = fracOf(e);
    if (d.edge) setLive((r) => (d.edge === 'l' ? [Math.min(f, r[1] - 0.02), r[1]] : [r[0], Math.max(f, r[0] + 0.02)]));
    else goTo(f - d.off, false);
  };
  const up = () => {
    const d = drag.current; drag.current = null;
    if (d?.edge && live) { onRange(live[0], live[1]); setLive(null); }
  };
  const key = (e) => {
    const d = { ArrowLeft: -0.03, ArrowRight: 0.03, PageUp: -0.15, PageDown: 0.15 }[e.key];
    const mid = (win[0] + win[1]) / 2;
    if (d) { e.preventDefault(); goTo(mid + d, true); } else if (e.key === 'Home') goTo(0, true); else if (e.key === 'End') goTo(1, true);
  };
  const [a, b] = live || win;
  const y0 = yearAt(a), y1 = yearAt(b);
  const all = !live && a <= 0.001 && b >= 0.999;
  return (
    <div className={`tb-scrub${all ? ' all' : ''}`} ref={strip} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      role="slider" tabIndex={0} aria-label="Időszalag csúszka: húzd az ablakot, vagy a széleit a nagyításhoz" aria-valuemin={-3000} aria-valuemax={2026} aria-valuenow={yearAt((a + b) / 2)}
      aria-valuetext={`${yearLabel(y0)} – ${yearLabel(y1)}`} onKeyDown={key}>
      <div className="tb-scrub-track">
        {UNIVERSAL.map((e) => <i key={e.name} style={{ left: `${tpos(e.from) * 100}%`, width: `${(tpos(e.to) - tpos(e.from)) * 100}%`, background: eraOfYear(e.from)[1] }} title={e.name} />)}
      </div>
      {SCRUB_TICKS.map((t) => <span key={t} className="tb-scrub-tick" style={{ left: `${tpos(t) * 100}%` }}>{yearLabel(t)}</span>)}
      <div className={`tb-scrub-win${live ? ' sizing' : ''}`} style={{ left: `${a * 100}%`, width: `${Math.max(1.5, (b - a) * 100)}%` }}>
        <b className="tb-scrub-h l" data-edge="l" title="Húzd a nagyításhoz" />
        <b className="tb-scrub-h r" data-edge="r" title="Húzd a nagyításhoz" />
        <span>{all ? 'Az egész idővonal – húzd a széleket a nagyításhoz' : `${yearLabel(y0)} – ${y1 >= 2026 ? 'ma' : yearLabel(y1)}`}</span>
      </div>
    </div>
  );
}

// ---------- történelem (érettségi): korszakok, lista és időskálás idővonal ----------
const leckeUt = (c) => `/tanulas/${c.mat.id}/${c.idx}${c.subK != null ? `?al=${c.subK}` : ''}`;
const leckeKulcs = (c) => `${c.mat.id}:${c.key ?? c.idx}`;
const evek = (c) => `${yearLabel(c.from)}${c.to !== c.from ? ` – ${c.to >= 2026 ? 'ma' : yearLabel(c.to)}` : ''}`;
const SAVOK = { egyetemes: 'Egyetemes', magyar: 'Magyar', vegyes: 'Egyetemes és magyar' };
const NEZETEK = [['korszak', 'Korszakok'], ['lista', 'Lista'], ['ido', 'Idővonal']];

// korszakonként nagy, teljes című kártyák, az egyetemes és a magyar leckék egymás mellett
function KorszakNezet({ csoportok, lane, done, keres }) {
  const [valasztott, setValasztott] = useState(() => getStore('kortar-tb-korszak', ERAS[0][2]));
  const van = csoportok.some((g) => g.nev === valasztott) ? valasztott : csoportok[0]?.nev;
  const valt = (n) => { setValasztott(n); setStore('kortar-tb-korszak', n); };
  // keresés közben minden korszak találata látszik
  const lathato = keres ? csoportok : csoportok.filter((g) => g.nev === van);
  const oszlopok = [['uni', 'Egyetemes történelem', (c) => c.scope !== 'magyar'], ['hun', 'Magyar történelem', (c) => c.scope !== 'egyetemes']].filter(([k]) => lane === 'all' || lane === k);
  return (
    <div className="ke">
      {!keres && <div className="ke-sav" role="group" aria-label="Korszak">
        {csoportok.map((g) => (
          <button key={g.nev} type="button" className={g.nev === van ? 'on' : ''} aria-pressed={g.nev === van} style={{ '--acc': g.szin }} onClick={() => valt(g.nev)}>
            <b>{g.nev}</b><small>{g.leckek.filter((c) => done.has(leckeKulcs(c))).length} / {g.leckek.length} kész</small>
          </button>
        ))}
      </div>}
      {lathato.map((g) => (
        <section key={g.nev} className="ke-korszak" style={{ '--acc': g.szin }} aria-label={g.nev}>
          {keres && <h3>{g.nev}</h3>}
          <div className="ke-oszlopok">
            {oszlopok.map(([k, cim, jo]) => {
              const l = g.leckek.filter(jo);
              return l.length > 0 && (
                <div key={k}>
                  <h4>{cim}</h4>
                  <ul>{l.map((c) => (
                    <li key={leckeKulcs(c)}><Link className="ke-lecke" to={leckeUt(c)}>
                      <small>{done.has(leckeKulcs(c)) ? '✓ ' : ''}{c.numTxt ? `${c.numTxt} · ` : ''}{evek(c)}</small>
                      <b>{c.titleTxt}</b>
                    </Link></li>
                  ))}</ul>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

// minden lecke egymás alatt, időrendben, teljes címmel
function ListaNezet({ csoportok, done }) {
  return (
    <div className="ke kl">
      {csoportok.map((g) => (
        <section key={g.nev} style={{ '--acc': g.szin }} aria-label={g.nev}>
          <h3>{g.nev}</h3>
          <ul>{g.leckek.map((c) => (
            <li key={leckeKulcs(c)}><Link className="kl-sor" to={leckeUt(c)}>
              <b>{done.has(leckeKulcs(c)) ? '✓ ' : ''}{c.numTxt} {c.titleTxt}</b>
              <small>{evek(c)} · {SAVOK[c.scope]}</small>
            </Link></li>
          ))}</ul>
        </section>
      ))}
    </div>
  );
}

// az idővonalon kiválasztott lecke teljes címmel, innen nyílik meg
function LeckeAblak({ c, done, onClose }) {
  const gomb = useRef(null);
  useEffect(() => {
    const elozo = document.activeElement;
    gomb.current?.focus();
    return () => elozo?.focus?.({ preventScroll: true });
  }, []);
  // az Esc csak ezt az ablakot zárja be, a fókusz az ablakon belül marad
  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); }
    if (e.key === 'Tab') {
      const l = [...e.currentTarget.querySelectorAll('a, button')]; const i = l.indexOf(document.activeElement);
      e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length]?.focus();
    }
  };
  const [, acc, era] = eraOfYear(c.from);
  return (
    <div className="ka-hatter" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ka" role="dialog" aria-modal="true" aria-labelledby="ka-cim" style={{ '--acc': acc }} onKeyDown={key}>
        <small>{done.has(leckeKulcs(c)) ? '✓ ' : ''}{c.numTxt ? `${c.numTxt} · ` : ''}{evek(c)} · {era}</small>
        <h3 id="ka-cim">{c.titleTxt}</h3>
        {c.topics.length > 0 && <p>Érettségi témakör: {c.topics.join(' · ')}</p>}
        <div className="ka-gombok">
          <Link ref={gomb} className="btn btn-primary" to={leckeUt(c)}>Lecke megnyitása</Link>
          <button type="button" className="btn" onClick={onClose}>Bezárás</button>
        </div>
      </div>
    </div>
  );
}

export function TimeBands({ chapters, done }) {
  const v = useView('tb', 1.3);
  const [nezet, setNezet] = useState(() => { const n = getStore('kortar-tb-nezet', 'korszak'); return NEZETEK.some(([k]) => k === n) ? n : 'korszak'; });
  const [szint, setSzint] = useVizsgaszint();
  const [nyitott, setNyitott] = useState(null);
  const valt = (n) => { setNezet(n); setStore('kortar-tb-nezet', n); v.setTip(null); setNyitott(null); };
  const all = useMemo(() => chapters.map((c) => {
    const [num, title] = splitNum(c.title, c.num);
    const topics = c.num ? topicsOf(c.num, c.title) : [];
    return { ...c, numTxt: num, titleTxt: title, topics, hay: norm(`${c.title} ${c.num || ''} ${c.mat.title} ${topics.join(' ')}`) };
  }), [chapters]);
  const ws = words(v.q);
  const list = szintSzuro(all, szint, (c) => isEmeltMat(c.mat)).filter((c) => (!v.reqOnly || c.topics.length) && ws.every((w) => c.hay.includes(w)));
  const other = list.filter((c) => c.scope === 'egyeb');
  const savban = list.filter((c) => c.scope !== 'egyeb' && (v.lane === 'all' || c.scope === 'vegyes' || c.scope === (v.lane === 'uni' ? 'egyetemes' : 'magyar')));
  const csoportok = korszakCsoportok(savban, ERAS);
  const ido = nezet === 'ido';

  return (
    <div className={shellClass(v)} ref={v.fs.ref}>
      <Toolbar v={v} lanes={[['uni', 'Egyetemes'], ['hun', 'Magyar']]} req zoom={ido} legend={ido ? ERAS.map(([, c, n]) => [c, n]) : null} placeholder="Keresés: lecke, sorszám vagy téma (pl. reformáció, 1.5.1)">
        <div className="tb-seg" role="group" aria-label="Nézet">
          {NEZETEK.map(([k, t]) => <button key={k} className={nezet === k ? 'on' : ''} aria-pressed={nezet === k} onClick={() => valt(k)}>{t}</button>)}
        </div>
        <div className="tb-seg" role="group" aria-label="Vizsgaszint">
          {[['kozep', 'Középszint'], ['emelt', 'Emelt szint']].map(([k, t]) => <button key={k} className={szint === k ? 'on' : ''} aria-pressed={szint === k} onClick={() => setSzint(k)}>{t}</button>)}
        </div>
      </Toolbar>
      <Count v={v} n={savban.length + other.length} />
      {nezet === 'korszak' && <KorszakNezet csoportok={csoportok} lane={v.lane} done={done} keres={!!v.q} />}
      {nezet === 'lista' && <ListaNezet csoportok={csoportok} done={done} />}
      {ido && <IdoSav v={v} list={list} done={done} onOpen={setNyitott} />}
      <Tip tip={v.tip} />
      {nyitott && <LeckeAblak c={nyitott} done={done} onClose={() => setNyitott(null)} />}
      {other.length > 0 && (
        <div className="study-chips" style={{ marginTop: 8 }}>
          <span className="small muted">Korszakhoz nem köthető fejezetek:</span>
          {other.map((c) => <Link key={`${c.mat.id}-${c.idx}`} className="study-chip" to={`/tanulas/${c.mat.id}/${c.idx}`}>{c.title}</Link>)}
        </div>
      )}
    </div>
  );
}

// az időskálás idővonal két sávval
function IdoSav({ v, list, done, onOpen }) {
  const wrapRef = useRef(null);
  useDragPan(wrapRef);
  const [cw, setCw] = useState(0);
  useEffect(() => {
    const el = wrapRef.current; if (!el) return undefined;
    const f = () => setCw(el.clientWidth);
    f(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(f) : null; ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const PAD = 190;
  const W = Math.max(Math.round(2400 * v.zoom), cw);
  const x = (y) => PAD + tpos(y) * (W - PAD - 30);
  // a csúszkán kijelölt szakasz kitölti a képernyőt
  const pending = useRef(null);
  const onRange = (a, b) => {
    const el = wrapRef.current; if (!el) return;
    const w = Math.max(0.02, b - a);
    const z = Math.min(6, Math.max(0.6, ((el.clientWidth - PAD) / w + PAD + 30) / 2400));
    pending.current = a;
    v.setZoom(Math.round(z * 100) / 100);
  };
  useEffect(() => {
    const el = wrapRef.current;
    if (el && pending.current != null) { el.scrollLeft = pending.current * (W - PAD - 30); pending.current = null; }
  }, [W]);
  const CARD_H = 70, GAP = 10, RH = CARD_H + GAP, CARD_MIN = 230;
  const rows = (src) => {
    const ends = [];
    return [...src].sort((a, b) => a.from - b.from).map((c) => {
      const x0 = x(c.from), x1 = Math.max(x(c.to), x0 + CARD_MIN);
      let r = ends.findIndex((e) => e < x0 - GAP);
      if (r < 0) { r = ends.length; ends.push(0); }
      ends[r] = x1;
      return { ...c, x0, x1, r };
    });
  };
  const showU = v.lane !== 'hun', showH = v.lane !== 'uni';
  const uni = showU ? rows(list.filter((c) => c.scope === 'egyetemes' || c.scope === 'vegyes')) : [];
  const hun = showH ? rows(list.filter((c) => c.scope === 'magyar' || c.scope === 'vegyes')) : [];
  const nRows = (l) => Math.max(1, ...l.map((c) => c.r + 1));

  // korszaknevek és jelzések szintekre bontva
  const eraLabels = (eras) => stack(eras.map((e) => ({ e, x: x(e.from) + 8, w: Math.max(e.name.length * 7.2, 70) })), 10, 3);
  const markLabels = (eras) => stack(eras.flatMap((e) => (e.marks || []).map(([yr, t]) => ({ yr, t: `${yr}: ${t}`, x: x(yr) + 4, w: `${yr}: ${t}`.length * 5.6 }))).sort((a, b) => a.x - b.x), 10, 4);
  const lay = (eras, l) => {
    const el = eraLabels(eras), ml = markLabels(eras);
    const head = 14 + (Math.max(0, ...el.map((a) => a.l)) + 1) * 30;
    const foot = ml.length ? (Math.max(0, ...ml.map((a) => a.l)) + 1) * 13 + 8 : 6;
    return { el, ml, head, h: head + nRows(l) * RH + foot };
  };
  const LU = lay(UNIVERSAL, uni), LH = lay(HUNGARIAN, hun);
  const yAxis = 34;
  let y = 66;
  const yU = y; if (showU) y += LU.h + 40;
  const yH = y; if (showH) y += LH.h + 20;
  const H = y + 10;

  const first = [...uni, ...hun].sort((a, b) => a.x0 - b.x0)[0];
  useEffect(() => {
    const el = wrapRef.current;
    if (el && first && (v.q || v.reqOnly)) el.scrollTo({ left: Math.max(0, first.x0 - PAD - 20), top: 0, behavior: 'smooth' });
  }, [v.q, v.reqOnly, v.lane, v.zoom]);

  const band = (eras, y0, L, cls) => (
    <g className={cls}>
      {eras.map((e) => {
        const w = Math.max(2, x(e.to) - x(e.from));
        return (
          <g key={e.name}>
            <title>{`${e.name}\n▶ ${e.start}\n◀ ${e.end}`}</title>
            <rect x={x(e.from)} y={y0} width={w} height={L.h} style={{ fill: eraOfYear(e.from)[1] }} className="tb-zone" />
            <line x1={x(e.from)} x2={x(e.from)} y1={y0} y2={y0 + L.h} className="tb-bound" />
          </g>
        );
      })}
      <line x1={x(eras[eras.length - 1].to)} x2={x(eras[eras.length - 1].to)} y1={y0} y2={y0 + L.h} className="tb-bound" />
      {L.el.map(({ e, l }) => {
        const w = x(e.to) - x(e.from);
        const ly = y0 + 20 + l * 30;
        return (
          <g key={`t-${e.name}`}>
            <title>{`${e.name}\n▶ ${e.start}\n◀ ${e.end}`}</title>
            <text x={x(e.from) + 8} y={ly} className="tb-era" style={{ fill: eraOfYear(e.from)[1] }}>{e.name}</text>
            <text x={x(e.from) + 8} y={ly + 13} className="tb-edge">{w > 260 ? `▶ ${e.start}` : `${yearLabel(e.from)}–${e.to >= 2026 ? '' : yearLabel(e.to)}`}</text>
          </g>
        );
      })}
      {L.ml.map((m) => (
        <g key={`m-${m.yr}`}>
          <line x1={x(m.yr)} x2={x(m.yr)} y1={y0 + L.head - 6} y2={y0 + L.h - 4 - m.l * 13} className="tb-mark" />
          <text x={m.x} y={y0 + L.h - 6 - m.l * 13} className="tb-marktext">{m.t}</text>
        </g>
      ))}
    </g>
  );
  const cards = (l, y0, L) => l.map((c) => {
    const key = `${c.mat.id}:${c.key ?? c.idx}`;
    const [, acc, era] = eraOfYear(c.from);
    return (
      <foreignObject key={`${key}-${y0}`} x={c.x0} y={y0 + L.head + c.r * RH} width={c.x1 - c.x0} height={CARD_H} className="tb-fo">
        <Card v={v} acc={acc} done={done.has(key)} num={c.numTxt} title={c.titleTxt} to={leckeUt(c)} onOpen={() => onOpen(c)}
          tipData={{ title: c.title, acc, sub: `${yearLabel(c.from)}${c.to !== c.from ? ` – ${yearLabel(c.to)}` : ''} · ${era}`, topics: c.topics, mat: c.mat.title }} />
      </foreignObject>
    );
  });

  return (
    <>
      <Scrubber wrapRef={wrapRef} W={W} PAD={PAD} dep={v.fs.on} onRange={onRange} />
      <div className="timebands-wrap" ref={wrapRef}>
        <div className="tb-inner" style={{ width: W, height: H }}>
          <div className="tb-labels" style={{ height: H }}>
            {showU && <div className="tb-lanelabel" style={{ top: yU, height: LU.h }}><span>Egyetemes történelem</span></div>}
            {showH && <div className="tb-lanelabel" style={{ top: yH, height: LH.h }}><span>Magyar történelem</span></div>}
          </div>
          <svg className="timebands" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Idővonal: egyetemes és magyar történelem">
            <g className="tb-axis">
              <line x1={PAD} x2={W - 30} y1={yAxis} y2={yAxis} />
              {TICKS.map((t) => (
                <g key={t}><line x1={x(t)} x2={x(t)} y1={yAxis - 4} y2={yAxis + 4} /><text x={x(t)} y={yAxis - 10} textAnchor="middle">{yearLabel(t)}</text></g>
              ))}
            </g>
            {showU && band(UNIVERSAL, yU, LU, 'tb-uni')}
            {showU && showH && <line x1={0} x2={W} y1={yU + LU.h + 20} y2={yU + LU.h + 20} className="tb-split" />}
            {showH && band(HUNGARIAN, yH, LH, 'tb-hun')}
            <g className="tb-cards">{cards(uni, yU, LU)}{cards(hun, yH, LH)}</g>
          </svg>
        </div>
      </div>
    </>
  );
}

// ---------- történelem 5–8. és földrajz 9–11.: témakör-oszlopok, sávonként a leckék ----------
export const GEO_LANES = [['termeszet', 'Természetföldrajz', '#10B981'], ['tarsadalom', 'Társadalomföldrajz', '#3B82F6'], ['gazdasag', 'Gazdaságföldrajz', '#F59E0B']];
export const ALT_LANES = [['egyetemes', 'Egyetemes történelem'], ['magyar', 'Magyar történelem'], ['egyeb', 'Személyes történelem']];
// 5–8. évfolyam: a témakör korszaka a címéből, ha nem derül ki, az évfolyamból
const ALT_ERA = [
  [/személyes/i, null],
  [/ókor|őskor|kereszténység/i, 0], [/középkor|árpád|államalapítás|magyar királyság/i, 1],
  [/újkor első|felfedez|reformáció|török/i, 2], [/modern kor|dualizmus|reformkor|1848/i, 3],
  [/világháború|diktatúr|horthy|megosztott|szovjet|forradalomtól|ezredforduló|demokratikus|népesedés|régiók|mérlegen|együttélés/i, 4],
];
const altAccent = (m, c) => {
  const hit = ALT_ERA.find(([re]) => re.test(c.title));
  if (hit) return hit[1] == null ? [NEUTRAL, 'Személyes történelem'] : [ERAS[hit[1]][1], ERAS[hit[1]][2]];
  const g = { 5: 0, 6: 1, 7: 3, 8: 4 }[m.digest.grade];
  return g == null ? [NEUTRAL, ''] : [ERAS[g][1], ERAS[g][2]];
};

export function LessonGrid({ mats, done, kind = 'geo', note }) {
  const geo = kind === 'geo';
  const v = useView(geo ? 'gl-geo' : 'gl-alt', 1);
  const wrapRef = useRef(null);
  useDragPan(wrapRef);
  const lanesDef = geo ? GEO_LANES : ALT_LANES;
  const list = mats.filter((m) => m.digest?.geo).sort((a, b) => (a.digest.grade || 0) - (b.digest.grade || 0));

  // minden lecke egy helyen, kereséshez és szűréshez előkészítve
  const cols = useMemo(() => list.flatMap((m) => (m.digest.chapters || []).map((c) => {
    const acc = geo ? null : altAccent(m, c);
    const items = (c.subs || []).map((x, j) => {
      const key = `${m.id}:${1000 + c.idx * 50 + j}`;
      const [num, title] = splitNum(x.label || x.title, x.num);
      const topics = geo && x.num ? topicsOf(x.num, x.label) : [];
      const laneAcc = geo ? (GEO_LANES.find(([k]) => k === x.lane) || [])[2] || NEUTRAL : acc[0];
      return { x, j, key, num, title, topics, acc: laneAcc, era: geo ? (GEO_LANES.find(([k]) => k === x.lane) || [])[1] : acc[1],
        hay: norm(`${x.label} ${x.num || ''} ${c.title} ${topics.join(' ')}`) };
    });
    return { m, c, items };
  })), [mats, kind]);

  const ws = words(v.q);
  const ok = (it) => (!v.reqOnly || it.topics.length) && ws.every((w) => it.hay.includes(w));
  const lanes = lanesDef.filter(([k]) => (v.lane === 'all' || v.lane === k) && cols.some((col) => col.items.some((it) => it.x.lane === k)));
  const filtering = !!(v.q || v.reqOnly);
  const shown = cols.filter((col) => !filtering || col.items.some((it) => ok(it) && lanes.some(([k]) => k === it.x.lane)));
  const n = shown.reduce((s, col) => s + col.items.filter((it) => ok(it) && lanes.some(([k]) => k === it.x.lane)).length, 0);
  const colW = Math.round(240 * v.zoom);

  useEffect(() => { if (filtering) wrapRef.current?.scrollTo({ left: 0, top: 0, behavior: 'smooth' }); }, [v.q, v.reqOnly]);
  if (!list.length) return <p className="muted">Még nincs feltöltött tankönyv.</p>;

  const laneFilter = lanesDef.filter(([k]) => cols.some((col) => col.items.some((it) => it.x.lane === k))).map(([k, t]) => [k, t]);
  const legend = geo ? GEO_LANES.map(([, t, c]) => [c, t]) : [...ERAS.map(([, c, t]) => [c, t]), [NEUTRAL, 'Személyes']];
  return (
    <div className={shellClass(v)} ref={v.fs.ref}>
      <Toolbar v={v} lanes={laneFilter.length > 1 ? laneFilter : null} req={geo} legend={legend}
        placeholder={geo ? 'Keresés: lecke, sorszám vagy téma (pl. földrengés, 9/2.5)' : 'Keresés: lecke vagy témakör (pl. honfoglalás)'} />
      <Count v={v} n={n} />
      <div className="timebands-wrap" ref={wrapRef}>
        <div className="gl2" style={{ gridTemplateColumns: `176px repeat(${shown.length}, ${colW}px)` }}>
          <div className="gl2-corner">{geo ? 'Témakörök →' : 'Témakörök →'}</div>
          {shown.map(({ m, c }, k) => (
            <div key={`h-${m.id}-${c.idx}`} className={`gl2-head${k === 0 || shown[k - 1].m.id !== m.id ? ' first' : ''}`}>
              <span className="gl2-grade">{m.digest.grade}. évfolyam</span>
              <b title={c.title}>{c.title}</b>
            </div>
          ))}
          {lanes.map(([lane, name]) => [
            <div key={`l-${lane}`} className="gl2-lane"><span>{name}</span></div>,
            ...shown.map(({ m, c, items }, k) => (
              <div key={`${lane}-${m.id}-${c.idx}`} className={`gl2-cell tb-cards${k === 0 || shown[k - 1].m.id !== m.id ? ' first' : ''}`}>
                {items.filter((it) => it.x.lane === lane && ok(it)).map((it) => (
                  <Card key={it.key} v={v} acc={it.acc} done={done.has(it.key)} extra={it.x.extra} num={it.num} title={it.title}
                    to={`/tanulas/${m.id}/${c.idx}?al=${it.j}`}
                    tipData={{ title: it.x.label || it.title, acc: it.acc, sub: `${m.digest.grade}. évfolyam · ${c.title}${it.era ? ` · ${it.era}` : ''}`, topics: it.topics, mat: it.x.extra ? 'Kiegészítő tananyag' : '' }} />
                ))}
              </div>
            )),
          ])}
        </div>
      </div>
      <Tip tip={v.tip} />
      {note && <p className="small muted" style={{ marginTop: 6 }}>{note}</p>}
    </div>
  );
}

// ---------- földrajz 5–8.: témakör-kártyák ----------
export function GeoBoard({ mats, done, titleOf, numOf, icons }) {
  const v = useView('gb', 1);
  const list = mats.filter((m) => m.digest?.chapters?.length).sort((a, b) => numOf(a) - numOf(b));
  if (!list.length) return <p className="muted">Még nincs feldolgozott földrajz tananyag.</p>;
  const ws = words(v.q);
  const clean = (t) => t.replace(/^\s*(\d+|[IVX]+)\.\s*/, '');
  let n = 0;
  const boards = list.map((m, i) => {
    const acc = ERAS[i % ERAS.length][1];
    const chs = m.digest.chapters.filter((c) => !/feladatgy|^bevezet/i.test(c.title));
    const vis = chs.filter((c) => ws.every((w) => norm(`${c.title} ${titleOf(m)}`).includes(w)));
    n += vis.length;
    return { m, acc, chs, vis };
  }).filter((b) => b.vis.length || !v.q);
  return (
    <div className={shellClass(v)} ref={v.fs.ref}>
      <Toolbar v={v} zoom={false} placeholder="Keresés: témakör vagy fejezet (pl. légkör, Európa)" />
      <Count v={v} n={n} />
      <div className="gb2 tb-cards">
        {boards.map(({ m, acc, chs, vis }) => {
          const k = chs.filter((c) => done.has(`${m.id}:${c.idx}`)).length;
          return (
            <section key={m.id} className="gb2-card" style={{ '--acc': acc }}>
              <header><span aria-hidden="true">{icons[(numOf(m) - 1) % 12] || '📘'}</span><b>{titleOf(m)}</b></header>
              <div className="gb2-prog" aria-label={`${k} / ${chs.length} kész`}><i style={{ width: `${(100 * k) / Math.max(1, chs.length)}%` }} /></div>
              <span className="gb2-meta">{chs.length} fejezet · {k} kész</span>
              <div className="gb2-list">
                {vis.map((c) => (
                  <Card key={c.idx} v={v} acc={acc} done={done.has(`${m.id}:${c.idx}`)} num={`${c.idx + 1}.`} title={clean(c.title)}
                    to={`/tanulas/${m.id}/${c.idx}`} tipData={{ title: clean(c.title), acc, sub: titleOf(m), topics: [], mat: c.summary ? `${c.summary.slice(0, 180)}${c.summary.length > 180 ? '…' : ''}` : '' }} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <Tip tip={v.tip} />
    </div>
  );
}
