// Főtér – rétegezett rajzolómotor (canvas). Az állapotból építi fel a települést: terep → utak, tér → árnyékok → hátsó fal →
// épületek, növények, árusok, lakók mélység szerint → elülső fal → fények. Játékszabály nincs benne: azt a szerver dönti el.
import KEP from './kepek.json';
import { ALLOMAS, FASOR, LAMPA, W, H, TER, GY, LAP, TELEK, UTAK, FAK, KELLEK, STAND, meret, gyuru, KAPU, belul, epKep, udvarok, hajlit, halozat, kozel, utvonal } from './terv.js';

const TAU = Math.PI * 2; const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const vaszon = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

const FAZK = { house: 'ep_house', workshop: 'ep_house', market: 'ep_farm', farm: 'ep_farm', wood: 'ep_farm', storage: 'ep_farm', stone: 'ep_farm', metal: 'ep_farm', goldmine: 'ep_farm', hall: 'ep_hall', culture: 'ep_hall', mill: 'ep_mill', watch: 'ep_watch' };
const FUST = { r_haz: [.64, .02], r_kishaz: [.48, .04], r_polgarhaz: [.4, .03], r_vasut: [.63, .46], house_1: [.52, .12], house_2: [.49, .03], house_3: [.62, .03], house_4: [.45, .04], hall_2: [.75, .05], workshop_2: [.5, .1], workshop_3: [.36, .08], workshop_4: [.42, .12], mill_1: [.56, .02], gyar: [.36, .03] };

