// Történelmi nyomozó és Régészeti feltárás – szabályok és mentés (felület nélkül, tesztelhető).
export const KEY = 'korter.interactive.v1:nyomozas:';
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const idx = (x, n) => (Array.isArray(x) ? [...new Set(x.filter((i) => Number.isInteger(i) && i >= 0 && i < n))] : []);

// a bizonyítékválasztás értékelése: pontosan a közvetlenül alátámasztó nyomok kellenek
export function judge(c, picked) {
  const good = picked.filter((i) => c.clues[i].ok).length;
  const need = c.clues.filter((x) => x.ok).length;
  return { ok: good === need && picked.length === need, good, wrong: picked.find((i) => !c.clues[i].ok) ?? null };
}
// sérült vagy idegen mentésből is használható állapot lesz
export const cleanCase = (x, c) => { const s = isObj(x) ? x : {}; const read = idx(s.read, c.clues.length); return { read, picked: idx(s.picked, c.clues.length).filter((i) => read.includes(i)).slice(0, 3), tries: Number.isInteger(s.tries) && s.tries >= 0 ? s.tries : 0, done: s.done === true }; };
export const cleanSite = (x, s0) => { const s = isObj(x) ? x : {}; const solved = idx(s.solved, s0.finds.length); const all = solved.length === s0.finds.length; const layers = all && s.layers === true; return { open: idx(s.open, s0.finds.length), solved, first: idx(s.first, s0.finds.length).filter((i) => solved.includes(i)), missed: idx(s.missed, s0.finds.length), layers, done: layers && s.done === true }; };
export const layerTask = (s) => ({ type: 'order', prompt: 'Állítsd sorba a rétegeket! Felülre kerüljön a legrégebbi, alulra a legfiatalabb.', items: s.layers });
export const sortTask = (s) => ({ type: 'sort', prompt: 'Milyen forrás az egyes lelet? Válogasd szét!', groups: s.groups, items: s.finds.filter((f) => f.g != null).map((f) => ({ s: f.t, g: f.g })) });

export function load(who, id) { try { const r = window.localStorage.getItem(`${KEY}${who}:${id}`); return r && r.length < 20000 ? JSON.parse(r) : null; } catch { return null; } }
export function store(who, id, v) { try { window.localStorage.setItem(`${KEY}${who}:${id}`, JSON.stringify(v)); } catch { /* nincs tárhely */ } }

// ---------- Nagy ügyek ----------
// egy forrás értékelése: közelség + feltevésenkénti illeszkedés; visszaadja, melyik ítélet talált
export const gradeEv = (e, a) => ({ near: a?.near === e.near, fit: e.fit.map((f, i) => a?.fit?.[i] === f) });
export const evReady = (e, a) => a?.near != null && e.fit.every((_, i) => a?.fit?.[i] != null);
// az ítélet vizsgálata: hiányzó kulcsforrás, feltevés, bizonyosság, két legerősebb forrás
export function judgeDeep(c, s) {
  const v = c.verdict; const miss = c.ev.filter((e) => e.key && !s.open.includes(e.id)).map((e) => e.id);
  const strong = (s.strong || []).length === 2 && s.strong.every((x) => v.strong.includes(x));
  const h = s.h === v.h; const sure = s.sure === v.sure || (v.alt || []).includes(s.sure);
  return { miss, h, sure, strong, ok: h && sure && strong && !miss.length };
}
export function cleanDeepCase(x, c) {
  const ids = new Set(c.ev.map((e) => e.id)); const list = (a) => [...new Set((Array.isArray(a) ? a : []).filter((i) => ids.has(i)))];
  const open = list(x?.open); const rate = {};
  open.forEach((id) => { const r = x?.rate?.[id]; if (r && typeof r === 'object') rate[id] = { near: [0, 1, 2, 3].includes(r.near) ? r.near : null, fit: c.hyps.map((_, i) => ([-1, 0, 1].includes(r.fit?.[i]) ? r.fit[i] : null)), done: !!r.done && [0, 1, 2, 3].includes(r.near) }; });
  return { open, rate, stage: [0, 1, 2, 3].includes(x?.stage) ? x.stage : 0, h: c.hyps[x?.h] && Number.isInteger(x.h) ? x.h : null, sure: ['biztos', 'valoszinu', 'nyitott'].includes(x?.sure) ? x.sure : null,
    strong: list(x?.strong).filter((i) => open.includes(i)).slice(0, 2), words: typeof x?.words === 'string' ? x.words.slice(0, 1500) : '', tries: Number.isInteger(x?.tries) ? Math.max(0, Math.min(99, x.tries)) : 0, done: !!x?.done };
}
