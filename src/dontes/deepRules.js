// A bővített szimulátor szabályai: az állapot mindig a döntésekből számolódik újra.
export const DIMS = [['🏛️', 'Politika', 'politikai'], ['💰', 'Gazdaság', 'gazdasági'], ['👥', 'Társadalom', 'társadalmi']];
export const MAX = 10; export const START = 5; const GMAX = 5; const GSTART = 3;
const cl = (n, m) => Math.max(0, Math.min(m, n));
// elégedetlen csoport (0) → a következő lépésben fordulat: romlik a politikai és a társadalmi helyzet
export function runDeep(sc, picks) {
  let v = [START, START, START]; let g = sc.groups.map(() => GSTART); const log = []; const revolted = new Set();
  picks.forEach((o, i) => {
    const st = sc.steps[i]; const op = st.o[o]; const later = (st.later || []).filter(([s, p]) => picks[s] === p);
    const turn = sc.groups.map((_, k) => k).filter((k) => g[k] === 0 && !revolted.has(k)); turn.forEach((k) => revolted.add(k));
    const before = v; const gb = g;
    const d = [0, 1, 2].map((k) => op[1][k] + later.reduce((a, e) => a + e[2][k], 0) - (k !== 1 ? turn.length : 0));
    v = v.map((x, k) => cl(x + d[k], MAX)); g = g.map((x, k) => cl(x + op[2][k] + (turn.includes(k) ? 1 : 0), GMAX));
    log.push({ o, later, turn, before, v, g, gb });
  });
  return { v, g, log };
}
// melyik terület változik a legtöbbet a választott lépésben (a jóslathoz): a legjobban segített és a legjobban terhelt
export const best = (d) => [0, 1, 2].filter((k) => d[k] === Math.max(...d));
export const worst = (d) => [0, 1, 2].filter((k) => d[k] === Math.min(...d));
export function cleanDeep(x, sc) {
  const n = sc.steps.length; const int = (a, max) => Number.isInteger(a) && a >= 0 && a < max;
  const picks = []; for (const p of Array.isArray(x?.picks) ? x.picks.slice(0, n) : []) { if (!int(p, sc.steps[picks.length].o.length)) break; picks.push(p); }
  const m = picks.length; const row = (a) => Array.from({ length: m }, (_, i) => (Array.isArray(a) && int(a[i], 3) ? a[i] : null));
  return { picks, guess: row(x?.guess), q: row(x?.q), seen: Number.isInteger(x?.seen) ? cl(Math.max(x.seen, m - 1), m) : Math.max(0, m - 1), stage: int(x?.stage, 3) ? x.stage : 0, words: typeof x?.words === 'string' ? x.words.slice(0, 1200) : '', done: !!x?.done };
}
// záró rendezés a diák saját döntéseinek következményeiből
export function impactTask(sc, picks) {
  const items = []; picks.slice(0, 5).forEach((p, i) => { [[0, 2], [1], [2], [0], [1]][i].forEach((dim) => items.push({ s: sc.steps[i].o[p][3 + dim], g: dim })); });
  return { type: 'sort', groups: DIMS.map((d) => d[1]), items };
}
export const lessonKey = (mid, key) => `${String(mid).slice(0, 8)}:${key}`;
