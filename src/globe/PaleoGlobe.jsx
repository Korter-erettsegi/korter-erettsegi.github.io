// Földtörténeti földgömb: az adott kor képe (egyenlítői hossz–szélesség vetületű textúra) ortografikus gömbre feszítve,
// fölötte vektoros rétegek (lemezek, mozgási nyilak, mai partvonalak egykori helye, Magyarország helye, jégtakarók, forró pontok).
// Saját vetítés (nem MapLibre), így a sarkvidékek is látszanak, és a forgatás gyors.
import { useEffect, useRef, useState } from 'react';

const RAD = Math.PI / 180;
const texCache = new Map();
export function loadTexture(url) {
  if (!texCache.has(url)) {
    texCache.set(url, new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0);
        res({ w: c.width, h: c.height, data: x.getImageData(0, 0, c.width, c.height).data });
      };
      img.onerror = () => { texCache.delete(url); rej(new Error('A kép nem töltődött be.')); };
      img.src = url;
    }));
  }
  return texCache.get(url);
}

// gömbi vetítés: [lon, lat] → [x, y, látszik-e]
function makeProj(lon0, lat0, R, cx, cy) {
  const sl = Math.sin(lat0 * RAD), cl = Math.cos(lat0 * RAD);
  const project = (lon, lat) => {
    const p = lat * RAD, d = (lon - lon0) * RAD;
    const x = Math.cos(p) * Math.cos(d), y = Math.cos(p) * Math.sin(d), z = Math.sin(p);
    const x2 = x * cl + z * sl, z2 = -x * sl + z * cl;
    return [cx + R * y, cy - R * z2, x2];
  };
  return project;
}

const BOUND_COL = { tav: '#d6332a', koz: '#1d4f91', elcs: '#2b8a3e' };

