// A 40 perces osztálymód élő állapota. A tanár gépe vezeti az órát és őrzi az eredményeket, a telefonok élő csatornán kapcsolódnak hozzá
// (Supabase Realtime, mint a Tatár-verseny). Adatbázis nem kell hozzá, a szerveren nem marad diákadat. Ez a fájl tiszta állapotkezelés (tests/gyors.test.mjs), a csatorna az oraElo.js-ben van.

export const NAP = 24 * 3600e3; const LATSZIK = 20000; const MAX = 60;
export const nevTiszta = (t) => String(t || '').replace(/[<>\p{Cc}]/gu, '').trim().slice(0, 18);
// az első számjegy a játékot is elárulja: 9-cel a Várfoglaló kódja kezdődik, így bármelyik kódmező a jó játékba visz
export const ujKod = (var_ = false) => String((var_ ? 90000 : 10000) + Math.floor(Math.random() * (var_ ? 10000 : 80000)));
export const kodUt = (kod) => (String(kod).startsWith('9') ? `/varfoglalo/osztaly/${kod}` : `/osztalymod/${kod}`);
export const ujOra = (beall, kod, most = Date.now()) => ({ kod, kezdve: most, beall, fazis: -1, vege: null, maradt: null, diak: {}, ban: [] });
export const lejart = (S, most = Date.now()) => !S || most - S.kezdve > NAP;
const hatra = (S, most) => (S.vege == null ? S.maradt : Math.max(0, Math.round((S.vege - most) / 1000)));
export function leptet(S, fazis, mp, szunet, most = Date.now()) {
  const m = Math.max(0, Math.min(3600, Math.round(mp || 0))); return { ...S, fazis: Math.max(-1, Math.min(30, fazis)), vege: szunet ? null : most + m * 1000, maradt: szunet ? m : null };
}
// a tanár nézete
export function nezet(S, most = Date.now()) {
  const l = Object.entries(S.diak); const hibak = new Map(); const menetek = [];
  for (const [d, x] of l) for (const [f, m] of Object.entries(x.menet)) { menetek.push({ d, f: Number(f), jo: m.jo, ossz: m.ossz }); for (const k of m.hibak) hibak.set(`${f}|${k}`, (hibak.get(`${f}|${k}`) || 0) + 1); }
  return { fazis: S.fazis, mp: hatra(S, most), szunet: S.vege == null, beall: S.beall, diakok: l.map(([id, x]) => ({ id, nev: x.nev, itt: most - x.latva < LATSZIK })).sort((a, b) => a.nev.localeCompare(b.nev, 'hu')), menetek,
    hibak: [...hibak].map(([k, n]) => ({ f: Number(k.slice(0, k.indexOf('|'))), k: k.slice(k.indexOf('|') + 1), n })) };
}
// amit minden telefon megkap: a szakasz, az idő, és hogy kinek melyik menete érkezett már meg (beall csak akkor, ha valaki kérte)
export const jelzes = (S, teljes, most = Date.now()) => ({ kod: S.kod, fazis: S.fazis, mp: hatra(S, most), szunet: S.vege == null, ban: S.ban.slice(-60), megvan: Object.fromEntries(Object.entries(S.diak).map(([p, x]) => [p, Object.keys(x.menet).map(Number)])), ...(teljes ? { beall: S.beall } : {}) });
const jegy = (s) => typeof s === 'string' && /^[\w-]{8,60}$/.test(s);
const menetTiszta = (m, fazis) => { const f = Number(m?.f); if (!Number.isInteger(f) || f < 0 || f > fazis) return null; const ossz = Math.max(0, Math.min(40, Math.round(Number(m.ossz) || 0))); return [f, { jo: Math.max(0, Math.min(ossz, Math.round(Number(m.jo) || 0))), ossz, hibak: Array.isArray(m.hibak) ? m.hibak.filter((x) => (typeof x === 'string' || typeof x === 'number') && String(x).length <= 80).slice(0, 40).map(String) : [] }]; };
// egy telefon üzenete. pid: nyilvános azonosító, id: a telefon titka, más nem küldhet eredményt a nevében. Menetenként az első beküldés számít.
export function befogad(S, u, most = Date.now()) {
  if (!u || !jegy(u.pid) || !jegy(u.id) || S.ban.includes(u.pid)) return { S };
  const regi = S.diak[u.pid]; if (regi && regi.id !== u.id) return { S };
  if (!regi) {
    const nev = nevTiszta(u.nev); if (!nev) return { S, valasz: { pid: u.pid, hiba: 'Írj be egy becenevet!' } };
    if (Object.keys(S.diak).length >= MAX) return { S, valasz: { pid: u.pid, hiba: 'Ez az óra megtelt.' } };
    if (Object.values(S.diak).some((x) => x.nev.toLocaleLowerCase('hu') === nev.toLocaleLowerCase('hu'))) return { S, valasz: { pid: u.pid, hiba: 'Ez a becenév már foglalt ezen az órán. Válassz másikat!' } };
    S = { ...S, diak: { ...S.diak, [u.pid]: { id: u.id, nev, latva: most, menet: {} } } };
  }
  const x = S.diak[u.pid]; const menet = { ...x.menet };
  for (const m of (Array.isArray(u.menetek) ? u.menetek : []).slice(0, 12)) { const t = menetTiszta(m, S.fazis); if (t && !menet[t[0]]) menet[t[0]] = t[1]; }
  return { S: { ...S, diak: { ...S.diak, [u.pid]: { ...x, latva: most, menet } } }, valasz: u.be ? { pid: u.pid, ok: true, nev: x.nev } : null };
}
export const kizar = (S, pid) => { const { [pid]: _, ...diak } = S.diak; return { ...S, diak, ban: [...S.ban, pid] }; };

