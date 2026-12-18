// Döntési szimulátor – szabályok (felület nélkül, tesztelhető). A játék állása a döntések listájából mindig újraszámolható.
export const MAX = 10; export const START = 5;
const clamp = (n) => Math.max(0, Math.min(MAX, n));
export function run(sc, picks) {
  let v = sc.meters.map(() => START); const log = [];
  picks.forEach((p, i) => {
    const s = sc.steps[i]; const o = s.o[p];
    const echo = (s.echo || []).filter((e) => picks[e.step] === e.pick && e.step < i);
    const before = v;
    v = v.map((n, k) => clamp(n + o.d[k] + echo.reduce((a, e) => a + e.d[k], 0)));
    log.push({ step: i, pick: p, x: o.x, echo: echo.map((e) => e.x), diff: v.map((n, k) => n - before[k]), values: v });
  });
  return { values: v, log };
}
// melyik mutató lett a legerősebb / leggyengébb (értékelés helyett visszatekintés)
export const extremes = (v) => ({ top: v.indexOf(Math.max(...v)), low: v.indexOf(Math.min(...v)) });
export function cleanSim(x, sc) {
  const s = x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const raw = Array.isArray(s.picks) ? s.picks.slice(0, sc.steps.length) : [];
  const bad = raw.findIndex((p, i) => !Number.isInteger(p) || p < 0 || p >= sc.steps[i].o.length);
  const picks = bad < 0 ? raw : raw.slice(0, bad);
  const end = picks.length === sc.steps.length;
  const seen = Number.isInteger(s.seen) ? Math.max(0, Math.min(picks.length, s.seen)) : 0;
  const matched = end && s.matched === true;
  return { picks, seen, matched, done: matched && s.done === true };
}
