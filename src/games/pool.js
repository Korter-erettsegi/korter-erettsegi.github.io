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

// ---- hasonló, megtévesztő rossz válaszok ----
// Az elem „fajtája” a leírás első részéből: pl. város / ország / táj / víz / hegy; uralkodó / hadvezér / politikus …
const KINDS = {
  'topográfia': [['varos', /(fő)?város|település|kikötő|falu\b|falva|\bvára\b|erőd|bánya|apátság|kolostor/], ['orszag', /ország|állam|királyság|birodalom|köztársaság|fejedelemség|kánság|szultánság|császárság|kalifátus/],
    ['regio', /tartomány|terület|térség|vidék|\btáj|régió|medence|félsziget|vármegye|megye|alföld|síkság|fennsík|dombság/], ['viz', /folyó(?!köz)|tenger|\btó\b|tava|öböl|szoros|óceán|csatorna|patak/],
    ['hegy', /hegy|hágó|vulkán|csúcs/], ['sziget', /sziget/], ['csata', /csata|ütközet|ostrom/]],
  'személy': [['uralkodo', /király|császár|fejedelem|\bcár|szultán|fáraó|uralkodó|\bkán\b|herceg|nádor|kormányzó|dózse/], ['hadvezer', /hadvezér|tábornok|vezér|kapitány|katona|\bhős|flotta|admirális|marsall/],
    ['politikus', /politikus|államférfi|miniszter|elnök|kancellár|diktátor|forradalmár|pártfő|képviselő|szónok|diplomata|főtitkár/], ['egyhazi', /pápa|püspök|érsek|szerzetes|reformátor|próféta|prédikátor|teológus|\bszent|apostol|hittérítő/],
    ['kultura', /író|költő|festő|szobrász|tudós|filozófus|feltaláló|zeneszerző|felfedező|hajós|építész|csillagász|orvos|történetíró|közgazdász|nyomdász/]],
  fogalom: [['intezmeny', /szervezet|testület|hivatal|tanács|gyűlés|\bpárt\b|párt,|szövetség|bíróság|intézmény|hivatal|kormány/], ['folyamat', /folyamat|mozgalom|háború|forradalom|reform|politika|felkelés|hadjárat|változás|átalakulás/],
    ['eszme', /eszme|irányzat|ideológia|stílus|vallás|\btan\b|tanítás|elmélet|világnézet|művészeti/], ['tarsadalom', /réteg|csoport|osztály|\brend\b|rendek|jobbágy|nemes|polgár|paraszt|népesség/],
    ['gazdasag', /adó|pénz|termel|kereskedelem|gazdálkod|gazdaság|vám|piac|ipar|mezőgazdaság|föld/], ['allam', /államforma|uralkodás|hatalom|rendszer|állam\b/]],
};
export function kindOf(it) {
  const list = KINDS[it.c]; if (!list) return '';
  const x = String(it.x || '').toLowerCase().slice(0, 140);
  let best = ''; let at = 1e9;
  for (const [k, re] of list) { const m = x.search(re); if (m >= 0 && m < at) { at = m; best = k; } }
  return best;
}
const isCap = (s) => /^[A-ZÁÉÍÓÖŐÚÜŰ]/.test(String(s || '').trim());
const words = (s) => String(s || '').trim().split(/\s+/).length;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-záéíóöőúüű0-9]/g, '');
const fmt = (t) => `${/–|-/.test(t) ? 'r' : ''}${/[a-z]/i.test(String(t).replace(/Kr\.\s*[eu]\./g, '')) ? 'm' : ''}${/Kr\.\s*e\./.test(t) ? 'e' : ''}`;

