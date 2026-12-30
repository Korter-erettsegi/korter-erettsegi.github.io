// Cserélhető grafikai csomag. Ami a csarnok/ vagy a varfoglalo/ mappába kerül a KIIRAS.md szerinti néven, azt a játék magától használja,
// ami hiányzik, helyette a kóddal rajzolt változat látszik. A fájlok beépítését a Vite végzi, jegyzéket nem kell vezetni.
const FAJLOK = import.meta.glob('./{csarnok,varfoglalo}/*.{webp,png,svg}', { eager: true, query: '?url', import: 'default' });
const CIMEK = Object.fromEntries(Object.entries(FAJLOK).map(([k, v]) => [k.replace(/^\.\//, '').replace(/\.\w+$/, ''), v]));
export const grafika = (nev) => CIMEK[nev] || null;
