// A csarnok, amelyben a korszak képe lóg: oszlopsor, árkádok, ablakok, padló, keret, kordon. Minden eljárással készül,
// letöltendő modell és textúra nélkül. Egység: a festmény magassága = 1; a festmény a z = 0 síkban, közepe az origó.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ASPECT } from './plan.js';

export const FLOOR = -1.05; const CEIL = 2.25; const COLX = 2.15; const WALLX = 3.5; const BAY = 2.1; const N = 7; const Z0 = 0.75; const FAR = Z0 + BAY * N;

// arch: egyenes | felkor | csucs | sima;  col: hornyolt | kerek | koteg | vas | pillér
export const STYLES = {
  antik: { col: 'hornyolt', arch: 'egyenes', stone: 0xe9dcc4, wall: 0x4a6396, floor: [0xd9c9aa, 0x8d7450], light: 0xffd9a0, win: 0xffdfae, gold: 0xc79a4b, air: 0x1a1410 },
  gotikus: { col: 'koteg', arch: 'csucs', stone: 0x9d9384, wall: 0x3d4c80, floor: [0x7d7468, 0x57504a], light: 0xffc27a, win: 0x7fa2ff, gold: 0xb98a3e, air: 0x0d1018 },
  roman: { col: 'kerek', arch: 'felkor', stone: 0xa89880, wall: 0x6b5a48, floor: [0x8c7a64, 0x64543f], light: 0xffb868, win: 0xffd9a8, gold: 0xb98a3e, air: 0x150f0a },
  reneszansz: { col: 'kerek', arch: 'felkor', stone: 0xd8c7a8, wall: 0x3d568c, floor: [0xb29a78, 0x6f4a34], light: 0xffcf92, win: 0xffe3ba, gold: 0xc79a4b, air: 0x15110f },
  var: { col: 'pillér', arch: 'felkor', stone: 0x8f8372, wall: 0x54483c, floor: [0x7a6c5a, 0x574a3c], light: 0xffb060, win: 0xcfe0ff, gold: 0xa87c38, air: 0x120e0b },
  vasszerkezet: { col: 'vas', arch: 'felkor', stone: 0x64787a, wall: 0x35506f, floor: [0x8a7d6c, 0x4d4338], light: 0xffd49a, win: 0xd6ecff, gold: 0xc08c3c, air: 0x0f1316 },
  klasszicista: { col: 'hornyolt', arch: 'egyenes', stone: 0xe4dccb, wall: 0x5a2a28, floor: [0x9a6a3e, 0x74492a], light: 0xffd7a0, win: 0xfff0d2, gold: 0xc79a4b, air: 0x17100c },
  csendes: { col: 'pillér', arch: 'sima', stone: 0x9a9b9e, wall: 0x545a66, floor: [0x55565a, 0x4b4c50], light: 0xe6e2da, win: 0x9fb0c4, gold: 0x4a4744, air: 0x0b0c0f, quiet: true },
  beton: { col: 'pillér', arch: 'sima', stone: 0x9a9c9c, wall: 0x2c4048, floor: [0x7e8384, 0x6d7274], light: 0xfff0d8, win: 0xbfe0ea, gold: 0x9a7b45, air: 0x0d1113 },
  modern: { col: 'karcsu', arch: 'sima', stone: 0xe8ecef, wall: 0x1d3a63, floor: [0xb9c2ca, 0xaeb8c1], light: 0xffffff, win: 0xaad4ff, gold: 0xb59a62, air: 0x0c131c },
};

