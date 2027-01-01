// A felkészítő alkalmazásonként eltérő részei (KorTér): hová visznek a hivatkozások.
export const HOVA = {
  szimulacio: '/tanulasi-ut?resz=szimulacio', fogalmak: '/erettsegi-fogalmak', esszek: '/esszemuhely', atlasz: '/tori-atlasz', temak: '/felkeszito?ful=temak', szobeli: '/szobeli', emelt: '/szobeli-emelt', feladatok: '/erettsegi-feladatok', labor: '/geoflow', topografia: '/topografia',
};
export const emeltUt = (n) => `/szobeli-emelt/emelt-2027-${String(n).padStart(2, '0')}`;
export const belepve = (a) => Boolean(a?.isTeacher || a?.student);
export const ALKALMAZAS = 'KorTér';
export const MEGJEGYZES = 'Az esszék, a szóbeli és az emelt tételek akkor nyílnak meg, ha az osztályodnak be vannak kapcsolva.';
