// Tanári Cornell-jegyzet készítő: a feltöltött PDF vagy PPTX és a korábban feltöltött tananyag együtt
// ad egy Cornell-jegyzetet; a fájl ábrái, képei és táblázatai a jegyzet alá kerülnek.
// A kész jegyzet menthető, tananyaghoz csatolható (a diákok is látják), kivetíthető és PowerPointként letölthető.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { askAI } from '../ai.js';
import { toast } from '../hero.jsx';
import { publicUrl } from '../upload.js';
import { STORAGE_BUCKET } from '../config.js';
import { pdfjs } from '../pdfText.js';
import { getSubject } from '../subject.jsx';
import Cornell from './Cornell.jsx';

const KIND = { abra: '📊 Ábra', kep: '🖼️ Kép', tablazat: '📋 Táblázat', terkep: '🗺️ Térkép', diagram: '📈 Diagram' };
const md = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const plain = (s) => String(s || '').replace(/\*\*/g, '');
const b64 = (dataUrl) => dataUrl.slice(dataUrl.indexOf(',') + 1);
const toBlob = (cv, type = 'image/webp', q = 0.85) => new Promise((res) => cv.toBlob((b) => (b ? res(b) : cv.toBlob(res, 'image/jpeg', q)), type, q));

// ---------- PDF ----------
async function readPdf(file, onStep) {
  const lib = await pdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  const n = Math.min(doc.numPages, 40);
  const pages = [];
  let text = '';
  for (let p = 1; p <= n; p += 1) {
    onStep?.(`PDF olvasása: ${p}/${n}. oldal`);
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    const rows = new Map();
    for (const it of tc.items) { if (!it.str) continue; const y = Math.round(it.transform[5] / 3) * 3; const r = rows.get(y) || []; r.push(it); rows.set(y, r); }
    const lines = [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, r]) => r.sort((a, b) => a.transform[4] - b.transform[4]).map((i) => i.str).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
    text += `\n--- ${p}. oldal ---\n${lines.join('\n')}`;
    // kis oldalkép az ábrák megkereséséhez
    const v1 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: 900 / v1.width });
    const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    await page.render({ canvasContext: g, viewport: vp }).promise;
    pages.push({ n: p, img: b64(cv.toDataURL('image/jpeg', 0.6)) });
    page.cleanup();
  }
  return { doc, text, pages, total: doc.numPages };
}

// az ábra kivágása nagyobb felbontású oldalképből
async function cropPdf(doc, fig) {
  const page = await doc.getPage(fig.page);
  const v1 = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: 1800 / v1.width });
  const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  await page.render({ canvasContext: g, viewport: vp }).promise;
  const [y0, x0, y1, x1] = fig.box;
  const pad = 12;
  const sx = Math.max(0, Math.round((x0 / 1000) * cv.width) - pad); const sy = Math.max(0, Math.round((y0 / 1000) * cv.height) - pad);
  const sw = Math.min(cv.width - sx, Math.round(((x1 - x0) / 1000) * cv.width) + pad * 2); const sh = Math.min(cv.height - sy, Math.round(((y1 - y0) / 1000) * cv.height) + pad * 2);
  const out = document.createElement('canvas'); out.width = sw; out.height = sh;
  out.getContext('2d').drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh);
  page.cleanup();
  return toBlob(out);
}

