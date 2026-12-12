// Aláhúzható / kiemelhető forrásszöveg: kijelölöd a szöveget, és a kis eszköztáron színt vagy aláhúzást választasz.
// A jelölések eszközönként és forrásonként megmaradnak (localStorage). Tanárként kivetítéshez nagyítható.
import { useEffect, useMemo, useRef, useState } from 'react';

const STYLES = [
  ['sarga', '🟨', 'Sárga kiemelés'], ['zold', '🟩', 'Zöld kiemelés'], ['kek', '🟦', 'Kék kiemelés'], ['piros', '🟥', 'Piros kiemelés'],
  ['alahuz', 'U̲', 'Aláhúzás'], ['hullam', '〰', 'Hullámos aláhúzás (pl. kulcsszó)'],
];
const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* nincs tárhely */ } };

// jelölés hozzáadása: az átfedő régi jelöléseket a rész erejéig felülírja
function addMark(marks, m) {
  const out = [];
  marks.forEach((x) => {
    if (x.e <= m.s || x.s >= m.e) { out.push(x); return; }
    if (x.s < m.s) out.push({ ...x, e: m.s });
    if (x.e > m.e) out.push({ ...x, s: m.e });
  });
  if (m.c !== 'torol') out.push(m);
  return out.sort((a, b) => a.s - b.s);
}

function offsetOf(node, off, root) {
  let el = node.nodeType === 3 ? node.parentElement : node;
  while (el && el !== root && el.dataset?.s == null) el = el.parentElement;
  if (!el || el === root) return null;
  if (node.nodeType === 3) return Number(el.dataset.s) + off;
  return Number(el.dataset.s) + (off > 0 ? el.textContent.length : 0);
}

export default function Highlighter({ text, storeKey, big }) {
  const root = useRef(null);
  const [marks, setMarks] = useState(() => load(storeKey));
  const [bar, setBar] = useState(null); // {x, y, s, e}
  useEffect(() => { setMarks(load(storeKey)); }, [storeKey]);
  const paras = useMemo(() => {
    const out = []; let pos = 0;
    String(text || '').split(/(\n{2,})/).forEach((chunk) => {
      if (/^\n{2,}$/.test(chunk)) { pos += chunk.length; return; }
      out.push({ s: pos, t: chunk }); pos += chunk.length;
    });
    return out;
  }, [text]);

  const onUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !root.current?.contains(sel.anchorNode)) { setBar(null); return; }
    const r = sel.getRangeAt(0);
    let s = offsetOf(r.startContainer, r.startOffset, root.current);
    let e = offsetOf(r.endContainer, r.endOffset, root.current);
    if (s == null || e == null) { setBar(null); return; }
    if (s > e) [s, e] = [e, s];
    if (e - s < 1) { setBar(null); return; }
    const rect = r.getBoundingClientRect(); const box = root.current.getBoundingClientRect();
    setBar({ x: rect.left - box.left + rect.width / 2, y: rect.top - box.top, s, e });
  };
  const apply = (c) => {
    if (!bar) return;
    const next = addMark(marks, { s: bar.s, e: bar.e, c });
    setMarks(next); save(storeKey, next); setBar(null);
    window.getSelection()?.removeAllRanges();
  };
  const clearAll = () => { setMarks([]); save(storeKey, []); };

  const renderPara = (p) => {
    const end = p.s + p.t.length;
    const cuts = new Set([p.s, end]);
    marks.forEach((m) => { if (m.e > p.s && m.s < end) { cuts.add(Math.max(m.s, p.s)); cuts.add(Math.min(m.e, end)); } });
    const pts = [...cuts].sort((a, b) => a - b);
    const segs = [];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i], b = pts[i + 1];
      const m = marks.find((x) => x.s <= a && x.e >= b);
      segs.push(<span key={a} data-s={a} className={m ? `hl hl-${m.c}` : undefined}>{p.t.slice(a - p.s, b - p.s)}</span>);
    }
    return segs;
  };

  return (
    <div className={`hl-wrap${big ? ' hl-big' : ''}`} ref={root} onMouseUp={onUp} onTouchEnd={() => setTimeout(onUp, 30)}>
      {marks.length > 0 && <button className="hl-clear" onClick={clearAll} title="Minden jelölés törlése">🧽 Jelölések törlése</button>}
      {paras.map((p) => <p key={p.s}>{renderPara(p)}</p>)}
      {bar && (
        <div className="hl-bar" style={{ left: bar.x, top: bar.y }} onMouseUp={(e) => e.stopPropagation()}>
          {STYLES.map(([k, ico, t]) => <button key={k} className={`hl-b hl-b-${k}`} title={t} onMouseDown={(e) => e.preventDefault()} onClick={() => apply(k)}>{ico}</button>)}
          <button className="hl-b" title="Jelölés törlése a kijelölt részről" onMouseDown={(e) => e.preventDefault()} onClick={() => apply('torol')}>✖</button>
        </div>
      )}
    </div>
  );
}
