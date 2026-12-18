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
