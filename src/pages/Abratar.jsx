// Ábratár: a tananyagok (köztük az érettségi feladatsorok) ábrái, térképei és képei egy helyen, kereshetően.
// A tanár innen vetíti ki őket, és itt nyeri ki őket a PDF-ekből.
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase, hasBackend } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { useSubject, SubjectTabs, isExamMat } from '../subject.jsx';
import { useExamAccess } from '../features.js';
import { normalize } from '../data.js';
import { KINDS, MENTOR_LIMIT, loadFigures, extractFigures, splitLargePdf, sourceLabel } from '../figures.js';
import { FigureGrid, FigureViewer } from '../FigureGallery.jsx';
import { useVisitReward } from '../hero.jsx';
import { formatSize } from './MaterialDetail.jsx';

function Extractor({ subject, figs, onDone }) {
  const [mats, setMats] = useState(null);
  const [busy, setBusy] = useState(null);
  const [err, setErr] = useState('');
  const load = async () => {
    const { data, error } = await supabase.from('materials').select('id,title,subject,topic,level,folder,status,summary,material_files(path,name,mime,size)').eq('subject', subject).neq('folder', 'Archív').order('title');
    if (error) { setErr(error.message); return; }
    setMats((data || []).map((m) => ({ ...m, pdf: (m.material_files || []).find((f) => (f.mime || '').includes('pdf') || /\.pdf$/i.test(f.name || '')) })).filter((m) => m.pdf));
  };
  useEffect(() => { load(); }, [subject]);
  const count = useMemo(() => { const c = {}; figs.forEach((f) => { c[f.material_id] = (c[f.material_id] || 0) + 1; }); return c; }, [figs]);

  const run = async (list) => {
    setErr('');
    for (const m of list) {
      try {
        await extractFigures(m, m.pdf, (s) => setBusy(`${m.title}: ${s.page}/${s.of}. oldal · ${s.found} ábra`));
      } catch (e) { setErr(`${m.title}: ${e.message}`); }
    }
    setBusy(null); onDone();
  };
  const split = async (m) => {
    if (!confirm(`A(z) „${m.title}” PDF-et több részre bontom, hogy a Mentor is fel tudja dolgozni. Az eredeti az „Archív” mappába kerül (nem törlődik). Mehet?`)) return;
    setErr('');
    try {
      const made = await splitLargePdf(m, m.pdf, setBusy);
      for (const p of made) {
        await extractFigures({ id: p.id, subject: p.subject }, p.file, (s) => setBusy(`${p.title}: ${s.page}/${s.of}. oldal · ${s.found} ábra`));
      }
      await supabase.from('figures').delete().eq('material_id', m.id);
    } catch (e) { setErr(e.message); }
    setBusy(null); await load(); onDone();
  };
  if (!mats) return <p className="muted small">PDF-ek betöltése…</p>;
  const todo = mats.filter((m) => !count[m.id] && m.pdf.size <= 60 * 1024 * 1024);
  return (
    <details className="panel fig-admin" open={figs.length === 0}>
      <summary><b>🛠️ Ábrák kinyerése a PDF-ekből</b> <span className="muted small">(csak a tanár látja)</span></summary>
      <p className="small muted">A gép oldalanként végignézi a PDF-et, kivágja a benne lévő ábrákat, térképeket és képeket a feliratukkal együtt, és a tananyaghoz köti őket. A rajzolt (vektoros) ábráknál a teljes oldal kerül be. Egy PDF 1–3 perc; közben maradj ezen az oldalon.</p>
      {busy && <div className="notice"><span className="spinner" /> {busy}</div>}
      {err && <div className="notice error">{err}</div>}
      {!busy && todo.length > 0 && <p><button className="btn btn-primary" onClick={() => run(todo)}>Mind kinyerése ({todo.length} PDF)</button></p>}
      <table className="table small">
        <tbody>
          {mats.map((m) => (
            <tr key={m.id}>
              <td>{m.title}{m.status === 'draft' && <span className="badge badge-warn">Piszkozat</span>}{isExamMat(m) && <span className="badge">Érettségi</span>}</td>
              <td className="muted">{formatSize(m.pdf.size)}</td>
              <td>{count[m.id] ? `${count[m.id]} ábra` : '–'}</td>
              <td className="row gap">
                <button className="btn btn-sm" disabled={!!busy} onClick={() => run([m])}>{count[m.id] ? '↻ Újra' : 'Kinyerés'}</button>
                {m.pdf.size > MENTOR_LIMIT && <button className="btn btn-sm" disabled={!!busy} onClick={() => split(m)} title="A Mentor legfeljebb 18 MB-os PDF-et tud beolvasni">✂️ Darabolás a Mentornak</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export default function Abratar() {
  const { isTeacher } = useAuth();
  const [subject] = useSubject();
  const examOk = useExamAccess();
  const [sp, setSp] = useSearchParams();
  const [figs, setFigs] = useState(null);
  const [err, setErr] = useState('');
  const [open, setOpen] = useState(-1);
  useVisitReward('felfedezes', open >= 0 ? `abra:${open}` : null, 'az ábra tanulmányozásáért 🖼️', 15000);
  const [q, setQ] = useState(sp.get('q') || '');
  const kind = sp.get('fajta') || '';
  const src = sp.get('forras') || '';
  const [mats, setMats] = useState([]);

  const reload = async () => {
    try { setFigs(await loadFigures({ subject })); } catch (e) { setErr(e.message); }
  };
  useEffect(() => { setFigs(null); reload(); }, [subject]);
  useEffect(() => {
    if (!isTeacher) return;
    supabase.from('materials').select('id,title').eq('subject', subject).neq('folder', 'Archív').order('title').then(({ data }) => setMats(data || []));
  }, [isTeacher, subject]);

  const setParam = (k, v) => { const p = new URLSearchParams(sp); if (v) p.set(k, v); else p.delete(k); setSp(p, { replace: true }); };

  // a diák csak a látható forrás ábráit látja, az érettségi anyagokét csak akkor, ha az osztálya ebből érettségizik
  const visible = useMemo(() => (figs || []).filter((f) => isTeacher || (f.materials && (!isExamMat(f.materials) || examOk(subject)))), [figs, isTeacher, subject, examOk]);
  const sources = useMemo(() => { const m = new Map(); visible.forEach((f) => m.set(f.material_id, sourceLabel(f) || 'Tananyag')); return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1], 'hu', { numeric: true })); }, [visible]);
  const shown = useMemo(() => {
    const nq = normalize(q);
    return visible.filter((f) => (kind ? f.kind === kind : f.kind !== 'oldal' || isTeacher)
      && (!src || f.material_id === src)
      && (!nq || normalize(`${f.caption} ${f.context} ${sourceLabel(f)}`).includes(nq)));
  }, [visible, q, kind, src, isTeacher]);
  const kc = useMemo(() => { const c = {}; visible.forEach((f) => { c[f.kind] = (c[f.kind] || 0) + 1; }); return c; }, [visible]);

  return (
    <div className="container page">
      <h1>🗺️ Ábratár</h1>
      <p className="lead">A tananyagok és az érettségi feladatsorok ábrái, térképei és képei egy helyen. Keress rá egy témára, kattints egy ábrára, és nagyítsd ki vagy vetítsd ki teljes képernyőn.</p>
      <SubjectTabs />
      {!hasBackend && <div className="notice">A tárhely még nincs beállítva.</div>}
      {isTeacher && figs && <Extractor subject={subject} figs={figs} onDone={reload} />}

      <div className="toolbar row gap wrap">
        <input className="input grow" placeholder="Keresés (pl. korfa, klímadiagram, Alföld, lemeztektonika)" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={src} onChange={(e) => setParam('forras', e.target.value)}>
          <option value="">Minden forrás</option>
          {sources.map(([id, t]) => <option key={id} value={id}>{t}</option>)}
        </select>
      </div>
      <div className="study-tabs fig-kinds">
        <button className={!kind ? 'active' : ''} onClick={() => setParam('fajta', '')}>Mind</button>
        {Object.entries(KINDS).filter(([k]) => kc[k] && (k !== 'oldal' || isTeacher)).map(([k, l]) => (
          <button key={k} className={kind === k ? 'active' : ''} onClick={() => setParam('fajta', k)}>{l} ({kc[k]})</button>
        ))}
      </div>

      {err && <div className="notice error">Hiba: {err}</div>}
      {!figs && !err && <p className="muted">Betöltés…</p>}
      {figs && shown.length === 0 && <div className="empty">{visible.length ? 'Nincs a keresésnek megfelelő ábra.' : (isTeacher ? 'Még nincs ábra. Nyerd ki őket a fenti panelen a PDF-ekből.' : 'Még nincs feltöltött ábra.')}</div>}
      <FigureGrid figs={shown} onOpen={setOpen} />
      {open >= 0 && (
        <FigureViewer figs={shown} index={open} materials={mats} onClose={() => setOpen(-1)}
          onChange={(nf) => setFigs((l) => l.map((x) => (x.id === nf.id ? nf : x)))} />
      )}
    </div>
  );
}
