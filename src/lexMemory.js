// Érettségi fogalmak: a „tudom” jelzés halványulása (elfelejtési görbe, dobozrendszer).
// rec = { box: dobozszint (0-tól), last: az utolsó sikeres felidézés ideje (ms) }

export const INTERVALS = [1, 3, 7, 14, 30, 60];
const DAY = 86400000;

export const intervalOf = (box) => INTERVALS[Math.min(Math.max(0, box | 0), INTERVALS.length - 1)] * DAY;

export function stateOf(rec, now) {
  if (!rec) return { status: 'uj', opacity: 1, age: 0 };
  const age = Math.max(0, now - rec.last) / intervalOf(rec.box);
  if (age < 0.5) return { status: 'friss', opacity: 1, age };
  if (age < 1) return { status: 'halvanyul', opacity: 1 - (age - 0.5) / 0.5 * 0.55, age };
  return { status: 'lejart', opacity: 0.35, age };
}

export function applyAnswer(rec, ok, now) {
  if (!ok) return null;
  return { box: rec ? rec.box + 1 : 0, last: now };
}

export function summarize(items, mem, now) {
  const out = { total: items.length, known: 0, fading: 0, due: 0 };
  for (const i of items) {
    const s = stateOf(mem[i.id], now).status;
    if (s === 'uj') continue;
    out.known++;
    if (s === 'halvanyul') out.fading++;
    if (s === 'lejart') out.due++;
  }
  return out;
}

export function topicSummary(items, mem, now) {
  const by = new Map();
  for (const i of items) {
    const k = i.tm || i.tk || '–';
    const t = by.get(k) || { n: 0, ok: 0 };
    t.n++;
    const s = stateOf(mem[i.id], now).status;
    if (s === 'friss' || s === 'halvanyul') t.ok++;
    by.set(k, t);
  }
  let known = 0;
  for (const t of by.values()) if (t.ok >= 0.8 * t.n) known++;
  return { total: by.size, known };
}

export function reviewQueue(items, mem, now, limit = 20) {
  const due = []; const fading = [];
  for (const i of items) {
    const s = stateOf(mem[i.id], now).status;
    if (s === 'lejart') due.push(i); else if (s === 'halvanyul') fading.push(i);
  }
  const old = (a, b) => mem[a.id].last - mem[b.id].last;
  return [...due.sort(old), ...fading.sort(old)].slice(0, limit);
}

// Szerver és böngésző összefésülése. A szerver az irányadó; a helyben, szinkron nélkül tett jelölések
// (p: 1) akkor maradnak, ha újabbak, és feltöltendők. A helyben törölt elemek (del) kimaradnak.
export function mergeMemory(local, srv, del = []) {
  const mem = {}; const upload = [];
  const gone = new Set(del);
  for (const [id, r] of Object.entries(srv)) if (!gone.has(id)) mem[id] = { box: r.box, last: r.last };
  for (const [id, r] of Object.entries(local)) {
    if (!r.p || gone.has(id)) continue;
    if (!srv[id] || srv[id].last < r.last) { mem[id] = { box: r.box, last: r.last }; upload.push({ item: id, box: r.box, last: r.last }); }
  }
  return { mem, upload };
}
