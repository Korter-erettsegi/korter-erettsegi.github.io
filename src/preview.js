// Diáknézet: a tanár egy osztály tanári tagjaként (a saját, „Tanár” nevű osztálytag) belép,
// és pontosan azt látja, amit az osztály diákjai: a bekapcsolt funkciókat, csak a közzétett anyagokat.
import { supabase } from './supabase.js';

const FLAG = 'kortar-diaknezet';
const SKEY = 'kortar-student';

export function previewInfo() {
  try { return JSON.parse(localStorage.getItem(FLAG) || 'null'); } catch { return null; }
}
export { isPreview } from './previewFetch.js';

export async function startPreview(cls) {
  const { data: token, error } = await supabase.rpc('teacher_arena_token', { p_class: cls.id });
  if (error || !token) throw new Error(error?.message || 'Nem sikerült a diáknézetet megnyitni.');
  const { data: st } = await supabase.rpc('student_check', { p_token: token });
  if (!st) throw new Error('Az osztály le van zárva, vagy nem érhető el.');
  const prev = previewInfo()?.prev ?? localStorage.getItem(SKEY);
  localStorage.setItem(SKEY, JSON.stringify({ token, memberId: st.member_id, nickname: st.nickname, classId: st.class_id, className: st.class_name }));
  localStorage.setItem(FLAG, JSON.stringify({ classId: cls.id, className: cls.name, prev }));
  window.location.hash = '#/';
  window.location.reload();
}

export function stopPreview() {
  const info = previewInfo();
  if (info?.prev) localStorage.setItem(SKEY, info.prev); else localStorage.removeItem(SKEY);
  localStorage.removeItem(FLAG);
  window.location.hash = '#/tanar';
  window.location.reload();
}

