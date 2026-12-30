// A képtár épülete: falak, üvegboltozat, márványpadló, pilaszterek, keretek, szobrok, vitrinek. Minden elem valódi térbeli forma.
// Csak látvány: állomás, útvonal és vezérlés nincs benne (az a terem.js dolga). A nappali és az esti mód ugyanaz a geometria.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const T = './assets/galeria/terem/';
export const TEREM_KEPEK = ['marvany', 'falfa', 'padlo', 'levelsor', 'fresko'].map((n) => `${T}${n}.webp`);
const SZOBROK = ['sokratesz', 'hupatia', 'leonardo', 'gutenberg', 'szent-istvan', 'matyas', 'szechenyi', 'kossuth'];
const V3 = THREE.Vector3;

// ---------- geometriai segédek ----------
const egysit = (g) => { const x = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k); return x; };
const egybe = (...l) => mergeGeometries(l.flat().map(egysit));
const doboz = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z); // y: az alja
const gomb = (r, x, y, z, s = [1, 1, 1], n = 10) => new THREE.SphereGeometry(r, n, Math.max(4, n * 0.6 | 0)).scale(...s).translate(x, y, z);
const forgas = (pontok, n = 20) => new THREE.LatheGeometry(pontok.map(([r, y]) => new THREE.Vector2(r, y)), n);
function halo(poz, uv, nor) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals(); return g; }
// (sugár, magasság) vonal körbeforgatva; jel: merre néz a felület; u: falszakaszonként uDb ismétlés
function korbe(vonal, jel, seg, uDb, KULSO, sima = false, vHossz = 0) {
  const p = []; const uv = []; const nor = []; let v = 0; const ossz = vonal.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - vonal[i][0], b[1] - vonal[i][1]), 0);
  const irany = (i) => { const a = vonal[Math.max(0, i)]; const b = vonal[Math.min(vonal.length - 1, i + 1)]; const h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / h * jel, -(b[0] - a[0]) / h * jel]; };
  const csucs = (i) => { const a = irany(i - 1); const b = irany(i); const n = i === 0 ? b : i === vonal.length - 1 ? a : [a[0] + b[0], a[1] + b[1]]; const h = Math.hypot(...n) || 1; return [n[0] / h, n[1] / h]; };
  for (let i = 0; i < vonal.length - 1; i++) {
    const [r0, y0] = vonal[i]; const [r1, y1] = vonal[i + 1]; const v1 = v + Math.hypot(r1 - r0, y1 - y0) / (vHossz || ossz); const na = sima ? csucs(i) : irany(i); const nb = sima ? csucs(i + 1) : na;
    for (let k = 0; k < seg; k++) {
      const pont = (j, fent) => { const t = j / seg * Math.PI * 2; const c = Math.cos(t); const s = Math.sin(t); const r = fent ? r1 : r0; const n = fent ? nb : na; p.push(r * c, fent ? y1 : y0, r * s); uv.push(j / seg * KULSO * uDb, fent ? v1 : v); nor.push(n[0] * c, n[1], n[0] * s); };
      for (const [j, f] of jel > 0 ? [[k, 0], [k, 1], [k + 1, 0], [k + 1, 0], [k, 1], [k + 1, 1]] : [[k, 0], [k + 1, 0], [k, 1], [k + 1, 0], [k + 1, 1], [k, 1]]) pont(j, f);
    } v = v1;
  } return halo(p, uv, nor);
}
// profilozott, gérbe vágott keret egy w×h nyílás köré; prof: [kifelé, előre] pontok
function keret(w, h, prof, uv1 = 0.24, oszt = 1) {
  const p = []; const uv = [];
  const sarok = (k, o) => [(k === 1 || k === 2 ? 1 : -1) * (w / 2 + o), (k > 1 ? 1 : -1) * (h / 2 + o)];
  for (let k = 0; k < 4; k++) for (let i = 0; i < prof.length - 1; i++) {
    const [o0, z0] = prof[i]; const [o1, z1] = prof[i + 1]; const a = sarok(k, o0); const b = sarok((k + 1) % 4, o0); const c = sarok(k, o1); const d = sarok((k + 1) % 4, o1); const L = (k % 2 ? h : w) / uv1;
    const n = k % 2 ? 1 : oszt; const koz = (q, r, t) => [q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t];
    for (let j = 0; j < n; j++) { const t = j / n; const t1 = (j + 1) / n; const a0 = koz(a, b, t); const a1 = koz(a, b, t1); const c0 = koz(c, d, t); const c1 = koz(c, d, t1); p.push(...a0, z0, ...c0, z1, ...a1, z0, ...a1, z0, ...c0, z1, ...c1, z1); uv.push(L * t, 0, L * t, 1, L * t1, 0, L * t1, 0, L * t, 1, L * t1, 1); }
  } return halo(p, uv);
}
// téglalap szelvényű boltív a (sugár, magasság) síkban, szel széles, mely vastag
function bordaIv(iv, szel, mely) {
  const p = []; const uv = []; const n = iv.length; const be = iv.map(([r, y], i) => { const a = iv[Math.max(0, i - 1)]; const b = iv[Math.min(n - 1, i + 1)]; const h = Math.hypot(b[0] - a[0], b[1] - a[1]); return [r + (b[1] - a[1]) / h * mely, y - (b[0] - a[0]) / h * mely]; });
  const negy = (a, b, c, d) => { p.push(...a, ...b, ...c, ...c, ...b, ...d); uv.push(0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1); }; const s = szel / 2; const P = ([r, y], z) => [r, y, z];
  for (let i = 0; i < n - 1; i++) { negy(P(be[i], s), P(be[i], -s), P(be[i + 1], s), P(be[i + 1], -s)); negy(P(iv[i], s), P(be[i], s), P(iv[i + 1], s), P(be[i + 1], s)); negy(P(be[i], -s), P(iv[i], -s), P(be[i + 1], -s), P(iv[i + 1], -s)); }
  return halo(p, uv);
}

