// A múzeumterem: GEra két látványterve (nappal, este) mélységgel, mozgatható 3D-ben. A négy aranykeretben a funkciótablók függenek.
// A teremkép domborzatra feszül (…-m.webp: közel = világos), ezért séta közben az előtér elmozdul a háttérhez képest.
// Négy tabló fér egy terembe, a 15 állomás így négy teremnyi séta. g: hely a sétán (egész szám = állomás). Szövegek: funkciok.js, gombok: Galeria.jsx.
import * as THREE from 'three';

const UT = './assets/galeria/muzeum/'; const HELY = 4;
// a keretek belső sarkai a képen (0–1): bal felső, jobb felső, jobb alsó, bal alsó; a nappali kijelzőn mindig az aktuális tabló látszik
const TERMEK = {
  light: { kep: 'nappal', arnyalat: '#f1ebe0', keretek: [[[0.23864, 0.39426], [0.2799, 0.38682], [0.2799, 0.47662], [0.23864, 0.47662]], [[0.31758, 0.37301], [0.36423, 0.36026], [0.36423, 0.47396], [0.31758, 0.4729]], [[0.39085, 0.35228], [0.44916, 0.32784], [0.44916, 0.46652], [0.39085, 0.46865]], [[0.48804, 0.30871], [0.56998, 0.26036], [0.56998, 0.45749], [0.48804, 0.4644]]], kijelzo: [[0.79438, 0.42402], [0.98882, 0.38427], [0.94868, 0.72221], [0.74402, 0.66727]] },
  dark: { kep: 'este', arnyalat: '#dccfb9', keretek: [[[0.34928, 0.46865], [0.40969, 0.46174], [0.40969, 0.55792], [0.34928, 0.55792]], [[0.45036, 0.45855], [0.51824, 0.43889], [0.51824, 0.55526], [0.45036, 0.55367]], [[0.57596, 0.43039], [0.64294, 0.40329], [0.64294, 0.54251], [0.57596, 0.5457]], [[0.69199, 0.38045], [0.76136, 0.33103], [0.76136, 0.52391], [0.69199, 0.52922]]] },
};
const TX = 0.7; const TY = TX * 941 / 1672; const KOZEL = 3; const TAVOL = 13; // a teremkép látószögének tangense, a legközelebbi és a legtávolabbi pont
const mod = (a, n) => ((a % n) + n) % n; const mix = (a, b, t) => a + (b - a) * t; const szorit = (x, a, b) => Math.max(a, Math.min(b, x)); const sima = (t) => t * t * (3 - 2 * t);
const betolt = (src) => new Promise((ok, nem) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nem; i.src = src; });

