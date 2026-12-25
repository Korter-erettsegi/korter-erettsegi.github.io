// Az íves képtár 3D-ben. Csak megjelenítés: a szövegek a funkciok.js-ben, a gombok a Galeria.jsx-ben vannak.
// A folyosó két hengerfal között fut; a kamera a körön halad, th a helye a körön (előre: csökken).
import * as THREE from 'three';

const R = 18; const R0 = 12.2; const H = 5.4; const PW = 2.5; const PH = PW * 9 / 16; const PY = 2.02; // méterben: külső és belső fal, magasság, kép
const KULSO = 24; const BELSO = 12; const LEP = 2 * Math.PI / KULSO; const ELORE = 0.2;
const KOR = 2 * Math.PI; const mod = (a, n) => ((a % n) + n) % n; const mix = (a, b, t) => a + (b - a) * t; const tav = (a, b) => mod(a - b + Math.PI, KOR) - Math.PI;
const DISZ = './assets/galeria/disz/'; // díszítőelemek: átlátszó hátterű WebP-k (szobrok, pilaszter, vitrin, armilláris gömb, lámpa)
const SZOBROK = ['sokratesz', 'hupatia', 'leonardo', 'gutenberg', 'szent-istvan', 'matyas', 'szechenyi', 'kossuth'];
const betolt = (src) => new Promise((ok, nem) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nem; i.src = src; });

// színvilág témánként: sötét = mély zöldesszürke fal, meleg arany; világos = elefántcsont fal, márványpadló, sötétzöld lábazat
const PALETTA = {
  dark: { hatter: '#0b1615', fal: ['#0c1a18', '#1d3631', '#18302b', '#0f211e'], minta: 'rgba(232,200,115,.07)', labazat: '#0a1513', plafon: '#0b1715', kockaA: '#2a443e', kockaB: '#13231f', kockaSzin: '#d5ddd8' },
  light: { hatter: '#d9d2c1', fal: ['#e8e0cc', '#f4eedf', '#efe7d4', '#e2d8c1'], minta: 'rgba(138,101,36,.10)', labazat: '#173e32', plafon: '#ddd5c2', kockaA: '#f1ece1', kockaB: '#d8d0bf', kockaSzin: '#ffffff' },
};

