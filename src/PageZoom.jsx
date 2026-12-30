// Tankönyvi oldal nagyítva: húzással mozgatható, csippentéssel / görgővel / gombokkal nagyítható.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function PageZoom({ srcs, start = 0, onClose, rots = [], captions = [] }) {
  const [k, setK] = useState(start);
  const [v, setV] = useState({ s: 1, x: 0, y: 0 });
  const box = useRef(null);
  const ptrs = useRef(new Map());
  const last = useRef(null);
  const reset = () => setV({ s: 1, x: 0, y: 0 });
  useEffect(reset, [k]);
  // nagyítás egy pont körül (a pont alatti rész helyben marad)
  const zoomAt = (f, cx, cy) => setV((o) => {
    const s = Math.min(8, Math.max(1, o.s * f));
    const r = box.current.getBoundingClientRect();
    const px = (cx ?? r.left + r.width / 2) - r.left - r.width / 2; const py = (cy ?? r.top + r.height / 2) - r.top - r.height / 2;
    const q = s / o.s;
    return s === 1 ? { s: 1, x: 0, y: 0 } : { s, x: px - (px - o.x) * q, y: py - (py - o.y) * q };
  });
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') zoomAt(1.25);
      if (e.key === '-') zoomAt(0.8);
      if (e.key === 'ArrowRight' && v.s === 1) setK((x) => Math.min(srcs.length - 1, x + 1));
      if (e.key === 'ArrowLeft' && v.s === 1) setK((x) => Math.max(0, x - 1));
    };
    window.addEventListener('keydown', key);
    const el = box.current;
    const wheel = (e) => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 0.87, e.clientX, e.clientY); };
    el.addEventListener('wheel', wheel, { passive: false });
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); el.removeEventListener('wheel', wheel); document.body.style.overflow = ''; };
  }, [v.s, srcs.length]);
  const down = (e) => { box.current.setPointerCapture(e.pointerId); ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); last.current = null; };
  const move = (e) => {
    const P = ptrs.current; if (!P.has(e.pointerId)) return;
    const prev = P.get(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size === 2) {
      const [a, b] = [...P.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (last.current) zoomAt(d / last.current, (a.x + b.x) / 2, (a.y + b.y) / 2);
      last.current = d;
    } else if (P.size === 1) {
      setV((o) => ({ ...o, x: o.x + e.clientX - prev.x, y: o.y + e.clientY - prev.y }));
    }
  };
  const up = (e) => { ptrs.current.delete(e.pointerId); last.current = null; };
  return createPortal(
    <div className="pz" role="dialog" aria-label="Nagyítás">
      <div className="pz-bar">
        <button className="btn btn-sm" onClick={() => zoomAt(0.8)} aria-label="Kicsinyítés">－</button>
        <span>{Math.round(v.s * 100)}%</span>
        <button className="btn btn-sm" onClick={() => zoomAt(1.25)} aria-label="Nagyítás">＋</button>
        <button className="btn btn-sm" onClick={reset}>↺ Egész oldal</button>
        {srcs.length > 1 && <>
          <button className="btn btn-sm" disabled={!k} onClick={() => setK(k - 1)}>◀</button>
          <span>{k + 1}/{srcs.length}. oldal</span>
          <button className="btn btn-sm" disabled={k === srcs.length - 1} onClick={() => setK(k + 1)}>▶</button>
        </>}
        <button className="btn btn-sm btn-primary" onClick={onClose}>✕ Bezárás</button>
      </div>
      <div className="pz-stage" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onDoubleClick={(e) => (v.s > 1 ? reset() : zoomAt(2.5, e.clientX, e.clientY))}>
        <img src={srcs[k]} alt={`${k + 1}. oldal`} draggable={false} style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.s})${rots[k] ? ` rotate(${rots[k]}deg)` : ''}` }} className={rots[k] ? 'pz-rot' : ''} />
      </div>
      {captions[k] && <p className="pz-cap">{captions[k]}</p>}
      <p className="pz-help">Húzd az oldalt a mozgatáshoz · két ujjal vagy görgővel nagyíts · dupla kattintás: nagyítás / vissza</p>
    </div>,
    document.fullscreenElement || document.body,
  );
}

// Bárhol az alkalmazásban: a „zoomable” jelölésű dobozokban lévő képekre koppintva nagyító nyílik
// (a doboz többi képe között lapozni is lehet).
export function ZoomHost() {
  const [z, setZ] = useState(null);
  useEffect(() => {
    const click = (e) => {
      const img = e.target.closest?.('.zoomable img');
      if (!img || img.closest('.pz') || e.defaultPrevented) return;
      const group = [...img.closest('.zoomable').querySelectorAll('img')].filter((x) => x.currentSrc || x.src);
      e.preventDefault(); e.stopPropagation();
      setZ({ srcs: group.map((x) => x.currentSrc || x.src), captions: group.map((x) => x.alt || ''), start: Math.max(0, group.indexOf(img)) });
    };
    document.addEventListener('click', click, true);
    return () => document.removeEventListener('click', click, true);
  }, []);
  return z ? <PageZoom {...z} onClose={() => setZ(null)} /> : null;
}

// Szöveges tartalom (Cornell-jegyzet, vázlat, teljes képernyős panel) nagyítója: a megadott elem
// másolatát mutatja, húzással mozgatható, csippentéssel, Ctrl+görgővel vagy gombokkal nagyítható.
// gorgoNagyit: a görgő önmagában is nagyít (Cornell-jegyzet), a mozgatás húzással megy; onPrint: nyomtatás gomb; helyben: ott nyílik, ahol az olvasó éppen tart.
export function ContentZoom({ node, onClose, wrapClass = '', gorgoNagyit = false, onPrint, helyben = false }) {
  const gyoker = useRef(null);
  const [hova] = useState(() => document.fullscreenElement || document.body); // megnyitáskor dől el: a saját teljes képernyője nem helyezheti át
  const teljes = () => { if (document.fullscreenElement === gyoker.current) document.exitFullscreen(); else gyoker.current?.requestFullscreen?.().catch(() => {}); };
  // a nézet mindig tartalmat mutat: a nagyobb lap széle legfeljebb egy keskeny margóig húzható be, a kisebb a képernyőn belül marad
  const tart = (o) => {
    const r = box.current?.getBoundingClientRect(); const c = inner.current?.firstChild; if (!r?.width || !c?.offsetWidth) return o;
    const hatar = (meret, ablak, p) => (meret <= ablak ? Math.min(ablak - meret, Math.max(0, p)) : Math.min(M, Math.max(ablak - meret - M, p)));
    const M = 24;
    return { ...o, x: hatar(c.offsetWidth * o.s, r.width, o.x), y: hatar(c.offsetHeight * o.s, r.height, o.y) };
  };
  // a képernyő szélességét kitöltő nagyítás
  const illeszt = () => { const r = box.current.getBoundingClientRect(); const w = inner.current.firstChild?.offsetWidth || r.width; return Math.min(gorgoNagyit ? 2.2 : 1, Math.max(0.1, (r.width - 16) / w)); };
  const [v, setV] = useState({ s: 1, x: 0, y: 0 });
  const box = useRef(null);
  const inner = useRef(null);
  const ptrs = useRef(new Map());
  const last = useRef(null);
  const moved = useRef(0);
  // a tartalom másolata (a vásznakat képként visszük át)
  useEffect(() => {
    if (!node || !inner.current) return;
    const c = node.cloneNode(true);
    c.querySelectorAll('.pz, .fs-btn, .fs-zoom-btn, .no-zoom, .cornell-tools, .cornell-wrap > p.no-print, .cn2-rate, .cn2-legend, .cn2-filter, .konyv-noprint, .cn2-top, .tt-level').forEach((x) => x.remove());
    c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
    const src = node.querySelectorAll('canvas'); const dst = c.querySelectorAll('canvas');
    dst.forEach((cv, i) => { try { const img = document.createElement('img'); img.src = src[i].toDataURL('image/png'); img.className = cv.className; img.style.cssText = cv.style.cssText; img.style.width = `${src[i].clientWidth}px`; cv.replaceWith(img); } catch { /* idegen vászon */ } });
    // ha az eredeti éppen nincs a képernyőn, a szélessége 0 volna, és üres lap jelenne meg
    c.style.width = `${Math.min(node.scrollWidth || node.clientWidth || box.current.clientWidth - 16 || 800, 1100)}px`;
    c.style.maxWidth = 'none';
    c.classList.remove('fs-on', 'fs-pseudo'); c.style.height = 'auto'; c.style.maxHeight = 'none'; c.style.overflow = 'visible'; c.style.position = 'static';
    c.querySelectorAll('img').forEach((x) => { x.loading = 'eager'; });
    inner.current.replaceChildren(c);
    const r = box.current.getBoundingClientRect(); const s0 = illeszt();
    const fent = node.getBoundingClientRect().top;
    setV(tart({ s: s0, x: (r.width - c.offsetWidth * s0) / 2, y: helyben && fent < 0 ? fent * s0 : 8 }));
  }, [node]);
  const fit = () => {
    const r = box.current.getBoundingClientRect(); const s0 = illeszt();
    setV((o) => tart({ s: s0, x: (r.width - (inner.current.firstChild?.offsetWidth || r.width) * s0) / 2, y: (o.y / o.s) * s0 }));
  };
  const zoomAt = (f, cx, cy) => setV((o) => {
    const r = box.current.getBoundingClientRect();
    const s = Math.min(6, Math.max(Math.min(0.5, illeszt()), o.s * f)); const q = s / o.s;
    const px = (cx ?? r.left + r.width / 2) - r.left; const py = (cy ?? r.top + r.height / 2) - r.top;
    return tart({ s, x: px - (px - o.x) * q, y: py - (py - o.y) * q });
  });
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === '+' || e.key === '=') zoomAt(1.25);
      if (e.key === '-') zoomAt(0.8);
      if (e.key === 'ArrowDown' || e.key === 'PageDown') setV((o) => tart({ ...o, y: o.y - (e.key === 'PageDown' ? 400 : 60) }));
      if (e.key === 'ArrowUp' || e.key === 'PageUp') setV((o) => tart({ ...o, y: o.y + (e.key === 'PageUp' ? 400 : 60) }));
      if (e.key === 'ArrowRight') setV((o) => tart({ ...o, x: o.x - 60 }));
      if (e.key === 'ArrowLeft') setV((o) => tart({ ...o, x: o.x + 60 }));
    };
    window.addEventListener('keydown', key, true);
    const el = box.current;
    const wheel = (e) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey || (gorgoNagyit && !e.shiftKey)) { if (e.deltaY) zoomAt(e.deltaY < 0 ? 1.12 : 0.89, e.clientX, e.clientY); }
      else setV((o) => tart({ ...o, x: o.x - (e.shiftKey ? 0 : e.deltaX), y: o.y - (e.deltaY || (e.shiftKey ? e.deltaX : 0)) }));
    };
    el.addEventListener('wheel', wheel, { passive: false });
    // teljes képernyőre váltáskor és elforgatáskor is a képen marad a tartalom
    const meret = new ResizeObserver(() => setV((o) => tart(o))); meret.observe(el);
    const ov = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key, true); el.removeEventListener('wheel', wheel); meret.disconnect(); document.body.style.overflow = ov; };
  }, []);
  const down = (e) => { ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); last.current = null; moved.current = 0; };
  const move = (e) => {
    const P = ptrs.current; if (!P.has(e.pointerId)) return;
    if (e.pointerType === 'mouse' && !e.buttons) { P.delete(e.pointerId); return; } // az ablakon kívül engedték el a gombot
    const prev = P.get(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current += Math.abs(e.clientX - prev.x) + Math.abs(e.clientY - prev.y);
    if (moved.current > 4 && !box.current.hasPointerCapture(e.pointerId)) { try { box.current.setPointerCapture(e.pointerId); } catch { /* nincs */ } }
    if (P.size === 2) {
      const [a, b] = [...P.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (last.current) zoomAt(d / last.current, (a.x + b.x) / 2, (a.y + b.y) / 2);
      last.current = d;
    } else if (P.size === 1 && moved.current > 4) {
      setV((o) => tart({ ...o, x: o.x + e.clientX - prev.x, y: o.y + e.clientY - prev.y }));
    }
  };
  const up = (e) => { ptrs.current.delete(e.pointerId); last.current = null; };
  return createPortal(
    <div className="pz pz-content" role="dialog" aria-label="Nagyító" ref={gyoker}>
      <div className="pz-bar">
        <button className="btn btn-sm" onClick={() => zoomAt(0.8)} aria-label="Kicsinyítés">－</button>
        <span>{Math.round(v.s * 100)}%</span>
        <button className="btn btn-sm" onClick={() => zoomAt(1.25)} aria-label="Nagyítás">＋</button>
        <button className="btn btn-sm" onClick={fit}>↺ Teljes szélesség</button>
        {document.fullscreenEnabled && <button className="btn btn-sm" onClick={teljes}>⛶ Teljes képernyő</button>}
        {onPrint && <button className="btn btn-sm" onClick={onPrint}>🖨️ Nyomtatás</button>}
        <button className="btn btn-sm btn-primary" onClick={onClose}>✕ Bezárás</button>
      </div>
      <div className="pz-stage pz-cstage" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDragStart={(e) => e.preventDefault()}
        onDoubleClick={(e) => zoomAt(v.s >= 1.6 ? 0.5 : 2, e.clientX, e.clientY)}>
        <div className={`pz-inner ${wrapClass}`} ref={inner} style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.s})` }} />
      </div>
      <p className="pz-help">{gorgoNagyit ? 'Húzd egérrel a mozgatáshoz · görgővel, két ujjal vagy a ＋/－ gombbal nagyíts · dupla kattintás: ráközelítés' : 'Húzd a mozgatáshoz · két ujjal, Ctrl+görgővel vagy a ＋/－ gombbal nagyíts · görgő: fel-le · dupla kattintás: ráközelítés'}</p>
    </div>,
    hova,
  );
}
