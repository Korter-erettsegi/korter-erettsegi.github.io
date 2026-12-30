// Egy tanórához minden feltöltött anyag összegyűjtése és rangsorolása:
// a fejezet korszakának tananyagai és diasorai (képek), valamint a képi, ábrás és szöveges források.
import { supabase } from './supabase.js';
import { publicUrl } from './upload.js';
import { loadAll } from './sourceKinds.js';

const ERA = [[476, '1. Az ókor'], [1492, '2. A középkor'], [1789, '3. A kora újkor'], [1914, '4. Az újkor'], [1945, '5. A világháborúk kora'], [1991, '6. A hidegháború kora'], [99999, '7. A jelenkor']];
const eraOf = (y) => ERA.find(([to]) => y < to)?.[1];

// ékezet nélkül, kisbetűvel – a fájlnévből lett címek (athen_demokracia) is egyezzenek
export const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[_\-–]+/g, ' ');

// a fejezet kulcsszavai: követelmény-elemek, vázlatcímek, a fejezet címének hosszabb szavai
export function keywords(ch, meta) {
  const words = [
    ...(ch?.terms || []), ...(ch?.concepts || []).map((c) => c.t), ...(ch?.people || []).map((p) => p.n), ...(ch?.places || []).map((p) => p.n),
    ...(ch?.outline || []).map((o) => o.h), meta?.title || '',
  ].flatMap((t) => [t, ...String(t).split(/[\s,;:()–-]+/)]);
  const stop = new Set(['a', 'az', 'es', 'és', 'egy', 'kora', 'korszak', 'kialakulasa', 'tortenete', 'jellemzoi']);
  return [...new Set(words.map(fold).map((w) => w.trim()).filter((w) => w.length >= 5 && !stop.has(w)))];
}

const scoreOf = (text, keys, w = 1) => { const t = fold(text); return keys.reduce((s, k) => s + (t.includes(k) ? w : 0), 0); };

export async function lessonPool({ ch, meta, matId }) {
  const keys = keywords(ch, meta);
  const from = meta?.from; const to = meta?.to ?? from;
  const eras = new Set(); if (from != null) { for (let y = from; y <= to; y += 25) eras.add(eraOf(y)); eras.add(eraOf(to)); }
  // 1) képek a korszak tananyagaiból és diasoraiból
  const { data: mats } = await supabase.from('materials').select('id,title,topic,folder,material_files(path,name,mime,sort)');
  const imgs = [];
  (mats || []).forEach((m) => {
    if (/^szóbeli érettségi/i.test(String(m.folder || '').trim()) && m.id !== matId) return;
    const inEra = m.id === matId || (m.topic && eras.has(m.topic));
    if (!inEra) return;
    const base = (m.id === matId ? 3 : 0) + scoreOf(m.title, keys, 2);
    (m.material_files || []).filter((f) => (f.mime || '').startsWith('image/')).forEach((f) => imgs.push({ url: publicUrl(f.path), caption: '', from: m.title, score: base, path: f.path }));
  });
  // 2) források a fejezet évszámaira – rangsor a kulcsszavak szerint
  let srcs = [];
  if (from != null) {
    srcs = await loadAll(() => supabase.from('sources').select('id,title,intro,body,images,year_from,year_to,scope,topic,origin,questions').eq('published', true).lte('year_from', to).gte('year_to', from).order('id'));
    srcs = srcs.map((s) => {
      const span = Math.max(1, (s.year_to ?? s.year_from) - s.year_from);
      const sc = scoreOf(s.title, keys, 3) + scoreOf(String(s.body || '').slice(0, 3000), keys) + (s.images?.length ? 1 : 0) + (span < 60 ? 1 : 0);
      return { ...s, score: sc };
    }).filter((s) => s.score > 1).sort((a, b) => b.score - a.score);
  }
  // a forrásként is meglévő képek ne szerepeljenek kétszer
  const srcPaths = new Set(srcs.flatMap((s) => (s.images || []).map((i) => i.path)));
  const pool = imgs.filter((i) => !srcPaths.has(i.path) && i.score > 0).sort((a, b) => b.score - a.score);
  return { imgs: pool, srcs, keys };
}
