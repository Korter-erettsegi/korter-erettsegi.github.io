// Birodalom 4.3 – a közös világ élethű térképe. A hatszögrács a szabályokhoz kell, de csak kérésre vagy terjeszkedéskor látszik.
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import TAJ from './taj.json';
import csapat from './csapat.js';
import { szintOf, szintek } from './foter/terv.js';
import { IMG, LVL, RES, TERR, TIER, colorOf, ido, mente, price, tierOf } from './api.js';
import { Cost } from './Jatek.jsx';

const W = TAJ.w; const H = TAJ.h;
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const dist = (a, b) => (Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) + Math.abs(a[1] + a[2] - b[1] - b[2])) / 2;
const DIR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];   // az i. él (i–i+1 csúcs) túloldala

// ---------- geometria ----------
function geometry(lay, flip, map) {
  const L = TAJ.a[flip ? 1 : 0][lay] || TAJ.a[0][0]; const hw = W / (L.cols + .5) / 2; const hh = H / (L.rows * 1.5 + .5); const by = {}; const at = {};
  map.forEach((m) => { const r = m[2]; const c = m[1] + Math.floor(r / 2); const x = (2 * c + 1 + (r & 1)) * hw; const y = (r * 1.5 + 1) * hh; by[m[0]] = { m, x, y, a: L.a[m[0] - 1] || [x, y], ix: 2 * c + 1 + (r & 1), iy: 3 * r + 2 }; at[`${m[1]},${m[2]}`] = m[0]; });
  return { hw, hh, by, at };
}
// csúcsok egész rácson: 0 jobb felső, 1 jobb alsó, 2 alsó, 3 bal alsó, 4 bal felső, 5 felső
const VX = [[1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1], [0, -2]];
const hexPts = (g, n) => VX.map(([x, y]) => `${(g.by[n].ix + x) * g.hw},${((g.by[n].iy + y) * g.hh) / 2}`).join(' ');
function outline(g, own) {   // összefüggő területek lekerekített határvonala
  const next = {};
  own.forEach((n) => { const h = g.by[n]; DIR.forEach(([q, r], i) => { const o = g.at[`${h.m[1] + q},${h.m[2] + r}`]; if (o && own.has(o)) return; const a = VX[i]; const b = VX[(i + 1) % 6]; next[`${h.ix + a[0]},${h.iy + a[1]}`] = [h.ix + b[0], h.iy + b[1]]; }); });
  const loops = [];
  while (Object.keys(next).length) { const s = Object.keys(next)[0]; let k = s; const p = []; while (next[k]) { const v = next[k]; delete next[k]; p.push([v[0] * g.hw, (v[1] * g.hh) / 2]); k = v.join(','); } loops.push(p); }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  return loops.map((p) => { const m = p.map((v, i) => mid(v, p[(i + 1) % p.length])); return `M${f(m[m.length - 1])}${p.map((v, i) => `Q${f(v)} ${f(m[i])}`).join('')}Z`; });
}
// ---------- utak: a kép útjai mentén a legrövidebb ----------
const GR = [0, 1].map((fl) => {
  const N = []; const id = {}; const E = []; const add = ([x, y]) => { const p = [fl ? W - 1 - x : x, y]; const k = p.join(); if (id[k] == null) { id[k] = N.length; N.push(p); E.push([]); } return id[k]; };
  TAJ.roads.forEach((r) => r.forEach((p, i) => { const b = add(p); if (i) { const a = add(r[i - 1]); const d = Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]); E[a].push([b, d]); E[b].push([a, d]); } })); return { N, E };
});
function road(fl, a, b) {
  const { N, E } = GR[fl]; const near = (p) => N.reduce((k, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(N[k][0] - p[0], N[k][1] - p[1]) ? i : k), 0); const s = near(a); const t = near(b); const D = { [s]: 0 }; const P = {}; const todo = new Set([s]);
  while (todo.size) { const u = [...todo].reduce((x, y) => (D[y] < D[x] ? y : x)); todo.delete(u); if (u === t) break; E[u].forEach(([v, d]) => { if (D[u] + d < (D[v] ?? 1e9)) { D[v] = D[u] + d; P[v] = u; todo.add(v); } }); }
  const way = []; for (let k = t; k != null; k = P[k]) way.unshift(N[k]); const direct = Math.hypot(a[0] - b[0], a[1] - b[1]); const off = Math.hypot(a[0] - N[s][0], a[1] - N[s][1]) + Math.hypot(b[0] - N[t][0], b[1] - N[t][1]);
  return D[t] == null || direct < 110 || off > direct * .9 ? [a, b] : [a, ...way, b];
}
const line = (p) => `M${p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')}`;
const len = (p) => p.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const half = (p) => { let r = len(p) / 2; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (r <= d) return [p[i - 1][0] + ((p[i][0] - p[i - 1][0]) * r) / (d || 1), p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * r) / (d || 1)]; r -= d; } return p[0]; };

