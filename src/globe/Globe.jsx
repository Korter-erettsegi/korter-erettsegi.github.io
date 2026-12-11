import { useEffect, useMemo, useRef, useState } from 'react';
import {
  geoOrthographic, geoPath, geoGraticule10, geoDistance, geoContains, geoCentroid, geoArea,
} from 'd3-geo';
import { feature } from 'topojson-client';
import landTopo from 'world-atlas/land-110m.json';
import { nameHu } from './names.js';

const LAND = feature(landTopo, landTopo.objects.land);
const GRATICULE = geoGraticule10();
const SPHERE = { type: 'Sphere' };

function palette() {
  const dark = document.documentElement.dataset.theme === 'dark';
  return dark
    ? { ocean: '#17263a', oceanEdge: '#0d1724', land: '#3a4250', grat: 'rgba(255,255,255,.06)', border: 'rgba(235,225,205,.55)',
        label: '#f2ead8', halo: 'rgba(13,23,36,.85)', sel: '#ffb347', era: '#e9d9b5', extra: '#7fd1c1', place: '#c9b6ff', polyL: 40, polyS: 32, polyA: .62, dark }
    : { ocean: '#cfe0ea', oceanEdge: '#9fbccc', land: '#e7dfcf', grat: 'rgba(30,50,80,.07)', border: 'rgba(40,40,50,.5)',
        label: '#1c2433', halo: 'rgba(250,247,240,.85)', sel: '#b4441c', era: '#2b3e63', extra: '#1d7a6b', place: '#5b3b8c', polyL: 74, polyS: 48, polyA: .62, dark };
}

function hue(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}

// A legrövidebb úton forgat a célpont felé
function lerpAngle(a, b, t) {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * t;
}

/**
 * Forgatható, nagyítható földgömb vászonra rajzolva.
 * features: GeoJSON Feature[] (történelmi államok) vagy null
 * markers: [{ id, lat, lon, kind: 'sel'|'era'|'extra', label }]
 * focus: [lat, lon] – ha változik, a gömb odafordul
 */
