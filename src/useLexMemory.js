// Érettségi fogalmak: a diák „tudom” jelzéseinek betöltése és mentése.
// Először a böngészőből (azonnal), aztán a Supabase-ből; ha a 67-es SQL még nincs lefuttatva, csak helyben ment.
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';
import { applyAnswer } from './lexMemory.js';

const keyOf = (id) => `kortar-lexmem:${id || 'local'}`;
const readLocal = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch { return {}; } };
const writeLocal = (k, m) => { try { localStorage.setItem(k, JSON.stringify(m)); } catch { /* nincs tárhely */ } };

export function useLexMemory() {
  const { student, session, isTeacher } = useAuth();
  const token = student?.token || null;
  const owner = student?.memberId || (!isTeacher && session?.user?.id) || null;
  const key = keyOf(owner);
  const online = Boolean(supabase && owner);
  const [mem, setMem] = useState(() => readLocal(key));
  const [ready, setReady] = useState(false);
  const [localOnly, setLocalOnly] = useState(!online);
  const memRef = useRef(mem);
  memRef.current = mem;

  useEffect(() => {
    const local = readLocal(key);
    setMem(local); setReady(false); setLocalOnly(!online);
    if (!online) { setReady(true); return undefined; }
    let live = true;
    supabase.rpc('lexmem_my', { p_token: token }).then(({ data, error }) => {
      if (!live) return;
      if (error) { setLocalOnly(true); setReady(true); return; }
      const srv = {};
      (data || []).forEach((r) => { srv[r.item] = { box: r.box, last: Date.parse(r.last_at) }; });
      // a csak helyben meglévő (pl. a SQL előtt jelölt) elemek megmaradnak
      const merged = { ...local, ...srv };
      writeLocal(key, merged); setMem(merged); setLocalOnly(false); setReady(true);
    }, () => { if (live) { setLocalOnly(true); setReady(true); } });
    return () => { live = false; };
  }, [key, online, token]);

  const answer = useCallback((id, ok) => {
    const next = { ...memRef.current };
    const rec = applyAnswer(next[id], ok, Date.now());
    if (rec) next[id] = rec; else delete next[id];
    memRef.current = next;
    writeLocal(key, next); setMem(next);
    if (!online || localOnly) return;
    supabase.rpc('lexmem_mark', { p_token: token, p_item: id, p_ok: ok }).then(({ data, error }) => {
      if (error || !data || data.deleted) return;
      setMem((m) => {
        const n = { ...m, [id]: { box: data.box, last: Date.parse(data.last_at) } };
        writeLocal(key, n); return n;
      });
    }, () => {});
  }, [key, online, localOnly, token]);

  return { mem, ready, localOnly, answer };
}
