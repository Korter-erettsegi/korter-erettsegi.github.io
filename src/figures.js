// Ábratár: ábrák, térképek és képek kinyerése a tananyag-PDF-ekből (a tanár böngészőjében fut),
// valamint a túl nagy PDF-ek darabolása, hogy a Mentor is fel tudja dolgozni őket.
import { supabase, fileUrl } from './supabase.js';
import { STORAGE_BUCKET } from './config.js';
import { normalize } from './data.js';
import { safeName } from './upload.js';

export const KINDS = { abra: '📊 Ábra', terkep: '🗺️ Térkép', kep: '🖼️ Kép', oldal: '📄 Teljes oldal' };
export const MENTOR_LIMIT = 18 * 1024 * 1024;

let pdfjsP = null;
async function pdfjs() {
  if (!pdfjsP) {
    pdfjsP = Promise.all([
      import('pdfjs-dist/legacy/build/pdf.mjs'),
      import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
    ]).then(([lib, w]) => { lib.GlobalWorkerOptions.workerSrc = w.default; return lib; });
  }
  return pdfjsP;
}

async function fetchBytes(path) {
  const r = await fetch(fileUrl(path));
  if (!r.ok) throw new Error(`A PDF nem tölthető le (${r.status}).`);
  return new Uint8Array(await r.arrayBuffer());
}

const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];

const CAP_RE = /(\d+\s*\.?\s*)?(ábra|térkép|diagram|grafikon|kép|fotó|fénykép|táblázat|klímadiagram|metszet|szelvény|korfa)/i;

// a kép (egységnégyzet) befoglaló téglalapja a nézet koordinátáiban
function boxOf(ctm, vp) {
  const pts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => vp.convertToViewportPoint(ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5]));
  const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

const overlap = (a, b, pad) => !(a.x1 + pad < b.x0 || b.x1 + pad < a.x0 || a.y1 + pad < b.y0 || b.y1 + pad < a.y0);
function mergeBoxes(boxes, pad) {
  const out = [...boxes];
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < out.length && !changed; i += 1) {
      for (let j = i + 1; j < out.length; j += 1) {
        if (overlap(out[i], out[j], pad)) {
          const a = out[i]; const b = out[j];
          out[i] = { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) };
          out.splice(j, 1); changed = true; break;
        }
      }
    }
  }
  return out;
}

// a szöveg sorokba rendezve (nézet-koordinátákkal)
function textLines(tc, vp) {
  const items = tc.items.filter((it) => it.str && it.str.trim()).map((it) => {
    const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]);
    return { x, y, w: it.width * vp.scale, s: it.str };
  });
  items.sort((a, b) => a.y - b.y || a.x - b.x);
  const lines = [];
  for (const it of items) {
    const l = lines.find((q) => Math.abs(q.y - it.y) < 4);
    if (l) { l.parts.push(it); l.x0 = Math.min(l.x0, it.x); l.x1 = Math.max(l.x1, it.x + it.w); } else lines.push({ y: it.y, x0: it.x, x1: it.x + it.w, parts: [it] });
  }
  lines.forEach((l) => { l.text = l.parts.sort((a, b) => a.x - b.x).map((p) => p.s).join(' ').replace(/\s+/g, ' ').trim(); });
  return lines.sort((a, b) => a.y - b.y);
}

function captionFor(box, lines) {
  const near = lines.filter((l) => l.x1 > box.x0 - 20 && l.x0 < box.x1 + 20 && ((l.y > box.y1 - 4 && l.y < box.y1 + 90) || (l.y < box.y0 + 4 && l.y > box.y0 - 70)));
  const hit = near.find((l) => CAP_RE.test(l.text)) || lines.find((l) => /^\s*\d+\s*\.\s*(ábra|térkép)/i.test(l.text) && l.y > box.y1 - 4 && l.y < box.y1 + 160);
  if (hit) {
    const k = lines.indexOf(hit);
    const next = lines[k + 1];
    const two = next && next.y - hit.y < 22 && hit.text.length < 70 && !CAP_RE.test(next.text) ? `${hit.text} ${next.text}` : hit.text;
    return two.slice(0, 220);
  }
  const below = near.filter((l) => l.y > box.y1).slice(0, 1).map((l) => l.text).join(' ');
  return below.slice(0, 160);
}

export function kindOf(text) {
  const t = normalize(String(text || ''));
  if (/terkep/.test(t)) return 'terkep';
  if (/fenykep|foto|\bkep\b|felvetel/.test(t)) return 'kep';
  return 'abra';
}

function canvasBlob(c) {
  return new Promise((res) => c.toBlob((b) => (b ? res(b) : c.toBlob(res, 'image/jpeg', 0.85)), 'image/webp', 0.85));
}

