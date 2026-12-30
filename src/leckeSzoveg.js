// Egy lecke (fejezet vagy alfejezet) teljes szövege: a leckeoldal és a digitális könyv közös betöltője.
// Sorrend: előre kinyert földrajz-lecke, a tankönyv PDF-je, a hozzárendelt PDF-ek, a tananyag szövege, végül a kép.
import { lapCim } from './fajlJegy.js';
import { supabase, fileUrl } from './supabase.js';
import { normalize } from './data.js';
import { materialStructure, chapterSections, subSections, structureFromLines, markup } from './pdfText.js';
import { pageRange } from './figures.js';
import { pdfSzakaszok, rendez } from './tagolas.js';

export const secsText = (secs) => secs.map((x) => `${x.h ? `## ${x.h}\n` : ''}${x.paras.map((p) => (p.bullet ? `- ${p.t}` : p.t)).join('\n')}`).join('\n\n').slice(0, 45000);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// a kinyert szakaszok a tagolt megjelenítőnek (TananyagSzoveg kesz=…)
export const keszSzakaszok = (nyers, nezet = 'tagolt') => {
  const secs = rendez(nyers);
  return secs.length ? {
  secs: pdfSzakaszok(secs, (x, p) => markup(esc(x), p), nezet),
  text: secs.flatMap((s) => [s.h || '', ...(s.paras || []).map((p) => p.t)]).join('\n'),
  } : null;
};

// d: a tananyag kivonata (kiegészítésekkel), m: a tananyag sora, i: fejezet, al: alfejezet (vagy null)
export async function leckeSzoveg({ mid, i, al, d, m }) {
  let full = { secs: [] };
  // a fejezet pontos szövege a PDF-ből (MI nélkül); a Mentor is ebből dolgozik, hogy semmi ne maradjon ki
  let secs = [];
  let bodyPart = '';
  try {
    const sub = al != null ? d.chapters?.[i]?.subs?.[al] : null;
    if (sub?.json) {
      // földrajz-lecke: a tankönyv előre kinyert, kiemelt szövege
      const js = await fetch(lapCim(sub.json)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      secs = js ? structureFromLines(js.lines).secs : [];
    } else {
      const st = await materialStructure(mid);
      secs = chapterSections(st, d.chapters || [], i);
      if (sub) secs = subSections(secs, d.chapters[i].subs, al);
    }
    let from = null;
    const pdfLinks = [];
    // képes tanulólap (nincs saját PDF): a fejezethez kapcsolt tananyag-PDF pontos szövege
    const links = d.chapters?.[i]?.pdf;
    if (!secs.length && Array.isArray(links) && links.length) {
      from = [];
      for (const ln of links) {
        const st2 = await materialStructure(ln.m);
        if (!st2) continue;
        const [{ data: dg2 }, { data: m2 }, { data: f2 }] = await Promise.all([
          supabase.from('material_digests').select('data').eq('material_id', ln.m).maybeSingle(),
          supabase.from('materials').select('title').eq('id', ln.m).maybeSingle(),
          supabase.from('material_files').select('path,name,mime').eq('material_id', ln.m).order('sort'),
        ]);
        const pdf2 = (f2 || []).find((f) => /pdf/i.test(f.mime || '') || /\.pdf$/i.test(f.name || ''));
        const chs = dg2?.data?.chapters || [];
        const part = ln.idx != null ? chapterSections(st2, chs, ln.idx) : st2.secs.filter((x) => x.page >= ln.from && x.page <= (ln.to ?? ln.from));
        if (part.length && pdf2) pdfLinks.push({ label: chs[ln.idx]?.title || m2?.title || 'Tananyag', url: `${fileUrl(pdf2.path)}#page=${part[0].page || 1}` });
        if (part.length) { secs = secs.concat(part); from.push(`${m2?.title || 'Tananyag'}${ln.idx != null && chs[ln.idx] ? ` – ${chs[ln.idx].title}` : ''}`); }
      }
    }
    if (secs.length && !from) {
      // saját tankönyvi PDF: a fejléc linkje a PDF-et nyitja meg a fejezet első oldalán
      const { data: ownF } = await supabase.from('material_files').select('path,name,mime').eq('material_id', mid).order('sort');
      const ownPdf = (ownF || []).find((f) => /pdf/i.test(f.mime || '') || /\.pdf$/i.test(f.name || ''));
      // ha a fejezet külön PDF-ként is fel van töltve, az nyílik meg (csak a fejezet oldalai, nem az egész könyvfejezet)
      const chPdf = d.chapters?.[i]?.chapterPdf;
      if (sub?.pdf) pdfLinks.push({ label: sub.label, url: fileUrl(sub.pdf) });
      else if (chPdf) pdfLinks.push({ label: d.chapters?.[i]?.title || 'Fejezet', url: fileUrl(chPdf) });
      else if (ownPdf) pdfLinks.push({ label: d.chapters?.[i]?.title || m?.title || 'Tananyag', url: `${fileUrl(ownPdf.path)}#page=${secs[0]?.page || 1}` });
    }
    // a témához rendelt tankönyvi (Perger) alfejezetek PDF-jei
    for (const p of sub?.pdfs || []) pdfLinks.push({ label: p.label, url: fileUrl(p.pdf) });
    full = ({ secs, from, pdfLinks });
    // nincs szöveges PDF (pl. illusztrált tanulólap): a fejezethez tartozó kép jelenjen meg
    // nincs PDF, de a tananyag szövegként van feltöltve (pl. általános iskolai anyagok): a fejezet része ebből
    if (!secs.length && m?.body && m.body.length > 200) {
      const parts = m.body.split(/\n(?=#{1,3} )/);
      const want = normalize(String(d.chapters?.[i]?.title || '').replace(/^\s*[\d.]+\s*/, '')).slice(0, 25);
      let part = parts.find((x) => normalize(x.split('\n')[0]).includes(want));
      // alfejezet (pl. az emelt szóbeli egy témaköre: „## 16. …”): csak a saját része, a következő azonos szintű címig
      if (sub?.num) {
        const own = m.body.split(/\n(?=#{1,2} )/).find((x) => x.startsWith(`## ${sub.num}. `));
        if (own) part = own;
      }
      bodyPart = part || '';
      full = ({ secs, pdfLinks, body: part || (d.chapters?.length === 1 ? m.body : '') });
    }
    if ((!secs.length || from?.length) && !(m?.body && m.body.length > 200)) {
      const { data: fl } = await supabase.from('material_files').select('path,name,mime,sort').eq('material_id', mid).order('sort');
      const imgs = (fl || []).filter((f) => /^image\//.test(f.mime || '') || /\.(jpe?g|png|webp|gif)$/i.test(f.name || ''));
      if (imgs.length) {
        const words = (t) => normalize(String(t || '').replace(/\.[a-z0-9]+$/i, '')).replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 3);
        const want = new Set(words(d.chapters?.[i]?.title));
        const score = (f) => words(f.name.replace(/_/g, ' ')).filter((w) => want.has(w)).length;
        let best = imgs.map((f) => [score(f), f]).sort((a, b) => b[0] - a[0]).filter(([n]) => n > 0 && n >= ([...want].length > 2 ? 2 : 1));
        let pick = best.length ? [best[0][1]] : [];
        if (!pick.length) { const pr = pageRange(d.chapters?.[i]?.pages); if (pr && imgs.length >= (d.chapters || []).length && imgs[pr[0] - 1]) pick = [imgs[pr[0] - 1]]; }
        if (!pick.length && imgs.length <= 3) pick = imgs;
        full = ({ secs, from, pdfLinks, images: pick.map((f) => ({ url: fileUrl(f.path), name: f.name })) });
      }
    }
  } catch (e) { full = ({ error: `A PDF szövegét nem sikerült kinyerni: ${e.message}` }); }
  return { full, fulltext: secsText(secs) || bodyPart };
}
