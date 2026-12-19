// A játéktábla: rajzolás vászonra, kamera, irányítás, kijelzők. A szabályok az engine.js-ben vannak.
import { useEffect, useRef, useState } from 'react';
import * as G from './engine.js';
import { DUNA } from './duna.js';
import { sfx } from './sound.js';

const A = './assets/korter/'; const SRC = { map: 'birodalom/terkep/map_tatar', king: 'birodalom/szereplo/person_bela_iv', horde: 'birodalom/szereplo/person_mongol_1250', haz: 'jatek/okor_kozepkor/paraszthaz', var: 'birodalom/epulet/visegrad_citadel_1270', templom: 'jatek/okor_kozepkor/kozepkori_templom' };
const IMG = {}; const img = (k) => { if (!IMG[k]) { IMG[k] = new Image(); IMG[k].src = `${A}${SRC[k]}.webp`; } return IMG[k]; };
export const preload = () => Object.keys(SRC).forEach(img);
const TIP = { kovar: 'A kővár kitart! Ide már bemenekülhetsz.', palank: 'Kész a palánk. A fa viszont ég…', fagy: '❄️ Befagyott a Duna! A jégen át is jönnek!', all: 'A kővár állta az ostromot!', ment: 'A lakók mocsárba, erdőbe menekültek.', kun: 'A kun lovasok feltartják őket!', talal: 'Rajtaütöttek! Menekülj egy kővárba!' };
const cl = (n, a, b) => Math.max(a, Math.min(b, n));

