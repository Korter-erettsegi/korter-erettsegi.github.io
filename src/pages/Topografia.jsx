// Földrajz – topográfia (középszint): a 2024-es részletes érettségi követelmény topográfiai névanyaga
// térségenként, magyarázattal, önellenőrzéssel és a hozzá illő Seterra-térképkvízekkel.
import { useEffect, useMemo, useState } from 'react';
import { useFullscreen, FsButton } from '../FullscreenBox.jsx';
import { Link } from 'react-router-dom';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { loadLexika, normalize } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useAuth } from '../App.jsx';
import { supabase } from '../supabase.js';
import { publicUrl } from '../upload.js';
import { vodor } from '../fajlJegy.js';
import { toast, useHero } from '../hero.jsx';

// Seterra (GeoGuessr) térképkvízek, magyar nyelven
const S = (id) => `https://www.geoguessr.com/vgp/${id}?locale=hu`;
const SETERRA = {
  '1. Föld': [],
  '2. Afrika': [[3163, 'Afrika: országok'], [3450, 'Afrika: domborzat és vizek']],
  '3. Amerika': [[3015, 'Észak- és Közép-Amerika: országok'], [3452, 'Észak-Amerika: domborzat és vizek'], [3016, 'Dél-Amerika: országok']],
  '4. Ausztrália és Óceánia': [],
  '5. Ázsia': [[3167, 'Ázsia: országok'], [3454, 'Ázsia: domborzat és vizek'], [3033, 'Délkelet-Ázsia: országok']],
  '6. Európa': [[3007, 'Európa: országok'], [3453, 'Európa: domborzat és vizek']],
  '7. Magyarország': [[3305, 'Magyarország: megyék'], [3306, 'Magyarország: városok']],
};
const ATLAP = { '1. Föld': [69, 70, 74, 80], '2. Afrika': [54, 56], '3. Amerika': [58, 60, 62, 64], '4. Ausztrália és Óceánia': [66], '5. Ázsia': [44, 48, 50, 52], '6. Európa': [26, 30, 34, 36, 37, 38, 40, 42], '7. Magyarország': [4, 6, 10, 23, 24] };
const ICON = { '1. Föld': '🌍', '2. Afrika': '🦁', '3. Amerika': '🗽', '4. Ausztrália és Óceánia': '🦘', '5. Ázsia': '🏯', '6. Európa': '🏰', '7. Magyarország': '🇭🇺' };
const KEY = 'kortar-topo-tudom';
const loadKnown = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); } };
// atlasz-hivatkozás: „24 C2” → { p: 24, g: 'C2', cim }; „69 ~” = csak a térképlap (a névmutatóban nincs külön)
function atlasRef(atl, id) {
  const r = atl?.ref?.[id]; if (!r) return null;
  const m = r.match(/^(\d+)(?:-\d+)?\s*([^,~]*)/); if (!m) return null;
  const p = Number(m[1]);
  const lap = [...(atl.lapok || [])].reverse().find(([s]) => s <= p);
  return { p, g: m[2].trim(), all: r.replace(' ~', ''), cim: lap ? lap[1].charAt(0) + lap[1].slice(1).toLowerCase() : '', approx: r.includes('~') };
}
// az atlasz oldalképei a tárhelyen: a nyomtatott oldalszám + 4 = a PDF oldala
const ATL_DIR = 'atlasz/oh-kozep';
const ATL_PAGES = 111;
const atlImg = (pdf) => publicUrl(`${ATL_DIR}/p-${String(pdf).padStart(3, '0')}.jpg`);
const ATL_SRC = 'Forrás: Földrajzi atlasz középiskolásoknak, Oktatási Hivatal (hivatalosan, szabadon letölthető kiadvány)';
const Atl = ({ a, open }) => (a ? <span className={`topo-atl${open ? ' link' : ''}`} title={`Földrajzi atlasz középiskolásoknak (OH): ${a.cim}${open ? ' – kattints a megnyitáshoz' : ''}`} onClick={open ? (e) => { e.preventDefault(); e.stopPropagation(); open(a); } : undefined}>📘 {a.p}. o.{a.g ? ` ${a.g}` : ''}</span> : null);