// ---------- PPTX ----------
async function readPptxFile(file, onStep) {
  onStep?.('Diasor olvasása…');
  const [{ default: JSZip }, { readPptx, shrink }] = await Promise.all([import('jszip'), import('./PptImport.jsx')]);
  const d = await readPptx(JSZip, file.name, await file.arrayBuffer());
  if (!d) throw new Error('A fájl nem olvasható PowerPoint-bemutatóként.');
  const use = {};
  d.slides.forEach((s) => s.pics.forEach((p) => { use[p.media] = (use[p.media] || 0) + 1; }));
  const figs = []; const seen = new Set();
  for (const s of d.slides) {
    onStep?.(`Diák képei: ${s.n}/${d.slides.length}`);
    for (const p of s.pics) {
      if (seen.has(p.media) || use[p.media] > 2 || /\.(emf|wmf|svg)$/i.test(p.media)) continue;
      seen.add(p.media);
      const raw = await d.zip.file(p.media)?.async('blob');
      const blob = raw && raw.size > 6000 ? await shrink(raw) : null;
      if (!blob) continue;
      const descr = p.descr && !/\.(png|jpe?g|gif|webp)$/i.test(p.descr) && !/^(kép|image|picture|grafika)\s*\d*$/i.test(p.descr) ? p.descr : '';
      figs.push({ kind: 'kep', caption: descr || s.title || `${s.n}. dia képe`, where: `${s.n}. dia`, blob });
    }
    for (const l of s.lines) {
      if (!l.startsWith('[Táblázat]')) continue;
      const rows = l.split('\n').slice(1).map((r) => r.split(' | '));
      if (rows.length > 1) figs.push({ kind: 'tablazat', caption: s.title ? `${s.title} – táblázat` : `${s.n}. dia táblázata`, where: `${s.n}. dia`, table: rows });
    }
    for (const c of s.charts) {
      const rows = c.table.split('\n').map((r) => r.split(' | '));
      figs.push({ kind: 'diagram', caption: c.title || s.title || `${s.n}. dia diagramja`, where: `${s.n}. dia`, table: rows });
    }
  }
  return { text: d.body, figs, total: d.slides.length };
}

// ---------- kivetítés / PowerPoint diái ----------
export function buildDeck(note) {
  const d = note.data || {};
  const S = [{ type: 'title', title: note.title, sub: 'Cornell-jegyzet · KorTér' }];
  const figsOf = (i) => (d.figs || []).filter((f) => f.row === i);
  (d.rows || []).forEach((r, i) => {
    const pts = r.notes || [];
    for (let k = 0; k < pts.length; k += 6) S.push({ type: 'bullets', title: k ? `${r.cue} (folyt.)` : r.cue, items: pts.slice(k, k + 6), q: k ? [] : r.q || [] });
    figsOf(i).forEach((f) => S.push({ type: f.table ? 'table' : 'figure', title: f.caption || r.cue, fig: f }));
  });
  (d.figs || []).filter((f) => !(f.row >= 0 && f.row < (d.rows || []).length)).forEach((f) => S.push({ type: f.table ? 'table' : 'figure', title: f.caption || 'Ábra', fig: f }));
  const con = d.concepts || [];
  for (let k = 0; k < con.length; k += 6) S.push({ type: 'pairs', title: k ? 'Fogalmak (folyt.)' : 'Fogalmak', rows: con.slice(k, k + 6).map((c) => [c.t, c.x]) });
  const ds = d.dates || [];
  for (let k = 0; k < ds.length; k += 8) S.push({ type: 'pairs', title: k ? 'Évszámok (folyt.)' : 'Évszámok', rows: ds.slice(k, k + 8).map((c) => [c.when, c.e]) });
  const qs = (d.rows || []).flatMap((r) => r.q || []).filter(Boolean);
  if (qs.length) S.push({ type: 'bullets', title: 'Ellenőrző kérdések', items: qs.slice(0, 8) });
  if (d.summary) S.push({ type: 'summary', title: 'Összefoglalás', text: d.summary });
  return S;
}

const figUrl = (f) => f.url || (f.path ? publicUrl(f.path) : '');

async function toDataUrl(url) {
  const blob = await fetch(url).then((r) => r.blob());
  return new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
}