export function createFoter(cv, { base = './assets/korter/foter/', src = null, onPick, onCam, nyugi = false, keves = false } = {}) {
  const c = cv.getContext('2d'); const K = keves ? 1.1 : 1.5;   // a kisütött rétegek felbontása
  let sut = -9, fsut = -9; let S = null, dpr = 1, cw = 1, ch = 1, raf = 0, halt = false, utolso = 0, hov = null, tetelek = [], talaj = null, falH = null, falE = null, sarok = null, kulcs = '', falKulcs = '', G = null, Gsz = 0, nep = [], nepK = '', epit = {};
  const cam = { x: W / 2, y: H / 2, z: 1 };

  // ---- képek: csak azt tölti le, ami kell
  const im = {}; let varo = 0;
  const kep = (n) => {
    const i = im[n]; if (i) return i.ok ? i : null; if (!KEP[n]) return null;
    const e = im[n] = new Image(); varo++; e.onload = () => { e.ok = true; varo--; kulcs = falKulcs = ''; }; e.onerror = () => { varo--; if ((e.ujra = (e.ujra || 0) + 1) < 3) setTimeout(() => { varo++; e.src = cim(n); }, 1500 * e.ujra); }; e.src = cim(n); return null;
  };
  const cim = (n) => src?.[n] || `${base}${n}.webp`;
  const arny = {};   // elmosott árnyképek
  const arnykep = (n) => {
    if (arny[n]) return arny[n]; const i = kep(n); if (!i) return null; const w = 72, h = Math.max(8, Math.round(72 * i.height / i.width)); const a = vaszon(w + 12, h + 12), x = a.getContext('2d');
    x.drawImage(i, 6, 6, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1a1c2c'; x.fillRect(0, 0, w + 12, h + 12); const b = vaszon(w + 12, h + 12), y = b.getContext('2d'); y.globalAlpha = .12;
    for (let k = 0; k < 16; k++) y.drawImage(a, 2.4 * Math.cos(k * TAU / 8) * (k < 8 ? 1 : .5), 2.4 * Math.sin(k * TAU / 8) * (k < 8 ? 1 : .5)); return arny[n] = Object.assign(b, { mw: w, mh: h });
  };
  // a nap jobbról, elölről süt: az árnyék balra, kissé hátrafelé nyúlik
  const arnyek = (x, n, px, py, w, er = .5, mag = 1) => {
    const a = arnykep(n); if (!a) return; const i = im[n]; const h = w * i.height / i.width * mag; const s = w / a.mw, sy = h / a.mh; x.save(); x.globalAlpha = er; x.translate(px, py); x.transform(1, 0, .62, .2, 0, 0); x.drawImage(a, -w / 2 - 6 * s, -h - 6 * sy, a.width * s, a.height * sy); x.restore();
    folt(x, px - w * .05, py - w * .1, w * .5, w * .2, er * .55);
  };
  let _folt; const folt = (x, px, py, rx, ry, er) => { if (!_folt) { _folt = vaszon(64, 64); const g = _folt.getContext('2d'); const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(22,22,34,1)'); r.addColorStop(.55, 'rgba(22,22,34,.55)'); r.addColorStop(1, 'rgba(22,22,34,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } x.save(); x.globalAlpha *= er; x.drawImage(_folt, px - rx, py - ry, rx * 2, ry * 2); x.restore(); };

  // ---- talaj: terep, utak, tér, udvarok, árnyékok
  let ecset; const ecs = () => { if (ecset) return ecset; ecset = []; for (let q = 0; q < 4; q++) { const e = vaszon(64, 64), g = e.getContext('2d'); for (let k = 0; k < 46; k++) { const a = rnd(k + q * 77) * TAU, r = Math.sqrt(rnd(k * 3.1 + q)) * 20, s = 5 + rnd(k * 7 + q) * 8; const gr = g.createRadialGradient(32 + r * Math.cos(a), 32 + r * Math.sin(a), 0, 32 + r * Math.cos(a), 32 + r * Math.sin(a), s); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } ecset.push(e); } return ecset; };
  const pecset = (g, x, y, r, k) => { g.drawImage(ecs()[k & 3], x - r * 1.35, y - r * .8, r * 2.7, r * 1.6); };
  const utca = (g, p, sz) => { hajlit(p, 5).forEach(([x, y], i) => { const r = sz * .5 * meret(y) * (.92 + .22 * rnd(i * .37 | 0)); pecset(g, x + (rnd(i) - .5) * 5, y + (rnd(i + 9) - .5) * 3, r, i); }); };
  const reteg = (g, anyag, rajz, alfa = 1, nagy = .68) => {
    const t = kep(anyag); if (!t) return; const m = vaszon(W, H), x = m.getContext('2d'); rajz(x); x.globalCompositeOperation = 'source-in'; const pt = x.createPattern(t, 'repeat'); x.scale(nagy, nagy); x.fillStyle = pt; x.fillRect(0, 0, W / nagy, H / nagy); g.globalAlpha = alfa; g.drawImage(m, 0, 0); g.globalAlpha = 1;
  };
  const utKoto = (p) => { const [x, y] = TELEK[p]; const a = [x, y + 6]; let b = a, d = 1e9; for (const q of G.P) { const e = Math.hypot(q[0] - a[0], (q[1] - a[1]) * 1.5); if (e < d) { d = e; b = q; } } return [a, [(a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 + 3], b]; };
  function suss() {
    const t = kep('terep'); if (!t) return false; const sz = S.szint; talaj ||= vaszon(W * K, H * K); const g = talaj.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.drawImage(t, 0, 0, W, H);
    const fogl = [...new Set([...S.b.map((b) => b.p), ...S.q.filter((q) => q.p >= 0).map((q) => q.p)])]; const tq = S.q.find((q) => q.p === -2); const burk = S.square >= 3 ? 1 : tq?.l === 3 ? cl(tq.h) : 0; const kavT = S.square >= 2 ? 1 : tq?.l === 2 ? cl(tq.h) : 0;
    const utak = UTAK.filter((u) => u[1] <= sz); const terf = (x, r) => { for (let k = 0; k < 130; k++) { const a = k * 2.4, q = Math.sqrt(k / 130) * r; pecset(x, TER.x + Math.cos(a) * TER.rx * q, TER.y + 6 + Math.sin(a) * TER.ry * q, 34, k); } };
    reteg(g, 't_fold', (x) => { utak.forEach((u) => utca(x, u[2], u[0] * 1.12)); fogl.forEach((p) => { utca(x, utKoto(p), 24); const [px, py] = TELEK[p]; pecset(x, px - 8, py - 8, 62, p); pecset(x, px + 26, py - 14, 50, p + 1); }); terf(x, sz > 1 ? 1.04 : .72); }, .93);
    if (sz >= 3) reteg(g, 't_fold', (x) => { for (let k = 0; k < 420; k++) { const a = k * 2.39996, q = Math.sqrt(k / 420) * .93; const px = GY.x + Math.cos(a) * GY.rx * q, py = GY.y + Math.sin(a) * GY.ry * q; if (rnd(Math.floor(px / 70) * 7 + Math.floor(py / 44) * 13) < [0, 0, 0, .38, .5, .64, .74][Math.max(3, sz)]) pecset(x, px, py, 30 * meret(py), k); } }, sz >= 5 ? .62 : .46);
    if (kavT || sz >= 3) reteg(g, 't_kavics', (x) => { if (sz >= 3) utak.forEach((u) => u[1] < 3 && utca(x, u[2], u[0] * .86)); if (kavT) terf(x, 1.02 * Math.sqrt(kavT)); }, .95);
    if (burk) {
      const r = Math.sqrt(burk);
      reteg(g, 't_ko', (x) => { if (sz >= 4) utak.forEach((u) => u[1] < 3 && utca(x, sz < 5 ? u[2].slice(0, 4) : u[2], u[0] * .95)); else utak.slice(0, 2).forEach((u) => utca(x, u[2].slice(0, 3), u[0] * .9)); if (sz >= 5) fogl.forEach((p) => { utca(x, utKoto(p), 20); pecset(x, TELEK[p][0], TELEK[p][1] - 4, 46, p); }); terf(x, 1.1 * r); });
      const d = kep('t_diszko'); if (d) { g.save(); g.beginPath(); g.ellipse(TER.x, TER.y + 6, TER.rx * 1.3 * r, TER.ry * 1.3 * r, 0, 0, TAU); g.clip(); g.drawImage(d, TER.x - 206, TER.y + 6 - 105, 412, 210); g.restore(); }
    }
    // árnyékok a talajon
    for (const e of tetelek) if (e.k && !e.lapos && !e.mozog) { if (e.dar) for (const q of e.dar) arnyek(g, q[0], e.x, e.y, e.w, .5, q[1]); else arnyek(g, e.k, e.x, e.y, e.w, e.fa ? .52 : .66, e.fa ? .9 : 1); }
    for (const e of tetelek) if (e.lapos) rajzol(g, e.k, e.x, e.y, e.w);
    if (S.fort) { const ma = (S.camp === 'reform' ? [0, 16, 14, 18] : [0, 16, 34, 50])[S.fort]; g.save(); g.globalAlpha = .34; g.fillStyle = '#1a1c2c'; for (let i = 0; i < 400; i++) { const [x, y] = gyuru(i / 400), [x2, y2] = gyuru((i + 1.4) / 400), m = ma * meret(y) * .62; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.lineTo(x2 - m, y2 - m * .3); g.lineTo(x - m, y - m * .3); g.fill(); if (i % 400 === 0) g.globalAlpha = .12; g.globalAlpha = .13; } g.restore(); }
    return true;
  }

  // ---- fal: a projekt fonott, karós és kő textúrái a gyűrű mentén, szakaszonként állva
  const NF = 1500; let gyp; const pontok = () => {
    if (gyp) return gyp; gyp = []; let u = 0; for (let i = 0; i <= NF; i++) { const [x, y] = gyuru(i / NF); const p = { x, y, t: i / NF }; if (i) { const a = gyp[i - 1]; const dx = x - a.x, dg = (y - a.y) / LAP; const l = Math.hypot(dx, dg); u += l; p.u = u; p.nx = -dg / l; p.ny = dx / l; if ((p.nx * (x - GY.x) + p.ny * (y - GY.y)) < 0) { p.nx *= -1; p.ny *= -1; } } else { p.u = 0; } gyp.push(p); } gyp[0].nx = gyp[1].nx; gyp[0].ny = gyp[1].ny; return gyp;
  };
  const res = (p, fele) => { const d = Math.min(Math.abs(p.t), Math.abs(p.t - 1)); return (d < .5 && Math.abs(p.x - gyuru(0)[0]) < fele * 1.16 && p.y > GY.y) || (Math.abs(p.x - gyuru(KAPU.eszak)[0]) < fele * .8 && p.y < GY.y); };
  // lp(t): 0–1, mennyi áll már abból a szakaszból
  function falReform(f, lp, hat, elo) {   // deszka- vagy vakolt téglakerítés: nem erődítés
    const P = pontok(); const L = P.slice(1).map((p, i) => ({ p, a: P[i] })).sort((a, b) => a.p.y - b.p.y); const te = (y) => (y < GY.y ? hat : elo); const T = f === 3 && kep('t_fal'); const oszl = []; const fel = f === 3 ? 60 : 46;
    for (const { p, a } of L) {
      const lak = f === 3 ? 62 : 34; if (Math.floor(p.u / lak) !== Math.floor(a.u / lak)) oszl.push(p); const v = lp(p.t); if (v < .08 || res(p, fel)) continue; const s = meret(p.y), g = te(p.y), h = (f === 3 ? 22 : 18) * s * cl(v * 1.2), x = Math.min(a.x, p.x) - .4, w = Math.abs(p.x - a.x) + .9; const l = cl(.74 + .3 * ((p.ny > 0 ? 1 : -1) * (p.nx * .72 + p.ny * .62)), .55, 1);
      if (f === 3) { g.fillStyle = `rgb(${222 * l | 0},${204 * l | 0},${166 * l | 0})`; g.fillRect(x, p.y - h, w, h); if (T) { g.globalAlpha = .22; g.drawImage(T, (p.u * 1.5) % (T.width - 8), 20, Math.max(1, (p.u - a.u) * 1.5), 40, x, p.y - h, w, h); g.globalAlpha = 1; } g.fillStyle = `rgba(90,74,58,.4)`; g.fillRect(x, p.y - 5 * s, w, 5 * s); if (v > .9) { g.fillStyle = `rgb(${176 * l | 0},${86 * l | 0},${52 * l | 0})`; g.fillRect(x, p.y - h - 3.4 * s, w, 3.8 * s); g.fillStyle = 'rgba(255,220,180,.28)'; g.fillRect(x, p.y - h - 3.4 * s, w, 1); } }
      else { const k = Math.floor(p.u / 5.2), d = .86 + .2 * rnd(k); g.fillStyle = `rgb(${150 * l * d | 0},${112 * l * d | 0},${72 * l * d | 0})`; g.fillRect(x, p.y - h * (.95 + .08 * rnd(k + 3)), w, h); if ((p.u % 5.2) < (p.u - a.u)) { g.fillStyle = 'rgba(40,26,14,.6)'; g.fillRect(x, p.y - h, Math.min(w, 1), h); } g.fillStyle = 'rgba(58,38,20,.5)'; g.fillRect(x, p.y - h * .78, w, 1.8 * s); g.fillRect(x, p.y - h * .3, w, 1.8 * s); }
    }
    for (const p of oszl) { if (lp(p.t) < .05 || res(p, fel - 4)) continue; pillar(te(p.y), p.x, p.y + 1, f === 3 ? 7 : 4, f === 3 ? 28 : 21, f === 3); } return true;
  }
  const pillar = (g, x, y, w, h, tegla) => { const s = meret(y); w *= s; h *= s; g.fillStyle = tegla ? '#b9a67f' : '#5e4429'; g.fillRect(x - w / 2, y - h, w * .45, h); g.fillStyle = tegla ? '#eadbb6' : '#8b6a42'; g.fillRect(x - w * .05, y - h, w * .55, h); if (tegla) { g.fillStyle = '#9c4e30'; g.beginPath(); g.moveTo(x - w * .72, y - h); g.lineTo(x, y - h - w * .6); g.lineTo(x + w * .72, y - h); g.fill(); } };
  const sorompo = (e) => { const s = meret(e.y), b = e.szel; c.save(); pillar(c, e.x - b, e.y, 9, e.tegla ? 34 : 24, e.tegla); pillar(c, e.x + b, e.y, 9, e.tegla ? 34 : 24, e.tegla); c.translate(e.x - b + 4, e.y - 15 * s); c.rotate(-.95); const L = b * 1.75; for (let k = 0; k < 10; k++) { c.fillStyle = k % 2 ? '#a5322b' : '#efe6d2'; c.fillRect(k * L / 10, -1.7 * s, L / 10 + .4, 3.4 * s); } c.restore(); };
  const lampa = (e, t) => { const s = meret(e.y), x = e.x, y = e.y; c.save(); folt(c, x - 2, y, 7 * s, 2.6 * s, .6); c.fillStyle = '#23262b'; c.fillRect(x - 1.1 * s, y - 33 * s, 2.2 * s, 33 * s); c.fillRect(x - 2.6 * s, y - 4 * s, 5.2 * s, 4 * s); c.beginPath(); c.moveTo(x - 4.4 * s, y - 41 * s); c.lineTo(x, y - 46 * s); c.lineTo(x + 4.4 * s, y - 41 * s); c.fill(); c.fillStyle = '#ffe6a4'; c.beginPath(); c.moveTo(x - 3.6 * s, y - 41 * s); c.lineTo(x + 3.6 * s, y - 41 * s); c.lineTo(x + 2.2 * s, y - 33 * s); c.lineTo(x - 2.2 * s, y - 33 * s); c.fill(); c.strokeStyle = '#23262b'; c.lineWidth = .8 * s; c.stroke(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .1 + .02 * Math.sin(t * 3 + x); c.fillStyle = '#ffcf70'; c.beginPath(); c.arc(x, y - 37 * s, 10 * s, 0, TAU); c.fill(); c.restore(); };
  function falSuss(f, lp, hat, elo) {
    if (S.camp === 'reform' && f > 1) return falReform(f, lp, hat, elo);
    const P = pontok(); const sorr = P.slice(1).map((p, i) => ({ p, a: P[i] })).sort((a, b) => a.p.y - b.p.y); const feny = (nx, ny) => cl(.68 + .4 * (nx * .72 + ny * .62), .42, 1.06); const te = (y) => (y < GY.y ? hat : elo);
    const sotet = (g, x, y, w, h, v) => { if (v < 1) { g.globalAlpha = (1 - v) * .85; g.fillStyle = '#17131c'; g.fillRect(x, y, w, h); g.globalAlpha = 1; } };
    if (f === 3) {
      const T = kep('t_fal'); if (!T) return false; const MW = 13, TS = 1.5;   // falvastagság, textúralépték
      for (const { p, a } of sorr) {
        const v = lp(p.t); if (v <= .02 || res(p, S.fort === 3 ? 66 : 50)) continue; const s = meret(p.y), g = te(p.y), kint = p.ny > 0; const Hm = 56 * s * Math.min(1, v * 1.15), x0 = Math.min(a.x, p.x) - .5, w = Math.abs(p.x - a.x) + 1.1; const du = Math.max(.6, (p.u - a.u) * TS * w / Math.max(.35, w - 1.1)); const sx = (a.u * TS) % (T.width - du - 1);
        const bx = -p.nx * MW * s, by = -p.ny * MW * s * LAP; const pm = 10 * s, fog = Math.floor(p.u / 13) % 2 === 0 && v > .92, kesz = v > .86;
        const lap = (px, py, hh, fv, tetoTol = 0) => { const sh = Math.min(T.height, hh * TS / s * 1.15); g.drawImage(T, sx, tetoTol, du, sh, px, py - hh, w, hh + .6); sotet(g, px, py - hh, w, hh + .6, fv); };
        if (kint) {   // a külső oldal látszik: járószint, homlokfal, pártázat
          const fv = feny(p.nx, p.ny); g.fillStyle = '#b9a888'; g.fillRect(x0 + bx, p.y + by - Hm, w, -by + .8); g.fillStyle = 'rgba(40,30,30,.28)'; g.fillRect(x0 + bx, p.y + by - Hm, w, 1.4);
          lap(x0, p.y, Hm, fv); const gr = Hm * .24; g.globalAlpha = .2; g.fillStyle = '#20180f'; g.fillRect(x0, p.y - gr, w, gr); g.globalAlpha = .18; g.fillRect(x0, p.y - gr * .45, w, gr * .45); g.globalAlpha = 1;
          if (kesz) { g.fillStyle = `rgba(228,212,178,${.55 * fv})`; g.fillRect(x0, p.y - Hm, w, 2 * s); if (Math.floor(p.u / 4.6) % 2) { g.fillStyle = 'rgba(28,20,18,.62)'; g.fillRect(x0, p.y - Hm + 2 * s, w, 4.4 * s); } lap(x0, p.y - Hm, 4 * s, fv, 30); if (fog) { lap(x0, p.y - Hm - 4 * s, pm, fv, 40); g.fillStyle = `rgba(240,228,200,${.8 * fv})`; g.fillRect(x0 + bx * .35, p.y - Hm - 4 * s - pm + by * .4, w, -by * .4 + 1.4); } else { g.fillStyle = 'rgba(236,222,192,.6)'; g.fillRect(x0, p.y - Hm - 4 * s, w, 1.3 * s); } }
        } else {      // a belső oldal látszik
          const fv = feny(-p.nx, -p.ny) * .94; const iy = p.y + by, ix = x0 + bx; if (kesz) { if (fog) { lap(x0, p.y - Hm - 3 * s, pm, fv * .95, 40); g.fillStyle = `rgba(238,226,198,${.75 * fv})`; g.fillRect(x0, p.y - Hm - 3 * s - pm - 1.6, w, 2.4); } lap(x0, p.y - Hm, 3.5 * s, fv * .9, 30); }
          g.fillStyle = '#b5a484'; g.fillRect(Math.min(x0, ix), p.y - Hm, w + Math.abs(bx) * .15, iy - p.y + .8); lap(ix, iy, Hm, fv); g.fillStyle = 'rgba(232,218,186,.5)'; g.fillRect(ix, iy - Hm, w, 1.5 * s); g.globalAlpha = .26; g.fillStyle = '#20180f'; g.fillRect(ix, iy - Hm * .22, w, Hm * .22); g.globalAlpha = 1;
        }
      }
      // állványok ott, ahol éppen magasodik a fal
      for (let i = 12; i < NF; i += 44) { const p = P[i], v = lp(p.t); if (v > .05 && v < .97 && !res(p, 90)) allvany(te(p.y), p.x + (p.ny > 0 ? 0 : -p.nx * 13), p.y + (p.ny > 0 ? 2 : 8), 34 * meret(p.y), 64 * meret(p.y) * Math.max(.75, v)); }
      return true;
    }
    if (f === 2) {
      const T = kep('ronkok'); if (!T) return false; const L = []; let k = 0, kov = 0; for (const p of P) if (p.u >= kov) { L.push([p, k++]); kov = p.u + 8.2; } L.sort((a, b) => a[0].y - b[0].y);
      for (const [p, n] of L) { const v = lp(p.t); if (v < .08 + .5 * rnd(n) || res(p, 52)) continue; const s = meret(p.y), g = te(p.y), w = 10.4 * s, h = (43 + 6 * rnd(n + 5)) * s * cl(v * 1.5); const fv = p.ny > 0 ? feny(p.nx, p.ny) : feny(-p.nx, -p.ny) * .9; const x = p.x - w / 2, y = p.y - h; g.drawImage(T, (n % 8) * 36, 0, 36, 144, x, y, w, h + 1); g.globalAlpha = (1 - cl(fv)) * .6; if (fv < 1) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#17131c'; g.fillRect(x, y, w, h + 1); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = .3; g.fillStyle = '#160f08'; g.fillRect(x, p.y - 7 * s, w, 7 * s); g.globalAlpha = 1; if (v > .9) { g.fillStyle = p.ny > 0 ? '#5d4126' : '#4d3520'; g.fillRect(x, p.y - 25 * s, w + .6, 3.4 * s); g.fillStyle = 'rgba(214,176,120,.45)'; g.fillRect(x, p.y - 25 * s, w + .6, .9); } }
      return true;
    }
    const T = kep('t_vesszo'), Kr = kep('karo'); if (!T || !Kr) return false; const oszl = [];
    for (const { p, a } of sorr) { const v = lp(p.t); if (Math.floor(p.u / 36) !== Math.floor(a.u / 36)) oszl.push(p); if (v < .12 || res(p, 40)) continue; const s = meret(p.y), g = te(p.y), h = 21 * s * cl(v * 1.2); const du = (p.u - a.u) * 1.9, sx = (p.u * 1.9) % (T.width - du - 1); const x = Math.min(a.x, p.x) - .4, w = Math.abs(p.x - a.x) + .9; g.drawImage(T, sx, 0, du, T.height, x, p.y - h, w, h); sotet(g, x, p.y - h, w, h, cl(p.ny > 0 ? feny(p.nx, p.ny) : feny(-p.nx, -p.ny))); g.globalAlpha = .3; g.fillStyle = '#160f08'; g.fillRect(x, p.y - 4 * s, w, 4 * s); g.globalAlpha = 1; }
    oszl.forEach((p) => { if (lp(p.t) < .03 || res(p, 36)) return; const s = meret(p.y); te(p.y).drawImage(Kr, p.x - 3.6 * s, p.y - 29 * s, 7.2 * s, 30.5 * s); }); return true;
  }
  const allvany = (g, x, y, w, h) => {   // ácsolt állvány két szinttel és létrával
    g.save(); g.lineCap = 'round'; const r = (a, b, d, e, v, s) => { g.strokeStyle = s; g.lineWidth = v; g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); }; const n = Math.max(1, Math.round(h / 24));
    for (const q of [-1, 0, 1]) { r(x + q * w / 2, y + q * 3, x + q * w / 2, y - h * 1.08 + q * 3, 2.6, '#4a3018'); r(x + q * w / 2 + .6, y + q * 3, x + q * w / 2 + .6, y - h * 1.08 + q * 3, 1, '#c49a5e'); }
    for (let k = 1; k <= n; k++) { const yy = y - h * k / n; r(x - w * .56, yy - 3, x + w * .56, yy + 3, 3.6, '#5a3c1e'); r(x - w * .56, yy - 4, x + w * .56, yy + 2, 1.5, '#d0a666'); r(x - w / 2, yy + h / n - 3, x, yy, 1.3, '#8b6535'); r(x, yy + h / n, x + w / 2, yy + 3, 1.3, '#8b6535'); }
    r(x + w * .2, y + 6, x + w * .36, y - h * .8, 1.2, '#9a7342'); r(x + w * .34, y + 7, x + w * .5, y - h * .8 + 1, 1.2, '#9a7342'); for (let k = 1; k < h / 6; k++) { const t = k * 6 / h; r(x + w * (.2 + .19 * t), y + 6 - h * .83 * t, x + w * (.34 + .19 * t), y + 7 - h * .83 * t, .9, '#b98f55'); } g.restore();
  };
  function falKep() {
    const j = S.q.find((q) => q.p === -1); const o = S.fort; if (!o && !j) { falH = falE = null; return true; } falH ||= vaszon(W * K, H * K); falE ||= vaszon(W * K, H * K); const gs = [falH, falE].map((v) => { const g = v.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, v.width, v.height); g.setTransform(K, 0, 0, K, 0, 0); g.imageSmoothingQuality = 'high'; return g; });
    const uj = (t) => { const u = Math.min(t, 1 - t) * 2; return cl((halad(j) * 1.5 - (1 - u) * .5) / 1); };   // hátulról a kapu felé halad az építkezés
    let ok = true; if (o) ok = falSuss(o, j ? (t) => (uj(t) > .06 ? 0 : 1) : () => 1, ...gs) && ok; if (j) ok = falSuss(j.l, uj, ...gs) && ok; return ok;
  }

  // ---- mi van a színen
  const rajzol = (g, k, x, y, w, also = 1, tuk = false) => { if (tuk) { g.save(); g.translate(x, 0); g.scale(-1, 1); const v = rajzol(g, k, 0, y, w, also); g.restore(); return v; } const i = kep(k); if (!i) return false; const h = w * i.height / i.width; if (also >= 1) g.drawImage(i, x - w / 2, y - h, w, h); else if (also > 0) { const sh = i.height * also; g.drawImage(i, 0, i.height - sh, i.width, sh, x - w / 2, y - h * also, w, h * also); } return true; };
  function osszeallit() {
    const o = []; const sz = S.szint; const fogl = new Set([...S.b.map((b) => b.p), ...S.q.map((q) => q.p)]);
    for (let p = 0; p < 16; p++) {
      const [x, y] = TELEK[p], s = meret(y) * 1.07; const b = S.b.find((z) => z.p === p), j = S.q.find((q) => q.p === p); if (!b && !j) { o.push({ x, y, d: y - 60, p, ures: true, w: 84 * s }); continue; }
      if (b) { const [k, w] = epKep(b.b, b.l, S.camp); const e = { k, x, y, w: w * s, d: y - 8, p, l: b.l, j, fust: FUST[k] }; if (j) { const [uk, uw] = epKep(j.b, j.l, S.camp); e.uj = uk; e.ujw = uw * s; } o.push(e); }
      else { const [k, w] = epKep(j.b, j.l, S.camp); const f = FAZK[j.b] || 'ep_house'; const n = f === 'ep_mill' || f === 'ep_watch' ? 3 : ['stone', 'metal', 'goldmine', 'wood'].includes(j.b) ? 2 : 4; const bw = Math.max(118, Math.min(w, 170)) * s; o.push({ k: `${f}_1`, uj: k, x, y, w: f === 'ep_watch' ? w * 1.1 * s : bw, ujw: w * s, d: y - 8, p, j, faz: Array.from({ length: n }, (_, i) => `${f}_${i + 1}`), epul: true }); }
    }
    const ref = S.camp === 'reform'; const VAL = ref ? ['r_kishaz', 'house_1', 'r_haz', 'r_kishaz', 'hut', 'r_kishaz'] : ['house_2', 'house_3', 'house_1', 'hut', 'house_3', 'storage_1', 'house_2'];
    for (const u of udvarok(S.b, sz)) { const i = Math.floor(rnd(u.x + u.y * 3) * VAL.length); const k = ref ? (!u.k ? (u.l >= 3 && sz >= 4 ? (i % 3 ? 'r_haz' : 'r_polgarhaz') : i % 3 ? 'r_kishaz' : 'r_haz') : sz < 5 && VAL[i] === 'r_haz' ? 'r_kishaz' : VAL[i]) : !u.k ? (u.l >= 3 || i % 2 ? 'house_3' : 'house_2') : sz < 5 && VAL[i] === 'house_3' ? 'house_2' : VAL[i]; const w = { house_1: 122, house_2: 140, house_3: 138, hut: 112, storage_1: 96, r_kishaz: 108, r_haz: 150, r_polgarhaz: 136 }[k]; o.push({ k, tuk: rnd(u.x * 3 + u.y) > .55, x: u.x, y: u.y, w: w * (.7 + .16 * rnd(u.y)) * meret(u.y), d: u.y - 5 + (u.k ? (u.y > GY.y ? 2000 : -2000) : 0), p: u.p, fust: rnd(u.x) > .5 ? FUST[k] : null, mell: true }); }
    const kov = S.square >= 3; FAK.forEach(([x, y, k, w, a, b, t], i) => { if (sz < a || sz > b || (t && !kov)) return; const bent = belul(x, y); if (UTKOZ(o, x, y)) return; o.push({ k, x, y, w: w * meret(y), d: y - 2 + (bent ? 0 : y > GY.y ? 2000 : -2000), fa: k[0] !== 's', i, leng: !/szikla|bokor|cserep/.test(k) }); });
    KELLEK.forEach(([x, y, k, w, a, b, p], i) => { if (sz < a || sz > b || (p != null && fogl.has(p))) return; const bent = belul(x, y); o.push({ k, x, y, w: w * meret(y), d: y - 4 + (bent ? 0 : 2000), lapos: k === 'agyas', i }); });
    const pc = S.b.filter((b) => b.b === 'market').sort((a, b) => b.l - a.l)[0]; const ns = Math.min(STAND.length, (sz >= 2 ? 1 : 0) + (pc ? pc.l * 2 : 0) + (sz >= 4 ? 1 : 0)); STAND.slice(0, ns).forEach(([x, y, k, w]) => o.push({ k, x, y, w: w * meret(y), d: y - 4, p: pc ? pc.p : -2, arus: true }));
    const kut = S.square >= 3 && sz >= 5 ? ['szokokut', 138, 34] : S.square >= 3 ? ['kut_vas', 74, 14] : ['kut_fa', 58, 5]; o.push({ k: kut[0], x: TER.x, y: TER.y + kut[2], w: kut[1], d: TER.y + kut[2] - (kut[0] === 'szokokut' ? 26 : 8), p: -2, kut: true });
    const j = S.q.find((q) => q.p === -1); const fk = S.fort; const [dx, dy] = gyuru(KAPU.del), [ex, ey] = gyuru(KAPU.eszak);
    if (ref && fk >= 2) { const t = fk === 3; o.push({ sor: 1, x: dx, y: dy + 4, szel: 46, tegla: t, d: 1500, p: -1 }, { sor: 1, x: ex, y: ey + 4, szel: 32, tegla: t, d: -1400, p: -1 }); if (t) o.push({ k: 'r_kishaz', x: dx + 106, y: dy + 10, w: 96, d: 1501, p: -1, tuk: true }, { k: 'r_kishaz', x: ex - 70, y: ey + 8, w: 62, d: -1399, p: -1 }); }
    else if (fk === 3) {
      o.push({ k: 'kapu', x: dx, y: dy + 18, w: 176, d: 1500, p: -1, zaszlo: [[.165, .012], [.818, .02]] }, { k: 'kapu', x: ex, y: ey + 8, w: 118, d: -1400, p: -1 });
      const to = sz >= 5 ? [.07, .135, .2, .265, .33, .4, .46, .6, .67, .735, .8, .865, .93] : [.09, .18, .265, .35, .44, .61, .7, .785, .86, .94]; to.forEach((t, i) => { const [x, y] = gyuru(t), s = meret(y); o.push({ k: i % 3 === 1 && sz >= 5 ? 'kistorony' : 'torony', x, y: y + 5 * s, w: (i % 3 === 1 && sz >= 5 ? 44 : 50) * s, d: y > GY.y ? 1400 + y / 100 : -1500 + y / 100, p: -1 }); });
    } else if (fk === 2 && !(j?.h > .9)) { o.push({ k: 'fakapu', x: dx + 2, y: dy + 10, w: 132, d: 1500, p: -1, zaszlo: [[.31, .02]] }, { k: 'fakapu', x: ex + 2, y: ey + 8, w: 100, d: -1400, p: -1 }); if (sz >= 3) [.2, .8, .36, .66].forEach((t) => { const [x, y] = gyuru(t), s = meret(y); o.push({ k: 'watch_2', x, y: y + 5 * s, w: 60 * s, d: y > GY.y ? 1400 : -1450, p: -1 }); }); }
    else if (fk === 1 || j?.l === 1) o.push({ k: 'karo', x: dx - 44, y: dy + 4, w: 12, d: 1395, p: -1 }, { k: 'karo', x: dx + 44, y: dy + 4, w: 12, d: 1395, p: -1 }, { k: 'karo', x: ex - 30, y: ey + 3, w: 8.5, d: -1500, p: -1 }, { k: 'karo', x: ex + 30, y: ey + 3, w: 8.5, d: -1500, p: -1 });
    if (ref) { if (sz >= 4) FASOR.forEach(([x, y, a], i) => sz >= a && !UTKOZ(o, x, y) && o.push({ k: i % 2 ? 'fa6' : 'fa2', x, y, w: 44 * meret(y), d: y - 2, fa: true, leng: true, i: i + 90 })); if (sz >= 3) LAMPA.forEach(([x, y], i) => (sz >= 4 || i < 6) && o.push({ lam: 1, x, y, d: y })); if (sz >= 5) { const [x, y, w] = ALLOMAS; for (let i = o.length - 1; i >= 0; i--) if (o[i].d > 1990 && Math.abs(o[i].x - x) < 175 && Math.abs(o[i].y - y) < 78) o.splice(i, 1); o.push({ k: 'r_vasut', x, y: y + 12, w, d: 2000 + y, fust: FUST.r_vasut, p: pc ? pc.p : null, mell: true }); } }
    tetelek = o;
  }
  const UTKOZ = (o, x, y) => o.some((e) => e.mell && Math.abs(e.x - x) < 58 && y - e.y < 34 && e.y - y < 22);

  // ---- lakók: az úthálózaton járnak a házuk, a munkahelyük, a piac és az építkezések között
  const FOG = { farm: 'foldmuves', wood: 'favago', stone: 'kofarago', goldmine: 'banyasz', workshop: 'kovacs', mill: 'molnar', storage: 'fuvaros', market: 'kereskedo', culture: 'kronikas' }; const ALLO = new Set(['kofarago', 'banyasz', 'kovacs']); const DOLG = new Set(['kofarago', 'banyasz', 'kovacs', 'foldmuves', 'favago', 'epito']);
  const RKOR = { kereskedo: 'polgar', gyogyito: 'polgarno', kronikas: 'polgar', epito: 'kezmuves', or: 'kezmuves', fuvaros: 'vasutas', kovet: 'polgar', favago: 'munkasno' };
  function nepesit() {
    if (!G || Gsz !== S.szint) { G = halozat(S.szint); Gsz = S.szint; } const kell = []; const ajto = (p, o = 0) => [TELEK[p][0] + o, TELEK[p][1] + 8 + Math.abs(o) * .1];
    S.b.forEach((b) => { const r = FOG[b.b]; if (r) kell.push({ id: `m${b.p}`, r, hely: ajto(b.p, 46 * (b.p % 2 ? 1 : -1)), cel: 'raktar' }); });
    S.q.forEach((q, i) => { const h = q.p >= 0 ? ajto(q.p, 50) : q.p === -2 ? [TER.x + 74, TER.y + 66] : (() => { const [x, y] = gyuru(.1); return [x, y + 14]; })(); kell.push({ id: `e${q.p}`, r: q.p === -1 ? 'kofarago' : 'epito', hely: h, marad: true, kint: q.p === -1 }, { id: `f${q.p}`, r: 'favago', hely: q.p >= 0 ? ajto(q.p, -44) : h.map((v, k) => v + (k ? 4 : -34)), cel: 'raktar', kint: q.p === -1 && i >= 0 }); });
    const n = Math.round(cl(5 + S.pop * .24 + S.szint * 1.5, 8, keves ? 22 : 46)); const ci = ['kereskedo', 'gyogyito', 'foldmuves', 'gyogyito', 'kronikas', 'molnar', 'fuvaros', 'gyogyito', 'favago', 'kereskedo']; for (let i = 0; i < n; i++) kell.push({ id: `c${i}`, r: i === 9 && S.szint >= 3 ? 'kovet' : ci[i % ci.length] });
    for (let i = 0; i < Math.min(8, S.guard || 0); i++) kell.push({ id: `o${i}`, r: 'or', jaror: i }); if (S.camp === 'reform') kell.forEach((k) => { if (k.r === 'favago' && k.id[0] === 'm') return; k.r = k.id[0] === 'f' ? 'kezmuves' : RKOR[k.r] || k.r; });
    const regi = new Map(nep.map((e) => [e.id, e])); nep = kell.map((k, i) => { const r = regi.get(k.id); if (r && r.r === k.r) return Object.assign(r, k); const s = k.hely || (k.jaror != null ? jaror(k.jaror)[0] : G.P[Math.floor(rnd(i * 13.7 + 3) * G.P.length)]); return { ...k, x: s[0], y: s[1], ut: [], var: rnd(i) * 5, fc: rnd(i * 3) * 8, v: (k.r === 'kovet' ? 24 : 11) * (.85 + rnd(i + 40) * .35), elt: (rnd(i + 70) - .5) * 14, ka: 0 }; });
  }
  const jaror = (i) => { const [dx, dy] = gyuru(0); const a = [[dx - 34, dy - 46], [dx + 34, dy - 46]]; if (i < 2) return [a[i]]; const o = []; for (let t = .06 + i * .05; t < .16 + i * .05; t += .012) { const [x, y] = gyuru(i % 2 ? 1 - t : t); o.push([GY.x + (x - GY.x) * .87, GY.y + (y - GY.y) * .84]); } return o; };
  function lep(e, dt, i) {
    if (e.marad || (ALLO.has(e.r) && e.hely)) { e.x = e.hely[0]; e.y = e.hely[1]; e.m = 'm'; e.fc += dt * 7; return; }
    if (!e.ut.length) {
      e.m = e.hely && e.ka === 0 && DOLG.has(e.r) ? 'm' : 'a'; e.fc += dt * 7; e.var -= dt; if (e.var > 0) return;
      if (e.jaror != null) { const p = jaror(e.jaror); if (p.length < 2) { e.x = p[0][0]; e.y = p[0][1]; e.var = 9; return; } e.ut = (e.ka ^= 1) ? p.slice() : p.slice().reverse(); e.var = 2 + rnd(i + utolso) * 3; return; }
      let cel; if (e.hely && e.ka) { cel = e.hely; e.ka = 0; e.var = 6 + rnd(i + utolso) * 6; } else if (e.hely) { const r = S.b.find((b) => b.b === 'storage'); cel = r && rnd(utolso + i) < .6 ? [TELEK[r.p][0] + 30, TELEK[r.p][1] + 10] : [TER.x + (rnd(utolso * 3 + i) - .5) * 220, TER.y + 50]; e.ka = 1; e.var = 2 + rnd(i * 5 + utolso) * 3; }
      else { const q = rnd(utolso * 1.7 + i * 9); if (q < .5) { const s = STAND[Math.floor(q * 2 * STAND.length)]; cel = [s[0] + (s[0] > TER.x ? -26 : 34), s[1] + 12]; } else if (q < .8 && S.b.length) { const b = S.b[Math.floor((q - .5) / .3 * S.b.length)]; cel = [TELEK[b.p][0] + 20, TELEK[b.p][1] + 12]; } else cel = G.P[Math.floor(rnd(utolso + i * 2) * G.P.length)]; e.var = 2 + rnd(i + utolso) * 7; }
      e.ut = [...utvonal(G, kozel(G, [e.x, e.y]), kozel(G, cel)).map(([x, y]) => [x + e.elt, y + e.elt * .45]), e.hely === cel ? cel : [cel[0] + (rnd(i * 7 + utolso) - .5) * 46, cel[1] + rnd(i * 11 + utolso) * 16]]; return;
    }
    e.m = 'j'; const [tx, ty] = e.ut[0]; const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy / .7), l = e.v * meret(e.y) * dt; if (Math.abs(dx) > 2) e.bal = dx < 0; if (d <= l) { e.x = tx; e.y = ty; e.ut.shift(); } else { e.x += dx / d * l; e.y += dy / d * l; } e.fc += dt * (e.r === 'kovet' ? 10 : 8.5);
  }
  function alak(e) {
    const m = e.m === 'a' || nyugi ? 'j' : e.m; const i = kep(`j_${e.r}_${m}`) || kep(`j_${e.r}_j`) || kep(`j_${e.r}_m`); if (!i) return; const n = Math.round(i.width / 120); const f = nyugi || e.m === 'a' ? 0 : Math.floor(e.fc) % n; const h = (e.r === 'kovet' ? 37 : 31) * meret(e.y) * 1.03, w = h * 120 / 115;
    folt(c, e.x - 4, e.y - 1, h * .3, h * .1, .75); if (e.bal && e.m === 'j') { c.save(); c.translate(e.x, 0); c.scale(-1, 1); c.drawImage(i, f * 120, 0, 120, 115, -w / 2, e.y - h * .94, w, h); c.restore(); } else c.drawImage(i, f * 120, 0, 120, 115, e.x - w / 2, e.y - h * .94, w, h);
  }

  // ---- egy épület: kész, fejlesztés alatt (állvánnyal) vagy alapoktól épülő
  const halad = (j) => epit[j.p] ?? j.h;   // a szerver lépései között simán halad
  function epulet(e, t) {
    if (e.lam) return lampa(e, t); if (e.sor) return sorompo(e);
    if (e.ures) { const on = S.sel === e.p, h = hov === e.p; if (!S.jelol && !on && !h) return; const r = e.w / 2, y = e.y - 22; c.save(); const n = Math.max(1, .62 / cam.s); c.globalAlpha = on || h ? 1 : .8; c.lineWidth = 1.7 * n; c.setLineDash([6 * n, 5 * n]); c.strokeStyle = on ? '#ffe08a' : 'rgba(255,250,228,.9)'; c.fillStyle = on ? 'rgba(255,214,110,.3)' : 'rgba(30,34,20,.16)'; c.beginPath(); c.moveTo(e.x - r, y); c.lineTo(e.x, y - r * .52); c.lineTo(e.x + r, y); c.lineTo(e.x, y + r * .52); c.closePath(); c.fill(); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(20,30,20,.7)'; c.beginPath(); c.arc(e.x, y, 9 * n, 0, TAU); c.fill(); c.strokeStyle = '#fff6d8'; c.lineWidth = 1.9 * n; c.beginPath(); c.moveTo(e.x - 4.6 * n, y); c.lineTo(e.x + 4.6 * n, y); c.moveTo(e.x, y - 4.6 * n); c.lineTo(e.x, y + 4.6 * n); c.stroke(); c.restore(); return; }
    if (e.epul) { const h = halad(e.j), n = e.faz.length, q = h * n, i = Math.min(n - 1, Math.floor(q)), r = cl(q - i); rajzol(c, e.faz[i], e.x, e.y, e.w); const k = i + 1 < n ? e.faz[i + 1] : e.uj; if (r > .25) rajzol(c, k, e.x, e.y, i + 1 < n ? e.w : e.ujw, Math.min(.9, (r - .25) / .75)); if (i + 1 >= n && r > .25) allvany(c, e.x - e.w * .2, e.y - 10, e.w * .4, e.w * .42); por(e, t); return; }
    if (e.leng && !nyugi) { const a = Math.sin(t * .9 + e.i * 1.7) * .008 + Math.sin(t * 2.3 + e.i) * .003; c.save(); c.translate(e.x, e.y); c.transform(1, 0, a, 1, 0, 0); rajzol(c, e.k, 0, 0, e.w); c.restore(); } else rajzol(c, e.k, e.x, e.y, e.w, 1, e.tuk);
    if (e.j && e.uj) { const h = halad(e.j); const i = kep(e.k), m = i ? e.w * i.height / i.width : 60; if (h > .45 && e.uj !== e.k) rajzol(c, e.uj, e.x, e.y, e.ujw, Math.min(.88, (h - .45) / .55)); const a = Math.min(1, h * 3); allvany(c, e.x - e.w * .24, e.y - e.w * .1, e.w * .4, m * .62 * a); allvany(c, e.x + e.w * .24, e.y - e.w * .1, e.w * .38, m * .55 * a); por(e, t); }
    if (e.k === 'szokokut' && !nyugi) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 9; k++) { const q = (t * .5 + k / 9) % 1; c.globalAlpha = .3 * (1 - q); c.strokeStyle = '#bfe4ff'; c.lineWidth = .9; c.beginPath(); c.ellipse(e.x - 1 + (k % 2 ? 34 : -34), e.y - 29 + (k % 3) * 4, 3 + q * 13, 1.2 + q * 4.4, 0, 0, TAU); c.stroke(); } c.restore(); }
    if (/^workshop|^metal/.test(e.k) && !nyugi) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .13 + .07 * Math.sin(t * 9 + e.x) * Math.sin(t * 5.3); const g = c.createRadialGradient(e.x, e.y - e.w * .25, 2, e.x, e.y - e.w * .25, e.w * .2); g.addColorStop(0, '#ffb04a'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.fillRect(e.x - e.w * .25, e.y - e.w * .5, e.w * .5, e.w * .5); c.restore(); }
  }
  let _por; const felho = () => { if (_por) return _por; _por = vaszon(48, 48); const g = _por.getContext('2d'), r = g.createRadialGradient(24, 24, 1, 24, 24, 24); r.addColorStop(0, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 48, 48); return _por; };
  const por = (e, t) => { if (nyugi) return; c.save(); for (let k = 0; k < 5; k++) { const q = (t * .35 + rnd(k + e.p)) % 1; c.globalAlpha = .26 * (1 - q) * Math.min(1, q * 6); const r = 5 + q * 15; c.drawImage(felho(), e.x + (rnd(k * 3 + e.p) - .5) * e.w * .8 - r, e.y - 6 - q * 18 - r, r * 2, r * 1.6); } c.restore(); };
  const fust = (e, t) => { const i = im[e.k]; if (!i?.ok) return; const h = e.w * i.height / i.width; const x = e.x + (e.tuk ? -1 : 1) * (e.fust[0] - .5) * e.w, y = e.y - h * (1 - e.fust[1]); c.save(); for (let k = 0; k < 6; k++) { const q = (t * .13 + k / 6 + rnd(e.x)) % 1; c.globalAlpha = .34 * (1 - q) * Math.min(1, q * 7); const r = (2.5 + q * 11) * meret(e.y); c.drawImage(felho(), x + q * 17 + Math.sin(t + k * 2) * 2 * q - r, y - q * 40 - r, r * 2, r * 2); } c.restore(); };
  const zaszlo = (x, y, t, s) => { c.save(); c.translate(x, y); c.fillStyle = '#3a2a1c'; c.fillRect(-.7, -15 * s, 1.4, 16 * s); for (let b = 0; b < 3; b++) { c.fillStyle = ['#b3232b', '#f2ead9', '#b3232b'][b]; c.beginPath(); const L = 27 * s; for (let k = 0; k <= 8; k++) c.lineTo(k / 8 * L, -15 * s + b * 2.7 * s * (1 - k / 14) + Math.sin(t * 4 - k * .8) * k * .22 * s); for (let k = 8; k >= 0; k--) c.lineTo(k / 8 * L, -15 * s + (b + 1) * 2.7 * s * (1 - k / 14) + Math.sin(t * 4 - k * .8) * k * .22 * s); c.fill(); } c.restore(); };
  // hordár szekér a déli úton
  const szeker = (t) => { if (nyugi || S.szint < 2 || !G) return null; const p = szeker.p ||= hajlit(UTAK[0][2].slice(0, 5).reverse(), 6); const q = (t * 7) % (p.length * 6 * 2); const f = q / 6, i = Math.min(p.length - 1, Math.floor(f < p.length ? f : 2 * p.length - f)); if (f < p.length) return { x: p[i][0] + 8, y: p[i][1] }; return null; };

  // ---- feliratok: képernyőméretben, hogy nagyításkor se torzuljanak
  const kep2 = (x, y) => [(x - cam.x) * cam.s + cw / 2, (y - cam.y) * cam.s + ch / 2];
  function cimke(x, y, txt, { arany, h } = {}) { c.font = `700 ${h != null ? 12 : 11.5}px system-ui, sans-serif`; const w = c.measureText(txt).width + 14; c.fillStyle = arany ? '#e9c46a' : 'rgba(20,35,60,.94)'; c.strokeStyle = arany ? 'rgba(60,40,10,.5)' : '#e9c46a'; c.lineWidth = 1; c.beginPath(); c.roundRect(x - w / 2, y - 10, w, h != null ? 23 : 19, 8); c.fill(); c.stroke(); c.fillStyle = arany ? '#14233c' : '#f6e7c1'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y); if (h != null) { c.fillStyle = 'rgba(20,35,60,.35)'; c.fillRect(x - w / 2 + 6, y + 8, w - 12, 2.6); c.fillStyle = '#14233c'; c.fillRect(x - w / 2 + 6, y + 8, (w - 12) * h, 2.6); } }
  function feliratok() {
    for (const e of tetelek) {
      if (e.mell || e.arus || e.p == null) continue; const i = e.k && im[e.k]; const m = i?.ok ? e.w * i.height / i.width : 40;
      if (e.p >= 0 && e.l && cam.s > .42) { const [x, y] = kep2(e.x + e.w * .34, e.y - 6); c.fillStyle = 'rgba(20,35,60,.92)'; c.strokeStyle = '#e9c46a'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 8.5, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#f6e7c1'; c.font = '700 11px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e.l, x, y + .5); }
      const on = S.sel === e.p || hov === e.p; const j = e.kut ? S.q.find((q) => q.p === -2) : e.j; if (j) { const [x, y] = kep2(e.x, e.y - m - 8); cimke(x, Math.max(14, y), `⚒ ${j.ido || ''}`, { arany: true, h: halad(j) }); } else if (on && e.nev !== '' && (e.p >= 0 || e.kut)) { const [x, y] = kep2(e.x, e.y - m - 8); const n = S.nev?.(e.p); if (n) cimke(x, Math.max(14, y), n); }
    }
    const f = S.q.find((q) => q.p === -1); if (f || S.sel === -1) { const [dx, dy] = gyuru(0); const [x, y] = kep2(dx, dy - 2); if (f) cimke(x, Math.min(ch - 18, y), `🧱 ${f.ido || ''}`, { arany: true, h: halad(f) }); else { const n = S.nev?.(-1); if (n) cimke(x, Math.min(ch - 14, y + 6), n); } }
  }
  const kiemel = (e) => { const i = im[e.k]; if (!i?.ok) return; const g = kiemel.c ||= {}; const u = g[e.k] ||= (() => { const s = Math.min(1, 260 / i.width), a = vaszon(i.width * s, i.height * s), x = a.getContext('2d'); x.drawImage(i, 0, 0, a.width, a.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffe9a6'; x.fillRect(0, 0, a.width, a.height); return a; })(); const h = e.w * i.height / i.width; c.globalAlpha = .8; for (let k = 0; k < 8; k++) c.drawImage(u, e.x - e.w / 2 + Math.cos(k * TAU / 8) * 1.8, e.y - h + Math.sin(k * TAU / 8) * 1.8, e.w, h); c.globalAlpha = 1; };

  // ---- képkocka
  function kamera() { const al = Math.max(cw / W, ch / H); cam.s = al * cam.z; const hx = cw / 2 / cam.s, hy = ch / 2 / cam.s; cam.x = cl(cam.x, Math.min(hx, W / 2), Math.max(W - hx, W / 2)); cam.y = cl(cam.y, Math.min(hy, H / 2), Math.max(H - hy, H / 2)); }
  function meretez() { const r = cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(keves ? 2 : 2.2, window.devicePixelRatio || 1); if (Math.abs(r.width - cw) < .5 && Math.abs(r.height - ch) < .5 && d === dpr) return; cw = r.width; ch = r.height; dpr = d; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); kamera(); sarok = null; }
  function elokeszit() {
    const a = [S.szint, S.square, S.fort, S.camp, S.b.map((b) => [b.p, b.b, b.l].join('.')).join(), S.q.map((q) => [q.p, q.b, q.l, q.p === -2 ? Math.floor(q.h * 14) : ''].join('.')).join(), S.pop > 99, varo === 0].join('|'); if (!G || Gsz !== S.szint) { G = halozat(S.szint); Gsz = S.szint; }
    const nk = `${a}|${S.pop >> 3}|${S.guard}`; if ((a !== kulcs || !talaj) && (varo === 0 || utolso - sut > .8)) { sut = utolso; osszeallit(); if (suss()) kulcs = a; } if (nk !== nepK) { nepesit(); nepK = nk; }
    const j = S.q.find((q) => q.p === -1); const fk = `${S.fort}|${j ? `${j.l}.${Math.floor(halad(j) * 50)}` : ''}|${varo === 0}`; if (fk !== falKulcs && (varo === 0 || utolso - fsut > .8)) { fsut = utolso; if (falKep()) falKulcs = fk; }
  }
  function kocka(ms, dt) {
    const t = ms / 1000; utolso = t; meretez(); if (!S) return; for (const q of S.q) epit[q.p] += (q.h - epit[q.p]) * Math.min(1, dt * 2.5); elokeszit();
    if (!nyugi) nep.forEach((e, i) => lep(e, dt, i)); else nep.forEach((e) => { e.m = 'a'; });
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; if (!talaj) { c.fillStyle = '#50612c'; c.fillRect(0, 0, cw, ch); return; }
    kamera(); const s = cam.s * dpr; c.setTransform(s, 0, 0, s, dpr * (cw / 2 - cam.x * cam.s), dpr * (ch / 2 - cam.y * cam.s)); c.drawImage(talaj, 0, 0, W, H); if (!nyugi) viz(t);
    const L = []; for (const e of tetelek) if (!e.lapos) L.push([e.d, e]); if (falH) L.push([-1600, 'h']); if (falE) L.push([1390, 'e']); const [, ky] = gyuru(0);
    for (const e of nep) { const k = e.kint || !belul(e.x, e.y); L.push([k ? (e.y > GY.y ? (e.y > ky + 8 ? 2000 : 1380) + e.y : e.y - 2000) : e.y, e, 1]); } const sk = szeker(t); if (sk && kep('szeker')) L.push([sk.y > ky ? 2000 + sk.y : sk.y, sk, 2]);
    L.sort((a, b) => a[0] - b[0]);
    for (const [, e, m] of L) { if (e === 'h') c.drawImage(falH, 0, 0, W, H); else if (e === 'e') c.drawImage(falE, 0, 0, W, H); else if (m === 1) alak(e); else if (m === 2) { const w = 66 * meret(e.y); folt(c, e.x - 6, e.y - 4, w * .5, w * .16, .6); rajzol(c, 'szeker', e.x, e.y + 3, w); } else { if ((S.sel === e.p || hov === e.p) && e.p != null && !e.ures && !(e.p === -1) && !(e.arus && S.sel !== e.p) && e.k) kiemel(e); epulet(e, t); if (e.fust && !e.epul && !nyugi) fust(e, t); if (e.zaszlo) { const i = im[e.k]; if (i?.ok) e.zaszlo.forEach(([a, b], k) => zaszlo(e.x + (a - .5) * e.w, e.y - e.w * i.height / i.width * (1 - b), nyugi ? 1 : t + k, meret(e.y) * .95)); } } }
    if (!nyugi) egbolt(t);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); fenyek(); feliratok();
  }
  const viz = (t) => { c.save(); c.lineCap = 'round'; for (let k = 0; k < 34; k++) { const q = (t * (.035 + .02 * rnd(k)) + rnd(k * 5)) % 1; const y = 190 + q * 470; const bal = y < 330 ? 1390 + (y - 190) * .75 : 1494 + (y - 330) * .16, jo = y < 330 ? 1520 + (y - 190) * .85 : 1645; const x = bal + (jo - bal) * (.12 + .76 * rnd(k * 9)); c.globalAlpha = .3 * Math.sin(q * Math.PI) * (.5 + .5 * Math.sin(t * 2 + k)); c.strokeStyle = '#e8f6ff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 6 - 5 * rnd(k), y); c.quadraticCurveTo(x, y - 1.6, x + 7, y + 1); c.stroke(); } c.restore(); };
  const egbolt = (t) => {   // felhőárnyék és madarak
    c.save(); c.globalAlpha = .1; for (let k = 0; k < 2; k++) { const x = ((t * 9 + k * 1100) % 2500) - 420, y = 260 + k * 330; c.drawImage(_folt || cv, x - 330, y - 110, 660, 250); c.drawImage(_folt || cv, x - 120, y - 170, 560, 260); } c.globalAlpha = .6; c.strokeStyle = '#2a2a30'; c.lineWidth = 1.3; for (let k = 0; k < 5; k++) { const x = ((t * 26 + k * 24 + (k % 2) * 11) % 2600) - 300, y = 150 + k * 9 + Math.sin(t * .4) * 26, a = Math.sin(t * 8 + k) * 2.6; c.beginPath(); c.moveTo(x - 5, y - a); c.quadraticCurveTo(x - 2, y - 1.5, x, y); c.quadraticCurveTo(x + 2, y - 1.5, x + 5, y - a); c.stroke(); } c.restore();
  };
  function fenyek() { if (!sarok) { sarok = vaszon(Math.min(640, cw), Math.min(640, cw) * ch / cw); const g = sarok.getContext('2d'), w = sarok.width, h = sarok.height; const n = g.createRadialGradient(w * .8, h * .1, 0, w * .8, h * .1, w * .95); n.addColorStop(0, 'rgba(255,214,140,.17)'); n.addColorStop(.6, 'rgba(255,200,120,.05)'); n.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = n; g.fillRect(0, 0, w, h); const v = g.createRadialGradient(w / 2, h * .52, h * .5, w / 2, h * .52, w * .68); v.addColorStop(0, 'rgba(24,18,30,0)'); v.addColorStop(1, 'rgba(24,18,30,.42)'); g.fillStyle = v; g.fillRect(0, 0, w, h); } c.drawImage(sarok, 0, 0, cw, ch); }

  // ---- kattintás: képpontpontos, felülről lefelé
  const pr = vaszon(1, 1), px = pr.getContext('2d', { willReadFrequently: true });
  function talalat(sx, sy) {
    if (!S) return null; const x = (sx - cw / 2) / cam.s + cam.x, y = (sy - ch / 2) / cam.s + cam.y; const L = tetelek.filter((e) => e.p != null && e.k).sort((a, b) => b.d - a.d);
    const benne = (k, e, w) => { const i = im[k]; if (!i?.ok) return false; const h = w * i.height / i.width; let u = (x - e.x + w / 2) / w; if (e.tuk) u = 1 - u; const v = (y - e.y + h) / h; if (u < 0 || v < 0 || u > 1 || v > 1) return false; px.clearRect(0, 0, 1, 1); px.drawImage(i, -Math.floor(u * i.width), -Math.floor(v * i.height)); return px.getImageData(0, 0, 1, 1).data[3] > 40; };
    const fal = (v) => { if (!v) return false; px.clearRect(0, 0, 1, 1); px.drawImage(v, -Math.floor(x * K), -Math.floor(y * K)); return px.getImageData(0, 0, 1, 1).data[3] > 60; };
    let volt = false; for (const e of L) { if (!volt && e.d < 1390) { volt = true; if (fal(falE)) return -1; } if (benne(e.k, e, e.w)) return e.p; }
    for (const e of tetelek) if (e.ures && Math.abs(x - e.x) / (e.w / 2) + Math.abs(y - e.y + 22) / (e.w * .27) < 1.25) return e.p; if (fal(falH)) return -1;
    let b = null, d = 34; TELEK.forEach(([a, f], p) => { const q = Math.hypot(a - x, (f - 24 - y) * 1.3); if (q < d) { d = q; b = p; } }); if (b != null) return b; return ((x - TER.x) / TER.rx) ** 2 + ((y - TER.y) / TER.ry) ** 2 < .8 ? -2 : null;
  }
  const zoom = (f, sx = cw / 2, sy = ch / 2) => { const x = (sx - cw / 2) / cam.s + cam.x, y = (sy - ch / 2) / cam.s + cam.y; cam.z = cl(cam.z * f, 1, 3.2); kamera(); cam.x = x - (sx - cw / 2) / cam.s; cam.y = y - (sy - ch / 2) / cam.s; kamera(); onCam?.(cam.z); if (nyugi) egyszer(); };
  const uj = new Map(); let huz = 0, tav = 0; const hol = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const F = {
    pointerdown: (e) => { uj.set(e.pointerId, hol(e)); huz = 0; if (uj.size === 2) { const [a, b] = [...uj.values()]; tav = Math.hypot(a[0] - b[0], a[1] - b[1]); } },
    pointermove: (e) => { const p = hol(e); const o = uj.get(e.pointerId); if (!o) { if (e.pointerType === 'mouse') { const h = talalat(...p); if (h !== hov) { hov = h; cv.style.cursor = h != null ? 'pointer' : cam.z > 1 ? 'grab' : 'default'; if (nyugi) egyszer(); } } return; } const dx = p[0] - o[0], dy = p[1] - o[1]; huz += Math.hypot(dx, dy); uj.set(e.pointerId, p); if (uj.size === 2) { const [a, b] = [...uj.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (tav) zoom(d / tav, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); tav = d; return; } if (huz > 6) { if (!cv.hasPointerCapture?.(e.pointerId)) cv.setPointerCapture?.(e.pointerId); cam.x -= dx / cam.s; cam.y -= dy / cam.s; kamera(); if (nyugi) egyszer(); } },
    pointerup: (e) => { const p = hol(e); const v = uj.delete(e.pointerId); if (v && huz < 7 && !uj.size) { const t = talalat(...p); if (t != null) onPick?.(t); } tav = 0; },
    pointercancel: (e) => { uj.delete(e.pointerId); tav = 0; }, pointerleave: (e) => { if (!uj.size && hov != null) { hov = null; } if (e.pointerType !== 'mouse') uj.delete(e.pointerId); },
    wheel: (e) => { if (!e.ctrlKey && cam.z === 1) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016), ...hol(e)); },
  };
  for (const [k, f] of Object.entries(F)) cv.addEventListener(k, f, { passive: false });

  let elozo = 0; const fut = (ms) => { if (halt) return; raf = requestAnimationFrame(fut); if (document.hidden || ms - elozo < (keves ? 32 : 24)) return; const dt = Math.min(.1, (ms - elozo) / 1000); elozo = ms; kocka(ms, dt); };
  const egyszer = () => { if (!halt) requestAnimationFrame((ms) => kocka(ms, 0)); };
  let oralg; const indul = () => { if (nyugi) { egyszer(); oralg = setInterval(egyszer, 1000); } else raf = requestAnimationFrame(fut); };
  indul();
  return {
    set(s) { S = { camp: 'free', guard: 0, pop: 30, sel: null, jelol: true, ...s }; for (const k of Object.keys(epit)) if (!S.q.some((q) => String(q.p) === k)) delete epit[k]; for (const q of S.q) if (epit[q.p] == null || q.h < epit[q.p] - .02 || nyugi) epit[q.p] = q.h; if (nyugi) egyszer(); },
    zoom, alap() { cam.z = 1; cam.x = W / 2; cam.y = H / 2; kamera(); onCam?.(1); if (nyugi) egyszer(); },
    kocka, kesz: () => varo === 0 && !!talaj, talalat, cam, helye: (p) => kep2(...(p >= 0 ? [TELEK[p][0], TELEK[p][1] - 40] : p === -2 ? [TER.x, TER.y] : (() => { const [x, y] = gyuru(.1); return [x, y - 26]; })())), allj() { halt = true; cancelAnimationFrame(raf); clearInterval(oralg); }, indul() { if (halt) { halt = false; indul(); } },
    destroy() { halt = true; cancelAnimationFrame(raf); clearInterval(oralg); for (const [k, f] of Object.entries(F)) cv.removeEventListener(k, f); talaj = falH = falE = null; },
  };
}
