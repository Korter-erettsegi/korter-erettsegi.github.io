// Birodalom 2 – izometrikus, rétegezett térkép: generálás, rajzolás (canvas 2D), találat-ellenőrzés.
// A csempe- és épületsprite-ok a grafikai atlaszokból kivágott képek; a víz (folyó, tó) csempéi eljárással rajzolódnak,
// így a partok és a folyószakaszok minden irányban hézagmentesen csatlakoznak.
import { TERRAIN, RULES, spr, G } from './data.js';

// a csempesprite-ok mért geometriája (320 px széles kép): a tetőlap felső csúcsa y≈6, oldalcsúcsai y≈108, talpa y≈238
const SP = { w: 320, top: 6, half: 102, hw: 155.5, foot: 238 };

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

// ---------- képek ----------
const IMG = {};
export function img(path) {
  if (!IMG[path]) { const i = new Image(); i.decoding = 'async'; i.src = spr(path); IMG[path] = i; }
  return IMG[path];
}
let MAN = null;
export async function loadManifest() {
  if (!MAN) MAN = await fetch(`${G}manifest.json`).then((r) => r.json()).catch(() => ({ atlases: {} }));
  return MAN;
}
const anchorOf = (path, im) => {
  const [a, n] = path.split('/'); const it = MAN?.atlases?.[a]?.items?.[n];
  return it ? it.anchor : [im.naturalWidth / 2, im.naturalHeight - 4];
};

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
const diamond = (ctx, v, cx, cy, lift = 0) => {
  ctx.beginPath(); ctx.moveTo(cx, cy - v.hh - lift); ctx.lineTo(cx + v.hw, cy - lift); ctx.lineTo(cx, cy + v.hh - lift); ctx.lineTo(cx - v.hw, cy - lift); ctx.closePath();
};

let WATER = null;
function waterPattern(ctx) {
  if (!WATER) { WATER = new Image(); WATER.src = `${G}terep/viz_textura.webp`; }
  return WATER.complete && WATER.naturalWidth ? ctx.createPattern(WATER, 'repeat') : null;
}
function drawWater(ctx, v, cx, cy, c, t, lake, cells, N) {
  const th = 28 * v.s; const drop = 9 * v.s;
  // oldallapok: a meder földje
  ctx.fillStyle = '#6b5236';
  ctx.beginPath(); ctx.moveTo(cx - v.hw, cy); ctx.lineTo(cx, cy + v.hh); ctx.lineTo(cx, cy + v.hh + th); ctx.lineTo(cx - v.hw, cy + th); ctx.fill();
  ctx.fillStyle = '#563f28';
  ctx.beginPath(); ctx.moveTo(cx + v.hw, cy); ctx.lineTo(cx, cy + v.hh); ctx.lineTo(cx, cy + v.hh + th); ctx.lineTo(cx + v.hw, cy + th); ctx.fill();
  ctx.save();
  diamond(ctx, v, cx, cy + drop); ctx.clip();
  const pat = waterPattern(ctx);
  if (pat) {
    // a minta a folyásirányban úszik (csökkentett mozgásnál áll); izometrikusan lapítva
    const [fx, fy] = c.flow || [0.4, 0.25];
    const sp = lake ? 0.004 : 0.018;
    const ox = ((fx - fy) * t * sp) % 512; const oy = ((fx + fy) * t * sp * 0.5) % 256;
    pat.setTransform(new DOMMatrix().translateSelf(ox, oy).scaleSelf(v.s * 1.6, v.s * 0.8));
    ctx.fillStyle = pat;
  } else ctx.fillStyle = '#3f97b4';
  ctx.fillRect(cx - v.hw, cy - v.hh, v.hw * 2, v.hh * 2 + drop * 2);
  // part menti sekély sáv és árnyék a szárazföld felőli éleken
  const land = (dx, dy) => { const n = at(cells, N, c.x + dx, c.y + dy); return n && !TERRAIN[n.t]?.water; };
  const edges = [[0, -1, [cx, cy - v.hh + drop], [cx + v.hw, cy + drop]], [-1, 0, [cx - v.hw, cy + drop], [cx, cy - v.hh + drop]],
    [1, 0, [cx + v.hw, cy + drop], [cx, cy + v.hh + drop]], [0, 1, [cx, cy + v.hh + drop], [cx - v.hw, cy + drop]]];
  ctx.lineCap = 'round';
  for (const [dx, dy, p1, p2] of edges) {
    if (!land(dx, dy)) continue;
    ctx.strokeStyle = 'rgba(120,200,190,.55)'; ctx.lineWidth = v.hh * 0.34;
    ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,30,20,.35)'; ctx.lineWidth = v.hh * 0.1;
    ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.stroke();
  }
  ctx.restore();
}

function drawSprite(ctx, v, path, cx, cy, alpha = 1, grow = 1, flip = false) {
  const im = img(path); if (!im.complete || !im.naturalWidth) return false;
  const [ax, ay] = anchorOf(path, im);
  const k = v.s * grow * (320 / im.naturalWidth > 1.01 ? 320 / im.naturalWidth : 1);
  // talppont: a csempe tetőlapjának közepétől (cx, cy) a talajréteg aljáig
  const footY = cy + (SP.foot - SP.top - SP.half) * v.s;
  ctx.globalAlpha = alpha;
  if (flip) { ctx.save(); ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.drawImage(im, -(im.naturalWidth - ax) * k, footY - ay * k, im.naturalWidth * k, im.naturalHeight * k); ctx.restore(); }
  else ctx.drawImage(im, cx - ax * k, footY - ay * k, im.naturalWidth * k, im.naturalHeight * k);
  ctx.globalAlpha = 1;
  return true;
}

