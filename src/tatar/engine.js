// Jönnek a tatárok! – valós idejű játék szabályai, felület nélkül (tesztelhető, azonos maggal ismételhető).
// A király utazik a városok között; ahol ott van, ott adhat parancsot. 12 hónap: 1241. március – 1242. március.
export const B = [44.2, 50.2, 15.2, 27.7]; export const W = 1400; export const H = 989; // a térkép kivágata és mérete
export const xy = (la, lo) => [((lo - B[2]) / (B[3] - B[2])) * W, ((B[1] - la) / (B[1] - B[0])) * H];
// a pontok a jobb koppinthatóság miatt néhány tized fokkal eltérhetnek a valós helytől; id: [név, szélesség, hosszúság, lakosság (játékérték), a Dunától nyugatra?]
const T = { ungvar: ['Ungvár', 48.62, 22.29, 4], eger: ['Eger', 47.9, 20.38, 7], varad: ['Várad', 47.07, 21.92, 9], kolozsvar: ['Kolozsvár', 46.77, 23.59, 6], gyfeher: ['Gyulafehérvár', 46.07, 23.57, 7], csanad: ['Csanád', 46.14, 20.95, 6], szeged: ['Szeged', 46.2, 20.0, 6], pest: ['Pest', 47.42, 19.5, 10], nyitra: ['Nyitra', 48.5, 18.25, 7], pozsony: ['Pozsony', 48.35, 16.95, 6],
  esztergom: ['Esztergom', 47.68, 18.55, 10, 1], feher: ['Fehérvár', 47.0, 18.4, 10, 1], gyor: ['Győr', 47.6, 17.2, 6, 1], veszprem: ['Veszprém', 46.82, 17.25, 6, 1], pecs: ['Pécs', 46.05, 18.2, 8, 1], zagrab: ['Zágráb', 45.81, 16.2, 6, 1], tenger: ['Tengerpart', 44.5, 15.75, 0, 1] };
export const TOWNS = Object.fromEntries(Object.entries(T).map(([id, [name, la, lo, pop, west]]) => { const [x, y] = xy(la, lo); return [id, { id, name, x, y, pop, west: !!west }]; }));
export const IDS = Object.keys(TOWNS); export const REAL = IDS.filter((i) => i !== 'tenger');
const R = 'ungvar-eger ungvar-varad eger-pest eger-nyitra eger-varad pest-varad pest-szeged varad-kolozsvar varad-csanad kolozsvar-gyfeher gyfeher-csanad csanad-szeged nyitra-pozsony nyitra-pest pest-esztergom pest-feher nyitra-esztergom pozsony-gyor szeged-pecs esztergom-gyor esztergom-feher gyor-veszprem feher-veszprem feher-pecs veszprem-zagrab pecs-zagrab zagrab-tenger';
export const ROADS = R.split(' ').map((s) => { const [a, b] = s.split('-'); return { a, b, len: Math.hypot(TOWNS[a].x - TOWNS[b].x, TOWNS[a].y - TOWNS[b].y), duna: TOWNS[a].west !== TOWNS[b].west }; });
export const ADJ = Object.fromEntries(IDS.map((i) => [i, ROADS.filter((r) => r.a === i || r.b === i).map((r) => ({ to: r.a === i ? r.b : r.a, len: r.len, duna: r.duna }))]));
// hágók és kapuk, ahol a seregek betörtek: [név, x, y, első város]
export const GATES = { verecke: ['Vereckei-hágó', 48.82, 23.15, 'ungvar'], radna: ['Radnai-hágó', 47.55, 24.95, 'kolozsvar'], del: ['Ojtozi-szoros', 46.05, 26.4, 'gyfeher'], morva: ['Morvaország felől', 49.2, 17.6, 'nyitra'] };
export const gateXY = (g) => xy(GATES[g][1], GATES[g][2]);

