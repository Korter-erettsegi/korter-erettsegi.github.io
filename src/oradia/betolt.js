// Óradiasor – az anyag összegyűjtése egy leckéhez: kész jegyzet, feldolgozott fejezet, tankönyvi képek kérdéssel,
// atlasztérképek, kézzel válogatott források (megoldókulccsal), lexikon-illusztrációk. Nincs MI-hívás, semmit nem ír.
import { supabase } from '../supabase.js';
import { publicUrl } from '../upload.js';
import { readyCornell } from '../readyCornell.js';
import { loadLexika } from '../data.js';
import { loadLexImages, loadLexImageReviews, LEX_IMG } from '../lexImages.js';
import { requirements, filterChapter } from '../kovetelmeny.js';
import { kindOf } from '../sourceKinds.js';
import { szures, okPar, potKviz } from './valogat.js';

const mem = {};
const json = (p) => { if (!mem[p]) mem[p] = fetch(new URL(p, document.baseURI)).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }).catch(() => { delete mem[p]; return null; }); return mem[p]; };
const abs = (p) => new URL(p, document.baseURI).href;

// a választható leckék: a tananyagok alfejezetei
export async function leckeLista(subject) {
  const { data: mats } = await supabase.from('materials').select('id,title,folder,subject,level').eq('subject', subject).order('title');
  const ids = (mats || []).map((m) => m.id);
  const { data: dig } = await supabase.from('material_digests').select('material_id,data').in('material_id', ids);
  const by = new Map((dig || []).map((d) => [d.material_id, d.data]));
  return (mats || []).map((m) => ({ ...m, leckek: (by.get(m.id)?.chapters || []).flatMap((c, i) => (c.subs || []).map((s, k) => ({ key: 1000 + i * 50 + k, fejezet: c.title, meta: { ...s, from: s.from ?? c.from, to: s.to ?? c.to } }))) }))
    .filter((m) => m.leckek.length).sort((a, b) => a.title.localeCompare(b.title, 'hu', { numeric: true }));
}

