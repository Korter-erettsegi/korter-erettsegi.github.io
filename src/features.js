// Osztályonként megnyitható funkciók (pl. a szóbeli érettségi modul). A tanár mindent lát.
import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';

const cache = {};
export function useFeatures() {
  const { isTeacher, student } = useAuth();
  const key = student?.token || '';
  const [list, setList] = useState(() => cache[key] || []);
  useEffect(() => {
    if (isTeacher || !student || !supabase) return;
    supabase.rpc('features_my', { p_token: student.token }).then(({ data }) => {
      cache[key] = data || [];
      setList(data || []);
    });
  }, [key, isTeacher]);
  return (name) => Boolean(isTeacher || list.includes(name));
}

// Látja-e az érettségi tételeket ebből a tantárgyból: a tanár mindig, a diák akkor, ha az osztályánál
// be van kapcsolva, hogy ebből a tantárgyból érettségizik (ugyanez nyitja a szóbeli modult is).
// Emelt szóbeli 2027: a tanár egész osztálynak ('szobeli_emelt') vagy diákonként ('szobeli_emelt:<diák azonosító>') osztja meg.
// A diákonkénti megosztás is a feature_classes táblában van (a diák osztályához), így nem kell új tábla.
export const EMELT_FEATURE = 'szobeli_emelt';
export function useEmeltAccess() {
  const has = useFeatures();
  const { student } = useAuth();
  return has(EMELT_FEATURE) || Boolean(student?.memberId && has(`${EMELT_FEATURE}:${student.memberId}`));
}

// Mesterséges intelligencia a kutatásban (DEMIK): a tanár az Osztályok oldalon kapcsolja be osztályonként
export const DEMIK_FEATURE = 'demik_mi_kutatas';
export function useDemikAccess() {
  const has = useFeatures();
  return has(DEMIK_FEATURE);
}

export function useExamAccess() {
  const has = useFeatures();
  return (subject) => has(`szobeli_${subject === 'foldrajz' ? 'foldrajz' : 'tortenelem'}`);
}

// Savaria felkészülés: a tanár egész osztálynak ('savaria') vagy diákonként ('savaria:<diák azonosító>') osztja meg
export const SAVARIA_FEATURE = 'savaria';
export function useSavariaAccess() {
  const has = useFeatures();
  const { student } = useAuth();
  return has(SAVARIA_FEATURE) || Boolean(student?.memberId && has(`${SAVARIA_FEATURE}:${student.memberId}`));
}

// GeoFlow Földlabor: akinek a földrajz engedélyezett, az mindig látja. Ahol a földrajz rejtett, ott a tanár
// egész osztálynak ('foldlabor') vagy diákonként ('foldlabor:<diák azonosító>') osztja meg.
export const FOLDLABOR_FEATURE = 'foldlabor';
export function useFoldlaborAccess() {
  const has = useFeatures();
  const { student } = useAuth();
  return !has('nincs_foldrajz') || has(FOLDLABOR_FEATURE) || Boolean(student?.memberId && has(`${FOLDLABOR_FEATURE}:${student.memberId}`));
}
