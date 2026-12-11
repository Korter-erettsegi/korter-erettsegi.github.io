import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { geoContains } from 'd3-geo';
import { nameHu } from './names.js';

// Abszolút cím a ./public/map alatti fájlokhoz (a MapLibre nem fogad el relatív címet)
const base = () => new URL('./map/', window.location.href).href;

const FONT = { reg: ['Noto Sans Regular'], med: ['Noto Sans Medium'], ita: ['Noto Sans Italic'] };

function hue(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}

// Atlaszszerű, tompa színek a történelmi államoknak
const polyColor = (subj) => `hsl(${hue(subj)}, 55%, 58%)`;

function buildStyle() {
  const b = base();
  const relief = (maxzoom, bounds) => ({
    type: 'raster', tiles: [`${b}relief/{z}/{x}/{y}.webp`], tileSize: 256, maxzoom,
    ...(bounds ? { bounds } : {}),
    attribution: 'Domborzat, folyók, városok: Natural Earth · Határok: historical-basemaps (GPL-3.0)',
  });
  const layers = [
    { id: 'bg', type: 'background', paint: { 'background-color': '#bcd5e6' } },
    { id: 'relief5', type: 'raster', source: 'relief5', paint: { 'raster-fade-duration': 150 } },
    { id: 'relief6', type: 'raster', source: 'relief6', minzoom: 5.5, paint: { 'raster-fade-duration': 150 } },
    { id: 'relief7', type: 'raster', source: 'relief7', minzoom: 6.5, paint: { 'raster-fade-duration': 150 } },
    { id: 'hist-fill', type: 'fill', source: 'hist', paint: { 'fill-color': ['get', 'col'], 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 2, 0.32, 5, 0.2, 8, 0.12] } },
    ...[[0, 3, 0], [4, 5, 3.3], [6, 7, 4.5], [8, 99, 5.6]].flatMap(([lo, hi, mz]) => [
      { id: `lakes-${lo}`, type: 'fill', source: 'lakes', minzoom: Math.max(1.5, mz), filter: ['all', ['>=', ['get', 'r'], lo], ['<=', ['get', 'r'], hi]],
        paint: { 'fill-color': '#8fbde0', 'fill-outline-color': '#2f72b8' } },
      { id: `rivcase-${lo}`, type: 'line', source: 'rivers', minzoom: mz, filter: ['all', ['>=', ['get', 'r'], lo], ['<=', ['get', 'r'], hi]],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': 'rgba(240,248,255,.55)',
          'line-width': ['interpolate', ['linear'], ['zoom'], 2, ['max', 1.6, ['-', 4.2, ['*', ['get', 'r'], 0.2]]],
            5, ['max', 2.6, ['-', 6.6, ['*', ['get', 'r'], 0.34]]], 8, ['max', 3.4, ['-', 10, ['*', ['get', 'r'], 0.5]]]] } },
      { id: `rivers-${lo}`, type: 'line', source: 'rivers', minzoom: mz, filter: ['all', ['>=', ['get', 'r'], lo], ['<=', ['get', 'r'], hi]],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#1f68b3', 'line-opacity': 0.95,
          'line-width': ['interpolate', ['linear'], ['zoom'], 2, ['max', 0.7, ['-', 2.4, ['*', ['get', 'r'], 0.16]]],
            5, ['max', 1.1, ['-', 4.2, ['*', ['get', 'r'], 0.3]]], 8, ['max', 1.6, ['-', 7, ['*', ['get', 'r'], 0.45]]]] } },
    ]),
    { id: 'hist-line', type: 'line', source: 'hist', layout: { 'line-join': 'round' },
      paint: { 'line-color': '#7a2e1c', 'line-opacity': 0.75, 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.7, 7, 1.6] } },
    { id: 'hist-host', type: 'line', source: 'hist', filter: ['==', ['get', 'i'], -1], layout: { 'line-join': 'round' },
      paint: { 'line-color': '#c0392b', 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 2.2, 7, 4] } },
    { id: 'river-label', type: 'symbol', source: 'rivers', minzoom: 4.5, filter: ['all', ['!=', ['get', 'n'], ''], ['<=', ['get', 'r'], 7]],
      layout: { 'symbol-placement': 'line', 'text-field': ['get', 'n'], 'text-font': FONT.ita, 'text-size': 12, 'symbol-spacing': 350, 'text-letter-spacing': 0.05 },
      paint: { 'text-color': '#1f5b9a', 'text-halo-color': 'rgba(240,246,250,.92)', 'text-halo-width': 1.6 } },
  ];
  // Tájnevek és városok: a megjelenési nagyítás szerint sávokra bontva
  for (let z = 0; z <= 9; z++) {
    const band = ['all', ['>=', ['get', 'z'], z], ['<', ['get', 'z'], z + 1]];
    layers.push({
      id: `phys-${z}`, type: 'symbol', source: 'labels', minzoom: Math.max(0, z - 1.2), filter: band,
      layout: {
        'text-field': ['get', 'n'], 'text-font': FONT.ita, 'text-max-width': 8,
        'text-size': ['match', ['get', 'k'], 'ocean', 17, 'sea', 13, 'mtn', 13, 'desert', 13, 12],
        'text-letter-spacing': ['match', ['get', 'k'], 'ocean', 0.35, 'sea', 0.15, 'mtn', 0.18, 'desert', 0.18, 0.08],
        'text-transform': ['match', ['get', 'k'], ['ocean', 'mtn', 'desert'], 'uppercase', 'none'],
        'symbol-sort-key': ['get', 'z'],
      },
      paint: {
        'text-color': ['match', ['get', 'k'], ['ocean', 'sea'], '#2c5f8a', 'mtn', '#6b4423', 'desert', '#8a5a1a', 'plain', '#3f6b2f', '#5a4a3a'],
        'text-halo-color': 'rgba(250,246,236,.75)', 'text-halo-width': 1.3,
      },
    });
  }
  for (let z = 0; z <= 9; z++) {
    const band = ['all', ['>=', ['get', 'z'], z], ['<', ['get', 'z'], z + 1]];
    const mz = Math.max(2, z - 0.8);
    layers.push({
      id: `city-dot-${z}`, type: 'circle', source: 'cities', minzoom: mz, filter: band,
      paint: { 'circle-radius': ['case', ['==', ['get', 'c'], 1], 3.2, 2.3], 'circle-color': '#fff', 'circle-stroke-color': '#555', 'circle-stroke-width': 1.1 },
    });
    layers.push({
      id: `city-${z}`, type: 'symbol', source: 'cities', minzoom: mz, filter: band,
      layout: { 'text-field': ['get', 'n'], 'text-font': ['case', ['==', ['get', 'c'], 1], ['literal', FONT.med], ['literal', FONT.reg]],
        'text-size': ['case', ['==', ['get', 'c'], 1], 12, 11], 'text-anchor': 'left', 'text-offset': [0.55, 0], 'text-optional': true,
        'symbol-sort-key': ['-', 0, ['get', 'p']] },
      paint: { 'text-color': '#4a4a4a', 'text-halo-color': 'rgba(255,253,247,.85)', 'text-halo-width': 1.2 },
    });
  }
  layers.push(
    { id: 'hist-label', type: 'symbol', source: 'hist-labels',
      layout: { 'text-field': ['get', 'hu'], 'text-font': FONT.med, 'text-transform': 'uppercase', 'text-letter-spacing': 0.12,
        'text-size': ['interpolate', ['linear'], ['zoom'], 2, ['*', ['get', 's'], 10], 6, ['*', ['get', 's'], 15]], 'text-max-width': 9,
        'symbol-sort-key': ['-', 0, ['get', 'a']] },
      paint: { 'text-color': '#6e2a17', 'text-halo-color': 'rgba(253,248,236,.85)', 'text-halo-width': 1.6 } },
    // események és helyszínek
    { id: 'mk-era', type: 'circle', source: 'markers', filter: ['==', ['get', 'kind'], 'era'],
      paint: { 'circle-radius': 4.2, 'circle-color': '#243b63', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.2, 'circle-opacity': 0.85 } },
    { id: 'mk-place', type: 'circle', source: 'markers', filter: ['==', ['get', 'kind'], 'place'],
      paint: { 'circle-radius': 4.6, 'circle-color': '#fff', 'circle-stroke-color': '#5b3b8c', 'circle-stroke-width': 2.4 } },
    { id: 'mk-extra', type: 'circle', source: 'markers', filter: ['==', ['get', 'kind'], 'extra'],
      paint: { 'circle-radius': 6, 'circle-color': '#1d7a6b', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.8 } },
    { id: 'mk-pulse', type: 'circle', source: 'markers', filter: ['==', ['get', 'kind'], 'sel'],
      paint: { 'circle-radius': 10, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#c0392b', 'circle-stroke-width': 2.5, 'circle-stroke-opacity': 0.8 } },
    { id: 'mk-sel', type: 'circle', source: 'markers', filter: ['==', ['get', 'kind'], 'sel'],
      paint: { 'circle-radius': 8, 'circle-color': '#c0392b', 'circle-stroke-color': '#fff', 'circle-stroke-width': 2.5 } },
    { id: 'mk-label', type: 'symbol', source: 'markers', filter: ['!=', ['get', 'kind'], 'era'],
      layout: { 'text-field': ['get', 'label'], 'text-font': FONT.med,
        'text-size': ['case', ['==', ['get', 'kind'], 'sel'], 15, 12], 'text-anchor': 'left', 'text-offset': [0.9, 0],
        'text-optional': true, 'symbol-sort-key': ['case', ['==', ['get', 'kind'], 'sel'], 0, 1], 'text-max-width': 14 },
      paint: { 'text-color': ['match', ['get', 'kind'], 'sel', '#a3281a', 'place', '#4b2d78', '#155e52'],
        'text-halo-color': 'rgba(255,252,244,.95)', 'text-halo-width': 2 } },
  );
  const empty = { type: 'FeatureCollection', features: [] };
  return {
    version: 8,
    glyphs: `${b}fonts/{fontstack}/{range}.pbf`,
    projection: { type: 'globe' },
    sky: { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] },
    sources: {
      relief5: relief(5),
      relief6: { ...relief(6, [-25, 24, 62, 72]), attribution: undefined },
      relief7: { ...relief(7, [4, 38, 36, 55]), attribution: undefined },
      rivers: { type: 'geojson', data: `${b}rivers.geojson` },
      lakes: { type: 'geojson', data: `${b}lakes.geojson` },
      cities: { type: 'geojson', data: `${b}cities.geojson` },
      labels: { type: 'geojson', data: `${b}labels.geojson` },
      hist: { type: 'geojson', data: empty },
      'hist-labels': { type: 'geojson', data: empty },
      markers: { type: 'geojson', data: empty },
    },
    layers,
  };
}

