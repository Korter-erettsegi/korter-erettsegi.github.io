// Szabadulószoba – félbehagyott játék mentése és az egyszeri jutalom nyilvántartása.
// Saját névtér (korter.interactive.v1:…): a KorTér többi mentéséhez (kortar-…) nem nyúl.
// A mentés diákonként és szobánként külön van; a géppel összeállított szobáké csak a lap bezárásáig él.
export const NS = 'korter.interactive.v1';
const MAX = 200000; // ennél nagyobb mentést nem fogadunk el
const PHASES = ['play', 'pause', 'timeout'];

const storeOf = (room) => { try { return room?.generated || String(room?.id).startsWith('gen') ? window.sessionStorage : window.localStorage; } catch { return null; } };
const saveKey = (who, id) => `${NS}:szoba:${who || 'vendeg'}:${id}`;
const awardKey = (who, id) => `${NS}:szoba-jutalom:${who || 'vendeg'}:${id}`;

// a szoba ujjlenyomata: ha a tanár közben átírta a szobát, a régi mentés már nem illik hozzá
export function signature(room) {
  const s = JSON.stringify((room.objects || []).map((o) => [o.id, o.role, o.requires, o.task]));
  let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const count = (x) => Number.isInteger(x) && x >= 0 && x < 10000;

export function validSave(x, room) {
  if (!isObj(x) || x.v !== 1 || x.sig !== signature(room) || !isObj(x.st) || !isObj(x.ans) || !isObj(x.setup)) return false;
  if (!Number.isFinite(x.elapsed) || x.elapsed < 0 || !PHASES.includes(x.st.phase) || !isObj(x.st.per)) return false;
  if (!Number.isFinite(x.st.limit) || x.st.limit < 0) return false;
  return (room.objects || []).every((o) => { const p = x.st.per[o.id]; return isObj(p) && typeof p.solved === 'boolean' && count(p.wrong) && count(p.hints); });
}

export function writeSave(room, who, { st, ans, setup, elapsed }) {
  const s = storeOf(room); if (!s || !st) return false;
  try {
    const body = JSON.stringify({ v: 1, sig: signature(room), at: Date.now(), elapsed: Math.max(0, Math.round(elapsed)), st, ans, setup });
    if (body.length > MAX) return false;
    s.setItem(saveKey(who, room.id), body); return true;
  } catch { return false; }
}
export function readSave(room, who) {
  const s = storeOf(room); if (!s) return null;
  try {
    const raw = s.getItem(saveKey(who, room.id));
    if (!raw || raw.length > MAX) return null;
    const x = JSON.parse(raw);
    return validSave(x, room) ? x : null;
  } catch { return null; }
}
export function clearSave(room, who) { try { storeOf(room)?.removeItem(saveKey(who, room.id)); } catch { /* nincs tárhely */ } }

// távollét alatt nem telik az idő: az óra onnan folytatódik, ahol a mentés készült
export const resumeState = (x, now = Date.now()) => ({ ...x.st, phase: x.st.phase === 'timeout' ? 'timeout' : 'play', started: now - x.elapsed, paused: 0, ended: x.st.phase === 'timeout' ? now : null });

// egy tárgy megoldásáért egyszer jár jutalom – az újrajátszás gyakorlás
export function claimAward(room, who, objId) {
  const s = storeOf(room); if (!s) return true;
  try {
    const k = awardKey(who, room.id);
    let got = []; try { got = JSON.parse(s.getItem(k) || '[]'); } catch { /* sérült lista */ }
    if (!Array.isArray(got)) got = [];
    if (got.includes(objId)) return false;
    s.setItem(k, JSON.stringify([...got, objId].slice(-200)));
    return true;
  } catch { return true; }
}
