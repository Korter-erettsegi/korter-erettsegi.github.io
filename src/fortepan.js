// Korabeli fotók a Fortepanról: a leckékhez rendelt képek listája a public/data/fortepan.json fájlban van.
// Diák csak a tanár által jóváhagyott képet látja. A jóváhagyás a képes lexikon táblájába kerül, „fp:” előtaggal.
export const LICENC_URL = 'https://creativecommons.org/licenses/by-sa/3.0/deed.hu';
// a képek a Fortepan saját tárhelyéről jönnek, változtatás nélkül
export const fotoUrl = (id, meret = 480) => `https://fortepan.download/file/fortepan-eu/${meret}/fortepan_${id}.jpg`;
export const fotoLap = (id) => `https://fortepan.hu/hu/photos/?id=${id}`;
export const jelzet = (f) => `FORTEPAN / ${f.adomanyozo}`;
export const reviewId = (id) => `fp:${id}`;

// az emelt szintű követelményhez tartozó fotót középszinten a diák nem látja
export function leckeFotoi(adat, lessonKey, statusz, isTeacher, szint = 'emelt') {
  return (adat?.leckek?.[lessonKey] || [])
    .filter((id) => adat.fotok[id])
    .map((id) => ({ id, ...adat.fotok[id], statusz: statusz.get(reviewId(id)) || '' }))
    .filter((f) => isTeacher || (f.statusz === 'jovahagyva' && (f.szint !== 'emelt' || szint === 'emelt')));
}