// A legnagyobb részterület belső pontja a felirathoz (egyszerű súlypont-közelítés)
function labelPoint(geom) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  let best = null, bestA = -1;
  polys.forEach((p) => {
    const ring = p[0];
    let a = 0, cx = 0, cy = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
      a += f; cx += (ring[j][0] + ring[i][0]) * f; cy += (ring[j][1] + ring[i][1]) * f;
    }
    if (Math.abs(a) > bestA && a !== 0) { bestA = Math.abs(a); best = [cx / (3 * a), cy / (3 * a)]; }
  });
  return { pt: best, area: bestA / 2 };
}

/**
 * Nagyítható, domborzati alaptérkép (gömb vagy sík nézet) történelmi határokkal és jelölőkkel.
 * Ugyanazt a felületet adja, mint a korábbi Globe komponens.
 */
export default function MapView({ features, markers, focus, focusZoom = 3, onPick, highlightAt, projection = 'globe', showCities = true }) {
  const box = useRef(null);
  const map = useRef(null);
  const [ready, setReady] = useState(false);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  // Térkép létrehozása egyszer
  useEffect(() => {
    const m = new maplibregl.Map({
      container: box.current, style: buildStyle(), center: [19, 47], zoom: 2.4, minZoom: 1, maxZoom: 10,
      attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, renderWorldCopies: false,
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    m.addControl(new maplibregl.FullscreenControl(), 'top-right');
    m.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
    m.touchZoomRotate.disableRotation();
    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'map-tip', offset: 10 });
    const clickable = ['mk-sel', 'mk-place', 'mk-era', 'mk-extra'];
    m.on('mousemove', (e) => {
      const hit = m.queryRenderedFeatures(e.point, { layers: clickable });
      if (hit.length) {
        m.getCanvas().style.cursor = 'pointer';
        popup.setLngLat(e.lngLat).setText(hit[0].properties.title || hit[0].properties.label).addTo(m);
        return;
      }
      m.getCanvas().style.cursor = '';
      const poly = m.queryRenderedFeatures(e.point, { layers: ['hist-fill'] });
      if (poly.length) popup.setLngLat(e.lngLat).setText(poly[0].properties.hu || `${poly[0].properties.name} (eredeti név)`).addTo(m);
      else popup.remove();
    });
    m.on('mouseout', () => popup.remove());
    m.on('click', (e) => {
      const hit = m.queryRenderedFeatures(e.point, { layers: clickable });
      if (hit.length && pickRef.current) pickRef.current(hit[0].properties.id);
    });
    // nem várjuk meg az összes csempét: a stílus betöltése után már adhatók az adatok
    m.once('style.load', () => setReady(true));
    m.once('load', () => setReady(true));
    // pulzáló gyűrű a kiválasztott esemény körül
    let raf;
    const t0 = performance.now();
    const pulse = () => {
      const t = ((performance.now() - t0) % 1600) / 1600;
      if (m.getLayer('mk-pulse')) {
        m.setPaintProperty('mk-pulse', 'circle-radius', 9 + t * 18);
        m.setPaintProperty('mk-pulse', 'circle-stroke-opacity', 0.85 * (1 - t));
      }
      raf = requestAnimationFrame(pulse);
    };
    raf = requestAnimationFrame(pulse);
    map.current = m;
    return () => { cancelAnimationFrame(raf); m.remove(); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    map.current.setProjection({ type: projection });
  }, [projection, ready]);

  useEffect(() => {
    if (!ready) return;
    map.current.getStyle().layers.filter((l) => l.id.startsWith('city')).forEach((l) =>
      map.current.setLayoutProperty(l.id, 'visibility', showCities ? 'visible' : 'none'));
  }, [showCities, ready]);

  // Történelmi államok
  const hist = useMemo(() => {
    const polys = [], labels = [];
    (features || []).forEach((f, i) => {
      const raw = (f.properties.NAME || '').trim();
      if (!raw || !f.geometry) return;
      const subj = (f.properties.SUBJECTO || raw).trim();
      const hu = nameHu(raw);
      polys.push({ type: 'Feature', geometry: f.geometry, properties: { i, name: raw, hu: hu || '', col: polyColor(subj) } });
      if (hu) {
        const { pt, area } = labelPoint(f.geometry);
        if (pt && area > 2) {
          labels.push({ type: 'Feature', geometry: { type: 'Point', coordinates: pt },
            properties: { hu, a: area, s: Math.max(0.85, Math.min(1.5, 0.7 + Math.log10(area) * 0.28)) } });
        }
      }
    });
    return { polys: { type: 'FeatureCollection', features: polys }, labels: { type: 'FeatureCollection', features: labels } };
  }, [features]);

  useEffect(() => {
    if (!ready) return;
    map.current.getSource('hist').setData(hist.polys);
    map.current.getSource('hist-labels').setData(hist.labels);
  }, [hist, ready]);

  // Az eseménynek helyet adó állam kiemelése
  useEffect(() => {
    if (!ready) return;
    let idx = -1;
    if (highlightAt && features) {
      const p = [highlightAt[1], highlightAt[0]];
      idx = features.findIndex((f) => (f.properties.NAME || '').trim() && f.geometry && geoContains(f, p));
    }
    map.current.setFilter('hist-host', ['==', ['get', 'i'], idx]);
  }, [highlightAt?.[0], highlightAt?.[1], features, ready]);

  // Jelölők
  useEffect(() => {
    if (!ready) return;
    map.current.getSource('markers').setData({
      type: 'FeatureCollection',
      features: (markers || []).map((mk) => ({
        type: 'Feature', geometry: { type: 'Point', coordinates: [mk.lon, mk.lat] },
        properties: { id: mk.id, kind: mk.kind, label: mk.label || '', title: mk.title || mk.label || '' },
      })),
    });
  }, [markers, ready]);

  // Odarepülés az eseményhez
  useEffect(() => {
    if (!ready || !focus || focus[0] == null) return;
    map.current.flyTo({ center: [focus[1], focus[0]], zoom: focusZoom, speed: 1.1, curve: 1.4, essential: true });
  }, [focus?.[0], focus?.[1], focusZoom, ready]);

  return <div ref={box} className="map-box" />;
}
