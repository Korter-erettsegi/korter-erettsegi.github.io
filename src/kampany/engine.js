// Birodalom-kampányok – szabályok és mentés (felület nélkül, tesztelhető). Minden művelet új állapotot ad vissza: { s, ok, msg }.
export const KEY = 'korter.birodalom.campaign.v2'; // diákonként és kampányonként külön: KEY:diák:kampány
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
export const allProjects = (c) => c.phases.flatMap((p) => p.projects);
export const allLocs = (c) => c.phases.flatMap((p) => p.locations);
export const fresh = (c) => ({ v: 2, id: c.id, phase: 0, turn: 1, res: [...c.start], trust: 50, done: [], first: [], projects: {}, decisions: {}, log: [{ turn: 1, text: 'Elindult a kampány.' }], finished: false });

const yes = (s, msg) => ({ s, ok: true, msg }); const no = (s, msg) => ({ s, ok: false, msg });
const lim = (n, max) => Math.max(0, Math.min(max, n));
const add = (res, a, k = 1) => res.map((v, i) => lim(v + k * a[i], 999));
const note = (s, text) => ({ ...s, log: [...s.log, { turn: s.turn, text }].slice(-100) });
export const lack = (s, cost) => cost.map((v, i) => Math.max(0, v - s.res[i]));
const poor = (s, cost) => lack(s, cost).some(Boolean);
export const income = (c, s) => allProjects(c).filter((p) => s.projects[p.id]?.done).reduce((a, p) => a.map((v, i) => v + p.bonus[i]), [...c.income]);
// hány kör bevétele kell még a költséghez (null: a mostani bevételből sosem jön össze)
export function turnsFor(c, s, cost) { const inc = income(c, s); const l = lack(s, cost); if (l.some((v, i) => v && !inc[i])) return null; return Math.max(0, ...l.map((v, i) => (v ? Math.ceil(v / inc[i]) : 0))); }

export function completeTask(c, s, locId, first) {
  const ix = c.phases.findIndex((p) => p.locations.some((l) => l.id === locId));
  if (ix < 0 || ix > s.phase) return no(s, 'Ez a helyszín még nem elérhető.');
  if (s.done.includes(locId)) return yes(s, 'Ismétlés kész. Új jutalom nem jár érte.');
  const l = c.phases[ix].locations.find((x) => x.id === locId);
  return yes(note({ ...s, done: [...s.done, locId], first: first ? [...s.first, locId] : s.first, res: add(s.res, [2, 2, 3, 2]) }, `Feldolgozva: ${l.name}.`), 'Helyszín feldolgozva, megkaptad érte az erőforrásokat.');
}
export function buildBlock(c, s, p) {
  if (s.finished) return 'A kampány véget ért.';
  if (!c.phases[s.phase].projects.includes(p)) return 'Csak a saját fejezetében indítható.';
  if (s.projects[p.id]) return s.projects[p.id].done ? 'Elkészült.' : `Épül, még ${s.projects[p.id].left} kör.`;
  if (!s.done.includes(p.loc)) return `Előbb dolgozd fel ezt a helyszínt: ${allLocs(c).find((l) => l.id === p.loc).name}.`;
  if (poor(s, p.cost)) { const n = turnsFor(c, s, p.cost); return n ? `Kevés az erőforrás, ${n} kör bevétele kell még.` : 'Kevés az erőforrás.'; }
  return '';
}
export function build(c, s, pid) {
  const p = allProjects(c).find((x) => x.id === pid); if (!p) return no(s, 'Ismeretlen projekt.');
  const e = buildBlock(c, s, p); if (e) return no(s, e);
  return yes(note({ ...s, res: add(s.res, p.cost, -1), projects: { ...s.projects, [pid]: { left: p.turns, done: false } } }, `Elindult: ${p.name}.`), `Elindult: ${p.name}. Még ${p.turns} kör.`);
}
export function turn(c, s) {
  if (s.finished) return no(s, 'A kampány véget ért.');
  let n = { ...s, res: add(s.res, income(c, s)), turn: s.turn + 1, projects: { ...s.projects } }; const ready = [];
  for (const p of allProjects(c)) {
    const q = n.projects[p.id]; if (!q || q.done) continue;
    const left = q.left - 1; n.projects[p.id] = { left: Math.max(0, left), done: left <= 0 };
    if (left <= 0) { n.res = add(n.res, p.effect); n = note(n, `Elkészült: ${p.name}.`); ready.push(p.name); }
  }
  return yes(n, ready.length ? `Új kör. Elkészült: ${ready.join(', ')}.` : 'Új kör, megérkezett a bevétel.');
}
export function decideBlock(c, s, i) {
  const ph = c.phases[s.phase]; const o = ph.decision.options[i];
  if (s.finished || !o) return 'A döntés nem elérhető.';
  if (s.decisions[s.phase] !== undefined) return 'A döntés már megszületett.';
  if (!ph.locations.every((l) => s.done.includes(l.id))) return 'Előbb dolgozd fel mindkét helyszínt.';
  if (poor(s, o.cost)) { const n = turnsFor(c, s, o.cost); return n ? `Kevés az erőforrás, ${n} kör bevétele kell még.` : 'Kevés az erőforrás.'; }
  return '';
}
export function decide(c, s, i) {
  const e = decideBlock(c, s, i); if (e) return no(s, e);
  const o = c.phases[s.phase].decision.options[i];
  return yes(note({ ...s, res: add(add(s.res, o.cost, -1), o.gain), trust: lim(s.trust + o.trust, 100), decisions: { ...s.decisions, [s.phase]: i } }, `Döntés: ${o.label}.`), o.desc);
}
export function checks(c, s) {
  const ph = c.phases[s.phase];
  return [['Mindkét helyszín feldolgozva', ph.locations.every((l) => s.done.includes(l.id))], ['A kötelező projekt elkészült', ph.projects.filter((p) => p.required).every((p) => s.projects[p.id]?.done)],
    ['Megszületett a tanácsi döntés', s.decisions[s.phase] !== undefined], ['Nincs félbehagyott építkezés', ph.projects.every((p) => !s.projects[p.id] || s.projects[p.id].done)]].map(([label, ok]) => ({ label, ok }));
}
export function advance(c, s) {
  if (s.finished) return no(s, 'A kampány véget ért.');
  if (!checks(c, s).every((x) => x.ok)) return no(s, 'A fejezet még nem teljes.');
  if (s.phase === c.phases.length - 1) return yes(note({ ...s, finished: true }, 'Lezárult a kampány.'), 'Végigértél a kampányon!');
  return yes(note({ ...s, phase: s.phase + 1 }, `Új fejezet: ${c.phases[s.phase + 1].title}.`), 'Megnyílt a következő fejezet.');
}
export const stats = (c, s) => ({ done: s.done.length, total: allLocs(c).length, first: s.first.length, builds: allProjects(c).filter((p) => s.projects[p.id]?.done).length, totalBuilds: allProjects(c).length, decisions: Object.keys(s.decisions).length });

