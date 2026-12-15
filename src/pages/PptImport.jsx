// Tanári importáló PowerPoint-diasorokhoz: .pptx fájlok vagy ZIP. A böngészőben bontja ki a diákat:
// képek (képi forrás), beépített diagramok (ábraelemzés), idézetek (szöveges forrás), és az egész diasort tananyagként menti.
// A képeket képernyőméretre kicsinyíti, JPG-be tömöríti, és a KorTér tárhelyére tölti.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSubject, SubjectTabs, subjOf, getSubject } from '../subject.jsx';
import { supabase } from '../supabase.js';
import { STORAGE_BUCKET } from '../config.js';
import { useAuth } from '../App.jsx';
import { toast } from '../hero.jsx';
import { safeName } from '../upload.js';
import { guessYears } from './SourceImport.jsx';

const NS = {
  a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
  p: 'http://schemas.openxmlformats.org/presentationml/2006/main',
  r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  c: 'http://schemas.openxmlformats.org/drawingml/2006/chart',
  rel: 'http://schemas.openxmlformats.org/package/2006/relationships',
};
const ERA_OF = (y) => (y == null ? null : y < 476 ? '1. Az ókor' : y < 1492 ? '2. A középkor' : y < 1789 ? '3. A kora újkor' : y < 1914 ? '4. Az újkor' : y < 1945 ? '5. A világháborúk kora' : y < 1991 ? '6. A hidegháború kora' : '7. A jelenkor');
export const ERA_YEARS = { '1. Az ókor': [-3000, 476], '2. A középkor': [476, 1492], '3. A kora újkor': [1492, 1789], '4. Az újkor': [1789, 1914], '5. A világháborúk kora': [1914, 1945], '6. A hidegháború kora': [1945, 1991], '7. A jelenkor': [1991, 2025] };
export const ERAS = ['1. Az ókor', '2. A középkor', '3. A kora újkor', '4. Az újkor', '5. A világháborúk kora', '6. A hidegháború kora', '7. A jelenkor'];
const MAXB = 48 * 1024 * 1024;
// letölthető másolat: a nagy képeket 1280 px-re kicsinyítjük és JPG-be tesszük (az átlátszó PNG marad PNG),
// a hivatkozásokat átírjuk – így egy 30 MB-os diasorból jellemzően 3–5 MB lesz
async function compressPptx(JSZip, zip) {
  const renames = {};
  for (const [n, f] of Object.entries(zip.files)) {
    if (!/^ppt\/media\/.+\.(png|jpe?g|bmp|tiff?)$/i.test(n)) continue;
    try {
      const blob = await f.async('blob'); if (blob.size < 120 * 1024) continue;
      const bmp = await createImageBitmap(blob); const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      const g = cv.getContext('2d'); g.drawImage(bmp, 0, 0, cv.width, cv.height);
      let alpha = false;
      if (/\.png$/i.test(n)) { const px = g.getImageData(0, 0, cv.width, cv.height).data; for (let q = 3; q < px.length; q += 4 * 97) if (px[q] < 250) { alpha = true; break; } }
      if (alpha) { const nb = await new Promise((r) => cv.toBlob(r, 'image/png')); if (nb && nb.size < blob.size) zip.file(n, nb); continue; }
      const jb = await new Promise((r) => { const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const g2 = c2.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, c2.width, c2.height); g2.drawImage(cv, 0, 0); c2.toBlob(r, 'image/jpeg', 0.8); });
      if (!jb || jb.size >= blob.size) continue;
      const nn = n.replace(/\.[^.]+$/, '.jpg');
      if (nn !== n && zip.file(nn)) continue;
      zip.remove(n); zip.file(nn, jb); renames[n.replace(/^ppt\/media\//, '')] = nn.replace(/^ppt\/media\//, '');
    } catch { /* marad az eredeti */ }
  }
  if (Object.keys(renames).length) {
    for (const [n, f] of Object.entries(zip.files)) {
      if (!/\.rels$/.test(n)) continue;
      let x = await f.async('string'); let ch = false;
      for (const [a, b] of Object.entries(renames)) { const re = new RegExp(`(media/)${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g'); if (re.test(x)) { x = x.replace(re, `$1${b}"`); ch = true; } }
      if (ch) zip.file(n, x);
    }
    let ct = await zip.file('[Content_Types].xml').async('string');
    if (!/Extension="jpg"/i.test(ct)) ct = ct.replace('<Types', '<Types').replace(/(<Types[^>]*>)/, '$1<Default Extension="jpg" ContentType="image/jpeg"/>');
    zip.file('[Content_Types].xml', ct);
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
}
// kis előnézeti kép (a lista megjelenítéséhez) – így a nagy fájlt nem kell a memóriában tartani
async function thumbUrl(zip, media) {
  try {
    const bmp = await createImageBitmap(await zip.file(media).async('blob'));
    const k = 120 / Math.max(bmp.width, bmp.height); const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', 0.7);
  } catch { return null; }
}
const KINDS = { kep: '🖼️ Képi forrás', abra: '📊 Ábra / diagram', szoveg: '📜 Szöveges forrás', ki: '📎 csak a tananyag képe' };
const Q = {
  kep: [{ q: 'Tény rögzítése: mit látsz a képen? Rögzíts egy, a képről leolvasható tényt (ki/mi, hol, mikor)!', points: 1 }, { q: 'Megállapítás: mire utal a kép, milyen korszakhoz, eseményhez vagy jelenséghez kapcsolható, és miért?', points: 2 }],
  abra: [{ q: 'Adat leolvasása: olvass le egy konkrét adatot az ábráról (mikor, mennyi, mi)!', points: 1 }, { q: 'Megállapítás: milyen változást vagy összefüggést mutat az ábra, és mi lehet ennek az oka vagy következménye?', points: 2 }],
  szoveg: [{ q: 'Tény rögzítése: rögzíts egy, a forrásból kiolvasható tényt vagy információt (ki, mit, mikor, hol)!', points: 1 }, { q: 'Megállapítás: milyen következtetést vonhatsz le a forrás és a saját ismereteid alapján?', points: 2 }],
};

const dirOf = (p) => p.slice(0, p.lastIndexOf('/') + 1);
const resolve = (base, target) => {
  if (target.startsWith('/')) return target.slice(1);
  const parts = (dirOf(base) + target).split('/'); const out = [];
  parts.forEach((x) => { if (x === '..') out.pop(); else if (x && x !== '.') out.push(x); });
  return out.join('/');
};
const xml = async (zip, path) => { const f = zip.file(path); return f ? new DOMParser().parseFromString(await f.async('string'), 'application/xml') : null; };
async function rels(zip, path) {
  const rp = `${dirOf(path)}_rels/${path.slice(path.lastIndexOf('/') + 1)}.rels`;
  const d = await xml(zip, rp); const m = {};
  if (d) for (const r of d.getElementsByTagNameNS(NS.rel, 'Relationship')) m[r.getAttribute('Id')] = { type: r.getAttribute('Type') || '', target: resolve(path, r.getAttribute('Target') || '') };
  return m;
}
const cut = (x, n) => (x.length > n ? `${x.slice(0, n - 1)}…` : x);
const paraTexts = (el) => [...el.getElementsByTagNameNS(NS.a, 'p')].map((p) => [...p.getElementsByTagNameNS(NS.a, 't')].map((t) => t.textContent).join('')).filter((t) => t.trim());

async function chartData(zip, path) {
  const d = await xml(zip, path); if (!d) return null;
  const title = paraTexts(d.getElementsByTagNameNS(NS.c, 'title')[0] || d.createElement('x')).join(' ');
  const series = [...d.getElementsByTagNameNS(NS.c, 'ser')].map((s) => {
    const name = [...(s.getElementsByTagNameNS(NS.c, 'tx')[0]?.getElementsByTagNameNS(NS.c, 'v') || [])].map((v) => v.textContent).join(' ');
    const pick = (tag) => { const n = s.getElementsByTagNameNS(NS.c, tag)[0]; return n ? [...n.getElementsByTagNameNS(NS.c, 'pt')].map((pt) => pt.getElementsByTagNameNS(NS.c, 'v')[0]?.textContent || '') : []; };
    return { name, cats: pick('cat').length ? pick('cat') : pick('xVal'), vals: pick('val').length ? pick('val') : pick('yVal') };
  }).filter((s) => s.vals.length);
  if (!series.length) return null;
  const cats = series[0].cats.length ? series[0].cats : series[0].vals.map((_, i) => String(i + 1));
  const head = ['', ...series.map((s, i) => s.name || `${i + 1}. adatsor`)];
  const rows = cats.map((c, i) => [c, ...series.map((s) => s.vals[i] ?? '')]);
  const table = [head, ...rows].map((r) => r.join(' | ')).join('\n');
  return { title, table, cats: cats.join(' ') };
}

// egy kép kicsinyítése (max. 1600 px) és JPG-tömörítése; ha a böngésző nem tudja megnyitni (pl. EMF), null
export async function shrink(blob) {
  try {
    const bmp = await createImageBitmap(blob);
    if (bmp.width < 160 || bmp.height < 120) return null; // ikon, logó
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bmp, 0, 0, cv.width, cv.height);
    return await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.82));
  } catch { return null; }
}

export async function readPptx(JSZip, name, data) {
  const zip = await JSZip.loadAsync(data);
  const pres = 'ppt/presentation.xml';
  const pd = await xml(zip, pres); if (!pd) return null;
  const pr = await rels(zip, pres);
  const order = [...pd.getElementsByTagNameNS(NS.p, 'sldId')].map((s) => pr[s.getAttributeNS(NS.r, 'id')]?.target).filter(Boolean);
  const slides = []; const mediaUse = {};
  for (let i = 0; i < order.length; i += 1) {
    const sp = order[i]; const d = await xml(zip, sp); if (!d) continue;
    const r = await rels(zip, sp);
    let title = ''; let kicker = ''; const lines = []; const boxes = [];
    for (const shape of d.getElementsByTagNameNS(NS.p, 'sp')) {
      const ph = shape.getElementsByTagNameNS(NS.p, 'ph')[0]; const t = ph?.getAttribute('type') || '';
      const tx = paraTexts(shape);
      if (!tx.length) continue;
      if (/title|ctrTitle/i.test(t) && !title) title = tx.join(' ').trim(); else { lines.push(...tx); boxes.push(tx.join(' ').trim()); }
    }
    // helyőrző nélküli diák (pl. Gamma, Canva): a csupa nagybetűs rövid sor a felcím, utána az első rendes sor a cím
    if (!title) {
      const isK = (x) => x.length < 70 && x === x.toUpperCase() && /\p{L}/u.test(x);
      const ki = boxes.findIndex(isK); if (ki >= 0) kicker = boxes[ki];
      const ti = boxes.findIndex((x, i) => i !== ki && !isK(x) && x.length >= 6 && x.length <= 110 && !/^\d{1,2}$/.test(x));
      if (ti >= 0) { title = boxes[ti]; const li = lines.indexOf(title); if (li >= 0) lines.splice(li, 1); }
      if (ki >= 0) { const li = lines.indexOf(kicker); if (li >= 0) lines.splice(li, 1); }
    }
    // táblázatok szövege
    for (const tbl of d.getElementsByTagNameNS(NS.a, 'tbl')) {
      const rows = [...tbl.getElementsByTagNameNS(NS.a, 'tr')].map((tr) => [...tr.getElementsByTagNameNS(NS.a, 'tc')].map((tc) => paraTexts(tc).join(' ').trim()).join(' | '));
      if (rows.length) lines.push(`[Táblázat]\n${rows.join('\n')}`);
    }
    const pics = [...d.getElementsByTagNameNS(NS.p, 'pic')].map((p) => {
      const blip = p.getElementsByTagNameNS(NS.a, 'blip')[0]; const id = blip?.getAttributeNS(NS.r, 'embed');
      const descr = p.getElementsByTagNameNS(NS.p, 'cNvPr')[0]?.getAttribute('descr') || '';
      return id && r[id] ? { media: r[id].target, descr } : null;
    }).filter(Boolean);
    pics.forEach((p) => { mediaUse[p.media] = (mediaUse[p.media] || 0) + 1; });
    const charts = [];
    for (const gf of d.getElementsByTagNameNS(NS.c, 'chart')) { const id = gf.getAttributeNS(NS.r, 'id'); if (id && r[id]) { const cd = await chartData(zip, r[id].target); if (cd) charts.push(cd); } }
    let notes = '';
    const nt = Object.values(r).find((x) => /notesSlide$/.test(x.type));
    if (nt) { const nd = await xml(zip, nt.target); if (nd) notes = paraTexts(nd).filter((t) => !/^\d+$/.test(t.trim())).join('\n'); }
    slides.push({ n: i + 1, title, kicker, lines, boxes, pics, charts, notes });
  }
  // a tételek (források, ábrák) javaslata diánként
  const items = [];
  slides.forEach((s) => {
    const text = s.lines.join('\n');
    const caption = [s.title, ...s.lines].filter(Boolean).join(' – ').slice(0, 500);
    const descrOk = (x) => x && !/\.(png|jpe?g|gif|webp|svg|emf|bmp)$/i.test(x) && !/^(kép|image|picture|grafika)\s*\d*$/i.test(x);
    const shortBox = (s.boxes || []).filter((b) => b !== s.title && b !== s.kicker && b.length >= 8 && b.length <= 160).sort((a, b) => a.length - b.length)[0] || '';
    s.pics.filter((p) => mediaUse[p.media] <= 2 && !/\.(emf|wmf)$/i.test(p.media)).forEach((p, j) => {
      const cap = [descrOk(p.descr) ? p.descr : '', shortBox].filter(Boolean).join(' – ');
      const looksChart = /ábra|diagram|grafikon|táblázat|adatsor|%|millió|arány/i.test(cap);
      // valódi forrásnak látszik? (évszámos aláírás, festmény, fotó, plakát, térkép, karikatúra, metszet…) – különben csak a tananyag képe
      const looksSource = /\(.*\d{3,4}.*\)|festmény|fotó|fénykép|plakát|térkép|karikatúra|metszet|rajz|szobor|érme|oklevél|kódex|freskó|mozaik|miniatúra|röplap|bélyeg/i.test(cap);
      items.push({ key: `${s.n}-p${j}`, slide: s.n, kind: looksChart ? 'abra' : looksSource ? 'kep' : 'ki', media: p.media, title: cap ? cut(cap, 120) : (s.title || `${s.n}. dia képe`), caption: [cap, s.title, ...s.lines].filter(Boolean).join('\n').slice(0, 1200), yearText: `${cap} ${s.kicker} ${s.title}` });
    });
    s.charts.forEach((c, j) => items.push({ key: `${s.n}-c${j}`, slide: s.n, kind: 'abra', title: c.title || s.title || `${s.n}. dia diagramja`, caption: `${text}\n\nAdatok:\n${c.table}`.trim(), yearText: `${c.title} ${s.title} ${text} ${c.cats}` }));
    if (/[„"«].{120,}/s.test(text) && !s.pics.length && !s.charts.length) items.push({ key: `${s.n}-t`, slide: s.n, kind: 'szoveg', title: s.title || `${s.n}. dia forrása`, caption: text });
  });
  items.forEach((it) => { const y = guessYears(it.yearText || `${it.title} ${it.caption}`, -3000, 2025); it.year_from = y?.[0] ?? null; it.year_to = y?.[1] ?? null; });
  const body = slides.map((s) => [`## ${s.n}. dia${s.title ? `: ${s.title}` : ''}${s.kicker ? ` (${s.kicker})` : ''}`, ...s.lines, ...s.charts.map((c) => `[Diagram${c.title ? `: ${c.title}` : ''}]\n${c.table}`), s.notes ? `(Jegyzet: ${s.notes})` : ''].filter(Boolean).join('\n')).join('\n\n');
  // a diasor korszaka: a talált évszámok mediánja
  const ys = items.map((i) => i.year_from).filter((y) => y != null).sort((a, b) => a - b);
  const all = ys.length ? ys : [guessYears(body.slice(0, 20000), -3000, 2025)?.[0]].filter((y) => y != null);
  const era = ERA_OF(all.length ? all[Math.floor(all.length / 2)] : null) || '';
  return { name: name.replace(/^.*\//, '').replace(/\.pptx$/i, ''), zip, slides, items, body, era, size: data.byteLength };
}

export default function PptImport() {
  const { isTeacher } = useAuth();
  const [decks, setDecks] = useState([]);
  const [busy, setBusy] = useState('');
  const [subject, setSubject] = useState(getSubject());
  const [pub, setPub] = useState(false);
  const [dl, setDl] = useState(true);
  const [where, setWhere] = useState('drive'); // a letölthető változat helye: 'drive' (link) vagy 'korter' (tömörítve a tárhelyre)
  const [drive, setDrive] = useState('');
  const [done, setDone] = useState(null);
  const [open, setOpen] = useState(null);
  const [logs, setLogs] = useState([]);
  const addLog = (t, bad) => setLogs((l) => [...l.slice(-400), { t, bad }]);

  const read = async (files) => {
    setBusy('Fájlok megnyitása…'); setDone(null); setLogs([]); setDecks([]);
    const exts = {}; files.forEach((f) => { const e = (f.name.match(/\.([^.]+)$/) || [, '(nincs)'])[1].toLowerCase(); exts[e] = (exts[e] || 0) + 1; });
    addLog(`${files.length} fájl kiválasztva (${Object.entries(exts).map(([e, n]) => `${n} db .${e}`).join(', ')}).`);
    try {
      const { default: JSZip } = await import('jszip');
      const list = []; const pkgDecks = [];
      for (const f of files) {
        if (/\.zip$/i.test(f.name)) {
          if (f.size > 1.5 * 1024 ** 3) { addLog(`✖ ${f.name}: túl nagy ZIP – csomagold ki, és a mappát add meg.`, true); toast(`${f.name}: ${Math.round(f.size / 1024 ** 3 * 10) / 10} GB – ekkora ZIP-et a böngésző nem tud megnyitni. Csomagold ki, és a „📁 Mappa kiválasztása” gombbal add meg a mappát (vagy jelöld ki a .pptx fájlokat).`, 'bad'); continue; }
          const z = await JSZip.loadAsync(f);
          // KorTér Gyűjtő csomag?
          const mf = z.file('manifest.json');
          if (mf) {
            const man = JSON.parse(await mf.async('string'));
            if (man.format === 'korter-csomag') {
              for (const dk of man.decks || []) {
                const items = (dk.items || []).map((it) => ({ ...it, media: it.image || null }));
                for (const it of items) if (it.media) it.thumb = await thumbUrl(z, it.media);
                pkgDecks.push({ name: dk.name, era: dk.era || '', subject: dk.subject, slides: Array.from({ length: dk.slides || 0 }, () => ({ pics: [] })), items, body: dk.body || '', size: dk.pptx_size || dk.size || 0,
                  pkgZip: z, pptxPath: dk.pptx || null, JSZip, path: dk.path });
              }
              continue;
            }
          }
          for (const [n, e] of Object.entries(z.files)) if (!e.dir && /\.pptx$/i.test(n) && !/(^|\/)(__MACOSX|~\$)/.test(n)) list.push({ name: n, data: () => e.async('arraybuffer') });
        } else if (/\.pptx$/i.test(f.name) && !/(^|\/)~\$/.test(f.name)) list.push({ name: f.webkitRelativePath || f.name, data: () => f.arrayBuffer() });
        else if (/\.ppt$/i.test(f.name)) addLog(`⚠ ${f.webkitRelativePath || f.name}: régi .ppt – mentsd el .pptx-ként.`, true);
      }
      const out = [...pkgDecks];
      if (pkgDecks.length) { setDecks([...out]); addLog(`📦 KorTér-csomag: ${pkgDecks.length} diasor.`); }
      for (let i = 0; i < list.length; i += 1) {
        setBusy(`Diasorok feldolgozása: ${i + 1} / ${list.length} – ${list[i].name.replace(/^.*\//, '')}`);
        try {
          const d = await readPptx(JSZip, list[i].name, await list[i].data());
          if (d) {
            for (const it of d.items) if (it.media) it.thumb = await thumbUrl(d.zip, it.media);
            d.JSZip = JSZip; d.data = list[i].data; d.zip = null; // a nagy fájlt nem tartjuk a memóriában, mentéskor újra megnyitjuk
            out.push(d);
            setDecks([...out]); // fokozatosan jelennek meg – a mentés gomb már közben is elérhető
            addLog(`✔ ${list[i].name}: ${d.slides.length} dia, ${d.items.filter((x) => x.kind !== 'ki').length} forrás/ábra`);
          }
        } catch (e) {
          const why = /could not be read|NotReadable|NotFound/i.test(`${e.name} ${e.message}`) ? 'nem olvasható – valószínűleg csak a felhőben (OneDrive) van meg. Másold a mappát a gépre (pl. C:\\KorTer), vagy használd a KorTér Gyűjtő programot.' : e.message;
          addLog(`✖ ${list[i].name}: ${why}`, true);
        }
      }
      setDecks(out);
      if (!list.length && !pkgDecks.length) addLog('Nem találtam .pptx fájlt a kiválasztásban.', true);
      if (!out.length) toast('Nem találtam .pptx fájlt.', 'bad');
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };

  const setKind = (di, key, kind) => setDecks((ds) => ds.map((d, i) => (i !== di ? d : { ...d, items: d.items.map((it) => (it.key === key ? { ...it, kind } : it)) })));
  const setEra = (di, era) => setDecks((ds) => ds.map((d, i) => (i !== di ? d : { ...d, era })));
  const setTitle = (di, key, title) => setDecks((ds) => ds.map((d, i) => (i !== di ? d : { ...d, items: d.items.map((it) => (it.key === key ? { ...it, title } : it)) })));

  const upload = async (zip, media, folder, n) => {
    const raw = await zip.file(media)?.async('blob'); if (!raw) return null;
    const small = await shrink(raw); if (!small) return null;
    const path = `${folder}/${String(n).padStart(3, '0')}.jpg`;
    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, small, { contentType: 'image/jpeg', upsert: true });
    if (error) throw new Error(error.message);
    return { path, name: media.replace(/^.*\//, ''), mime: 'image/jpeg', size: small.size };
  };

  const save = async () => {
    let nMat = 0; let nSrc = 0; let nImg = 0; let bytes = 0;
    try {
      for (let di = 0; di < decks.length; di += 1) {
        if (decks[di].saved) continue;
        try {
        const d = { ...decks[di] };
        setBusy(`${d.name}: megnyitás…`);
        d.zip = d.pkgZip || await d.JSZip.loadAsync(await d.data());
        setBusy(`${d.name}: tananyag mentése…`);
        // ha egy korábbi, félbeszakadt mentésből már van ilyen diasor, azt használjuk (nem lesz kétszer)
        const { data: prev } = await supabase.from('materials').select('id,material_files(id),sources(id)').eq('title', d.name).like('folder', 'Diasorok%');
        const full = (prev || []).find((x) => x.material_files?.length || x.sources?.length);
        if (full) { addLog(`↷ ${d.name}: már fent van, kihagyom`); decks[di].saved = true; continue; }
        const empty = (prev || [])[0]; // félbeszakadt mentés üres maradéka: újrahasznosítjuk
        const row = { title: d.name, subject: d.subject || subject, topic: d.era || null, level: 'kozos', summary: `PowerPoint-diasor, ${d.slides.length} dia${dl ? ' – letölthető' : ''}`, body: d.body, status: dl ? 'published' : 'draft', link: dl && where === 'drive' && /^https?:\/\//.test(drive.trim()) ? drive.trim() : null, folder: d.era ? `Diasorok – ${d.era.replace(/^\d+\.\s*/, '')}` : 'Diasorok' };
        const { data: mat, error: e1 } = empty ? await supabase.from('materials').update(row).eq('id', empty.id).select('id').single() : await supabase.from('materials').insert(row).select('id').single();
        if (e1) throw e1; nMat += 1;
        const folder = `diasor/${mat.id.slice(0, 8)}-${safeName(d.name).replace(/\.[^.]*$/, '')}`;
        // a letölthető diasor (ha túl nagy, tömörített képekkel)
        if (dl && where === 'korter' && (!d.pkgZip || d.pptxPath)) {
          setBusy(`${d.name}: a letölthető változat tömörítése…`);
          const blob = d.pkgZip ? new Blob([await d.pkgZip.file(d.pptxPath).async('arraybuffer')], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }) : await compressPptx(d.JSZip, await d.JSZip.loadAsync(await d.data()));
          if (blob.size <= MAXB) {
            bytes += blob.size;
            const pth = `${folder}/${safeName(`${d.name}.pptx`)}`;
            const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(pth, blob, { contentType: blob.type, upsert: true });
            if (error) throw new Error(error.message);
            const { error: e2 } = await supabase.from('material_files').insert({ material_id: mat.id, path: pth, name: `${d.name}.pptx`, mime: blob.type, size: blob.size, sort: 0 });
            if (e2) throw e2;
          } else toast(`${d.name}: tömörítve is ${Math.round(blob.size / 1048576)} MB, ezért nem lesz letölthető (max. 48 MB).`, 'bad');
        }
        // képek a tárhelyre: a forrásnak jelölt képek + egy borítókép (a tárhely véges, a többi kép a letölthető diasorban marad)
        const used = new Map(); let k = 0;
        const want = [...new Set(d.items.filter((it) => it.media && it.kind !== 'ki').map((it) => it.media))];
        const cover = d.items.find((it) => it.media)?.media;
        if (cover && !want.includes(cover)) want.unshift(cover);
        const files = [];
        for (const m of want) {
          setBusy(`${d.name}: képek feltöltése ${k + 1} / ${want.length}`);
          const up = await upload(d.zip, m, folder, k += 1);
          if (up) { used.set(m, up); files.push({ material_id: mat.id, ...up, sort: k }); nImg += 1; bytes += up.size; }
        }
        for (let i = 0; i < files.length; i += 100) { const { error } = await supabase.from('material_files').insert(files.slice(i, i + 100)); if (error) throw error; }
        // források
        const rows = d.items.filter((it) => it.kind !== 'ki').map((it) => {
          const img = it.media ? used.get(it.media) : null;
          if (it.media && !img) return null;
          const yf = it.year_from ?? ERA_YEARS[d.era]?.[0] ?? null; const yt = it.year_from != null ? it.year_to : (ERA_YEARS[d.era]?.[1] ?? null);
          return { title: it.title.slice(0, 200), topic: ERA_OF(it.year_from) || d.era || null, level: 'kozep',
            intro: `${{ kep: 'Képi forrás', abra: 'Ábra / diagram', szoveg: 'Szöveges forrás' }[it.kind]} · ${d.name}, ${it.slide}. dia`, body: it.caption, images: img ? [{ path: img.path, name: img.name, mime: img.mime, caption: '' }] : [],
            questions: Q[it.kind], published: pub, subject: d.subject || subject, year_from: yf, year_to: yt, scope: null, origin: `Saját diasor: ${d.name}`, material_id: mat.id };
        }).filter(Boolean);
        for (let i = 0; i < rows.length; i += 80) { const { error } = await supabase.from('sources').insert(rows.slice(i, i + 80)); if (error) throw error; nSrc += rows.slice(i, i + 80).length; }
        d.zip = null;
        setDecks((ds) => ds.map((x, i) => (i === di ? { ...x, saved: true } : x)));
        decks[di].saved = true;
        addLog(`💾 ${d.name}: elmentve`);
        } catch (e) { addLog(`✖ ${decks[di].name}: mentési hiba – ${e.message}`, true); }
      }
      setDone({ nMat, nSrc, nImg, mb: Math.round(bytes / 1048576) }); toast('Kész!', 'ok');
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };

  if (!isTeacher) return <div className="container page"><p>Ez a tanári felület része.</p></div>;
  const count = (k) => decks.reduce((a, d) => a + d.items.filter((i) => i.kind === k).length, 0);
  return (
    <div className="container page">
      <p><Link to="/tanar">← Tanári felület</Link></p>
      <h1>📥 Diasorok feltöltése</h1>
      <p className="lead">Töltsd fel a .pptx fájlokat vagy egy ZIP-et. A böngésződben bontom ki őket: a képekből <b>képi források</b>, a diagramokból <b>ábraelemző feladatok</b>, az idézetekből <b>szöveges források</b> lesznek, az egész diasor pedig <b>tananyagként</b> kerül a „Diasorok” mappába (a Mentor és a Diasor-készítő is használja). A képeket képernyőméretre kicsinyítem és tömörítem.</p>
      <section className="panel">
        <div className="row gap wrap center-v">
          <label className="btn btn-primary">📁 Mappa kiválasztása
            <input type="file" webkitdirectory="" directory="" multiple hidden onChange={(e) => read([...e.target.files])} />
          </label>
          <label className="btn">📦 KorTér-csomag vagy fájlok (.zip / .pptx)
            <input type="file" multiple accept=".pptx,.zip,.ppt" hidden onChange={(e) => read([...e.target.files])} />
          </label>
          <div className="seg">{[['tortenelem', '🏛️ Történelem'], ['foldrajz', '🌍 Földrajz']].map(([k, l]) => <button key={k} className={subject === k ? 'on' : ''} onClick={() => setSubject(k)}>{l}</button>)}</div>
        </div>
        <p className="small muted mt-s"><b>Nagyon sok diasornál</b> használd a telepíthető <b>KorTér Gyűjtő</b> programot (lent): a gépeden bontja ki a diasorokat, és korszakonként kis „KorTér-csomagot” készít, amit itt a „📦 KorTér-csomag” gombbal töltesz fel. <b>Vagy</b> ne tömörítsd: a „📁 Mappa kiválasztása” gombbal add meg a kicsomagolt mappát – egyenként dolgozom fel a fájlokat, így bármekkora lehet. Ha a mappa OneDrive-on van, előbb töltsd le a gépre (jobb gomb → „Mindig megtartás ezen az eszközön”). A régi .ppt fájlokat mentsd el .pptx-ként. A letölthető diasorokat tömörítve (kisebb képekkel) tárolom.</p>
        {busy && <div className="notice mt"><span className="spinner" /> {busy}</div>}
        {logs.length > 0 && <div className="ppt-log mt">{logs.map((l, i) => <div key={i} className={l.bad ? 'bad' : ''}>{l.t}</div>)}</div>}
      </section>

      {decks.length > 0 && (
        <section className="panel mt">
          <div className="ppt-savebar">
            <h2 className="m0">{decks.length} diasor · {decks.reduce((a, d) => a + d.slides.length, 0)} dia</h2>
            <button className="btn btn-primary btn-lg" disabled={!!busy} onClick={save}>💾 Mentés a KorTérbe</button>
          </div>
          <p className="small muted">Még nincs elmentve! Nézd át (vagy hagyd a javaslatokat), állítsd be lent a letöltést, majd kattints a <b>💾 Mentés</b> gombra.</p>
          <p>Javaslat: <b>{count('kep')}</b> képi forrás · <b>{count('abra')}</b> ábra/diagram · <b>{count('szoveg')}</b> szöveges forrás · {count('ki')} kép csak a tananyaghoz (pl. illusztráció). Diasoronként átnézheted és átsorolhatod őket – minden kép a tananyag mellé is bekerül.</p>
          {decks.map((d, di) => (
            <div key={di} className="ppt-deck">
              <button className="ppt-deck-head" onClick={() => setOpen(open === di ? null : di)}>
                <b>{open === di ? '▾' : '▸'}</b><span className="small muted">{d.slides.length} dia · {Math.round(d.size / 1048576)} MB · {d.items.filter((i) => i.kind !== 'ki').length} forrás/ábra</span>
              </button>
              <input className="input input-sm ppt-name" value={d.name} title="A téma neve (így jelenik meg a diákoknak)" onChange={(e) => setDecks((ds) => ds.map((x, i) => (i === di ? { ...x, name: e.target.value } : x)))} />
              <select className="input input-sm ppt-era" value={d.era} onChange={(e) => setEra(di, e.target.value)} title="Melyik témakörbe (mappába) kerüljön?">
                <option value="">Témakör: egyéb</option>{ERAS.map((e) => <option key={e} value={e}>Témakör: {e}</option>)}
              </select>
              {open === di && (
                <table className="table"><tbody>{d.items.map((it) => (
                  <tr key={it.key}>
                    <td className="small">{it.slide}. dia</td>
                    <td style={{ width: 96 }}>{it.thumb ? <img src={it.thumb} alt="" className="ppt-thumb" /> : it.kind === 'abra' ? '📊' : '📜'}</td>
                    <td><input className="input input-sm" value={it.title} onChange={(e) => setTitle(di, it.key, e.target.value)} /><div className="small muted">{it.caption.slice(0, 160)}{it.year_from != null ? ` · ${it.year_from}` : ''}</div></td>
                    <td><select className="input input-sm" value={it.kind} onChange={(e) => setKind(di, it.key, e.target.value)}>{Object.entries(KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></td>
                  </tr>
                ))}{!d.items.length && <tr><td className="muted small">Nem találtam forrásnak való képet vagy diagramot – a diasor tananyagként bekerül.</td></tr>}</tbody></table>
              )}
            </div>
          ))}
          <div className="row gap wrap center-v mt">
            <label className="sl-chk"><input type="checkbox" checked={dl} onChange={() => setDl(!dl)} /> 📥 a diasorok letölthetők a diákoknak (Diasorok fül, korszakonként)</label>
            {dl && (
              <div className="ppt-where">
                <label className="sl-chk"><input type="radio" checked={where === 'drive'} onChange={() => setWhere('drive')} /> a fájlok a <b>Google Drive</b>-omon vannak (ajánlott nagy anyagnál) – link a megosztott mappára:</label>
                {where === 'drive' && <input className="input" placeholder="https://drive.google.com/drive/folders/… („Bárki, aki rendelkezik a linkkel” megosztással)" value={drive} onChange={(e) => setDrive(e.target.value)} />}
                <label className="sl-chk"><input type="radio" checked={where === 'korter'} onChange={() => setWhere('korter')} /> tömörített másolat a KorTér tárhelyére (kb. 1 GB fér el összesen)</label>
              </div>
            )}
            <label className="sl-chk"><input type="checkbox" checked={pub} onChange={() => setPub(!pub)} /> a források azonnal láthatók a diákoknak</label>
            <button className="btn btn-primary btn-lg" disabled={!!busy} onClick={save}>💾 Mentés ({decks.length} tananyag, {count('kep') + count('abra') + count('szoveg')} forrás)</button>
          </div>
        </section>
      )}
      <section className="panel mt ppt-tool">
        <h3 className="m0">🖥️ KorTér Gyűjtő – telepíthető program (Windows)</h3>
        <p className="small">Nagy anyaghoz (akár több GB): megadod a mappát az almappáival, a program végigmegy az összes .pptx-en, kigyűjti a forrásokat, képeket, ábrákat, korszakokra bontja, és korszakonként egy <b>KorTer_csomag_….zip</b>-et készít (plusz egy áttekintő HTML-t). A csomagokat itt a „📦 KorTér-csomag” gombbal töltöd fel.</p>
        <div className="row gap wrap"><a className="btn btn-primary" href="https://github.com/Korter-erettsegi/korter-erettsegi.github.io/releases/latest/download/KorTerGyujto.exe">⬇ KorTér Gyűjtő letöltése (.exe)</a>
          <a className="btn" href="https://github.com/Korter-erettsegi/korter-erettsegi.github.io/releases/latest" target="_blank" rel="noreferrer">Kiadási oldal</a></div>
        <p className="small muted">Első indításkor a Windows figyelmeztethet („A Windows megvédte a számítógépet”): „További információ” → „Futtatás mindenképp”. A program nem telepít semmit, nem csatlakozik az internethez, csak a megadott mappát olvassa.</p>
      </section>
      {done && <div className="notice mt">✅ {done.nMat} tananyag, {done.nSrc} forrás és {done.nImg} kép elmentve (kb. {done.mb} MB a tárhelyen). <Link to="/diasorok">Diasorok (korszakonként) →</Link> · <Link to="/forrasok">Források →</Link> · <Link to="/tanar/diasor">Diasor-készítő →</Link></div>}
    </div>
  );
}

