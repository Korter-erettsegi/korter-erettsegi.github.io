// Szóbeli tétel teljes kidolgozása: jegyzetfülek (gondolattérkép, vázlat + időszalag, Cornell, ellenőrzés)
// és a tanári tömeges kidolgozó (webes ellenőrzés + 12 perces mintafelelet).
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { askAI } from '../ai.js';
import { toast } from '../hero.jsx';
import MindMap from './MindMap.jsx';
import Cornell from './Cornell.jsx';
import { Timeline } from './NoteVisuals.jsx';

// a szóbeli tétel adatai a tananyag-fejezetek formájában, hogy ugyanazok az elemek használhatók legyenek
export function topicAsChapter(topic) {
  const d = topic.data || {}; const f = d.full || {};
  return {
    title: topic.title,
    outline: f.outline || [],
    periods: f.periods || [],
    mindmap: f.mindmap || null,
    cornell: f.cornell || null,
    cornellV: f.cornellV || null,
    dates: (d.dates || []).map((x) => ({ when: x.n, e: x.x, year: Number(String(x.n).match(/-?\d{1,4}/)?.[0]) })),
    concepts: (d.concepts || []).map((x) => ({ t: x.n, x: x.x })),
    people: d.people || [], places: d.places || [], causes: [], steps: [],
  };
}

// ha a tételnek még nincs teljes kidolgozása, a Mentor most elkészíti (egyszer; utána mindenkinek azonnal betölt)
const running = {};
export function NotReady({ topic, onChange }) {
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const start = async () => {
    if (!topic?.id) return;
    setErr(''); setBusy(true);
    if (!running[topic.id]) {
      running[topic.id] = (async () => {
        for (let k = 0; k < 8; k += 1) {
          const r = await askAI({ action: 'oral_ensure', topic_id: topic.id });
          if (r.done) return r;
          if (r.busy) { setMsg('A Mentor már dolgozik ezen a tételen – mindjárt kész…'); await new Promise((ok) => setTimeout(ok, 20000)); continue; }
          if (r.step === 'research') setMsg('2/2 · A 12 perces felelet, a gondolattérkép, a vázlat és a Cornell-jegyzet készül…');
        }
        throw new Error('A kidolgozás most nem készült el, próbáld újra később.');
      })().finally(() => { delete running[topic.id]; });
    }
    setMsg((m) => m || `1/2 · A Mentor ellenőrzi a tényeket${topic.subject === 'foldrajz' ? ' a középiskolai földrajz tankönyvekből és megbízható forrásokból' : ' megbízható forrásokból'}…`);
    try {
      const r = await running[topic.id];
      if (r?.words || !topic.data?.full?.v) { toast('A tétel kidolgozása elkészült ✓', 'ok'); onChange?.(); }
      else setErr('Ennél a tételnél ez a rész nem készült el. A tanár a Tanári beállításoknál újra kidolgoztathatja.');
    }
    catch (e) { setErr(e.message); }
    setBusy(false);
  };
  useEffect(() => { start(); }, [topic?.id]);
  return (
    <div className="study-loading-box">
      {busy && <div className="study-loading"><span className="spinner" /> {msg || 'A Mentor kidolgozza a tételt…'} (először 1–3 perc, utána mindenkinek azonnal betölt)</div>}
      {err && <p className="error">{err} <button className="btn btn-sm" onClick={start}>↻ Újra</button></p>}
    </div>
  );
}

export function TopicMap({ topic, isTeacher, onChange }) {
  const f = topic.data?.full;
  if (!f?.mindmap) return <NotReady topic={topic} onChange={onChange} />;
  return <MindMap map={f.mindmap} storeKey={`oral:${topic.id}`} />;
}