function Unit({ p, kind, color, u, label, loop }) {
  const L = len(p); const dur = Math.max(8, L / (loop ? 9 : 17)); const s = u * (kind === 'sereg' ? .62 : 1); const right = p[p.length - 1][0] > p[0][0]; const stop = still(); const c = half(p);
  return <g className="bv-unit" style={{ color }} transform={stop ? `translate(${c[0]} ${c[1]})` : undefined}>
    {!stop && <><animateMotion dur={`${dur}s`} repeatCount="indefinite" path={line(p)} />{!loop && <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.07;.93;1" dur={`${dur}s`} repeatCount="indefinite" />}</>}
    <title>{label}</title>
    {kind === 'sereg' ? <><g transform={`scale(${s}) translate(0 -30)`} dangerouslySetInnerHTML={{ __html: csapat }} /></>
      : kind === 'szeker' ? <g transform={`scale(${right ? -1 : 1} 1)`}><image href={`${IMG}szeker.webp`} x={-27 * u} y={-29 * u} width={54 * u} height={32 * u} /></g>
        : <g transform={`scale(${right ? 1 : -1} 1)`}><image href={`${IMG}${stop ? 'm_kovet_a' : 'm_kovet_j'}.webp`} x={-26 * u} y={-46 * u} width={52 * u} height={52 * u} /></g>}
    {kind !== 'sereg' && color && <circle cx={14 * u} cy={-26 * u} r={4.5 * u} fill="currentColor" stroke="#fff4d0" strokeWidth={1.2 * u} />}
  </g>;
}

function Map({ st, R, me, act, busy, map, setTab }) {
  const box = useRef(null); const [px, setPx] = useState([780, 440]); const [v, setV] = useState({ x: W / 2, y: H / 2, w: W }); const [sel, setSel] = useState(me?.tile ?? null); const [grid, setGrid] = useState(false); const [grow, setGrow] = useState(false);
  const ptr = useRef({}); const g = useMemo(() => geometry(st.s.lay ?? 0, st.s.flip, map), [map, st.s.lay, st.s.flip]); const fl = st.s.flip ? 1 : 0;
  useEffect(() => { const e = box.current; const o = new ResizeObserver(() => setPx([e.clientWidth || 780, e.clientHeight || 440])); o.observe(e); return () => o.disconnect(); }, []);
  const ar = px[1] / px[0]; const u = v.w / px[0]; const minW = Math.max(g.hw * 5, 260); const h = v.w * ar;
  const fit = (n) => { const w = Math.max(minW, Math.min(W, n.w)); const hh = w * ar; return { w, x: Math.max(w / 2, Math.min(W - w / 2, n.x)), y: hh >= H ? H / 2 : Math.max(hh / 2, Math.min(H - hh / 2, n.y)) }; };
  const zoom = (f, c) => setV((o) => { const w = Math.max(minW, Math.min(W, o.w * f)); const k = w / o.w; const p = c || [o.x, o.y]; return fit({ w, x: p[0] + (o.x - p[0]) * k, y: p[1] + (o.y - p[1]) * k }); });
  const go = (n, w) => { const t = g.by[n]; if (t) setV(fit({ x: t.x, y: t.y, w })); };
  const kezd = useRef(false); useEffect(() => { if (!kezd.current && px[0] < 600 && px[0] !== 780) { kezd.current = true; const t = me && g.by[me.tile]; setV(fit({ x: t?.x ?? W / 2, y: t?.y ?? H / 2, w: Math.min(W, (H / ar) * .8) })); } }, [px]); // eslint-disable-line react-hooks/exhaustive-deps
  const pos = (e) => { const r = box.current.getBoundingClientRect(); return [v.x - v.w / 2 + ((e.clientX - r.left) / r.width) * v.w, v.y - h / 2 + ((e.clientY - r.top) / r.height) * h]; };
  useEffect(() => { const e = box.current; const f = (ev) => { if ((ev.deltaY > 0 && v.w >= W) || (ev.deltaY < 0 && v.w <= minW)) return; ev.preventDefault(); zoom(ev.deltaY > 0 ? 1.18 : 1 / 1.18, pos(ev)); }; e.addEventListener('wheel', f, { passive: false }); return () => e.removeEventListener('wheel', f); });
  const down = (e) => { if (e.target.closest('button')) return; ptr.current[e.pointerId] = { x: e.clientX, y: e.clientY }; const k = Object.keys(ptr.current); if (k.length === 1) ptr.current.start = { x: e.clientX, y: e.clientY, v, m: false }; else if (k.filter((i) => i !== 'start').length === 2) { const [a, b] = k.filter((i) => i !== 'start').map((i) => ptr.current[i]); ptr.current.start = { pinch: Math.hypot(a.x - b.x, a.y - b.y), v, m: true }; } };
  const move = (e) => {
    const p = ptr.current; const s = p.start; if (!s || !p[e.pointerId]) return; p[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (s.pinch) { const [a, b] = Object.keys(p).filter((i) => i !== 'start').map((i) => p[i]); if (a && b) setV(fit({ ...s.v, w: (s.v.w * s.pinch) / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) })); return; }
    const dx = e.clientX - s.x; const dy = e.clientY - s.y; if (Math.hypot(dx, dy) > 7) s.m = true; if (s.m) setV(fit({ ...s.v, x: s.v.x - dx * (s.v.w / px[0]), y: s.v.y - dy * (s.v.w / px[0]) }));
  };
  const up = (e) => { const s = ptr.current.start; if (s && !s.m && ptr.current[e.pointerId]) { const [x, y] = pos(e); let b = null; let bd = 1e9; map.forEach((m) => { const t = g.by[m[0]]; const d = ((t.x - x) / g.hw) ** 2 + ((t.y - y) / (g.hh * .87)) ** 2; if (d < bd) { bd = d; b = m[0]; } }); setSel(b); } delete ptr.current[e.pointerId]; if (!Object.keys(ptr.current).some((k) => k !== 'start')) delete ptr.current.start; else if (ptr.current.start) ptr.current.start.m = true; };
  const key = (e) => { if (e.target !== box.current) return; if (e.key === '+') zoom(.8); else if (e.key === '-') zoom(1.25); else { const i = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!i) return; const c = g.by[sel] || g.by[map[0][0]]; const n = map.map((m) => g.by[m[0]]).filter((t) => t !== c && (t.x - c.x) * i[0] + (t.y - c.y) * i[1] > 1).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) + 2 * Math.abs((a.x - c.x) * i[1] + (a.y - c.y) * i[0]) - Math.hypot(b.x - c.x, b.y - c.y) - 2 * Math.abs((b.x - c.x) * i[1] + (b.y - c.y) * i[0]))[0]; if (n) { setSel(n.m[0]); setV((o) => (Math.abs(n.x - o.x) > o.w * .45 || Math.abs(n.y - o.y) > h * .42 ? fit({ ...o, x: n.x, y: n.y }) : o)); } } e.preventDefault(); };

  const T = useMemo(() => Object.fromEntries(st.towns.map((t) => [t.id, t])), [st.towns]); const ownKey = JSON.stringify(st.own);
  const lands = useMemo(() => { const o = {}; Object.entries(st.own || {}).forEach(([n, t]) => (o[t] ||= new Set()).add(+n)); return Object.entries(o).map(([t, s]) => ({ t, s, d: outline(g, s) })); }, [ownKey, g]); // eslint-disable-line react-hooks/exhaustive-deps
  const mine = me ? map.filter((m) => st.own?.[m[0]] === me.id) : []; const near = (m) => mine.some((q) => dist(m, q) === 1); const names = st.names || {}; const nm = (n) => names[n] || T[st.own?.[n]]?.tile === +n && T[st.own[n]].town || g.by[n].m[4];
  const home = (t) => g.by[t.tile]; const ally = (a, b) => a && b && (a.id === b.id || (a.team && a.team === b.team) || st.pacts.some((p) => p[2] && [p[0], p[1]].includes(a.id) && [p[0], p[1]].includes(b.id)));
  // mozgó egységek: csak valós játékesemény mögött
  const unitKey = JSON.stringify([st.pacts, st.offers.map((o) => [o.a, o.to]), st.moves, st.towns.map((t) => [t.id, Math.min(t.guard, 1)]), me?.tribute, ownKey]);
  const units = useMemo(() => {
    const U = []; const P = (a, b) => road(fl, a.a, b.a); const tn = (id) => T[id] && home(T[id]);
    st.pacts.forEach(([a, c, ok]) => { if (tn(a) && tn(c)) U.push(ok ? { k: `p${a}${c}`, kind: 'szeker', p: P(tn(a), tn(c)), t: T[a], l: `Kereskedelmi karaván: ${T[a].town} – ${T[c].town}` } : { k: `e${a}${c}`, kind: 'kovet', p: P(tn(a), tn(c)), t: T[a], l: `${T[a].town} követe: szövetségi ajánlat` }); });
    st.offers.slice(0, 6).forEach((o) => { const a = tn(o.a); const b = o.to ? tn(o.to) : st.towns.filter((t) => t.id !== o.a).map(home).sort((x, y) => Math.hypot(x.x - a?.x, x.y - a?.y) - Math.hypot(y.x - a?.x, y.y - a?.y))[0]; if (a && b) U.push({ k: `o${o.id}`, kind: 'szeker', p: P(a, b), t: T[o.a], l: `${T[o.a].town} áruja a vásárra tart` }); });
    if (me && me.tribute !== 'none') mine.filter((m) => m[0] !== me.tile).slice(0, 3).forEach((m) => U.push({ k: `t${m[0]}`, kind: 'szeker', p: P(g.by[m[0]], g.by[me.tile]), t: T[me.id], l: `${m[4]} hozzájárulása` }));
    const S = st.towns.filter((t) => t.guard > 0).sort((a, b) => (b.id === me?.id) - (a.id === me?.id) || b.guard - a.guard).slice(0, 14);
    S.forEach((t) => { const l = lands.find((x) => x.t === t.id); if (!l?.d[0]) return; const c = home(t); const n = l.d[0].slice(1, -1).split('Q').slice(1).map((q) => q.split(' ').slice(2).map(Number)).map(([x, y]) => [c.x + (x - c.x) * .8, c.y + (y - c.y) * .8]); if (n.length) U.push({ k: `g${t.id}`, kind: 'sereg', p: [...n, n[0]], t, loop: true, l: `${t.town} őrsége: ${t.guard} csapat` }); });
    (st.moves || []).forEach(([n, by, ok]) => { if (tn(by) && g.by[n]) U.push({ k: `m${n}${by}`, kind: 'sereg', p: P(tn(by), g.by[n]), t: T[by], l: `Határvita: ${T[by].town} – ${nm(n)} (${ok ? 'sikerült' : 'nem sikerült'})` }); });
    return U;
  }, [unitKey, g, lands]); // eslint-disable-line react-hooks/exhaustive-deps

  const s = sel && g.by[sel]?.m; const own = s && T[st.own?.[sel]]; const cost = me && price(R.annex, R.lvf, 1, 1 + .25 * me.vill); const safe = st.safe?.[sel]; const fr = ally(own, me); const hexPx = (2 * g.hw) / u; const show = grid || grow;
  const towns = st.towns.filter((t) => home(t)).sort((a, b) => home(a).a[1] - home(b).a[1]); const size = Math.max(44, Math.min(170, hexPx * .95)) * u;
  return <div className="bv-terkep">
    <div ref={box} className="bv-tk" tabIndex={0} role="application" aria-label="A világ térképe. Nyilakkal mezőt választasz, plusz és mínusz jellel nagyítasz." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} onKeyDown={key}>
      <svg viewBox={`${v.x - v.w / 2} ${v.y - h / 2} ${v.w} ${h}`} aria-hidden="true">
        <image href={`${IMG}taj.webp`} width={W} height={H} preserveAspectRatio="none" transform={fl ? `translate(${W} 0) scale(-1 1)` : undefined} />
        {lands.map(({ t, d }) => { const o = T[t]; if (!o) return null; const c = colorOf(o.color); const D = d.join(''); return <g key={t}><clipPath id={`bvh${o.color}`}><path d={D} /></clipPath><path d={D} fill={c} fillOpacity={v.w > W * .7 ? .2 : .12} /><g clipPath={`url(#bvh${o.color})`}><path d={D} fill="none" stroke={c} strokeOpacity=".35" strokeWidth={15 * u} /><path d={D} fill="none" stroke={c} strokeWidth={(o.id === me?.id ? 7 : 5) * u} /></g><path d={D} fill="none" stroke="#fff6d8" strokeOpacity=".75" strokeWidth={1 * u} /></g>; })}
        {show && map.map((m) => { const can = grow && me && !st.own?.[m[0]] && near(m); return <polygon key={m[0]} points={hexPts(g, m[0])} className={can ? 'bv-can' : 'bv-hex'} strokeWidth={(can ? 2.5 : 1) * u} />; })}
        {show && hexPx > 34 && map.map((m) => { const t = g.by[m[0]]; if (T[st.own?.[m[0]]]?.tile === m[0]) return null; return <text key={m[0]} x={t.x} y={t.y - g.hh * .42} fontSize={15 * u} className="bv-ico">{TERR[m[3]]}</text>; })}
        {sel && g.by[sel] && <polygon points={hexPts(g, sel)} className="bv-sel" strokeWidth={2.5 * u} />}
        {hexPx > 46 && map.map((m) => { if (T[st.own?.[m[0]]]?.tile === m[0]) return null; const t = g.by[m[0]]; const k = Math.min(86, hexPx * .48) * u; const o = st.own?.[m[0]]; return <g key={m[0]} opacity={o ? 1 : .92}><image href={`${IMG}${m[3] === 'mezo' ? 'f2' : ['rev', 'folyo'].includes(m[3]) ? 'f3' : 'f1'}.webp`} x={t.a[0] - k / 2} y={t.a[1] - k * .42} width={k} height={k * .74} />{(hexPx > 115 && v.w < W * .8) || sel === m[0] ? <text x={t.a[0]} y={t.a[1] + k * .42} fontSize={11.5 * u} strokeWidth={3 * u} className="bv-falu">{nm(m[0])}</text> : null}</g>; })}
        {units.filter((x) => x.kind === 'sereg' && x.loop).map((x) => <Unit key={x.k} {...x} u={u * .8} color={colorOf(x.t.color)} label={x.l} />)}
        {towns.map((t) => { const p = home(t).a; const tr = tierOf(t, (lands.find((l) => l.t === t.id)?.s.size || 1) - 1); const z = size * (tr === 5 ? 1.22 : tr === 1 ? .85 : 1); return <image key={t.id} href={`${IMG}t${tr}.webp`} x={p[0] - z / 2} y={p[1] - z * .48} width={z} height={z * .76} />; })}
        {units.filter((x) => !(x.kind === 'sereg' && x.loop)).map((x) => <Unit key={x.k} {...x} u={u} color={colorOf(x.t.color)} label={x.l} />)}
        {towns.map((t) => { const p = home(t).a; const far = hexPx < 70; const y = p[1] + size * .4; return <g key={t.id} className="bv-nev">{t.empire && <text x={p[0]} y={p[1] - size * .52} fontSize={(far ? 12 : 14) * u} strokeWidth={3.5 * u} className="bir" style={{ fill: '#ffe9a8' }}>{t.empire}</text>}<text x={p[0]} y={y} fontSize={(t.id === me?.id ? 14 : 12.5) * u} strokeWidth={3.5 * u} fontWeight={t.id === me?.id ? 800 : 600}>{t.town}</text><circle cx={p[0] - (t.town.length * (t.id === me?.id ? 3.9 : 3.4) + 9) * u} cy={y - 4 * u} r={4.5 * u} fill={colorOf(t.color)} stroke="#fff" strokeWidth={u} /></g>; })}
      </svg>
      <div className="bv-zoom"><button type="button" aria-label="Közelítés" disabled={v.w <= minW} onClick={() => zoom(.7)}>＋</button><button type="button" aria-label="Távolítás" disabled={v.w >= W} onClick={() => zoom(1.43)}>−</button><button type="button" aria-label="Az egész térkép" title="Az egész térkép" onClick={() => setV(fit({ x: W / 2, y: H / 2, w: W }))}>🌍</button>{me && <button type="button" aria-label="Saját településem" title="Saját településem" onClick={() => { go(me.tile, Math.max(minW, g.hw * 9)); setSel(me.tile); }}>🏰</button>}</div>
      <div className="bv-reteg">{me && <button type="button" aria-pressed={grow} className={grow ? 'on' : ''} onClick={() => setGrow(!grow)}>🚩 Terjeszkedés</button>}<button type="button" aria-pressed={grid} className={grid ? 'on' : ''} onClick={() => setGrid(!grid)}>⬡ Rács</button></div>
    </div>
    <section className="panel bv-box" aria-live="polite">{!s ? <p>Válassz egy helyet a térképen!</p> : <><h2>{own?.tile === sel ? own.town : `${TERR[s[3]]} ${nm(sel)}`}</h2>
      {own?.tile === sel ? <><p><b>{own.id === me?.id ? szintek(st.s.camp)[szintOf(me, st.s.camp)].n : TIER[tierOf(own, lands.find((l) => l.t === own.id).s.size - 1)]}</b>{own.empire ? ` · ${own.empire} központja` : ''}</p></> : <p>{R.kinds[s[3]].n} · {mente()} {R.kinds[s[3]].y.map((y, i) => (y ? `+${y} ${RES[i][1]}` : '')).filter(Boolean).join(' ')}</p>}
      {own ? <p><span className="bv-dot" style={{ background: colorOf(own.color) }} /> {own.tile === sel ? '' : <><b>{own.empire || own.town}</b> – </>}{own.name}{own.bot ? ` (${LVL[own.bot][0].toLowerCase()} gép)` : ''}<br /><small>{R.gov[own.gov].n} · biztonság {own.sec} · {own.score} pont{own.id !== me?.id && fr ? ' · szövetséges' : ''}</small></p> : <p>Független falu.</p>}
      {me && own?.id === me.id && own.tile === sel && <button type="button" className="btn btn-primary" onClick={() => setTab('telep')}>🏘️ Belépek a településre</button>}
      {me && !own && (near(s) ? <><p>Csatlakozás: <Cost c={cost} res={me.res} /></p><button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('annex', { n: sel })}>Csatlakozási szerződés</button><p className="small muted">2. szintű igazgatási udvar, piac és 55% bizalom kell. Kapacitásod: {me.vill + 1}/{me.admin} település.{me.vill + 1 >= me.admin ? ' Ennél több már rontja a bizalmat: fejleszd az államszervezetet!' : ''}</p></> : <p className="small muted">Csak a területeddel szomszédos falu csatlakozhat. A 🚩 Terjeszkedés gomb megmutatja, melyek azok.</p>)}
      {me && own && !fr && own.tile !== sel && st.s.rival && near(s) && <><h3>Határvita</h3><p>A te erőd: <b>{me.push}</b> · a védelem: <b>{own.sec}</b>. {me.push > own.sec ? 'Most te vagy az erősebb.' : 'Most a másik fél az erősebb.'}</p><p><Cost c={[15, 0, 0, 0, 25]} res={me.res} /> · 2 őrségi csapat</p><button type="button" className="btn" disabled={busy || !!safe || st.round < st.prot} onClick={() => act('push', { n: sel })}>Igényt jelentek be</button><p className="small muted">{st.round < st.prot ? `Kezdővédelem: még ${ido(st.prot - st.round)}.` : safe ? `Nyugalom még ${ido(safe - st.round)}.` : 'A siker 5, a kudarc 4 bizalomba kerül; kudarcnál egy csapat is elvész. A kutatás itt nem ad előnyt.'}</p></>}
      {me && own && own.id !== me.id && <button type="button" className="btn btn-sm" onClick={() => setTab('kapcs')}>🤝 Kapcsolatok</button>}</>}</section>
  </div>;
}
export default memo(Map, (a, b) => a.st === b.st && a.busy === b.busy && a.act === b.act && a.map === b.map);
