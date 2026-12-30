// Kézzel válogatott történelmi források (public/data/forrasok.json ← tools/forrasok) a leckékhez és az esszéfeladatokhoz.
// A fájl csak azonosítókat tárol; a források szövege és képe a Források gyűjteményből (sources tábla) töltődik be.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase.js';
import { loadEsszek, ESSAY_KINDS } from './data.js';
import { KIND, kindOf } from './sourceKinds.js';
import { publicUrl } from './upload.js';
import TopicSources from './TopicSources.jsx';

let map = null;
const loadMap = () => {
  if (!map) map = fetch(new URL('data/forrasok.json', document.baseURI)).then((r) => { if (!r.ok) throw new Error('forrasok'); return r.json(); }).catch((e) => { map = null; throw e; });
  return map;
};

let keys = null;
const loadKeys = () => {
  if (!keys) keys = fetch(new URL('data/forraskulcs.json', document.baseURI)).then((r) => { if (!r.ok) throw new Error('forraskulcs'); return r.json(); }).catch(() => { keys = null; return {}; });
  return keys;
};

async function loadPicked(kind, key) {
  const [m, k] = await Promise.all([loadMap(), loadKeys()]);
  const ids = m[kind]?.[key] || [];
  if (!ids.length) return { list: [], essays: [] };
  const { data, error } = await supabase.from('sources').select('id,title,intro,body,images,year_from,year_to,scope').in('id', ids);
  if (error) throw error;
  const by = new Map((data || []).map((s) => [s.id, s]));
  return { list: ids.map((i) => by.get(i)).filter(Boolean).map((s) => ({ ...s, title: m.cim?.[s.id] || s.title, key: k[s.id] || null })), essays: m.leckeEssze?.[key] || [] };
}

function usePicked(kind, key) {
  const [d, setD] = useState(null);
  useEffect(() => {
    let off = false;
    setD(null);
    loadPicked(kind, key).then((x) => { if (!off) setD(x); }, () => { if (!off) setD({ list: [], essays: [], error: true }); });
    return () => { off = true; };
  }, [kind, key]);
  return d;
}

function KeyText({ k }) {
  return <><div><b>Tényrögzítés:</b> {k[0]}</div><div><b>Megállapítás:</b> {k[1]}</div></>;
}

// egy forrás lenyitható kártyája; az n a sorszáma vagy F jele, a children a szöveg alá kerül
function PickedSource({ s, n, open, children }) {
  return (
    <details className="vf-card" open={open}>
      <summary><span className="vf-n">{n}</span> <span>{KIND[kindOf(s)][0]} <b>{s.title}</b></span></summary>
      {(s.images || []).map((im) => <img key={im.path} className="vf-img" src={publicUrl(im.path)} alt={im.caption || s.title} loading="lazy" />)}
      {s.body && <div className="vf-text" tabIndex={0}>{s.body}</div>}
      {children}
    </details>
  );
}

// ---------- Lecke „Források” füle ----------
export function LessonSources({ lessonKey, from, to, scope, title }) {
  const d = usePicked('leckek', lessonKey);
  const [more, setMore] = useState(false);
  const [ess, setEss] = useState([]);
  useEffect(() => {
    let off = false;
    setEss([]);
    if (d?.essays?.length) loadEsszek().then((l) => { if (!off) setEss(d.essays.map((i) => l.find((e) => e.id === i)).filter(Boolean)); }, () => {});
    return () => { off = true; };
  }, [d]);
  if (!d) return <p className="muted">Források betöltése…</p>;
  if (!d.list.length) return <TopicSources from={from} to={to} scope={scope} title={title} />;
  return (
    <div>
      <h3 className="m0">📜 Válogatott források ehhez a leckéhez</h3>
      <p className="small">Olvasd el a forrást, <b>rögzíts belőle egy tényt</b>, majd fogalmazz meg egy <b>megállapítást</b>: mit bizonyít, mivel függ össze? Ugyanezt kéri az érettségi is.</p>
      {d.list.map((s, i) => (
        <PickedSource key={s.id} s={s} n={`${i + 1}.`} open={i === 0}>
          <Link className="btn btn-sm" to={`/forrasok/${s.id}`}>✅ Feladat ehhez a forráshoz</Link>
        </PickedSource>
      ))}
      {ess.length > 0 && (
        <div className="vf-ess">
          <b>✍️ Írj esszét ezekből a forrásokból</b>
          <ul>{ess.map((e) => <li key={e.id}><Link to={`/esszemuhely/${e.id}`}>{e.title}</Link> <span className="muted small">({ESSAY_KINDS[e.kind]}, {e.level === 'emelt' ? 'emelt szint' : 'középszint'})</span></li>)}</ul>
        </div>
      )}
      {more ? <TopicSources from={from} to={to} scope={scope} title={title} /> : <p className="mt"><button type="button" className="btn" onClick={() => setMore(true)}>További források a korszakból</button></p>}
    </div>
  );
}