export default function Globe({ features, markers, focus, focusZoom = 1, onPick, highlightAt }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const [size, setSize] = useState(560);
  const rot = useRef([-19, -40, 0]);
  const zoom = useRef(1);
  const anim = useRef(null);
  const drag = useRef(null);
  const raf = useRef(0);
  const pulse = useRef(0);
  const [tip, setTip] = useState(null);

  // Feliratokhoz előre számolt középpont és terület
  const meta = useMemo(() => (features || []).map((f) => {
    const raw = (f.properties.NAME || '').trim();
    return { f, raw, hu: nameHu(raw), c: geoCentroid(f), a: geoArea(f), subj: (f.properties.SUBJECTO || raw || '?').trim() };
  }), [features]);

  // Az a terület, ahol a kiválasztott esemény történt
  const hostIdx = useMemo(() => {
    if (!highlightAt) return -1;
    const p = [highlightAt[1], highlightAt[0]];
    return meta.findIndex((m) => m.raw && geoContains(m.f, p));
  }, [meta, highlightAt]);

  useEffect(() => {
    // a gömb férjen el úgy, hogy alatta az idősáv is látsszon
    const fit = (w) => setSize(Math.max(260, Math.min(720, Math.floor(w), window.innerHeight - 430)));
    const ro = new ResizeObserver(([e]) => fit(e.contentRect.width));
    ro.observe(wrap.current);
    const onResize = () => fit(wrap.current.clientWidth);
    window.addEventListener('resize', onResize);
    return () => { ro.disconnect(); window.removeEventListener('resize', onResize); };
  }, []);

  const projection = useMemo(() => geoOrthographic().clipAngle(90).precision(0.4), []);

  const draw = () => {
    const cv = canvas.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== size * dpr) { cv.width = size * dpr; cv.height = size * dpr; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = palette();
    const r = (size / 2 - 6) * zoom.current;
    projection.scale(r).translate([size / 2, size / 2]).rotate(rot.current);
    const path = geoPath(projection, ctx);
    ctx.clearRect(0, 0, size, size);

    // óceán
    const g = ctx.createRadialGradient(size * 0.4, size * 0.35, r * 0.1, size / 2, size / 2, r);
    g.addColorStop(0, P.ocean); g.addColorStop(1, P.oceanEdge);
    ctx.beginPath(); path(SPHERE); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); path(GRATICULE); ctx.strokeStyle = P.grat; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); path(LAND); ctx.fillStyle = P.land; ctx.fill();

    // jelölőfeliratok helyének lefoglalása (elsőbbséget kapnak az államnevekkel szemben)
    const order = { place: 0, era: 1, extra: 2, sel: 3 };
    const labelBoxes = [];
    const placeLabel = new Set();
    const free = (b) => !labelBoxes.some((o) => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]));
    [...(markers || [])].sort((a, b) => order[b.kind] - order[a.kind]).forEach((mk) => {
      // a kiválasztott és a kiemelt jelölők felirata elsőbbséget kap: ezek kerülnek először a foglalt helyek közé
      if (!mk.label || mk.kind === 'era') return;
      const ll = [mk.lon, mk.lat];
      if (geoDistance(ll, [-rot.current[0], -rot.current[1]]) > Math.PI / 2 - 0.02) return;
      const p = projection(ll);
      if (!p) return;
      if (mk.kind === 'place') {
        ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
        const box = [p[0] + 5, p[1] - 7, p[0] + 9 + ctx.measureText(mk.label).width, p[1] + 7];
        if (free(box)) { labelBoxes.push(box); placeLabel.add(mk.id); }
        return;
      }
      ctx.font = mk.kind === 'sel' ? '700 12.5px "Plus Jakarta Sans", system-ui, sans-serif' : '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
      labelBoxes.push([p[0] - 8, p[1] - 8, p[0] + 12 + ctx.measureText(mk.label).width, p[1] + 8]);
    });
    // történelmi államok
    if (meta.length) {
      meta.forEach((m, i) => {
        if (!m.raw) return;
        ctx.beginPath(); path(m.f);
        ctx.fillStyle = `hsl(${hue(m.subj)} ${P.polyS}% ${P.polyL}% / ${i === hostIdx ? 0.95 : P.polyA})`;
        ctx.fill();
      });
      ctx.beginPath();
      meta.forEach((m) => { if (m.raw) path(m.f); });
      ctx.strokeStyle = P.border; ctx.lineWidth = 0.6; ctx.stroke();
      if (hostIdx >= 0) {
        ctx.beginPath(); path(meta[hostIdx].f);
        ctx.strokeStyle = P.sel; ctx.lineWidth = 2; ctx.stroke();
      }
      // feliratok: csak magyarul ismert, elég nagy és látható területek, ütközés nélkül
      const center = [-rot.current[0], -rot.current[1]];
      const boxes = labelBoxes;
      ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      [...meta].filter((m) => m.hu).sort((a, b) => b.a - a.a).forEach((m) => {
        if (m.a * r * r < 900 || geoDistance(m.c, center) > 1.25) return;
        const p = projection(m.c);
        if (!p) return;
        const w = ctx.measureText(m.hu).width + 6, h = 14;
        const box = [p[0] - w / 2, p[1] - h / 2, p[0] + w / 2, p[1] + h / 2];
        if (boxes.some((b) => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]))) return;
        boxes.push(box);
        ctx.lineWidth = 3; ctx.strokeStyle = P.halo; ctx.strokeText(m.hu, p[0], p[1]);
        ctx.fillStyle = P.label; ctx.fillText(m.hu, p[0], p[1]);
      });
    }

    ctx.beginPath(); path(SPHERE); ctx.strokeStyle = P.oceanEdge; ctx.lineWidth = 1.2; ctx.stroke();

    // jelölők
    const center = [-rot.current[0], -rot.current[1]];
    [...(markers || [])].sort((a, b) => order[a.kind] - order[b.kind]).forEach((mk) => {
      const ll = [mk.lon, mk.lat];
      if (geoDistance(ll, center) > Math.PI / 2 - 0.02) return;
      const p = projection(ll);
      if (!p) return;
      if (mk.kind === 'sel') {
        const t = (pulse.current % 1600) / 1600;
        ctx.beginPath(); ctx.arc(p[0], p[1], 7 + t * 16, 0, Math.PI * 2);
        ctx.strokeStyle = P.sel; ctx.globalAlpha = 1 - t; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(p[0], p[1], 6.5, 0, Math.PI * 2);
        ctx.fillStyle = P.sel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      } else if (mk.kind === 'extra') {
        ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, Math.PI * 2);
        ctx.fillStyle = P.extra; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.stroke();
      } else if (mk.kind === 'place') {
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = P.place; ctx.fillRect(-3, -3, 6, 6);
        ctx.lineWidth = 1; ctx.strokeStyle = P.halo; ctx.strokeRect(-3, -3, 6, 6); ctx.restore();
        ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
        if (placeLabel.has(mk.id)) {
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 3; ctx.strokeStyle = P.halo; ctx.strokeText(mk.label, p[0] + 7, p[1]);
          ctx.fillStyle = P.place; ctx.fillText(mk.label, p[0] + 7, p[1]);
        }
        return;
      } else {
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2);
        ctx.fillStyle = P.era; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
      }
      if (mk.label && mk.kind !== 'era') {
        ctx.font = mk.kind === 'sel' ? '700 12.5px "Plus Jakarta Sans", system-ui, sans-serif' : '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 3.5; ctx.strokeStyle = P.halo; ctx.strokeText(mk.label, p[0] + 10, p[1]);
        ctx.fillStyle = mk.kind === 'sel' ? P.sel : P.extra; ctx.fillText(mk.label, p[0] + 10, p[1]);
      }
    });
  };

  // folyamatos rajzolás (pulzáló jelölő + odaforgatás)
  useEffect(() => {
    let last = performance.now();
    const loop = (now) => {
      pulse.current += now - last; last = now;
      if (anim.current) {
        const a = anim.current;
        const t = Math.min(1, (now - a.start) / a.dur);
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        rot.current = [lerpAngle(a.from[0], a.to[0], e), a.from[1] + (a.to[1] - a.from[1]) * e, 0];
        zoom.current = a.z0 + (a.z1 - a.z0) * e;
        if (t >= 1) anim.current = null;
      }
      draw();
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  });

  useEffect(() => {
    if (!focus || focus[0] == null) return;
    const to = [-focus[1], Math.max(-70, Math.min(70, -focus[0]))];
    anim.current = { from: [...rot.current], to, start: performance.now(), dur: 900, z0: zoom.current, z1: focusZoom };
  }, [focus?.[0], focus?.[1], focusZoom]);

  // húzás, nagyítás, rámutatás
  const onDown = (e) => {
    anim.current = null;
    drag.current = { x: e.clientX, y: e.clientY, r: [...rot.current], moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (d) {
      const k = 0.28 / zoom.current;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
      rot.current = [d.r[0] + dx * k, Math.max(-85, Math.min(85, d.r[1] - dy * k)), 0];
      setTip(null);
      return;
    }
    const rect = canvas.current.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const ll = projection.invert([x, y]);
    if (!ll || geoDistance(ll, [-rot.current[0], -rot.current[1]]) > Math.PI / 2) { setTip(null); return; }
    const near = (markers || []).find((mk) => {
      const p = projection([mk.lon, mk.lat]);
      return p && Math.hypot(p[0] - x, p[1] - y) < (mk.kind === 'place' ? 7 : 9) && geoDistance([mk.lon, mk.lat], [-rot.current[0], -rot.current[1]]) < Math.PI / 2;
    });
    if (near) { setTip({ x, y, text: near.title || near.label, marker: near }); return; }
    const hit = meta.find((m) => m.raw && geoContains(m.f, ll));
    setTip(hit ? { x, y, text: hit.hu || hit.raw, sub: hit.hu ? null : 'eredeti név' } : null);
  };
  const onUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved && tip?.marker && onPick) onPick(tip.marker.id);
  };
  const onWheel = (e) => {
    e.preventDefault();
    zoom.current = Math.max(1, Math.min(6, zoom.current * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
  };
  useEffect(() => {
    const cv = canvas.current;
    cv.addEventListener('wheel', onWheel, { passive: false });
    return () => cv.removeEventListener('wheel', onWheel);
  }, []);

  const zoomBy = (k) => { zoom.current = Math.max(1, Math.min(6, zoom.current * k)); };

  return (
    <div className="globe-wrap" ref={wrap}>
      <canvas
        ref={canvas}
        className="globe-canvas"
        style={{ width: size, height: size, cursor: tip?.marker ? 'pointer' : 'grab' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={() => setTip(null)}
        role="img"
        aria-label="Forgatható földgömb: húzd az egérrel, görgővel nagyíts"
      />
      <div className="globe-zoom">
        <button className="icon-btn" onClick={() => zoomBy(1.3)} aria-label="Nagyítás">＋</button>
        <button className="icon-btn" onClick={() => zoomBy(1 / 1.3)} aria-label="Kicsinyítés">－</button>
      </div>
      {tip && (
        <div className="globe-tip" style={{ left: tip.x + 12, top: tip.y + 12 }}>
          {tip.text}{tip.sub && <span className="muted"> · {tip.sub}</span>}
        </div>
      )}
    </div>
  );
}
