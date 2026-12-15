// Ábrák, térképek, képek rácsban + nagyító/kivetítő nézet (a tanár itt szerkesztheti is őket)
import PageZoom from './PageZoom.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, fileUrl } from './supabase.js';
import { KINDS, figUrl, sourceLabel } from './figures.js';
import { useAuth } from './App.jsx';

export function FigureGrid({ figs, onOpen, small }) {
  return (
    <div className={`fig-grid${small ? ' fig-grid-sm' : ''}`}>
      {figs.map((f, i) => (
        <button key={f.id} type="button" className={`fig-card${f.hidden ? ' fig-hidden' : ''}`} onClick={() => onOpen(i)}>
          <span className="fig-thumb"><img src={figUrl(f)} alt={f.caption || 'ábra'} loading="lazy" /></span>
          <span className="fig-cap">
            <span className="fig-kind">{KINDS[f.kind] || KINDS.abra}</span>
            {f.hidden && <span className="badge badge-warn">Rejtett</span>}
            <span className="clamp2">{f.caption || `${f.page}. oldal`}</span>
            {!small && <span className="muted small">{sourceLabel(f)} · {f.page}. o.</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

export function FigureViewer({ figs, index, onClose, onChange, materials = [] }) {
  const { isTeacher } = useAuth();
  const [i, setI] = useState(index);
  const [zoom, setZoom] = useState(false);
  const [edit, setEdit] = useState(null);
  const box = useRef(null);
  const f = figs[i];
  useEffect(() => { setZoom(false); setEdit(null); }, [i]);
  useEffect(() => {
    const k = (e) => {
      if (e.target.closest?.('input,select,textarea')) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setI((x) => Math.min(figs.length - 1, x + 1));
      if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [figs.length]);
  if (!f) return null;

  const full = () => { const el = box.current; if (!document.fullscreenElement) el?.requestFullscreen?.(); else document.exitFullscreen?.(); };
  const save = async (patch) => {
    const { error } = await supabase.from('figures').update(patch).eq('id', f.id);
    if (error) { alert(error.message); return; }
    onChange?.({ ...f, ...patch });
    setEdit(null);
  };
  const src = f.materials ? (f.materials.title || '') : '';
  const pdfLink = f.materials ? `/tananyagok/${f.material_id}` : null;

  return (
    <div className="fig-viewer" ref={box} role="dialog" aria-label="Ábra nagyítva">
      <div className="fig-bar">
        <span className="fig-count">{i + 1} / {figs.length}</span>
        <span className="fig-title">{KINDS[f.kind]} · {f.caption || `${f.page}. oldal`}</span>
        <span className="row gap">
          <button className="btn btn-sm" onClick={() => setZoom(true)}>🔍 Nagyítás</button>
          <button className="btn btn-sm" onClick={full}>⛶ Kivetítés</button>
          <a className="btn btn-sm" href={figUrl(f)} download target="_blank" rel="noreferrer">⬇️</a>
          <button className="btn btn-sm" onClick={onClose} aria-label="Bezárás">✕</button>
        </span>
      </div>
      {zoom && <PageZoom srcs={figs.map(figUrl)} start={i} captions={figs.map((x) => x.caption || '')} onClose={() => setZoom(false)} />}
      <div className="fig-stage" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        {i > 0 && <button className="fig-nav prev" onClick={() => setI(i - 1)} aria-label="Előző">‹</button>}
        <img src={figUrl(f)} alt={f.caption || 'ábra'} onClick={() => setZoom(true)} style={{ cursor: 'zoom-in' }} />
        {i < figs.length - 1 && <button className="fig-nav next" onClick={() => setI(i + 1)} aria-label="Következő">›</button>}
      </div>
      <div className="fig-foot">
        <span className="muted small">Forrás: {src || 'tananyag'} · {f.page}. oldal {pdfLink && <Link to={pdfLink} onClick={onClose}>· tananyag megnyitása</Link>}</span>
        {isTeacher && !edit && (
          <span className="row gap">
            <button className="btn btn-sm" onClick={() => setEdit({ caption: f.caption, kind: f.kind, link: '' })}>✏️ Szerkesztés</button>
            <button className="btn btn-sm" onClick={() => save({ hidden: !f.hidden })}>{f.hidden ? '👁️ Mutasd a diákoknak' : '🙈 Elrejtés a diákok elől'}</button>
          </span>
        )}
        {isTeacher && edit && (
          <div className="fig-edit">
            <input className="input grow" value={edit.caption} onChange={(e) => setEdit({ ...edit, caption: e.target.value })} placeholder="Felirat" />
            <select className="input" value={edit.kind} onChange={(e) => setEdit({ ...edit, kind: e.target.value })}>
              {Object.entries(KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            {materials.length > 0 && (
              <select className="input" value={edit.link} onChange={(e) => setEdit({ ...edit, link: e.target.value })}>
                <option value="">Csatolás másik tananyaghoz is…</option>
                {materials.filter((m) => m.id !== f.material_id && !(f.linked || []).includes(m.id)).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            )}
            <button className="btn btn-sm btn-primary" onClick={() => save({ caption: edit.caption, kind: edit.kind, linked: edit.link ? [...(f.linked || []), edit.link] : (f.linked || []) })}>Mentés</button>
            <button className="btn btn-sm" onClick={() => setEdit(null)}>Mégse</button>
            {(f.linked || []).length > 0 && (
              <span className="small muted">Csatolva még: {(f.linked || []).map((id) => (
                <button key={id} className="chip-x" title="Csatolás törlése" onClick={() => save({ linked: f.linked.filter((x) => x !== id) })}>
                  {(materials.find((m) => m.id === id)?.title || 'tananyag').slice(0, 40)} ✕
                </button>
              ))}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export { fileUrl };

// Egy tananyaghoz tartozó ábrák: a saját PDF-jéből kinyertek, a hozzá csatoltak, és ha nincs ilyen, a témájához illők.
// pages: [tól, ig] – csak ezekről az oldalakról (a Tanulás fejezeteinél)
export function MaterialFigures({ material, pages, title = '🗺️ Ábrák, térképek, képek' }) {
  const { isTeacher } = useAuth();
  const [figs, setFigs] = useState(null);
  const [auto, setAuto] = useState(false);
  const [open, setOpen] = useState(-1);
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const { loadFigures, relatedFigures } = await import('./figures.js');
        let own = await loadFigures({ material: material.id });
        if (pages) own = own.filter((f) => f.material_id !== material.id || (f.page >= pages[0] && f.page <= pages[1]));
        own = own.filter((f) => isTeacher || f.kind !== 'oldal' || f.material_id !== material.id || pages);
        if (!own.length && !pages && material.subject === 'foldrajz') {
          const all = await loadFigures({ subject: 'foldrajz' });
          if (!off) { setFigs(relatedFigures(material, all.filter((f) => isTeacher || f.materials))); setAuto(true); }
        } else if (!off) setFigs(own);
      } catch { if (!off) setFigs([]); }
    })();
    return () => { off = true; };
  }, [material.id, pages?.[0], pages?.[1], isTeacher]);
  if (!figs || !figs.length) return null;
  return (
    <section className="mat-figs">
      <h2>{title} <span className="muted small">({figs.length})</span></h2>
      {auto && <p className="muted small">A témához illő ábrák az Ábratárból.</p>}
      <FigureGrid figs={figs} onOpen={setOpen} small />
      <p className="small"><Link to="/abratar">Az összes ábra az Ábratárban →</Link></p>
      {open >= 0 && <FigureViewer figs={figs} index={open} onClose={() => setOpen(-1)} onChange={(nf) => setFigs((l) => l.map((x) => (x.id === nf.id ? nf : x)))} />}
    </section>
  );
}
