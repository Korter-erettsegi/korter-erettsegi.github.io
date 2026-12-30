// a lecke idejéhez és témájához illő gyakorló érettségi feladatok kiválasztása
import { FGY_SECS, FGY_CHAPS } from './fgyTopics.js';

const STOP = new Set(['magyar', 'magya', 'orszá', 'törté', 'feladat', 'felad', 'kapcs', 'kapcsolatos', 'alatt', 'utáni', 'előtt', 'korsz', 'világ', 'európ', 'közép', 'során']);
const stems = (s) => new Set((String(s || '').toLowerCase().match(/[a-záéíóöőúüű]{5,}/g) || []).map((w) => w.slice(0, 5)).filter((w) => !STOP.has(w)));

export function pick(all, meta) {
  const from = Number(meta.from); const to = Number(meta.to ?? meta.from);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return [];
  const scope = meta.scope || 'vegyes';
  const want = stems(meta.title);
  const len = Math.max(1, to - from);
  const out = [];
  all.forEach(({ t, lv }) => {
    if (t.ch === 'K') return;
    const essay = t.sec === 'E';
    const r = essay ? [...(FGY_CHAPS[t.ch] || [0, 0]), 'vegyes'] : FGY_SECS[t.sec];
    if (!r) return;
    const [a, b, sc] = r;
    if (!essay && sc !== 'vegyes' && scope !== 'vegyes' && scope !== 'egyeb' && sc !== scope) return;
    const ov = Math.min(to, b) - Math.max(from, a);
    if (ov < 0) return;
    const o = Math.max(ov, 0.5);
    const ovr = 0.5 * Math.min(1, o / Math.max(1, Math.min(len, b - a))) + 0.5 * Math.min(1, o / Math.max(1, len, b - a));
    const kw = [...stems(`${t.topic || ''} ${t.head}`)].filter((w) => want.has(w)).length;
    if (essay ? kw < 1 : (ovr < 0.3 && kw < 1)) return;
    out.push({ t, lv, score: ovr + kw * 0.6 - (essay ? 0.3 : 0) });
  });
  out.sort((x, y) => y.score - x.score);
  // szintenként mérve, hogy az erősen illő emelt feladat ne szorítsa ki az összes középszintűt
  const take = (lv) => { const l = out.filter((x) => x.lv === lv); return l.filter((x) => x.score >= l[0].score * 0.5).slice(0, 4); };
  return [...take('k'), ...take('e')]
    .sort((x, y) => (x.lv === y.lv ? x.t.num - y.t.num : x.lv === 'k' ? -1 : 1));
}

