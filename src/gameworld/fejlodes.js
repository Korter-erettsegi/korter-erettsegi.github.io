// Saját hős 2.0: 200 szint, 10 rang, felszerelés és jelvények. Tiszta függvények, az XP forrása továbbra is a model.js (új, helyes tudáselem).
import ADAT from './hosAdat.json' with { type: 'json' };
export const MAX_SZINT = 200;
export const RANGOK = ADAT.rangok.map(([nev, tol, szin]) => ({ nev, tol, szin }));
export const TARGYAK = ADAT.targyak.map(([id, nev, hely, szint, ritkasag, osztaly]) => ({ id, nev, hely, szint, ritkasag, osztaly }));
export const HELYEK = { outfit: 'Viselet', cloak: 'Palást', accessory: 'Kiegészítő', emblem: 'Címer', prop: 'Kézi tárgy' };
// a szint eléréséhez kellő összes XP
export const kuszob = (l) => 100 * (l - 1) + 5 * (l - 1) * (l - 2);
export function szintXp(xp) { let a = 1; let b = MAX_SZINT; while (a < b) { const k = Math.ceil((a + b) / 2); if (kuszob(k) <= xp) a = k; else b = k - 1; } return a; }
// a régi számítás (50 XP szintenként): csak a korábban elért szint megőrzéséhez
export const regiSzint = (xp) => Math.min(MAX_SZINT, 1 + Math.floor(Math.max(0, xp || 0) / 50));
export const rangja = (szint) => RANGOK[Math.min(RANGOK.length - 1, Math.floor((szint - 1) / 20))];
export function allas(xp, padlo = 1) {
  const szint = Math.max(szintXp(xp), padlo); const max = szint >= MAX_SZINT; const orzott = szint > szintXp(xp);
  // megőrzött régi szintnél az összes XP számít a következő szintig, így minden új elem látszik a sávon
  const tol = orzott ? 0 : kuszob(szint); const kell = max ? 0 : kuszob(szint + 1) - tol; const van = Math.max(0, xp - tol);
  return { szint, rang: rangja(szint), xp, max, van, kell, hatra: max ? 0 : kuszob(szint + 1) - xp, arany: max ? 1 : Math.min(1, van / kell), orzott };
}
export const viselheti = (id, szint, osztaly) => { const t = TARGYAK.find((x) => x.id === id); return !!t && t.szint <= szint && (!t.osztaly || t.osztaly === osztaly); };
export const kovetkezoTargyak = (szint) => { const l = TARGYAK.filter((t) => t.szint > szint).map((t) => t.szint); const s = Math.min(...l); return l.length ? { szint: s, targyak: TARGYAK.filter((t) => t.szint === s) } : null; };
const MERTEK = { szint: 'szint', topografia: 'megoldott topográfiai elem', forras: 'megoldott forráselemzés', kronologia: 'megoldott kronológiai elem', ismeret: 'megtanult fogalom vagy ismeret', erveles: 'megoldott érvelési feladat' };
// a mérték nélküli jelvényekhez még nincs megbízható adat, ezért nem ígérünk haladást
export const jelvenyek = (szint, elemek) => ADAT.jelvenyek.map(([id, nev, mit, cel]) => { const van = mit === 'szint' ? szint : mit ? Object.values(elemek).filter((s) => s === mit).length : 0; return { id, nev, fajta: mit === 'szint' ? 'szint' : 'tanulas', cel, van: Math.min(van, cel), kesz: !!mit && van >= cel, varo: !mit, feltetel: mit === 'szint' ? `Érd el a ${cel}. szintet.` : mit ? `${cel} ${MERTEK[mit]}` : 'Hamarosan gyűjthető' }; });
