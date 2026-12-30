import { useEffect } from 'react';
// A lap tetejére ugrik. Telefonon játék közben a rögzített játéktér (main) görög, nem az oldal, lásd jatekter.css.
export function felulre() { window.scrollTo(0, 0); document.querySelector('main')?.scrollTo?.(0, 0); }
// a játék végén (vagy új szakaszban, új kérdésnél) a tetejére ugrik, hogy az eredmény telefonon is látszódjon
export function useFelulre(jel) { useEffect(() => { if (jel) felulre(); }, [typeof jel === 'object' ? Boolean(jel) : jel]); }
// a „Tovább” gomb fókusza (Enterrel léptethető). A rögzített játéktérben nem görgeti el a kérdést a szem elől.
export function tovabbFokusz(el) { el?.focus({ preventScroll: document.documentElement.classList.contains('jatekter') && window.matchMedia('(max-width: 760px), (max-height: 500px) and (pointer: coarse)').matches }); }
