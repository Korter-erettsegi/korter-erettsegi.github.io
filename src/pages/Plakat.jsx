// Illusztrált tanulóplakát (tabló): pergamen háttér, számozott dobozok kiemelt kulcsszavakkal, akvarell rajzok,
// idővonal és összegzés. A szöveget a Mentor írja (poster), a rajzokat egy ingyenes képgeneráló (Pollinations) készíti
// felirat nélkül – így a magyar szöveg mindig hibátlan. A tanár elmentheti: ezután a diákok azonnal a kész plakátot látják.
import { useEffect, useRef, useState } from 'react';
import FullscreenBox from '../FullscreenBox.jsx';
import { supabase } from '../supabase.js';
import { askAI } from '../ai.js';
import { toast } from '../hero.jsx';
import { publicUrl } from '../upload.js';

export const POSTER_STYLE = 'hand-drawn ink and watercolor illustration, vintage educational textbook plate, warm sepia ochre and earthy muted colors, fine pen hatching, highly detailed, centered single subject isolated on plain cream parchment background, soft faded edges, no text, no letters, no words, no labels, no numbers, no frame, no border';
const MAP_STYLE = 'antique hand-drawn map, aged parchment, watercolor washes, ink coastlines and rivers, small mountains drawn as hatching, dotted route lines with arrows, no text, no letters, no words, no labels, no frame';
const GAP = 46000; // az ingyenes képgeneráló egyszerre egy képet rajzol, 45 másodpercenként
const KEYS = ['hl', 'hr', 'b0', 'b1', 'b2', 'b3'];
const imgUrl = (prompt, seed, w, h) => `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.slice(0, 950))}?width=${w}&height=${h}&seed=${seed}&nologo=true&model=flux`;

// a plakát rajzainak leírása (kulcs → [prompt, szélesség, magasság])
export function posterPrompts(p, era = '') {
  const e = era ? `, ${era}` : '';
  const out = { hl: [`${p.header_left}${e}. ${POSTER_STYLE}`, 640, 512], hr: [`${p.header_right}${e}. ${POSTER_STYLE}`, 640, 512] };
  (p.boxes || []).forEach((b, i) => { out[`b${i}`] = [`${b.img}${e}. ${b.map ? MAP_STYLE : POSTER_STYLE}`, b.map ? 768 : 512, b.map ? 512 : 512]; });
  return out;
}
const seedOf = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7);

