// Korszakok csarnokai – tárgykártyák: adat, leírás-elrejtés és saját haladás (felület nélkül, tesztelhető).
export const KEY = 'korter.interactive.v1:csarnok:';
const L = ['seen', 'found', 'curated'];
const empty = () => ({ v: 1, seen: [], found: [], curated: [] });
const ids = (x) => (Array.isArray(x) ? [...new Set(x.filter((y) => typeof y === 'string' && y.length < 60))].slice(0, 500) : []);

export function readProg(who) {
  try {
    const raw = window.localStorage.getItem(KEY + (who || 'vendeg'));
    const x = raw && raw.length < 100000 ? JSON.parse(raw) : null;
    if (!x || x.v !== 1) return empty();
    return { v: 1, ...Object.fromEntries(L.map((k) => [k, ids(x[k])])) };
  } catch { return empty(); }
}
export function addProg(who, kind, list) {
  const p = readProg(who);
  if (!L.includes(kind)) return p;
  const n = { ...p, [kind]: [...new Set([...p[kind], ...list])] };
  try { window.localStorage.setItem(KEY + (who || 'vendeg'), JSON.stringify(n)); } catch { /* nincs tárhely */ }
  return n;
}

let cache = null;
export function loadObjects() {
  if (!cache) cache = fetch(new URL('./data/csarnokok/targykartyak.json', document.baseURI)).then((r) => { if (!r.ok) throw new Error(`targykartyak.json: ${r.status}`); return r.json(); }).catch((e) => { cache = null; throw e; });
  return cache;
}

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// a cím és a tárgy nevének szavait (ragozva is) kitakarja a leírásból, hogy a nyom ne árulja el a választ
export function maskClue(text, ...names) {
  const stems = names.join(' ').split(/[^\p{L}\p{N}]+/u).map(plain).filter((w) => w.length >= 4).map((w) => (w.length > 6 ? w.slice(0, w.length - 2) : w));
  return text.replace(/[\p{L}\p{N}]+/gu, (w) => (stems.some((s) => plain(w).startsWith(s)) ? '…' : w)).replace(/…(\s+…)+/g, '…');
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const mix = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// tárgykereső: egy kártya leírása a nyom; előbb a még meg nem talált kártyák jönnek
export function makeClue(room, cards, found) {
  const all = room.hotspots.flatMap((h) => (cards[h.id] || []).filter((c) => !c.nofind).map((c) => ({ spot: h.id, spotName: h.name, id: c.id, title: c.t, text: maskClue(c.x, c.t, h.name) })));
  const fresh = all.filter((c) => !found.includes(c.id));
  return all.length ? pick(fresh.length ? fresh : all) : null;
}
// kurátori feladat: a megvizsgált kártyák feliratát kell a tárgy címéhez rendelni
export function curatorTask(list) {
  const four = mix(list).slice(0, 4);
  return { type: 'match', prompt: 'Melyik kiállítási felirathoz melyik cím tartozik?', pairs: four.map((c) => [maskClue(c.x, c.t), c.t]) };
}
