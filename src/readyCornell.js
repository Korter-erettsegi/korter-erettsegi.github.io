// Kész (előre megírt) Cornell-jegyzetek a KorTér saját fájljaiból: MI-hívás nélkül, azonnal megjelennek,
// akkor is, ha a leckét az MI még nem dolgozta fel. Forrás: tools/cornell/*.txt → tools/cornell/build.py
let index = null;
const getJson = (path) => fetch(new URL(`data/cornell/${path}`, document.baseURI), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null));

// az elkészült leckék kulcsai: „tananyag:sorszám”
export function readyIndex() {
  if (!index) index = getJson('index.json').then((l) => new Set(Array.isArray(l) ? l : [])).catch(() => { index = null; return new Set(); });
  return index;
}

// középszinten az „Emelt szint:” kezdetű jegyzetpontok nem látszanak; az így kiürülő sor is kimarad
const emeltPont = (n) => /^Emelt szint/i.test(n);
export const szintuPontok = (r, level) => (level === 'emelt' ? r.notes : r.notes.filter((n) => !emeltPont(n)).map((n) => n.replace(/\s*Emelt szint:.*$/i, '')));
export const szintuKerdesek = (q, level) => (level === 'emelt' ? q : q.filter((x) => !/emelt szint/i.test(x)));
export const csakEmelt = (r) => r.html == null && r.notes?.length > 0 && r.notes.every(emeltPont);

export async function readyCornell(mid, idx) {
  try {
    if (!(await readyIndex()).has(`${mid}:${idx}`)) return null;
    const c = await getJson(`${mid}/${idx}.json`);
    return c?.rows?.length ? c : null;
  } catch { return null; }
}
