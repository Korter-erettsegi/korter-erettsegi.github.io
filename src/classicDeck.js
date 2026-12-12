// „Érettségi vázlat” diasor a tanár saját diáinak mintájára (03_mjk_I_a_nemzet_es_az_orszag):
// pergamen háttér, sötétvörös fejléc „Téma – 3 / 21” számlálóval, tömör kulcsszavas vázlat (❖ → -),
// alatta képek, térképek, ábrák félkövér aláírással; idézetek pontozott keretben, forrásmegjelöléssel.
// Csak a lényeg: érettségi fogalmak, évszámok, nevek, források, ábrák, képek.

const RED = '7B2A1C';
const HEAD_TXT = 'FCF9C2';
const INK = '1A1A1A';
const FONT = 'Cambria';

// pergamen háttér (vászonra rajzolva, egyszer)
let PARCH = null;
export function parchment() {
  if (PARCH) return PARCH;
  const W = 1333; const H = 750;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const grd = g.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, W * 0.75);
  grd.addColorStop(0, '#fbf2c9'); grd.addColorStop(0.65, '#f3e1a6'); grd.addColorStop(1, '#e2c27a');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const img = g.getImageData(0, 0, W, H); const p = img.data;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < p.length; i += 4) { const n = (rnd() - 0.5) * 14; p[i] += n; p[i + 1] += n; p[i + 2] += n * 0.8; }
  g.putImageData(img, 0, 0);
  for (let k = 0; k < 40; k += 1) { g.fillStyle = `rgba(150,110,40,${0.02 + rnd() * 0.03})`; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 30 + rnd() * 120, 20 + rnd() * 80, rnd() * 3, 0, 7); g.fill(); }
  PARCH = cv.toDataURL('image/jpeg', 0.85);
  return PARCH;
}

const cut = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

// egy pontból tömör vázlatsor: „Fej: részlet” → ➔ Fej / - részlet
function toLines(points) {
  const out = [];
  points.forEach((pt) => {
    const t = String(pt).trim();
    const m = t.match(/^(.{3,70}?)(?::|\s[–-]\s)\s*(.+)$/);
    if (m) { out.push({ lvl: 2, text: m[1] }); out.push({ lvl: 3, text: cut(m[2], 95) }); } else if (t.length <= 80) out.push({ lvl: 2, text: t });
    else { const w = t.split(' '); out.push({ lvl: 2, text: w.slice(0, 7).join(' ') }); out.push({ lvl: 3, text: cut(w.slice(7).join(' '), 95) }); }
  });
  return out;
}

// a diasor modellje
export function buildClassic({ ch, meta, matTitle, imgs = [], srcs = [], opt = {} }) {
  const topic = meta.title || 'Téma';
  const pool = [
    ...imgs.map((x) => ({ url: x.url, cap: x.caption || '' })),
    ...srcs.filter((s) => s.url).map((s) => ({ url: s.url, cap: s.title, notes: s.notes })),
  ];
  const quotes = srcs.filter((s) => !s.url && s.text);
  const S = [{ type: 'cover', title: topic, kicker: matTitle || '', years: meta.from != null ? `${meta.from < 0 ? `Kr. e. ${-meta.from}` : meta.from}–${meta.to}` : '', img: pool[0] || null }];
  // az óra kérdései (a vázlat fő pontjai) – a tanóra eleje; a borító jegyzetében az óra menete
  const heads = (ch.outline || []).map((o) => o.h).filter(Boolean);
  S[0].notes = `Az óra menete (45 perc):\n• 5 perc – ráhangolás, az óra kérdései\n• 20–25 perc – új anyag a vázlat diái alapján\n• 10 perc – forráselemzés (képi és szöveges források)\n• 5 perc – érettségi minimum és ellenőrző kérdések`;
  if (heads.length > 1) S.push({ type: 'outline', head: topic, lines: [{ lvl: 1, text: 'Az óra kérdései' }, ...heads.slice(0, 6).map((h) => ({ lvl: 2, text: h.endsWith('?') ? h : h }))], img: null });
  let pi = pool.length > 1 ? 1 : 0;
  (ch.outline || []).forEach((o) => {
    const lines = [{ lvl: 1, text: o.h }, ...toLines(o.points || [])].slice(0, 9);
    const img = pi < pool.length ? pool[pi++] : null;
    S.push({ type: 'outline', head: topic, lines, img, notes: img?.notes });
  });
  quotes.slice(0, opt.quoteN ?? 3).forEach((q) => S.push({ type: 'quote', head: topic, lead: q.title, text: q.text, cite: q.cite, notes: q.notes }));
  if (opt.causes !== false && ch.causes?.length) S.push({ type: 'table', head: topic, lead: 'Ok és következmény', cols: ['Ok, előzmény', 'Következmény'], rows: ch.causes.slice(0, 6).map((c) => [cut(c.cause, 90), cut(c.effect, 110)]) });
  // a maradék képek galériában, diánként legfeljebb 3
  const rest = pool.slice(pi);
  for (let i = 0; i < rest.length && i < (opt.galleryMax ?? 6); i += 3) S.push({ type: 'gallery', head: topic, imgs: rest.slice(i, i + 3) });
  const dates = [...(ch.dates || [])].sort((a, b) => (a.year ?? 0) - (b.year ?? 0)).slice(0, 12);
  const people = (ch.people || []).slice(0, 10);
  const concepts = (ch.concepts || []).slice(0, 12);
  const places = opt.places === false ? [] : (ch.places || []).slice(0, 10);
  if (dates.length || people.length || concepts.length || places.length) S.push({ type: 'minimum', head: topic, dates, people, concepts, places });
  if (opt.quiz && ch.quiz?.length) ch.quiz.slice(0, Math.min(opt.quizN || 3, 5)).forEach((q) => S.push({ type: 'quiz', head: topic, q: q.q, o: q.o || [], c: q.c, e: q.e }));
  const n = S.length - 1;
  S.forEach((s, i) => { if (i) s.counter = `${i} / ${n}`; });
  return S;
}

