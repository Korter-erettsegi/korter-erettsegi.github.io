// Közös játékelemek: kérdés készítése a fogalomtár elemeiből, lecke elemei, évszám értelmezése, álcázás.
import { CATEGORIES, shuffle } from '../data.js';
import { supabase } from '../supabase.js';

export const CAT_LABEL = Object.fromEntries(CATEGORIES.map(([k, , one]) => [k, one]));
export const CAT_COLOR = { fogalom: '#2f5d9b', 'évszám': '#d99a1e', 'személy': '#3f8f5a', 'topográfia': '#b9473a' };
export const CAT_ICON = { fogalom: '💡', 'évszám': '📅', 'személy': '👤', 'topográfia': '📍' };

const REVERSE_ASK = {
  fogalom: 'Melyik fogalomra illik a leírás?',
  személy: 'Kire illik a leírás?',
  topográfia: 'Melyik helyre illik a leírás?',
};

// Kérdés egy elemből. Két irány: kifejezés → magyarázat, vagy magyarázat → kifejezés (rev; ha nincs megadva, véletlen).
export function makeQuestion(item, pool, rev) {
  const same = pool.filter((p) => p.c === item.c && p.id !== item.id);
  const sameTopic = same.filter((p) => p.tk === item.tk);
  const isYear = item.c === 'évszám' && item.e;
  const reverse = rev ?? Math.random() < 0.5;
  const prompt = isYear ? (reverse ? item.t : item.e) : reverse ? item.x : item.t;
  const answerOf = (p) => (isYear ? (reverse ? p.e : p.t) : reverse ? p.t : p.x);
  const correct = answerOf(item);
  const candidates = shuffle(sameTopic.length >= 6 ? sameTopic : same).concat(shuffle(same));
  const wrong = [];
  const seen = new Set([correct]);
  for (const c of candidates) {
    const a = answerOf(c);
    if (a && !seen.has(a)) { seen.add(a); wrong.push(a); }
    if (wrong.length === 3) break;
  }
  if (!correct || wrong.length < 3) return null;
  let ask;
  if (isYear) ask = reverse ? 'Mi történt ekkor?' : 'Mikor történt?';
  else if (reverse) ask = REVERSE_ASK[item.c] || 'Melyikre illik a leírás?';
  else ask = 'Mi a helyes magyarázat?';
  return { item, ask, prompt, promptIsLong: !isYear && reverse, options: shuffle([correct, ...wrong]), correct };
}

// egy tanulási lecke (Tanulás → fejezet) fogalmai, évszámai, személyei, helyei mint játékelemek
export async function lessonItems(spec) {
  const [mid, idx, al] = String(spec).split(':');
  const key = al != null && al !== '' ? 1000 + Number(idx) * 50 + Number(al) : Number(idx);
  const { data } = await supabase.from('material_chapters').select('data').eq('material_id', mid).eq('idx', key).maybeSingle();
  const c = data?.data;
  if (!c) return null;
  const tk = c.title || 'Lecke';
  const out = [];
  (c.concepts || []).forEach((x, k) => x.t && x.x && out.push({ id: `L-c${k}`, c: 'fogalom', t: x.t, x: x.x, tk }));
  (c.dates || []).forEach((x, k) => x.when && x.e && out.push({ id: `L-d${k}`, c: 'évszám', t: x.when, e: x.e, x: x.x || x.e, tk }));
  (c.people || []).forEach((x, k) => x.n && x.x && out.push({ id: `L-p${k}`, c: 'személy', t: x.n, x: x.x, tk }));
  (c.places || []).forEach((x, k) => x.n && x.x && out.push({ id: `L-h${k}`, c: 'topográfia', t: x.n, x: x.x, tk }));
  return { title: tk, items: out };
}

// „Kr. e. 776” → -776, „1526–1541” → 1526, „Kr. e. 3000 körül – Kr. u. 476” → -3000, „1848. március 15.” → 1848
export function parseYear(t) {
  const s = String(t || '');
  const m = s.match(/(Kr\.\s*e\.\s*)?(\d{1,4})(\.\s*sz)?/i);
  if (!m) return null;
  let y = Number(m[2]);
  if (m[3]) y = (y - 1) * 100 + 50; // század
  if (m[1]) y = -y;
  // a hónap/nap ne keveredjen bele: finomítás a dátum hónapjával
  const mon = s.match(/\d{3,4}\.\s*(január|február|március|április|május|június|július|augusztus|szeptember|október|november|december)/i);
  const MON = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
  if (mon) y += (MON.indexOf(mon[1].toLowerCase()) + 0.5) / 12.5;
  return y;
}

// a kitalálandó szó (és szótöve) eltakarása a leírásban
export function mask(text, term) {
  let out = String(text || '');
  const words = String(term || '').split(/[\s,–-]+/).filter((w) => w.replace(/\W/g, '').length >= 3 && !/^(I|V|X|L)+\.?$/.test(w));
  for (const w of words) {
    const clean = w.replace(/[.()]/g, '');
    if (clean.length < 3) continue;
    const stem = clean.slice(0, Math.max(3, clean.length - 2)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`${stem}\\p{L}*`, 'giu'), '▒▒▒');
  }
  return out;
}

// mondatokra bontás úgy, hogy a „Kr. e.”, „II.”, „kb.”, sorszámnevek ne vágják el a mondatot
export function sentencesOf(x) {
  const parts = String(x || '').split(/(?<=[.!?])\s+/u);
  const out = [];
  for (const p of parts) {
    const prev = out[out.length - 1];
    if (prev && (/(\b(Kr|e|u|i|sz|kb|stb|pl|ún|ill|vö|St|Szt|[IVXLC]+|\d+))\.$/u.test(prev) || /^[a-záéíóöőúüű0-9(]/u.test(p))) out[out.length - 1] = `${prev} ${p}`;
    else out.push(p);
  }
  return out.map((s) => s.trim()).filter(Boolean);
}