export const MONTH = 15; export const MONTHS = ['március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december', 'január', 'február'];
export const TOTAL = MONTH * 12; export const FREEZE = MONTH * 9.5;
export const COST = { palank: 10, kovar: 28, mentes: 6 };
const KING = 78; const HORDE = 43; const PILE = 14;

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
// szint: több és gyorsabb sereg; base: a királyság állandó fejlesztései (egyjátékos mód)
export function create({ seed = 1, level = 1, base = {} } = {}) {
  const lv = Math.max(1, Math.min(20, level)); const sp = 0.86 + (lv - 1) * 0.055; const waves = [];
  const add = (t, gate) => waves.push({ t, gate });
  add(14, 'verecke'); add(24, 'radna'); add(38, 'verecke'); add(52, 'del'); add(74, 'morva'); if (lv >= 2) add(32, 'radna'); if (lv >= 3) add(62, 'verecke'); if (lv >= 5) add(90, 'morva'); if (lv >= 7) add(46, 'del'); if (lv >= 10) add(100, 'verecke');
  waves.sort((a, b) => a.t - b.t);
  return { t: 0, seed, r: rng(seed * 7919 + 13), lv, sp, waves, over: null, frozen: false, gold: 34, guards: 3, safe: 0, kun: 1, kills: 0,
    king: { at: 'feher', from: null, to: null, p: 0, path: [], job: null }, hordes: [], n: 0,
    towns: Object.fromEntries(REAL.map((i) => [i, { lvl: (base[i] || 0) >= 2 ? 1 : 0, state: 'ok', pile: 6, build: null, siege: 0, rich: (base[i] || 0) >= 1 ? 1.5 : 1, mason: (base[i] || 0) >= 3, held: 0 }])), ev: [], st: { kovar: 0, palank: 0, kovarEl: 0, palankEl: 0, mentes: 0, adó: 0 } };
}
export const pos = (u) => { if (u.x0 !== undefined && u.at === null && !u.from) { const b = TOWNS[u.to]; return [u.x0 + (b.x - u.x0) * u.p, u.y0 + (b.y - u.y0) * u.p]; } if (u.at) return [TOWNS[u.at].x, TOWNS[u.at].y]; const a = TOWNS[u.from]; const b = TOWNS[u.to]; return [a.x + (b.x - a.x) * u.p, a.y + (b.y - a.y) * u.p]; };
export function route(a, b) {
  const d = { [a]: 0 }; const prev = {}; const q = new Set([a]); const done = new Set();
  while (q.size) { let u = null; for (const i of q) if (u === null || d[i] < d[u]) u = i; q.delete(u); done.add(u); if (u === b) break; for (const e of ADJ[u]) if (!done.has(e.to)) { const n = d[u] + e.len; if (d[e.to] === undefined || n < d[e.to]) { d[e.to] = n; prev[e.to] = u; q.add(e.to); } } }
  const out = []; for (let c = b; c !== a; c = prev[c]) { if (c === undefined) return []; out.unshift(c); } return out;
}
const len = (a, b) => ADJ[a].find((e) => e.to === b).len;
const ev = (g, k, id, x) => g.ev.push({ k, id, x, t: g.t });

