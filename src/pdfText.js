// A tananyag-PDF szövegének PONTOS kinyerése és rendszerezése (mesterséges intelligencia nélkül).
// A PDF-ből minden mondat visszajön; a program csak a szerkezetet állítja helyre:
// címek (nagyobb betű vagy számozott cím), bekezdések, felsorolások, majd a fejezet kivágása a cím alapján.
import { elvalasztott } from './tagolas.js';
import { supabase, fileUrl } from './supabase.js';
import { normalize } from './data.js';
import { pageRange } from './figures.js';

let pdfjsP = null;
export async function pdfjs() {
  if (!pdfjsP) {
    pdfjsP = Promise.all([
      import('pdfjs-dist/legacy/build/pdf.mjs'),
      import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
    ]).then(([lib, w]) => { lib.GlobalWorkerOptions.workerSrc = w.default; return lib; });
  }
  return pdfjsP;
}

const VER = 4; // a gyorsítótár csak a kinyert szöveget tárolja, a fejezetkivágás mindig frissen fut
const mem = new Map();
const norm = (s) => normalize(s).replace(/[^a-z0-9]+/g, ' ').trim();

// egy PDF sorai: { t, size, page, gap } – a gap a sor előtti függőleges hézag a sormagassághoz mérve
async function pdfLines(path, pageOffset) {
  const lib = await pdfjs();
  const r = await fetch(fileUrl(path));
  if (!r.ok) throw new Error(`A PDF nem tölthető le (${r.status}).`);
  const doc = await lib.getDocument({ data: new Uint8Array(await r.arrayBuffer()), isEvalSupported: false }).promise;
  const out = [];
  // 1. kör: az összes szövegdarab oldalanként
  const pages = [];
  for (let p = 1; p <= doc.numPages; p += 1) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    pages.push(tc.items.filter((it) => it.str).map((it) => ({ it, size: Math.round(Math.hypot(it.transform[2], it.transform[3]) * 10) / 10 || 10 })));
    page.cleanup();
  }
  // 2. a betűtípusok szerepe: a legtöbbet használt a folyószöveg; a szélesebb betűs a félkövér, a többi betűs a dőlt
  // (a PDF-ek betűneve rejtett, ezért a betűszélességből döntünk)
  const fst = {};
  pages.flat().forEach(({ it, size }) => {
    const letters = it.str.replace(/[^A-Za-zÀ-ž]/g, '').length;
    if (!letters) return;
    const o = (fst[it.fontName] ||= { c: 0, w: 0, sizes: {} });
    o.c += it.str.length; o.w += it.width / size; o.sizes[Math.round(size)] = (o.sizes[Math.round(size)] || 0) + it.str.length;
  });
  const bodyF = Object.entries(fst).sort((x, y) => y[1].c - x[1].c)[0]?.[0];
  const ratio = (f) => (fst[f] && fst[bodyF] ? (fst[f].w / fst[f].c) / (fst[bodyF].w / fst[bodyF].c) : 1);
  const style = (f) => (!f || f === bodyF || !fst[f] ? {} : ratio(f) > 1.06 ? { b: true } : { i: true });
  // 3. sorok
  pages.forEach((items, pi) => {
    const p = pi + 1;
    const rows = new Map();
    for (const { it, size } of items) {
      const y = Math.round(it.transform[5] / 2) * 2;
      const row = rows.get(y) || { y, items: [] };
      row.items.push({ x: it.transform[4], s: it.str, size, w: it.width, ...style(it.fontName) });
      rows.set(y, row);
    }
    const sorted = [...rows.values()].sort((a, b) => b.y - a.y);
    let prevY = null;
    let pending = false;
    for (const row of sorted) {
      row.items.sort((a, b) => a.x - b.x);
      let t = '';
      let lastEnd = null;
      for (const it of row.items) {
        if (lastEnd != null && it.x - lastEnd > 1.5 && !t.endsWith(' ') && !it.s.startsWith(' ')) t += ' ';
        t += it.s; lastEnd = it.x + (it.w || 0);
      }
      // a szimbólumbetűs felsorolásjel (➢) magánhasználatú karakterként jön: egységes jelre cseréljük
      t = t.replace(/[\uE000-\uF8FF\u2261\u25AA\u25BA\u27A2\u27A4]/g, '➢').replace(/\s+/g, ' ').trim();
      if (t === '➢') { pending = true; continue; }
      if (!t) continue;
      if (pending && !t.startsWith('➢')) t = `➢ ${t}`;
      pending = false;
      const marks = { b: [], i: [] };
      for (const k of ['b', 'i']) {
        let run = '';
        for (const it of row.items) {
          if (it[k]) run += it.s;
          else { if (run.trim().length > 1) marks[k].push(run.replace(/\s+/g, ' ').trim()); run = ''; }
        }
        if (run.trim().length > 1) marks[k].push(run.replace(/\s+/g, ' ').trim());
      }
      const size = Math.max(...row.items.map((i) => i.size));
      const gap = prevY == null ? 9 : (prevY - row.y) / size;
      out.push({ t, size, page: pageOffset + p, gap, b: marks.b, i: marks.i });
      prevY = row.y;
    }
  });
  const n = doc.numPages;
  await doc.destroy();
  return { lines: out, pages: n };
}