// a legjobban összetéveszthető elemek: azonos fajta, téma, korszak, hasonló alak; évszámnál közeli évek
export function similar(item, pool, n, answerOf = (p) => p.t, prompt = '') {
  const ans = answerOf(item); const seen = new Set([norm(ans)]);
  const k0 = kindOf(item); const y0 = item.c === 'évszám' ? parseYear(item.t) : null;
  const P = String(prompt).toLowerCase();
  const scored = [];
  for (const p of pool) {
    if (p.c !== item.c || p.id === item.id) continue;
    const a = answerOf(p); const na = norm(a);
    if (!a || seen.has(na) || na.length < 1) continue;
    if (P && a.length > 3 && P.includes(String(a).toLowerCase())) continue; // ami a kérdésben szerepel, azt ne kínáljuk
    let sc = Math.random() * 2.2;
    if (y0 != null) {
      const y = parseYear(p.t); if (y == null || Math.abs(y - y0) < 0.5) continue;
      sc += 9 / (1 + Math.abs(y - y0) / 25) + (fmt(p.t) === fmt(item.t) ? 2 : 0) + (p.tk === item.tk ? 1 : 0);
    } else {
      if (k0 && kindOf(p) === k0) sc += 6;
      if (item.tm && p.tm === item.tm) sc += 3;
      if (p.tk === item.tk) sc += 2;
      if (isCap(a) === isCap(ans)) sc += 2.5;
      sc += Math.max(0, 1.5 - Math.abs(words(a) - words(ans)) * 0.5);
      sc += Math.max(0, 1 - Math.abs(String(a).length - String(ans).length) / Math.max(20, String(ans).length));
    }
    scored.push([sc, a, na]);
  }
  scored.sort((x, y) => y[0] - x[0]);
  const out = [];
  for (const [, a, na] of scored) { if (seen.has(na)) continue; seen.add(na); out.push(a); if (out.length === n) break; }
  return out;
}

// Kérdés egy elemből. Két irány: kifejezés → magyarázat, vagy magyarázat → kifejezés (rev; ha nincs megadva, véletlen).
// A rossz válaszok a legjobban összetéveszthető elemekből jönnek (lásd similar).
export function makeQuestion(item, pool, rev) {
  const isYear = item.c === 'évszám' && item.e;
  const reverse = rev ?? Math.random() < 0.5;
  let prompt = isYear ? (reverse ? item.t : item.e) : reverse ? mask(item.x, item.t) : item.t;
  const answerOf = (p) => (isYear ? (reverse ? p.e : p.t) : reverse ? p.t : p.x);
  const correct = answerOf(item);
  if (!correct || !prompt) return null;
  const wrong = similar(item, pool, 3, answerOf, reverse && !isYear ? prompt : '');
  if (wrong.length < 3) return null;
  let ask;
  if (isYear) ask = reverse ? 'Mi történt ekkor?' : 'Mikor történt?';
  else if (reverse) ask = REVERSE_ASK[item.c] || 'Melyikre illik a leírás?';
  else ask = 'Mi a helyes magyarázat?';
  if (reverse && !isYear) prompt = prompt.replace(/▒▒▒/g, '…');
  return { item, ask, prompt, promptIsLong: !isYear && reverse, options: shuffle([correct, ...wrong]), correct, wrong };
}

// egy tanulási lecke (Tanulás → fejezet) fogalmai, évszámai, személyei, helyei mint játékelemek
export async function lessonItems(spec) {
  const [mid, idx, al] = String(spec).split(':');
  const key = al != null && al !== '' ? 1000 + Number(idx) * 50 + Number(al) : Number(idx);
  // előbb az előre elkészített leckeanyag (public/data/lecke), utána a Mentor feldolgozása
  let c = null;
  try { const r = await fetch(new URL(`data/lecke/${mid}/${key}.json`, document.baseURI), { cache: 'no-cache' }); if (r.ok) c = await r.json(); } catch { /* nincs kész anyag */ }
  if (!c) { const { data } = await supabase.from('material_chapters').select('data').eq('material_id', mid).eq('idx', key).maybeSingle(); c = data?.data; }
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
    if (prev && (/(\b(Kr|e|u|i|sz|kb|stb|pl|ún|ill|vö|St|Szt|[IVXLC]+|\d+))\.$/u.test(prev) || /^[a-záéíóöőúüű(]/u.test(p))) out[out.length - 1] = `${prev} ${p}`;
    else out.push(p);
  }
  return out.map((s) => s.trim()).filter(Boolean);
}
