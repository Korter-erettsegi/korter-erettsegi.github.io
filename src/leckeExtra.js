// Leckékhez kézzel rendelt kiegészítések (public/data/lecke-extra.json), kulcs: „tananyag:sorszám” (1000 + fejezet*50 + alfejezet).
// Térképek az atlaszból (maps), tankönyvi leckék (tk), a Perger-tankönyv alfejezeteinek PDF-jei (pdfs), javított körzet (scope).
let cache = null;
export function leckeExtras() {
  if (!cache) cache = fetch(new URL('data/lecke-extra.json', document.baseURI), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => { cache = null; return {}; });
  return cache;
}
// a digest alfejezeteit kiegészíti (az eredeti adatot nem módosítja)
export function withExtras(dig, mid, ex) {
  if (!dig?.chapters || !ex) return dig;
  return { ...dig, chapters: dig.chapters.map((c, ci) => (c.subs?.length ? { ...c, subs: c.subs.map((s, si) => ({ ...s, ...(ex[`${mid}:${1000 + ci * 50 + si}`] || {}) })) } : c)) };
}
