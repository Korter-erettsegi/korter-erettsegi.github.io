// A statikus adatok (lexikon, esszék) egyszeri betöltése és gyorsítótárazása.
const cache = {};

function load(name) {
  if (!cache[name]) {
    cache[name] = fetch(`./data/${name}.json`).then((r) => {
      if (!r.ok) throw new Error(`Nem sikerült betölteni: ${name}`);
      return r.json();
    });
  }
  return cache[name];
}

export const loadLexika = () => load('lexika');
export const loadEsszek = () => load('esszek');

export const SUBJECTS = { tortenelem: 'Történelem', foldrajz: 'Földrajz' };
export const LEVELS = { kozep: 'Középszint', emelt: 'Emelt szint', kozos: 'Közös' };
export const CATEGORIES = [
  ['fogalom', 'Fogalmak', 'Fogalom'],
  ['évszám', 'Évszámok', 'Évszám'],
  ['személy', 'Személyek', 'Személy'],
  ['topográfia', 'Topográfia', 'Topográfia'],
];
export const ESSAY_KINDS = { rovid: 'Rövid esszé', hosszu: 'Hosszú esszé', komplex: 'Komplex esszé' };

// Témakörök sorrendje a forrásadatok sorrendjében
export function uniqueInOrder(arr) {
  const seen = new Set();
  return arr.filter((x) => x && !seen.has(x) && seen.add(x));
}

export function normalize(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function wordCount(text) {
  const t = (text || '').trim();
  return t ? t.split(/\s+/).length : 0;
}

export function shuffle(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
