// Földtörténeti földgömb (földrajz): a Föld képe az adott korban – ősföldrajzi rekonstrukciók, lemezek és mozgásuk,
// a mai Magyarország egykori helye, jégkorszakok, forró pontok. A történelmi Időutazó földgömbtől külön oldal.
import { useEffect, useMemo, useRef, useState } from 'react';
import FullscreenBox from '../FullscreenBox.jsx';
import { Link } from 'react-router-dom';
import PaleoGlobe, { loadTexture } from '../globe/PaleoGlobe.jsx';
import Timeline, { makeScale } from '../globe/Timeline.jsx';
import { GEO_ERAS, GEO_PERIODS, GEO_EVENTS } from '../globe/geologyEvents.js';
import { loadLexika, LEVELS } from '../data.js';
import { useVisitReward } from '../hero.jsx';
import { useAsync } from '../useAsync.js';

const BASE = './foldtortenet';
const GEO_SCALE = makeScale([[-4600, 0], [-1000, 0.12], [-541, 0.24], [-252, 0.43], [-66, 0.62], [-2.6, 0.85], [0, 1]]);
const GEO_COLORS = ['#c9a99a', '#d6bf94', '#a6c2a0', '#9fc0d4', '#e0c48c'];
const GEO_TICKS = [[-4600, '4,6 mrd'], [-2500, '2,5 mrd'], [-1000, '1 mrd'], [-541, '541 M'], [-252, '252 M'], [-66, '66 M'], [-2.6, '2,6 M'], [0, 'ma']]
  .map(([t, label]) => ({ t, label }));

const getJson = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error('Nem sikerült betölteni az adatokat.'); return r.json(); });
const ovCache = new Map();
const loadOverlay = (key) => {
  if (!ovCache.has(key)) ovCache.set(key, getJson(`${BASE}/ov/${key}.json`).catch((e) => { ovCache.delete(key); throw e; }));
  return ovCache.get(key);
};
// a mai képhez részletesebb domborzat (Natural Earth), hogy nagyításkor is éles legyen
const texUrl = (key) => `${BASE}/tex/${key === 'd000' ? 'd000hi' : key}.webp`;
// A Pannon-tó kb. 10 millió éve – vázlatos körvonal mai koordinátákkal (a kor képén Budapest elmozdulásával eltolva)
const PANNON = [[16.3, 47.9], [17.5, 48.1], [18.6, 47.9], [19.3, 47.6], [20.0, 48.0], [21.2, 48.4], [22.3, 48.3], [23.0, 47.7], [22.6, 46.8],
  [22.0, 46.2], [21.5, 45.5], [20.8, 44.8], [19.8, 44.7], [18.8, 45.0], [18.0, 45.4], [17.0, 45.8], [16.2, 46.3], [16.0, 47.0]];

function maLabel(ma) {
  if (ma >= 1000) return `${(ma / 1000).toLocaleString('hu-HU', { maximumFractionDigits: 1 })} milliárd éve`;
  if (ma >= 1) return `${ma.toLocaleString('hu-HU', { maximumFractionDigits: 1 })} millió éve`;
  if (ma === 0) return 'ma';
  return `${Math.round(ma * 1e6).toLocaleString('hu-HU')} éve`;
}
// a kép korának magyar neve (időszak, ha van; különben földtörténeti idő)
function periodOf(ma) {
  const p = GEO_PERIODS.find(([, a, b]) => ma <= a && ma > b);
  if (p) return p[0];
  const e = GEO_ERAS.find((x) => ma <= x.from && ma > x.to);
  return e ? e.label : 'Jelenkor';
}
const SRC_INFO = {
  paleodem: ['Ősföldrajzi rekonstrukció', 'Szárazföld, sekély tenger és mély óceán a PALEOMAP domborzati modellje szerint (Scotese és Wright, 2018).'],
  merdith: ['Lemezmodell', 'A kontinensek helye a Merdith és mtsai (2021) lemezmodell szerint; a domborzat itt csak jelzésszerű.'],
  lgm: ['Jégkori kép', 'A mai domborzat 120 méterrel alacsonyabb tengerszinttel; a jégtakarók körvonala közelítő rajz.'],
  illus: ['Szemléltető ábra', 'Ebből a korból nincs térképes rekonstrukció – a kép csak a Föld akkori jellegét szemlélteti.'],
};

