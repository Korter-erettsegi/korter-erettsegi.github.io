// A tankönyvi leckék listája (altéma-hozzárendeléssel) és a diák valós haladása.
// Egyszer töltődik le, utána a memóriából jön; a Tanulok, a témakör- és altéma-oldal, a Haladásom közösen használja.
import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';
import { lessonsFromMaterials, lessonsOfSub, progressOf, subtopicForLesson } from './altemak.js';
import { isDemikMat, DEMIK_MID } from './subject.jsx';
import { leckeExtras, withExtras } from './leckeExtra.js';

let cache = null;
let anyagok = [];
let pending = null;
async function load() {
  if (cache) return cache;
  if (!supabase) return [];
  if (!pending) {
    pending = (async () => {
      const [{ data: mats }, { data: digs }, extra] = await Promise.all([
        supabase.from('materials').select('id,title,subject,level,folder,status').eq('status', 'published'),
        supabase.from('material_digests').select('material_id,data'),
        leckeExtras(),
      ]);
      const dmap = Object.fromEntries((digs || []).map((d) => [d.material_id, withExtras(d.data, d.material_id, extra)]));
      // az Emelt szóbeli 2027 tételsor nem tankönyvi lecke: csak a Tanulás fülön, megosztás után látszik
      // a DEMIK-tananyag sem az (a 6.2, 8.3 számozása egybeesne a tankönyvével)
      const list = (mats || []).filter((m) => dmap[m.id] && !isDemikMat(m) && !/^szóbeli/i.test(m.folder || '') && !/^emelt szóbeli/i.test(m.title || '') && m.folder !== 'Illusztrált tanulólapok' && m.folder !== 'Archív')
        .map((m) => ({ ...m, digest: dmap[m.id] }));
      anyagok = list;
      cache = lessonsFromMaterials(list);
      return cache;
    })().catch((e) => { pending = null; throw e; });
  }
  return pending;
}

// a leckékhez tartozó tananyagok a kivonatukkal (a digitális könyvhöz), ugyanazzal a szűréssel
export async function loadKonyv() {
  const lessons = await load();
  return { lessons, mats: anyagok };
}

// az emelt kötet anyaga (Emelt szóbeli 2027), csak annak, akivel a tanár megosztotta
let emelt = null;
export async function loadEmeltKonyv(mid) {
  if (emelt) return emelt;
  const [{ data: m, error }, { data: d }] = await Promise.all([
    supabase.from('materials').select('id,title,subject,level,folder,status,body').eq('id', mid).maybeSingle(),
    supabase.from('material_digests').select('data').eq('material_id', mid).maybeSingle(),
  ]);
  if (!m || !d?.data) throw new Error(error?.message || 'Az emelt kötet anyaga most nem érhető el.');
  emelt = { ...m, digest: d.data };
  return emelt;
}

export function useLessons() {
  const [st, set] = useState({ data: cache, error: null });
  useEffect(() => {
    let alive = true;
    if (!cache) load().then((d) => alive && set({ data: d, error: null }), (e) => alive && set({ data: [], error: e.message }));
    return () => { alive = false; };
  }, []);
  return st;
}

// a diák kész leckéi ('anyag:sorszám' halmaz); tanárnál és diáknézetben null (nincs saját tanulási adat)
export function useDone() {
  const { student, preview } = useAuth();
  const [done, setDone] = useState(null);
  useEffect(() => {
    if (!student?.token || preview || !supabase) { setDone(null); return undefined; }
    let alive = true;
    supabase.rpc('study_my', { p_token: student.token }).then(({ data }) => {
      if (alive) setDone(new Set((data || []).filter((p) => p.done).map((p) => `${p.material_id}:${p.idx}`)));
    }, () => alive && setDone(new Set()));
    return () => { alive = false; };
  }, [student?.token, preview]);
  return done;
}

// a mentett lecke altémája és annak valós haladása (null, ha nincs hozzá diákadat vagy követelmény-altéma)
export function lastProgress(last, lessons, done) {
  const sub = last?.to && !last.demik && last.level !== 'alt' ? subtopicForLesson(last.num, last.title) : null;
  return { sub, progress: sub && lessons ? progressOf(lessonsOfSub(lessons, sub.id), done) : null };
}

// az utoljára megnyitott lecke (a lecke oldala menti)
export function readLast() {
  try {
    const l = JSON.parse(localStorage.getItem('kortar-folytasd') || 'null');
    // a DEMIK-leckék számozása (pl. 6.2) nem a tankönyvé, ezért nem köthető követelmény-altémához
    return l?.to?.includes(DEMIK_MID) ? { ...l, num: '', demik: true } : l;
  } catch { return null; }
}