// fontos kifejezések félkövéren egy sorban
function runs(text, terms, base) {
  if (!terms.length) return [{ text, options: { ...base } }];
  const esc = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  const split = new RegExp(`(${esc.join('|')})`, 'gi');
  const isT = new RegExp(`^(${esc.join('|')})$`, 'i');
  return String(text).split(split).filter(Boolean).map((part) => ({ text: part, options: { ...base, bold: base.bold || isT.test(part) } }));
}

// kép betöltése: data URL + valódi méret (arányhelyes illesztéshez, és ne bukjon el a CORS-on)
async function loadImg(url) {
  try {
    const im = new Image(); im.crossOrigin = 'anonymous';
    await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; });
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
    return { data: cv.toDataURL('image/jpeg', 0.85), w: cv.width, h: cv.height };
  } catch { return null; }
}

// becsült szövegmagasság (hüvelyk), hogy kézzel válasszunk betűméretet
const estH = (lines, w, pt) => lines.reduce((h, l) => h + Math.max(1, Math.ceil((l.length * pt * 0.5) / 72 / w)) * pt * 1.2 / 72, 0);

export async function makeClassicPptx(S, fileName, ch = {}) {
  const { default: PptxGenJS } = await import('pptxgenjs');
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  const bg = { data: parchment().replace(/^data:/, '') };
  const terms = [...(ch.terms || [...(ch.concepts || []).map((c) => c.t), ...(ch.people || []).map((p) => p.n)]), ...(ch.dates || []).map((d) => String(d.when).replace(/\.$/, ''))].filter((t) => t && t.length > 2);
  const header = (s, d) => {
    s.background = bg;
    s.addShape('rect', { x: 0, y: 0, w: 13.33, h: 0.72, fill: { color: RED }, line: { color: '5A1A10', width: 1 } });
    s.addShape('rect', { x: 0, y: 0.72, w: 13.33, h: 0.04, fill: { color: 'D9B45A' } });
    s.addText(`${cut(d.head, 70)}${d.counter ? ` – ${d.counter}` : ''}`, { x: 0.2, y: 0.04, w: 12.9, h: 0.64, fontFace: FONT, fontSize: 24, bold: true, color: HEAD_TXT, align: 'center', valign: 'middle', fit: 'shrink' });
    if (d.notes) s.addNotes(d.notes);
  };
  const cache = new Map();
  for (const d of S) for (const im of [d.img, ...(d.imgs || [])].filter(Boolean)) if (!cache.has(im.url)) cache.set(im.url, await loadImg(im.url));
  const picture = (s, im, x, y, w, h) => {
    const L = cache.get(im.url); if (!L) return;
    const capH = im.cap ? 0.42 : 0; const bh = h - capH;
    const k = Math.min(w / L.w, bh / L.h); const iw = L.w * k; const ih = L.h * k;
    const ix = x + (w - iw) / 2; const iy = y + (bh - ih) / 2;
    s.addImage({ data: L.data, x: ix, y: iy, w: iw, h: ih });
    if (im.cap) s.addText(cut(im.cap, 110), { x, y: iy + ih + 0.02, w, h: capH, fontFace: FONT, fontSize: 14, bold: true, color: INK, align: 'center', valign: 'top' });
  };
  for (const d of S) {
    const s = pptx.addSlide();
    if (d.type === 'cover') {
      s.background = bg;
      s.addShape('rect', { x: 0, y: 0, w: 13.33, h: 0.62, fill: { color: RED } });
      s.addText(cut(d.kicker, 90), { x: 0.2, y: 0.02, w: 12.9, h: 0.58, fontFace: FONT, fontSize: 18, color: HEAD_TXT, align: 'center', valign: 'middle' });
      s.addText(d.title, { x: 0.5, y: 0.85, w: 12.3, h: 1.3, fontFace: 'Impact', fontSize: 50, color: '8B1A10', align: 'center', valign: 'middle', fit: 'shrink' });
      if (d.img) picture(s, d.img, 3.0, 2.3, 7.33, 4.9);
      else if (d.years) s.addText(d.years, { x: 0.5, y: 2.4, w: 12.3, h: 0.8, fontFace: FONT, fontSize: 28, bold: true, color: INK, align: 'center' });
      continue;
    }
    header(s, d);
    if (d.type === 'outline') {
      const hasImg = d.img && cache.get(d.img.url);
      const txt = d.lines.map((l) => `${l.lvl === 3 ? '            - ' : '    ➔ '}${l.text}`);
      const fit = (w, h) => { let p = 26; while (p > 14 && estH(txt, w, p) > h) p -= 1; return p; };
      // kép alul, ha elfér a szöveg nagy betűvel; különben a kép jobbra kerül
      const side = hasImg && fit(12.6, 3.3) < 23;
      const tw = side ? 7.9 : 12.6;
      const textH = hasImg && !side ? 3.3 : 6.5;
      const pt = fit(tw, textH);
      const used = estH(txt, tw, pt) * 1.12 + 0.1;
      const paras = d.lines.map((l) => {
        const base = { fontFace: FONT, color: INK, bold: l.lvl < 3, fontSize: l.lvl === 3 ? pt - 2 : pt };
        const lead = l.lvl === 1 ? '❖ ' : l.lvl === 2 ? '    ➔ ' : '            - ';
        const r = runs(l.text, terms, base);
        r[0] = { ...r[0], text: lead + r[0].text };
        r[0].options = { ...r[0].options, paraSpaceBefore: l.lvl === 1 ? 4 : 0 };
        r[r.length - 1].options = { ...r[r.length - 1].options, breakLine: true };
        return r;
      }).flat();
      s.addText(paras, { x: 0.25, y: 0.82, w: tw + 0.25, h: hasImg && !side ? used : textH, valign: 'top', margin: 2 });
      if (side) picture(s, d.img, 8.55, 1.0, 4.6, 6.3);
      else if (hasImg) { const y = Math.min(0.85 + used + 0.05, 4.2); picture(s, d.img, 0.4, y, 12.5, 7.4 - y); }
    } else if (d.type === 'quote') {
      s.addText(`❖ ${cut(d.lead, 90)}`, { x: 0.25, y: 0.85, w: 12.85, h: 0.5, fontFace: FONT, fontSize: 22, bold: true, color: INK });
      const paras = d.text.split('\n');
      let pt = 22; while (pt > 12 && estH([...paras, d.cite || ''], 12.3, pt) > 5.6) pt -= 1;
      const bh = Math.min(5.85, estH([...paras, d.cite || ''], 12.3, pt) + 0.35);
      s.addShape('rect', { x: 0.25, y: 1.45, w: 12.85, h: bh, fill: { color: 'FFF9E3', transparency: 30 }, line: { color: INK, width: 1.25, dashType: 'sysDot' } });
      s.addText([...paras.map((t) => ({ text: t, options: { breakLine: true } })), ...(d.cite ? [{ text: d.cite, options: { italic: true, align: 'right' } }] : [])],
        { x: 0.4, y: 1.5, w: 12.55, h: bh - 0.1, fontFace: FONT, fontSize: pt, color: INK, align: 'justify', valign: 'top' });
    } else if (d.type === 'table') {
      s.addText(`❖ ${d.lead}`, { x: 0.25, y: 0.85, w: 12.85, h: 0.5, fontFace: FONT, fontSize: 22, bold: true, color: INK });
      const rows = [d.cols.map((c) => ({ text: c, options: { bold: true, color: 'FFFFFF', fill: { color: '6B6B6B' } } })), ...d.rows.map((r, i) => r.map((c) => ({ text: c, options: { fill: { color: i % 2 ? 'FFF7DC' : 'EEE3C0' } } })))];
      s.addTable(rows, { x: 0.25, y: 1.5, w: 12.85, colW: [5.2, 7.65], fontFace: FONT, fontSize: 20, color: INK, border: { type: 'solid', color: 'B79C5E', pt: 0.75 }, valign: 'middle' });
    } else if (d.type === 'gallery') {
      const n = d.imgs.length; const w = (12.9 - (n - 1) * 0.2) / n;
      d.imgs.forEach((im, i) => picture(s, im, 0.2 + i * (w + 0.2), 0.95, w, 6.45));
    } else if (d.type === 'minimum') {
      const E = (x) => (x.lvl === 'emelt' ? ' (E)' : '');
      s.addText(`❖ Érettségi minimum${d.places?.length ? ': évszámok, nevek, fogalmak, helyszínek' : ': évszámok, nevek, fogalmak'}`, { x: 0.25, y: 0.85, w: 12.85, h: 0.5, fontFace: FONT, fontSize: 22, bold: true, color: INK });
      const cols = [['Évszámok', d.dates.map((x) => [x.when + E(x), cut(x.e, 60)])], ['Nevek', d.people.map((x) => [x.n + E(x), cut(x.x, 55)])], ['Fogalmak', d.concepts.map((x) => [x.t + E(x), cut(x.x, 55)])], ...(d.places?.length ? [['Helyszínek', d.places.map((x) => [x.n + E(x), ''])]] : [])].filter((c) => c[1].length);
      const cw = (12.85 - (cols.length - 1) * 0.2) / cols.length;
      const col = (x, w, title, items) => {
        s.addText(title, { x, y: 1.45, w, h: 0.45, fontFace: FONT, fontSize: 17, bold: true, color: 'FFFFFF', fill: { color: RED }, align: 'center' });
        s.addText(items.map((it) => [{ text: it[0], options: { bold: true } }, { text: it[1] ? ` – ${it[1]}` : '', options: { breakLine: true } }]).flat(),
          { x, y: 1.95, w, h: 5.35, fontFace: FONT, fontSize: items.length > 9 ? 13 : items.length > 6 ? 15 : 18, color: INK, valign: 'top', paraSpaceAfter: 4, fill: { color: 'FFF7DC', transparency: 20 } });
      };
      cols.forEach(([t, items], i) => col(0.25 + i * (cw + 0.2), cw, t, items));
      if (cols.some((c) => c[1].some((it) => / \(E\)$/.test(it[0])))) s.addText('(E) = csak emelt szinten kérik', { x: 0.25, y: 7.1, w: 12.85, h: 0.3, fontFace: FONT, fontSize: 11, italic: true, color: INK, align: 'right' });
    } else if (d.type === 'quiz') {
      s.addText(`❖ ${d.q}`, { x: 0.25, y: 0.9, w: 12.85, h: 1.4, fontFace: FONT, fontSize: 24, bold: true, color: INK, fit: 'shrink' });
      s.addText(d.o.map((o, i) => ({ text: `${'ABCD'[i]}) ${o}`, options: { breakLine: true } })), { x: 0.8, y: 2.5, w: 11.7, h: 4.5, fontFace: FONT, fontSize: 22, color: INK, valign: 'top', paraSpaceAfter: 10 });
      s.addNotes(`Helyes válasz: ${'ABCD'[d.c] || '?'}) ${d.o[d.c] || ''}${d.e ? `\n${d.e}` : ''}`);
    }
  }
  await pptx.writeFile({ fileName });
}
