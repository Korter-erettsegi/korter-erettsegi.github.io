import { useEffect, useMemo, useRef, useState } from 'react';
import { useSubject } from '../subject.jsx';
import { feature } from 'topojson-client';
import MapView from '../globe/MapView.jsx';
import Timeline, { makeScale } from '../globe/Timeline.jsx';
import { HISTORY_GEO, HISTORY_ERAS } from '../globe/historyGeo.js';
import { HISTORY_PLACES } from '../globe/historyPlaces.js';
import { GEO_ERAS, GEO_PERIODS, GEO_EVENTS } from '../globe/geologyEvents.js';
import { loadLexika, LEVELS } from '../data.js';
import { useAsync } from '../useAsync.js';

// ---------- Határtérképek (historical-basemaps) ----------
const SNAP_KEYS = ['bc3000', 'bc2000', 'bc1500', 'bc1000', 'bc700', 'bc500', 'bc400', 'bc323', 'bc200', 'bc100', 'bc1',
  '100', '200', '300', '400', '500', '600', '700', '800', '900', '1000', '1100', '1200', '1279', '1300', '1400', '1492',
  '1500', '1530', '1600', '1650', '1700', '1715', '1783', '1800', '1815', '1880', '1900', '1914', '1920', '1930', '1938',
  '1945', '1960', '1994', '2010'];
const SNAPS = SNAP_KEYS.map((k) => ({ key: k, year: k.startsWith('bc') ? -Number(k.slice(2)) : Number(k) }));
const snapFor = (y) => [...SNAPS].reverse().find((s) => s.year <= Math.floor(y)) || null;
const snapCache = new Map();
function loadSnap(key) {
  if (!snapCache.has(key)) {
    snapCache.set(key, fetch(`./data/hatarok/b_${key}.json`).then((r) => {
      if (!r.ok) throw new Error('Nem sikerült betölteni a határokat.');
      return r.json();
    }).then((t) => feature(t, t.objects[Object.keys(t.objects)[0]]).features));
  }
  return snapCache.get(key);
}
const yearLabel = (y) => (y < 0 ? `Kr. e. ${-y}` : `${y}`);

// ---------- Idősávok ----------
const HIST_SCALE = makeScale([[-3000, 0], [-500, 0.08], [500, 0.2], [1500, 0.38], [1800, 0.55], [1914, 0.67], [1945, 0.82], [2026, 1]]);
const GEO_SCALE = makeScale([[-4600, 0], [-541, 0.22], [-252, 0.42], [-66, 0.62], [-2.6, 0.85], [0, 1]]);
const HIST_COLORS = ['#d9c7a0', '#c9b0d6', '#a9c9a4', '#e3b48e', '#d99a9a', '#9db7d4', '#b9c6cc'];
const GEO_COLORS = ['#c9a99a', '#d6bf94', '#a6c2a0', '#9fc0d4', '#e0c48c'];
const HIST_TICKS = [-3000, 0, 500, 1000, 1500, 1700, 1800, 1914, 1945, 1990, 2026]
  .map((t) => ({ t, label: yearLabel(t) }));
const GEO_TICKS = [[-4600, '4,6 mrd'], [-2500, '2,5 mrd'], [-541, '541 M'], [-252, '252 M'], [-66, '66 M'], [-2.6, '2,6 M'], [0, 'ma']]
  .map(([t, label]) => ({ t, label }));

// Kárpát-medencei esemény-e (magyar vonatkozás jelölése a szűrőhöz)
const inCarpathian = (lat, lon) => lat > 44 && lat < 49.7 && lon > 15.8 && lon < 27.2;
const inEurope = (lat, lon) => lat > 34 && lat < 72 && lon > -12 && lon < 45;

function maLabel(ma) {
  if (ma >= 1000) return `${(ma / 1000).toLocaleString('hu-HU', { maximumFractionDigits: 1 })} milliárd éve`;
  if (ma >= 1) return `${ma.toLocaleString('hu-HU', { maximumFractionDigits: 1 })} millió éve`;
  return `${Math.round(ma * 1e6).toLocaleString('hu-HU')} éve`;
}