// élőfej, élőláb, oldalszám kiszűrése: a sok oldalon azonos szövegű sorok és a puszta számok
function dropRunning(lines) {
  const cnt = new Map();
  for (const l of lines) { const k = norm(l.t.replace(/\d+/g, '#')); cnt.set(k, (cnt.get(k) || 0) + 1); }
  const pages = new Set(lines.map((l) => l.page)).size;
  return lines.filter((l) => {
    if (/^\s*[-–]?\s*\d{1,3}\s*[-–]?\s*$/.test(l.t)) return false;
    const k = norm(l.t.replace(/\d+/g, '#'));
    return !(pages >= 4 && (cnt.get(k) || 0) >= Math.max(3, pages * 0.4) && l.t.length < 90);
  });
}

const BULLET = /^(?:[•●▪■◆►▸➢]\s*|[–\-*]\s+|\d{1,2}[.)]\s+|[a-z][.)]\s+)/;
const endsSentence = (t) => /[.!?:;”"»)]$/.test(t);

// sorokból szerkezet: [{ h, level, paras: [ { t, bullet } ] }]
function structure(lines, lecke = false) {
  const sizes = lines.map((l) => l.size).sort((a, b) => a - b);
  let body = sizes[Math.floor(sizes.length * 0.5)] || 10;
  if (lecke) {
    // előre kinyert lecke: ha sok az apró betűs feladat és felirat, a medián kisebb a törzsszövegnél, és a sorai címnek látszanának
    const hosszu = lines.filter((l) => l.t.length > 25).map((l) => l.size);
    const db = (m) => hosszu.filter((x) => Math.abs(x - m) < 0.4).length;
    body = Math.max(body, ...hosszu.filter((m) => db(m) >= Math.max(6, hosszu.length * 0.1)));
  }
  const isHeading = (l) => {
    const t = l.t;
    if (t.length > 120 || t.length < 3) return false;
    if (l.size >= body * 1.18) return /[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]/.test(t);
    // számozott cím: „2.3. A reformkor”, „II. Az Árpád-kor” – rövid, nincs mondatvég
    if (/^((\d+\.)+\d*|[IVX]+\.)\s+[A-ZÁÉÍÓÖŐÚÜŰ]/.test(t) && t.length < 90 && !/[.,;]$/.test(t) && !/^\d{3,4}\./.test(t)) return true;
    // csupa nagybetűs rövid sor
    if (t.length < 70 && t === t.toUpperCase() && /[A-ZÁÉÍÓÖŐÚÜŰ]{4}/.test(t)) return true;
    return false;
  };
  const secs = [];
  let cur = { h: '', level: 0, paras: [] };
  let para = null;
  const flush = () => { if (para && para.t.trim()) cur.paras.push(para); para = null; };
  for (const l of lines) {
    if (isHeading(l)) {
      // többsoros cím összevonása
      const last = secs.length ? secs[secs.length - 1] : null;
      if (!cur.paras.length && !para && cur.h && l.gap < 1.6 && Math.abs(l.size - cur.size) < 0.6) { cur.h += ` ${l.t}`; continue; }
      flush();
      if (cur.h || cur.paras.length) secs.push(cur);
      cur = { h: l.t, level: l.size >= body * 1.45 ? 1 : 2, size: l.size, paras: [], page: l.page };
      void last;
      continue;
    }
    const bullet = BULLET.test(l.t) && !/^\d{3,4}\./.test(l.t);
    const newPara = !para || bullet || l.gap > 1.75 || (endsSentence(para.t) && l.gap > 1.45);
    if (newPara) {
      flush();
      para = { t: bullet && !/^(?:\d|[a-z][.)])/.test(l.t) ? l.t.replace(BULLET, '') : l.t, bullet, b: [...(l.b || [])], i: [...(l.i || [])] };
    } else if ((/[A-Za-zÁ-ű]-$/.test(para.t) && /^[a-záéíóöőúüű]/.test(l.t)) || (/(?:[Dd]él|[Éé]szak|[Nn]yugat|[Kk]elet|[Kk]özép|Bosznia|Szaúd|Belső|Kis|Nagy|Új)-$/.test(para.t) && /^[A-ZÁÉÍÓÖŐÚÜŰ][a-záéíóöőúüű]/.test(l.t))) {
      para.t = elvalasztott(para.t, l.t); // elválasztott szó összeillesztése
      para.b.push(...(l.b || [])); para.i.push(...(l.i || []));
    } else {
      para.t += ` ${l.t}`;
      para.b.push(...(l.b || [])); para.i.push(...(l.i || []));
    }
  }
  flush();
  if (cur.h || cur.paras.length) secs.push(cur);
  return secs;
}