let noise = null;
function noiseMap() { // egyetlen, ismétlődő kőrajzolat: minden anyag ezt kapja, más színnel
  if (noise) return noise;
  const S = 256; const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); const im = x.createImageData(S, S);
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const L = [4, 8, 16, 32, 64].map((p) => ({ p, g: Float32Array.from({ length: p * p }, rnd) }));
  const at = ({ p, g }, u, v) => { const a = u * p; const b = v * p; const i = Math.floor(a); const k = Math.floor(b); const f = (q) => q * q * (3 - 2 * q); const s = f(a - i); const t = f(b - k); const G = (m, n) => g[((n % p) * p) + (m % p)]; return (G(i, k) * (1 - s) + G(i + 1, k) * s) * (1 - t) + (G(i, k + 1) * (1 - s) + G(i + 1, k + 1) * s) * t; };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let v = 0; let a = 0.5; for (const l of L) { v += a * at(l, i / S, j / S); a *= 0.55; }
    const vein = Math.pow(1 - Math.abs(2 * at(L[1], i / S, j / S) - 1 + (v - 0.5) * 0.7), 14);
    const q = 255 * Math.min(1, 0.66 + 0.42 * v - 0.05 * Math.max(0, vein)); im.data.set([q, q, q, 255], (j * S + i) * 4);
  }
  x.putImageData(im, 0, 0);
  noise = new THREE.CanvasTexture(c); noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.colorSpace = THREE.SRGBColorSpace; noise.anisotropy = 4;
  return noise;
}
function floorMap([a, b], quiet) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = hex((i + j) % 2 ? a : b); x.fillRect(i * 256, j * 256, 256, 256); }
  x.globalCompositeOperation = 'multiply'; x.drawImage(noiseMap().image, 0, 0, 512, 512); x.globalCompositeOperation = 'source-over';
  x.strokeStyle = quiet ? 'rgb(0 0 0 / .25)' : 'rgb(0 0 0 / .45)'; x.lineWidth = 3; for (const q of [0, 256, 512]) { x.beginPath(); x.moveTo(q, 0); x.lineTo(q, 512); x.moveTo(0, q); x.lineTo(512, q); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const box = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed();
const lathe = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg).toNonIndexed();
const cyl = (r, y0, y1, x, z, seg = 14) => new THREE.CylinderGeometry(r, r, y1 - y0, seg, 1, true).translate(x, (y0 + y1) / 2, z).toNonIndexed();
const SPRING = 0.95; // az ívek vállmagassága

