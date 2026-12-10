// Diákbelépés (osztálykód + becenév) – a böngészőben tárolva.
import { supabase } from './supabase.js';

const KEY = 'kortar-student';

export function getStudent() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}

export function clearStudent() {
  try { localStorage.removeItem(KEY); } catch { /* nincs tárhely */ }
}

// Visszaadja a diák adatait, vagy hibát dob érthető üzenettel.
export async function joinClass(code, nickname) {
  if (!supabase) throw new Error('A tárhely nincs beállítva.');
  const { data, error } = await supabase.rpc('join_class', { p_code: code.trim(), p_nickname: nickname.trim() });
  if (error) throw new Error(error.message.includes('becenév') ? error.message : 'Nem sikerült belépni. Próbáld újra.');
  if (!data) throw new Error('Nincs ilyen osztálykód, vagy az osztály le van zárva.');
  const student = { code: code.trim().toUpperCase(), nickname: nickname.trim(), classId: data.class_id, className: data.class_name };
  try { localStorage.setItem(KEY, JSON.stringify(student)); } catch { /* nincs tárhely */ }
  return student;
}
