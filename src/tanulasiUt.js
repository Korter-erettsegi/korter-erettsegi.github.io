// Tanulási út: a rosszul megválaszolt fogalmak listája és a tantárgyankénti szintfelmérés (tiszta függvények).
// A hibalista { fogalom azonosítója: az utolsó rossz válasz ideje (ms) }; a jó válasz leveszi a listáról.

export const SUBJECTS = ['tortenelem', 'foldrajz'];
export const mistakesKey = (owner) => `kortar-hibak:${owner || 'local'}`;
// a „kortar-szint” kulcs a Leckék oldalé (általános iskolai / érettségi szint), ezért itt más név kell
// a szintfelmérés eredménye tantárgyanként és szintenként külön tárolódik, közép és emelt külön
export const levelKey = (subject, szint) => (szint ? `kortar-szintfelmeres:${subject}:${szint}` : `kortar-szintfelmeres:${subject}`);

export function markMistake(list, id, ok, now) {
  const next = { ...list };
  if (ok) delete next[id]; else next[id] = now;
  return next;
}

// az adott tantárgy hibás fogalmai, a legrégebbi hiba elöl
export const mistakeItems = (items, list) => items.filter((i) => list[i.id]).sort((a, b) => list[a.id] - list[b.id]);

// A korábbi, közös eredmény átvétele: csak ahhoz a tantárgyhoz, amelyiknek a témaköreit tartalmazza.
export function legacyLevelFor(old, topics) {
  if (!old || typeof old !== 'object' || !old.weak?.length) return null;
  return old.weak.every((t) => topics.includes(t)) ? old : null;
}
