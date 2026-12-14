// Történelmi topográfia gyakorló – az érettségin elvárt helyek (OH feladatgyűjtemény), térképes feladatokkal és megoldással.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TOPO } from '../data/toriTopo.js';

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const km = (a, b) => {
  const R = 6371; const r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r; const dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ALL = TOPO.flatMap((c) => c.items.map(([name, lat, lon, r, note, alt]) => ({ ch: c.ch, chT: c.title, name, lat, lon, r: Math.max(r, 30), note, alt: alt || [] })));

export default function ToriTopo() {
  const [ch, setCh] = useState('I');
  const [mode, setMode] = useState('hol'); // hol | mi | tanul
  const pool = useMemo(() => ALL.filter((p) => ch === 'mind' || p.ch === ch), [ch]);
  const [order, setOrder] = useState(() => shuffle(pool));
  const [k, setK] = useState(0);
  const [res, setRes] = useState(null); // { ok, dist, click }
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState({ ok: 0, all: 0 });
  const mapEl = useRef(null); const map = useRef(null); const layer = useRef(null);
  const cur = order[k];
  const chapter = TOPO.find((c) => c.ch === ch);

  useEffect(() => { setOrder(shuffle(pool)); setK(0); setRes(null); setTyped(''); setScore({ ok: 0, all: 0 }); }, [pool, mode]);

  useEffect(() => {
    if (map.current || !mapEl.current) return;
    map.current = L.map(mapEl.current, { worldCopyJump: true, zoomSnap: 0.5, maxZoom: 9 }).setView([47, 19], 4);
    // saját, felirat nélküli domborzati csempék (Natural Earth) – nem kell hozzá külső szolgáltatás vagy API-kulcs
    const tiles = new URL('./map/relief/{z}/{x}/{y}.webp', document.baseURI).href.replace('%7Bz%7D', '{z}').replace('%7Bx%7D', '{x}').replace('%7By%7D', '{y}');
    L.tileLayer(tiles, { maxNativeZoom: 5, maxZoom: 9, attribution: 'Domborzat: Natural Earth' }).addTo(map.current);
    L.tileLayer(tiles, { minZoom: 6, maxNativeZoom: 6, maxZoom: 9, bounds: [[24, -25], [72, 62]] }).addTo(map.current);
    L.tileLayer(tiles, { minZoom: 7, maxNativeZoom: 7, maxZoom: 9, bounds: [[38, 4], [55, 36]] }).addTo(map.current);
    // folyók és tavak a tájékozódáshoz (felirat nélkül)
    const geo = (f) => fetch(new URL(`./map/${f}`, document.baseURI)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    geo('lakes.geojson').then((j) => { if (j && map.current) L.geoJSON(j, { filter: (ft) => (ft.properties?.r ?? 9) <= 5, style: { color: '#2f72b8', weight: 0.8, fillColor: '#8fbde0', fillOpacity: 0.9 }, interactive: false }).addTo(map.current); });
    geo('rivers.geojson').then((j) => { if (j && map.current) L.geoJSON(j, { filter: (ft) => (ft.properties?.r ?? 9) <= 6, style: (ft) => ({ color: '#3b7fc4', weight: Math.max(0.7, 2.4 - (ft.properties?.r ?? 5) * 0.3), opacity: 0.8 }), interactive: false }).addTo(map.current); });
    layer.current = L.layerGroup().addTo(map.current);
    return () => { map.current?.remove(); map.current = null; };
  }, []);

  // nézet a fejezethez
  useEffect(() => {
    if (!map.current) return;
    const z = ch === 'mind' ? [45, 20, 3] : chapter?.zoom;
    if (z) map.current.setView([z[0], z[1]], z[2]);
  }, [ch]);

  const dot = (p, color, withName) => {
    const g = L.layerGroup();
    if (p.r > 60) L.circle([p.lat, p.lon], { radius: p.r * 1000, color, weight: 1.5, dashArray: '4 4', fillOpacity: 0.06 }).addTo(g);
    L.circleMarker([p.lat, p.lon], { radius: 7, color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 }).addTo(g);
    if (withName) g.eachLayer((l) => l.bindTooltip?.(p.name, { permanent: true, direction: 'top', offset: [0, -6] }));
    return g;
  };

  // rajzolás módonként
  useEffect(() => {
    const lg = layer.current; if (!lg) return;
    lg.clearLayers();
    if (mode === 'tanul') {
      pool.forEach((p) => {
        const g = dot(p, '#3d5a80', false);
        g.eachLayer((l) => l.bindPopup(`<b>${p.name}</b><br>${p.note}`));
        g.addTo(lg);
      });
      return;
    }
    if (!cur) return;
    if (mode === 'mi' || res) dot(cur, res ? (res.ok ? '#2a9d8f' : '#c8553d') : '#e09f3e', !!res).addTo(lg);
    if (mode === 'mi' && !res) map.current?.setView([cur.lat, cur.lon], Math.max(map.current.getZoom(), cur.r > 400 ? 3 : 5));
    if (res?.click) {
      L.circleMarker(res.click, { radius: 6, color: '#222', fillColor: '#ffd166', fillOpacity: 1, weight: 2 }).addTo(lg);
      L.polyline([res.click, [cur.lat, cur.lon]], { color: '#555', dashArray: '4 4', weight: 1.5 }).addTo(lg);
    }
  }, [cur, res, mode, pool]);

  // kattintás: „Hol van?” mód
  useEffect(() => {
    const m = map.current; if (!m) return undefined;
    const onClick = (e) => {
      if (mode !== 'hol' || res || !cur) return;
      const click = [e.latlng.lat, ((e.latlng.lng + 540) % 360) - 180];
      const dist = km(click, [cur.lat, cur.lon]);
      const ok = dist <= cur.r;
      setRes({ ok, dist: Math.round(dist), click });
      setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), all: s.all + 1 }));
    };
    m.on('click', onClick);
    return () => { m.off('click', onClick); };
  }, [mode, res, cur]);

  const checkName = () => {
    if (!cur || res) return;
    const ok = [cur.name, ...cur.alt].some((n) => norm(n) === norm(typed) || (norm(typed).length > 3 && norm(n).includes(norm(typed)) && norm(typed).length >= norm(n).length * 0.7));
    setRes({ ok });
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), all: s.all + 1 }));
  };
  const next = () => { setRes(null); setTyped(''); setK((x) => (x + 1) % order.length); };
  const reveal = () => { if (!res) { setRes({ ok: false, shown: true }); setScore((s) => ({ ...s, all: s.all + 1 })); } };

  return (
    <div className="container page tt-page">
      <p className="row space wrap"><Link to="/erettsegi-feladatok">← Érettségi feladatok</Link><span className="small muted">Történelem középszint · topográfia</span></p>
      <h1>🗺️ Történelmi topográfia</h1>
      <p className="lead">Az érettségin elvárt helyszínek témakörönként, az Oktatási Hivatal feladatgyűjteménye szerint. Keresd meg őket a térképen, vagy nevezd meg a megjelölt helyet – minden válasz után megjelenik a megoldás és egy rövid magyarázat.</p>
      <div className="seg fgy-chaps">
        {TOPO.map((c) => <button key={c.ch} className={ch === c.ch ? 'on' : ''} onClick={() => setCh(c.ch)}>{c.ch}. {c.title} ({c.items.length})</button>)}
        <button className={ch === 'mind' ? 'on' : ''} onClick={() => setCh('mind')}>Mind ({ALL.length})</button>
      </div>
      <div className="seg" style={{ margin: '8px 0' }}>
        <button className={mode === 'hol' ? 'on' : ''} onClick={() => setMode('hol')}>📍 Hol van? (kattints a térképen)</button>
        <button className={mode === 'mi' ? 'on' : ''} onClick={() => setMode('mi')}>❓ Mi ez a hely? (írd be)</button>
        <button className={mode === 'tanul' ? 'on' : ''} onClick={() => setMode('tanul')}>📖 Tanulás (minden hely a térképen)</button>
      </div>

      {mode !== 'tanul' && cur && (
        <div className="tt-q">
          <span className="small muted">{k + 1} / {order.length} · {cur.ch}. {cur.chT} · pont: {score.ok} / {score.all}</span>
          {mode === 'hol'
            ? <h2>Hol van: <b>{cur.name}</b>?</h2>
            : (
              <div className="row gap wrap center-v">
                <h2 style={{ margin: 0 }}>Mi a térképen jelölt hely neve?</h2>
                <input className="input" value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') checkName(); }} placeholder="pl. Mohács" disabled={!!res} />
                <button className="btn btn-primary" onClick={checkName} disabled={!!res}>Ellenőrzés</button>
              </div>
            )}
          {res && (
            <div className={`tt-res ${res.ok ? 'ok' : 'bad'}`}>
              <b>{res.ok ? '✓ Helyes!' : res.shown ? 'Megoldás:' : '✗ Nem egészen.'}</b>
              {' '}{mode === 'hol' && res.dist != null && <span>({res.dist} km-re kattintottál.) </span>}
              <b>{cur.name}</b> – {cur.note}
            </div>
          )}
          <div className="row gap mt">
            {!res && <button className="btn" onClick={reveal}>💡 Megoldás</button>}
            {res && <button className="btn btn-primary" onClick={next}>Következő →</button>}
          </div>
        </div>
      )}
      <div ref={mapEl} className="tt-map" />
      <p className="small muted">A térkép felirat nélküli, hogy gyakorolni lehessen. Nagyobb területeknél (ország, tájegység) a környezetükben is elfogadjuk a kattintást. Forrás: Érettségire felkészítő feladatgyűjtemény – Történelem, középszint (OH-TOR912FGY), témakörönkénti topográfia. Térkép: © OpenStreetMap, © CARTO.</p>
    </div>
  );
}
