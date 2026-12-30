// Tanári diasor-készítő: egy tananyag-fejezetből vagy egy szóbeli tételből bemutatót készít,
// letölthető PowerPoint (.pptx) fájlként, amely Canvába importálva szerkeszthető Canva-bemutató lesz.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSubject, SubjectTabs, subjOf, getSubject } from '../subject.jsx';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { askAI } from '../ai.js';
import { toast } from '../hero.jsx';
import { publicUrl } from '../upload.js';
import { kindOf, sourcesFor } from '../sourceKinds.js';
import { buildClassic, makeClassicPptx, parchment } from '../classicDeck.js';
import { requirements, filterChapter } from '../kovetelmeny.js';
import { loadLexika } from '../data.js';
import { lessonPool } from '../lessonPool.js';
import OraDiasor from '../oradia/OraDiasor.jsx';

export const THEMES = {
  klasszikus: { name: 'Érettségi vázlat (pergamen, a te stílusod)', bg: 'F3E1A6', head: '7B2A1C', accent: 'D9B45A', text: '1A1A1A', soft: 'FFF7DC' },
  korter: { name: 'KorTér (zöld–arany)', bg: 'F6EFDC', head: '1F3A33', accent: 'C9A04A', text: '2B2116', soft: 'EDE3C8' },
  pergamen: { name: 'Pergamen (barna)', bg: 'F4ECD8', head: '5A3B1E', accent: 'A8742C', text: '2E2114', soft: 'E8DCBF' },
  modern: { name: 'Modern (kék)', bg: 'FFFFFF', head: '1E3A5F', accent: '2F80ED', text: '1C2430', soft: 'E8EFF8' },
  sotet: { name: 'Sötét (éjkék)', bg: '14202E', head: '0B1520', accent: 'E0B654', text: 'EEF2F6', soft: '1E2E40' },
};