export async function deckToPptx(note) {
  const [{ default: PptxGenJS }, { THEMES }] = await Promise.all([import('pptxgenjs'), import('./Slides.jsx')]);
  const th = THEMES.korter; const F = 'Calibri';
  const pptx = new PptxGenJS(); pptx.layout = 'LAYOUT_WIDE'; pptx.title = note.title;
  const head = (s, t) => {
    s.background = { color: th.bg };
    s.addShape('rect', { x: 0, y: 0, w: 13.33, h: 1.1, fill: { color: th.head } });
    s.addShape('rect', { x: 0, y: 1.1, w: 13.33, h: 0.06, fill: { color: th.accent } });
    s.addText(plain(t).slice(0, 90), { x: 0.6, y: 0.15, w: 12.1, h: 0.8, fontFace: F, fontSize: 28, bold: true, color: 'FFFFFF', valign: 'middle', fit: 'shrink' });
  };
  for (const d of buildDeck(note)) {
    const s = pptx.addSlide();
    if (d.type === 'title') {
      s.background = { color: th.head };
      s.addText(d.title, { x: 0.8, y: 1.6, w: 11.7, h: 2.8, fontFace: F, fontSize: 42, bold: true, color: 'FFFFFF', valign: 'bottom', fit: 'shrink' });
      s.addShape('rect', { x: 0.8, y: 4.55, w: 3.2, h: 0.08, fill: { color: th.accent } });
      s.addText(d.sub, { x: 0.8, y: 4.8, w: 11.7, h: 0.8, fontFace: F, fontSize: 20, color: th.accent });
      continue;
    }
    head(s, d.title);
    if (d.type === 'bullets') {
      s.addText(d.items.map((t) => ({ text: plain(t), options: { bullet: { code: '25A0' }, paraSpaceAfter: 8 } })), { x: 0.8, y: 1.45, w: d.q?.length ? 8.2 : 11.7, h: 5.6, fontFace: F, fontSize: 22, color: th.text, valign: 'top', fit: 'shrink' });
      if (d.q?.length) s.addText(d.q.map((t) => ({ text: `❓ ${t}`, options: { paraSpaceAfter: 10 } })), { x: 9.3, y: 1.45, w: 3.5, h: 5.6, fontFace: F, fontSize: 16, color: th.text, valign: 'top', fill: { color: th.soft }, fit: 'shrink' });
    } else if (d.type === 'figure') {
      const url = figUrl(d.fig);
      if (url) { try { s.addImage({ data: await toDataUrl(url), x: 0.6, y: 1.35, w: 8.2, h: 5.8, sizing: { type: 'contain', w: 8.2, h: 5.8 } }); } catch { /* a kép nem tölthető le */ } }
      s.addText([{ text: `${plain(d.fig.caption || '')}\n\n`, options: { bold: true } }, { text: plain(d.fig.note || '') }], { x: 9.1, y: 1.45, w: 3.8, h: 5.6, fontFace: F, fontSize: 16, color: th.text, valign: 'top', fit: 'shrink' });
    } else if (d.type === 'table') {
      const rows = d.fig.table.slice(0, 12).map((r, i) => r.map((c) => ({ text: String(c).slice(0, 120), options: i === 0 ? { bold: true, color: 'FFFFFF', fill: { color: th.head } } : { fill: { color: i % 2 ? th.bg : th.soft } } })));
      s.addTable(rows, { x: 0.6, y: 1.45, w: 12.1, fontFace: F, fontSize: rows.length > 8 ? 13 : 16, color: th.text, border: { type: 'solid', color: th.accent, pt: 0.75 }, autoPage: false });
      if (d.fig.note) s.addText(plain(d.fig.note), { x: 0.6, y: 6.6, w: 12.1, h: 0.6, fontFace: F, fontSize: 13, italic: true, color: th.text });
    } else if (d.type === 'pairs') {
      const rows = d.rows.map((r, i) => [{ text: plain(r[0]), options: { bold: true, fill: { color: i % 2 ? th.bg : th.soft } } }, { text: plain(r[1]), options: { fill: { color: i % 2 ? th.bg : th.soft } } }]);
      s.addTable(rows, { x: 0.6, y: 1.45, w: 12.1, colW: [3.4, 8.7], fontFace: F, fontSize: 17, color: th.text, border: { type: 'solid', color: th.accent, pt: 0.75 }, autoPage: false });
    } else if (d.type === 'summary') {
      s.addText(plain(d.text), { x: 0.8, y: 1.6, w: 11.7, h: 5.3, fontFace: F, fontSize: 24, color: th.text, valign: 'top', fit: 'shrink' });
    }
  }
  await pptx.writeFile({ fileName: `${note.title.replace(/[^\p{L}\p{N} _-]+/gu, '').slice(0, 60) || 'cornell'}.pptx` });
}