export default function Game({ opts, sound = true, paused = false, tutorial = false, onEnd, onTick }) {
  const cv = useRef(null); const g = useRef(null); if (!g.current) g.current = G.create(opts);
  const R = useRef({ cam: null, drag: null, free: 0, pops: [], parts: [], shake: 0, snow: [], scale: 1 }); const [hud, setHud] = useState(null); const [msg, setMsg] = useState(null);
  const live = useRef({}); live.current = { sound, paused, onEnd, onTick };
  const still = useRef(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const hudOf = () => { const s = g.current; const k = s.king; const t = k.at && s.towns[k.at]; return { gold: s.gold, guards: s.guards, saved: G.saved(s), t: s.t, at: k.at, st: t?.state, lvl: t?.lvl, build: !!t?.build, job: k.job?.what, kun: s.kun, frozen: s.frozen, near: s.hordes.length, can: { palank: G.can(s, 'palank'), kovar: G.can(s, 'kovar'), mentes: G.can(s, 'mentes') }, kp: t ? G.price(s, 'kovar') : G.COST.kovar, nb: k.at ? G.ADJ[k.at].map((e) => e.to) : [k.from, k.to], used: s.st.kovar + s.st.palank + s.st.mentes }; };
  const say = (text, kind = '') => setMsg({ text, kind, id: Math.random() });
  useEffect(() => { if (!msg) return undefined; const t = setTimeout(() => setMsg(null), 3400); return () => clearTimeout(t); }, [msg]);

  useEffect(() => {
    preload(); const c = cv.current; const x = c.getContext('2d'); let raf; let last = performance.now(); let acc = 0; let lastHud = 0; let ended = false; let alive = true; const s = g.current; const r = R.current; const told = new Set();
    const fit = () => { const b = c.parentElement.getBoundingClientRect(); const d = Math.min(2, window.devicePixelRatio || 1); c.width = b.width * d; c.height = b.height * d; c.style.width = `${b.width}px`; c.style.height = `${b.height}px`; r.d = d; r.w = b.width; r.h = b.height; r.scale = Math.max(b.width / G.W, b.height / G.H, 0.6); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(c.parentElement);
    const pop = (px, py, text, color) => r.pops.push({ x: px, y: py, text, color, t: 0 });
    const puff = (px, py, n, type) => { for (let i = 0; i < (still.current ? Math.min(3, n) : n); i++) r.parts.push({ x: px + (Math.random() - 0.5) * 30, y: py - Math.random() * 14, vx: (Math.random() - 0.5) * 26, vy: -12 - Math.random() * 34, t: 0, life: 0.6 + Math.random() * 0.9, type }); };
    const events = () => {
      for (const e of s.ev.splice(0)) {
        const t = e.id && G.TOWNS[e.id]; sfx(e.k, live.current.sound);
        if (e.k === 'arany') pop(t.x, t.y - 46, `+${e.x} 🪙`, '#ffe08a'); if (e.k === 'epit') puff(t.x, t.y, 8, 'por'); if (e.k === 'kovar') { pop(t.x, t.y - 60, '🏰 Kővár!', '#fff'); puff(t.x, t.y, 16, 'csillag'); } if (e.k === 'palank') pop(t.x, t.y - 50, 'Palánk', '#fff');
        if (e.k === 'eg') { pop(t.x, t.y - 46, '🔥 Felégett', '#ffb199'); puff(t.x, t.y, 26, 'tuz'); r.shake = 0.35; if (!told.has('eg')) { told.add('eg'); say(`${t.name} a lángok martaléka lett.`, 'bad'); } if (s.st.palankEl === 1 && !told.has('pe')) { told.add('pe'); say('A fapalánkot felgyújtották. Csak a kő tart ki!', 'bad'); } }
        if (e.k === 'all') { pop(t.x, t.y - 60, '💪 Kitartott!', '#c9f7c4'); puff(t.x, t.y, 12, 'csillag'); } if (e.k === 'ment') pop(t.x, t.y - 46, '🌲 Biztonságban', '#c9f7c4'); if (e.k === 'talal') { r.shake = 0.6; pop(e.x[0], e.x[1] - 60, '−1 ❤️', '#ff9b8a'); } if (e.k === 'kun') puff(e.x[0], e.x[1], 18, 'por');
        if (e.k === 'jon') { say(`⚔️ Betörtek: ${G.GATES[e.x][0]}! Irány ${t.name}…`, 'bad'); }
        if (TIP[e.k] && (!told.has(e.k) || e.k === 'talal')) { told.add(e.k); say(TIP[e.k], ['talal'].includes(e.k) ? 'bad' : e.k === 'fagy' ? 'ice' : 'ok'); }
      }
    };
    const sprite = (k, px, py, h, flip, alpha = 1, filter) => { const im = img(k); if (!im.complete || !im.naturalWidth) return; const w = (h * im.naturalWidth) / im.naturalHeight; x.save(); x.globalAlpha = alpha; if (filter) x.filter = filter; x.translate(px, py); if (flip) x.scale(-1, 1); x.drawImage(im, -w / 2, -h, w, h); x.restore(); };
    const oval = (px, py, a, color) => { x.fillStyle = color; x.beginPath(); x.ellipse(px, py, a, a * 0.42, 0, 0, 7); x.fill(); };
    const text = (t, px, py, size, color, bold = true, line = 'rgba(30,20,10,.85)') => { x.font = `${bold ? 700 : 500} ${size}px Inter, system-ui, sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = size / 4.2; x.strokeStyle = line; x.strokeText(t, px, py); x.fillStyle = color; x.fillText(t, px, py); };
    const draw = (now, dt) => {
      const [kx, ky] = G.pos(s.king); const vw = r.w / r.scale; const vh = r.h / r.scale; const tx = cl(kx, vw / 2, G.W - vw / 2); const ty = cl(ky, vh / 2, G.H - vh / 2); r.free = Math.max(0, r.free - dt);
      if (!r.cam) r.cam = [tx, ty]; if (!r.drag && r.free <= 0) { const f = 1 - Math.exp(-dt * 4); r.cam[0] += (tx - r.cam[0]) * f; r.cam[1] += (ty - r.cam[1]) * f; } r.cam[0] = cl(r.cam[0], vw / 2, G.W - vw / 2); r.cam[1] = cl(r.cam[1], vh / 2, G.H - vh / 2);
      r.shake = Math.max(0, r.shake - dt); const sh = still.current ? 0 : r.shake * 14; const ox = (Math.random() - 0.5) * sh; const oy = (Math.random() - 0.5) * sh; const u = r.scale * r.d; const z = Math.min(1.25, 0.92 / r.scale + 0.12);
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#d9cfae'; x.fillRect(0, 0, c.width, c.height); x.setTransform(u, 0, 0, u, (r.w / 2 - r.cam[0] * r.scale + ox) * r.d, (r.h / 2 - r.cam[1] * r.scale + oy) * r.d);
      if (img('map').complete && img('map').naturalWidth) x.drawImage(img('map'), 0, 0, G.W, G.H);
      const cold = cl((s.t - G.MONTH * 8) / (G.MONTH * 1.5), 0, 1); if (cold) { x.fillStyle = `rgba(244,249,255,${cold * 0.55})`; x.fillRect(0, 0, G.W, G.H); }
      x.lineJoin = 'round'; x.lineCap = 'round'; for (const [w2, col] of s.frozen ? [[15, 'rgba(120,170,205,.9)'], [10, '#f4fbff']] : [[11, 'rgba(40,95,135,.35)'], [7, '#3f86b4']]) { x.strokeStyle = col; x.lineWidth = w2; for (const l of DUNA) { x.beginPath(); l.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); } }
      for (const e of G.ROADS) { const a = G.TOWNS[e.a]; const b = G.TOWNS[e.b]; x.setLineDash(e.duna ? [3, 11] : [12, 9]); x.strokeStyle = 'rgba(96,62,26,.6)'; x.lineWidth = 4.5; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } x.setLineDash([]);
      const path = s.king.at ? [] : [s.king.to, ...s.king.path]; if (path.length) { x.strokeStyle = 'rgba(255,205,70,.95)'; x.lineWidth = 6; x.beginPath(); x.moveTo(kx, ky); path.forEach((i) => x.lineTo(G.TOWNS[i].x, G.TOWNS[i].y)); x.stroke(); }
      // érkezési helyek jelzése 6 másodperccel előre
      for (const w of s.waves) if (w.t - s.t < 6) { const [gx, gy] = G.gateXY(w.gate); const q = 0.5 + 0.5 * Math.sin(now / 130); x.strokeStyle = `rgba(190,30,20,${0.5 + q * 0.5})`; x.lineWidth = 6; x.beginPath(); x.arc(gx, gy, 22 + q * 12, 0, 7); x.stroke(); text('⚠️', gx, gy + 10, 28, '#fff'); }
      const list = []; const tops = [];
      for (const id of G.IDS) { const T = G.TOWNS[id]; const t = s.towns[id]; list.push([T.y, () => {
        const sel = s.king.at === id; oval(T.x, T.y + 2, 34 * z, sel ? 'rgba(255,205,70,.85)' : 'rgba(40,30,15,.28)');
        if (!t) { text('⛵', T.x, T.y + 4, 40 * z, '#fff'); text('Tengerpart', T.x + 26, T.y + 30 * z, 18 * z, '#fff'); return; }
        if (t.state === 'burnt') { sprite('haz', T.x, T.y + 12, 46 * z, false, 0.9, 'brightness(.28)'); if (!still.current && Math.random() < dt * 5) r.parts.push({ x: T.x + (Math.random() - 0.5) * 22, y: T.y - 22, vx: 6, vy: -22, t: 0, life: 1.8, type: 'fust' }); }
        else if (t.lvl === 2) sprite('var', T.x, T.y + 18, 64 * z, false, t.state === 'safe' ? 0.45 : 1);
        else { sprite(T.pop >= 9 ? 'templom' : 'haz', T.x, T.y + 14, (T.pop >= 9 ? 66 : 54) * z, false, t.state === 'safe' ? 0.4 : 1); if (t.lvl === 1) { x.fillStyle = '#7a4a1e'; x.strokeStyle = '#3d230c'; x.lineWidth = 1.2; for (let i = 0; i < 11; i++) { const a = Math.PI * (0.02 + i * 0.096); const px = T.x + Math.cos(a) * 36 * z; const py = T.y + 4 + Math.sin(a) * 15 * z; x.beginPath(); x.moveTo(px - 4, py + 6); x.lineTo(px - 4, py - 14 * z); x.lineTo(px, py - 20 * z); x.lineTo(px + 4, py - 14 * z); x.lineTo(px + 4, py + 6); x.closePath(); x.fill(); x.stroke(); } } }
        if (t.state === 'safe') text('🌲', T.x, T.y - 4, 30 * z, '#fff');
        tops.push(() => text(T.name, T.x, T.y + 34 * z, 18 * z, t.state === 'burnt' ? '#d8b9a8' : '#fff'));
        if (t.build) { const q = 1 - t.build.left / t.build.all; x.lineWidth = 8; x.strokeStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.arc(T.x, T.y - 56 * z, 17, 0, 7); x.stroke(); x.strokeStyle = '#ffd24a'; x.beginPath(); x.arc(T.x, T.y - 56 * z, 17, -1.57, -1.57 + q * 6.28); x.stroke(); text('🔨', T.x, T.y - 49 * z, 18, '#fff'); }
        else if (t.state === 'ok' && t.pile >= 5 && !sel) { const by = T.y - (t.lvl === 2 ? 60 : 54) * z + Math.sin(now / 300 + T.x) * 2; x.fillStyle = '#ffd24a'; x.strokeStyle = '#8a5a00'; x.lineWidth = 3; x.beginPath(); x.arc(T.x, by, 14, 0, 7); x.fill(); x.stroke(); x.font = '700 15px Inter, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#5a3a00'; x.fillText(Math.floor(t.pile), T.x, by + 5); }
        const hz = s.hordes.find((h) => h.at === id && t.state === 'ok'); if (hz) { const need = [2.2, 8, 9][t.lvl]; x.lineWidth = 7; x.strokeStyle = t.lvl === 2 ? '#7ddc7a' : '#ff5a3c'; x.beginPath(); x.ellipse(T.x, T.y + 2, 44 * z, 20 * z, 0, -1.57, -1.57 + Math.min(1, hz.siege / need) * 6.28); x.stroke(); if (!still.current && t.lvl < 2 && Math.random() < dt * 14) puff(T.x, T.y - 10, 1, 'tuz'); }
      }]); }
      for (const h of s.hordes) { const [hx, hy] = G.pos(h); const dir = h.to ? G.TOWNS[h.to].x - hx : 0; list.push([hy + 1, () => { oval(hx, hy + 4, 34 * z, h.hold ? 'rgba(60,120,60,.4)' : 'rgba(150,20,10,.38)'); for (const [dx, dy, p] of [[-17, -5, 0], [17, -3, 2], [0, 7, 4]]) { const bob = h.at || h.hold || still.current ? 0 : Math.abs(Math.sin(now / 95 + p)) * 5; sprite('horde', hx + dx * z, hy + dy * z + 8 - bob, 50 * z, dir > 0); } if (h.hold) text('🏹', hx, hy - 52 * z, 26, '#fff'); if (h.to && !h.hold && !still.current && Math.random() < dt * 9) r.parts.push({ x: hx, y: hy + 6, vx: (Math.random() - 0.5) * 20, vy: -8, t: 0, life: 0.6, type: 'por' }); }]); }
      list.push([ky + 2, () => { const mv = !s.king.at; const bob = mv && !still.current ? Math.abs(Math.sin(now / 85)) * 6 : 0; const blink = s.safe > 0 && Math.floor(now / 120) % 2; oval(kx, ky + 4, 22 * z, 'rgba(255,205,70,.95)'); const off = s.king.at && s.king.at !== 'tenger' ? 34 * z : 0; sprite('king', kx + off, ky + 12 - bob, 66 * z, mv && G.TOWNS[s.king.to].x < kx, blink ? 0.35 : 1); text('👑', kx + off, ky - 58 * z - bob, 20 * z, '#fff'); if (s.king.job) { const q = 1 - s.king.job.left / 2.2; x.lineWidth = 8; x.strokeStyle = '#7ddc7a'; x.beginPath(); x.arc(kx + off, ky - 26, 40, -1.57, -1.57 + q * 6.28); x.stroke(); } }]);
      list.sort((a, b) => a[0] - b[0]).forEach((e) => e[1]()); tops.forEach((f) => f());
      r.parts = r.parts.filter((p) => { p.t += dt; if (p.t > p.life) return false; p.x += p.vx * dt; p.y += p.vy * dt; const q = 1 - p.t / p.life; const col = { tuz: [255, 120 + 90 * q, 30], fust: [60, 55, 50], por: [190, 165, 120], csillag: [255, 220, 110] }[p.type]; x.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${q * (p.type === 'fust' ? 0.4 : 0.85)})`; x.beginPath(); x.arc(p.x, p.y, p.type === 'fust' ? 6 + 12 * (1 - q) : p.type === 'tuz' ? 4 + 6 * q : 2 + 4 * q, 0, 7); x.fill(); return true; });
      r.pops = r.pops.filter((p) => { p.t += dt; if (p.t > 1.5) return false; x.globalAlpha = 1 - Math.max(0, p.t - 0.9) / 0.6; text(p.text, p.x, p.y - p.t * 26, 24 * z, p.color); x.globalAlpha = 1; return true; });
      // képernyőhöz rögzített elemek
      x.setTransform(r.d, 0, 0, r.d, 0, 0);
      if (cold > 0.2 && !still.current) { while (r.snow.length < 60) r.snow.push([Math.random() * r.w, Math.random() * r.h, 1 + Math.random() * 2]); x.fillStyle = `rgba(255,255,255,${cold * 0.9})`; for (const f of r.snow) { f[1] += f[2] * 26 * dt; f[0] += Math.sin(now / 700 + f[2]) * 0.4; if (f[1] > r.h) { f[1] = -4; f[0] = Math.random() * r.w; } x.beginPath(); x.arc(f[0], f[1], f[2], 0, 7); x.fill(); } }
      for (const h of s.hordes) { const [hx, hy] = G.pos(h); const sx = (hx - r.cam[0]) * r.scale + r.w / 2; const sy = (hy - r.cam[1]) * r.scale + r.h / 2; if (sx > -10 && sx < r.w + 10 && sy > -10 && sy < r.h + 10) continue; const a = Math.atan2(sy - r.h / 2, sx - r.w / 2); const ex = cl(sx, 24, r.w - 24); const ey = cl(sy, 24, r.h - 24); x.save(); x.translate(ex, ey); x.rotate(a); x.fillStyle = '#b3261a'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(16, 0); x.lineTo(-9, -11); x.lineTo(-9, 11); x.closePath(); x.fill(); x.stroke(); x.restore(); }
    };
    const loop = (now) => {
      if (!alive) return; const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!live.current.paused && !s.over) { acc += dt; while (acc >= 1 / 30) { G.step(s, 1 / 30); acc -= 1 / 30; } events(); }
      draw(now, dt);
      if (now - lastHud > 110) { lastHud = now; setHud(hudOf()); live.current.onTick?.(s); }
      if (s.over && !ended) { ended = true; setTimeout(() => { if (alive) live.current.onEnd(G.result(s), s); }, 1500); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const world = (e) => { const b = cv.current.getBoundingClientRect(); const r = R.current; return [(e.clientX - b.left - r.w / 2) / r.scale + r.cam[0], (e.clientY - b.top - r.h / 2) / r.scale + r.cam[1]]; };
  const down = (e) => { R.current.drag = { x: e.clientX, y: e.clientY, cam: [...R.current.cam], moved: false }; cv.current.setPointerCapture?.(e.pointerId); };
  const move = (e) => { const d = R.current.drag; if (!d) return; const dx = e.clientX - d.x; const dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 12) d.moved = true; if (d.moved) R.current.cam = [d.cam[0] - dx / R.current.scale, d.cam[1] - dy / R.current.scale]; };
  const go = (id) => { if (paused) return; G.go(g.current, id); R.current.free = 0; sfx('epit', false); };
  const up = (e) => { const d = R.current.drag; R.current.drag = null; if (!d) return; if (d.moved) { R.current.free = 2; return; } const [wx, wy] = world(e); let b = null; let bd = 78 / Math.max(0.75, R.current.scale); for (const id of G.IDS) { const T = G.TOWNS[id]; const q = Math.hypot(T.x - wx, T.y - 14 - wy); if (q < bd) { bd = q; b = id; } } if (b) go(b); };
  const act = (w) => { if (!paused) { G.order(g.current, w); setHud(hudOf()); } };
  const keys = useRef(null); keys.current = (e) => { if (e.target.closest?.('input,textarea')) return; const m = { 1: 'kovar', 2: 'palank', 3: 'mentes' }[e.key]; if (m) act(m); if (e.key === '4') G.cumans(g.current); };
  useEffect(() => { const f = (e) => keys.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);
  const h = hud || hudOf(); const mi = Math.min(11, Math.floor(h.t / G.MONTH)); const T = h.at && G.TOWNS[h.at];
  const hint = h.job ? 'Menekítés… maradj itt!' : !T ? 'Vágtatsz…' : h.at === 'tenger' ? 'Itt biztonságban vagy, de az ország magára maradt.' : h.st === 'burnt' ? `${T.name} elpusztult. Siess tovább!` : h.st === 'safe' ? `${T.name} népe biztonságban. Tovább!` : h.lvl === 2 ? `${T.name} kővára áll. Koppints másik városra!` : h.build ? `${T.name}: épül. Menj tovább, gyűjts adót!` : tutorial && h.used === 0 ? '👇 Építs kővárat, aztán koppints egy másik városra!' : `${T.name}: mit parancsolsz?`;
  const btn = (w, ic, n, cost) => <button type="button" className={`tj-act ${w}`} disabled={!h.can[w]} onClick={() => act(w)}><span aria-hidden="true">{ic}</span><b>{n}</b><small>{cost} 🪙</small></button>;
  return (
    <div className="tj-game">
      <div className="tj-hud"><span className="gold"><i aria-hidden="true">🪙</i> <b>{h.gold}</b><span className="tj-sr"> arany</span></span><span><i aria-hidden="true">{'❤️'.repeat(Math.max(0, h.guards))}{'🖤'.repeat(3 - Math.max(0, h.guards))}</i><span className="tj-sr">{h.guards} élet</span></span><span><i aria-hidden="true">👪</i> <b>{h.saved}%</b><span className="tj-sr"> megmentve</span></span>
        <div className="tj-time" role="img" aria-label={`${G.MONTHS[mi]}`}><i style={{ width: `${(h.t / G.TOTAL) * 100}%` }} className={h.frozen ? 'ice' : ''} /><em style={{ left: `${(G.FREEZE / G.TOTAL) * 100}%` }}>❄️</em><b>{mi < 10 ? '1241' : '1242'}. {G.MONTHS[mi]}</b></div></div>
      <div className="tj-view"><canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { R.current.drag = null; }} aria-label="Játéktábla: a Magyar Királyság térképe" role="img" />
        <div className="tj-msg" role="status">{msg && <span key={msg.id} className={msg.kind}>{msg.text}</span>}</div>
        <div className="tj-keys" aria-label="Szomszédos városok">{h.nb.filter(Boolean).map((i) => <button key={i} type="button" onClick={() => go(i)}>{G.TOWNS[i].name}</button>)}</div></div>
      <div className="tj-bar"><p className="tj-hint">{hint}</p><div>{btn('kovar', '🏰', 'Kővár', h.kp)}{btn('palank', '🪵', 'Palánk', G.COST.palank)}{btn('mentes', '🌲', 'Menekítés', G.COST.mentes)}<button type="button" className="tj-act kun" disabled={h.kun < 1 || !h.near} onClick={() => { if (!paused) G.cumans(g.current); }}><span aria-hidden="true">🏹</span><b>Kun lovasok</b><small>{h.kun} maradt</small></button></div></div>
    </div>
  );
}