export async function epitTerem({ hely, funkciok, nyugodt, tema = 'dark', onAktiv, onFokusz, onNyit, onHiba }) {
  const P = PALETTA[tema] || PALETTA.dark;
  // gyenge vagy szoftveres megjelenítésnél nem indul el: ilyenkor az állókép marad
  const ren = new THREE.WebGLRenderer({ antialias: true, failIfMajorPerformanceCaveat: true });
  let kepek; let lampaKep = null;
  try {
    [kepek, lampaKep] = await Promise.all([Promise.all(funkciok.map((f) => betolt(f.kep))), betolt(`${DISZ}kepvilagito-lampa.webp`).catch(() => null), Promise.race([document.fonts.load('700 40px "Playfair Display"', 'őűA'), new Promise((r) => { setTimeout(r, 2500); })])]);
  } catch (e) { ren.dispose(); throw e; }
  const DB = funkciok.length; const el = ren.domElement; const S = new THREE.Scene(); S.background = new THREE.Color(P.hatter); S.fog = new THREE.Fog(P.hatter, 7, 27);
  const cam = new THREE.PerspectiveCamera(56, 1, 0.05, 80); const an = Math.min(8, ren.capabilities.getMaxAnisotropy());
  const vaszon = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; };
  const mat = (o) => new THREE.MeshBasicMaterial(o); const add = (g, m) => { const x = new THREE.Mesh(g, m); S.add(x); return x; };

  // kárpit, lábazat aranyléccel (a téma színeivel)
  const fal = (n) => { const t = vaszon(512, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); [[0, P.fal[0]], [0.3, P.fal[1]], [0.72, P.fal[2]], [1, P.fal[3]]].forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = P.minta; x.lineWidth = 2;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const a = 32 + i * 64 + (j % 2) * 32; const b = 46 + j * 58; x.beginPath(); x.moveTo(a, b - 18); x.quadraticCurveTo(a + 17, b, a, b + 18); x.quadraticCurveTo(a - 17, b, a, b - 18); x.stroke(); }
    x.fillStyle = P.labazat; x.fillRect(0, 408, w, 104); x.fillStyle = '#b88a30'; x.fillRect(0, 402, w, 5); x.fillRect(0, 499, w, 3); x.fillRect(0, 34, w, 4); x.fillStyle = '#e7c774'; x.fillRect(0, 402, w, 1.5);
    x.strokeStyle = 'rgba(166,124,44,.55)'; for (const a of [22, 278]) x.strokeRect(a, 424, 212, 60);
  }); t.wrapS = THREE.RepeatWrapping; t.repeat.x = n; return t; };
  add(new THREE.CylinderGeometry(R, R, H, 168, 1, true).translate(0, H / 2, 0), mat({ map: fal(KULSO), side: THREE.BackSide }));
  add(new THREE.CylinderGeometry(R0, R0, H, 140, 1, true).translate(0, H / 2, 0), mat({ map: fal(BELSO) }));
  add(new THREE.RingGeometry(R0, R, 168, 1).rotateX(Math.PI / 2).translate(0, H, 0), mat({ color: P.plafon }));
  // félig áttetsző kockás kőpadló: alatta a képek fejjel lefelé, mint a tükörképük
  const pf = vaszon(512, 512, (x) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = (i + j) % 2 ? P.kockaA : P.kockaB; x.fillRect(i * 256, j * 256, 256, 256); } x.strokeStyle = 'rgba(231,199,116,.5)'; x.lineWidth = 3; for (const a of [0, 256, 512]) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, 512); x.moveTo(0, a); x.lineTo(512, a); x.stroke(); } });
  pf.wrapS = pf.wrapT = THREE.RepeatWrapping; pf.repeat.set(18, 18);
  add(new THREE.RingGeometry(R0, R, 168, 1).rotateX(-Math.PI / 2), mat({ map: pf, color: P.kockaSzin, transparent: true, opacity: 0.8 })).renderOrder = 2;

  // képek: keret, árnyék, képlámpa, fény, felirat
  const feny = vaszon(256, 384, (x) => { x.translate(128, 120); x.scale(1, 1.25); const g = x.createRadialGradient(0, 0, 0, 0, 0, 128); [[0, 0.85], [0.35, 0.42], [0.7, 0.12], [1, 0]].forEach(([a, o]) => g.addColorStop(a, `rgba(255,200,125,${o})`)); x.fillStyle = g; x.fillRect(-128, -128, 256, 330); });
  const arny = vaszon(128, 96, (x) => { x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 18; x.shadowOffsetX = 200; x.fillRect(-180, 18, 88, 60); });
  const mKep = kepek.map((k) => { const t = new THREE.Texture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; t.needsUpdate = true; return mat({ map: t, color: '#e9e4d8' }); });
  const mTukor = mKep.map((m) => mat({ map: m.map, color: '#e9e4d8', side: THREE.DoubleSide }));
  const mFelirat = funkciok.map((f) => mat({ transparent: true, depthWrite: false, map: vaszon(760, 170, (x) => { x.fillStyle = '#fffdf7'; x.font = '700 62px "Playfair Display", Georgia, serif'; x.fillText(f.cim, 6, 66); x.fillStyle = '#e7c774'; x.font = '400 36px Inter, sans-serif'; x.fillText(f.alcim, 8, 126); }) }));
  const mFeny = mat({ map: feny, transparent: true, depthWrite: false }); const mArny = mat({ map: arny, transparent: true, depthWrite: false }); const arany = mat({ color: '#c9a24b' }); const sotet = mat({ color: '#8a6524' });
  const sik = new THREE.PlaneGeometry(PW, PH); const celok = [];
  const lap = (g, m, x, y, z, rend = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.renderOrder = rend; return q; };
  const gArny = new THREE.PlaneGeometry(PW * 1.25, PH * 1.32); const gFelirat = new THREE.PlaneGeometry(1.9, 1.9 * 170 / 760);
  const gKeret = new THREE.BoxGeometry(PW + 0.2, PH + 0.2, 0.1); const gBelso = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.02); const gLampa = new THREE.CylinderGeometry(0.028, 0.028, PW * 0.42, 10).rotateZ(Math.PI / 2);
  const hajlitott = (r, jel) => { const g = new THREE.PlaneGeometry(PW * 1.55, PH * 2.1, 24, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, jel * (r - Math.sqrt(r * r - p.getX(i) ** 2))); return g; };
  const gFeny = [hajlitott(R0, -1), hajlitott(R, 1)]; const E = 0.1; // ennyivel áll el a sík kép az ívelt faltól
  const tex = (k) => { const t = new THREE.Texture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; t.needsUpdate = true; return t; };
  const DISZSZIN = tema === 'light' ? '#ffffff' : '#ddd8cc';
  const mLampa = lampaKep && mat({ map: tex(lampaKep), color: DISZSZIN, transparent: true, alphaTest: 0.05, depthWrite: false });
  const gLampaKep = lampaKep && new THREE.PlaneGeometry(PW * 0.5, PW * 0.5 * lampaKep.height / lampaKep.width);
  const akaszt = (i, th, kulso) => {
    const g = new THREE.Group(); const r = kulso ? R - 0.02 : R0 + 0.02; g.position.set(r * Math.cos(th), 0, r * Math.sin(th)); g.lookAt(kulso ? new THREE.Vector3() : g.position.clone().multiplyScalar(2)); S.add(g);
    const kep = lap(sik, mKep[i], 0, PY, E + 0.062); const felirat = lap(gFelirat, mFelirat[i], -PW / 2 + 0.95, PY - PH / 2 - 0.36, E); kep.userData = { i, th, kulso, felirat, kep }; celok.push(kep);
    const tukor = lap(sik, mTukor[i], 0, -PY, E); tukor.scale.y = -1;
    g.add(lap(gFeny[+kulso], mFeny, 0, PY + 0.12, 0.012, 1), lap(gArny, mArny, 0.04, PY - 0.09, E - 0.045, 1), lap(gKeret, arany, 0, PY, E), lap(gBelso, sotet, 0, PY, E + 0.048), kep, (mLampa ? lap(gLampaKep, mLampa, 0, PY + PH / 2 + 0.2, E + 0.16, 3) : lap(gLampa, arany, 0, PY + PH / 2 + 0.24, 0.24)), felirat, tukor);
  };
  for (let s = 0; s < KULSO; s++) akaszt(s % DB, -s * LEP, true);
  for (let s = 0; s < BELSO; s++) akaszt((s * 5 + 7) % DB, -(s + 0.5) * KOR / BELSO, false);

  // díszítőelemek a külső fal képei közötti szakaszokon (csak látvány: nem kattinthatók, nincs felirat).
  // Ritmus: minden harmadik szakaszon szobor (8 db), mellette pilaszter, a maradékon felváltva vitrin és armilláris gömb.
  // Az álló alakok a kamera felé fordulnak (függőleges tengely körül), a pilaszter a falon marad. Utólag töltődnek be.
  const diszek = []; let lebontva = false; // { m, fordul, ritka }
  const szakasz = (s) => -(s + 0.5) * LEP;
  const diszTerv = [];
  for (let s = 0; s < KULSO; s++) {
    if (s % 3 === 1) diszTerv.push({ f: `${SZOBROK[(s - 1) / 3]}.webp`, s, h: 2.15, r: R - 0.62, fordul: true, ritka: (s - 1) / 3 % 2 === 1 });
    else if (s % 3 === 0) diszTerv.push({ f: 'pilaszter.webp', s, h: 3.1, r: R - 0.06, fordul: false, ritka: true });
    else diszTerv.push({ f: s % 6 === 2 ? 'vitrin.webp' : 'armillaris-gomb.webp', s, h: s % 6 === 2 ? 0.95 : 1.45, r: R - 0.7, fordul: true, ritka: true });
  }
  const diszLathato = () => { const mobil = allo(); for (const d of diszek) d.m.visible = !(mobil && d.ritka); };
  Promise.all([...new Set(diszTerv.map((d) => d.f))].map((f) => betolt(DISZ + f).then((k) => [f, k], () => [f, null]))).then((lista) => {
    if (lebontva) return; // közben lebontották
    const kepek2 = Object.fromEntries(lista); const anyag = {};
    for (const d of diszTerv) {
      const k = kepek2[d.f]; if (!k) continue;
      anyag[d.f] ||= mat({ map: tex(k), color: DISZSZIN, transparent: true, alphaTest: 0.35 });
      const w = d.h * k.width / k.height; const th = szakasz(d.s);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d.h).translate(0, d.h / 2, 0), anyag[d.f]);
      m.position.set(d.r * Math.cos(th), 0.01, d.r * Math.sin(th));
      if (!d.fordul) m.lookAt(0, 0.01, 0);
      S.add(m); diszek.push({ m, fordul: d.fordul, ritka: d.ritka });
    }
    diszLathato(); rajzolni = true;
  }).catch(() => { /* díszek nélkül is teljes a terem */ });

  // kamera: th, r, yaw (merre néz), y, pitch
  let W = 1; let M = 1; const allo = () => W < M; let p; let cel = ELORE; let siklas = null; let fok = null; let utolso = performance.now(); let rajzolni = true; let latszik = true; let aktiv = -1; let arany2 = Math.min(window.devicePixelRatio || 1, 1.75); let lassu = 0; let ossz = 0;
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
    if (!rajzolni) { lassu = ossz = 0; return; } // álló képnél nem dolgozik a videokártya
    rajzolni = false;
    if (telt < 250) { ossz++; if (telt > 34) lassu++; if (ossz >= 45) { if (lassu > 22 && arany2 > 0.75) { arany2 = Math.max(0.75, arany2 * 0.8); meret(); } lassu = ossz = 0; } }
    const c = Math.cos(p.th); const s = Math.sin(p.th); const cy = Math.cos(p.yaw); const sy = Math.sin(p.yaw);
    cam.position.set(p.r * c, p.y, p.r * s); cam.lookAt(p.r * c + cy * s + sy * c, p.y + p.pitch, p.r * s - cy * c + sy * s);
    for (const d of diszek) if (d.fordul && d.m.visible) d.m.rotation.y = Math.atan2(cam.position.x - d.m.position.x, cam.position.z - d.m.position.z);
    ren.render(S, cam);
  }
  function meret() { W = hely.clientWidth || 1; M = hely.clientHeight || 1; ren.setPixelRatio(arany2); ren.setSize(W, M); cam.aspect = W / M; cam.fov = W < M ? 70 : 56; cam.updateProjectionMatrix(); diszLathato(); if (fok) { siklas = null; p = kozel(fok); } else if (!siklas) p = seta(p.th); rajzolni = true; }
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
    leptet, vissza, fokusz: (i) => fokusz(kozeli(i), 1400),
    bont() { lebontva = true; ren.setAnimationLoop(null); ro.disconnect(); io.disconnect(); window.removeEventListener('scroll', gorget); document.removeEventListener('visibilitychange', futas); S.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); el.remove(); ren.dispose(); ren.forceContextLoss(); },
  };
}