// Egy PDF-tananyag ábráinak kinyerése. onStep({ page, of, found })
export async function extractFigures(material, file, onStep = () => {}) {
  const lib = await pdfjs();
  const bytes = await fetchBytes(file.path);
  const doc = await lib.getDocument({ data: bytes, isEvalSupported: false }).promise;
  const OPS = lib.OPS;
  const rows = [];
  rowsDone = 0;
  await supabase.from('figures').delete().eq('material_id', material.id);
  for (let p = 1; p <= doc.numPages; p += 1) {
    onStep({ page: p, of: doc.numPages, found: rowsDone + rows.length });
    const page = await doc.getPage(p);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(2.2, 1700 / Math.max(base.width, base.height));
    const vp = page.getViewport({ scale });
    const [ops, tc] = await Promise.all([page.getOperatorList(), page.getTextContent()]);
    const lines = textLines(tc, vp);
    const pageText = lines.map((l) => l.text).join(' ');

    // képek helye a lapon + rajzolt (vektoros) elemek száma
    let ctm = [1, 0, 0, 1, 0, 0];
    const stack = [];
    const boxes = [];
    let vector = 0;
    for (let i = 0; i < ops.fnArray.length; i += 1) {
      const fn = ops.fnArray[i]; const a = ops.argsArray[i];
      if (fn === OPS.save) stack.push(ctm);
      else if (fn === OPS.restore) ctm = stack.pop() || [1, 0, 0, 1, 0, 0];
      else if (fn === OPS.transform) ctm = mul(ctm, a);
      else if (fn === OPS.paintFormXObjectBegin) { stack.push(ctm); if (Array.isArray(a?.[0]) && a[0].length === 6) ctm = mul(ctm, a[0]); }
      else if (fn === OPS.paintFormXObjectEnd) ctm = stack.pop() || [1, 0, 0, 1, 0, 0];
      else if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject || fn === OPS.paintImageXObjectRepeat) boxes.push(boxOf(ctm, vp));
      else if (fn === OPS.constructPath) vector += 1;
    }
    const pageArea = vp.width * vp.height;
    const minSide = 70 * scale;
    let figs = mergeBoxes(boxes.filter((b) => b.x1 - b.x0 > 25 * scale && b.y1 - b.y0 > 25 * scale), 6 * scale)
      .map((b) => ({ x0: Math.max(0, b.x0), y0: Math.max(0, b.y0), x1: Math.min(vp.width, b.x1), y1: Math.min(vp.height, b.y1) }))
      .filter((b) => b.x1 - b.x0 >= minSide && b.y1 - b.y0 >= minSide);
    const full = figs.filter((b) => (b.x1 - b.x0) * (b.y1 - b.y0) > pageArea * 0.8);
    figs = figs.filter((b) => !full.includes(b));
    const keyLine = lines.find((l) => CAP_RE.test(l.text) && /ábra|térkép|diagram|grafikon/i.test(l.text));
    const wholePage = full.length > 0 || (!figs.length && vector > 120 && keyLine);
    if (!figs.length && !wholePage) { page.cleanup(); continue; }

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;

    const save = async (box, n, kind, caption, hidden) => {
      const pad = 4 * scale;
      const x = Math.max(0, Math.floor(box.x0 - pad)); const y = Math.max(0, Math.floor(box.y0 - pad));
      const w = Math.min(canvas.width - x, Math.ceil(box.x1 - box.x0 + 2 * pad)); const h = Math.min(canvas.height - y, Math.ceil(box.y1 - box.y0 + 2 * pad));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h);
      const blob = await canvasBlob(c);
      const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
      const path = `abrak/${material.id}/${p}-${n}.${ext}`;
      const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, blob, { contentType: blob.type, upsert: true });
      if (error) throw new Error(`Feltöltés: ${error.message}`);
      rows.push({ material_id: material.id, subject: material.subject || 'foldrajz', page: p, n, kind, caption, context: pageText.slice(0, 800), path, width: w, height: h, hidden });
    };

    let n = 0;
    for (const b of figs) {
      const cap = captionFor(b, lines);
      await save(b, n, kindOf(`${cap}`), cap, false);
      n += 1;
    }
    if (wholePage) {
      // beszkennelt oldal vagy rajzolt (vektoros) ábra: a teljes oldal kerül be
      const cap = (keyLine?.text || lines[0]?.text || '').slice(0, 200);
      const scanned = full.length > 0 && !keyLine;
      await save({ x0: 0, y0: 0, x1: vp.width, y1: vp.height }, n, scanned ? 'oldal' : kindOf(cap), cap, scanned);
    }
    page.cleanup();
    if (rows.length >= 20) { await flush(rows); }
  }
  await flush(rows);
  onStep({ page: doc.numPages, of: doc.numPages, found: rowsDone });
  const total = rowsDone; rowsDone = 0;
  await doc.destroy();
  return total;
}

let rowsDone = 0;
async function flush(rows) {
  if (!rows.length) return;
  const batch = rows.splice(0, rows.length);
  const { error } = await supabase.from('figures').upsert(batch, { onConflict: 'material_id,page,n' });
  if (error) throw new Error(error.message);
  rowsDone += batch.length;
}

