// Várfoglaló osztálymód: a kivetítő gép vezeti a hadjáratot, itt vannak a tiszta állapotlépések (tests/varfoglalo.test.mjs).
// A = { kod, kezdve, terkep, S, korok, mp: {cel, kerdes, eredmeny}, faz: 'lobbi'|'cel'|'kerdes'|'eredmeny'|'vege', vege, maradt, diak: {pid: {id, nev, cs, latva, jo, ossz}}, ban, szav: {pid: célpont}, val: {pid: válasz sorszáma}, k: kérdés, hirek }
import { nevTiszta } from '../games/oraAllapot.js';
import { celok, el, kozosKor, vege } from './szabaly.js';

export const MAXD = 60; const ITT = 20000;
export const HOSSZAK = [[6, 'kb. 8 perc'], [12, 'kb. 15 perc'], [20, 'kb. 25 perc'], [28, 'kb. 35 perc']]; export const MAXPERC = 38;
export const itt = (A, p = null, most = Date.now()) => Object.entries(A.diak).filter(([, x]) => (p == null || x.cs === p) && most - x.latva < ITT);
export const hatra = (A, most = Date.now()) => (A.vege == null ? A.maradt : Math.max(0, Math.round((A.vege - most) / 1000)));
const fazba = (A, faz, most) => ({ ...A, faz, vege: A.mp[faz] ? most + A.mp[faz] * 1000 : null, maradt: null });
export const szunet = (A, be, most = Date.now()) => (be ? { ...A, maradt: hatra(A, most), vege: null } : { ...A, vege: most + (A.maradt || 0) * 1000, maradt: null });
const jegy = (s) => typeof s === 'string' && /^[\w-]{8,60}$/.test(s);
// a legkisebb létszámú csapatba kerül az új játékos
export const kisCsapat = (A) => { const n = A.S.jat.map((_, p) => Object.values(A.diak).filter((x) => x.cs === p).length); return n.indexOf(Math.min(...n)); };
export function befogad(M, A, u, most = Date.now()) {
  if (!u || !jegy(u.pid) || !jegy(u.id) || A.ban.includes(u.pid)) return { A };
  const regi = A.diak[u.pid]; if (regi && regi.id !== u.id) return { A };
  if (!regi) {
    const nev = nevTiszta(u.nev); const nem = (hiba) => ({ A, valasz: { pid: u.pid, hiba } });
    if (!nev) return nem('Írj be egy becenevet!'); if (Object.keys(A.diak).length >= MAXD) return nem('Ez a hadjárat megtelt.');
    if (Object.values(A.diak).some((x) => x.nev.toLocaleLowerCase('hu') === nev.toLocaleLowerCase('hu'))) return nem('Ez a becenév már foglalt. Válassz másikat!');
    A = { ...A, diak: { ...A.diak, [u.pid]: { id: u.id, nev, cs: kisCsapat(A), latva: most, jo: 0, ossz: 0 } } };
  }
  const x = A.diak[u.pid]; A = { ...A, diak: { ...A.diak, [u.pid]: { ...x, latva: most } } };
  // szavazat és válasz csak a mostani körre és szakaszra érvényes, a válasz nem módosítható
  if (u.kor === A.S.kor) {
    if (A.faz === 'cel' && typeof u.cel === 'string' && celok(M, A.S, x.cs).some((c) => c.id === u.cel)) A = { ...A, szav: { ...A.szav, [u.pid]: u.cel } };
    if (A.faz === 'kerdes' && Number.isInteger(u.val) && u.val >= 0 && u.val < (A.k?.options.length || 0) && A.val[u.pid] == null) A = { ...A, val: { ...A.val, [u.pid]: u.val } };
  }
  return { A, valasz: u.be ? { pid: u.pid, ok: true, nev: x.nev } : null };
}
export const szavazatok = (A, p) => { const n = {}; for (const [pid, c] of Object.entries(A.szav)) if (A.diak[pid]?.cs === p) n[c] = (n[c] || 0) + 1; return n; };
export const csapatCel = (A, p) => Object.entries(szavazatok(A, p)).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
export function arany(A, p) { const l = Object.entries(A.val).filter(([pid]) => A.diak[pid]?.cs === p); return l.length ? l.filter(([, v]) => A.k.options[v] === A.k.correct).length / l.length : null; }
const ures = (A, p) => !Object.values(A.diak).some((x) => x.cs === p);
export function indul(A, most = Date.now()) {
  // amelyik csapatban nincs diák, azt a gép vezeti
  const jat = A.S.jat.map((j, p) => (ures(A, p) ? { ...j, tip: 'gep', lv: 2 } : { ...j, tip: 'ember' })); return fazba({ ...A, S: { ...A.S, jat }, indult: most, szav: {}, val: {}, k: null, hirek: [] }, 'cel', most);
}
// a következő szakasz. k: az új kérdés (a kerdes szakasz elején kell), gep: a gépi csapat aránya
export function lep(M, A, k, gep = () => (Math.random() < 0.65 ? 0.6 + Math.random() * 0.3 : 0.3), most = Date.now(), rnd = Math.random) {
  if (A.faz === 'cel') return k ? fazba({ ...A, k, val: {} }, 'kerdes', most) : fazba(A, 'vege', most);
  if (A.faz === 'kerdes') {
    const ar = {}; const cel = {}; A.S.jat.forEach((j, p) => { if (!el(A.S, p)) return; ar[p] = j.tip === 'gep' ? gep(p) : arany(A, p); cel[p] = j.tip === 'gep' ? null : csapatCel(A, p); });
    const o = kozosKor(M, A.S, cel, ar, rnd); const diak = { ...A.diak };
    for (const [pid, v] of Object.entries(A.val)) if (diak[pid]) diak[pid] = { ...diak[pid], ossz: diak[pid].ossz + 1, jo: diak[pid].jo + (A.k.options[v] === A.k.correct ? 1 : 0) };
    return fazba({ ...A, S: o.S, hirek: o.hirek, arany: ar, diak }, 'eredmeny', most);
  }
  if (A.faz === 'eredmeny') return vege(M, A.S) || (most - A.indult) / 60000 > MAXPERC ? fazba(A, 'vege', most) : fazba({ ...A, szav: {}, val: {}, k: null, hirek: [] }, 'cel', most);
  return A;
}
// mindenki kész: nem kell kivárni az időt
export const keszen = (A, most = Date.now()) => { const l = itt(A, null, most); return l.length > 0 && (A.faz === 'cel' ? l.every(([p]) => A.szav[p]) : A.faz === 'kerdes' && l.every(([p]) => A.val[p] != null)); };
// amit minden telefon megkap. A helyes válasz csak az eredménnyel együtt megy ki.
export function jelzes(A, most = Date.now()) {
  const { k } = A; const nyilt = A.faz === 'eredmeny' || A.faz === 'vege';
  return { kod: A.kod, terkep: A.terkep, faz: A.faz, mp: hatra(A, most), szunet: A.vege == null && A.maradt != null, S: A.S, cs: Object.fromEntries(Object.entries(A.diak).map(([p, x]) => [p, x.cs])), szav: A.S.jat.map((_, p) => szavazatok(A, p)), kaptuk: Object.keys(A.faz === 'kerdes' ? A.val : A.szav), ban: A.ban.slice(-60), hirek: A.hirek || [], arany: A.arany || {},
    k: k ? { ask: k.ask, prompt: k.prompt, hosszu: k.promptIsLong, options: k.options, ...(nyilt ? { correct: k.correct, item: k.item } : {}) } : null };
}