export function epitEpulet({ S, ren, kepek, meretek, tema, gyenge, betolt, ujrarajzol, el }) {
  const { R, R0, KULSO, BELSO, LEP, PW, PH, PY } = meretek; const KOR = Math.PI * 2; const SEG = gyenge ? 120 : 168; const an = Math.min(8, ren.capabilities.getMaxAnisotropy());
  // ---------- nappal / este: minden tématól függő érték egy listában, a váltás köztük úszik ----------
  const valtok = []; const cA = new THREE.Color(); const cB = new THREE.Color();
  const szin = (c, nappal, este) => valtok.push((t) => c.copy(cA.set(nappal)).lerp(cB.set(este), t)); const szam = (o, k, a, b) => valtok.push((t) => { o[k] = a + (b - a) * t; });
  let ido = null; let most = tema === 'light' ? 0 : 1;
  const beallit = (t) => { most = t; for (const f of valtok) f(t); };
  // ---------- anyagok ----------
  const tex = (k, { szint = true, ism = true, rx = 1, ry = 1 } = {}) => { const t = new THREE.Texture(k); if (szint) t.colorSpace = THREE.SRGBColorSpace; if (ism) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = an; t.needsUpdate = true; return t; };
  const vaszon = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; };
  const [kMarvany, kVakolat, kPadlo, kLevel, kFresko] = kepek; const uFeny = { value: 1 };
  // a számok külön sorban, hogy a fényszámítás kódja egyben maradjon
  const SZAMOK = Object.entries({ KINT: LEP.toFixed(6), BENT: (KOR / BELSO).toFixed(6), R_KL: (R - 0.46).toFixed(3), R_BL: (R0 + 0.46).toFixed(3), R_KF: (R - 0.34).toFixed(3), R_BF: (R0 + 0.34).toFixed(3), LAMPA_TOL: gyenge ? 0 : -1, LAMPA_IG: gyenge ? 0 : 1 }).map(([k, v]) => `#define ${k} ${v}`).join('\n');
  const FENY = `
  uniform float uFeny; varying vec3 vWP; varying vec3 vWN;
  vec3 egyLampa(vec3 P, vec3 N, vec3 V, float a, float r, float y, float kup, float eros, float sug, vec3 szin, vec3 alap, float fem, float erd) {
    vec3 l = vec3(r * cos(a), y, r * sin(a)) - P; float d2 = dot(l, l); l *= inversesqrt(d2); float nl = clamp(dot(N, l) * 0.8 + 0.2, 0.0, 1.0);
    float k = mix(1.0, smoothstep(-0.25, 0.92, l.y) + 0.05, kup); float sp = pow(max(dot(N, normalize(l + V)), 0.0), mix(110.0, 9.0, erd)) * mix(3.2, 0.5, erd);
    return szin * eros * k / (sug + d2) * (alap * nl * mix(1.0, 0.42, fem) + mix(vec3(0.05), alap, fem) * sp);
  }
  vec3 lampak(vec3 alap, float fem, float erd) {
    vec3 P = vWP; vec3 N = normalize(vWN); if (!gl_FrontFacing) N = -N; if (P.y < 0.0) { P.y = -P.y; N.y = -N.y; } vec3 C = cameraPosition; vec3 V = normalize(C - P); float a = atan(P.z, P.x); vec3 o = vec3(0.0); vec3 meleg = vec3(1.0, 0.64, 0.33);
    float k = floor(a / KINT + 0.5); float b = a / BENT; float r = length(P.xz); float kul = smoothstep(12.6, 14.4, r); float bel = 1.0 - smoothstep(15.8, 17.4, r);
    if (kul > 0.0) for (int i = LAMPA_TOL; i <= LAMPA_IG; i++) o += kul * egyLampa(P, N, V, (k + float(i)) * KINT, R_KL, 2.99, 1.0, 5.2, 0.2, meleg, alap, fem, erd);
    if (bel > 0.0) for (int i = 0; i <= LAMPA_IG; i++) o += bel * egyLampa(P, N, V, (floor(b) + 0.5 + float(i) * (fract(b) > 0.5 ? 1.0 : -1.0)) * BENT, R_BL, 2.99, 1.0, 5.2, 0.2, meleg, alap, fem, erd);
    o += kul * egyLampa(P, N, V, (floor(a / KINT) + 0.5) * KINT, R_KF, 2.72, 0.0, 0.42, 0.07, meleg, alap, fem, erd) + bel * egyLampa(P, N, V, floor(b + 0.5) * BENT, R_BF, 2.72, 0.0, 0.42, 0.07, meleg, alap, fem, erd);
    return o * uFeny;
  }`;
  const std = (o) => { const m = new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.6, ...o }); m.onBeforeCompile = (s) => { s.uniforms.uFeny = uFeny;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 wP = vec4(transformed, 1.0); vec3 wN = objectNormal;\n#ifdef USE_INSTANCING\n wP = instanceMatrix * wP; wN = mat3(instanceMatrix) * wN;\n#endif\n vWP = (modelMatrix * wP).xyz; vWN = mat3(modelMatrix) * wN;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${SZAMOK}\n${FENY}`).replace('#include <opaque_fragment>', ' outgoingLight += lampak(diffuseColor.rgb, metalnessFactor, roughnessFactor);\n#include <opaque_fragment>'); m.userData.tovabb?.(s); }; return m; }; const alap = (o) => new THREE.MeshBasicMaterial(o);
  const tMarvany = tex(kMarvany);
  szam(uFeny, 'value', 1.05, 1.25); const mFal = std({ map: tex(kVakolat), roughness: 0.62 }); szin(mFal.color, '#33524a', '#263d36');
  const mStukko = std({ map: tMarvany, roughness: 0.62 }); szin(mStukko.color, '#cbbdab', '#917f6b');
  const mPil = std({ map: tMarvany, roughness: 0.48 }); szin(mPil.color, '#cbbdab', '#8d7d6b');
  const mMarvany = std({ map: tMarvany, roughness: 0.38 }); szin(mMarvany.color, '#cfc2b2', '#a39382');
  const mZold = std({ map: tMarvany, roughness: 0.5 }); szin(mZold.color, '#263f38', '#1c2f2a');
  const mArany = std({ color: '#bd8f4c', metalness: 0.95, roughness: 0.3 });
  const mDisz = std({ color: '#b98a48', metalness: 0.95, roughness: 0.34, bumpMap: tex(kLevel, { szint: false }), bumpScale: 5 });
  const mFa = std({ color: '#4a2a17', roughness: 0.55 }); const mBarsony = std({ color: '#7d1424', roughness: 0.95 }); const mPapir = std({ color: '#efe0bd', roughness: 0.9 });
  const mIzzo = alap({ color: '#ffe3ad', toneMapped: false }); szin(mIzzo.color, '#ffeccb', '#ffdba0');
  // ---------- fények: égbolt felől szórt fény, egy vezérfény, a többi előre rajzolt fényfolt ----------
  const szort = new THREE.HemisphereLight('#ffffff', '#8d7a5c', 1); szin(szort.color, '#fff0dc', '#cfd8d4'); szin(szort.groundColor, '#8d7455', '#3a2c1c'); szam(szort, 'intensity', 0.8, 0.2);
  const vezer = new THREE.DirectionalLight('#fff', 1); szin(vezer.color, '#fff2dd', '#ffd9a8'); szam(vezer, 'intensity', 0.5, 0.1); S.add(szort, vezer);
  { // környezeti tükörkép a fémekhez és a márványhoz: egyszerű, kódból rakott szoba
    const K = new THREE.Scene(); const fal = (c, i, g, x, y, z) => { const m = new THREE.Mesh(g, alap({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); K.add(m); };
    fal('#cbbd9f', 0.55, new THREE.BoxGeometry(12, 6, 12), 0, 0, 0); fal('#fff6e4', 5, new THREE.BoxGeometry(6, 0.1, 6), 0, 2.8, 0); fal('#17392f', 0.5, new THREE.BoxGeometry(11.8, 1.6, 11.8), 0, -2.1, 0); fal('#6b5b42', 0.6, new THREE.BoxGeometry(11.6, 0.1, 11.6), 0, -2.85, 0);
    for (const [x, z] of [[-5, -3], [-5, 3], [5, -3], [5, 3], [-2, 5], [2, -5]]) fal('#ffc877', 16, new THREE.BoxGeometry(0.4, 1, 0.9), x, 0.8, z);
    const pm = new THREE.PMREMGenerator(ren); const rt = pm.fromScene(K, 0.03); S.environment = rt.texture; el.push(() => rt.dispose()); pm.dispose(); K.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  } szam(S, 'environmentIntensity', 0.42, 0.2);
  S.background = new THREE.Color(); S.fog = new THREE.Fog('#fff', 8, 30); szin(S.background, '#241f18', '#050908'); szin(S.fog.color, '#3b3226', '#060b09');
  // ---------- elhelyezés ----------
  const tukrozott = []; const seged = new THREE.Object3D();
  const helyMat = (th, kulso, be = 0, x = 0, y = 0) => { const r = kulso ? R - be : R0 + be; seged.position.set(r * Math.cos(th), 0, r * Math.sin(th)); seged.scale.set(1, 1, 1); seged.lookAt(kulso ? new V3() : seged.position.clone().multiplyScalar(2)); seged.translateX(x); seged.position.y = y; seged.updateMatrix(); return seged.matrix.clone(); };
  const add = (g, m, { rend = 0, tuk = false } = {}) => { const x = new THREE.Mesh(g, m); x.renderOrder = rend; S.add(x); if (tuk) tukrozott.push(x); return x; };
  const sok = (g, m, mats, { rend = 0, tuk = false } = {}) => { const x = new THREE.InstancedMesh(g, m, mats.length); mats.forEach((q, i) => x.setMatrixAt(i, q)); x.renderOrder = rend; x.frustumCulled = false; S.add(x); if (tuk) tukrozott.push(x); return x; };
  const falra = (prof, m, uDb, o = {}) => { for (const kulso of [true, false]) add(korbe(prof.map(([be, y]) => [kulso ? R - be : R0 + be, y]), kulso ? -1 : 1, SEG, uDb, KULSO, o.sima, o.v), m, o); };
  const kepHely = [...Array.from({ length: KULSO }, (_, s) => [-s * LEP, true]), ...Array.from({ length: BELSO }, (_, s) => [-(s + 0.5) * KOR / BELSO, false])];
  const pilHely = [...Array.from({ length: KULSO }, (_, s) => [-(s + 0.5) * LEP, true]), ...Array.from({ length: BELSO }, (_, s) => [-s * KOR / BELSO, false])];
  // az ívelt falhoz simuló elemek: külön forma a homorú külső és a domború belső falra
  const iveltSok = (g, m, x, y, o) => { for (const kulso of [true, false]) { const q = g.clone(); const p = q.attributes.position; const r = kulso ? R : R0; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + (kulso ? 1 : -1) * (r - Math.sqrt(r * r - p.getX(i) ** 2))); if (o?.normal !== false) q.computeVertexNormals(); sok(q, m, kepHely.filter((h) => h[1] === kulso).map(([t]) => helyMat(t, kulso, 0, x, y)), o); } g.dispose(); };
  const kepMat = (x = 0, y = 0, be = 0) => kepHely.map(([t, k]) => helyMat(t, k, be, x, y));

  // ---------- falak, lábazat, párkány ----------
  falra([[0, 1.1], [0, 4.4]], mFal, 2, { tuk: true, v: 2.3 });
  falra([[0.03, 0.2], [0.03, 1.06]], mZold, 1, { tuk: true, v: 4 });
  falra([[0.11, 0], [0.11, 0.15], [0.07, 0.185], [0.05, 0.2]], mZold, 1, { v: 3 }); falra([[0.05, 0.195], [0.07, 0.21], [0.05, 0.228], [0.03, 0.23]], mArany, 1);
  falra([[0.03, 1.02], [0.06, 1.03], [0.06, 1.052]], mArany, 1, { tuk: !gyenge }); falra([[0.06, 1.052], [0.105, 1.075], [0.105, 1.12], [0.05, 1.145], [0, 1.15]], mStukko, 1, { v: 4 });
  falra([[0, 4.28], [0.03, 4.29], [0.03, 4.32], [0, 4.33]], mArany, 1);
  falra([[0, 4.34], [0.05, 4.35], [0.05, 4.47], [0.08, 4.49], [0.08, 4.54], [0.045, 4.56], [0.045, 4.84], [0.1, 4.87], [0.1, 4.97], [0.22, 4.99], [0.3, 5.05], [0.35, 5.12], [0.35, 5.17], [0.42, 5.2], [0.42, 5.26], [0.3, 5.3]], mStukko, 1, { v: 4 });
  falra([[0.424, 5.205], [0.44, 5.22], [0.44, 5.24], [0.424, 5.255]], mArany, 1); falra([[0.052, 4.565], [0.052, 4.835]], mDisz, 9);
  if (!gyenge) sok(doboz(0.09, 0.075, 0.09, 0, 0, 0.14), mStukko, Array.from({ length: KULSO * 18 }, (_, i) => helyMat(i * KOR / (KULSO * 18), true, 0, 0, 4.885)));
  // falmező- és lábazatkeretek
  iveltSok(keret(3.2, 2.72, [[0, 0], [0.008, 0.022], [0.03, 0.026], [0.045, 0]], 0.24, 10), mArany, 0, 2.76);
  const lec = [[0, 0.03], [0.006, 0.05], [0.018, 0.05], [0.026, 0.03]]; iveltSok(keret(2.35, 0.6, lec, 0.24, 8), mArany, 0, 0.63);
  sok(keret(0.5, 0.6, lec), mArany, [-1, 1].flatMap((j) => kepHely.map(([t, k]) => helyMat(t, k, 0, j * (k ? 1.66 : 1.7), 0.63))));

  // ---------- boltozat: stukkó hajlat, térképfreskó, márvány és arany bordák ----------
  const N = gyenge ? 16 : 24; const rk = (R + R0) / 2; const ra = (R - R0) / 2 - 0.3; const iv = Array.from({ length: N + 1 }, (_, i) => { const f = Math.PI * (1 - i / N); return [rk + Math.cos(f) * ra, 5.3 + Math.sin(f) * 1.95]; });
  const sz = N / 8; add(korbe(iv.slice(0, sz + 1), 1, SEG, 1, KULSO, true, 3), mStukko, { tuk: true }); add(korbe(iv.slice(-sz - 1), 1, SEG, 1, KULSO, true, 3), mStukko, { tuk: true });
  const tFr = tex(kFresko); const mEg = std({ map: tFr, emissiveMap: tFr, emissive: '#fff', roughness: 0.9 }); szin(mEg.emissive, '#8f887a', '#171c1b'); szin(mEg.color, '#efe6d6', '#4f5a58'); add(korbe(iv.slice(sz, N - sz + 1), 1, SEG, 0.5, KULSO, true), mEg, { tuk: true });
  const forog = (n, el2 = 0) => Array.from({ length: n }, (_, i) => new THREE.Matrix4().makeRotationY((i + el2) * KOR / n));
  sok(bordaIv(iv, 0.3, 0.12), mStukko, forog(KULSO, 0.5)); sok(bordaIv(iv, 0.09, 0.15), mArany, forog(KULSO, 0.5));
  const uveg = iv.slice(sz, N - sz + 1);
  for (const i of [0, 1]) { const [r, y] = uveg[Math.round(i * (uveg.length - 1))]; const s = i === 0 || i === 1 ? 0.07 : 0.022; add(korbe([[r - s, y], [r - s, y - s], [r + s, y - s], [r + s, y]], 1, SEG, 1, KULSO), mArany); }
  // rejtett párkányfény a boltozat tövében
  const tFut = vaszon(4, 128, (x) => { const g = x.createLinearGradient(0, 128, 0, 0); g.addColorStop(0, 'rgba(255,205,130,1)'); g.addColorStop(0.35, 'rgba(255,190,110,.35)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); }); tFut.wrapS = THREE.RepeatWrapping;
  const ragyog = (o) => alap({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...o });
  const mPark = ragyog({ map: tFut }); szam(mPark, 'opacity', 0.6, 0.62);
  const befele = (l) => l.map(([r, y]) => [r + (rk - r) * 0.012, y - 0.02]); add(korbe(befele(iv.slice(0, sz + 1)), 1, SEG, 1, KULSO, true), mPark, { rend: 1 }); add(korbe(befele(iv.slice(-sz - 1).reverse()), -1, SEG, 1, KULSO, true), mPark, { rend: 1 });

  // ---------- pilaszterek: márvány talapzat, kannelúrás törzs, aranyozott fejezet ----------
  const alak = new THREE.Shape(); alak.moveTo(-0.2, 0); alak.lineTo(-0.2, -0.12); for (let i = 0; i < 5; i++) { const x = -0.152 + i * 0.076; for (let k = 0; k <= 5; k++) { const f = Math.PI * k / 5; alak.lineTo(x - Math.cos(f) * 0.029, -0.12 + Math.sin(f) * 0.036); } } alak.lineTo(0.2, -0.12); alak.lineTo(0.2, 0);
  const torzs = new THREE.ExtrudeGeometry(alak, { depth: 2.6, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 1.29, 0); { const u = torzs.attributes.uv; const q = torzs.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) * 0.6, q.getY(i) * 0.6); }
  const pilMat = pilHely.map(([t, k]) => helyMat(t, k)); const lv = gyenge ? 7 : 10; const sorok = [[4.0, 5, 0.085], [4.11, 4, 0.1]];
  sok(egybe(doboz(0.64, 0.17, 0.26, 0, 0, 0.1), doboz(0.62, 0.04, 0.27, 0, 1.12, 0.1), doboz(0.5, 0.07, 0.21, 0, 1.16, 0.08), torzs, doboz(0.42, 0.34, 0.14, 0, 3.89, 0.07), doboz(0.58, 0.06, 0.24, 0, 4.23, 0.1), doboz(0.5, 0.95, 0.09, 0, 4.29, 0.03)), mPil, pilMat, { tuk: !gyenge });
  sok(doboz(0.56, 0.95, 0.2, 0, 0.17, 0.1), mMarvany, pilMat, { tuk: !gyenge });
  sok(egybe(keret(0.34, 0.68, [[0, 0.2], [0.006, 0.216], [0.02, 0.216], [0.026, 0.2]]).translate(0, 0.65, 0), doboz(0.6, 0.02, 0.235, 0, 0.17, 0.1), doboz(0.46, 0.045, 0.19, 0, 1.235, 0.07), doboz(0.45, 0.03, 0.18, 0, 3.875, 0.07),
    sorok.flatMap(([y, n, r]) => Array.from({ length: n }, (_, i) => gomb(0.045, (i - (n - 1) / 2) * r, y, 0.155, [0.9, 1.75, 0.6], lv))), [-1, 1].flatMap((j) => [new THREE.TorusGeometry(0.05, 0.02, 6, gyenge ? 10 : 16).translate(j * 0.2, 4.17, 0.16), gomb(0.022, j * 0.2, 4.17, 0.17, [1, 1, 1], 6)])), mArany, pilMat, { tuk: !gyenge });

  // ---------- képkeretek és képlámpák ----------
  const E = 0.1; const sarkok = [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => { const x = a * (PW / 2 + 0.085); const y = b * (PH / 2 + 0.085); return [gomb(0.075, x, y, 0.115, [1, 1, 0.45], lv), gomb(0.05, x - a * 0.11, y + b * 0.012, 0.115, [1.7, 0.75, 0.45], lv), gomb(0.05, x + a * 0.012, y - b * 0.11, 0.115, [0.75, 1.7, 0.45], lv)]; });
  sok(egybe(keret(PW, PH, [[-0.012, 0.068], [0.004, 0.085], [0.022, 0.085], [0.034, 0.07]]), keret(PW, PH, [[0.122, 0.112], [0.14, 0.118], [0.155, 0.1], [0.162, 0.06], [0.162, -0.1]]), sarkok), mArany, kepMat(0, PY, E), { tuk: true });
  sok(keret(PW, PH, [[0.034, 0.07], [0.075, 0.082], [0.122, 0.112]]), mDisz, kepMat(0, PY, E), { tuk: true });
  const LY = PY + PH / 2 + 0.27; const kar = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.12, 0], [0, 0.17, 0.12], [0, 0.22, 0.24], [0, 0.17, 0.35], [0, 0.05, 0.38]].map((q) => new V3(...q))), gyenge ? 10 : 18, 0.014, 6);
  const mRez = std({ color: '#b99a62', metalness: 0.95, roughness: 0.3, side: THREE.DoubleSide });
  const bura = new THREE.CylinderGeometry(0.062, 0.062, 1.1, gyenge ? 10 : 16, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2 * -1 + 0.35);
  sok(egybe(kar, bura.translate(0, 0, 0.38), gomb(0.062, -0.55, 0, 0.38, [0.18, 1, 1], lv), gomb(0.062, 0.55, 0, 0.38, [0.18, 1, 1], lv), new THREE.CylinderGeometry(0.055, 0.065, 0.025, 16).rotateX(Math.PI / 2).translate(0, 0.12, 0.012)), mRez, kepMat(0, LY), { tuk: true });
  sok(new THREE.CylinderGeometry(0.022, 0.022, 1.02, 8).rotateZ(Math.PI / 2).translate(0, -0.005, 0.385), mIzzo, kepMat(0, LY), { tuk: true });

  // lágy árnyék a pilaszterek két oldalán, hogy kiemelkedjenek a falból
  const tPil = vaszon(128, 4, (x) => { const g = x.createLinearGradient(0, 0, 128, 0); [[0, 0], [0.22, 0.12], [0.36, 0.5], [0.64, 0.5], [0.78, 0.12], [1, 0]].forEach(([a, o]) => g.addColorStop(a, `rgba(6,12,10,${o})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 4); });
  const mPilArny = alap({ map: tPil, transparent: true, depthWrite: false }); szam(mPilArny, 'opacity', 0.75, 1); for (const kulso of [true, false]) sok(new THREE.PlaneGeometry(1.25, 3.15).translate(0, 2.72, kulso ? 0.02 : 0.004), mPilArny, pilHely.filter((h) => h[1] === kulso).map(([t]) => helyMat(t, kulso)), { rend: 1 });

  // ---------- falikarok a pilasztereken (a zászlós szakaszok kivételével) ----------
  const karMat = pilHely.filter(([, k], i) => !k || i % 4 !== 1).map(([t, k]) => helyMat(t, k, 0.14, 0, 2.55));
  sok(egybe(gomb(0.05, 0, 0, 0.01, [1, 1.9, 0.4], lv), gomb(0.03, 0, -0.1, 0.07, [1, 1, 1], 6), [-1, 1].flatMap((j) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.08, 0.02], [j * 0.06, -0.13, 0.1], [j * 0.13, -0.09, 0.13], [j * 0.13, 0.01, 0.13]].map((q) => new V3(...q))), 8, 0.009, 5), new THREE.CylinderGeometry(0.036, 0.02, 0.025, 10).translate(j * 0.13, 0.015, 0.13)])), mRez, karMat);
  sok(egybe([-1, 1].map((j) => new THREE.CylinderGeometry(0.03, 0.022, 0.11, 10).translate(j * 0.13, 0.085, 0.13))), mIzzo, karMat, { tuk: true });

  // ---------- fényfoltok a falon és a padlón, kontaktárnyék ----------
  const folt = (sw, meg) => vaszon(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); meg.forEach(([a, o]) => g.addColorStop(a, `rgba(${sw},${o})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const kup = vaszon(256, 256, (x) => { x.translate(128, 64); x.scale(1, 1.5); const g = x.createRadialGradient(0, 0, 4, 0, 0, 122); [[0, 1], [0.3, 0.55], [0.65, 0.16], [1, 0]].forEach(([a, o]) => g.addColorStop(a, `rgba(222,226,205,${o})`)); x.fillStyle = g; x.fillRect(-128, -64, 256, 200); });
  const mKup = ragyog({ map: kup }); szam(mKup, 'opacity', 0.05, 0.07);
  iveltSok(new THREE.PlaneGeometry(3.9, 2.9, 20, 1).translate(0, 0, 0.012), mKup, 0, 2.62, { rend: 1, tuk: true, normal: false });
  const tKeretArny = vaszon(256, 192, (x) => { x.shadowColor = 'rgba(20,14,6,.9)'; x.shadowBlur = 26; x.shadowOffsetX = 400; x.fillRect(-364, 34, 184, 118); }); const mKeretArny = alap({ map: tKeretArny, transparent: true, depthWrite: false }); szam(mKeretArny, 'opacity', 0.5, 0.75);
  iveltSok(new THREE.PlaneGeometry(PW * 1.62, PH * 1.9, 16, 1).translate(0, 0, 0.016), mKeretArny, 0, PY - 0.13, { rend: 1, normal: false });
  const fekvo = (w, d, y, z) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(0, y, z);
  const mTocsa = ragyog({ map: folt('255,190,110', [[0, 0.8], [0.45, 0.3], [1, 0]]) }); szam(mTocsa, 'opacity', 0.24, 0.34); sok(fekvo(3.4, 2.5, 0.008, 1.35), mTocsa, kepMat(), { rend: 4 });
  const mDer = ragyog({ map: folt('255,190,110', [[0, 0.95], [0.18, 0.42], [0.5, 0.12], [1, 0]]) }); szam(mDer, 'opacity', 0.4, 0.62); sok(new THREE.PlaneGeometry(1, 1).translate(0, 0.1, 0.16), mDer, karMat, { rend: 6, tuk: true });
  const mArny = alap({ map: folt('8,14,12', [[0, 0.72], [0.5, 0.42], [1, 0]]), transparent: true, depthWrite: false, fog: false }); szam(mArny, 'opacity', 0.62, 0.85);
  const tSzel = vaszon(4, 64, (x) => { const g = x.createLinearGradient(0, 64, 0, 0); g.addColorStop(0, 'rgba(6,12,10,.55)'); g.addColorStop(1, 'rgba(6,12,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); }); const mSzel = alap({ map: tSzel, transparent: true, depthWrite: false }); szam(mSzel, 'opacity', 0.6, 1);
  { const tP = vaszon(4, 64, (x) => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(28,20,10,.5)'); g.addColorStop(0.35, 'rgba(28,20,10,.17)'); g.addColorStop(1, 'rgba(28,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); }); const mP = alap({ map: tP, transparent: true, depthWrite: false }); szam(mP, 'opacity', 0.8, 1); falra([[0.006, 3.1], [0.006, 4.28]], mP, 1, { rend: 1 }); falra([[0.036, 0.45], [0.036, 1.02]], mP, 1, { rend: 1 }); }
  add(korbe([[R0 + 0.1, 0.005], [R0 + 0.75, 0.005]], -1, SEG, 1, KULSO), mSzel, { rend: 3 }); add(korbe([[R - 0.1, 0.005], [R - 0.75, 0.005]], 1, SEG, 1, KULSO), mSzel, { rend: 3 });

  // ---------- márványpadló: áttetsző, a látószöggel erősödő, visszafogott tükröződéssel ----------
  const mPadlo = std({ map: tex(kPadlo), roughness: 0.34, transparent: true }); szin(mPadlo.color, '#a89a8c', '#6f6257');
  mPadlo.userData.tovabb = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n float lapos = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);\n diffuseColor.a = mix(0.88, 0.34, pow(lapos, 2.6));'); };
  add(korbe([[R0, 0], [R, 0]], -1, SEG, 1, KULSO), mPadlo, { rend: 2 });

  // ---------- díszek a képek közti szakaszokon: 8 szobor, 4 vitrin, 4 armilláris gömb, 4 földgömb, 4 zászló ----------
  const kozte = (s) => -(s + 0.5) * LEP; const ritkit = []; const fordulok = [];
  const hol = (f, be = 0) => Array.from({ length: KULSO }, (_, s) => s).filter(f).map((s) => helyMat(kozte(s), true, be)); const ritka = (x) => { ritkit.push(x); return x; };
  const bent = (f, be) => Array.from({ length: BELSO }, (_, s) => s).filter(f).map((s) => helyMat(-s * KOR / BELSO, false, be)); const bentTh = (s) => -s * KOR / BELSO;
  const cs = { tuk: !gyenge }; const D = 0.66; const MELL = [3, 9, 15, 21]; // mellszobrok helye a külső falon
  const szob = hol((s) => s % 2 === 1 && !MELL.includes(s), D); const mell = [...hol((s) => MELL.includes(s), D), ...bent((s) => s % 3 === 0, 0.62)];
  sok(egybe(doboz(0.72, 0.12, 0.62), doboz(0.64, 0.05, 0.54, 0, 0.12), doboz(0.54, 0.82, 0.46, 0, 0.17), doboz(0.62, 0.05, 0.53, 0, 0.99), doboz(0.68, 0.05, 0.58, 0, 1.04)), mMarvany, mell, cs); sok(egybe(keret(0.34, 0.6, [[0, 0.23], [0.006, 0.243], [0.018, 0.243], [0.024, 0.23]]).translate(0, 0.57, 0), doboz(0.645, 0.012, 0.545, 0, 0.165), doboz(0.63, 0.012, 0.54, 0, 1.035)), mArany, mell); const lab = egybe(doboz(0.84, 0.1, 0.72), doboz(0.76, 0.05, 0.64, 0, 0.1), doboz(0.68, 0.3, 0.56, 0, 0.15), doboz(0.76, 0.05, 0.64, 0, 0.45), doboz(0.7, 0.03, 0.58, 0, 0.5));
  sok(lab, mMarvany, szob, cs); sok(doboz(0.46, 0.17, 0.02, 0, 0.215, 0.28), mZold, szob); sok(egybe(keret(0.44, 0.15, [[0, 0.29], [0.006, 0.3], [0.016, 0.3], [0.022, 0.28]]).translate(0, 0.3, 0), doboz(0.77, 0.012, 0.65, 0, 0.145)), mArany, szob);
  sok(fekvo(1.5, 1.35, 0.01, 0), mArny, [...szob, ...mell], { rend: 5 });
  // vitrin: zöld posztamens, arany élek, üveg; benne nyitott könyv vagy korona (általános tárgyak, nem egy adott lelet másai)
  const vitHely = [...Array.from({ length: KULSO / 2 }, (_, i) => [kozte(i * 2), true, 0.62]), ...Array.from({ length: BELSO }, (_, s) => s).filter((s) => s % 3 === 1).map((s) => [bentTh(s), false, 0.6])]; const vit = vitHely.map(([t, k, be]) => helyMat(t, k, be)); const [vw, vd, va, vm] = [1.2, 0.56, 0.72, 0.46]; const el4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  ritka(sok(egybe(doboz(vw + 0.1, 0.09, vd + 0.1), doboz(vw, va - 0.14, vd, 0, 0.09), doboz(vw + 0.06, 0.05, vd + 0.06, 0, va - 0.05)), mZold, vit, cs));
  ritka(sok(egybe(keret(0.94, 0.36, [[0, vd / 2], [0.006, vd / 2 + 0.014], [0.018, vd / 2 + 0.014], [0.024, vd / 2]]).translate(0, 0.37, 0), doboz(vw + 0.075, 0.014, vd + 0.075, 0, va), el4.map(([a, b]) => doboz(0.018, vm, 0.018, a * vw / 2, va, b * vd / 2)), [-1, 1].flatMap((a) => [doboz(vw + 0.018, 0.018, 0.018, 0, va + vm, a * vd / 2), doboz(0.018, 0.018, vd, a * vw / 2, va + vm, 0)])), mArany, vit, cs));
  const mUveg = std({ color: '#e6f3f0', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false, side: gyenge ? THREE.FrontSide : THREE.DoubleSide }); mUveg.envMapIntensity = 2.2; ritka(sok(doboz(vw, vm, vd, 0, va + 0.012), mUveg, vit, { rend: 6 }));
  ritka(sok(egybe(doboz(vw - 0.06, 0.018, vd - 0.06, 0, va + 0.012), gomb(0.2, 0, va + 0.075, 0, [1.35, 0.35, 0.95], 14)), mBarsony, vit)); ritka(sok(fekvo(1.9, 1.2, 0.01, 0), mArny, vit, { rend: 5 }));
  { const lapok = [-1, 1].map((j) => { const g = new THREE.PlaneGeometry(0.26, 0.34, 8, 1).rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = (p.getX(i) + 0.13) / 0.26; p.setY(i, 0.045 * Math.sin(Math.PI * Math.min(1, (j > 0 ? x : 1 - x) * 1.05) ** 0.6)); } g.computeVertexNormals(); return g.translate(j * 0.13, 0, 0); });
    const dont = new THREE.Matrix4().makeRotationX(0.42).setPosition(0, va + 0.16, 0.02); const kon = vit.filter((_, i) => i % 4 === 3); const mLap = mPapir.clone(); mLap.side = THREE.DoubleSide;
    ritka(sok(egybe(lapok).applyMatrix4(dont), mLap, kon)); ritka(sok(doboz(0.55, 0.012, 0.37, 0, -0.02).applyMatrix4(dont), mFa, kon));
  }
  ritka(sok(egybe([-1, 1].map((j) => doboz(vw - 0.04, 0.008, 0.012, 0, va + vm - 0.008, j * (vd / 2 - 0.015)))), mIzzo, vit));
  const kis = Array.from({ length: BELSO }, (_, i) => i).flatMap((i) => [-1, 1].map((j) => helyMat(-(i + 0.5) * KOR / BELSO, false, 0.3, j * 1.82)));
  sok(egybe(doboz(0.42, 0.1, 0.42), doboz(0.34, 0.82, 0.34, 0, 0.1), doboz(0.42, 0.05, 0.42, 0, 0.92)), mMarvany, kis, cs); sok(egybe(doboz(0.35, 0.014, 0.35, 0, 0.1), doboz(0.35, 0.014, 0.35, 0, 0.905), doboz(0.3, 0.02, 0.3, 0, 0.97), el4.map(([a, b]) => doboz(0.01, 0.34, 0.01, a * 0.14, 0.985, b * 0.14)), doboz(0.3, 0.01, 0.3, 0, 1.325)), mArany, kis);
  sok(egybe(forgas([[0, 0.99], [0.07, 0.99], [0.065, 1.005], [0.018, 1.03], [0.014, 1.08], [0.03, 1.1], [0.07, 1.14], [0.08, 1.21], [0.07, 1.225]], 18)), mRez, kis, cs); sok(doboz(0.28, 0.34, 0.28, 0, 0.985), mUveg, kis, { rend: 6 }); sok(fekvo(0.26, 0.26, 0.992, 0), mIzzo, kis); sok(new THREE.PlaneGeometry(0.75, 0.75).translate(0, 1.12, 0.05), mDer, kis, { rend: 6, tuk: true });
  // armilláris gömb márványoszlopon
  const arm = bent((s) => s % 6 === 2, 0.66); const AY = 1.33; const gyuru = (r, v, x = 0, z = 0) => new THREE.TorusGeometry(r, v, 6, gyenge ? 28 : 44).rotateX(x).rotateZ(z).translate(0, AY, 0); const szalag = (r, h) => new THREE.CylinderGeometry(r, r, h, gyenge ? 28 : 44, 1, true);
  ritka(sok(forgas([[0, 0], [0.33, 0], [0.33, 0.08], [0.28, 0.12], [0.26, 0.15], [0.26, 0.55], [0.3, 0.6], [0.3, 0.66], [0, 0.66]], 28), mMarvany, arm, cs)); ritka(sok(szalag(0.263, 0.1).translate(0, 0.24, 0), mZold, arm));
  ritka(sok(egybe(forgas([[0.17, 0.66], [0.16, 0.69], [0.07, 0.73], [0.03, 0.78], [0.045, 0.83], [0.02, 0.88], [0.02, 0.94]], 16), gyuru(0.4, 0.016), gyuru(0.38, 0.011, 0, 0).applyMatrix4(new THREE.Matrix4().makeTranslation(0, -AY, 0)).rotateY(Math.PI / 2).translate(0, AY, 0), szalag(0.36, 0.05).translate(0, AY, 0), szalag(0.33, 0.055).rotateZ(0.41).translate(0, AY, 0), gyuru(0.23, 0.007, Math.PI / 2 + 0.3), gyuru(0.29, 0.007, 0.6, 0.4), new THREE.CylinderGeometry(0.006, 0.006, 0.86, 6).rotateZ(0.41).translate(0, AY, 0), gomb(0.065, 0, AY, 0, [1, 1, 1], 14), gomb(0.025, 0, AY + 0.42, 0)), mRez, arm, cs)); ritka(sok(fekvo(1.1, 1.1, 0.01, 0), mArny, arm, { rend: 5 }));
  // földgömb faállványon
  const fg = bent((s) => s % 6 === 5, 0.7); const GY = 0.98; const labak = [0, 1, 2, 3].map((i) => { const f = Math.PI / 4 + i * Math.PI / 2; return egybe(forgas([[0.018, 0], [0.034, 0.05], [0.02, 0.12], [0.03, 0.3], [0.018, 0.5], [0.032, 0.7], [0.022, 0.92]], 8).translate(Math.cos(f) * 0.42, 0, Math.sin(f) * 0.42)); });
  ritka(sok(egybe(labak, forgas([[0.375, 0.92], [0.48, 0.92], [0.48, 0.96], [0.375, 0.96], [0.375, 0.92]], 36), [0, 1].map((i) => new THREE.CylinderGeometry(0.014, 0.014, 0.84, 6).rotateZ(Math.PI / 2).rotateY(Math.PI / 4 + i * Math.PI / 2).translate(0, 0.2, 0))), mFa, fg, cs)); ritka(sok(egybe(new THREE.TorusGeometry(0.372, 0.011, 6, 40).translate(0, GY, 0), new THREE.TorusGeometry(0.482, 0.007, 5, 40).rotateX(Math.PI / 2).translate(0, 0.96, 0)), mRez, fg)); ritka(sok(fekvo(1.4, 1.4, 0.01, 0), mArny, fg, { rend: 5 }));
  // zászló: bordó szövet, arany szegély, babérkoszorú és oszlop (általános múzeumi jelkép, nem felirat és nem logó)
  const tZ = vaszon(320, 800, (x) => { const u = () => { x.beginPath(); x.moveTo(0, 0); x.lineTo(320, 0); x.lineTo(320, 690); x.lineTo(160, 800); x.lineTo(0, 690); x.closePath(); }; u(); x.clip(); x.fillStyle = '#5c1220'; x.fillRect(0, 0, 320, 800); x.strokeStyle = '#d3a650'; x.lineWidth = 26; u(); x.stroke(); x.strokeStyle = '#5c1220'; x.lineWidth = 8; x.stroke();
    x.strokeStyle = x.fillStyle = '#d8b061'; x.translate(160, 350); for (const j of [-1, 1]) for (let i = 0; i < 9; i++) { const f = 0.35 + i * 0.29; const a = Math.sin(f) * 92 * j; const b = Math.cos(f) * 92; for (const k of [-1, 1]) { x.save(); x.translate(a, b); x.rotate(-j * f + (j > 0 ? 0 : 0) + k * 0.6 * j + Math.PI / 2); x.beginPath(); x.ellipse(12, 0, 17, 6.5, 0, 0, 7); x.fill(); x.restore(); } }
    x.fillRect(-34, -48, 68, 9); x.fillRect(-28, -36, 56, 6); for (const a of [-20, -4, 12]) x.fillRect(a, -28, 9, 58); x.fillRect(-30, 33, 60, 6); x.fillRect(-38, 42, 76, 9); });
  const lobog = new THREE.PlaneGeometry(0.72, 1.8, 14, 8); { const p = lobog.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.36) * 17) * 0.022 * (1.1 - (p.getY(i) + 0.9) / 1.8)); lobog.computeVertexNormals(); lobog.translate(0, 2.82, 0.27); }
  const zasz = hol((s) => s % 4 === 1); ritka(sok(lobog, std({ map: tZ, roughness: 0.9, alphaTest: 0.5, side: THREE.DoubleSide }), zasz)); ritka(sok(egybe(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8).rotateZ(Math.PI / 2).translate(0, 3.74, 0.27), gomb(0.034, -0.46, 3.74, 0.27), gomb(0.034, 0.46, 3.74, 0.27)), mArany, zasz));
  // iránytű-rózsa a padlóban, a földgömböknél és utólag töltődő képek
  let vege = false; el.push(() => { vege = true; }); const utolag = (ut, f) => betolt(ut).then((k) => { if (!vege) { f(k); ujrarajzol(); } }, () => { /* e nélkül is teljes a terem */ });
  utolag(`${T}rozsa.webp`, (k) => { const m = std({ map: tex(k, { ism: false }), transparent: true, opacity: 0.92, depthWrite: false, roughness: 0.4 }); szin(m.color, '#ffffff', '#9a988c'); sok(fekvo(2.5, 2.5, 0.006, 0), m, [0, 6, 12, 18].map((s) => helyMat(kozte(s + 1), true, (R - R0) / 2)), { rend: 3 }); beallit(most); });
  utolag(`${T}gomb.webp`, (k) => ritka(sok(new THREE.SphereGeometry(0.36, 36, 24).rotateY(2.9).rotateZ(-0.41).translate(0, GY, 0), std({ map: tex(k), roughness: 0.42 }), fg)));
  // szobrok: a saját szoborképekből készült domborzat adja a tényleges, zárt formát (elöl és hátul)
  const pixelek = (k) => { const c = document.createElement('canvas'); c.width = k.width; c.height = k.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(k, 0, 0); return x.getImageData(0, 0, k.width, k.height).data; };
  function szoborForma(k, m, mag, vast = mag) {
    const d = pixelek(m); const w = m.width; const h = m.height; const szel = mag * w / h; const ny = gyenge ? 56 : 92; const nx = Math.max(12, Math.round(ny * w / h)); const p = []; const uv = []; const idx = [];
    const ert = (u, v, c) => { const x = Math.min(w - 1.001, u * (w - 1)); const y = Math.min(h - 1.001, v * (h - 1)); const a = x | 0; const b = y | 0; const q = (i, j) => d[((b + j) * w + a + i) * 4 + c] / 255; return (q(0, 0) * (1 - x + a) + q(1, 0) * (x - a)) * (1 - y + b) + (q(0, 1) * (1 - x + a) + q(1, 1) * (x - a)) * (y - b); };
    for (const hat of [0, 1]) { const o = p.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx; const v = j / ny; p.push((u - 0.5) * szel, (1 - v) * mag, (hat ? -0.12 * ert(u, v, 1) : 0.18 * ert(u, v, 0)) * vast); uv.push(u, 1 - v); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i; const b = a + nx + 1; if (![[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].some(([s, t]) => ert(s / nx, t / ny, 1) > 0.02)) continue; if (hat) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  // név, magasság, vastagság, helyek [szög, külső?, faltól, magasság], saját fény, forog-e a néző felé
  const kintS = Array.from({ length: KULSO }, (_, s) => s).filter((s) => s % 2 === 1 && !MELL.includes(s)); const vitK = (f, y, elo = 0) => vitHely.filter((_, i) => f(i)).map(([t, k, be]) => [t, k, be + elo, y]);
  const TARGY = [...[...SZOBROK.slice(0, 4), 'gondolkodo', ...SZOBROK.slice(4)].map((n, i) => [n, 1.7, 1.7, i < kintS.length ? [[kozte(kintS[i]), true, D, 0.525]] : [], 0.16, true]),
    ['harcos', 0.98, 1.3, [...MELL.filter((_, i) => i % 2 === 0).map((s) => [kozte(s), true, D, 1.05]), [bentTh(0), false, 0.62, 1.05], [bentTh(6), false, 0.62, 1.05]], 0.16, true],
    ['filozofus', 0.86, 1.3, [...MELL.filter((_, i) => i % 2 === 1).map((s) => [kozte(s), true, D, 1.05]), [bentTh(3), false, 0.62, 1.05], [bentTh(9), false, 0.62, 1.05]], 0.16, true],
    ['korona', 0.36, 0.7, vitK((i) => i % 4 === 0 || i % 4 === 2, va + 0.12), 0.75, true], ['konyv', 0.36, 0.3, vitK((i) => i % 4 === 1, va + 0.05), 0.6, true], ['lampas', 0.42, 0.4, vitK((i) => i % 4 === 1, va + 0.03, 0.05).map(([t, k, be, y]) => [t + (k ? 0.36 / R : -0.36 / R0), k, be, y]), 1, true], ['armilla', 0.4, 0.4, vitK((i) => i % 4 === 3, va + 0.04, -0.12).map(([t, k, be, y]) => [t + (k ? 0.36 / R : -0.36 / R0), k, be, y]), 0.6, true]];
  for (const [n, mag, vast, helyek, fenye, fordul] of TARGY) { if (!helyek.length) continue; Promise.all([betolt(`${T}szobor/${n}.webp`), betolt(`${T}szobor/${n}-m.webp`)]).then(([k, m]) => {
    if (vege) return; const t = tex(k, { ism: false }); const a = std({ map: t, alphaTest: 0.5, roughness: 0.7, emissiveMap: t, emissive: '#fff' }); const f = new THREE.Color().setScalar(fenye * 0.5); const f2 = new THREE.Color().setScalar(fenye * 0.75); szin(a.emissive, f, f2); szin(a.color, '#cfc8bf', '#d8ccbc'); beallit(most); const forma = szoborForma(k, m, mag, vast);
    for (const [th, kulso, be, y] of helyek) { const mesh = new THREE.Mesh(forma, a); mesh.applyMatrix4(helyMat(th, kulso, be)); mesh.position.y = y; S.add(mesh); let tk = null; if (!gyenge) { tk = mesh.clone(); tukor.add(tk); } if (fordul) fordulok.push({ m: mesh, tk, q: mesh.quaternion.clone(), be: kulso ? 1 : -1 }); } ujrarajzol();
  }, () => { /* a talapzat marad */ }); }

  // ---------- tükörkép a padló alatt ----------
  const tukor = new THREE.Group(); tukor.scale.y = -1; for (const o of tukrozott) { const c = o.clone(); c.renderOrder = o.renderOrder; c.frustumCulled = false; tukor.add(c); } S.add(tukor);
  beallit(most);
  const yq = new THREE.Quaternion(); const FEL = new V3(0, 1, 0);
  return {
    tukor,
    ritkit(mobil) { ritkit.forEach((x) => { x.visible = true; }); return mobil; },
    // a szobor félig a néző felé fordul, így a térbeli formája séta közben is látszik
    kamera(cam) { const r = Math.hypot(cam.position.x, cam.position.z) || 1; const c = cam.position.x / r; const s = cam.position.z / r; vezer.position.set(-c * 5 + s * 5, 8, -s * 5 - c * 5);
      for (const { m, tk, q, be } of fordulok) { const az = Math.atan2(-m.position.x * be, -m.position.z * be); let e = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z) - az; e = ((e + Math.PI) % KOR + KOR) % KOR - Math.PI; m.quaternion.copy(q).premultiply(yq.setFromAxisAngle(FEL, Math.max(-0.75, Math.min(0.75, e * 0.6)))); if (tk) tk.quaternion.copy(m.quaternion); } },
    temaValt(uj, azonnal) { const b = uj === 'light' ? 0 : 1; if (azonnal) { ido = null; beallit(b); } else ido = { a: most, b, t0: performance.now() }; ujrarajzol(); },
    lep(now) { if (!ido) return false; const t = Math.min(1, Math.max(0, (now - ido.t0) / 400)); beallit(ido.a + (ido.b - ido.a) * t * t * (3 - 2 * t)); if (t >= 1) ido = null; return true; },
  };
}