export default function FoldTortenet() {
  useVisitReward('felfedezes', 'foldtortenet', 'a Föld történetének felfedezéséért 🌋');
  const [level, setLevel] = useState('all');
  const [scope, setScope] = useState('all');
  const [selId, setSelId] = useState(null);
  const [freeKey, setFreeKey] = useState(null); // szabad időutazás (csúszka) – ilyenkor nem az esemény képe látszik
  const [playing, setPlaying] = useState(false);
  const [overlay, setOverlay] = useState(null);
  const [layers, setLayers] = useState({ plates: true, coasts: false, hu: true, grat: true, ice: true, hotspot: true, volc: true });
  const lex = useAsync(loadLexika, []);
  const meta = useAsync(() => Promise.all([getJson(`${BASE}/frames.json`), getJson(`${BASE}/events.json`), getJson(`${BASE}/today.json`), getJson(`${BASE}/lips.json`)]), []);
  const [frames, evmap, today, lipsByKey] = meta.data || [[], {}, null, {}];
  const byKey = useMemo(() => new Map(frames.map((f) => [f.key, f])), [frames]);
  // a csúszka sorrendje: a legrégebbitől a maiig
  const order = useMemo(() => [...frames].sort((a, b) => b.ma - a.ma), [frames]);

  const byId = useMemo(() => new Map((lex.data || []).map((x) => [x.id, x])), [lex.data]);
  const allEvents = useMemo(() => GEO_EVENTS.map((g) => {
    const era = GEO_ERAS.find((e) => g.ma <= e.from && g.ma > e.to) || GEO_ERAS[GEO_ERAS.length - 1];
    const lx = byId.get(g.lex);
    return {
      id: g.id, t: -g.ma, t1: g.maEnd != null ? -g.maEnd : null, ma: g.ma, layer: g.layer || null,
      date: g.maEnd != null ? `${maLabel(g.ma)} – ${g.maEnd === 0 ? 'ma' : maLabel(g.maEnd)}` : maLabel(g.ma),
      title: g.title, text: g.text, level: g.l, era: era.label, hu: Boolean(g.hu),
      lexTerm: lx ? lx.t : null, lexText: lx ? lx.x : null,
    };
  }).sort((a, b) => a.t - b.t), [byId]);
  const events = useMemo(() => allEvents.filter((e) => (level === 'all' || e.level === 'kozep') && (scope === 'all' || (scope === 'hu' ? e.hu : !e.hu))), [allEvents, level, scope]);

  useEffect(() => { if (events.length && !events.some((e) => e.id === selId)) setSelId(events[0].id); }, [events]);
  const sel = events.find((e) => e.id === selId) || null;
  const idx = sel ? events.indexOf(sel) : -1;

  const evFrame = sel && evmap[sel.id] ? evmap[sel.id].frame : null;
  const frameKey = freeKey || evFrame;
  const frame = frameKey ? byKey.get(frameKey) : null;

  // réteg betöltése, a szomszédos képek előtöltése
  useEffect(() => {
    let live = true;
    if (!frame || frame.src === 'illus') { setOverlay(null); return undefined; }
    loadOverlay(frame.key).then((o) => live && setOverlay(o)).catch(() => live && setOverlay(null));
    const i = order.indexOf(frame);
    [order[i + 1], order[i - 1]].forEach((f) => f && loadTexture(texUrl(f.key)).catch(() => {}));
    return () => { live = false; };
  }, [frame?.key]);

  // eseményhez tartozó réteg automatikus bekapcsolása
  useEffect(() => {
    if (sel?.layer) setLayers((l) => ({ ...l, [sel.layer]: true }));
  }, [sel?.id]);

  // jelölők az esemény egykori (rekonstruált) helyén
  const markers = useMemo(() => {
    if (!sel || freeKey || !evmap[sel.id]?.pts) return [];
    const ev = GEO_EVENTS.find((g) => g.id === sel.id);
    return evmap[sel.id].pts.map(([lon, lat, label], i) => ({
      id: i === 0 && ev?.at ? sel.id : `${sel.id}-${i}`, lon, lat, label, kind: i === 0 && ev?.at ? 'sel' : 'extra',
    }));
  }, [sel?.id, freeKey, evmap]);

  const focus = markers.length ? [markers[0].lon, markers[0].lat] : overlay?.hu ? [overlay.hu[0], overlay.hu[1]] : null;

  // lejátszás: eseményről eseményre, vagy (szabad módban) képről képre – lemezmozgás-animáció
  const timer = useRef(null);
  useEffect(() => {
    clearInterval(timer.current);
    if (!playing) return undefined;
    timer.current = setInterval(() => {
      if (freeKey) {
        setFreeKey((cur) => {
          const i = order.findIndex((f) => f.key === cur);
          if (i >= order.length - 1) { setPlaying(false); return cur; }
          return order[i + 1].key;
        });
      } else {
        setSelId((cur) => {
          const i = events.findIndex((e) => e.id === cur);
          if (i >= events.length - 1) { setPlaying(false); return cur; }
          return events[i + 1].id;
        });
      }
    }, freeKey ? 650 : 4500);
    return () => clearInterval(timer.current);
  }, [playing, events, freeKey, order]);

  const step = (d) => {
    setPlaying(false); setFreeKey(null);
    const j = Math.max(0, Math.min(events.length - 1, idx + d));
    if (events[j]) setSelId(events[j].id);
  };
  const pick = (id) => {
    const base = id.split('-')[0];
    if (events.some((e) => e.id === base)) { setPlaying(false); setFreeKey(null); setSelId(base); }
  };
  const tog = (k) => setLayers((l) => ({ ...l, [k]: !l[k] }));

  const bands = [{ from: -4600, to: -2500, label: 'Ősidő', color: GEO_COLORS[0] }, { from: -2500, to: -541, label: 'Előidő', color: GEO_COLORS[1] },
    ...GEO_ERAS.slice(2).map((e, i) => ({ from: -e.from, to: -e.to, label: e.label, color: GEO_COLORS[i + 2] }))];
  const subBands = level === 'all'
    ? GEO_PERIODS.map(([label, a, b], i) => ({ from: -a, to: -b, label, color: i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(0,0,0,.12)' }))
    : null;
  const sameEra = sel ? events.filter((e) => e.era === sel.era) : [];
  const fi = frame ? order.indexOf(frame) : -1;
  const today0 = overlay && overlay.t === 0;
  const src = frame ? SRC_INFO[frame.src] : null;
  const frameTitle = frame ? (frame.src === 'illus' || frame.src === 'lgm' || frame.snow ? frame.name : `${periodOf(frame.ma)} · ${maLabel(frame.ma)}`) : '';

  return (
    <div className="container page globe-page">
      <div className="row space center-v wrap gap">
        <div>
          <h1>🪨 Földtörténeti földgömb</h1>
          <p className="lead">Így nézett ki a Föld az egyes korokban: hol voltak a kontinensek, merre mozogtak a lemezek, és hol volt akkor a mai Magyarország.</p>
        </div>
        <Link to="/foldgomb" className="btn btn-sm">🏛️ Történelmi földgömb →</Link>
      </div>

      <FullscreenBox className="globe-fs">
      <div className="toolbar globe-toolbar">
        <div className="seg seg-sm">
          <button className={level === 'kozep' ? 'on' : ''} onClick={() => setLevel('kozep')}>Középszint</button>
          <button className={level === 'all' ? 'on' : ''} onClick={() => setLevel('all')}>+ Emelt szint</button>
        </div>
        <div className="seg seg-sm">
          <button className={scope === 'all' ? 'on' : ''} onClick={() => setScope('all')}>Mind</button>
          <button className={scope === 'hu' ? 'on' : ''} onClick={() => setScope('hu')}>Magyarország</button>
          <button className={scope === 'world' ? 'on' : ''} onClick={() => setScope('world')}>Világ</button>
        </div>
        <div className="row gap center-v">
          <button className="btn btn-sm" onClick={() => step(-1)} disabled={idx <= 0} aria-label="Előző esemény">◀</button>
          <button className="btn btn-sm btn-primary" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Megállít' : '▶ Lejátszás'}</button>
          <button className="btn btn-sm" onClick={() => step(1)} disabled={idx >= events.length - 1} aria-label="Következő esemény">▶</button>
          <span className="muted small nowrap">{idx + 1} / {events.length}</span>
        </div>
      </div>

      {(lex.loading || meta.loading) && <p className="muted">Betöltés…</p>}
      {(lex.error || meta.error) && <div className="notice error">Hiba: {(lex.error || meta.error).message}</div>}

      <div className="globe-layout">
        <div className="globe-col">
          {frame && (
            <PaleoGlobe
              texUrl={texUrl(frame.key)}
              overlay={overlay}
              today={today}
              layers={layers}
              markers={markers}
              lips={frame ? lipsByKey[frame.key] || [] : []}
              focus={focus}
              focusZoom={sel?.hu && !freeKey ? 1.7 : 1}
              polys={sel?.id === 'g20' && !freeKey && overlay?.hu
                ? [{ pts: PANNON.map(([lo, la]) => [lo + overlay.hu[0] - 19.04, la + overlay.hu[1] - 47.5]), fill: 'rgba(70,140,200,.55)', stroke: '#1b4f80' }]
                : []}
              onPick={pick}
              label={frameTitle}
            />
          )}
          {/* szabad időutazás: csúszka a képek között */}
          {order.length > 0 && (
            <div className="paleo-slider">
              <span className="small nowrap">⏳ Időutazás:</span>
              <input type="range" min={0} max={order.length - 1} value={Math.max(0, fi)}
                onChange={(e) => { setPlaying(false); setFreeKey(order[Number(e.target.value)].key); }}
                aria-label="Időutazás a földtörténeti korok között" />
              <button className="btn btn-sm" onClick={() => {
                if (!freeKey) setFreeKey((order.find((f) => f.key === 'd540') || order[0]).key);
                setPlaying(!playing || !freeKey);
              }}>{playing && freeKey ? '❚❚' : '▶ Lemezmozgás 540 M → ma'}</button>
              {freeKey && <button className="btn btn-sm btn-ghost" onClick={() => { setPlaying(false); setFreeKey(null); }}>Vissza az eseményhez</button>}
            </div>
          )}
          <div className="paleo-layers small">
            <label className="check"><input type="checkbox" checked={layers.plates} onChange={() => tog('plates')} /> Lemezek és mozgásuk</label>
            {frame && frame.ma <= 540 && <label className="check"><input type="checkbox" checked={layers.hu} onChange={() => tog('hu')} /> <i className="dot" style={{ background: '#c0392b' }} /> Mai Magyarország helye</label>}
            <label className="check"><input type="checkbox" checked={layers.coasts} onChange={() => tog('coasts')} /> Mai partvonalak (egykori helyükön)</label>
            <label className="check"><input type="checkbox" checked={layers.grat} onChange={() => tog('grat')} /> Fokhálózat, Egyenlítő</label>
            {(today0 || (frame && lipsByKey[frame.key])) && <label className="check"><input type="checkbox" checked={layers.volc} onChange={() => tog('volc')} /> 🌋 Vulkánok{today0 ? '' : ' (platóbazaltok)'}</label>}
            {today0 && <label className="check"><input type="checkbox" checked={layers.hotspot} onChange={() => tog('hotspot')} /> 🔥 Forró pontok</label>}
            {overlay?.ice && <label className="check"><input type="checkbox" checked={layers.ice} onChange={() => tog('ice')} /> ❄️ Jégtakarók</label>}
          </div>
          {layers.volc && today0 && (
            <div className="globe-legend small muted">
              <span><i className="tri" style={{ borderBottomColor: '#e8590c' }} /> vulkáni ív – alábukás mentén</span>
              <span><i className="tri" style={{ borderBottomColor: '#f2c12e' }} /> távolodó lemezszegély (hátság, árok)</span>
              <span><i className="tri" style={{ borderBottomColor: '#9c36b5' }} /> lemezen belüli – forró pont</span>
              <span>Kattints egy vulkánra a nevéért.</span>
            </div>
          )}
          {layers.volc && frame && lipsByKey[frame.key] && (
            <div className="globe-legend small muted"><span><i className="tri" style={{ borderBottomColor: '#c92a2a' }} /> platóbazalt (nagy magmás provincia) a kitörés korában – forró pont vagy köpenyfeláramlás</span></div>
          )}
          {layers.plates && (
            <div className="globe-legend small muted">
              {today0 ? (
                <>
                  <span><i className="ln" style={{ background: '#d6332a' }} /> távolodó (óceánközépi hátság, árok)</span>
                  <span><i className="ln" style={{ background: '#1d4f91' }} /> közeledő (alábukás, ütközés)</span>
                  <span><i className="ln" style={{ background: '#2b8a3e' }} /> elcsúszó</span>
                </>
              ) : overlay && <span><i className="ln" style={{ background: 'rgba(120,30,20,.8)' }} /> lemez- és kéregdarab-határok</span>}
              {overlay?.arrows && <span>➜ a lemez elmozdulása a következő 10 millió évben</span>}
            </div>
          )}
        </div>

        <aside className="globe-card panel">
          {frame && src && (
            <div className={`paleo-src paleo-${frame.src}`}>
              <b>{frameTitle}</b>
              <div className="small"><span className="badge">{src[0]}</span> {src[1]}</div>
            </div>
          )}
          {sel && !freeKey ? (
            <>
              <div className="badges">
                <span className="badge subj-foldrajz">{sel.era}</span>
                <span className={sel.level === 'emelt' ? 'badge badge-warn' : 'badge'}>{LEVELS[sel.level]}</span>
                {sel.hu && <span className="badge">🇭🇺 Magyar vonatkozás</span>}
              </div>
              <div className="globe-date">{sel.date}</div>
              <h2 className="globe-title">{sel.title}</h2>
              <p>{sel.text}</p>
              {sel.lexTerm && sel.lexText && <div className="globe-lex"><b>{sel.lexTerm}</b>: {sel.lexText}</div>}
              {markers.length > 0 && <p className="muted small">A jelölők a helyszínek <b>akkori</b> helyét mutatják (lemezmodell alapján).</p>}
              {sel.id === 'g20' && <p className="muted small">A kék, szaggatott vonalas terület a Pannon-tó vázlatos kiterjedése (kb. 10 millió éve).</p>}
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
          ) : freeKey ? (
            <p className="muted small">Szabad időutazás: a csúszkával vagy a lejátszással végigkövetheted, hogyan vándoroltak a kontinensek. Egy eseményre kattintva visszatérsz a magyarázathoz.</p>
          ) : <p className="muted">Nincs a szűrésnek megfelelő esemény.</p>}
        </aside>
      </div>

      <Timeline scale={GEO_SCALE} bands={bands} subBands={subBands} events={events} selectedId={freeKey ? null : selId}
        onSelect={pick} ticks={GEO_TICKS} cursor={frame ? -frame.ma : sel ? sel.t : null} />
      <div className="tl-legend small muted">
        <span><i className="tl-key" /> középszint</span>
        <span><i className="tl-key emelt" /> emelt szint</span>
        <span><i className="tl-key hu" /> magyarországi vonatkozás</span>
        <span><i className="tl-key world" /> világ</span>
      </div>
      </FullscreenBox>
      <p className="muted small">
        A gömböt egérrel vagy ujjal forgathatod, görgővel nagyíthatsz. Források: ősföldrajzi domborzat – C. R. Scotese és N. Wright (2018), PALEOMAP PaleoDEMs (CC BY 4.0);
        lemezmodellek – PALEOMAP (Scotese, 2016) és Merdith és mtsai (2021), GPlates; mai lemezhatárok – P. Bird (2003), PB2002 (ODC-BY); mai vulkánok – Smithsonian Institution, Global Volcanism Program: Volcanoes of the World (holocén vulkánok); tektonikai besorolásuk a legközelebbi lemezhatár alapján, közelítő.
        A jégkori jégtakarók körvonala és az 1 milliárd évnél régebbi képek szemléltető, közelítő rajzok.
      </p>
    </div>
  );
}