// a tananyag összes PDF-jének rendszerezett szövege (gyorsítótárral)
export async function materialStructure(materialId) {
  if (mem.has(materialId)) return mem.get(materialId);
  const key = `kortar-pdftext:${VER}:${materialId}`;
  try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c) { mem.set(materialId, c); return c; } } catch { /* nincs */ }
  const { data: files } = await supabase.from('material_files').select('path,name,mime,sort').eq('material_id', materialId).order('sort');
  const pdfs = (files || []).filter((f) => /pdf/i.test(f.mime || '') || /\.pdf$/i.test(f.name || ''));
  if (!pdfs.length) return null;
  let all = []; let off = 0;
  for (const f of pdfs) { const { lines, pages } = await pdfLines(f.path, off); all = all.concat(lines); off += pages; }
  const secs = structure(dropRunning(all));
  const res = { secs, chars: secs.reduce((n, s) => n + s.paras.reduce((m, p) => m + p.t.length, 0), 0) };
  mem.set(materialId, res);
  try { localStorage.setItem(key, JSON.stringify(res)); } catch { /* túl nagy a tárhelyhez */ }
  return res;
}

const titleKey = (t) => norm(String(t || '').replace(/^\s*([\dIVX]+\.)+\s*/, '')).slice(0, 40);

// egy fejezet kivágása: a fejezet címétől a következő fejezet címéig; ha a cím nem található, az oldalszámok szerint.
// A fejezetek sorban követik egymást: a keresés mindig az előző fejezet kezdete után folytatódik, így a borító
// vagy a tartalomjegyzék címei (pl. „10. Magyarország 1945-től a rendszerváltásig”) nem téveszthetők össze egy alfejezettel.
const numOf = (t) => (String(t || '').match(/^\s*((?:\d+\.)+\d*)/) || [])[1]?.replace(/\.$/, '') || '';
function chapterStarts(secs, chapters) {
  const keys = (chapters || []).map((c) => ({ k: titleKey(c.title), num: numOf(c.title) }));
  const hit = (s, { k, num }) => {
    const hn = numOf(s.h);
    if (num && num.includes('.') && hn) return hn === num; // számozott alfejezet: a szám dönt („10.6” ≠ „10.6.1”)
    const n = norm(s.h);
    return !!k && k.length > 5 && (n.includes(k) || (n.length >= Math.max(12, k.length * 0.7) && k.includes(n)));
  };
  const starts = []; let from = 0;
  keys.forEach((key) => {
    let at = -1;
    for (let j = from; j < secs.length; j += 1) if (hit(secs[j], key)) { at = j; break; }
    starts.push(at);
    if (at >= 0) from = at + 1;
  });
  return starts;
}