// ---------- teljes kép ----------
export function draw(ctx, v, st, opts) {
  const { cells, N } = st; const { t = 0, hover, preview, catalog, living, night = 0, anim = {}, flooded = new Set() } = opts;
  ctx.clearRect(0, 0, v.w, v.h);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const order = [];
  for (let d = 0; d < 2 * N - 1; d += 1) for (let x = Math.max(0, d - N + 1); x <= Math.min(d, N - 1); x += 1) order.push(cells[(d - x) * N + x]);
  const vis = (cx, cy) => !(cx < -v.hw * 2 || cx > v.w + v.hw * 2 || cy < -v.hh * 6 || cy > v.h + v.hh * 4);
  // 1. réteg: a talaj (lapos csempék, víz, utak) – így a később rajzolt alakok lába sosem kerül csempe alá
  const TALL = { erdo: 1, hegy: 1, dzsungel: 1 };
  for (const c of order) {
    const [cx, cy] = toScreen(v, c.x, c.y); if (!vis(cx, cy)) continue;
    const T = TERRAIN[c.t] || TERRAIN.fu;
    if (T.water) { drawWater(ctx, v, cx, cy, c, t, T.lake, cells, N); continue; }
    const base = TALL[c.t] ? (c.t === 'hegy' ? 'terep/szikla' : 'terep/fu') : T.img;
    drawSprite(ctx, v, base, cx, cy, 1, 1, ((c.x * 7 + c.y * 13) % 3) === 0);
    if (T.tint) { diamond(ctx, v, cx, cy); ctx.fillStyle = T.tint; ctx.fill(); }
    if (c.road) {
      ctx.save(); diamond(ctx, v, cx, cy); ctx.clip(); ctx.strokeStyle = 'rgba(150,118,74,.85)'; ctx.lineWidth = v.hh * 0.42; ctx.lineCap = 'round';
      const ns = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const n = at(cells, N, c.x + dx, c.y + dy); return n && (n.road || n.b); });
      if (!ns.length) { ctx.beginPath(); ctx.arc(cx, cy, v.hh * 0.2, 0, 7); ctx.stroke(); }
      for (const [dx, dy] of ns) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (dx - dy) * v.hw / 2, cy + (dx + dy) * v.hh / 2); ctx.stroke(); }
      ctx.restore();
    }
  }
  // 2. réteg: magas tárgyak (erdő, hegy, épületek) és lakók, a talppontjuk mélysége szerint rendezve
  const objs = [];
  for (const c of order) {
    if (TALL[c.t] && !c.b) objs.push({ d: c.x + c.y, k: 0, c, img: TERRAIN[c.t].img });
    if (c.b && catalog[c.b]) objs.push({ d: c.x + c.y, k: 1, c, img: catalog[c.b].img, b: true });
  }
  for (const p of living || []) objs.push({ d: p.x + p.y, k: 2, p });
  objs.sort((a, b) => a.d - b.d || a.k - b.k);
  for (const o of objs) {
    if (o.p) {
      const [px, py] = toScreen(v, o.p.x, o.p.y); if (!vis(px, py)) continue;
      const im = img(`lakok/${o.p.sprite}`);
      if (im.complete && im.naturalWidth) {
        const k = (v.hh * 1.7) / im.naturalHeight; const w = im.naturalWidth * k;
        ctx.save(); if (o.p.dir < 0) { ctx.translate(px, 0); ctx.scale(-1, 1); ctx.translate(-px, 0); }
        ctx.drawImage(im, px - w / 2, py - im.naturalHeight * k * 0.96, w, im.naturalHeight * k); ctx.restore();
      }
      continue;
    }
    const { c } = o; const [cx, cy] = toScreen(v, c.x, c.y); if (!vis(cx, cy)) continue;
    let alpha = 1; let grow = 1;
    if (o.b) { const a = anim[`${c.x},${c.y}`]; if (a) { const q = Math.min(1, (t - a) / 700); alpha = q; grow = 0.6 + 0.4 * q; } }
    drawSprite(ctx, v, o.img, cx, cy, alpha, grow);
    if (o.b && flooded.has(`${c.x},${c.y}`)) { diamond(ctx, v, cx, cy); ctx.fillStyle = 'rgba(60,130,200,.35)'; ctx.fill(); }
  }
  // kijelölés és lerakási előnézet
  if (hover) {
    const [cx, cy] = toScreen(v, hover[0], hover[1]);
    if (preview) {
      diamond(ctx, v, cx, cy); ctx.fillStyle = preview.ok ? 'rgba(40,180,110,.35)' : 'rgba(210,60,50,.35)'; ctx.fill();
      drawSprite(ctx, v, preview.img, cx, cy, 0.62);
    }
    diamond(ctx, v, cx, cy); ctx.lineWidth = 2.5; ctx.strokeStyle = preview ? (preview.ok ? '#2fd08a' : '#ff6b5b') : '#f3d27a'; ctx.stroke();
  }
  if (night > 0) { ctx.fillStyle = `rgba(18,24,58,${night})`; ctx.fillRect(0, 0, v.w, v.h); }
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