// oldalanként megjegyzett elforgatás (fok): az alapértelmezést a ROT adja, a néző a gombbal forgathatja
// a fekvő (oldalra nyomtatott) térképlapok – a feliratok irányából megállapítva – 90°-kal jobbra forgatva jelennek meg
const ROT = Object.fromEntries([11, 18, 19, 20, 21, 22, 23, 25, 26, 27, 36, 37, 41, 48, 49, 50, 51, 52, 53, 64, 65, 70, 71, 72, 73, 90, 91, 98].map((p) => [p, 90]));
const ROT_KEY = 'kortar-atlasz-forgatas';
const loadRot = () => { try { return JSON.parse(localStorage.getItem(ROT_KEY) || '{}'); } catch { return {}; } };

function AtlasViewer({ atl, at, onClose }) {
  const [rot, setRot] = useState(loadRot);
  const turn = (d) => setRot((r) => { const n = { ...r, [pdf]: (((r[pdf] ?? ROT[pdf] ?? 0) + d) % 360 + 360) % 360 }; try { localStorage.setItem(ROT_KEY, JSON.stringify(n)); } catch { /* nincs tárhely */ } return n; });
  const [pdf, setPdf] = useState(at.p + 4);
  const [zoom, setZoom] = useState(null);
  const fs = useFullscreen();
  const printed = pdf - 4;
  const deg = rot[pdf] ?? ROT[pdf] ?? 0;
  const side = deg % 180 !== 0;
  const lap = [...(atl?.lapok || [])].reverse().find(([s]) => s <= printed);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !document.fullscreenElement) onClose(); if (e.key === 'ArrowRight') setPdf((x) => Math.min(ATL_PAGES, x + 1)); if (e.key === 'ArrowLeft') setPdf((x) => Math.max(1, x - 1)); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="atl-modal" onClick={onClose}>
      <div className={`atl-box ${fs.on ? 'fs-on' : ''} ${fs.pseudo ? 'fs-pseudo' : ''}`} ref={fs.ref} onClick={(e) => e.stopPropagation()}>
        <div className="row space center-v wrap gap">
          <b>📘 {printed > 0 ? `${printed}. oldal` : 'Borító'}{lap ? ` – ${lap[1].charAt(0)}${lap[1].slice(1).toLowerCase()}` : ''}{at.g && printed === at.p ? ` · keresd: ${at.g} mező${at.name ? ` (${at.name})` : ''}` : ''}</b>
          <div className="row gap">
            <button className="btn btn-sm" onClick={() => { setPdf((x) => Math.max(1, x - 1)); setZoom(null); }}>‹</button>
            <button className="btn btn-sm" onClick={() => { setPdf((x) => Math.min(ATL_PAGES, x + 1)); setZoom(null); }}>›</button>
            <button className="btn btn-sm" title="Forgatás balra" onClick={() => { turn(-90); setZoom(null); }}>⟲</button>
            <button className="btn btn-sm" title="Forgatás jobbra" onClick={() => { turn(90); setZoom(null); }}>⟳</button>
            <FsButton fs={fs} />
            <a className="btn btn-sm" href={atlImg(pdf)} target="_blank" rel="noreferrer">⤢ Új lapon</a>
            <button className="btn btn-sm" onClick={onClose}>✕</button>
          </div>
        </div>
        <div className="atl-view" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom(zoom ? null : `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}>
          <img className={side ? 'side' : ''} src={atlImg(pdf)} alt={`Atlasz ${printed}. oldal`} style={{ transform: `rotate(${deg}deg)${zoom ? ' scale(2.4)' : ''}`, transformOrigin: zoom || 'center', cursor: zoom ? 'zoom-out' : 'zoom-in' }} />
        </div>
        <p className="small muted m0">Kattints a térképre a nagyításhoz; a ⟲ ⟳ gombokkal elforgathatod (oldalanként megjegyzi). A betűk az oszlopokat (felül/alul), a számok a sorokat (bal/jobb szélen) jelölik. {ATL_SRC}</p>
      </div>
    </div>
  );
}

// tanári feltöltés: a „KorTér atlasz” ZIP oldalképei a tárhelyre
function AtlasUpload({ onDone }) {
  const [busy, setBusy] = useState('');
  const go = async (file) => {
    if (!file) return;
    try {
      const { default: JSZip } = await import('jszip');
      setBusy('ZIP megnyitása…');
      const zip = await JSZip.loadAsync(file);
      const names = Object.keys(zip.files).filter((n) => /p-\d{3}\.jpg$/i.test(n)).sort();
      if (!names.length) throw new Error('A ZIP-ben nincsenek p-001.jpg … oldalképek.');
      let k = 0;
      for (const n of names) {
        const blob = await zip.files[n].async('blob');
        const path = `${ATL_DIR}/${n.split('/').pop().toLowerCase()}`;
        const { error } = await supabase.storage.from(vodor(path)).upload(path, blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '604800' });
        if (error) throw new Error(`${n}: ${error.message}`);
        k += 1; setBusy(`Feltöltés: ${k} / ${names.length} oldal`);
      }
      toast(`Az atlasz ${k} oldala feltöltve.`, 'ok'); onDone();
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };
  return (
    <label className="btn btn-sm" title="A KorTér atlasz-ZIP (oldalképek) feltöltése">
      {busy ? <><span className="spinner" /> {busy}</> : '📤 Atlasz feltöltése (ZIP)'}
      <input type="file" accept=".zip" hidden disabled={!!busy} onChange={(e) => go(e.target.files?.[0])} />
    </label>
  );
}
const mapUrl = (t) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.replace(/\s*\(.*?\)/g, ''))}`;

export default function Topografia() {
  const { isTeacher } = useAuth();
  const lex = useAsync(loadLexika, []);
  const atl = useAsync(() => fetch('./data/atlasz.json').then((r) => r.json()).catch(() => null), []);
  const [level] = useState('kozep'); // egyelőre csak középszint
  const [tk, setTk] = useState('7. Magyarország');
  const [q, setQ] = useState(''); const kor = useKor();
  const [known, setKnown] = useState(loadKnown);
  const [quiz, setQuiz] = useState(null); // { list, i, show, ok }
  const hero = useHero();
  const [view, setView] = useState(null); // megnyitott atlaszoldal
  const [hasAtl, setHasAtl] = useState(false);
  const checkAtl = () => { const im = new Image(); im.onload = () => setHasAtl(true); im.onerror = () => setHasAtl(false); im.src = atlImg(5); };
  useEffect(() => { checkAtl(); }, []);
  const openAtl = hasAtl ? setView : null;
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify([...known])); } catch { /* nincs tárhely */ } }, [known]);

  const all = useMemo(() => (lex.data || []).filter((x) => x.s === 'foldrajz' && x.c === 'topográfia' && (level === 'emelt' || x.l === 'kozep')), [lex.data, level]);
  const regions = useMemo(() => [...new Set(all.map((x) => x.tk))], [all]);
  const items = useMemo(() => {
    const nq = normalize(q);
    return all.filter((x) => (nq ? normalize(`${x.t} ${x.x}`).includes(nq) : kor.mas ? kor.szuro(x) : x.tk === tk));
  }, [all, tk, q, kor.mas, kor.szuro]);
  const groups = useMemo(() => { const g = new Map(); items.forEach((x) => { if (!g.has(x.tm)) g.set(x.tm, []); g.get(x.tm).push(x); }); return [...g]; }, [items]);
  const done = items.filter((x) => known.has(x.id)).length;
  const toggle = (id) => setKnown((k) => { const n = new Set(k); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const start = (onlyUnknown) => {
    const pool = items.filter((x) => !onlyUnknown || !known.has(x.id));
    const list = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
    if (list.length) setQuiz({ list, i: 0, show: false, ok: 0 });
  };

  if (lex.loading) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  const cur = quiz?.list[quiz.i];
  return (
    <div className="container page">
      <div className="row space wrap center-v">
        <div>
          <h1 className="m0">🗺️ Földrajz – topográfia</h1>
          <p className="lead">A 2024-es érettségi követelmény középszintű topográfiai névanyaga ({all.length} név) térségenként. Minden névnél: hol van, mi köthető hozzá – és gyakorlás térképen a Seterrával.</p>
        </div>
        <div className="row gap wrap">
          <Link className="btn" to="/kovetelmenyek?s=foldrajz&l=kozep">📖 Földrajzi fogalmak (középszint)</Link>
          {hasAtl && <button className="btn" onClick={() => setView({ p: 1, g: '' })}>📘 Atlasz lapozása</button>}
          {isTeacher && <AtlasUpload onDone={checkAtl} />}
        </div>
      </div>

      <KorValaszto k={{ ...kor, setKor: (x) => { kor.setKor(x); setQuiz(null); setQ(''); } }} targy="foldrajz" elemek={all} felirat="Melyik kör névanyaga?" egyseg="név" tema={<>
      <div className="topo-tabs">
        {regions.map((r) => {
          const n = all.filter((x) => x.tk === r); const k = n.filter((x) => known.has(x.id)).length;
          return <button key={r} className={`topo-tab${r === tk && !q ? ' on' : ''}`} onClick={() => { setTk(r); setQ(''); setQuiz(null); }}><span>{ICON[r] || '📍'}</span><b>{r.replace(/^\d+\.\s*/, '')}</b><small>{k}/{n.length}</small></button>;
        })}
      </div>
      </>} />

      <div className="row gap wrap center-v mt">
        <input className="input" style={{ flex: 1, minWidth: 220 }} placeholder="🔎 Keresés a nevek között (pl. Duna, Kárpátok, Tokió)" value={q} onChange={(e) => { setQ(e.target.value); setQuiz(null); }} />
        <div className="topo-progress"><div style={{ width: `${items.length ? (100 * done) / items.length : 0}%` }} /><span>{done} / {items.length} név megy már</span></div>
      </div>

      {!q && (
        <section className="topo-seterra mt">
          <h3 className="m0">🎯 Gyakorlás térképen – Seterra</h3>
          {!kor.mas && (SETERRA[tk] || []).length > 0 ? (
            <>
              <div className="row gap wrap mt-s">{SETERRA[tk].map(([id, label]) => <a key={id} className="btn" href={S(id)} target="_blank" rel="noreferrer">🗺️ {label}</a>)}</div>
              <p className="small muted mt-s">A Seterra ingyenes térképkvíz (GeoGuessr), magyar nyelven. Kattints a térképen a kérdezett helyre! A Seterra kvízei nem pontosan az érettségi listát kérdezik – a teljes névanyagot az alábbi lista és az önellenőrzés fedi le.{isTeacher ? ' Tanárként a Seterrában „Egyéni kvíz” (Create custom quiz) készíthető a kiválasztott helyekből, és linkként kiadható.' : ''}</p>
            </>
          ) : <p className="small muted mt-s">Ehhez a körhöz nincs külön Seterra-kvíz – gyakorolj az alábbi önellenőrzéssel és a 🗺️ térképlinkekkel.</p>}
          {!kor.mas && atl.data && ATLAP[tk] && <p className="small mt-s">📘 <b>Atlasz</b> (OH, középiskolásoknak) – ehhez a térséghez: {ATLAP[tk].map((p, i) => { const l = atl.data.lapok.find(([s]) => s === p); return l ? <span key={p}>{i ? ' · ' : ''}{hasAtl ? <a href="#" onClick={(e) => { e.preventDefault(); setView({ p, g: '' }); }}>{p}. o. {l[1].charAt(0)}{l[1].slice(1).toLowerCase()}</a> : `${p}. o. ${l[1].charAt(0)}${l[1].slice(1).toLowerCase()}`}</span> : null; })}. Az írásbeli II. feladatlapjánál az atlasz használható – a nevek mellett a 📘 jelzi az oldalt és a keresőhálózat mezőjét.</p>}
          <div className="row gap wrap mt-s">
            <button className="btn btn-primary" disabled={!items.length} onClick={() => start(false)}>🧠 Önellenőrzés: 10 véletlen név</button>
            <button className="btn" onClick={() => start(true)} disabled={done === items.length}>Csak amit még nem tudok</button>
          </div>
        </section>
      )}

      {quiz && cur && (
        <section className="topo-quiz mt">
          <div className="small muted">{quiz.i + 1} / {quiz.list.length} · {cur.tm}</div>
          <h2 className="m0">{cur.t}</h2>
          <p className="muted">Hol van? Mutasd meg az atlaszban, és mondd el, mi köthető hozzá! Aztán nézd meg a választ.</p>
          {!quiz.show ? <button className="btn btn-primary" onClick={() => setQuiz({ ...quiz, show: true })}>Mutasd a választ</button> : (
            <>
              <p className="topo-ans">{cur.x}</p>
              {atlasRef(atl.data, cur.id) && (() => { const a = atlasRef(atl.data, cur.id); return <p className="small">📘 Az atlaszban: <b>{a.p}. oldal{a.g ? `, ${a.g} mező` : ''}</b> – {a.cim}{a.approx ? ' (a térképlapon keresd)' : ''} {hasAtl && <button className="btn btn-sm" onClick={() => setView({ ...a, name: cur.t })}>Megnyitom az atlaszban</button>}</p>; })()}
              <div className="row gap wrap">
                <a className="btn btn-sm" href={mapUrl(cur.t)} target="_blank" rel="noreferrer">🗺️ Megnézem a térképen</a>
                <button className="btn btn-sm btn-primary" onClick={() => { setKnown((k) => new Set(k).add(cur.id)); next(true); }}>✓ Tudtam</button>
                <button className="btn btn-sm" onClick={() => next(false)}>✗ Még gyakorolom</button>
              </div>
            </>
          )}
        </section>
      )}
      {quiz && !cur && (
        <section className="topo-quiz mt"><h2 className="m0">Kész! {quiz.ok} / {quiz.list.length} ment.</h2><div className="row gap mt-s"><button className="btn btn-primary" onClick={() => start(true)}>Újabb 10 (amit még nem tudok)</button><button className="btn" onClick={() => setQuiz(null)}>Vissza a listához</button></div></section>
      )}

      {groups.map(([tm, list]) => (
        <section key={tm} className="mt">
          <h3 className="topo-tm">{q ? `${list[0].tk} – ` : ''}{tm} <small className="muted">· {list.length}</small></h3>
          <div className="topo-grid">
            {list.map((x) => (
              <details key={x.id} className={`topo-item${known.has(x.id) ? ' ok' : ''}`}>
                <summary><label onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={known.has(x.id)} onChange={() => toggle(x.id)} title="Ezt már tudom" /></label><b>{x.t}</b><Atl a={atlasRef(atl.data, x.id)} open={openAtl ? (a) => openAtl({ ...a, name: x.t }) : null} /></summary>
                <p>{x.x}</p>
                {atlasRef(atl.data, x.id) && <p className="small muted">📘 Atlasz: {atlasRef(atl.data, x.id).all} – {atlasRef(atl.data, x.id).cim}</p>}
                <a className="small" href={mapUrl(x.t)} target="_blank" rel="noreferrer">🗺️ térképen</a>
              </details>
            ))}
          </div>
        </section>
      ))}
      {!items.length && <p className="muted mt">Nincs találat.</p>}
      {view && <AtlasViewer atl={atl.data} at={view} onClose={() => setView(null)} />}
      {hasAtl && <p className="small muted mt">{ATL_SRC}</p>}
    </div>
  );

  function next(ok) { hero?.answer?.(ok, 'topografia', 'topografia'); setQuiz((z) => ({ ...z, i: z.i + 1, show: false, ok: z.ok + (ok ? 1 : 0) })); }
}