// egyenletes darabolás: 7 elem → 4 + 3, nem 6 + 1
const chunk = (arr, n) => { const k = Math.max(1, Math.ceil(arr.length / n)); const size = Math.ceil(arr.length / k); const out = []; for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size)); return out; };
const cut = (s, n) => { const t = String(s || '').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

// ---------- a diák összeállítása ----------
export function fromChapter(ch, meta, matTitle, opt) {
  const S = [{ type: 'title', title: meta.title || 'Fejezet', sub: `${matTitle}${meta.pages ? ` · ${meta.pages}. o.` : ''}` }];
  if (meta.summary) S.push({ type: 'text', title: 'Miről lesz szó?', text: meta.summary, tags: meta.keywords || [] });
  (ch.outline || []).forEach((o) => chunk(o.points || [], 6).forEach((pts, i) => S.push({ type: 'bullets', title: i ? `${o.h} (folyt.)` : o.h, items: pts })));
  if (opt.causes && ch.causes?.length) chunk(ch.causes, 5).forEach((c, i) => S.push({ type: 'pairs', title: i ? 'Ok és okozat (folyt.)' : 'Ok és okozat', head: ['Ok', 'Következmény'], rows: c.map((x) => [x.cause, x.effect]) }));
  if (opt.dates && ch.dates?.length) chunk([...ch.dates].sort((a, b) => (a.year || 0) - (b.year || 0)), 8).forEach((d, i) => S.push({ type: 'pairs', title: i ? 'Évszámok (folyt.)' : 'Fontos évszámok', head: ['Mikor?', 'Mi történt?'], rows: d.map((x) => [x.when, x.e]) }));
  if (opt.people && ch.people?.length) chunk(ch.people, 6).forEach((d, i) => S.push({ type: 'pairs', title: i ? 'Személyek (folyt.)' : 'Fontos személyek', head: ['Ki?', 'Miért fontos?'], rows: d.map((x) => [x.n, x.x]) }));
  if (opt.places && ch.places?.length) chunk(ch.places, 6).forEach((d, i) => S.push({ type: 'pairs', title: i ? 'Helyszínek (folyt.)' : 'Helyszínek', head: ['Hol?', 'Mi köthető hozzá?'], rows: d.map((x) => [x.n, x.x]) }));
  if (opt.concepts && ch.concepts?.length) chunk(ch.concepts, 6).forEach((d, i) => S.push({ type: 'pairs', title: i ? 'Fogalmak (folyt.)' : 'Fogalmak', head: ['Fogalom', 'Jelentése'], rows: d.map((x) => [x.t, x.x]) }));
  if (opt.images && opt.imgs?.length) opt.imgs.slice(0, 12).forEach((im, i) => S.push({ type: 'image', title: im.caption || `Kép ${i + 1}.`, url: im.url }));
  if (opt.sources && opt.srcs?.length) {
    // képi források és ábrák előre, utána a szöveges források
    const pick = [...opt.srcs].sort((a, b) => (kindOf(a) === 'szoveg') - (kindOf(b) === 'szoveg')).slice(0, opt.srcN);
    pick.forEach((x) => {
      const lines = String(x.body || '').split('\n').map((l) => l.trim()).filter(Boolean);
      const cite = lines.filter((l) => /^\(.*\)$/.test(l)).pop() || '';
      const text = lines.filter((l) => l !== cite).join('\n');
      S.push({ type: 'source', kind: kindOf(x), title: x.title, text: text.length > 650 ? `${text.slice(0, 640)} […]` : text, cite, url: x.images?.[0] ? publicUrl(x.images[0].path) : null,
        notes: (x.questions || []).map((q) => `${q.q} (${q.points || 1} p)`).join('\n') });
    });
  }
  if (opt.quiz && ch.quiz?.length) ch.quiz.slice(0, opt.quizN).forEach((q, i) => S.push({ type: 'quiz', title: `Kvíz ${i + 1}.`, q: q.q, o: q.o || [], c: q.c, e: q.e }));
  S.push({ type: 'end', title: 'Összefoglalás', items: (ch.outline || []).map((o) => o.h).slice(0, 7) });
  return S;
}

function fromOral(t, opt) {
  const d = t.data || {};
  const S = [{ type: 'title', title: t.title, sub: `${t.subject === 'foldrajz' ? 'Földrajz' : 'Történelem'} szóbeli érettségi · ${t.idx}. tétel` }];
  if (d.task) S.push({ type: 'text', title: 'A feladat', text: d.task, tags: [] });
  if (d.points?.length) S.push({ type: 'bullets', title: 'Válaszában térjen ki…', items: d.points.slice(0, 7) });
  (d.sections || []).forEach((s) => S.push({ type: 'bullets', title: `${s.title} (${s.minutes} perc)`, items: (s.keywords || []).slice(0, 6), notes: s.text }));
  if (opt.dates && d.dates?.length) chunk(d.dates, 8).forEach((x, i) => S.push({ type: 'pairs', title: i ? 'Évszámok (folyt.)' : 'Évszámok', head: ['Mikor?', 'Mi történt?'], rows: x.map((y) => [y.n, y.x]) }));
  if (opt.people && d.people?.length) chunk(d.people, 6).forEach((x, i) => S.push({ type: 'pairs', title: i ? 'Személyek (folyt.)' : 'Személyek', head: ['Ki?', 'Miért fontos?'], rows: x.map((y) => [y.n, y.x]) }));
  if (opt.places && d.places?.length) chunk(d.places, 6).forEach((x, i) => S.push({ type: 'pairs', title: i ? 'Helyszínek (folyt.)' : 'Helyszínek', head: ['Hol?', 'Mi köthető hozzá?'], rows: x.map((y) => [y.n, y.x]) }));
  if (opt.concepts && d.concepts?.length) chunk(d.concepts, 6).forEach((x, i) => S.push({ type: 'pairs', title: i ? 'Fogalmak (folyt.)' : 'Fogalmak', head: ['Fogalom', 'Jelentése'], rows: x.map((y) => [y.n, y.x]) }));
  if (d.tips?.length) S.push({ type: 'bullets', title: 'Így jegyezd meg', items: d.tips.slice(0, 6) });
  S.push({ type: 'end', title: 'Összefoglalás', items: (d.sections || []).map((s) => s.title).slice(0, 7) });
  return S;
}

// ---------- PowerPoint készítése ----------
export async function makePptx(slides, th, fileName) {
  const { default: PptxGenJS } = await import('pptxgenjs');
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13,33 × 7,5 hüvelyk (16:9)
  pptx.title = slides[0]?.title || 'KorTér';
  const F = 'Calibri';
  const header = (s, title) => {
    s.background = { color: th.bg };
    s.addShape('rect', { x: 0, y: 0, w: 13.33, h: 1.15, fill: { color: th.head } });
    s.addShape('rect', { x: 0, y: 1.15, w: 13.33, h: 0.06, fill: { color: th.accent } });
    s.addText(cut(title, 80), { x: 0.6, y: 0.18, w: 12.1, h: 0.8, fontFace: F, fontSize: 30, bold: true, color: 'FFFFFF', valign: 'middle', fit: 'shrink' });
    s.addText('KorTér', { x: 11.2, y: 7.0, w: 1.9, h: 0.35, fontFace: F, fontSize: 10, color: th.accent, align: 'right' });
  };
  slides.forEach((d) => {
    const s = pptx.addSlide();
    if (d.type === 'title') {
      s.background = { color: th.head };
      s.addShape('rect', { x: 0.8, y: 4.55, w: 3.2, h: 0.08, fill: { color: th.accent } });
      s.addText(d.title, { x: 0.8, y: 1.6, w: 11.7, h: 2.8, fontFace: F, fontSize: 44, bold: true, color: 'FFFFFF', valign: 'bottom', fit: 'shrink' });
      s.addText(d.sub || '', { x: 0.8, y: 4.8, w: 11.7, h: 0.9, fontFace: F, fontSize: 20, color: th.accent });
      return;
    }
    header(s, d.title);
    if (d.notes) s.addNotes(d.notes);
    if (d.type === 'text') {
      s.addText(d.text, { x: 0.8, y: 1.6, w: 11.7, h: (d.tags?.length ? 3.9 : 5.2), fontFace: F, fontSize: 26, color: th.text, valign: 'top', paraSpaceAfter: 6 });
      if (d.tags?.length) s.addText(d.tags.slice(0, 10).map((t) => ({ text: ` ${t} `, options: { highlight: th.soft } })), { x: 0.8, y: 5.7, w: 11.7, h: 1.1, fontFace: F, fontSize: 16, bold: true, color: th.text });
    } else if (d.type === 'bullets' || d.type === 'end') {
      s.addText(d.items.map((t) => ({ text: t, options: { bullet: { code: '25A0' }, paraSpaceAfter: 10 } })), { x: 0.8, y: 1.55, w: 11.7, h: 5.4, fontFace: F, fontSize: d.items.length > 5 ? 24 : 28, color: th.text, valign: 'top' });
    } else if (d.type === 'pairs') {
      const rows = [d.head.map((h) => ({ text: h, options: { bold: true, color: 'FFFFFF', fill: { color: th.head } } })),
        ...d.rows.map((r, i) => r.map((c, j) => ({ text: cut(c, j ? 220 : 80), options: { bold: j === 0, fill: { color: i % 2 ? th.bg : th.soft } } })))];
      s.addTable(rows, { x: 0.6, y: 1.5, w: 12.1, colW: [3.6, 8.5], fontFace: F, fontSize: d.rows.length > 6 ? 16 : 19, color: th.text, border: { type: 'solid', color: th.accent, pt: 0.75 }, valign: 'middle', autoPage: false });
    } else if (d.type === 'source') {
      const kick = { kep: 'KÉPI FORRÁS', abra: 'ÁBRAELEMZÉS', szoveg: 'SZÖVEGES FORRÁS' }[d.kind] || 'FORRÁS';
      s.addText(kick, { x: 0.8, y: 1.35, w: 6, h: 0.4, fontFace: F, fontSize: 13, bold: true, color: th.accent, charSpacing: 2 });
      if (d.url) {
        s.addImage({ path: d.url, x: 0.8, y: 1.85, w: 6.6, h: 5.0, sizing: { type: 'contain', w: 6.6, h: 5.0 } });
        s.addText(d.text.slice(0, 380), { x: 7.7, y: 1.85, w: 5.0, h: 3.6, fontFace: F, fontSize: 16, color: th.text, valign: 'top', fit: 'shrink' });
        s.addText([{ text: 'Tény rögzítése: ', options: { bold: true } }, { text: 'mit látsz?\n' }, { text: 'Megállapítás: ', options: { bold: true } }, { text: 'mire következtetsz?' }], { x: 7.7, y: 5.6, w: 5.0, h: 1.3, fontFace: F, fontSize: 15, color: th.text, fill: { color: th.soft } });
      } else {
        s.addShape('rect', { x: 0.8, y: 1.85, w: 0.09, h: 4.4, fill: { color: th.accent } });
        s.addText(d.text, { x: 1.1, y: 1.85, w: 11.4, h: 4.4, fontFace: 'Georgia', fontSize: d.text.length > 450 ? 16 : 19, italic: true, color: th.text, valign: 'top', fit: 'shrink' });
        if (d.cite) s.addText(d.cite, { x: 1.1, y: 6.3, w: 11.4, h: 0.5, fontFace: F, fontSize: 14, color: th.accent, align: 'right' });
      }
    } else if (d.type === 'image') {
      s.addImage({ path: d.url, x: 0.8, y: 1.45, w: 11.7, h: 5.5, sizing: { type: 'contain', w: 11.7, h: 5.5 } });
    } else if (d.type === 'quiz') {
      s.addText(d.q, { x: 0.8, y: 1.5, w: 11.7, h: 1.5, fontFace: F, fontSize: 30, bold: true, color: th.text });
      d.o.slice(0, 4).forEach((o, i) => {
        const x = 0.8 + (i % 2) * 6.0; const y = 3.25 + Math.floor(i / 2) * 1.75;
        s.addShape('roundRect', { x, y, w: 5.7, h: 1.45, fill: { color: th.soft }, line: { color: th.accent, width: 1.5 }, rectRadius: 0.12 });
        s.addText(`${'ABCD'[i]})  ${o}`, { x: x + 0.2, y, w: 5.3, h: 1.45, fontFace: F, fontSize: 24, color: th.text, valign: 'middle' });
      });
      s.addNotes(`Helyes válasz: ${'ABCD'[d.c] || '?'}) ${d.o[d.c] || ''}${d.e ? `\n${d.e}` : ''}`);
    }
  });
  await pptx.writeFile({ fileName });
}

// ---------- az oldal ----------
export default function Slides() {
  const { isTeacher } = useAuth();
  const [src, setSrc] = useState('lecke');
  const [mats, setMats] = useState([]);
  const [subject] = useSubject();
  const [mat, setMat] = useState('');
  const [dg, setDg] = useState(null);
  const [chi, setChi] = useState('');
  const [orals, setOrals] = useState([]);
  const [oral, setOral] = useState('');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState('');
  const [theme, setTheme] = useState('klasszikus');
  const [lex, setLex] = useState(null);
  useEffect(() => { loadLexika().then(setLex).catch(() => setLex([])); }, []);
  const [opt, setOpt] = useState({ all: true, level: 'emelt', causes: true, dates: true, people: true, places: true, concepts: true, quiz: true, quizN: 3, images: true, sources: true, srcN: 4 });
  const [imgs, setImgs] = useState([]);
  const [srcs, setSrcs] = useState([]);
  const [pool, setPool] = useState(null);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    if (!isTeacher) return;
    supabase.from('materials').select('id,title,folder,subject').order('title').then(({ data: m }) => setMats(m || []));
    supabase.from('oral_topics').select('id,idx,title,subject,data').order('subject', { ascending: false }).order('idx').then(({ data: o }) => setOrals(o || []));
  }, [isTeacher]);

  const loadDigest = async (id) => {
    setMat(id); setDg(null); setChi(''); setData(null); setImgs([]);
    if (!id) return;
    supabase.from('material_files').select('path,name,mime,sort').eq('material_id', id).order('sort').then(({ data: f }) => setImgs((f || []).filter((x) => (x.mime || '').startsWith('image/')).map((x) => ({ url: publicUrl(x.path), caption: '' }))));
    setBusy('A Mentor feldolgozza a tananyagot (első alkalommal kb. fél perc)…');
    try { setDg(await askAI({ action: 'digest', material_id: id })); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };
  const loadChapter = async (i) => {
    setChi(i); setData(null);
    if (i === '') return;
    setBusy('A fejezet kidolgozása (első alkalommal kb. 30–60 mp)…');
    sourcesFor(dg?.chapters?.[Number(i)] || {}, { limit: 40 }).then(setSrcs, () => setSrcs([]));
    try { setData(await askAI({ action: 'chapter', material_id: mat, idx: Number(i) })); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };

  // csak az érettségi követelményekben szereplő elemek (közép / közép + emelt)
  const chF = useMemo(() => {
    if (!data || !dg) return data;
    if (opt.level === 'mind' || !lex?.length) return data;
    const meta = dg.chapters?.[Number(chi)] || {};
    return filterChapter(data, requirements(lex, { from: meta.from, to: meta.to, level: opt.level, subject: mats.find((m) => m.id === mat)?.subject || 'tortenelem' }));
  }, [data, dg, chi, lex, opt.level, mats, mat]);
  // egy tanórához: minden feltöltött anyag (diasorok képei, képi/ábrás/szöveges források) a témához rangsorolva
  useEffect(() => {
    setPool(null);
    if (!chF || !dg || chi === '') return;
    let off = false;
    lessonPool({ ch: chF, meta: dg.chapters?.[Number(chi)] || {}, matId: mat }).then((p) => { if (!off) setPool(p); }, () => {});
    return () => { off = true; };
  }, [chF, dg, chi, mat]);
  const useImgs = useMemo(() => (opt.all && pool ? [...imgs, ...pool.imgs.map((i) => ({ url: i.url, caption: '' }))].slice(0, 14) : imgs), [opt.all, pool, imgs]);
  const useSrcs = useMemo(() => (opt.all && pool ? pool.srcs : srcs), [opt.all, pool, srcs]);
  const slides = useMemo(() => {
    if (src === 'fejezet' && chF && dg) return fromChapter(chF, dg.chapters?.[Number(chi)] || {}, mats.find((m) => m.id === mat)?.title || '', { ...opt, imgs: useImgs, srcs: useSrcs });
    if (src === 'tetel' && oral) { const t = orals.find((x) => x.id === oral); return t ? fromOral(t, opt) : null; }
    return null;
  }, [src, chF, dg, chi, mat, mats, oral, orals, opt, useImgs, useSrcs]);

  // a forrásokból a diákhoz: kép (kép/ábra) vagy idézet + forrásmegjelölés
  const srcModels = useMemo(() => {
    const n = opt.sources ? opt.srcN : 0;
    // tanórához: fele kép / ábra, fele szöveges forrás – a legjobban illők
    const vis = useSrcs.filter((x) => kindOf(x) !== 'szoveg'); const txt = useSrcs.filter((x) => kindOf(x) === 'szoveg');
    const nv = Math.min(vis.length, Math.ceil(n / 2)); const pick = [...vis.slice(0, nv), ...txt.slice(0, n - nv)];
    if (pick.length < n) pick.push(...vis.slice(nv, nv + n - pick.length));
    return pick.map((x) => {
    const lines = String(x.body || '').split('\n').map((l) => l.trim()).filter(Boolean);
    const cite = lines.filter((l) => /^\(.*\)$/.test(l)).pop() || '';
    const text = lines.filter((l) => l !== cite).join('\n');
    return { title: x.title, text: text.length > 1400 ? `${text.slice(0, 1390)} […]` : text, cite, url: x.images?.[0] ? publicUrl(x.images[0].path) : null, notes: (x.questions || []).map((q) => `${q.q} (${q.points || 1} p)`).join('\n') };
  }); }, [useSrcs, opt.sources, opt.srcN]);
  const classic = useMemo(() => {
    if (theme !== 'klasszikus' || src !== 'fejezet' || !chF || !dg) return null;
    return buildClassic({ ch: chF, meta: dg.chapters?.[Number(chi)] || {}, matTitle: mats.find((m) => m.id === mat)?.title || '', imgs: opt.images ? useImgs : [], srcs: srcModels, opt });
  }, [theme, src, chF, dg, chi, mats, mat, useImgs, srcModels, opt]);

  const download = async () => {
    setBusy('PowerPoint fájl készül…');
    try {
      const name = (slides[0]?.title || 'KorTer').replace(/[^\p{L}\p{N} ._-]+/gu, '').trim().slice(0, 60) || 'KorTer';
      if (classic) await makeClassicPptx(classic, `${name}.pptx`, chF);
      else await makePptx(slides, THEMES[theme], `${name}.pptx`);
      toast('Letöltve! Most töltsd fel Canvába.', 'ok'); setHelp(true);
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };

  if (!isTeacher) return <div className="container page"><p>Ez a tanári felület része.</p></div>;
  const th = THEMES[theme];
  const chk = (k, l) => <label className="sl-chk"><input type="checkbox" checked={!!opt[k]} onChange={() => setOpt({ ...opt, [k]: !opt[k] })} /> {l}</label>;
  return (
    <div className="container page">
      <p><Link to="/tanar">← Tanári felület</Link></p>
      <h1>🎞️ Diasor készítése (Canva / PowerPoint)</h1>
      <p className="lead">Válassz egy leckét: a diasor a tananyagból, a tankönyv képeiből és ábráiból, az atlasz térképeiből és a válogatott forrásokból áll össze. Letöltöd PowerPoint-fájlként, és tovább szerkesztheted.</p>

      <div className="seg mb">{[['lecke', '🖼️ Leckéből, képekkel és forrásokkal'], ['fejezet', '📚 Egész fejezetből (vázlat)'], ['tetel', '🎓 Szóbeli tételből']].map(([k, l]) => <button key={k} className={src === k ? 'on' : ''} onClick={() => { setSrc(k); }}>{l}</button>)}</div>
      {src === 'lecke' && <OraDiasor />}
      {src !== 'lecke' && <section className="panel">
        {src === 'fejezet' ? (
          <div className="row gap wrap center-v">
            <select className="input" value={mat} onChange={(e) => loadDigest(e.target.value)}>
              <option value="">1. Válassz tananyagot…</option>
              {mats.filter((m) => subjOf(m) === subject).map((m) => <option key={m.id} value={m.id}>{m.folder ? `${m.folder} / ` : ''}{m.title}</option>)}
            </select>
            {dg && (
              <select className="input" value={chi} onChange={(e) => loadChapter(e.target.value)}>
                <option value="">2. Válassz fejezetet…</option>
                {(dg.chapters || []).map((c, i) => <option key={i} value={i}>{i + 1}. {c.title}</option>)}
              </select>
            )}
          </div>
        ) : (
          <select className="input" value={oral} onChange={(e) => setOral(e.target.value)}>
            <option value="">Válassz tételt…</option>
            {orals.filter((t) => subjOf(t) === subject).map((t) => <option key={t.id} value={t.id}>{t.subject === 'foldrajz' ? '🌍' : '🏛️'} {t.idx}. {t.title}</option>)}
          </select>
        )}
        {src === 'tetel' && !orals.length && <p className="small muted mt-s">Még nincs kidolgozott szóbeli tétel – a Szóbeli oldalon tudod elkészíteni őket.</p>}
        {busy && <div className="notice mt"><span className="spinner" /> {busy}</div>}

        {src === 'fejezet' && (
          <div className="row gap wrap mt center-v">
            <b>Szint:</b>
            <select className="input input-sm" value={opt.level} onChange={(e) => setOpt({ ...opt, level: e.target.value })}>
              <option value="emelt">Közép + emelt szint követelményei</option>
              <option value="kozep">Csak középszint</option>
              <option value="mind">Minden (szűrés nélkül)</option>
            </select>
            {opt.level !== 'mind' && chF?.terms && <small className="muted">{chF.concepts.length} fogalom · {chF.people.length} név · {chF.dates.length} évszám · {chF.places.length} helyszín a követelményekből</small>}
          </div>
        )}
        <div className="row gap wrap mt center-v">
          <b>Mi kerüljön bele?</b>
          {src === 'fejezet' && chk('causes', 'ok–okozat')}
          {chk('dates', 'évszámok')}{chk('people', 'személyek')}{chk('places', 'helyszínek')}{chk('concepts', 'fogalmak')}
          {src === 'fejezet' && chk('all', `minden feltöltött anyagból${pool ? ` (${pool.imgs.length} kép, ${pool.srcs.length} forrás illik a témához)` : ' (keresés…)'}`)}
          {src === 'fejezet' && useImgs.length > 0 && chk('images', `képek (${useImgs.length})`)}
          {src === 'fejezet' && useSrcs.length > 0 && chk('sources', `források a témához (${useSrcs.length} közül)`)}
          {src === 'fejezet' && opt.sources && useSrcs.length > 0 && <select className="input input-sm" value={opt.srcN} onChange={(e) => setOpt({ ...opt, srcN: Number(e.target.value) })}>{[2, 4, 6, 8].map((n) => <option key={n} value={n}>{n} forrás</option>)}</select>}
          {src === 'fejezet' && chk('quiz', 'kvízdiák')}
          {src === 'fejezet' && opt.quiz && <select className="input input-sm" value={opt.quizN} onChange={(e) => setOpt({ ...opt, quizN: Number(e.target.value) })}>{[2, 3, 5, 8].map((n) => <option key={n} value={n}>{n} kérdés</option>)}</select>}
        </div>
        <div className="row gap wrap mt-s center-v">
          <b>Stílus:</b>
          {Object.entries(THEMES).map(([k, t]) => (
            <button key={k} className={`sl-theme${theme === k ? ' on' : ''}`} onClick={() => setTheme(k)} style={{ background: `#${t.bg}`, color: `#${t.text}`, borderColor: `#${t.accent}` }}>
              <i style={{ background: `#${t.head}` }} /> {t.name}
            </button>
          ))}
        </div>
      </section>}

      {classic && (
        <section className="mt">
          <div className="row space wrap center-v mb">
            <h2 className="m0">{classic.length} dia · érettségi vázlat</h2>
            <div className="row gap wrap">
              <button className="btn btn-primary btn-lg" disabled={!!busy} onClick={download}>⬇ PowerPoint letöltése</button>
              <button className="btn btn-lg" onClick={() => setHelp(true)}>🎨 Megnyitás Canvában?</button>
            </div>
          </div>
          <div className="sl-grid">{classic.map((d, i) => <ClassicThumb key={i} d={d} />)}</div>
          <p className="small muted mt-s">Csak a lényeg kerül bele: a vázlat kulcsszavai (❖ → -), a fontos fogalmak, nevek, évszámok félkövéren, képek és ábrák aláírással, idézetek forrásmegjelöléssel, a végén „érettségi minimum”. A forrásokhoz tartozó kérdések az előadói jegyzetben vannak.</p>
        </section>
      )}
      {slides && !classic && (
        <section className="mt">
          <div className="row space wrap center-v mb">
            <h2 className="m0">{slides.length} dia</h2>
            <div className="row gap wrap">
              <button className="btn btn-primary btn-lg" disabled={!!busy} onClick={download}>⬇ PowerPoint letöltése</button>
              <button className="btn btn-lg" onClick={() => setHelp(true)}>🎨 Hogyan nyitom meg Canvában?</button>
            </div>
          </div>
          <div className="sl-grid">
            {slides.map((d, i) => (
              <div key={i} className="sl-slide" style={{ background: `#${d.type === 'title' ? th.head : th.bg}`, color: `#${th.text}` }}>
                {d.type === 'title' ? (
                  <div className="sl-titleslide"><b>{d.title}</b><span style={{ color: `#${th.accent}` }}>{d.sub}</span></div>
                ) : (
                  <>
                    <div className="sl-head" style={{ background: `#${th.head}`, borderColor: `#${th.accent}` }}>{d.title}</div>
                    <div className="sl-body">
                      {d.type === 'text' && <p>{cut(d.text, 260)}</p>}
                      {(d.type === 'bullets' || d.type === 'end') && <ul>{d.items.map((t, j) => <li key={j}>{cut(t, 90)}</li>)}</ul>}
                      {d.type === 'pairs' && <table><tbody>{d.rows.map((r, j) => <tr key={j}><td><b>{cut(r[0], 30)}</b></td><td>{cut(r[1], 70)}</td></tr>)}</tbody></table>}
                      {d.type === 'source' && (d.url ? <img src={d.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <p style={{ fontStyle: 'italic' }}>{cut(d.text, 200)}</p>)}
                      {d.type === 'image' && <img src={d.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                      {d.type === 'quiz' && <><p><b>{cut(d.q, 120)}</b></p><ol type="A">{d.o.map((o, j) => <li key={j}>{cut(o, 50)}</li>)}</ol></>}
                    </div>
                  </>
                )}
                <span className="sl-no">{i + 1}</span>
              </div>
            ))}
          </div>
          <p className="small muted mt-s">A kvízdiák helyes válasza és a szóbeli diák kidolgozott szövege az előadói jegyzetben van (Canvában: „Jegyzetek”).</p>
        </section>
      )}

      {help && (
        <div className="room-picker" role="dialog" aria-modal="true" onClick={() => setHelp(false)}>
          <div className="rp-box install-box" onClick={(e) => e.stopPropagation()}>
            <div className="rp-head"><h2>🎨 Megnyitás Canvában</h2><button className="icon-btn" onClick={() => setHelp(false)} aria-label="Bezárás">✕</button></div>
            <ol>
              <li>Töltsd le a diasort a <b>⬇ PowerPoint letöltése</b> gombbal.</li>
              <li>Nyisd meg a Canvát: <a href="https://www.canva.com/" target="_blank" rel="noreferrer">canva.com</a>.</li>
              <li>A kezdőlapon kattints a <b>Feltöltés</b> (vagy <b>Importálás</b>) gombra, és válaszd ki a letöltött <b>.pptx</b> fájlt – vagy egyszerűen húzd rá a Canva ablakára.</li>
              <li>A Canva szerkeszthető bemutatót készít belőle: cserélhetsz témát, képet, animációt, és onnan is vetítheted.</li>
            </ol>
            <a className="btn btn-primary" href="https://www.canva.com/" target="_blank" rel="noreferrer">Canva megnyitása ↗</a>
          </div>
        </div>
      )}
    </div>
  );
}

function ClassicThumb({ d }) {
  const bg = { backgroundImage: `url(${parchment()})`, backgroundSize: 'cover' };
  if (d.type === 'cover') return (
    <div className="sl-slide cl" style={bg}><div className="cl-head small">{cut(d.kicker, 60)}</div>
      <div className="cl-cover">{d.title}</div>{d.img && <img className="cl-img" src={d.img.url} alt="" />}</div>);
  return (
    <div className="sl-slide cl" style={bg}>
      <div className="cl-head">{cut(d.head, 40)}{d.counter ? ` – ${d.counter}` : ''}</div>
      <div className="cl-body">
        {d.type === 'outline' && <>{d.lines.slice(0, 7).map((l, i) => <div key={i} className={`cl-l${l.lvl}`}>{l.lvl === 1 ? '❖ ' : l.lvl === 2 ? '➔ ' : '- '}{cut(l.text, 60)}</div>)}{d.img && <img className="cl-img" src={d.img.url} alt="" />}</>}
        {d.type === 'quote' && <><div className="cl-l1">❖ {cut(d.lead, 50)}</div><div className="cl-quote">{cut(d.text, 260)}<i> {d.cite}</i></div></>}
        {d.type === 'table' && <><div className="cl-l1">❖ {d.lead}</div>{d.rows.slice(0, 4).map((r, i) => <div key={i} className="cl-l3">{cut(r[0], 30)} → {cut(r[1], 40)}</div>)}</>}
        {d.type === 'gallery' && <div className="cl-gal">{d.imgs.map((im, i) => <img key={i} src={im.url} alt="" />)}</div>}
        {d.type === 'minimum' && <><div className="cl-l1">❖ Érettségi minimum</div><div className="cl-l3"><b>{d.dates.map((x) => x.when).join(', ')}</b></div><div className="cl-l3">{d.people.map((x) => x.n).join(', ')}</div><div className="cl-l3"><i>{d.concepts.map((x) => x.t).join(', ')}</i></div></>}
        {d.type === 'quiz' && <div className="cl-l1">❖ {cut(d.q, 90)}</div>}
      </div>
    </div>
  );
}
