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
export function useExamAccess() {
  const has = useFeatures();
  return (subject) => has(`szobeli_${subject === 'foldrajz' ? 'foldrajz' : 'tortenelem'}`);
}