function columnGeo(kind, top) {
  const y0 = FLOOR; const r = 0.17; const g = [];
  if (kind === 'pillér' || kind === 'karcsu') {
    const w = kind === 'karcsu' ? 0.07 : 0.21;
    g.push(box(-w, w, y0, top, -w * (kind === 'karcsu' ? 3 : 1), w * (kind === 'karcsu' ? 3 : 1)));
    if (kind === 'pillér') g.push(box(-w - 0.05, w + 0.05, y0, y0 + 0.16, -w - 0.05, w + 0.05), box(-w - 0.04, w + 0.04, top - 0.1, top, -w - 0.04, w + 0.04));
    return mergeGeometries(g);
  }
  g.push(box(-0.29, 0.29, y0, y0 + 0.12, -0.29, 0.29), box(-0.28, 0.28, top - 0.07, top, -0.28, 0.28));
  g.push(lathe([[0.27, y0 + 0.12], [0.285, y0 + 0.16], [0.27, y0 + 0.2], [0.21, y0 + 0.23], [0.235, y0 + 0.27], [0.19, y0 + 0.3]]));
  if (kind === 'koteg') { g.push(cyl(0.13, y0 + 0.2, top - 0.2, 0, 0)); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.push(cyl(0.05, y0 + 0.2, top - 0.15, Math.cos(a) * 0.15, Math.sin(a) * 0.15, 10)); } } else if (kind === 'vas') {
    g.push(cyl(0.085, y0 + 0.2, top - 0.2, 0, 0, 18)); for (const q of [0.35, 0.62]) { const y = y0 + (top - y0) * q; g.push(lathe([[0.085, y - 0.05], [0.13, y - 0.02], [0.13, y + 0.02], [0.085, y + 0.05]])); }
  } else {
    const fl = kind === 'hornyolt'; const seg = fl ? 80 : 28; const s = new THREE.CylinderGeometry(r * 0.86, r, top - 0.27 - (y0 + 0.28), seg, 1, true); const p = s.attributes.position;
    if (fl) for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const m = 1 - 0.09 * (0.5 - 0.5 * Math.cos(a * 20)); p.setX(i, p.getX(i) * m); p.setZ(i, p.getZ(i) * m); }
    s.computeVertexNormals(); g.push(s.translate(0, (top - 0.27 + y0 + 0.28) / 2, 0).toNonIndexed());
  }
  const n = kind === 'vas' ? 0.09 : r * 0.87;
  g.push(lathe([[n, top - 0.29], [n + 0.03, top - 0.27], [n, top - 0.25], [n + 0.03, top - 0.18], [0.26, top - 0.07]]));
  return mergeGeometries(g);
}
function archOutline(path, kind, half, spring) { // egy nyílás felső íve balról jobbra
  if (kind === 'felkor') path.absarc(0, spring, half, Math.PI, 0, true);
  else if (kind === 'csucs') { const R = half * 1.9; const c = R - half; const a = Math.acos(c / R); path.absarc(c, spring, R, Math.PI, Math.PI - a, true); path.absarc(-c, spring, R, a, 0, true); } else path.lineTo(half, spring);
}
function arcadeGeo(kind) { // a fal az oszlopok fölött, egy mezőnyi nyílással
  const h = BAY / 2; const half = h - 0.2; const sp = kind === 'egyenes' || kind === 'sima' ? 1.5 : SPRING;
  const s = new THREE.Shape(); s.moveTo(-h, sp); s.lineTo(-half, sp); archOutline(s, kind, half, sp); s.lineTo(h, sp); s.lineTo(h, CEIL); s.lineTo(-h, CEIL); s.closePath();
  const g = [new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false, curveSegments: 18 }).translate(0, 0, -0.2)];
  const line = (y, d, t) => g.push(box(-h, h, y, y + t, -0.2 - d, 0.2 + d));
  if (kind !== 'sima') { line(1.98, 0.05, 0.07); line(2.05, 0.1, 0.06); } if (kind === 'egyenes') { line(1.62, 0.03, 0.03); for (let k = 0; k < 14; k++) g.push(box(-h + k * 0.15, -h + k * 0.15 + 0.08, 1.9, 1.98, -0.27, 0.27)); }
  return mergeGeometries(g.map((q) => { q.deleteAttribute('uv'); return q; }));
}
function windowGeo(kind) {
  const half = 0.42; const s = new THREE.Shape(); const y = 0.7; s.moveTo(-half, -0.45); s.lineTo(-half, y); archOutline(s, kind, half, y); s.lineTo(half, -0.45); s.closePath(); const g = new THREE.ShapeGeometry(s, 16); const p = g.attributes.position; for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, 0.5, (p.getY(i) + 0.45) / 1.75); return g;
}
const boxUv = (g, k = 0.55) => { // a kőrajzolat három irányból vetítve, a pont helye szerint
  const p = g.attributes.position; const n = g.attributes.normal; const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)); const ay = Math.abs(n.getY(i)); const az = Math.abs(n.getZ(i)); const [a, b] = ax > ay && ax > az ? [p.getZ(i), p.getY(i)] : ay > az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)]; uv[i * 2] = a * k; uv[i * 2 + 1] = b * k; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
};

