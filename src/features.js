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