export function TopicOutline({ topic, isTeacher, onChange }) {
  const f = topic.data?.full;
  if (!f?.outline?.length) return <NotReady topic={topic} onChange={onChange} />;
  return (
    <div>
      {f.periods?.length > 1 && <Timeline periods={f.periods} />}
      <div className="study-outline">
        {f.outline.map((o, k) => (
          <details key={k} open><summary>{o.h}</summary><ul>{(o.points || []).map((p, j) => <li key={j}>{String(p).replace(/\*\*/g, '')}</li>)}</ul></details>
        ))}
      </div>
    </div>
  );
}

export function TopicCornell({ topic, isTeacher, onChange }) {
  if (!topic.data?.full?.cornell) return <NotReady topic={topic} onChange={onChange} />;
  return <Cornell ch={topicAsChapter(topic)} meta={null} title={topic.title} storeKey={`oral:${topic.id}`} subject={topic.subject || 'tortenelem'} />;
}

export function TopicCheck({ topic, isTeacher, onChange }) {
  const d = topic.data || {}; const f = d.full; const r = d.research;
  if (!f && !r) return <NotReady topic={topic} onChange={onChange} />;
  return (
    <div className="oral-check">
      <p className="small muted">{f?.by ? 'A kidolgozás a tétel eredeti anyagára, a felelet-értékelő szempontjaira, a középiskolai OH-tankönyvekre és a tételhez feltöltött forrásokra épül.' : 'A kidolgozás a tétel eredeti anyagára, a felelet-értékelő szempontjaira és webes ellenőrzésre épül. Az alábbi állításokat a rendszer külön ellenőrizte; a források listája alább.'}
        {f?.words ? ` A mintafelelet ${f.words} szó, ez kb. ${Math.round(f.words / 120)} perc beszéd.` : ''}</p>
      {f?.factcheck?.length > 0 && (
        <>
          <h3>✅ Ellenőrzött állítások</h3>
          <ul className="fc-list">{f.factcheck.map((x, k) => <li key={k} className={x.ok ? 'ok' : 'fix'}><b>{x.ok ? '✔' : '✎'} {x.claim}</b>{x.note ? <span> – {x.note}</span> : null}</li>)}</ul>
        </>
      )}
      {r?.sources?.length > 0 && (
        <>
          <h3>📚 Felhasznált források</h3>
          <ol className="fc-src">{r.sources.map((s, k) => <li key={k}><a href={s.uri} target="_blank" rel="noreferrer">{s.title || s.uri}</a></li>)}</ol>
          <p className="small muted">A hivatkozások a keresőszolgáltatás átirányító címei; megnyitva az eredeti oldalra visznek.</p>
        </>
      )}
      {isTeacher && r?.notes && <details className="mt"><summary>🔎 Kutatási jegyzet (csak a tanár látja)</summary><pre className="fc-notes">{r.notes}</pre></details>}
    </div>
  );
}

// ---------- tanári tömeges kidolgozó ----------
const numOf = (t) => Number(String(t).match(/(\d+)\s*\.?\s*tétel/i)?.[1] || String(t).match(/\d+/)?.[0] || 0);

