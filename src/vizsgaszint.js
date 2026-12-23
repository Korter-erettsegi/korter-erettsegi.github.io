// A diák által választott vizsgaszint, egy közös kulccsal: Tanulási út, tananyag, Cornell-jegyzet, szimuláció.
// Alapból középszint, a böngésző megjegyzi. (A „kortar-szint” a Leckék oldalé, az mást jelent.)
import { useEffect, useState } from 'react';

export const SZINT_KULCS = 'kortar-tanulasi-szint';
const ESEMENY = 'kortar-vizsgaszint';

export function olvasSzint() {
  try { return JSON.parse(localStorage.getItem(SZINT_KULCS) || 'null') === 'emelt' ? 'emelt' : 'kozep'; } catch { return 'kozep'; }
}

export function useVizsgaszint() {
  const [szint, setSzint] = useState(olvasSzint);
  // az oldalon lévő többi szintválasztó is kövesse a váltást
  useEffect(() => {
    const f = (e) => setSzint(e.detail === 'emelt' ? 'emelt' : 'kozep');
    window.addEventListener(ESEMENY, f);
    return () => window.removeEventListener(ESEMENY, f);
  }, []);
  const valt = (v) => {
    const uj = v === 'emelt' ? 'emelt' : 'kozep';
    setSzint(uj);
    try { localStorage.setItem(SZINT_KULCS, JSON.stringify(uj)); } catch { /* nincs tárhely */ }
    window.dispatchEvent(new CustomEvent(ESEMENY, { detail: uj }));
  };
  return [szint, valt];
}