export function chapterSections(struct, chapters, idx) {
  if (!struct?.secs?.length) return [];
  const secs = struct.secs;
  const starts = chapterStarts(secs, chapters);
  const start = starts[idx];
  if (start >= 0) {
    const next = starts.slice(idx + 1).find((x) => x > start);
    return secs.slice(start, next ?? secs.length);
  }
  const pr = pageRange(chapters?.[idx]?.pages);
  if (pr) return secs.filter((s) => !s.page || (s.page >= pr[0] && s.page <= pr[1]));
  return chapters?.length === 1 ? secs : [];
}

// egy alfejezet (x.y.z) kivágása a fejezet szakaszaiból: a saját számától a következő alfejezet számáig;
// ha a cím nem található, a tankönyvi oldalak szerint
export function subSections(chSecs, subs, k) {
  if (!chSecs?.length || !subs?.[k]) return [];
  const first = (n) => String(n || '').split(/[-–]/)[0].replace(/\.$/, '');
  const start = chSecs.findIndex((s) => numOf(s.h) === first(subs[k].num));
  if (start < 0) return chSecs.filter((s) => s.page >= subs[k].p0 && s.page <= subs[k].p1);
  let end = chSecs.length;
  for (let j = k + 1; j < subs.length; j += 1) {
    const e = chSecs.findIndex((s, x) => x > start && numOf(s.h) === first(subs[j].num));
    if (e > 0) { end = e; break; }
  }
  return chSecs.slice(start, end);
}

// előre kinyert sorokból (pl. a földrajz-tankönyvek leckéi) ugyanaz a szerkezet, mint a PDF-ből
export function structureFromLines(lines) {
  const secs = structure(dropRunning(lines || []), true);
  return { secs, chars: secs.reduce((n, x) => n + x.paras.reduce((m, p) => m + p.t.length, 0), 0) };
}

// kiemelések visszaírása a (már HTML-escape-elt) szövegbe: félkövér fogalmak, dőlt kifejezések
export function markup(html, para) {
  let out = html;
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const apply = (list, tag) => {
    [...new Set((list || []).map((x) => x.replace(/^[\s,.;:–-]+|[\s,.;:–-]+$/g, '')).filter((x) => x.length > 1 && !/^\d+$/.test(x)))]
      .sort((a, b) => b.length - a.length)
      .forEach((ph) => {
        const e = esc(ph).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(`(^|[^\\wÁ-ű>])(${e})(?![\\wÁ-ű]|</${tag}>)`, 'g'), `$1<${tag}>$2</${tag}>`);
      });
  };
  apply(para?.b, 'b'); apply(para?.i, 'i');
  return out;
}

// mondatokra bontás (rövidítések, évszámok, monogramok kímélésével)
export function sentences(t) {
  const prot = String(t)
    .replace(/\b(Kr|kb|pl|stb|ill|ún|sz|kir|gr|br|dr|id|ifj|vö|i\. e|uő)\./gi, (m) => m.replace('.', '§'))
    .replace(/\b(\d{1,4})\.(?=\s*(sz\.|században|századi|évben|évi|évtől|-ben|-ban|\s+[a-záéíóöőúüű]))/g, '$1§')
    .replace(/\b([A-ZÁÉÍÓÖŐÚÜŰ])\.(?=\s*[A-ZÁÉÍÓÖŐÚÜŰ])/g, '$1§')
    // római számos uralkodónév, sorszám (III. András, XIV. Lajos, II. világháború)
    .replace(/\b([IVXLC]{1,6})\.(?=\s+[A-ZÁÉÍÓÖŐÚÜŰa-záéíóöőúüű])/g, '$1§');
  return prot.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÖŐÚÜŰ0-9„"(])/).map((s) => s.replace(/§/g, '.').trim()).filter(Boolean);
}
