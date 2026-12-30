// Látogatószámláló: böngészőnként és naponta egy látogatás, véletlen azonosítóval. A tanár és a diáknézet nem számít.
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';
import { isPreview } from './previewFetch.js';
import { elsoForras, latogatasForras, robot } from './forras.js';

// a megjegyzett azonosító megléte mutatja, hogy valaki már a forrásmérés előtt is járt itt
const regiLatogato = (() => { try { return Boolean(localStorage.getItem('korter-visitor')) && !localStorage.getItem('korter-forras'); } catch { return false; } })();

export function visitorKey() {
  try {
    let v = localStorage.getItem('korter-visitor');
    if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`); localStorage.setItem('korter-visitor', v); }
    return v;
  } catch { return ''; }
}

// naponta egyszer küldjük el; sikertelen küldés után a következő oldalváltáskor újra próbáljuk
const kuldve = new Set();
function egyszer(nev, hivas) {
  const kulcs = `${nev}:${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Budapest' })}`;
  if (kuldve.has(kulcs)) return;
  kuldve.add(kulcs);
  hivas().then(({ error }) => { if (error) kuldve.delete(kulcs); }, () => kuldve.delete(kulcs));
}

export function VisitorCounter() {
  const { pathname } = useLocation();
  const { ready, realTeacher, student } = useAuth();
  useEffect(() => {
    if (!supabase || !ready || realTeacher || isPreview() || robot()) return undefined;
    const t = setTimeout(() => {
      const v = visitorKey();
      if (!v) return;
      elsoForras('korter-forras', regiLatogato);
      egyszer('latogatas', () => supabase.rpc('site_visit_forras', { p_visitor: v, p_adat: latogatasForras() }));
    }, 1200);
    return () => clearTimeout(t);
  }, [pathname, ready, realTeacher]);
  // Új regisztrálónál a fiókhoz is elmentjük az első forrást. Régi fióknál a szerver nem ír semmit.
  const kinek = student?.memberId; const token = student?.token || null;
  useEffect(() => {
    if (!supabase || !ready || realTeacher || isPreview() || !kinek) return;
    const kulcs = 'korter-forras-fiok'; try { if (localStorage.getItem(kulcs) === kinek) return; } catch { /* nincs tárhely */ }
    supabase.rpc('fiok_forras_ment', { p_adat: elsoForras('korter-forras', regiLatogato), p_token: token }).then(({ error }) => { if (!error) try { localStorage.setItem(kulcs, kinek); } catch { /* nincs tárhely */ } }, () => {});
  }, [ready, realTeacher, kinek, token]);
  return null;
}
