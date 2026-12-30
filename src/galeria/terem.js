// Az íves képtár 3D-ben. Csak megjelenítés: a szövegek a funkciok.js-ben, a gombok a Galeria.jsx-ben vannak.
// A folyosó két hengerfal között fut; a kamera a körön halad, th a helye a körön (előre: csökken).
import * as THREE from 'three';
import { epitEpulet, TEREM_KEPEK } from './epulet.js';

const R = 18; const R0 = 12.2; const H = 5.4; const PW = 2.5; const PH = PW * 9 / 16; const PY = 2.02; // méterben: külső és belső fal, magasság, kép
const KULSO = 24; const BELSO = 12; const LEP = 2 * Math.PI / KULSO; const ELORE = 0.2;
const KOR = 2 * Math.PI; const mod = (a, n) => ((a % n) + n) % n; const mix = (a, b, t) => a + (b - a) * t; const tav = (a, b) => mod(a - b + Math.PI, KOR) - Math.PI;
const betolt = (src) => new Promise((ok, nem) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nem; i.src = src; });

export async function epitTerem({ hely, funkciok, nyugodt, tema = 'dark', onAktiv, onFokusz, onNyit, onHiba }) {
  const gyenge = window.matchMedia('(pointer: coarse)').matches || hely.clientWidth < 760; // telefon: kevesebb részlet, egyszerűbb tükröződés
  // gyenge vagy szoftveres megjelenítésnél nem indul el: ilyenkor az állókép marad
  const ren = new THREE.WebGLRenderer({ antialias: true, failIfMajorPerformanceCaveat: true });
  ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.15; let kepek; let anyagKepek;
  try {
    [kepek, anyagKepek] = await Promise.all([Promise.all(funkciok.map((f) => betolt(f.kep))), Promise.all(TEREM_KEPEK.map(betolt)), Promise.race([document.fonts.load('700 40px "Playfair Display"', 'őűA'), new Promise((r) => { setTimeout(r, 2500); })])]);
  } catch (e) { ren.dispose(); throw e; }
  const DB = funkciok.length; const el = ren.domElement; const S = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(56, 1, 0.05, 80); const an = Math.min(8, ren.capabilities.getMaxAnisotropy());
  const vaszon = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; };
  const mat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });

  // az épület (falak, boltozat, padló, keretek, lámpák, szobrok) az epulet.js-ben, itt csak a tablók és a feliratok
  let rajzolni = true; const takarit = []; const epulet = epitEpulet({ S, ren, kepek: anyagKepek, meretek: { R, R0, KULSO, BELSO, LEP, PW, PH, PY }, tema, gyenge, betolt, ujrarajzol: () => { rajzolni = true; }, el: takarit });
  const mKep = kepek.map((k) => { const t = new THREE.Texture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; t.needsUpdate = true; return mat({ map: t, color: '#e9e4d8' }); });
  const mFelirat = funkciok.map((f) => mat({ transparent: true, depthWrite: false, map: vaszon(760, 170, (x) => { const g = x.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, '#5b3c1d'); g.addColorStop(1, '#2a190c'); x.fillStyle = g; x.beginPath(); x.roundRect(4, 4, 752, 162, 12); x.fill(); x.strokeStyle = '#c9a24b'; x.lineWidth = 6; x.stroke(); x.textAlign = 'center'; x.fillStyle = '#fffdf7'; x.font = '700 62px "Playfair Display", Georgia, serif'; x.fillText(f.cim, 380, 78, 700); x.fillStyle = '#e7c774'; x.font = '400 36px Inter, sans-serif'; x.fillText(f.alcim, 380, 134, 700); }) }));
  const sik = new THREE.PlaneGeometry(PW, PH); const celok = [];
  const lap = (g, m, x, y, z, rend = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.renderOrder = rend; return q; };
  const gFelirat = new THREE.PlaneGeometry(1.5, 1.5 * 170 / 760); const E = 0.1; // ennyivel áll el a sík kép az ívelt faltól
  const akaszt = (i, th, kulso) => {
    const g = new THREE.Group(); const r = kulso ? R - 0.02 : R0 + 0.02; g.position.set(r * Math.cos(th), 0, r * Math.sin(th)); g.lookAt(kulso ? new THREE.Vector3() : g.position.clone().multiplyScalar(2)); S.add(g);
    const kep = lap(sik, mKep[i], 0, PY, E + 0.062); const felirat = lap(gFelirat, mFelirat[i], 0, 0.66, 0.075); kep.userData = { i, th, kulso, felirat, kep }; celok.push(kep);
    const tukor = lap(sik, mKep[i], 0, PY, E + 0.062); const tartot = new THREE.Group(); tartot.position.copy(g.position); tartot.quaternion.copy(g.quaternion); tartot.add(tukor); epulet.tukor.add(tartot);
    g.add(kep, felirat);
  };
  for (let s = 0; s < KULSO; s++) akaszt(s % DB, -s * LEP, true);
  for (let s = 0; s < BELSO; s++) akaszt((s * 5 + 7) % DB, -(s + 0.5) * KOR / BELSO, false);

  // kamera: th, r, yaw (merre néz), y, pitch
  let W = 1; let M = 1; const allo = () => W < M; let p; let cel = ELORE; let siklas = null; let fok = null; let utolso = performance.now(); let latszik = true; let aktiv = -1; let arany2 = Math.min(window.devicePixelRatio || 1, gyenge ? 1.5 : 1.75); let lassu = 0; let ossz = 0;
  const seta = (th) => (allo() ? { th, r: 15.5, yaw: -0.02, y: 1.95, pitch: -0.24 } : { th, r: 15.4, yaw: -0.22, y: 1.85, pitch: -0.13 });
  const kozel = (u) => { const t = Math.tan(cam.fov * Math.PI / 360); const d = Math.min(5.3, Math.max(PH / 2 / (t * 0.47), PW / 2 / (t * cam.aspect * (allo() ? 0.88 : 0.62)))); return { th: p.th + tav(u.th, p.th), r: u.kulso ? R - d : R0 + d, yaw: (u.kulso ? 1 : -1) * Math.PI / 2, y: PY - t * d * 0.24, pitch: 0 }; };
  p = nyugodt ? seta(ELORE) : { ...seta(ELORE + 0.16), r: 15 };
  const indul = (b, ido = 950) => { siklas = { a: { ...p }, b, t0: performance.now(), ido: nyugodt ? 0 : ido }; rajzolni = true; };
  const jelol = (i) => { if (i !== aktiv) { aktiv = i; onAktiv(i); } };
  const kozeli = (i) => celok.map((c) => c.userData).filter((u) => u.kulso && u.i === i).sort((a, b) => Math.abs(tav(a.th, p.th)) - Math.abs(tav(b.th, p.th)))[0];
  function fokusz(u, ido) { if (fok) fok.felirat.visible = true; fok = u; u.felirat.visible = false; indul(kozel(u), ido); jelol(u.i); onFokusz(u.i); }
  function vissza() { if (!fok) return; fok.felirat.visible = true; fok = null; cel = p.th + ELORE; indul(seta(cel)); onFokusz(null); }
  const leptet = (d) => { if (fok) fokusz(kozeli(mod(fok.i + d, DB)), 1100); else { cel = (Math.round((cel - ELORE) / LEP) - d) * LEP + ELORE; rajzolni = true; } };

  function kocka(now) {
    const telt = now - utolso; utolso = now; const dt = Math.min(0.1, telt / 1000);
    if (siklas) {
      const t = siklas.ido ? Math.min(1, Math.max(0, (performance.now() - siklas.t0) / siklas.ido)) : 1; const { a, b } = siklas; const k = 1 - (1 - t) ** 3;
      p = { th: mix(a.th, b.th, 1 - (1 - t) ** 4), yaw: mix(a.yaw, b.yaw, 1 - (1 - t) ** 2), r: mix(a.r, b.r, k), y: mix(a.y, b.y, k), pitch: mix(a.pitch, b.pitch, k) }; if (t >= 1) siklas = null; rajzolni = true;
    } else if (!fok && Math.abs(cel - p.th) > 1e-4) { p = { ...seta(0), th: p.th + (cel - p.th) * (nyugodt ? 1 : 1 - Math.exp(-dt / 0.36)) }; rajzolni = true; }
    if (!fok) jelol(mod(Math.round((ELORE - (siklas ? siklas.b.th : p.th)) / LEP), DB));
    if (epulet.lep(performance.now())) rajzolni = true;
    if (!rajzolni) { lassu = ossz = 0; return; } // álló képnél nem dolgozik a videokártya
    rajzolni = false;
    if (telt < 250) { ossz++; if (telt > 34) lassu++; if (ossz >= 45) { if (lassu > 22 && arany2 > 0.75) { arany2 = Math.max(0.75, arany2 * 0.8); meret(); } else if (lassu > 30) epulet.tukor.visible = false; lassu = ossz = 0; } }
    const c = Math.cos(p.th); const s = Math.sin(p.th); const cy = Math.cos(p.yaw); const sy = Math.sin(p.yaw);
    cam.position.set(p.r * c, p.y, p.r * s); cam.lookAt(p.r * c + cy * s + sy * c, p.y + p.pitch, p.r * s - cy * c + sy * s);
    epulet.kamera(cam);
    ren.render(S, cam);
  }
  function meret() { W = hely.clientWidth || 1; M = hely.clientHeight || 1; ren.setPixelRatio(arany2); ren.setSize(W, M); cam.aspect = W / M; cam.fov = W < M ? 70 : 56; cam.updateProjectionMatrix(); epulet.ritkit(allo()); if (fok) { siklas = null; p = kozel(fok); } else if (!siklas) p = seta(p.th); rajzolni = true; }
  const futas = () => { ren.setAnimationLoop(latszik && !document.hidden ? kocka : null); utolso = performance.now(); };

  // egér és érintés: oldalra húzva séta, kattintva közelítés; függőlegesen az oldal görög
  const sugar = new THREE.Raycaster(); const talal = (e) => { const b = el.getBoundingClientRect(); sugar.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return sugar.intersectObjects(celok)[0]?.object.userData; };
  let le = null; const vege = () => { le = null; el.classList.remove('huz'); };
  el.addEventListener('pointerdown', (e) => { if (e.button) return; le = { x: e.clientX, cel, huz: false }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (!le) { if (e.pointerType === 'mouse') el.classList.toggle('kepen', !!talal(e)); return; }
    const dx = e.clientX - le.x; if (!le.huz && Math.abs(dx) > 7) { le.huz = true; el.classList.add('huz'); vissza(); le.cel = cel; } if (le.huz) { cel = le.cel + dx * (W < 760 ? 0.0042 : 0.0022); rajzolni = true; }
  });
  el.addEventListener('pointerup', (e) => { const h = !le || le.huz; vege(); if (h) return; const u = talal(e); if (!u) vissza(); else if (u === fok) onNyit(u.i); else fokusz(u); });
  el.addEventListener('pointercancel', vege); el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onHiba(); });
  // a lap görgetése finoman viszi előre a sétát
  let sy = window.scrollY; const gorget = () => { const d = Math.max(-120, Math.min(120, window.scrollY - sy)); sy = window.scrollY; if (!fok && !siklas && latszik && !nyugodt) cel -= d * 0.0005; };
  window.addEventListener('scroll', gorget, { passive: true });
  const ro = new ResizeObserver(meret); const io = new IntersectionObserver(([x]) => { latszik = x.isIntersecting; futas(); }); document.addEventListener('visibilitychange', futas);

  el.setAttribute('aria-hidden', 'true'); hely.append(el); meret(); if (!nyugodt) indul(seta(ELORE), 1500); kocka(performance.now()); ro.observe(hely); io.observe(hely); futas();
  return {
    leptet, vissza, tema: (t) => epulet.temaValt(t, nyugodt), fokusz: (i) => fokusz(kozeli(i), 1400),
    bont() { takarit.forEach((f) => f()); ren.setAnimationLoop(null); ro.disconnect(); io.disconnect(); window.removeEventListener('scroll', gorget); document.removeEventListener('visibilitychange', futas); S.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.bumpMap?.dispose(); o.material.dispose(); o.dispose?.(); } }); el.remove(); ren.dispose(); ren.forceContextLoss(); },
  };
}