// teljes képernyős kivetítés (nyilak, szóköz, Esc)
function Projector({ note, onClose }) {
  const S = useMemo(() => buildDeck(note), [note]);
  const [i, setI] = useState(0);
  const box = useRef(null);
  useEffect(() => {
    const k = (e) => {
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); setI((x) => Math.min(S.length - 1, x + 1)); }
      if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', k);
    box.current?.requestFullscreen?.().catch(() => {});
    return () => { window.removeEventListener('keydown', k); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, [S.length]);
  const d = S[i];
  return (
    <div className="cn-proj" ref={box} onClick={(e) => { if (e.target === e.currentTarget) setI((x) => Math.min(S.length - 1, x + 1)); }}>
      <div className={`cn-slide cn-${d.type}`}>
        {d.type === 'title'
          ? <><h1>{d.title}</h1><p>{d.sub}</p></>
          : <>
            <h2 dangerouslySetInnerHTML={{ __html: md(d.title) }} />
            {d.type === 'bullets' && (
              <div className="cn-sl-body">
                <ul>{d.items.map((t, k) => <li key={k} dangerouslySetInnerHTML={{ __html: md(t) }} />)}</ul>
                {d.q?.length > 0 && <aside>{d.q.map((q, k) => <p key={k}>❓ {q}</p>)}</aside>}
              </div>
            )}
            {d.type === 'figure' && <div className="cn-sl-fig zoomable"><img src={figUrl(d.fig)} alt={d.fig.caption || ''} /><aside><b>{d.fig.caption}</b><p>{d.fig.note}</p></aside></div>}
            {d.type === 'table' && <div className="cn-sl-tab"><FigTable rows={d.fig.table} />{d.fig.note && <p><i>{d.fig.note}</i></p>}</div>}
            {d.type === 'pairs' && <table className="cn-pairs"><tbody>{d.rows.map((r, k) => <tr key={k}><th dangerouslySetInnerHTML={{ __html: md(r[0]) }} /><td dangerouslySetInnerHTML={{ __html: md(r[1]) }} /></tr>)}</tbody></table>}
            {d.type === 'summary' && <p className="cn-sum">{d.text}</p>}
          </>}
      </div>
      <div className="cn-proj-bar">
        <button onClick={() => setI((x) => Math.max(0, x - 1))} disabled={!i}>◀</button>
        <span>{i + 1} / {S.length}</span>
        <button onClick={() => setI((x) => Math.min(S.length - 1, x + 1))} disabled={i === S.length - 1}>▶</button>
        <button onClick={onClose}>✕ Bezárás</button>
      </div>
    </div>
  );
}

function FigTable({ rows }) {
  if (!rows?.length) return null;
  return (
    <div className="cn-table-wrap"><table className="cn-table">
      <thead><tr>{rows[0].map((c, k) => <th key={k}>{c}</th>)}</tr></thead>
      <tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

// a jegyzet alatti ábrák, képek, táblázatok
function Figures({ figs, rows, edit, onChange }) {
  if (!figs?.length) return null;
  return (
    <section className="cn-figs">
      <h3>🖼️ Ábrák, képek, táblázatok a jegyzethez</h3>
      <div className="cn-fig-grid zoomable">
        {figs.map((f, k) => (
          <figure key={k} className={`cn-fig${f.table ? ' wide' : ''}${f.on === false ? ' off' : ''}`}>
            {f.table ? <FigTable rows={f.table} /> : <img src={figUrl(f)} alt={f.caption || ''} loading="lazy" />}
            <figcaption>
              <span className="cn-kind">{KIND[f.kind] || '📊 Ábra'}{f.where ? ` · ${f.where}` : ''}</span>
              {edit ? <input value={f.caption || ''} onChange={(e) => onChange(k, { caption: e.target.value })} /> : <b>{f.caption}</b>}
              {f.row >= 0 && rows?.[f.row] && <span className="small muted">Kapcsolódik: {rows[f.row].cue}</span>}
              {f.note && <span>{f.note}</span>}
              {edit && <label className="small"><input type="checkbox" checked={f.on !== false} onChange={(e) => onChange(k, { on: e.target.checked })} /> a jegyzetbe kerül</label>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

const printNote = () => { document.body.classList.add('printing-cn'); setTimeout(() => { window.print(); document.body.classList.remove('printing-cn'); }, 60); };

// ---------- a tanári készítő oldal ----------
export default function CornellMaker() {
  const { isTeacher } = useAuth();
  const nav = useNavigate();
  const [list, setList] = useState(null);
  const [mats, setMats] = useState([]);
  const [subject, setSubject] = useState(getSubject() || 'tortenelem');
  const [file, setFile] = useState(null);
  const [mat, setMat] = useState('');
  const [chs, setChs] = useState([]);
  const [chi, setChi] = useState('');
  const [title, setTitle] = useState('');
  const [step, setStep] = useState('');
  const [src, setSrc] = useState(null); // { kind, text, figs, total, doc }
  const [note, setNote] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isTeacher) return;
    supabase.from('cornell_notes').select('id,title,subject,source_name,material_id,published,created_at').order('created_at', { ascending: false }).limit(100).then(({ data }) => setList(data || []));
    supabase.from('materials').select('id,title,subject,folder').order('title').then(({ data }) => setMats(data || []));
  }, [isTeacher]);
  useEffect(() => {
    setChs([]); setChi('');
    if (!mat) return;
    supabase.from('material_digests').select('data').eq('material_id', mat).maybeSingle().then(({ data }) => setChs((data?.data?.chapters || []).map((c, i) => ({ i, t: c.title }))));
  }, [mat]);

  if (!isTeacher) return <div className="container"><p>Ez az oldal csak tanároknak érhető el.</p></div>;

  const read = async () => {
    if (!file) return;
    setNote(null); setSrc(null);
    try {
      if (/\.pdf$/i.test(file.name)) {
        const r = await readPdf(file, setStep);
        const figs = [];
        for (let k = 0; k < r.pages.length; k += 6) {
          setStep(`Ábrák, képek, táblázatok keresése: ${k + 1}–${Math.min(k + 6, r.pages.length)}. oldal (MI)…`);
          try {
            const out = await askAI({ action: 'cornell_figs', pages: r.pages.slice(k, k + 6) });
            for (const f of out.figs || []) {
              setStep(`Kivágás: ${f.page}. oldal`);
              const blob = await cropPdf(r.doc, f);
              if (blob) figs.push({ kind: f.kind, caption: f.caption, where: `${f.page}. oldal`, blob, url: URL.createObjectURL(blob), on: true });
            }
          } catch (e) { toast(`Az ábrakeresés egy része nem sikerült: ${e.message}`, 'bad'); }
        }
        setSrc({ kind: 'PDF', text: r.text, figs, total: r.total });
        if (r.total > 40) toast(`A PDF ${r.total} oldalas; az első 40 oldalt dolgoztam fel.`, 'bad');
      } else if (/\.pptx$/i.test(file.name)) {
        const r = await readPptxFile(file, setStep);
        setSrc({ kind: 'PowerPoint-diasor', text: r.text, figs: r.figs.map((f) => ({ ...f, url: f.blob ? URL.createObjectURL(f.blob) : '', on: true })), total: r.total });
      } else throw new Error('Csak PDF vagy PPTX fájlt tudok feldolgozni.');
      if (!title) setTitle(file.name.replace(/\.(pdf|pptx)$/i, '').replace(/[_-]+/g, ' '));
    } catch (e) { toast(e.message, 'bad'); }
    setStep('');
  };

  const make = async () => {
    const figs = src.figs.filter((f) => f.on !== false);
    setStep('A Mentor elkészíti a Cornell-jegyzetet (1–2 perc)…');
    try {
      const out = await askAI({ action: 'cornell_make', text: src.text, kind: src.kind, title, subject, material_id: mat || null, chapter: chi === '' ? null : Number(chi), figs: figs.map((f) => ({ kind: f.kind, caption: f.caption, where: f.where })) });
      const map = new Map((out.figs || []).map((x) => [x.i, x]));
      setNote({
        title: title || out.title, subject, material_id: mat || null, source_name: file.name,
        data: { title: out.title, rows: out.rows, summary: out.summary, concepts: out.concepts || [], dates: out.dates || [],
          figs: figs.map((f, k) => ({ ...f, row: map.get(k)?.row ?? -1, note: map.get(k)?.note || '' })) },
      });
    } catch (e) { toast(e.message, 'bad'); }
    setStep('');
  };

  const save = async () => {
    setSaving(true);
    try {
      const { data: row, error } = await supabase.from('cornell_notes').insert({ title: note.title, subject: note.subject, material_id: note.material_id, source_name: note.source_name, data: {} }).select('id').single();
      if (error) throw error;
      const figs = [];
      for (let k = 0; k < note.data.figs.length; k += 1) {
        const { blob, url, on, ...f } = note.data.figs[k];
        if (blob) {
          const path = `cornell/${row.id}/${k}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
          const up = await supabase.storage.from(STORAGE_BUCKET).upload(path, blob, { contentType: blob.type, upsert: true });
          if (up.error) throw up.error;
          f.path = path;
        }
        figs.push(f);
      }
      const { error: e2 } = await supabase.from('cornell_notes').update({ data: { ...note.data, figs }, updated_at: new Date().toISOString() }).eq('id', row.id);
      if (e2) throw e2;
      toast('A Cornell-jegyzet elmentve ✓', 'ok');
      nav(`/cornell/${row.id}`);
    } catch (e) { toast(`A mentés nem sikerült: ${e.message}`, 'bad'); }
    setSaving(false);
  };

  const preview = note ? { ...note, data: { ...note.data, figs: note.data.figs } } : null;
  const subjMats = mats.filter((m) => !subject || m.subject === subject);

  return (
    <div className="container cn-maker">
      <Link to="/tanar">← Tanári felület</Link>
      <h1>🗒️ Cornell-jegyzet készítő</h1>
      <p className="lead">Tölts fel egy PDF-et vagy PowerPoint-diasort, válaszd ki a hozzá tartozó, korábban feltöltött tananyagot: a Mentor a kettőből Cornell-jegyzetet készít, a fájl ábrái, képei és táblázatai pedig a jegyzet alá kerülnek. A kész jegyzetet elmentheted, tananyaghoz csatolhatod, kivetítheted és PowerPointként is letöltheted.</p>

      {!note && (
        <div className="card cn-form">
          <label>1. A feltöltendő fájl (PDF vagy PPTX)
            <input type="file" accept=".pdf,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={(e) => { setFile(e.target.files?.[0] || null); setSrc(null); }} />
          </label>
          <div className="cn-row">
            <label>Tantárgy
              <select value={subject} onChange={(e) => { setSubject(e.target.value); setMat(''); }}>
                <option value="tortenelem">Történelem</option><option value="foldrajz">Földrajz</option>
              </select>
            </label>
            <label>2. Korábban feltöltött tananyag (nem kötelező)
              <select value={mat} onChange={(e) => setMat(e.target.value)}>
                <option value="">– nincs –</option>
                {subjMats.map((m) => <option key={m.id} value={m.id}>{m.folder ? `${m.folder} · ` : ''}{m.title}</option>)}
              </select>
            </label>
            {chs.length > 0 && (
              <label>Fejezet
                <select value={chi} onChange={(e) => setChi(e.target.value)}>
                  <option value="">– a teljes tananyag –</option>
                  {chs.map((c) => <option key={c.i} value={c.i}>{c.t}</option>)}
                </select>
              </label>
            )}
          </div>
          <label>A jegyzet címe
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="pl. Az Anjou-kor gazdasága" />
          </label>
          <div className="cn-actions">
            <button className="btn btn-primary" disabled={!file || !!step} onClick={read}>📄 Fájl beolvasása, ábrák keresése</button>
            {src && <button className="btn btn-primary" disabled={!!step} onClick={make}>🗒️ Cornell-jegyzet készítése</button>}
          </div>
          {step && <p className="study-loading"><span className="spinner" /> {step}</p>}
          {src && !step && (
            <>
              <p className="small">Beolvasva: {src.kind}, {src.total} {src.kind === 'PDF' ? 'oldal' : 'dia'}, {Math.round(src.text.length / 1000)} ezer karakter szöveg, {src.figs.length} ábra/kép/táblázat. Kapcsold ki, amit nem szeretnél a jegyzetbe, és javíthatod a képaláírásokat.</p>
              <Figures figs={src.figs} edit onChange={(k, ch) => setSrc((s) => ({ ...s, figs: s.figs.map((f, j) => (j === k ? { ...f, ...ch } : f)) }))} />
            </>
          )}
          <p className="small muted">A feltöltött képek a KorTér nyilvános tárhelyére kerülnek. Jogvédett képeket (pl. tankönyvi illusztrációkat) csak akkor tegyél közzé a diákoknak, ha a felhasználás megengedett.</p>
        </div>
      )}

      {preview && (
        <>
          <div className="cn-actions no-print">
            <button className="btn btn-primary" disabled={saving} onClick={save}>{saving ? 'Mentés…' : '💾 Mentés'}</button>
            <button className="btn" onClick={() => setNote(null)}>↺ Vissza a beállításokhoz</button>
          </div>
          <NoteBody note={preview} storeKey={`cn-new:${file?.name}`} />
        </>
      )}

      <h2 className="mt">Mentett Cornell-jegyzetek</h2>
      {list == null ? <p className="muted">Betöltés…</p> : !list.length ? <p className="muted">Még nincs mentett jegyzet.</p> : (
        <ul className="cn-list">
          {list.map((n) => (
            <li key={n.id}>
              <Link to={`/cornell/${n.id}`}><b>{n.title}</b></Link>
              <span className="small muted"> · {n.subject === 'foldrajz' ? 'földrajz' : 'történelem'} · {new Date(n.created_at).toLocaleDateString('hu-HU')}{n.source_name ? ` · ${n.source_name}` : ''}{n.published ? ' · 👥 a diákok látják' : ''}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NoteBody({ note, storeKey }) {
  const [proj, setProj] = useState(false);
  const [busy, setBusy] = useState(false);
  const d = note.data || {};
  const ch = useMemo(() => ({ cornell: { rows: d.rows || [], summary: d.summary || '' }, concepts: d.concepts || [], dates: d.dates || [] }), [note]);
  const pptx = async () => { setBusy(true); try { await deckToPptx(note); } catch (e) { toast(`A PowerPoint nem készült el: ${e.message}`, 'bad'); } setBusy(false); };
  return (
    <>
      <div className="cn-actions no-print">
        <button className="btn" onClick={() => setProj(true)}>📽️ Kivetítés órán</button>
        <button className="btn" disabled={busy} onClick={pptx}>{busy ? 'Készül…' : '⬇ PowerPoint (.pptx)'}</button>
        <button className="btn" onClick={printNote}>🖨️ Jegyzet + ábrák nyomtatása / PDF</button>
      </div>
      <div className="cn-print">
        <Cornell ch={ch} meta={null} title={note.title} storeKey={storeKey} />
        <Figures figs={(d.figs || []).filter((f) => f.on !== false)} rows={d.rows} />
      </div>
      {proj && <Projector note={{ ...note, data: { ...d, figs: (d.figs || []).filter((f) => f.on !== false) } }} onClose={() => setProj(false)} />}
    </>
  );
}

// ---------- egy mentett jegyzet (tanár és – ha csatolta – diák) ----------
export function CornellView() {
  const { id } = useParams();
  const { isTeacher } = useAuth();
  const nav = useNavigate();
  const [note, setNote] = useState(undefined);
  const [mats, setMats] = useState([]);
  const load = () => supabase.from('cornell_notes').select('*').eq('id', id).maybeSingle().then(({ data }) => setNote(data || null));
  useEffect(() => { load(); }, [id]);
  useEffect(() => { if (isTeacher) supabase.from('materials').select('id,title,subject').order('title').then(({ data }) => setMats(data || [])); }, [isTeacher]);
  if (note === undefined) return <div className="container"><p className="muted">Betöltés…</p></div>;
  if (!note) return <div className="container"><p>Ez a jegyzet nem található, vagy nincs megosztva.</p></div>;
  const key = `cn:${note.id}`;
  const upd = async (patch, msg) => {
    const { error } = await supabase.from('cornell_notes').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', note.id);
    if (error) { toast(error.message, 'bad'); return; }
    toast(msg || 'Mentve ✓', 'ok'); load();
  };
  // a Cornell-nézetben átírt jegyzet visszamentése
  const saveEdits = () => {
    let mine = null; try { mine = JSON.parse(localStorage.getItem(`kortar-cornell2:${key}`) || 'null'); } catch { /* nincs */ }
    if (!mine) { toast('Nincs mentetlen módosítás. Az „Átírom” gombbal szerkesztheted a jegyzetet.', 'bad'); return; }
    const rows = mine.rows.filter((r) => !r.kind).map((r) => ({ cue: r.cue, q: String(r.q || '').split('\n').filter(Boolean), notes: r.notes }));
    upd({ data: { ...note.data, rows, summary: mine.summary } }, 'A módosítások mentve ✓').then(() => { try { localStorage.removeItem(`kortar-cornell2:${key}`); } catch { /* nincs */ } });
  };
  const del = async () => {
    if (!window.confirm('Biztosan törlöd ezt a Cornell-jegyzetet? Ez nem vonható vissza.')) return;
    const paths = (note.data?.figs || []).map((f) => f.path).filter(Boolean);
    if (paths.length) await supabase.storage.from(STORAGE_BUCKET).remove(paths);
    const { error } = await supabase.from('cornell_notes').delete().eq('id', note.id);
    if (error) { toast(error.message, 'bad'); return; }
    toast('Törölve.', 'ok'); nav('/tanar/cornell');
  };
  return (
    <div className="container cn-view">
      {isTeacher ? <Link to="/tanar/cornell" className="no-print">← Cornell-jegyzetek</Link> : note.material_id ? <Link to={`/tananyagok/${note.material_id}`} className="no-print">← Tananyag</Link> : null}
      <h1>{note.title}</h1>
      {isTeacher && (
        <div className="card cn-attach no-print">
          <label>📎 Csatolás tananyaghoz
            <select value={note.material_id || ''} onChange={(e) => upd({ material_id: e.target.value || null }, 'Csatolás mentve ✓')}>
              <option value="">– nincs csatolva –</option>
              {mats.filter((m) => !note.subject || m.subject === note.subject).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </label>
          <label className="cn-pub"><input type="checkbox" checked={note.published} onChange={(e) => upd({ published: e.target.checked }, e.target.checked ? 'A diákok is látják (a csatolt tananyagnál) ✓' : 'A diákok elől elrejtve.')} /> a diákok is lássák</label>
          <button className="btn btn-sm" onClick={saveEdits}>💾 Átírt jegyzet mentése</button>
          <button className="btn btn-sm" onClick={() => { const t = window.prompt('A jegyzet új címe:', note.title); if (t) upd({ title: t }); }}>✏️ Átnevezés</button>
          <button className="btn btn-sm btn-danger" onClick={del}>🗑️ Törlés</button>
          {note.source_name && <span className="small muted">Forrásfájl: {note.source_name}</span>}
        </div>
      )}
      <NoteBody note={note} storeKey={key} />
    </div>
  );
}

// a tananyag oldalán: a csatolt, közzétett Cornell-jegyzetek
export function AttachedCornell({ materialId }) {
  const [list, setList] = useState([]);
  useEffect(() => { supabase.from('cornell_notes').select('id,title,published').eq('material_id', materialId).order('created_at').then(({ data }) => setList(data || [])); }, [materialId]);
  if (!list.length) return null;
  return (
    <section className="md-cornell">
      <h2>🗒️ Cornell-jegyzetek</h2>
      <ul>{list.map((n) => <li key={n.id}><Link to={`/cornell/${n.id}`}>{n.title}</Link>{!n.published && <span className="small muted"> (csak a tanár látja)</span>}</li>)}</ul>
    </section>
  );
}