export default function Foldgomb() {
  const [gsubj, setGsubj] = useSubject();
  const mode = gsubj === 'foldrajz' ? 'geo' : 'tort';
  const setMode = (m) => setGsubj(m === 'geo' ? 'foldrajz' : 'tortenelem');
  const [level, setLevel] = useState('all'); // 'kozep' | 'all'
  const [scope, setScope] = useState('all'); // 'all' | 'hu' | 'world'
  const [selId, setSelId] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [features, setFeatures] = useState(null);
  const [showPlaces, setShowPlaces] = useState(true);
  const [proj, setProj] = useState('globe');
  const [showCities, setShowCities] = useState(true);
  const [place, setPlace] = useState(null);
  const [snapErr, setSnapErr] = useState(null);
  const lex = useAsync(loadLexika, []);

  const byId = useMemo(() => {
    const m = new Map();
    (lex.data || []).forEach((x) => m.set(x.id, x));
    return m;
  }, [lex.data]);

  // ---- események összeállítása ----
  const allEvents = useMemo(() => {
    if (!lex.data) return [];
    if (mode === 'tort') {
      return Object.entries(HISTORY_GEO).map(([id, [lat, lon, y0, y1]]) => {
        const x = byId.get(id);
        if (!x) return null;
        return {
          id, lat, lon, t: y0, t1: y1, date: x.t, title: x.e || x.t, text: x.x, level: x.l, tk: x.tk,
          hu: lat != null && inCarpathian(lat, lon), era: x.tk,
        };
      }).filter(Boolean).sort((a, b) => a.t - b.t || (a.t1 ?? a.t) - (b.t1 ?? b.t));
    }
    return GEO_EVENTS.map((g) => {
      const era = GEO_ERAS.find((e) => g.ma <= e.from && g.ma > e.to) || GEO_ERAS[GEO_ERAS.length - 1];
      const lx = byId.get(g.lex);
      return {
        id: g.id, lat: g.at ? g.at[0] : null, lon: g.at ? g.at[1] : null, t: -g.ma, t1: g.maEnd != null ? -g.maEnd : null,
        date: g.maEnd != null ? `${maLabel(g.ma)} – ${g.maEnd === 0 ? 'ma' : maLabel(g.maEnd)}` : maLabel(g.ma),
        title: g.title, text: g.text, level: g.l, era: era.label, hu: Boolean(g.hu), extra: g.extra || [],
        lexTerm: lx ? lx.t : null, lexText: lx ? lx.x : null,
      };
    }).sort((a, b) => a.t - b.t);
  }, [mode, lex.data, byId]);

  const events = useMemo(() => allEvents.filter((e) =>
    (level === 'all' || e.level === 'kozep') &&
    (scope === 'all' || (scope === 'hu' ? e.hu : !e.hu))), [allEvents, level, scope]);

  // módváltáskor / szűréskor érvényes kiválasztás
  useEffect(() => {
    if (!events.length) return;
    if (!events.some((e) => e.id === selId)) {
      const start = mode === 'tort' ? events.find((e) => e.id === 't206') || events[0] : events[0];
      setSelId(start.id);
    }
  }, [events]);

  const sel = events.find((e) => e.id === selId) || null;
  const idx = sel ? events.indexOf(sel) : -1;

  // a helyhez kötött legutóbbi esemény (korszakjelölésnél a gömb ott marad)
  const focusEv = useMemo(() => {
    if (!sel) return null;
    if (sel.lat != null) return sel;
    for (let i = idx; i >= 0; i--) if (events[i].lat != null) return events[i];
    return null;
  }, [sel, idx, events]);

  // ---- határtérkép a kiválasztott évhez ----
  const snap = mode === 'tort' && sel ? snapFor(sel.t) : null;
  useEffect(() => {
    let live = true;
    if (!snap) { setFeatures(null); return undefined; }
    loadSnap(snap.key).then((f) => { if (live) { setFeatures(f); setSnapErr(null); } })
      .catch((e) => { if (live) setSnapErr(e.message); });
    // a szomszédos térképek előtöltése
    const i = SNAPS.indexOf(snap);
    [SNAPS[i + 1], SNAPS[i - 1]].forEach((s) => s && loadSnap(s.key).catch(() => {}));
    return () => { live = false; };
  }, [snap?.key]);

  // ---- lejátszás ----
  const timer = useRef(null);
  useEffect(() => {
    clearInterval(timer.current);
    if (!playing) return undefined;
    timer.current = setInterval(() => {
      setSelId((cur) => {
        const i = events.findIndex((e) => e.id === cur);
        if (i >= events.length - 1) { setPlaying(false); return cur; }
        return events[i + 1].id;
      });
    }, 4500);
    return () => clearInterval(timer.current);
  }, [playing, events]);

  const step = (d) => {
    setPlaying(false);
    const j = Math.max(0, Math.min(events.length - 1, idx + d));
    if (events[j]) setSelId(events[j].id);
  };

  // ---- jelölők ----
  const markers = useMemo(() => {
    if (!sel) return [];
    const out = events
      .filter((e) => e.era === sel.era && e.id !== sel.id && e.lat != null)
      .map((e) => ({ id: e.id, lat: e.lat, lon: e.lon, kind: 'era', title: `${e.date} – ${e.title}` }));
    (sel.extra || []).forEach(([lat, lon, label], i) => out.push({ id: `${sel.id}-x${i}`, lat, lon, kind: 'extra', label }));
    if (sel.lat != null) out.push({ id: sel.id, lat: sel.lat, lon: sel.lon, kind: 'sel', label: sel.title, title: sel.title });
    return out;
  }, [sel, events]);

  // A korszak topográfiai fogalmai (Követelmények) mint kapcsolható réteg
  const places = useMemo(() => {
    if (mode !== 'tort' || !showPlaces || !sel || !lex.data) return [];
    return lex.data
      .filter((x) => x.s === 'tortenelem' && x.c === 'topográfia' && x.tk === sel.tk && HISTORY_PLACES[x.id]
        && (level === 'all' || x.l === 'kozep'))
      .map((x) => ({ id: x.id, lat: HISTORY_PLACES[x.id][0], lon: HISTORY_PLACES[x.id][1], kind: 'place',
        label: x.t, title: `📍 ${x.t}`, text: x.x, level: x.l }));
  }, [mode, showPlaces, sel?.tk, lex.data, level]);
  useEffect(() => { setPlace(null); }, [sel?.tk, mode]);
  useEffect(() => { setPlaying(false); }, [mode]);

  const pick = (id) => {
    const pl = places.find((p) => p.id === id);
    if (pl) { setPlace(pl); return; }
    if (events.some((e) => e.id === id)) { setPlaying(false); setPlace(null); setSelId(id); }
  };

  const bands = mode === 'tort'
    ? HISTORY_ERAS.map((e, i) => ({ ...e, color: HIST_COLORS[i] }))
    : GEO_ERAS.map((e, i) => ({ from: -e.from, to: -e.to, label: e.label, color: GEO_COLORS[i] }));
  const subBands = mode === 'geo' && level === 'all'
    ? GEO_PERIODS.map(([label, a, b], i) => ({ from: -a, to: -b, label, color: i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(0,0,0,.12)' }))
    : null;

  const sameEra = sel ? events.filter((e) => e.era === sel.era) : [];

  return (
    <div className="container page globe-page">
      <div className="row space center-v wrap gap">
        <div>
          <h1>Időutazó földgömb</h1>
          <p className="lead">Húzd az idősávot, és nézd meg a domborzati térképen, hol és mikor történt, ami az érettségihez kell.</p>
        </div>
        <div className="seg" role="tablist">
          <button className={mode === 'tort' ? 'on' : ''} onClick={() => { setMode('tort'); setSelId(null); setPlaying(false); }}>🏛️ Történelem</button>
          <button className={mode === 'geo' ? 'on' : ''} onClick={() => { setMode('geo'); setSelId(null); setPlaying(false); }}>🪨 Földtörténet</button>
        </div>
      </div>

      <div className="toolbar globe-toolbar">
        <div className="seg seg-sm">
          <button className={level === 'kozep' ? 'on' : ''} onClick={() => setLevel('kozep')}>Középszint</button>
          <button className={level === 'all' ? 'on' : ''} onClick={() => setLevel('all')}>+ Emelt szint</button>
        </div>
        <div className="seg seg-sm">
          <button className={scope === 'all' ? 'on' : ''} onClick={() => setScope('all')}>Mind</button>
          <button className={scope === 'hu' ? 'on' : ''} onClick={() => setScope('hu')}>{mode === 'tort' ? 'Magyar' : 'Magyarország'}</button>
          <button className={scope === 'world' ? 'on' : ''} onClick={() => setScope('world')}>{mode === 'tort' ? 'Egyetemes' : 'Világ'}</button>
        </div>
        <div className="seg seg-sm">
          <button className={proj === 'globe' ? 'on' : ''} onClick={() => setProj('globe')}>🌍 Gömb</button>
          <button className={proj === 'mercator' ? 'on' : ''} onClick={() => setProj('mercator')}>🗺️ Térkép</button>
        </div>
        <label className="check small"><input type="checkbox" checked={showCities} onChange={(e) => setShowCities(e.target.checked)} /> 🏙️ Mai városok</label>
        {mode === 'tort' && (
          <label className="check small"><input type="checkbox" checked={showPlaces} onChange={(e) => setShowPlaces(e.target.checked)} /> 📍 Helyszínek (topográfia)</label>
        )}
        <div className="row gap center-v">
          <button className="btn btn-sm" onClick={() => step(-1)} disabled={idx <= 0} aria-label="Előző esemény">◀</button>
          <button className="btn btn-sm btn-primary" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Megállít' : '▶ Lejátszás'}</button>
          <button className="btn btn-sm" onClick={() => step(1)} disabled={idx >= events.length - 1} aria-label="Következő esemény">▶</button>
          <span className="muted small nowrap">{idx + 1} / {events.length}</span>
        </div>
      </div>

      {lex.loading && <p className="muted">Betöltés…</p>}
      {lex.error && <div className="notice error">Hiba: {lex.error.message}</div>}

      <div className="globe-layout">
        <div className="globe-col">
          <MapView
            projection={proj}
            showCities={showCities}
            features={mode === 'tort' ? features : null}
            markers={[...places, ...markers]}
            focus={focusEv ? [focusEv.lat, focusEv.lon] : null}
            focusZoom={!focusEv || mode !== 'tort' ? 1.7 : inCarpathian(focusEv.lat, focusEv.lon) ? 5.2 : inEurope(focusEv.lat, focusEv.lon) ? 4 : 3}
            highlightAt={sel && sel.lat != null && mode === 'tort' ? [sel.lat, sel.lon] : null}
            onPick={pick}
          />
          <div className="globe-legend small muted">
            {mode === 'tort' ? (
              <>
                <span><i className="dot sel" /> kiválasztott esemény</span>
                <span><i className="dot era" /> a korszak többi eseménye</span>
                {showPlaces && <span><i className="dot place" /> helyszín ({places.length}) – kattints rá</span>}
                <span>Határok: {snap ? `${yearLabel(snap.year)} körül` : 'Kr. e. 3000 előtt nincs'} · vázlatos</span>
                {snapErr && <span className="bad">{snapErr}</span>}
              </>
            ) : (
              <>
                <span><i className="dot sel" /> a képződmény mai helye</span>
                <span><i className="dot extra" /> további példák</span>
                <span>A kontinensek mai helyükön látszanak.</span>
              </>
            )}
          </div>
        </div>

        <aside className="globe-card panel">
          {sel ? (
            <>
              <div className="badges">
                <span className={`badge ${mode === 'tort' ? 'subj-tortenelem' : 'subj-foldrajz'}`}>{sel.era}</span>
                <span className={sel.level === 'emelt' ? 'badge badge-warn' : 'badge'}>{LEVELS[sel.level]}</span>
                {sel.hu && <span className="badge">🇭🇺 Magyar vonatkozás</span>}
              </div>
              <div className="globe-date">{sel.date}</div>
              <h2 className="globe-title">{sel.title}</h2>
              <p>{sel.text}</p>
              {sel.lexTerm && sel.lexText && (
                <div className="globe-lex">
                  <b>{sel.lexTerm}</b>: {sel.lexText}
                </div>
              )}
              {place && (
                <div className="globe-place">
                  <div className="row space center-v">
                    <b>📍 {place.label}</b>
                    <button className="icon-btn" onClick={() => setPlace(null)} aria-label="Bezárás">✕</button>
                  </div>
                  <div className="muted small">Topográfia · {LEVELS[place.level]}</div>
                  <p>{place.text}</p>
                </div>
              )}
              {sel.lat == null && <p className="muted small">Ez korszakot jelöl, nem egy helyhez kötött eseményt.</p>}
              <h3 className="small muted mt">Ebben a korszakban ({sameEra.length})</h3>
              <ul className="globe-list">
                {sameEra.map((e) => (
                  <li key={e.id}>
                    <button className={e.id === sel.id ? 'on' : ''} onClick={() => pick(e.id)}>
                      <span className="nowrap">{e.date}</span>
                      <span>{e.title}{e.level === 'emelt' && <em> · emelt</em>}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="muted">Nincs a szűrésnek megfelelő esemény.</p>
          )}
        </aside>
      </div>

      <Timeline
        scale={mode === 'tort' ? HIST_SCALE : GEO_SCALE}
        bands={bands}
        subBands={subBands}
        events={events}
        selectedId={selId}
        onSelect={pick}
        ticks={mode === 'tort' ? HIST_TICKS : GEO_TICKS}
        cursor={sel ? sel.t : null}
      />
      <div className="tl-legend small muted">
        <span><i className="tl-key" /> középszint</span>
        <span><i className="tl-key emelt" /> emelt szint</span>
        <span><i className="tl-key hu" /> {mode === 'tort' ? 'magyar történelem' : 'magyarországi vonatkozás'}</span>
        <span><i className="tl-key world" /> {mode === 'tort' ? 'egyetemes történelem' : 'világ'}</span>
      </div>
      <p className="muted small">
        A térképet egérrel vagy ujjal mozgathatod, görgővel vagy két ujjal nagyíthatsz, a ⛶ gombbal teljes képernyőre válthatsz. A ◀ ▶ gombokkal vagy a nyílbillentyűkkel
        eseményről eseményre léphetsz. Az események a Követelmények évszámai{mode === 'geo' ? ' és földtörténeti fogalmai' : ''}.
        {mode === 'tort' && <> A történelmi határok forrása: <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noreferrer">historical-basemaps</a> (GPL-3.0), vázlatos, egyszerűsített rajz.</>}
      </p>
    </div>
  );
}