export function buildGallery(styleName) {
  const st = STYLES[styleName]; const own = []; const keep = (o) => { own.push(o); return o; };
  const std = (color, o = {}) => keep(new THREE.MeshStandardMaterial({ color, map: noiseMap(), roughness: 0.8, ...o }));
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const add = (g, m) => { const q = new THREE.Mesh(keep(g), m); body.add(q); return q; };
  const inst = (g, m, list) => { const q = new THREE.InstancedMesh(keep(g), m, list.length); list.forEach((x, i) => q.setMatrixAt(i, x)); q.frustumCulled = false; body.add(q); return q; };
  const M = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  const stone = std(st.stone, st.col === 'vas' ? { roughness: 0.45, metalness: 0.55 } : { roughness: 0.7 });
  const wall = std(st.wall, { roughness: 0.92 });
  const gold = std(st.gold, st.quiet ? { roughness: 0.6 } : { roughness: 0.38, metalness: 0.75, emissive: st.gold, emissiveIntensity: 0.12 });
  const wc = document.createElement('canvas'); wc.width = 8; wc.height = 128; const wx = wc.getContext('2d'); const wg = wx.createLinearGradient(0, 0, 0, 128); wg.addColorStop(0, '#fff'); wg.addColorStop(0.55, '#b9b9b9'); wg.addColorStop(1, '#5a5a5a'); wx.fillStyle = wg; wx.fillRect(0, 0, 8, 128);
  const sky = keep(new THREE.CanvasTexture(wc)); sky.colorSpace = THREE.SRGBColorSpace;
  const glow = keep(new THREE.MeshBasicMaterial({ map: sky, color: new THREE.Color(st.win).multiplyScalar(st.quiet ? 0.4 : 1.15), side: THREE.DoubleSide }));

  // a kép fala, a képnek hagyott nyílással
  const hw = ASPECT / 2; const hh = 0.5;
  add(boxUv(mergeGeometries([box(-WALLX, -hw, FLOOR, CEIL, -0.12, 0), box(hw, WALLX, FLOOR, CEIL, -0.12, 0), box(-hw, hw, hh, CEIL, -0.12, 0), box(-hw, hw, FLOOR, -hh, -0.12, 0)])), wall);
  add(boxUv(mergeGeometries([box(-WALLX, WALLX, FLOOR, FLOOR + 0.17, 0, 0.05), box(-WALLX, WALLX, 1.5, 1.56, 0, 0.09), box(-WALLX, WALLX, 1.56, 1.62, 0, 0.14)])), stone);
  // a keret
  const F = []; const ring = (a, b, d) => F.push(box(-hw - b, -hw - a, -hh - b, hh + b, 0, d), box(hw + a, hw + b, -hh - b, hh + b, 0, d), box(-hw - a, hw + a, hh + a, hh + b, 0, d), box(-hw - a, hw + a, -hh - b, -hh - a, 0, d));
  if (st.quiet || st.col === 'karcsu') ring(0, 0.03, 0.04); else { ring(0, 0.02, 0.035); ring(0.02, 0.055, 0.06); ring(0.055, 0.085, 0.1); }
  add(boxUv(mergeGeometries(F), 2), gold);

  // oldalak: oszlopok, árkádok, külső fal ablakokkal
  const top = st.arch === 'egyenes' || st.arch === 'sima' ? 1.5 : SPRING;
  const cols = []; const bays = []; const wins = [];
  for (const s of [-1, 1]) for (let i = 0; i <= N; i++) { cols.push(M(s * COLX, 0, Z0 + i * BAY)); if (i < N) { bays.push(M(s * COLX, 0, Z0 + (i + 0.5) * BAY, Math.PI / 2)); wins.push(M(s * (WALLX - 0.01), 0, Z0 + (i + 0.5) * BAY, Math.PI / 2)); } }
  inst(boxUv(columnGeo(st.col, top), 0.9), stone, cols); inst(boxUv(arcadeGeo(st.arch)), stone, bays); inst(windowGeo(st.arch), glow, wins);
  // ablakosztás
  inst(mergeGeometries([box(-0.015, 0.015, -0.45, { felkor: 1.12, csucs: 1.36 }[st.arch] ?? 0.7, -0.03, 0.03), ...[-0.1, 0.25, 0.6].map((y) => box(-0.42, 0.42, y, y + 0.025, -0.03, 0.03))]), stone, wins);
  add(boxUv(mergeGeometries([box(-WALLX - 0.1, -WALLX, FLOOR, CEIL, 0, FAR), box(WALLX, WALLX + 0.1, FLOOR, CEIL, 0, FAR)])), wall);
  add(boxUv(mergeGeometries([box(-WALLX, WALLX, CEIL, CEIL + 0.1, 0, FAR), ...Array.from({ length: N + 1 }, (_, i) => box(-COLX, COLX, CEIL - 0.14, CEIL, Z0 + i * BAY - 0.09, Z0 + i * BAY + 0.09))])), st.col === 'vas' ? stone : wall);

  // kordon a kép előtt
  const zR = 2.3; const posts = [-1.35, -0.45, 0.45, 1.35]; const P = [];
  for (const x of posts) P.push(lathe([[0, 0], [0.085, 0], [0.085, 0.015], [0.015, 0.03], [0.015, 0.4], [0.032, 0.42], [0, 0.46]], 16).translate(x, FLOOR, zR));
  add(mergeGeometries(P), gold);
  const rope = std(st.quiet ? 0x23252a : 0x6b141c, { roughness: 0.95 });
  add(mergeGeometries(posts.slice(1).map((x, i) => { const a = posts[i]; const y = FLOOR + 0.4; return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(a, y, zR), new THREE.Vector3((a + x) / 2, y - 0.2, zR), new THREE.Vector3(x, y, zR)), 14, 0.014, 6).toNonIndexed(); })), rope);

  // tükörkép: a csarnok fejjel lefelé a félig áttetsző padló alatt
  const mirror = body.clone(); mirror.scale.y = -1; mirror.position.y = 2 * FLOOR; root.add(mirror);
  const fm = keep(floorMap(st.floor, st.quiet)); fm.repeat.set(WALLX * 2 / 1.4, FAR / 1.4);
  const floor = new THREE.Mesh(keep(new THREE.PlaneGeometry(WALLX * 2, FAR).rotateX(-Math.PI / 2).translate(0, FLOOR, FAR / 2)), keep(new THREE.MeshStandardMaterial({ map: fm, roughness: 0.5, transparent: true, opacity: st.quiet ? 0.93 : 0.8 }))); root.add(floor);

  // fénynyalábok a kép fölött és fényfoltok az ablakok alatt
  const bc = document.createElement('canvas'); bc.width = 64; bc.height = 128; const bx = bc.getContext('2d'); const bi = bx.createImageData(64, 128);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const v = j / 127; const u = (i / 63 - 0.5) * 2; bi.data.set([255, 255, 255, 255 * Math.pow(1 - v, 1.7) * Math.exp(-Math.pow(u / (0.16 + 0.5 * v), 2) * 1.6) * Math.min(1, (1 - Math.abs(u)) * 5)], (j * 64 + i) * 4); }
  bx.putImageData(bi, 0, 0); const bt = keep(new THREE.CanvasTexture(bc));
  const beam = keep(new THREE.MeshBasicMaterial({ map: bt, color: st.light, transparent: true, opacity: st.quiet ? 0.07 : 0.2, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  for (const x of [-0.58, 0, 0.58]) { const q = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.95, 1.7)), beam); q.position.set(x, 0.65, 0.16); root.add(q); }

  // ferde fénysávok az ablakokból a padlóra
  if (!st.quiet) {
    const shaft = keep(new THREE.MeshBasicMaterial({ color: st.win, transparent: true, opacity: 0.085, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, vertexColors: true }));
    const P2 = []; const C = [];
    for (const s of [-1, 1]) for (let i = 0; i < N; i++) for (const o of [-0.28, 0, 0.28]) { const z = Z0 + (i + 0.5) * BAY + o; const q = [[s * WALLX, 1, z - 0.12, 1], [s * WALLX, 1, z + 0.12, 1], [s * 1.2, FLOOR, z + 0.5, 0], [s * 1.2, FLOOR, z + 0.1, 0]]; for (const k of [0, 1, 2, 0, 2, 3]) { P2.push(q[k][0], q[k][1], q[k][2]); C.push(q[k][3], q[k][3], q[k][3]); } }
    const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); root.add(new THREE.Mesh(sg, shaft));
  }

  // por
  const D = st.quiet ? 120 : 420; const pos = new Float32Array(D * 3); let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < D; i++) pos.set([(rnd() - 0.5) * 4.4, FLOOR + rnd() * 3, 0.3 + rnd() * 11], i * 3);
  const dg = keep(new THREE.BufferGeometry()); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dc = document.createElement('canvas'); dc.width = dc.height = 32; const dx = dc.getContext('2d'); const gr = dx.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgb(255 255 255 / 0)'); dx.fillStyle = gr; dx.fillRect(0, 0, 32, 32);
  const dust = new THREE.Points(dg, keep(new THREE.PointsMaterial({ map: keep(new THREE.CanvasTexture(dc)), color: st.light, size: 0.028, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }))); root.add(dust);

  // fények
  const lights = new THREE.Group();
  lights.add(new THREE.HemisphereLight(st.win, 0x3a2c1e, st.quiet ? 2.3 : 2.1));
  const spot = new THREE.SpotLight(st.light, st.quiet ? 40 : 60, 0, 0.72, 0.9, 1.6); spot.position.set(0, 2.1, 2.7); spot.target.position.set(0, 0.1, 0); lights.add(spot, spot.target);
  for (const [x, z] of [[-1.2, 3.4], [1.2, 5.6], [-1.2, 7.8]]) { const l = new THREE.PointLight(st.light, st.quiet ? 2.5 : 9, 8, 1.4); l.position.set(x, 1.5, z); lights.add(l); }
  return { root, body, mirror, dust, lights, style: st, dispose() { root.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); own.forEach((o) => o.dispose()); } };
}