// sérült, idegen vagy belül ellentmondó mentés helyett null (ilyenkor új kampány indul)
export function valid(c, x) {
  const int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b; const locs = allLocs(c).map((l) => l.id); const pr = allProjects(c);
  if (!isObj(x) || x.v !== 2 || x.id !== c.id || !int(x.phase, 0, c.phases.length - 1) || !int(x.turn, 1, 100000) || !int(x.trust, 0, 100) || typeof x.finished !== 'boolean') return false;
  if (!Array.isArray(x.res) || x.res.length !== c.start.length || !x.res.every((n) => int(n, 0, 999))) return false;
  if (![x.done, x.first].every((a) => Array.isArray(a) && new Set(a).size === a.length && a.every((i) => locs.includes(i))) || !isObj(x.projects) || !isObj(x.decisions)) return false;
  if (!Object.entries(x.projects).every(([k, q]) => { const p = pr.find((y) => y.id === k); return p && isObj(q) && typeof q.done === 'boolean' && int(q.left, 0, p.turns); })) return false;
  if (!Object.entries(x.decisions).every(([k, v]) => int(Number(k), 0, x.phase) && int(v, 0, c.phases[Number(k)].decision.options.length - 1))) return false;
  if (x.words !== undefined && (typeof x.words !== 'string' || x.words.length > 1200)) return false;
  if (!Array.isArray(x.log) || x.log.length > 100 || !x.log.every((l) => isObj(l) && typeof l.text === 'string' && int(l.turn, 1, 100000))) return false;
  for (let i = 0; i < (x.finished ? c.phases.length : x.phase); i++) if (!checks(c, { ...x, phase: i }).every((y) => y.ok)) return false;
  return true;
}
const path = (who, id) => `${KEY}:${who}:${id}`;
// térképtű helye: a pont pontos, a felirat szükség esetén elmozdul, hogy a közeli pontok ne takarják egymást
export function place(b, pts, gap = 14) {
  const at = pts.map(([la, lo], i) => { const x = ((lo - b[2]) / (b[3] - b[2])) * 100; const y = ((b[1] - la) / (b[1] - b[0])) * 100; return { x, y, bx: x + (i % 2 ? 1 : -1) * 0.5, by: y - 9 }; });
  for (let k = 0; k < 200; k++) {
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const p = at[i]; const q = at[j]; let dx = q.bx - p.bx; const dy = q.by - p.by; let d = Math.hypot(dx, dy); if (d >= gap) continue; if (d < 0.01) { dx = 1; d = 1; }
      const m = (gap - d) / 2; p.bx -= (dx / d) * m; p.by -= (dy / d) * m; q.bx += (dx / d) * m; q.by += (dy / d) * m;
    }
    at.forEach((p) => { p.bx = lim2(p.bx); p.by = lim2(p.by); });
  }
  return at;
}
const lim2 = (n) => Math.max(5, Math.min(95, n));
export function load(who, c) { try { const r = window.localStorage.getItem(path(who, c.id)); const x = r && r.length < 40000 ? JSON.parse(r) : null; return valid(c, x) ? x : null; } catch { return null; } }
export function save(who, id, s) { try { window.localStorage.setItem(path(who, id), JSON.stringify(s)); return true; } catch { return false; } }

// rövid szcenárió: { done: [állomás], first: [állomás], choice: 0|1|null }
// soc: a két korszakpróba közül a megoldottak; words: a diák saját megfogalmazása
export function cleanScen(x) { const a = (l) => (Array.isArray(l) ? [...new Set(l.filter((i) => Number.isInteger(i) && i >= 0 && i < 4))] : []); const s = isObj(x) ? x : {}; const done = a(s.done); return { done, first: a(s.first).filter((i) => done.includes(i)), choice: done.length === 4 && [0, 1].includes(s.choice) ? s.choice : null, soc: [0, 1].filter((i) => Array.isArray(s.soc) && s.soc.includes(i)), words: typeof s.words === 'string' ? s.words.slice(0, 1200) : '' }; }
export function loadScen(who, id) { try { return cleanScen(JSON.parse(window.localStorage.getItem(path(who, `rovid-${id}`)) || 'null')); } catch { return cleanScen(null); } }
