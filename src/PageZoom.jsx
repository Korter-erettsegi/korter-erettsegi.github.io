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
