// Gyakorló feladatok a könyv fejezeteihez a követelménylistából és a KorTér kérdésbankjából, MI nélkül.
import { mondatok } from './tagolas.js';

// mindig ugyanaz a keverés ugyanahhoz a fejezethez, hogy a nyomtatott lap és a képernyő egyezzen
const mag = (s) => { let h = 2166136261; for (const c of String(s)) { h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; } return h || 1; };
export function kever(l, kulcs) {
  const a = [...l]; let x = mag(kulcs);
  for (let i = a.length - 1; i > 0; i -= 1) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const to = (w) => w.toLowerCase().slice(0, Math.max(4, Math.min(6, w.length - 1)));
const szavak = (t) => (String(t).toLowerCase().match(/[a-záéíóöőúüű]{4,}/g) || []);

// Párosító: követelményelem és meghatározása. Kimarad, ahol a meghatározás elárulja a szót.
export function parosito(talalt, kulcs, n = 8) {
  const jok = Object.values(talalt || {}).flat().map((r) => ({ t: r.t, l: r.l, c: r.c, x: mondatok(r.x || '')[0] || '' }))
    .filter((r) => r.x.length >= 25 && r.x.length <= 220 && !szavak(r.t).some((w) => r.x.toLowerCase().includes(to(w))));
  const egyedi = [...new Map(jok.map((r) => [r.t.toLowerCase(), r])).values()];
  if (egyedi.length < 3) return null;
  const valasztott = kever(egyedi, kulcs).slice(0, n);
  const jobb = kever(valasztott, `${kulcs}#`);
  return { bal: valasztott.map((r) => r.t), jobb: jobb.map((r) => r.x), megoldas: valasztott.map((r) => jobb.indexOf(r)) };
}

export const BETU = 'ABCDEFGHIJKL';

const TEMA = { F01: ['Térképészet'], F02: ['Kozmikus tér'], F03: ['Kőzetburok', 'Légkör', 'Vízburok'], F04: ['Éghajlat', 'Kőzetburok', 'Légkör'], F05: ['Népesség'], F06: ['Gazdaság'], F07: ['Magyarország földrajza'], F08: ['Európa földrajza'], F10: ['Környezet', 'Gazdaság'] };
// feleletválasztós kérdések a szintfelmérő bankjából, a fejezet témaköréből, a címhez és szöveghez legközelebbiek elöl
export function bankKerdesek(bank, szint, temaKulcsok, szoveg, n = 3) {
  const tk = new Set(temaKulcsok.flatMap((k) => TEMA[k] || []));
  if (!tk.size) return [];
  const w = new Set(szavak(szoveg).map((x) => x.slice(0, 6)));
  return [...(bank?.kozep || []), ...(szint === 'emelt' ? bank?.emelt || [] : [])].filter((q) => tk.has(q.tk))
    .map((q) => ({ q, p: [...new Set(szavak(`${q.kerdes} ${q.valaszok[0]}`).map((x) => x.slice(0, 6)))].filter((x) => w.has(x)).length }))
    .filter((x) => x.p >= 2).sort((a, b) => b.p - a.p).slice(0, n).map((x) => x.q);
}

// az OH földrajz-feladatgyűjtemény (kötetenkénti PDF) a követelmény témaköréhez
export const OH_FOLDRAJZ = {
  F01: [['0962fd33-d2e7-4eca-9f52-6e288139b010', 'Tájékozódás a földrajzi térben']],
  F02: [['6f49e572-e207-400c-a14b-a7d7dce9384a', 'Tájékozódás a kozmikus térben és az időben']],
  F03: [['ad11e32b-5d3b-458a-aa6e-80c262ab63aa', 'A kőzetburok földrajza'], ['6e2876ee-57ee-4848-ac33-d266eb2fc1a7', 'A levegőburok földrajza'], ['6f5bf86e-a0ba-4402-87c9-68e35d3fb090', 'A vízburok földrajza']],
  F04: [['a24cf79d-d115-4c65-b1b8-1c0233bd2097', 'A geoszférák kölcsönhatásai és a földrajzi övezetesség']],
  F05: [['490905df-b877-4030-965f-bcdeea941ed4', 'Átalakuló települések, demográfiai problémák']],
  F06: [['a34a17b5-9b6f-457f-9b50-3d0e071cda4c', 'A nemzetgazdaságtól a globális világgazdaságig']],
  F07: [['d12e1617-19de-49db-b577-a16c34d09204', 'Magyarország']],
  F08: [['eb6b12ba-2c82-45aa-b33f-f7263b7b1313', 'Európa földrajza']],
  F09: [['068d1884-add1-4761-912f-5fc26b29841f', 'Az Európán kívüli kontinensek földrajza']],
  F10: [['55b97ab3-e9d7-483e-abc4-419c73edf16d', 'A fenntartható jövő dilemmái']],
};