// ---- a játékos parancsai
export function go(g, id) {
  const k = g.king; if (g.over || !TOWNS[id]) return false; if (k.job) k.job = null;
  if (k.at) { if (k.at === id) { k.path = []; return true; } k.path = route(k.at, id); const n = k.path.shift(); k.from = k.at; k.to = n; k.at = null; k.p = 0; return true; }
  // útközben: azonnal visszafordulhat, ha arra rövidebb
  const l = len(k.from, k.to); const dist = (s, path) => { let c = s; let t = 0; for (const n of path) { t += len(c, n); c = n; } return t; };
  const f = route(k.to, id); const b = route(k.from, id); const df = (1 - k.p) * l + dist(k.to, f); const db = k.p * l + dist(k.from, b);
  if (db < df) { [k.from, k.to] = [k.to, k.from]; k.p = 1 - k.p; k.path = b; } else k.path = f; return true;
}
export const price = (g, what) => COST[what] - (what === 'kovar' && g.towns[g.king.at]?.mason ? 8 : 0);
export const can = (g, what) => {
  const id = g.king.at; const t = id && g.towns[id]; if (g.over || !t || t.state !== 'ok' || g.king.job) return false; if (g.gold < price(g, what)) return false;
  if (what === 'palank') return t.lvl === 0 && !t.build; if (what === 'kovar') return t.lvl < 2 && (!t.build || t.build.lvl < 2) && !t.siege; return t.lvl < 2;
};
export function order(g, what) {
  if (!can(g, what)) return false; const id = g.king.at; const t = g.towns[id]; g.gold -= price(g, what); const long = what === 'kovar' ? (t.mason ? 3.5 : 7) : 3;
  if (what === 'mentes') { g.king.job = { what, id, left: 2.2 }; ev(g, 'ment0', id); return true; }
  t.build = { lvl: what === 'kovar' ? 2 : 1, left: long, all: long }; ev(g, 'epit', id); return true;
}
export function cumans(g) { // kun lovasok: a legközelebbi sereget feltartják
  if (g.over || g.kun < 1) return false; const [x, y] = pos(g.king); const h = g.hordes.filter((z) => !z.hold).map((z) => [Math.hypot(pos(z)[0] - x, pos(z)[1] - y), z]).sort((a, b) => a[0] - b[0])[0]; if (!h) return false; g.kun -= 1; h[1].hold = 8; ev(g, 'kun', null, pos(h[1])); return true;
}