export async function leckeAnyag({ mat, lecke, level = 'emelt' }) {
  const { key, meta } = lecke; const kk = `${mat.id}:${key}`;
  const [cornell, chq, lex, K, forr, kulcs, lexKep, rev] = await Promise.all([
    readyCornell(mat.id, key), supabase.from('material_chapters').select('data').eq('material_id', mat.id).eq('idx', key).limit(1),
    loadLexika().catch(() => []), json('data/diakepek.json'), json('data/forrasok.json'), json('data/forraskulcs.json'),
    loadLexImages().catch(() => new Map()), loadLexImageReviews().catch(() => new Map()),
  ]);
  const raw = chq.data?.[0]?.data || null;
  // a lecke részei: elsősorban a kézzel írt jegyzet, különben a feldolgozott fejezet vázlata
  const reszek = cornell?.rows?.length ? cornell.rows.map((r) => ({ cue: r.cue, q: r.q || [], notes: r.notes || [] }))
    : (raw?.outline || []).map((o) => ({ cue: o.h, q: [], notes: o.points || [] }));
  if (!reszek.length) throw new Error('Ehhez a leckéhez még nincs kész jegyzet a KorTérben, ezért diasor sem készíthető belőle.');
  const base = { causes: [], dates: [], people: [], places: [], concepts: [], quiz: [], ...(raw || {}), outline: reszek.map((r) => ({ h: r.cue, points: r.notes })) };
  const szoveg = reszek.map((r) => `${r.cue} ${r.notes.join(' ')}`).join(' ');
  const ch = lex?.length ? szures(filterChapter(base, requirements(lex, { from: meta.from, to: meta.to, level, subject: mat.subject })), raw, szoveg, lex.filter((x) => x.s === mat.subject)) : base;
  // minden kész jegyzetű leckéhez legyen kérdés és ok–következmény is, MI-feldolgozás nélkül
  if (!ch.quiz?.length) ch.quiz = potKviz(ch, (lex || []).filter((x) => x.s === mat.subject && (level === 'emelt' || x.l === 'kozep')));
  if (!ch.causes?.length) ch.causes = okPar(reszek);
  // tankönyvi képek a lecke oldalairól, a tankönyv aláírásával és kérdésével
  const kepek = [];
  (meta.tk || []).forEach((l) => { for (let p = l.p0; p <= l.p1; p += 1) (K?.tk?.[l.b]?.[p] || []).forEach(([x, y, w, h, f, c, q], i) => kepek.push({ id: `tk-${l.b}-${p}-${i}`, url: abs(`tortk/${l.b}/${p}.webp`), crop: [x, y, w, h], w, h, cim: c, kerdes: q || '', fajta: f === 1 ? 'abra' : 'kep', szines: f === 2, hol: `Történelem ${l.b}. tankönyv (OH), ${p}. o.` })); });
  const ktv = String(mat.title).match(/Földrajz (\d+)\./)?.[1];
  (meta.imgs || []).forEach((p) => (K?.fold?.[p] || []).forEach(([x, y, w, h, f, c, q], i) => kepek.push({ id: `${p}-${i}`, url: abs(p), crop: [x, y, w, h], w, h, cim: c, kerdes: q || '', fajta: f === 1 ? 'abra' : 'kep', szines: f === 2, hol: `Földrajz ${ktv || ''}. tankönyv (OH), ${meta.p0 + (Number(p.match(/-(\d+)\.webp$/)?.[1]) || 1) - 1}. o.` })));
  const terkepek = (meta.maps || []).map((m) => {
    const a = K?.atlasz?.[`${m.src}#${m.ref}`]; if (!a) return m.src ? { id: `at-${m.src}-${m.ref}`, url: abs(m.src), rot: m.rot || 0, meretlen: true, cim: m.title, fajta: 'terkep', hol: `${mat.subject === 'foldrajz' ? 'Földrajzi' : 'Történelmi'} atlasz (OH), ${m.ref}`, kerdes: '' } : null;
    const [x, y, w, h, rot, t] = a; return { id: `at-${m.src}-${m.ref}`, url: abs(m.src), crop: [x, y, w, h], rot, w: rot ? h : w, h: rot ? w : h, cim: t || m.title, fajta: 'terkep', hol: `Történelmi atlasz (OH), ${m.ref}. térkép`, kerdes: '' };
  }).filter(Boolean);
  // kézzel válogatott források
  const ids = forr?.leckek?.[kk] || []; let forrasok = [];
  if (ids.length) {
    const { data } = await supabase.from('sources').select('id,title,intro,body,images,questions').in('id', ids);
    const by = new Map((data || []).map((s) => [s.id, s]));
    forrasok = ids.map((i) => by.get(i)).filter(Boolean).map((s) => ({ id: s.id, cim: forr.cim?.[s.id] || s.title, body: s.body, kind: kindOf(s), kep: s.images?.[0] ? { id: `src-${s.id}`, url: publicUrl(s.images[0].path), cim: forr.cim?.[s.id] || s.title, kerdes: '', fajta: 'kep', hol: 'Forrásgyűjtemény' } : null, kulcs: kulcs?.[s.id] || null }));
  }
  // lexikon-illusztrációk (a tanár által hibásnak jelöltek nélkül)
  const L = (lex || []).filter((x) => x.s === mat.subject && ['személy', 'fogalom', 'topográfia'].includes(x.c)).map((x) => {
    const le = lexKep.get(x.id); const i = le?.px ? null : le?.i; const [kw, kh] = le?.a || [4, 3]; // a pontosítást igénylő ábra felirat nélkül félrevezető lenne a dián
    return { id: x.id, t: x.t, c: x.c, x: x.x, kep: i && rev.get(x.id)?.status !== 'javitando' ? { id: `lex-${x.id}`, url: abs(`${LEX_IMG}${i}.webp`), w: kw * 100, h: kh * 100, cim: x.t, fajta: 'illusztracio', terkepes: x.c === 'topográfia', hol: 'KorTér Képes lexikon (mai illusztráció)' } : null };
  });
  return { mat, meta, key, level, cim: String(meta.title || meta.label || 'Lecke'), osszegzes: cornell?.summary || '', reszek, ch, kepek, terkepek, forrasok, lex: L };
}

// kép betöltése és kivágása; a visszaadott adat a diára és a PowerPoint-fájlba is kerül
const kepMem = new Map(); const lapMem = new Map();
const lap = (url) => { if (!lapMem.has(url)) lapMem.set(url, new Promise((ok) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => { lapMem.delete(url); ok(null); }; im.src = url; })); return lapMem.get(url); };
export async function kepAdat(k) {
  if (!k) return null;
  if (kepMem.has(k.id)) return kepMem.get(k.id);
  const im = await lap(k.url); if (!im) return null;
  const [x, y, w, h] = k.crop || [0, 0, im.naturalWidth, im.naturalHeight];
  const m = Math.min(1, 1800 / Math.max(w, h)); const r = k.rot || 0;
  const cv = document.createElement('canvas'); cv.width = Math.round((r ? h : w) * m); cv.height = Math.round((r ? w : h) * m);
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high';
  if (r) { g.translate(cv.width, 0); g.rotate(Math.PI / 2); }
  try { g.drawImage(im, x, y, w, h, 0, 0, w * m, h * m); const d = { data: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height }; kepMem.set(k.id, d); return d; } catch { return null; }
}
export function kepUrit() { lapMem.clear(); }

// a képkeretet kitöltő kivágás (borító, arckép); arány = szélesség / magasság, 0 = teljes kép
export async function kepVagva(k, arany) {
  const d = await kepAdat(k); if (!d || !arany) return d;
  const im = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = d.data; }); if (!im) return null;
  const a = d.w / d.h; const w = a > arany ? d.h * arany : d.w; const h = a > arany ? d.h : d.w / arany;
  const cv = document.createElement('canvas'); cv.width = Math.round(w); cv.height = Math.round(h);
  cv.getContext('2d').drawImage(im, (d.w - w) / 2, (d.h - h) * 0.3, w, h, 0, 0, cv.width, cv.height);
  return { data: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height };
}
