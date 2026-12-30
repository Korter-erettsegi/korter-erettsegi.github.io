// A grafikai csomag ellenőrzése: név, méret, átlátszóság, fájlméret. Használat: node tools/grafika/ellenoriz.mjs [mappa]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const K = ['okor', 'kozep_egy', 'arpad', 'korauj_egy', 'korauj_magyar', 'ujkor_egy', 'ujkor_magyar', 'vilag_egy', 'vilag_magyar', 'hideg_egy', 'hideg_magyar', 'jelen_egy', 'jelen_magyar', 'racs'];
const C = ['solymok', 'farkasok', 'medvek', 'oroszlanok', 'szarvasok', 'hiuzok', 'vadkanok', 'rokak'];
// név: [szélesség, magasság, átlátszó, legfeljebb KB]
export const KELL = {
  csarnok: { ...Object.fromEntries(K.map((k) => [`ablak-${k}`, [1000, 1800, true, 350]])), fal: [1024, 1024, false, 500], padlo: [1024, 1024, false, 500], boltozat: [1024, 1024, false, 500], rozsaablak: [1024, 1024, true, 350] },
  varfoglalo: { 'hatter-magyar': [2048, 1284, false, 500], 'hatter-europa': [2000, 1708, false, 500], 'hatter-vilag': [2400, 1150, false, 500], 'terulet-textura': [512, 512, false, 200], 'jel-helyorseg': [256, 256, true, 120], 'jel-fovar': [256, 256, true, 120], 'cimer-varfoglalo': [512, 576, true, 120],
    'jel-ostrom': [512, 512, true, 120], 'jel-korona': [128, 128, true, 40], fejlec: [1600, 900, false, 300], hos: [401, 900, true, 150], ...Object.fromEntries([0, 1, 2, 3].map((n) => [`var-${n}`, [320, 320, true, 80]])), ...Object.fromEntries(C.map((k) => [`zaszlo-${k}`, [128, 128, true, 30]])),
    ...Object.fromEntries(['ostrom', 'vedelem', 'gyozelem', 'vereseg'].map((k, i) => [`allapot-${k}`, i < 2 ? [256, 256, true, 80] : [512, 512, true, 120]])), ...Object.fromEntries(C.map((k) => [`cimer-${k}`, [256, 256, true, 120]])) },
};
export function meret(b) { // PNG és WebP fejléc: [szélesség, magasság, van-e alfa]
  if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20), b[25] === 4 || b[25] === 6];
  if (b.toString('latin1', 8, 12) !== 'WEBP') return null; const t = b.toString('latin1', 12, 16);
  if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3), Boolean(b[20] & 16)];
  if (t === 'VP8L') { const x = b.readUInt32LE(21); return [1 + (x & 0x3fff), 1 + ((x >> 14) & 0x3fff), Boolean((x >> 28) & 1)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff, false];
}
export function ellenoriz(gyoker) {
  const baj = []; let db = 0; const hianyzik = [];
  for (const [m, lista] of Object.entries(KELL)) {
    const van = existsSync(`${gyoker}/${m}`) ? readdirSync(`${gyoker}/${m}`).filter((f) => !f.startsWith('.')) : [];
    for (const f of van) {
      const nev = f.replace(/\.\w+$/, ''); const k = lista[nev]; if (!k || !/\.(webp|png|svg)$/.test(f)) { baj.push(`${m}/${f}: ismeretlen név vagy formátum`); continue; } db += 1; if (f.endsWith('.svg')) continue;
      const b = readFileSync(`${gyoker}/${m}/${f}`); const s = meret(b); if (!s) { baj.push(`${m}/${f}: nem olvasható kép`); continue; }
      if (s[0] !== k[0] || s[1] !== k[1]) baj.push(`${m}/${f}: ${s[0]}×${s[1]} helyett ${k[0]}×${k[1]} kell`);
      if (k[2] && !s[2]) baj.push(`${m}/${f}: nincs átlátszó háttere`); if (b.length > k[3] * 1024 * 1.5) baj.push(`${m}/${f}: ${Math.round(b.length / 1024)} KB, legfeljebb ${k[3]} KB legyen`);
    }
    const nevek = new Set(van.map((f) => f.replace(/\.\w+$/, ''))); hianyzik.push(...Object.keys(lista).filter((n) => !nevek.has(n)).map((n) => `${m}/${n}`));
  }
  return { db, baj, hianyzik };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const r = ellenoriz(process.argv[2] || 'src/grafika'); console.log(`${r.db} kép a helyén, ${r.hianyzik.length} még a rajzolt változattal megy${r.hianyzik.length ? `: ${r.hianyzik.join(', ')}` : ''}`); r.baj.forEach((x) => console.error(`HIBA ${x}`)); process.exit(r.baj.length ? 1 : 0);
}