// ---- a világ lépése
function burn(g, id) { const t = g.towns[id]; if (t.lvl === 1) g.st.palankEl += 1; if (t.lvl === 2) g.st.kovarEl += 1; t.state = 'burnt'; t.build = null; t.lvl = 0; t.pile = 0; ev(g, 'eg', id); }
function think(g, h) {
  const opts = ADJ[h.at].filter((e) => e.to !== 'tenger' && (!e.duna || g.frozen)); if (!opts.length) return; const [kx, ky] = pos(g.king); const here = Math.hypot(TOWNS[h.at].x - kx, TOWNS[h.at].y - ky); const ktown = g.king.at || g.king.to;
  let best = null; let bs = -1e9;
  for (const e of opts) { const t = g.towns[e.to]; const n = TOWNS[e.to]; let s = g.r() * 60; if (t.state === 'ok') s += 70 + n.pop * 3; if (t.lvl === 2) s -= 45; if (e.to === h.prev) s -= 70; s += (here - Math.hypot(n.x - kx, n.y - ky)) * h.hunt; if (e.to === ktown) s += 60 * h.hunt; if (g.frozen && n.west) s += 50; if (g.hordes.some((o) => o !== h && (o.to === e.to || o.at === e.to))) s -= 60; if (s > bs) { bs = s; best = e; } }
  h.prev = h.at; h.from = h.at; h.to = best.to; h.at = null; h.p = 0; h.x0 = undefined;
}
export function step(g, dt) {
  if (g.over) return g; g.t += dt; const k = g.king; if (g.safe > 0) g.safe = Math.max(0, g.safe - dt);
  if (!g.frozen && g.t >= FREEZE) { g.frozen = true; ev(g, 'fagy'); }
  while (g.waves.length && g.waves[0].t <= g.t) { const w = g.waves.shift(); const [x0, y0] = gateXY(w.gate); g.hordes.push({ id: ++g.n, at: null, from: null, to: GATES[w.gate][3], x0, y0, p: 0, siege: 0, hold: 0, hunt: g.n % 2 ? 0.8 : 0.25, prev: null }); ev(g, 'jon', GATES[w.gate][3], w.gate); }
  // király
  if (k.job) { k.job.left -= dt; if (k.job.left <= 0) { const t = g.towns[k.job.id]; if (t.state === 'ok') { t.state = 'safe'; t.build = null; t.pile = 0; g.st.mentes += 1; ev(g, 'ment', k.job.id); } k.job = null; } }
  if (!k.at) {
    let m = KING * dt; while (m > 0 && !k.at) { const l = len(k.from, k.to); const rest = (1 - k.p) * l; if (m < rest) { k.p += m / l; m = 0; } else { m -= rest; const here = k.to; if (k.path.length) { k.from = here; k.to = k.path.shift(); k.p = 0; } else { k.at = here; k.from = null; k.to = null; k.p = 0; } collect(g, here); } }
  }
  // városok
  for (const id of REAL) { const t = g.towns[id]; if (t.state !== 'ok') continue; if (!t.siege) t.pile = Math.min(PILE * t.rich, t.pile + dt * 0.36 * t.rich);
    if (t.build && !t.siege) { t.build.left -= dt; if (t.build.left <= 0) { t.lvl = t.build.lvl; g.st[t.lvl === 2 ? 'kovar' : 'palank'] += 1; t.build = null; ev(g, t.lvl === 2 ? 'kovar' : 'palank', id); } } t.siege = 0; }
  if (k.at) collect(g, k.at);
  // seregek
  for (const h of g.hordes) {
    if (h.hold > 0) { h.hold = Math.max(0, h.hold - dt); continue; }
    if (h.at) { const t = g.towns[h.at];
      if (t.state === 'ok') { t.siege += 1; h.siege += dt; const need = [2.2, 8, 9][t.lvl]; if (h.siege >= need) { h.siege = 0; if (t.lvl === 2) { t.held += 1; ev(g, 'all', h.at); think(g, h); } else { burn(g, h.at); } } } else { h.siege += dt; if (h.siege > 1) { h.siege = 0; think(g, h); } } }
    else { const l = h.x0 !== undefined ? Math.hypot(TOWNS[h.to].x - h.x0, TOWNS[h.to].y - h.y0) : len(h.from, h.to); h.p += (HORDE * g.sp * dt) / l; if (h.p >= 1) { h.at = h.to; h.from = null; h.to = null; h.p = 0; h.siege = 0; h.x0 = undefined; } }
  }
  // találkozás a királlyal
  if (g.safe <= 0) { const t = k.at && g.towns[k.at]; const inside = k.at === 'tenger' || (t && t.state === 'ok' && t.lvl === 2);
    if (!inside) { const [x, y] = pos(k); for (const h of g.hordes) { const [hx, hy] = pos(h); if (!h.hold && Math.hypot(hx - x, hy - y) < 26) { g.guards -= 1; g.safe = 4.5; k.job = null; if (g.guards <= 0) { g.over = 'elfogtak'; ev(g, 'veg'); } else ev(g, 'talal', null, [x, y]); break; } } } }
  if (!g.over && g.t >= TOTAL) { g.over = 'tavasz'; ev(g, 'tavasz'); }
  return g;
}
function collect(g, id) { const t = g.towns[id]; if (!t || t.state !== 'ok' || t.pile < 1) return; const n = Math.floor(t.pile); if (g.king.at === id && n < 3) return; t.pile -= n; g.gold = Math.min(199, g.gold + n); g.st.adó += n; ev(g, 'arany', id, n); }
const ALL = REAL.reduce((a, i) => a + TOWNS[i].pop, 0);
// megmentett lakosság százalékban: álló város mind, kimenekített 60%, felégetett 15%
export function saved(g) { return Math.round((REAL.reduce((a, i) => a + TOWNS[i].pop * { ok: 1, safe: 0.6, burnt: 0.15 }[g.towns[i].state], 0) / ALL) * 100); }
export function result(g) { const s = saved(g); const won = g.over === 'tavasz'; const stars = !won ? 0 : s >= 65 ? 3 : s >= 50 ? 2 : s >= 30 ? 1 : 0;
  return { saved: s, won, stars, score: Math.round((won ? s * 10 + g.guards * 40 + Math.min(100, g.gold) : s * 5) * (1 + (g.lv - 1) * 0.1)), stones: Math.round((won ? 10 : 4) + s / 10 + stars * 4), month: Math.min(11, Math.floor(g.t / MONTH)), ...g.st }; }
