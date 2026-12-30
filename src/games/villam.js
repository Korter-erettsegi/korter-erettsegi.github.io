// Villámküldetés: korszak × témakör × kérdéstípus szűrő. Tiszta függvények, felület nélkül tesztelhetők.
export const MIN = 5; export const KERDES = 8; export const PERC = 3;
export const URES = { korszak: '', tema: '', tipus: '', kor: '' }; // üres = mind / vegyes
export const TIPUSOK = [['', 'Vegyes'], ['fogalom', 'Fogalmak'], ['évszám', 'Évszámok'], ['személy', 'Személyek'], ['topográfia', 'Helyszínek']];
export const szur = (l, v) => l.filter((i) => (!v.korszak || i.tk === v.korszak) && (!v.tema || i.tm === v.tema) && (!v.tipus || i.c === v.tipus));
const egyedi = (l) => [...new Set(l.filter(Boolean))];
export const korszakok = (l) => egyedi(l.map((i) => i.tk));
// témakörök korszakonként csoportosítva, a választott korszaké elöl
export const temak = (l, korszak) => { const k = korszakok(l).map((tk) => [tk, egyedi(l.filter((i) => i.tk === tk).map((i) => i.tm))]); return korszak ? [...k.filter(([x]) => x === korszak), ...k.filter(([x]) => x !== korszak)] : k; };
// ha kevés a kérdés: melyik feltétel elhagyásával lesz elég (a legkisebb bővítés elöl)
export function ajanlatok(l, v) {
  const ki = []; const ad = (cim, mod) => { const uj = { ...v, ...mod }; const n = szur(l, uj).length; if (n >= MIN && !ki.some((x) => JSON.stringify(x.v) === JSON.stringify(uj))) ki.push({ cim, v: uj, n }); };
  if (v.tipus) ad('Minden kérdéstípus', { tipus: '' });
  if (v.tema) ad(v.korszak ? 'A korszak minden témaköre' : 'Minden témakör', { tema: '' });
  if (v.korszak) ad(v.tema ? 'Ez a témakör, bármely korszakból' : 'Minden korszak', { korszak: '' });
  if (v.tema && v.tipus) ad('A korszak minden kérdése', { tema: '', tipus: '' });
  if (!ki.length) ad('Minden korszak és témakör', URES);
  return ki.sort((a, b) => a.n - b.n);
}
// a mentett választásból csak az marad, ami a mostani kérdésbankban létezik
export const ervenyes = (l, v) => ({ korszak: l.some((i) => i.tk === v?.korszak) ? v.korszak : '', tema: l.some((i) => i.tm === v?.tema) ? v.tema : '', tipus: TIPUSOK.some(([k]) => k === v?.tipus) ? v.tipus : '', kor: /^(lecke|erettsegi|emelt)\|./.test(v?.kor || '') ? v.kor : '' });
export const felirat = (v) => [v.korszak ? v.korszak.replace(/^\d+\.\s*/, '') : '', v.tema, v.tipus && TIPUSOK.find(([k]) => k === v.tipus)[1]].filter(Boolean).join(' · ') || 'Vegyes, minden korszak';
