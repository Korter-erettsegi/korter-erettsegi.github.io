// Érettségi fogalmak: a diák „tudom” jelzéseinek betöltése és mentése.
// Először a böngészőből (azonnal), aztán a Supabase-ből. Ami nem jutott el a szerverre (hálózati hiba, vagy még
// nincs lefuttatva a fogalom_memoria SQL), az „függő” (p: 1) marad, és a következő betöltéskor feltöltődik.
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';
import { applyAnswer, mergeMemory } from './lexMemory.js';

const keyOf = (id) => `kortar-lexmem:${id || 'local'}`;
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* nincs tárhely */ } };
const missingFn = (e) => /function|does not exist|schema cache/i.test(e?.message || '');
const fromRows = (rows) => { const m = {}; (rows || []).forEach((r) => { m[r.item] = { box: r.box, last: Date.parse(r.last_at) }; }); return m; };

export function useLexMemory() {
  const { student, session, isTeacher } = useAuth();
  const token = student?.token || null;
  const owner = student?.memberId || (!isTeacher && session?.user?.id) || null;
  const key = keyOf(owner);
  const delKey = `${key}:del`;
  const online = Boolean(supabase && owner);
  const [mem, setMem] = useState(() => read(key, {}));
  const [ready, setReady] = useState(false);
  const [localOnly, setLocalOnly] = useState(!online);
  const memRef = useRef(mem);
  const keyRef = useRef(key);
  keyRef.current = key;

  const save = useCallback((k, next) => { if (k !== keyRef.current) return; memRef.current = next; write(k, next); setMem(next); }, []);

  useEffect(() => {
    const local = read(key, {});
    memRef.current = local; setMem(local); setReady(false); setLocalOnly(!online);
    if (!online) { setReady(true); return undefined; }
    let live = true;
    (async () => {
      const { data, error } = await supabase.rpc('lexmem_my', { p_token: token });
      if (!live) return;
      if (error) { setLocalOnly(missingFn(error)); setReady(true); return; }
      const del = read(delKey, []);
      // a betöltés közben adott válaszok is számítanak
      const { mem: merged, upload } = mergeMemory(memRef.current, fromRows(data), del);
      let final = merged;
      if (upload.length || del.length) {
        const rows = upload.map((r) => ({ item: r.item, box: r.box, last_at: new Date(r.last).toISOString() }));
        const res = await supabase.rpc('lexmem_put', { p_token: token, p_rows: rows, p_del: del });
        if (!live) return;
        if (!res.error) { final = mergeMemory({}, fromRows(res.data), []).mem; write(delKey, []); }
        else final = { ...merged, ...Object.fromEntries(upload.map((r) => [r.item, { box: r.box, last: r.last, p: 1 }])) };
      }
      save(key, final); setLocalOnly(false); setReady(true);
    })().catch(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, [key, delKey, online, token, save]);

  const answer = useCallback((id, ok) => {
    const k = key;
    const next = { ...memRef.current };
    const rec = applyAnswer(next[id], ok, Date.now());
    const offline = !online || localOnly;
    if (rec) next[id] = offline ? { ...rec, p: 1 } : rec; else delete next[id];
    if (!rec && offline) write(delKey, [...new Set([...read(delKey, []), id])]);
    save(k, next);
    if (offline) return;
    const pend = () => {
      const m = { ...memRef.current };
      if (rec && m[id]) m[id] = { ...m[id], p: 1 };
      if (!rec) write(delKey, [...new Set([...read(delKey, []), id])]);
      save(k, m);
    };
    supabase.rpc('lexmem_mark', { p_token: token, p_item: id, p_ok: ok }).then(({ data, error }) => {
      if (error) { pend(); return; }
      if (!data || data.deleted) return;
      save(k, { ...memRef.current, [id]: { box: data.box, last: Date.parse(data.last_at) } });
    }, pend);
  }, [key, delKey, online, localOnly, token, save]);

  return { mem, ready, localOnly, answer };
}