// Túl nagy PDF darabolása több, a Mentor által feldolgozható tananyagra (az eredeti az „Archív” mappába kerül)
export async function splitLargePdf(material, file, onStep = () => {}) {
  const { PDFDocument } = await import('pdf-lib');
  onStep('A PDF letöltése…');
  const bytes = await fetchBytes(file.path);
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  const target = 14 * 1024 * 1024;
  const parts = [];
  const build = async (from, to) => {
    const d = await PDFDocument.create();
    const pages = await d.copyPages(src, Array.from({ length: to - from }, (_, i) => from + i));
    pages.forEach((pg) => d.addPage(pg));
    const out = await d.save();
    if (out.length > MENTOR_LIMIT * 0.95 && to - from > 1) {
      const mid = Math.floor((from + to) / 2);
      await build(from, mid); await build(mid, to);
    } else parts.push({ from, to, out });
  };
  const k = Math.max(2, Math.ceil(bytes.length / target));
  const per = Math.ceil(total / k);
  for (let s = 0; s < total; s += per) {
    onStep(`Darabolás: ${s + 1}–${Math.min(total, s + per)}. oldal…`);
    await build(s, Math.min(total, s + per));
  }
  const base = material.title.replace(/\s*\(\d+\/\d+\.? rész\)\s*$/, '');
  const made = [];
  for (let i = 0; i < parts.length; i += 1) {
    const pt = parts[i];
    onStep(`Feltöltés: ${i + 1}/${parts.length}. rész…`);
    const title = `${base} (${i + 1}/${parts.length}. rész)`;
    const { data: m, error } = await supabase.from('materials').insert({
      title, subject: material.subject, topic: `${pt.from + 1}–${pt.to}. oldal`, level: material.level, folder: material.folder,
      summary: material.summary || `${base}: a ${pt.from + 1}–${pt.to}. oldal.`, status: 'published',
    }).select('id').single();
    if (error) throw new Error(error.message);
    const name = `${safeName(file.name).replace(/\.pdf$/i, '')}-${i + 1}-resz.pdf`;
    const path = `tetelek/${m.id.slice(0, 8)}/${name}`;
    const blob = new Blob([pt.out], { type: 'application/pdf' });
    const up = await supabase.storage.from(STORAGE_BUCKET).upload(path, blob, { contentType: 'application/pdf', upsert: true });
    if (up.error) throw new Error(up.error.message);
    const { error: e2 } = await supabase.from('material_files').insert({ material_id: m.id, path, name, mime: 'application/pdf', size: pt.out.length, sort: 0 });
    if (e2) throw new Error(e2.message);
    made.push({ id: m.id, title, subject: material.subject, file: { path, name, size: pt.out.length } });
  }
  await supabase.from('materials').update({ status: 'draft', folder: 'Archív' }).eq('id', material.id);
  return made;
}

// ---- Lekérdezés és párosítás ----
const SEL = 'id,material_id,subject,page,n,kind,caption,context,path,width,height,linked,hidden,materials(id,title,folder,status,subject)';

export async function loadFigures(filter = {}) {
  let q = supabase.from('figures').select(SEL).order('material_id').order('page').order('n');
  if (filter.subject) q = q.eq('subject', filter.subject);
  if (filter.material) q = q.or(`material_id.eq.${filter.material},linked.cs.{${filter.material}}`);
  const { data, error } = await q.limit(5000);
  if (error) throw error;
  return data || [];
}

const STOP = new Set(['a', 'az', 'es', 'egy', 'tetel', 'foldrajz', 'foldrajza', 'foldrajzi', 'jellemzese', 'szerepe', 'hatasai', 'kozott', 'valamint']);
const stems = (s) => [...new Set(normalize(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.slice(0, 6)))];

// egy tananyaghoz illő ábrák a címe és témaköre alapján (ha nincs saját ábrája)
export function relatedFigures(material, figs, limit = 12) {
  const keys = stems(`${material.title} ${material.topic || ''}`.replace(/földrajz\s*\d*\.?\s*tétel:?/i, ''));
  if (!keys.length) return [];
  return figs
    .filter((f) => f.material_id !== material.id && f.kind !== 'oldal')
    .map((f) => {
      const cap = normalize(f.caption); const ctx = normalize(f.context);
      const score = keys.reduce((s, k) => s + (cap.includes(k) ? 3 : 0) + (ctx.includes(k) ? 1 : 0), 0);
      return { f, score };
    })
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.f);
}

// „3–5” → [3,5]
export function pageRange(s) {
  const m = String(s || '').match(/(\d+)\s*(?:[-–—]\s*(\d+))?/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2] || m[1])];
}

export const figUrl = (f) => fileUrl(f.path);
export const sourceLabel = (f) => (f.materials?.title || '').replace(/^OH Foldrajz gyujtemeny \d+\s*/i, 'OH gyűjtemény: ').replace(/^Földrajz – /, '');