export default function PaleoGlobe({ texUrl, overlay, today, layers, markers = [], polys = [], lips = [], focus, focusZoom = 1, onPick, label }) {
  const wrap = useRef(null);
  const cv = useRef(null);
  const view = useRef({ lon: 15, lat: 25, zoom: 1 });
  const anim = useRef(null);
  const tex = useRef(null);
  const [size, setSize] = useState({ w: 640, h: 520 });
  const [, force] = useState(0);
  const [err, setErr] = useState(null);
  const [tip, setTip] = useState(null); // kattintott vulkán neve
  const [full, setFull] = useState(false);
  const hits = useRef([]);
  const drag = useRef(null);
  const pr = useRef({});
  pr.current = { overlay, today, layers, markers, polys, lips, size }; // a rajzoló mindig a legfrissebb adatot lássa

  // méret követése
  useEffect(() => {
    const fit = () => {
      const el = wrap.current;
      if (!el) return;
      if (document.fullscreenElement === el) { setSize({ w: window.innerWidth, h: window.innerHeight }); return; }
      const w = Math.round(el.getBoundingClientRect().width);
      setSize({ w, h: Math.round(Math.min(620, Math.max(340, w * 0.82))) });
    };
    const ro = new ResizeObserver(() => { if (!document.fullscreenElement) fit(); });
    ro.observe(wrap.current);
    const fs = () => { setFull(document.fullscreenElement === wrap.current); setTimeout(fit, 50); };
    document.addEventListener('fullscreenchange', fs);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); document.removeEventListener('fullscreenchange', fs); window.removeEventListener('resize', fit); };
  }, []);

  // textúra
  useEffect(() => {
    let live = true;
    if (!texUrl) return undefined;
    loadTexture(texUrl).then((t) => { if (live) { tex.current = t; setErr(null); draw(); } }).catch((e) => live && setErr(e.message));
    return () => { live = false; };
  }, [texUrl]);

  // fókusz: puha forgatás a megadott pontra
  useEffect(() => {
    if (!focus) return undefined;
    const from = { ...view.current };
    let dl = focus[0] - from.lon;
    dl = ((dl + 540) % 360) - 180;
    const to = { lon: from.lon + dl, lat: Math.max(-70, Math.min(70, focus[1])), zoom: focusZoom };
    const t0 = performance.now();
    cancelAnimationFrame(anim.current);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 700);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      view.current.lon = from.lon + (to.lon - from.lon) * e;
      view.current.lat = from.lat + (to.lat - from.lat) * e;
      view.current.zoom = from.zoom + (to.zoom - from.zoom) * e;
      draw();
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(anim.current);
  }, [focus?.[0], focus?.[1], focusZoom]);

  useEffect(() => { draw(); }, [size, overlay, today, layers, markers, polys, lips]);

  function draw() {
    const c = cv.current;
    if (!c) return;
    const { overlay, today, layers, markers, polys, lips, size } = pr.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const W = Math.round(size.w * dpr), H = Math.round(size.h * dpr);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const ctx = c.getContext('2d');
    const { lon: lon0, lat: lat0, zoom } = view.current;
    const R = Math.min(W, H) * 0.46 * zoom;
    const cx = W / 2, cy = H / 2;
    ctx.clearRect(0, 0, W, H);

    // légkör
    const g = ctx.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.08);
    g.addColorStop(0, 'rgba(120,170,230,.55)'); g.addColorStop(1, 'rgba(120,170,230,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.08, 0, 7); ctx.fill();

    // textúra pixelenként (fordított vetítés)
    const t = tex.current;
    if (t) {
      const x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W, Math.ceil(cx + R));
      const y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(H, Math.ceil(cy + R));
      const bw = x1 - x0, bh = y1 - y0;
      if (bw > 0 && bh > 0) {
        const img = ctx.createImageData(bw, bh);
        const out = img.data, src = t.data, tw = t.w, th = t.h;
        const sl = Math.sin(lat0 * RAD), cl = Math.cos(lat0 * RAD);
        for (let j = 0; j < bh; j++) {
          const zz = (cy - (y0 + j + 0.5)) / R;
          for (let i = 0; i < bw; i++) {
            const yy = (x0 + i + 0.5 - cx) / R;
            const r2 = yy * yy + zz * zz;
            if (r2 >= 1) continue;
            const xx = Math.sqrt(1 - r2);
            const x = xx * cl - zz * sl, z = xx * sl + zz * cl;
            const lat = Math.asin(z), lon = lon0 * RAD + Math.atan2(yy, x);
            let u = ((lon / (2 * Math.PI) + 0.5) % 1 + 1) % 1;
            const v = 0.5 - lat / Math.PI;
            // bilineáris mintavétel (nagyításkor ne legyen kockás)
            const fx = u * tw - 0.5, fy = Math.max(0, Math.min(th - 1.001, v * th - 0.5));
            const ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy;
            const xa = ((ix % tw) + tw) % tw, xb = (xa + 1) % tw;
            const r0 = iy * tw, r1 = Math.min(th - 1, iy + 1) * tw;
            const a = (r0 + xa) * 4, b = (r0 + xb) * 4, c2 = (r1 + xa) * 4, d = (r1 + xb) * 4;
            const w0 = (1 - ax) * (1 - ay), w1 = ax * (1 - ay), w2 = (1 - ax) * ay, w3 = ax * ay;
            const sh = 0.72 + 0.28 * xx; // gömbi árnyalás
            const di = (j * bw + i) * 4;
            out[di] = (src[a] * w0 + src[b] * w1 + src[c2] * w2 + src[d] * w3) * sh;
            out[di + 1] = (src[a + 1] * w0 + src[b + 1] * w1 + src[c2 + 1] * w2 + src[d + 1] * w3) * sh;
            out[di + 2] = (src[a + 2] * w0 + src[b + 2] * w1 + src[c2 + 2] * w2 + src[d + 2] * w3) * sh;
            out[di + 3] = r2 > 0.995 ? 200 : 255;
          }
        }
        ctx.putImageData(img, x0, y0);
      }
    } else {
      ctx.fillStyle = '#1f4f80'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    }

    const P = makeProj(lon0, lat0, R, cx, cy);
    hits.current = [];
    const lw = dpr;
    const lines = (arr, style, width, dash) => {
      if (!arr) return;
      ctx.strokeStyle = style; ctx.lineWidth = width * lw; ctx.setLineDash(dash ? dash.map((d) => d * lw) : []);
      ctx.beginPath();
      arr.forEach((seg) => {
        let pen = false;
        seg.forEach(([lo, la]) => {
          const [x, y, vis] = P(lo, la);
          if (vis > 0.02) { if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y); pen = true; } else pen = false;
        });
      });
      ctx.stroke(); ctx.setLineDash([]);
    };

    // fokhálózat
    if (layers.grat) {
      const gr = [];
      for (let la = -60; la <= 60; la += 30) { const s = []; for (let lo = -180; lo <= 180; lo += 4) s.push([lo, la]); gr.push(s); }
      for (let lo = -180; lo < 180; lo += 30) { const s = []; for (let la = -88; la <= 88; la += 4) s.push([lo, la]); gr.push(s); }
      lines(gr, 'rgba(255,255,255,.28)', 0.8);
      const eq = []; for (let lo = -180; lo <= 180; lo += 3) eq.push([lo, 0]);
      lines([eq], 'rgba(255,240,180,.55)', 1.1, [5, 4]);
    }
    // kiegészítő, vázlatos területek (pl. Pannon-tó)
    polys.forEach((pg) => {
      ctx.beginPath();
      let ok = true;
      pg.pts.forEach(([lo, la], i) => { const [x, y, v] = P(lo, la); if (v < 0.05) ok = false; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      if (!ok) return;
      ctx.closePath(); ctx.fillStyle = pg.fill; ctx.fill(); ctx.strokeStyle = pg.stroke; ctx.lineWidth = 1.6 * lw; ctx.setLineDash([5 * lw, 3 * lw]); ctx.stroke(); ctx.setLineDash([]);
    });
    // jégtakarók körvonala
    if (overlay?.ice && layers.ice) lines(Object.values(overlay.ice).map((p) => [...p, p[0]]), 'rgba(40,90,150,.75)', 1.2, [4, 3]);
    // mai partvonalak egykori helye
    if (overlay && layers.coasts) lines(overlay.coasts, 'rgba(255,255,255,.75)', 0.9);
    // lemezek
    if (layers.plates) {
      if (today && overlay && overlay.t === 0) {
        Object.entries(today.bounds).forEach(([k, arr]) => lines(arr, BOUND_COL[k], 2.2));
      } else if (overlay) {
        lines(overlay.plates, 'rgba(110,30,20,.42)', 1.0);
      }
      // mozgási nyilak (10 millió év alatti elmozdulás)
      if (overlay?.arrows) {
        ctx.strokeStyle = 'rgba(25,25,25,.85)'; ctx.fillStyle = 'rgba(25,25,25,.85)'; ctx.lineWidth = 1.6 * lw;
        overlay.arrows.forEach(([a, b]) => {
          const [x1, y1, v1] = P(a[0], a[1]); const [x2, y2, v2] = P(b[0], b[1]);
          if (v1 < 0.08 || v2 < 0.08) return;
          let dx = x2 - x1, dy = y2 - y1;
          const len = Math.hypot(dx, dy);
          if (len < 2 * lw) { ctx.beginPath(); ctx.arc(x1, y1, 1.6 * lw, 0, 7); ctx.fill(); return; }
          const k = Math.min(1, (42 * lw) / len); // nagyon hosszú nyilak rövidítése
          const ex = x1 + dx * k, ey = y1 + dy * k;
          dx /= len; dy /= len;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke();
          const h = 6 * lw;
          ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - dx * h - dy * h * 0.55, ey - dy * h + dx * h * 0.55);
          ctx.lineTo(ex - dx * h + dy * h * 0.55, ey - dy * h - dx * h * 0.55); ctx.closePath(); ctx.fill();
        });
      }
    }
    // forró pontok és a Hawaii–Emperor vonulat
    const dot = (lo, la, r, fill, stroke, text, id, opts = {}) => {
      const [x, y, vis] = P(lo, la);
      if (vis < 0.05) return;
      ctx.beginPath(); ctx.arc(x, y, r * lw, 0, 7);
      ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2 * lw; ctx.stroke(); }
      if (text) {
        ctx.font = `${opts.bold ? 700 : 600} ${(opts.size || 12) * lw}px system-ui, sans-serif`;
        ctx.lineJoin = 'round'; ctx.lineWidth = 3.2 * lw; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.fillStyle = opts.color || '#1d1a16';
        ctx.strokeText(text, x + (r + 4) * lw, y + 4 * lw); ctx.fillText(text, x + (r + 4) * lw, y + 4 * lw);
      }
      if (id) hits.current.push({ x, y, r: Math.max(10, r + 6) * lw, id });
    };
    if (today && layers.hotspot && overlay && overlay.t === 0 && !overlay.ice) {
      lines([today.chain.map(([lo, la]) => [lo, la])], 'rgba(160,40,20,.9)', 2.2, [6, 3]);
      today.chain.forEach(([lo, la, age, n], i) => dot(lo, la, 3.2, '#a0281a', null, i % 2 === 0 || i === 5 ? `${n} · ${age} M` : null, null, { size: 11 }));
      today.hotspots.forEach(([lo, la, n]) => dot(lo, la, 5, '#ff7a1a', '#fff', n, null, { size: 11 }));
    }
    // vulkánok: mai (holocén) vulkánok tektonikai helyzet szerint; régebbi korokban a nagy platóbazaltok
    const tri = (x, y, r, fill) => {
      ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.9, y + r * 0.6); ctx.lineTo(x - r * 0.9, y + r * 0.6); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 0.8 * lw; ctx.stroke();
    };
    const VT = { a: ['#e8590c', 'vulkáni ív (alábukás)'], r: ['#f2c12e', 'távolodó lemezszegély'], h: ['#9c36b5', 'lemezen belüli / forró pont'] };
    if (layers.volc && today?.volc && overlay && overlay.t === 0) {
      const r = (2.6 + Math.min(3, zoom)) * lw;
      today.volc.forEach(([lo, la, t, n]) => {
        const [x, y, v] = P(lo, la);
        if (v < 0.05) return;
        tri(x, y, r, VT[t][0]);
        hits.current.push({ x, y, r: r + 3 * lw, tip: `🌋 ${n} – ${VT[t][1]}` });
      });
    }
    if (layers.volc && lips?.length) {
      lips.forEach(([lo, la, n, age, why]) => {
        const [x, y, v] = P(lo, la);
        if (v < 0.05) return;
        ctx.beginPath(); ctx.arc(x, y, 16 * lw, 0, 7);
        const gg = ctx.createRadialGradient(x, y, 0, x, y, 16 * lw);
        gg.addColorStop(0, 'rgba(255,90,20,.75)'); gg.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = gg; ctx.fill();
        tri(x, y, 8 * lw, '#c92a2a');
        ctx.font = `700 ${12 * lw}px system-ui, sans-serif`; ctx.lineJoin = 'round';
        ctx.lineWidth = 3.2 * lw; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.fillStyle = '#7a1410';
        const tx = `${n} (${age} M)`;
        const busy = markers.some((m) => Math.abs(m.lon - lo) < 4 && Math.abs(m.lat - la) < 3);
        if (!busy) { ctx.strokeText(tx, x + 11 * lw, y + 4 * lw); ctx.fillText(tx, x + 11 * lw, y + 4 * lw); }
        hits.current.push({ x, y, r: 14 * lw, tip: `🌋 ${n}, kb. ${age} millió éve – ${why}` });
      });
    }
    // Magyarország helye
    if (overlay?.hu && layers.hu && overlay.t <= 540) {
      const near = markers.some((m) => Math.abs(m.lon - overlay.hu[0]) < 5 && Math.abs(m.lat - overlay.hu[1]) < 3);
      dot(overlay.hu[0], overlay.hu[1], 6.5, '#c0392b', '#fff', near ? null : 'Mai Magyarország', null, { bold: true, color: '#8e1d12' });
    }
    // esemény-jelölők
    markers.forEach((m) => dot(m.lon, m.lat, m.kind === 'sel' ? 7 : 5, m.kind === 'sel' ? '#e85d1a' : '#2a8a7b', '#fff', m.label, m.id, { bold: m.kind === 'sel' }));
    // jégtakarók nevei
    if (overlay?.ice && layers.ice) {
      Object.entries(overlay.ice).forEach(([n, pts]) => {
        const m = pts.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]).map((v) => v / pts.length);
        if (Math.abs(m[1]) < 80) dot(m[0], m[1], 0.1, 'rgba(0,0,0,0)', null, n, null, { size: 11, color: '#1b4a7a' });
      });
    }
  }

  // forgatás egérrel / ujjal, nagyítás görgővel
  const onDown = (e) => {
    cancelAnimationFrame(anim.current);
    drag.current = { x: e.clientX, y: e.clientY, lon: view.current.lon, lat: view.current.lat, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const R = Math.min(size.w, size.h) * 0.46 * view.current.zoom;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
    view.current.lon = d.lon - (dx / R) * 57;
    view.current.lat = Math.max(-85, Math.min(85, d.lat + (dy / R) * 57));
    draw();
  };
  const onUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved && onPick) {
      const r = cv.current.getBoundingClientRect();
      const dpr = cv.current.width / r.width;
      const x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
      const hit = [...hits.current].reverse().find((h) => Math.hypot(h.x - x, h.y - y) < h.r); // a felül lévő jelölő nyer
      if (hit && hit.tip) setTip(hit.tip);
      else if (hit) { setTip(null); onPick(hit.id); }
      else setTip(null);
    }
  };
  const zoomBy = (f) => { view.current.zoom = Math.max(0.8, Math.min(9, view.current.zoom * f)); draw(); force((n) => n + 1); };
  useEffect(() => {
    const el = cv.current;
    const wheel = (e) => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [size]);

  return (
    <div className={`pglobe${full ? ' pglobe-full' : ''}`} ref={wrap} style={{ height: full ? '100vh' : size.h }}>
      <canvas ref={cv} style={{ width: size.w, height: size.h }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        role="img" aria-label={label || 'Földtörténeti földgömb'} />
      <div className="pglobe-zoom">
        <button type="button" onClick={() => zoomBy(1.3)} aria-label="Nagyítás">+</button>
        <button type="button" onClick={() => zoomBy(1 / 1.3)} aria-label="Kicsinyítés">−</button>
        <button type="button" onClick={() => { view.current.zoom = 1; draw(); }} aria-label="Alaphelyzet" title="Alaphelyzet">⟲</button>
        <button type="button" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : wrap.current.requestFullscreen?.())}
          aria-label={full ? 'Kilépés a teljes képernyőből' : 'Teljes képernyő'} title={full ? 'Kilépés (Esc)' : 'Teljes képernyő'}>{full ? '✕' : '⛶'}</button>
      </div>
      {label && <div className="pglobe-label">{label}</div>}
      {err && <div className="pglobe-err">{err}</div>}
      {tip && <div className="pglobe-tip" onClick={() => setTip(null)}>{tip} <span aria-hidden>✕</span></div>}
    </div>
  );
}