export async function epitTerem({ hely, funkciok, nyugodt, tema = 'dark', onAktiv, onFokusz, onNyit, onHiba }) {
  const ren = new THREE.WebGLRenderer({ antialias: true }); const el = ren.domElement; const DB = funkciok.length;
  let bontva = false; let rajzolni = true; const S = new THREE.Scene(); S.background = new THREE.Color('#0b1512'); const cam = new THREE.PerspectiveCamera(); cam.matrixAutoUpdate = true; const an = Math.min(8, ren.capabilities.getMaxAnisotropy());
  const kepTex = (k) => { const t = k instanceof HTMLCanvasElement ? new THREE.CanvasTexture(k) : new THREE.Texture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; t.needsUpdate = true; return t; };

  // ---------- egy terem: domborzatra feszített kép + a keretek helye a térben ----------
  const sugarP = (u, v) => [(u - 0.5) * 2 * TX, (0.5 - v) * 2 * TY];
  async function terem(nev) {
    const T = TERMEK[nev]; const [k, m] = await Promise.all([betolt(`${UT}${T.kep}.webp`), betolt(`${UT}${T.kep}-m.webp`)]);
    const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0); const d = x.getImageData(0, 0, m.width, m.height).data;
    const melyseg = (u, v) => 1 / mix(1 / TAVOL, 1 / KOZEL, d[(Math.round(szorit(v, 0, 1) * (m.height - 1)) * m.width + Math.round(szorit(u, 0, 1) * (m.width - 1))) * 4] / 255);
    const nx = 240; const ny = 135; const g = new THREE.PlaneGeometry(1, 1, nx, ny); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = (i % (nx + 1)) / nx; const v = Math.floor(i / (nx + 1)) / ny; const [a, b] = sugarP(u, v); const z = melyseg(u, v); p.setXYZ(i, a * z, b * z, -z); }
    const mat = new THREE.MeshBasicMaterial({ map: kepTex(k), transparent: true, depthTest: false, depthWrite: false }); const hal = new THREE.Mesh(g, mat); hal.frustumCulled = false;
    // a négy sarokból a keret valódi síkja: paralelogramma, amelynek vetülete pont a megadott négyszög
    const negyszog = (q) => {
      const s = q.map(([u, v]) => [...sugarP(u, v), -1]); // l1*s1 - l2*s2 + l3*s3 = s0
      const D = (a, b, e) => a[0] * (b[1] * e[2] - b[2] * e[1]) - a[1] * (b[0] * e[2] - b[2] * e[0]) + a[2] * (b[0] * e[1] - b[1] * e[0]); const n2 = s[2].map((w) => -w); const D0 = D(s[1], n2, s[3]);
      const l = [1, D(s[0], n2, s[3]) / D0, D(s[1], s[0], s[3]) / D0, D(s[1], n2, s[0]) / D0]; const z = q.reduce((o, [u, v]) => o + melyseg(u, v), 0) / 4 / (l.reduce((o, w) => o + w, 0) / 4);
      return s.map((w, i) => w.map((e) => e * l[i] * z));
    };
    return { hal, arnyalat: T.arnyalat, keretek: T.keretek.map(negyszog), kijelzo: T.kijelzo && negyszog(T.kijelzo), be: 0, kozep: T.keretek.map((q) => sugarP(q.reduce((o, w) => o + w[0], 0) / 4, q.reduce((o, w) => o + w[1], 0) / 4)) };
  }
  // ---------- tabló: a funkció képe és neve, messziről is olvashatóan ----------
  function tablo(k, f) {
    const c = document.createElement('canvas'); c.width = 960; c.height = 720; const x = c.getContext('2d');
    x.drawImage(k, k.width * 0.432, k.height * 0.112, k.width * 0.51, k.height * 0.5, 0, 0, 960, 530);
    let g = x.createLinearGradient(0, 470, 0, 720); g.addColorStop(0, 'rgba(12,40,33,0)'); g.addColorStop(0.22, '#12382e'); g.addColorStop(1, '#0a211b'); x.fillStyle = g; x.fillRect(0, 470, 960, 250);
    x.textAlign = 'center'; let m = 92; do { x.font = `700 ${m}px "Playfair Display", Georgia, serif`; m -= 4; } while (x.measureText(f.cim).width > 880 && m > 40);
    x.fillStyle = '#fff8e8'; x.fillText(f.cim, 480, 628); x.fillStyle = '#e7c774'; m = 40; do { x.font = `400 ${m}px Inter, sans-serif`; m -= 2; } while (x.measureText(f.alcim).width > 890 && m > 22); x.fillText(f.alcim, 480, 688);
    g = x.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, 'rgba(255,214,150,.2)'); g.addColorStop(0.35, 'rgba(255,214,150,0)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); x.fillStyle = g; x.fillRect(0, 0, 960, 720);
    x.strokeStyle = 'rgba(8,16,13,.75)'; x.lineWidth = 10; x.strokeRect(0, 0, 960, 720); return kepTex(c);
  }
  let kepek; const termek = {};
  try { [kepek, termek[tema]] = await Promise.all([Promise.all(funkciok.map((f) => betolt(f.kep))), terem(tema), Promise.race([document.fonts.load('700 40px "Playfair Display"', 'őűA'), new Promise((r) => { setTimeout(r, 2500); })])]); } catch (e) { ren.dispose(); throw e; }
  const tablok = kepek.map((k, i) => tablo(k, funkciok[i]));
  // négy sarokpontból álló, a sarkokkal mozgatható lap
  const lap = (anyag, rend) => { const g = new THREE.PlaneGeometry(1, 1); const m = new THREE.Mesh(g, anyag); m.frustumCulled = false; m.renderOrder = rend; S.add(m); m.sarkok = (q) => { const p = g.attributes.position; [0, 1, 3, 2].forEach((s, i) => p.setXYZ(i, ...q[s])); p.needsUpdate = true; }; return m; };
  const anyag = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...o });
  const keretKep = (() => { const c = document.createElement('canvas'); c.width = 1040; c.height = 800; const x = c.getContext('2d'); for (let i = 0; i < 40; i++) { const f = i / 39; const v = 0.55 + 0.45 * Math.sin(f * Math.PI * 2.4 + 0.4); x.strokeStyle = `rgb(${90 + 150 * v | 0},${62 + 122 * v | 0},${22 + 78 * v | 0})`; x.lineWidth = 2; x.strokeRect(i, i, 1040 - 2 * i, 800 - 2 * i); } return kepTex(c); })();
  for (const n of Object.keys(TERMEK)) if (termek[n]) S.add(termek[n].hal);
  const falon = Array.from({ length: HELY }, () => lap(anyag({ map: tablok[0] }), 2)); const kijelzo = lap(anyag({ map: tablok[0] }), 2); const keret = lap(anyag({ map: keretKep }), 5); const elol = lap(anyag({ map: tablok[0] }), 6);

  // ---------- állapot ----------
  let W = 1; let M = 1; let g = nyugodt ? 0 : -0.35; let cel = 0; let fok = null; let fk = 0; let aktiv = -1; let utolso = performance.now(); let latszik = true; let most = tema; let eger = [0, 0]; let egerM = [0, 0];
  let arany2 = Math.min(window.devicePixelRatio || 1, W < 760 ? 1.5 : 1.75); let lassu = 0; let ossz = 0; termek[tema].be = 1;
  const allas = () => Math.round(g); const oldal = (n) => Math.floor(n / HELY);
  const jelol = (i) => { if (i !== aktiv) { aktiv = i; onAktiv(i); } };
  const legkozelebb = (i) => { const a = Math.round(cel); return a + mod(i - a + (DB >> 1), DB) - (DB >> 1); };
  function fokusz(n, i) { fok = { n, i }; cel = n; if (nyugodt) { g = n; fk = 1; } jelol(i); onFokusz(i); rajzolni = true; }
  function vissza() { if (!fok) return; fok = null; onFokusz(null); rajzolni = true; }
  const leptet = (d) => { const n = Math.round(cel) + d; if (fok) { fk = 0; fokusz(n, mod(n, DB)); } else { cel = n; if (nyugodt) g = n; } rajzolni = true; };

  // a kamera: eltolt látómezőben pásztáz, közben oldalra és előre is lép, ettől válik el az előtér a háttértől
  const nezet = (n, sor) => { const T = termek[most] || termek[tema]; const k = T.kozep[sor]; const allo = W < M; const hy = TY / (allo ? 1.32 : 1.2); let hw = hy * W / M; let hh = hy; if (hw > TX / 1.14) { hw = TX / 1.14; hh = hw * M / W; } // fekvő képernyőn a séta végigviszi a tekintetet a termen, állón mindig a soron lévő tabló van középen, a szövegek fölött
    return { x: allo ? k[0] : (sor / (HELY - 1) * 2 - 1) * (TX - hw) * 0.78, y: allo ? hh - TY : TY - hh, hw, hh }; };
  const vet = new THREE.Vector3(); const kepernyo = (q) => q.map((p) => { vet.set(...p).project(cam); return [vet.x, vet.y]; });
  function rajz() {
    // két terem között átsétálunk: rövid sötétedés, közben cserélődnek a tablók
    const also = Math.floor(g); const f = g - also; const hatar = mod(also, HELY) === HELY - 1; let sot = 1; let lep = 0; let v; let lapSzam;
    if (hatar && f > 0) { const elso = f < 0.5; lapSzam = oldal(elso ? also : also + 1); v = nezet(0, elso ? HELY - 1 : 0); const t = elso ? f * 2 : (1 - f) * 2; sot = 1 - sima(t); lep = (elso ? 1 : -1) * sima(t); } else { lapSzam = oldal(also); const s = mod(also, HELY); const a = nezet(0, s); const b = nezet(0, Math.min(HELY - 1, s + 1)); v = { ...a, x: mix(a.x, b.x, sima(f)) }; }
    const e = sima(fk); const nagy = (1 - 0.1 * e) * (1 - 0.12 * Math.max(0, lep)); const hw = v.hw * nagy; const hh = v.hh * nagy; const hx = Math.max(0, TX - hw); const cx = szorit(v.x + egerM[0] * 0.03, -hx * 0.78, hx * 0.78); const cy = szorit(v.y + egerM[1] * 0.012, -(TY - hh), TY - hh);
    const tx = szorit(cx * 0.75 + egerM[0] * 0.1, -1, 1) * Math.min(0.32, Math.max(0, TX - hw - Math.abs(cx)) * KOZEL); const nz = 0.05;
    cam.position.set(tx, 0, 0); cam.projectionMatrix.makePerspective((cx - hw - tx / 9) * nz, (cx + hw - tx / 9) * nz, (cy + hh) * nz, (cy - hh) * nz, nz, 60); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    const feny = sot * (1 - 0.62 * e); const fo = termek[most]; const osszes = Object.values(termek); let alap = null;
    osszes.forEach((T) => { T.hal.visible = T.be > 0.001; T.hal.material.color.setScalar(feny); T.hal.renderOrder = T === fo ? 1 : 0; T.hal.material.opacity = T === fo && T.be < 1 ? T.be : 1; if (T.hal.visible && T !== fo) alap = T; });
    const T = fo.be >= 0.5 || !alap ? fo : alap; const at = alap ? Math.abs(fo.be - 0.5) * 2 : 1; // témaváltás felénél a tablók az új keretekbe kerülnek
    falon.forEach((m, s) => { const i = mod(lapSzam * HELY + s, DB); m.material.map = tablok[i]; m.material.color.set(T.arnyalat).multiplyScalar(feny); m.material.opacity = at; m.sarkok(T.keretek[s]); m.userData = { n: lapSzam * HELY + s, i, q: T.keretek[s] }; });
    kijelzo.visible = !!T.kijelzo; if (T.kijelzo) { const i = mod(allas(), DB); kijelzo.material.map = tablok[i]; kijelzo.material.color.setScalar(feny); kijelzo.material.opacity = at; kijelzo.sarkok(T.kijelzo); kijelzo.userData = { n: allas(), i, q: T.kijelzo }; }
    // a kiválasztott tabló a kerettel együtt a néző elé lép
    elol.visible = keret.visible = fk > 0.002 && !!elol.userData.q;
    if (elol.visible) { const z = 1.6; const ax = Math.min(hw * (W < M ? 0.9 : 0.62), hh * 0.58 * 4 / 3); const ay = ax * 0.75; const kx = cx * z + tx * (1 - z / 9); const ky = (cy + hh * (W < M ? 0.36 : 0.3)) * z; const veg = (o) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [kx + a * ax * o * z, ky + b * (ay + ax * (o - 1)) * z, -z]); const q0 = elol.userData.q; const nov = (q, o) => { const c = [0, 1, 2].map((j) => q.reduce((w, p) => w + p[j], 0) / 4); return q.map((p) => p.map((w, j) => c[j] + (w - c[j]) * o)); }; const koz = (a, b) => a.map((p, i) => p.map((w, j) => mix(w, b[i][j], e))); elol.sarkok(koz(q0, veg(1))); keret.sarkok(koz(nov(q0, 1.09), veg(1.085))); elol.material.opacity = keret.material.opacity = Math.min(1, fk * 6); }
    ren.render(S, cam);
  }
  function kocka(now) {
    const telt = now - utolso; utolso = now; const dt = Math.min(0.1, telt / 1000); const kov = (ido) => (nyugodt ? 1 : 1 - Math.exp(-dt / ido));
    if (Math.abs(cel - g) > 5e-4) { g += (cel - g) * kov(0.3); rajzolni = true; } else g = cel;
    const fc = fok ? 1 : 0; if (fok && fk < 0.02) { const q = [...falon, kijelzo].find((m) => m.userData.i === fok.i && m.userData.n === fok.n)?.userData.q; if (q) { elol.userData.q = q; elol.material.map = tablok[fok.i]; } }
    if (fk !== fc && (!fok || Math.abs(cel - g) < 0.35)) { fk = nyugodt ? fc : szorit(fk + (fc ? 1 : -1) * dt / 0.75, 0, 1); rajzolni = true; }
    for (const [n, T] of Object.entries(termek)) { if (n === most && T.be < 1) { T.be = nyugodt ? 1 : Math.min(1, T.be + dt / 0.45); if (T.be >= 1) for (const [k, U] of Object.entries(termek)) if (k !== most) U.be = 0; rajzolni = true; } }
    for (const j of [0, 1]) if (Math.abs(eger[j] - egerM[j]) > 0.002) { egerM[j] += (eger[j] - egerM[j]) * kov(0.35); rajzolni = true; }
    if (!fok) jelol(mod(allas(), DB));
    if (!rajzolni) { lassu = ossz = 0; return; } rajzolni = false; // álló képnél nem dolgozik a videokártya
    if (telt < 250) { ossz++; if (telt > 34) lassu++; if (ossz >= 45) { if (lassu > 22 && arany2 > 0.75) { arany2 = Math.max(0.75, arany2 * 0.8); meret(); } lassu = ossz = 0; } }
    rajz();
  }
  function meret() { W = hely.clientWidth || 1; M = hely.clientHeight || 1; ren.setPixelRatio(arany2); ren.setSize(W, M); rajzolni = true; }
  const futas = () => { ren.setAnimationLoop(latszik && !document.hidden ? kocka : null); utolso = performance.now(); rajzolni = true; };

  // ---------- egér és érintés: oldalra húzva séta, kattintva közelítés; függőlegesen az oldal görög ----------
  const hol = (e) => { const b = el.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; };
  const benne = ([x, y], q) => { let j = 0; for (let i = 0; i < 4; i++) { const [a, b] = q[i]; const [c, d] = q[(i + 1) % 4]; if ((c - a) * (y - b) - (d - b) * (x - a) > 0) j++; } return j === 0 || j === 4; };
  const talal = (e) => { const p = hol(e); if (fok && elol.visible) return benne(p, kepernyo(elol.negy || [])) ? 'elol' : null; return [...falon, ...(kijelzo.visible ? [kijelzo] : [])].find((m) => m.userData.q && benne(p, kepernyo(m.userData.q)))?.userData; };
  { const regi = elol.sarkok; elol.sarkok = (q) => { elol.negy = q; regi(q); }; }
  let le = null; const vege = () => { le = null; el.classList.remove('huz'); };
  el.addEventListener('pointerdown', (e) => { if (e.button) return; le = { x: e.clientX, cel, huz: false }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !nyugodt) eger = hol(e);
    if (!le) { if (e.pointerType === 'mouse') el.classList.toggle('kepen', !!talal(e)); return; }
    const dx = e.clientX - le.x; if (!le.huz && Math.abs(dx) > 9) { le.huz = true; el.classList.add('huz'); vissza(); le.cel = cel; } if (le.huz) { cel = le.cel - dx / (W < 760 ? 150 : 260); rajzolni = true; }
  });
  el.addEventListener('pointerup', (e) => { const huzott = le?.huz; const volt = le; vege(); if (!volt) return; if (huzott) { cel = Math.round(cel); return; } const u = talal(e); if (u === 'elol') onNyit(fok.i); else if (!u) vissza(); else fokusz(u.n, u.i); });
  el.addEventListener('pointercancel', () => { vege(); cel = Math.round(cel); }); el.addEventListener('pointerleave', () => { eger = [0, 0]; }); el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!bontva) onHiba(); });
  const ro = new ResizeObserver(meret); const io = new IntersectionObserver(([x]) => { latszik = x.isIntersecting; futas(); }); document.addEventListener('visibilitychange', futas);

  async function temaValt(uj) { most = termek[uj] ? uj : most; if (!termek[uj]) { try { const T = await terem(uj); if (bontva) return; termek[uj] = T; S.add(T.hal); if (temaValt.kert === uj) most = uj; } catch { return; } } if (temaValt.kert !== uj) return; termek[uj].be = termek[uj].be >= 1 && Object.values(termek).every((T) => T === termek[uj] || !T.be) ? 1 : 0; for (const [n, T] of Object.entries(termek)) if (n !== uj && T.be > 0) T.be = 1; if (!Object.entries(termek).some(([n, T]) => n !== uj && T.be > 0)) termek[uj].be = 1; rajzolni = true; }
  temaValt.kert = tema;
  el.setAttribute('aria-hidden', 'true'); hely.append(el); meret(); rajz(); kocka(performance.now()); ro.observe(hely); io.observe(hely); futas();
  return {
    leptet, vissza, fokusz: (i) => { fk = 0; fokusz(legkozelebb(i), i); }, tema: (t) => { if (temaValt.kert !== t) { temaValt.kert = t; temaValt(t); } },
    bont() { bontva = true; ren.setAnimationLoop(null); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', futas); S.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); tablok.forEach((t) => t.dispose()); el.remove(); ren.dispose(); ren.forceContextLoss(); },
  };
}
