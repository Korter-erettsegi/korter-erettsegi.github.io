// Birodalom 2 – izometrikus térkép: generálás, vetítés, találat-ellenőrzés, szabályok. A rajz a taj.js-ben van.
import { RULES } from './data.js';

const SP = { half: 102, hw: 155.5 };   // egy mező fél magassága és fél szélessége 1-es nagyításnál

// ---------- determinisztikus véletlen ----------
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}

const at = (cells, N, x, y) => (x >= 0 && y >= 0 && x < N && y < N ? cells[y * N + x] : null);
export const neigh = (cells, N, x, y) => [at(cells, N, x + 1, y), at(cells, N, x - 1, y), at(cells, N, x, y + 1), at(cells, N, x, y - 1)].filter(Boolean);

// ---------- térkép generálása ----------
export function generate(kind, seed, N) {
  const r = rng(seed);
  const cells = Array.from({ length: N * N }, (_, i) => ({ x: i % N, y: Math.floor(i / N), t: 'fu' }));
  const set = (x, y, t) => { const c = at(cells, N, x, y); if (c) c.t = t; };
  const blob = (cx, cy, rad, t, keep = []) => {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y += 1) for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x += 1) {
      const c = at(cells, N, x, y);
      if (c && !keep.includes(c.t) && Math.hypot(x - cx, y - cy) <= rad - r() * 0.9) c.t = t;
    }
  };
  const river = (x0, wiggle = 0.35) => {
    let x = x0; const path = [];
    for (let y = 0; y < N; y += 1) {
      path.push([x, y]);
      if (r() < wiggle && y < N - 1) { const dx = r() < 0.5 ? -1 : 1; const nx = Math.max(2, Math.min(N - 3, x + dx)); if (nx !== x) { path.push([nx, y]); x = nx; } }
    }
    path.forEach(([px, py], i) => {
      const c = at(cells, N, px, py); c.t = 'viz';
      const nxt = path[i + 1] || [px, py + 1]; c.flow = [nxt[0] - px, nxt[1] - py];
    });
    return path;
  };
  if (kind === 'river') {
    const path = river(Math.floor(N * 0.42));
    for (const [px, py] of path) {
      for (const [dx, dy] of [[-1, 0], [-2, 0], [0, -1], [0, 1], [-1, 1], [-1, -1]]) { const c = at(cells, N, px + dx, py + dy); if (c && c.t === 'fu') c.t = 'arter'; }
      const hb = at(cells, N, px + 1, py); const hb2 = at(cells, N, px + 2, py);
      if (py > N * 0.15 && py < N * 0.6) { if (hb && hb.t === 'fu') hb.t = 'magaspart'; if (hb2 && hb2.t === 'fu' && r() < 0.6) hb2.t = 'magaspart'; }
    }
    const bend = path[Math.floor(path.length * 0.7)]; set(bend[0] - 1, bend[1], 'homok');
    blob(N - 3, 2, 2.6, 'erdo', ['viz', 'arter']); blob(2, N - 3, 2.4, 'erdo', ['viz', 'arter']); blob(N - 3, N - 3, 2.2, 'szikla', ['viz', 'arter']);
    set(N - 2, N - 2, 'hegy'); blob(Math.floor(N * 0.8), Math.floor(N * 0.45), 1.6, 'domb', ['viz', 'arter', 'magaspart']);
  } else if (kind === 'maja') {
    blob(2, 2, 3, 'dzsungel'); blob(N - 3, N - 4, 3.5, 'dzsungel'); blob(N - 4, 3, 2.2, 'dzsungel'); blob(3, N - 3, 2.4, 'dzsungel');
    blob(Math.floor(N / 2) + 3, Math.floor(N / 2) - 3, 1.4, 'szikla'); set(Math.floor(N / 2) - 4, Math.floor(N / 2) + 2, 'to');
    blob(Math.floor(N / 2), Math.floor(N / 2) + 5, 1.2, 'szikla');
  } else if (kind === 'andok') {
    for (const c of cells) { const d = c.x + c.y; c.t = d < N * 0.55 ? 'hegy' : d < N * 0.95 ? 'andok' : 'fu'; if (c.t === 'hegy' && r() < 0.35) c.t = 'andok'; }
    let x = Math.floor(N * 0.7); for (let y = N - 1; y >= Math.floor(N * 0.45); y -= 1) { const c = at(cells, N, x, y); c.t = 'viz'; c.flow = [0, 1]; if (r() < 0.3 && x > N * 0.5) { x -= 1; const c2 = at(cells, N, x, y); c2.t = 'viz'; c2.flow = [1, 0]; } }
  } else if (kind === 'to') {
    const cx = N / 2 - 0.5; const cy = N / 2 - 0.5;
    for (const c of cells) { const d = Math.hypot(c.x - cx, c.y - cy); if (d < N * 0.42) c.t = 'to'; }
    blob(Math.round(cx), Math.round(cy), 2.6, 'fu'); blob(1, 1, 2, 'hegy'); blob(N - 2, 1, 1.6, 'domb'); blob(1, N - 2, 1.6, 'erdo');
  }
  return cells;
}

// ---------- vetítés ----------
export function makeView(N, w, h, zoom = 1) {
  const s = Math.min(w / (N * SP.hw * 2.05), h / ((N + 3) * SP.half * 2)) * zoom;
  return { N, s, hw: SP.hw * s, hh: SP.half * s, ox: w / 2, oy: SP.half * s * 2.2, w, h, panX: 0, panY: 0 };
}
export const toScreen = (v, x, y) => [v.ox + v.panX + (x - y) * v.hw, v.oy + v.panY + (x + y) * v.hh];
export function toCell(v, sx, sy) {
  const dx = (sx - v.ox - v.panX) / v.hw; const dy = (sy - v.oy - v.panY) / v.hh;
  const x = Math.round((dx + dy) / 2); const y = Math.round((dy - dx) / 2);
  return x >= 0 && y >= 0 && x < v.N && y < v.N ? [x, y] : null;
}
// a nézet nem csúszhat le a tájról
export function tart(v) {
  const fx = (v.N + 1.5) * v.hw; const fy = (v.N + 1) * v.hh; const kx = v.ox + v.panX; const ky = v.oy + v.panY + (v.N - 1) * v.hh;   // a táj közepe a képernyőn
  const lim = (k, f, m) => (f * 2 <= m ? m / 2 : Math.min(f, Math.max(m - f, k)));
  return { ...v, panX: lim(kx, fx, v.w) - v.ox, panY: lim(ky, fy, v.h) - v.oy - (v.N - 1) * v.hh };
}

// lerakhatóság: szabály + foglaltság
export function canPlace(st, x, y, b) {
  const c = at(st.cells, st.N, x, y); if (!c) return { ok: false, why: 'A térképen kívül.' };
  if (c.b) return { ok: false, why: 'Ez a mező már foglalt.' };
  if (c.road && !b.road) return { ok: false, why: 'Itt út halad – előbb bontsd el.' };
  const rule = RULES[b.rule];
  const ok = rule.test(c, neigh(st.cells, st.N, x, y));
  return { ok, why: ok ? '' : `Ez az épület ${rule.text} kerülhet.` };
}
export { at };
