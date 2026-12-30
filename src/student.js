// Diákbelépés (osztálykód + becenév + PIN) – a böngészőben tárolva.
import { supabase } from './supabase.js';
import { jegyLegfeljebb, jegyTorles } from './fajlJegy.js';

const KEY = 'kortar-student';

export function getStudent() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    return s && s.token ? s : null; // a régi, token nélküli belépés érvénytelen
  } catch { return null; }
}

export function clearStudent() {
  try { localStorage.removeItem(KEY); } catch { /* nincs tárhely */ }
  jegyTorles();
}

function store(data) {
  const student = {
    token: data.token, memberId: data.member_id, nickname: data.nickname,
    classId: data.class_id, className: data.class_name,
  };
  try { localStorage.setItem(KEY, JSON.stringify(student)); } catch { /* nincs tárhely */ }
  return student;
}

// Visszaadja a diák adatait, vagy hibát dob érthető üzenettel.
export async function joinClass(code, nickname, pin) {
  if (!supabase) throw new Error('A tárhely nincs beállítva.');
  const { data, error } = await supabase.rpc('join_class', {
    p_code: code.trim(), p_nickname: nickname.trim(), p_pin: pin.trim(),
  });
  if (error) {
    const msg = error.message || '';
    if (/becenév|PIN/.test(msg)) throw new Error(msg);
    if (/function|does not exist/i.test(msg)) throw new Error('A belépés még nincs beállítva (a tanárnak le kell futtatnia a 03_hosok.sql fájlt).');
    throw new Error('Nem sikerült belépni. Próbáld újra.');
  }
  if (!data) throw new Error('Nincs ilyen osztálykód, vagy az osztály le van zárva.');
  if (data.error) throw new Error(data.error);
  const uj = store(data);
  await jegyLegfeljebb({ ki: uj.memberId, token: uj.token });
  return uj;
}

// A tárolt belépés még érvényes-e. null = nem érvényes, undefined = nem tudni (hálózati hiba)
export async function checkStudent(token) {
  const { data, error } = await supabase.rpc('student_check', { p_token: token });
  if (error) return undefined;
  return data ? store(data) : null;
}