export function FullBatch({ topics, subject, mats, onChange }) {
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState([]);
  const [stop, setStop] = useState(false);
  const mine = topics.filter((t) => (t.subject || 'tortenelem') === subject).sort((a, b) => a.idx - b.idx);
  const done = mine.filter((t) => t.data?.full?.v);
  // a „Szóbeli érettségi – …” mappa tételfájljai, amelyekből még nincs tétel
  const folder = subject === 'foldrajz' ? 'Szóbeli érettségi – Földrajz' : 'Szóbeli érettségi – Történelem';
  const linked = new Set(topics.map((t) => t.material_id).filter(Boolean));
  const haveN = new Set(mine.map((t) => t.idx));
  // egy sorszámból csak egy tétel lesz (a duplán feltöltött fájl kimarad)
  const missing = (mats || []).filter((m) => m.folder === folder && m.subject === subject && !linked.has(m.id) && /t[ée]tel/i.test(m.title))
    .filter((m) => { const n = numOf(m.title); if (!n || haveN.has(n)) return false; haveN.add(n); return true; });
  const say = (s) => setLog((l) => [...l.slice(-40), s]);

  const importMissing = async () => {
    setBusy(true); setLog([]);
    for (const m of missing.sort((a, b) => numOf(a.title) - numOf(b.title))) {
      say(`📥 ${m.title} beolvasása…`);
      try { await askAI({ action: 'oral_topic', material_id: m.id, title: m.title, idx: numOf(m.title), subject }); say(`✔ ${m.title} kész`); }
      catch (e) { say(`✖ ${m.title}: ${e.message}`); }
    }
    setBusy(false); onChange();
  };

  const run = async (list) => {
    setBusy(true); setStop(false); setLog([]);
    let n = 0;
    for (const t of list) {
      if (window.__oralStop) break;
      n += 1;
      try {
        say(`🔎 ${n}/${list.length} · ${t.idx}. tétel: tények ellenőrzése a weben…`);
        await askAI({ action: 'oral_research', topic_id: t.id });
        say(`✍️ ${n}/${list.length} · ${t.idx}. tétel: 12 perces felelet és jegyzetek…`);
        const r = await askAI({ action: 'oral_full', topic_id: t.id });
        say(`✔ ${t.idx}. tétel kész (${r.words} szó, ${r.sections} szakasz)`);
      } catch (e) { say(`✖ ${t.idx}. tétel: ${e.message}`); if (/keret/i.test(e.message)) break; }
    }
    window.__oralStop = false;
    setBusy(false); onChange();
  };

  return (
    <div className="oral-batch">
      <h3>📚 Teljes kidolgozás – 12 perces felelet, ellenőrzéssel</h3>
      <p className="small muted">
        Minden tételnél két lépés: 1) a Mentor a weben ellenőrzi a tényeket megbízható forrásokból (szakkönyvek, tankönyvek, szakfolyóiratok, KSH stb.), és megjelöli a meglévő kidolgozás hibáit;
        2) a tétel saját anyagából, a felelet-értékelő szempontjaiból és az ellenőrzésből elkészül a kb. 12 perces mintafelelet, a gondolattérkép, a vázlat és időszalag, a Cornell-jegyzet és az ellenőrzött állítások listája.
        Tételenként kb. 1–2 perc, és 2 MI-kérést használ. A régi kidolgozás megmarad (visszaállítható).
      </p>
      {missing.length > 0 && (
        <p className="notice">📥 A „{folder}” mappában {missing.length} tételfájl van, amelyből még nincs tétel. <button className="btn btn-sm" disabled={busy} onClick={importMissing}>Beolvasom őket</button></p>
      )}
      <p><b>{done.length}/{mine.length}</b> tétel teljesen kidolgozva.</p>
      <div className="row gap wrap">
        <button className="btn btn-primary" disabled={busy || done.length === mine.length} onClick={() => run(mine.filter((t) => !t.data?.full?.v))}>▶ A hiányzók kidolgozása ({mine.length - done.length})</button>
        <button className="btn" disabled={busy || !mine.length} onClick={() => { if (window.confirm(`Mind a ${mine.length} tételt újra kidolgozzam? (${mine.length * 2} MI-kérés)`)) run(mine); }}>↻ Mind újra</button>
        {busy && <button className="btn" onClick={() => { window.__oralStop = true; setStop(true); toast('A mostani tétel után megáll.', 'ok'); }} disabled={stop}>⏸ Megállítás</button>}
      </div>
      <div className="oral-batch-list">
        {mine.map((t) => (
          <span key={t.id} className={`ob ${t.data?.full?.v ? 'ok' : ''}`} title={t.title}>
            {t.idx}. {t.data?.full?.v ? `✔ ${t.data.full.words} szó` : '–'}
            {!busy && <button className="link" onClick={() => run([t])} title="Ennek a tételnek a kidolgozása">↻</button>}
          </span>
        ))}
      </div>
      {log.length > 0 && <pre className="oral-log">{log.join('\n')}</pre>}
    </div>
  );
}
