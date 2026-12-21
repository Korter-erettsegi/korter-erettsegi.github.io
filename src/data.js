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
// az általános iskolai (5–8. évfolyam) kerettantervi lexikák külön fájlban, hogy ne keveredjenek az érettségi anyagba
export const loadLexikaAlt = () => load('lexika-alt');
export const loadLexikaAll = () => Promise.all([loadLexika(), loadLexikaAlt().catch(() => [])]).then(([a, b]) => a.concat(b));
// szintszűrés: a „Közös” az érettségi szinteket jelenti, az általános iskolai elemek csak a saját szintjükön látszanak
export const levelMatch = (i, level) => (level === 'kozos' ? i.l !== 'alt' : i.l === level);
export const loadEsszek = () => load('esszek');

export const SUBJECTS = { tortenelem: 'Történelem', foldrajz: 'Földrajz' };
export const LEVELS = { kozep: 'Középszint', emelt: 'Emelt szint', kozos: 'Közös', alt: '🎒 5–8. évfolyam' };
export const CATEGORIES = [
  ['fogalom', 'Fogalmak', 'Fogalom'],
  ['évszám', 'Évszámok', 'Évszám'],
  ['személy', 'Személyek', 'Személy'],
  ['topográfia', 'Topográfia', 'Topográfia'],
];
export const ESSAY_KINDS = { rovid: 'Rövid esszé', hosszu: 'Hosszú esszé', komplex: 'Komplex esszé' };
// A 2024-es vizsgaleírás terjedelmi előírásai (szó), szintenként és esszétípusonként
export const ESSAY_LIMITS = {
  kozep: { rovid: [100, 130], hosszu: [210, 260] },
  emelt: { rovid: [110, 130], hosszu: [240, 290], komplex: [290, 340] },
};
export const essayLimit = (level, kind) => ESSAY_LIMITS[level]?.[kind] || ESSAY_LIMITS.emelt[kind] || null;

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

// ---------- Mappák a tananyagokhoz ----------
// Az alapmappák sorrendje; a tanár bármilyen új mappanevet is beírhat.
export const FOLDERS = [
  ['Tananyagok', '📚', 'Órai összefoglalók, diák, dokumentumok'],
  ['Általános iskola', '🎒', 'Az általános iskola 5–8. évfolyamának történelem- és földrajz-tananyaga a kerettanterv szerint'],
  ['Magyarázó lapok', '💡', 'Egy-egy fogalom, folyamat vagy összefüggés magyarázata'],
  ['Illusztrált tanulólapok', '🖼️', 'Rajzos, egyoldalas összefoglaló lapok egy-egy témáról'],
  ['Feladatlapok', '✏️', 'Gyakorló- és érettségi típusú feladatok'],
];
export const DEFAULT_FOLDER = 'Tananyagok';
export const folderIcon = (name) => (FOLDERS.find(([n]) => n === name) || [])[1] || '📁';
export const folderOf = (m) => (m.folder && m.folder.trim()) || DEFAULT_FOLDER;

export function sortFolders(names) {
  const preset = FOLDERS.map(([n]) => n);
  return [...new Set(names)].sort((a, b) => {
    const ia = preset.indexOf(a), ib = preset.indexOf(b);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a.localeCompare(b, 'hu', { numeric: true });
  });
}

// Ha a 04_mappak.sql még nincs lefuttatva, a „folder" oszlop nem létezik:
// ilyenkor nélküle kérdezünk újra, és minden anyag az alapmappába kerül.
export async function withFolderFallback(run) {
  const res = await run(true);
  if (res.error && /folder/.test(res.error.message || '')) {
    const again = await run(false);
    return { ...again, noFolderColumn: true };
  }
  return res;
}