const store = (mat, idx) => `plakat/${mat}_${idx}`;
export async function loadSaved(mat, idx) {
  try {
    const r = await fetch(`${publicUrl(`${store(mat, idx)}.json`)}?t=${Date.now()}`);
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

// a Mentornak átadott vázlat a fejezet kidolgozásából
export function posterNotes(ch) {
  return [
    ...(ch.outline || []).map((o) => `${o.h}: ${(o.points || []).join('; ')}`),
    `Évszámok: ${(ch.dates || []).map((x) => `${x.when} ${x.e}`).join('; ')}`,
    `Személyek: ${(ch.people || []).map((p) => `${p.n} (${p.x})`).join('; ')}`,
    `Helyek: ${(ch.places || []).map((p) => `${p.n} (${p.x})`).join('; ')}`,
    `Fogalmak: ${(ch.concepts || []).map((c) => `${c.t}: ${c.x}`).join('; ')}`,
  ].join('\n');
}
export const eraOf = (meta = {}, subject) => (subject === 'foldrajz' || meta.from == null || (!meta.from && !meta.to) ? ''
  : `historical period around ${meta.from < 0 ? `${-meta.from} BC` : `AD ${meta.from}`}`);

// egy kép letöltése a generátortól (foglaltság esetén vár és újrapróbál)
async function fetchImage(url, tries = 5, onWait) {
  for (let k = 0; k < tries; k += 1) {
    try {
      const r = await fetch(`${url}&r=${k}`);
      if (r.ok && (r.headers.get('content-type') || '').startsWith('image/')) return await r.blob();
    } catch { /* újra */ }
    onWait?.(k + 1);
    await new Promise((res) => setTimeout(res, GAP));
  }
  throw new Error('A képgeneráló most nem válaszol.');
}

// Plakát teljes elkészítése és mentése (a tanári „összes fejezet” gombhoz is)
export async function buildAndSave({ mat, idx, title, subject, ch, meta, onStep }) {
  onStep?.('szöveg');
  const p = await askAI({ action: 'poster', title, subject, notes: posterNotes(ch) });
  const prompts = posterPrompts(p, eraOf(meta, subject));
  const images = {};
  const keys = KEYS.filter((k) => prompts[k]);
  for (const [i, k] of keys.entries()) {
    onStep?.(`rajz ${i + 1}/${keys.length}`);
    const [pr, w, h] = prompts[k];
    const blob = await fetchImage(imgUrl(pr, seedOf(`${title}${k}`), w, h));
    const path = `${store(mat, idx)}/${k}.jpg`;
    const { error } = await supabase.storage.from('tananyag').upload(path, blob, { upsert: true, contentType: blob.type || 'image/jpeg' });
    if (error) throw error;
    images[k] = `${publicUrl(path)}?v=${Date.now()}`;
    if (i < keys.length - 1) await new Promise((res) => setTimeout(res, GAP));
  }
  const data = { v: 1, title, subject, poster: p, images, saved: new Date().toISOString() };
  const { error } = await supabase.storage.from('tananyag').upload(`${store(mat, idx)}.json`, new Blob([JSON.stringify(data)], { type: 'application/json' }), { upsert: true, contentType: 'application/json' });
  if (error) throw error;
  return data;
}

// ---------- megjelenítés ----------
function Pic({ src, alt, cls = '', ico }) {
  const [ok, setOk] = useState(false);
  return (
    <div className={`pp-pic ${cls}`}>
      {src && <img src={src} alt={alt} crossOrigin="anonymous" onLoad={() => setOk(true)} style={ok ? undefined : { opacity: 0 }} />}
      {!ok && <span className="pp-ph">{src ? <span className="spinner" /> : ico || '🖌️'}</span>}
    </div>
  );
}

export function PosterView({ p, images = {}, geo }) {
  const boxes = p.boxes || [];
  return (
    <div className={`pp ${geo ? 'pp-geo' : ''}`} id="pp-page">
      <header className="pp-head">
        <Pic src={images.hl} alt="" cls="pp-hl" />
        <div className="pp-titles">
          <h2><span>{p.title}</span>{p.title2 && <span className="pp-t2">{p.title2}</span>}</h2>
          {p.subtitle && <p>{p.subtitle}</p>}
        </div>
        <Pic src={images.hr} alt="" cls="pp-hr" />
      </header>
      <div className="pp-grid">
        {boxes.map((b, i) => (
          <section key={i} className={`pp-box ${b.map ? 'pp-map' : ''} ${i % 2 ? 'pp-r' : 'pp-l'}`}>
            <h3><span className="pp-num">{i + 1}</span>{b.h.toUpperCase()}{b.years && <em> ({b.years})</em>}</h3>
            <div className="pp-body">
              <ul>{b.items.map((it, j) => <li key={j}><b>{it.b}</b>{it.t ? `: ${it.t}` : ''}</li>)}</ul>
              <Pic src={images[`b${i}`]} alt={b.h} cls={b.map ? 'pp-mappic' : ''} />
            </div>
          </section>
        ))}
        {p.key?.length > 0 && (
          <section className="pp-box pp-key">
            <h3><span className="pp-num">{boxes.length + 1}</span>{(p.key_title || (geo ? 'Fontos fogalmak és helyek' : 'Fontos személyek és fogalmak')).toUpperCase()}</h3>
            <ul>{p.key.map((it, j) => <li key={j}><b>{it.b}</b> – {it.t}</li>)}</ul>
          </section>
        )}
      </div>
      {p.timeline?.length > 0 && (
        <div className="pp-tl">
          <b className="pp-tl-l">IDŐVONAL:</b>
          <div className="pp-tl-row">{p.timeline.map((x, i) => <div key={i}><strong>{x.when}</strong><small>{x.label}</small></div>)}</div>
        </div>
      )}
      {p.conclusion && <footer className="pp-foot">{p.conclusion}</footer>}
    </div>
  );
}

export default function Plakat({ ch, meta, title, mat, idx, subject, isTeacher }) {
  const geo = subject === 'foldrajz';
  const [saved, setSaved] = useState(undefined); // undefined = töltés, null = nincs
  const [p, setP] = useState(null);
  const [images, setImages] = useState({});
  const [busy, setBusy] = useState('');
  const run = useRef(0);

  useEffect(() => {
    let live = true;
    setSaved(undefined); setP(null); setImages({});
    loadSaved(mat, idx).then((s) => { if (!live) return; setSaved(s); if (s) { setP(s.poster); setImages(s.images || {}); } });
    return () => { live = false; run.current += 1; };
  }, [mat, idx]);

  // új plakát: szöveg a Mentortól, aztán a rajzok egymás után (csak megjelenítés, mentés nélkül)
  const make = async () => {
    const my = ++run.current;
    setBusy('A Mentor megírja a plakát szövegét…'); setImages({});
    try {
      const np = await askAI({ action: 'poster', title, subject, notes: posterNotes(ch) });
      if (my !== run.current) return;
      setP(np);
      const prompts = posterPrompts(np, eraOf(meta, subject));
      const keys = KEYS.filter((k) => prompts[k]);
      for (const [i, k] of keys.entries()) {
        if (my !== run.current) return;
        setBusy(`Rajzok készítése: ${i + 1}/${keys.length} (képenként kb. 45 mp – az ingyenes generátor egyszerre egyet rajzol)`);
        const [pr, w, h] = prompts[k];
        try {
          const blob = await fetchImage(imgUrl(pr, seedOf(`${title}${k}`), w, h));
          if (my !== run.current) return;
          setImages((x) => ({ ...x, [k]: URL.createObjectURL(blob), [`_${k}`]: blob }));
        } catch { /* ez a kép kimarad, a többi megy tovább */ }
        if (i < keys.length - 1) await new Promise((res) => setTimeout(res, GAP));
      }
      setBusy('');
    } catch (e) { toast(e.message, 'bad'); setBusy(''); }
  };

  // a kész plakát mentése a tárhelyre – utána a diákok is ezt látják
  const save = async () => {
    setBusy('Mentés…');
    try {
      const out = {};
      for (const k of KEYS) {
        const blob = images[`_${k}`];
        if (blob) {
          const path = `${store(mat, idx)}/${k}.jpg`;
          const { error } = await supabase.storage.from('tananyag').upload(path, blob, { upsert: true, contentType: blob.type || 'image/jpeg' });
          if (error) throw error;
          out[k] = `${publicUrl(path)}?v=${Date.now()}`;
        } else if (images[k] && !String(images[k]).startsWith('blob:')) out[k] = images[k];
      }
      const data = { v: 1, title, subject, poster: p, images: out, saved: new Date().toISOString() };
      const { error } = await supabase.storage.from('tananyag').upload(`${store(mat, idx)}.json`, new Blob([JSON.stringify(data)], { type: 'application/json' }), { upsert: true, contentType: 'application/json' });
      if (error) throw error;
      setSaved(data); setImages(out);
      toast('Plakát elmentve – a diákok is ezt látják.', 'ok');
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };

  const png = async () => {
    const el = document.getElementById('pp-page'); if (!el) return;
    setBusy('Kép készítése…');
    try {
      const { toPng } = await import('html-to-image');
      const url = await toPng(el, { pixelRatio: 2, cacheBust: true, backgroundColor: '#f3e7cc' });
      const a = document.createElement('a'); a.href = url; a.download = `${title.replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 60) || 'plakat'}.png`; a.click();
    } catch (e) { toast(`Nem sikerült: ${e.message}`, 'bad'); } finally { setBusy(''); }
  };

  const generating = busy && !/Mentés|Kép készítése/.test(busy);
  const missing = p ? KEYS.filter((k) => posterPrompts(p)[k] && !images[k]).length : 0;
  return (
    <div className="pp-wrap">
      <div className="pp-bar no-print">
        {saved === undefined && <span className="muted small">Betöltés…</span>}
        {saved === null && !p && !busy && <button className="btn btn-primary" onClick={make}>🎨 Illusztrált plakát készítése</button>}
        {p && !busy && <button className="btn" onClick={make} title="Új szöveg és új rajzok">🔄 Újragenerálás</button>}
        {p && isTeacher && !busy && (!saved || Object.keys(images).some((k) => k.startsWith('_'))) && <button className="btn btn-primary" onClick={save}>💾 Mentés mindenkinek{missing ? ` (${missing} rajz hiányzik)` : ''}</button>}
        {p && !busy && <button className="btn" onClick={png}>🖼️ Mentés képként (PNG)</button>}
        {p && !busy && <button className="btn" onClick={() => window.print()}>🖨️ Nyomtatás / PDF</button>}
        {saved && <span className="small muted">✓ Mentett plakát ({new Date(saved.saved).toLocaleDateString('hu-HU')})</span>}
        {busy && <span className="small"><span className="spinner" /> {busy}</span>}
        {generating && <button className="btn btn-sm btn-ghost" onClick={() => { run.current += 1; setBusy(''); }}>Leállítás</button>}
      </div>
      {!p && saved === null && !busy && (
        <p className="muted small no-print">A Mentor a fejezet kidolgozásából megírja a plakát szövegét (cím, 4 számozott doboz kiemelt kulcsszavakkal, {geo ? 'fogalmak és helyek' : 'személyek és fogalmak'}, idővonal, összegzés), az ingyenes képgeneráló pedig 6 akvarell rajzot készít hozzá felirat nélkül. A rajzok kb. 4–5 perc alatt készülnek el.{isTeacher ? ' Ha elmented, a diákok azonnal a kész plakátot látják.' : ''}</p>
      )}
      {p && <FullscreenBox className="fs-poster"><PosterView p={p} images={images} geo={geo} /></FullscreenBox>}
    </div>
  );
}