// ---------- Esszéfeladat eredeti forrásai ----------
function FactForm({ id, onInsert }) {
  const [t, setT] = useState('');
  const [m, setM] = useState('');
  const [ok, setOk] = useState(false);
  const sentence = (x) => { const y = x.trim(); return y && !/[.!?…”"]$/.test(y) ? `${y}.` : y; };
  return (
    <div className="vf-form">
      <label htmlFor={`vf-t-${id}`}>Tényrögzítés: mit állít vagy mutat a forrás?</label>
      <textarea id={`vf-t-${id}`} className="input" rows={2} value={t} onChange={(e) => { setT(e.target.value); setOk(false); }} placeholder="Pl. A törvény szerint…" />
      <label htmlFor={`vf-m-${id}`}>Megállapítás: mi következik belőle, mivel függ össze?</label>
      <textarea id={`vf-m-${id}`} className="input" rows={2} value={m} onChange={(e) => { setM(e.target.value); setOk(false); }} placeholder="Pl. Ez azért volt fontos, mert…" />
      <button type="button" className="btn btn-sm" disabled={!t.trim() || !m.trim()} onClick={() => { onInsert(`${sentence(t)} ${sentence(m)}`); setT(''); setM(''); setOk(true); }}>➕ Beillesztem az esszémbe</button>
      {ok && <span className="small" role="status"> ✔ Az esszéd végére került.</span>}
    </div>
  );
}

export function EssaySources({ essay, onInsert, hideKeys, vizsga }) {
  const d = usePicked('esszek', essay.id);
  if (!d) return <p className="muted">Források betöltése…</p>;
  if (d.error) return <p className="muted">A forrásokat most nem sikerült betölteni. Frissítsd az oldalt, vagy próbáld újra később.</p>;
  if (!d.list.length) return null;
  return (
    <section className="vf-wrap">
      <h3>📜 Történelmi források ({d.list.length})</h3>
      <p className="small muted">{vizsga ? 'Írás közben is megnyithatod őket. Forrásonként rögzíts egy tényt, és fűzz hozzá egy megállapítást.' : 'Korabeli szövegek, törvények, visszaemlékezések és történészi írások. Forrásonként rögzíts egy tényt, és fűzz hozzá egy megállapítást. A mintaesszé is ezekre épül, ugyanezekkel az F jelekkel.'}</p>
      {d.list.map((s, i) => (
        <PickedSource key={s.id} s={s} n={`F${i + 1}`}>
          {onInsert && <FactForm id={s.id} onInsert={onInsert} />}
          {s.key && !hideKeys && <details className="vf-key"><summary>Ellenőrzöm a javítókulccsal</summary><KeyText k={s.key} /></details>}
        </PickedSource>
      ))}
    </section>
  );
}

// a Javítókulcs fül forráshasználati listája
export function EssaySourceKeys({ essay }) {
  const d = usePicked('esszek', essay.id);
  if (!d) return <p className="muted">A források javítókulcsának betöltése…</p>;
  if (d.error) return <p className="muted">A források javítókulcsát most nem sikerült betölteni.</p>;
  const rows = d.list.map((s, i) => ({ s, label: `F${i + 1}` })).filter((x) => x.s.key);
  if (!rows.length) return null;
  return (
    <>
      <h3>Forráshasználat</h3>
      <p className="small muted">Forrásonként egy tény és egy hozzá kapcsolódó megállapítás várható. Más, a forrásból kiolvasható tény és helytálló következtetés is elfogadható. Nem kell minden forrást felhasználni.</p>
      <ul className="key-list">{rows.map(({ s, label }) => <li key={s.id}><span className="badge">{label}</span> <span className="muted small">{s.title}</span><KeyText k={s.key} /></li>)}</ul>
    </>
  );
}

// az esszé forrásainak javítókulcsa F-sorrendben ([tény, megállapítás] vagy null) – az Esszéműhely magyarázataihoz
export function useEssaySourceKeys(essay) {
  const d = usePicked('esszek', essay.id);
  return { ready: !!d, keys: (d?.list || []).map((s) => s.key), titles: (d?.list || []).map((s) => s.title) };
}
