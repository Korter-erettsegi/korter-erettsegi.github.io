// Cornell-jegyzet a feldolgozott fejezetből – további MI-hívás nélkül.
// Bal oszlop: kulcsszavak és kérdések (a felidézéshez), jobb oszlop: jegyzet, alul: összefoglalás.
// A diák átírhatja (a gépén megmarad), kinyomtathatja, vagy füzetbe másolható szövegként viheti.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ContentZoom } from '../PageZoom.jsx';
import { toast } from '../hero.jsx';
import { sentences } from '../pdfText.js';
import { Timeline, periodsOf, mindmapOf } from './NoteVisuals.jsx';
import MindMap from './MindMap.jsx';

const strip = (s) => String(s || '').replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim();
const firstSentence = (s) => { const t = strip(s); const m = t.match(/^(.{20,220}?[.!?])(\s|$)/); return m ? m[1] : t.slice(0, 220); };

// a feldolgozott fejezetből összeálló Cornell-jegyzet
export function buildCornell(ch, meta, secs) {
  const rows = [];
  // 1/a. a Mentor részletes Cornell-jegyzete (a PDF teljes szövegéből készült)
  if (ch.cornell?.rows?.length) {
    for (const r of ch.cornell.rows) rows.push({ cue: strip(r.cue), q: (r.q || []).map(strip).join('\n'), notes: (r.notes || []).map(strip).filter(Boolean) });
  } else if (secs?.length) {
    // 1/b. a PDF pontos szövegéből: minden cím egy sor, minden mondat egy pont
    for (const s of secs) {
      const notes = s.paras.flatMap((p) => (p.bullet ? [strip(p.t)] : sentences(p.t).map(strip))).filter(Boolean);
      if (!notes.length) continue;
      if (!s.h && rows.length) { rows[rows.length - 1].notes.push(...notes); continue; }
      rows.push({ cue: strip(s.h) || 'Bevezetés', q: 'Mondd el a lényegét 2–3 mondatban!', notes });
    }
  }
  const checks = (ch.steps || []).flatMap((s) => (s.check || []).map((q) => q.q)).filter(Boolean);
  const used = new Set();
  const words = (t) => new Set(strip(t).toLowerCase().split(/[^a-záéíóöőúüű0-9]+/).filter((w) => w.length > 4).map((w) => w.slice(0, 6)));
  // a sorhoz illő ellenőrző kérdés (közös kulcsszó alapján); ha nincs ilyen, felidéző feladat
  const qFor = (text) => {
    const W = words(text); let best = -1; let score = 0;
    checks.forEach((q, k) => { if (used.has(k)) return; let n = 0; words(q).forEach((w) => { if (W.has(w)) n += 1; }); if (n > score) { score = n; best = k; } });
    if (best >= 0) { used.add(best); return checks[best]; }
    return 'Mondd el a lényegét 2–3 mondatban!';
  };
  // 1. a vázlat fő pontjai: bal oldalon a cím + egy felidéző kérdés, jobb oldalon a vázlatpontok
  if (!rows.length) for (const o of ch.outline || []) {
    const pts = (o.points || []).map(strip).filter(Boolean);
    if (!pts.length) continue;
    rows.push({ cue: strip(o.h), q: qFor(`${o.h} ${pts.join(' ')}`), notes: pts });
  }
  // ha nincs vázlat, a lépésekből
  if (!rows.length) for (const s of ch.steps || []) rows.push({ cue: strip(s.title), q: (s.check || [])[0]?.q || '', notes: [firstSentence(s.text)] });
  // 2. évszámok
  const dates = (ch.dates || []).filter((d) => d.when && d.e);
  if (dates.length) rows.push({ cue: '📅 Évszámok', q: 'Mi történt ekkor?', notes: dates.map((d) => `**${strip(d.when)}** – ${strip(d.e)}`), kind: 'dates' });
  // 3. fogalmak
  const con = (ch.concepts || []).filter((c) => c.t);
  if (con.length) rows.push({ cue: '💡 Fogalmak', q: 'Mit jelent?', notes: con.map((c) => `**${strip(c.t)}**: ${strip(c.x)}`), kind: 'concepts' });
  // 4. személyek, helyek
  const ppl = (ch.people || []).filter((p) => p.n);
  if (ppl.length) rows.push({ cue: '👤 Személyek', q: 'Ki volt, mit tett?', notes: ppl.map((p) => `**${strip(p.n)}**: ${strip(p.x)}`), kind: 'people' });
  const pl = (ch.places || []).filter((p) => p.n);
  if (pl.length) rows.push({ cue: '📍 Helyszínek', q: 'Hol van, mi történt ott?', notes: pl.map((p) => `**${strip(p.n)}**: ${strip(p.x)}`), kind: 'places' });
  // 5. ok–okozat
  const cs = (ch.causes || []).filter((c) => c.cause && c.effect);
  if (cs.length) rows.push({ cue: '🔗 Ok és okozat', q: 'Miért? Mi lett a következménye?', notes: cs.map((c) => `${strip(c.cause)} → ${strip(c.effect)}`), kind: 'causes' });
  // összefoglalás: a fejezet rövid leírása + a fő okozati szál
  if (ch.cornell?.summary) return { rows, summary: strip(ch.cornell.summary) };
  const sum = [strip(meta?.summary), cs[0] ? `A legfontosabb összefüggés: ${strip(cs[0].cause)} → ${strip(cs[0].effect)}.` : ''].filter(Boolean).join(' ');
  return { rows, summary: sum || (ch.steps || []).slice(0, 2).map((s) => firstSentence(s.text)).join(' ') };
}

const md = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

export default function Cornell({ ch, meta, secs, title, storeKey }) {
  const base = useMemo(() => buildCornell(ch, meta, secs), [ch, meta, secs]);
  const key = `kortar-cornell2:${storeKey}`;
  const [mine, setMine] = useState(() => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } });
  const [edit, setEdit] = useState(false);
  const [hide, setHide] = useState(false); // felidézés: a jobb oszlop takarása
  const [show, setShow] = useState({}); // takarásnál egyenként felfedett sorok
  const [mode, setMode] = useState('teljes'); // teljes | rovid (füzetbe)
  const [fz, setFz] = useState(() => { try { return Number(localStorage.getItem('kortar-cornell-zoom')) || 1; } catch { return 1; } });
  const setZoom = (f) => { const v = Math.round(Math.min(2.2, Math.max(0.8, f)) * 10) / 10; setFz(v); try { localStorage.setItem('kortar-cornell-zoom', String(v)); } catch { /* nincs */ } };
  const data = mine || base;
  const sheet = useRef(null);
  const [zoom, setZoomOpen] = useState(false);
  useEffect(() => { setShow({}); }, [hide]);

  const save = (d) => { setMine(d); try { localStorage.setItem(key, JSON.stringify(d)); } catch { /* nincs tárhely */ } };
  const reset = () => { setMine(null); try { localStorage.removeItem(key); } catch { /* nincs tárhely */ } toast('Visszaállítottam a gép által készített jegyzetet.', 'ok'); };

  // füzetbe: rövid változat – soronként legfeljebb 4 pont, a meghatározások első tagmondata
  const notesOf = (r) => (mode === 'rovid' ? r.notes.slice(0, 4).map((n) => n.split(/[;.](\s|$)/)[0]) : r.notes);

  const plain = () => {
    const L = [`CORNELL-JEGYZET – ${title}`, ''];
    for (const r of data.rows) {
      L.push(`▌ ${r.cue}${r.q ? `  (${r.q.replace(/\n/g, ' · ')})` : ''}`);
      for (const n of notesOf(r)) L.push(`   • ${n.replace(/\*\*/g, '')}`);
      L.push('');
    }
    L.push('ÖSSZEFOGLALÁS:', data.summary);
    return L.join('\n');
  };
  const copy = async () => { try { await navigator.clipboard.writeText(plain()); toast('A jegyzet a vágólapon – beillesztheted bárhová.', 'ok'); } catch { toast('A másolás nem sikerült.', 'bad'); } };

  const upd = (i, field, val) => {
    const d = { ...data, rows: data.rows.map((r, k) => (k === i ? { ...r, [field]: field === 'notes' ? val.split('\n').map((x) => x.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean) : val } : r)) };
    save(d);
  };

  return (
    <div className="cornell-wrap">
      <div className="cornell-tools no-print">
        <div className="seg" role="group" aria-label="Változat">
          <button className={mode === 'teljes' ? 'on' : ''} onClick={() => setMode('teljes')}>Teljes</button>
          <button className={mode === 'rovid' ? 'on' : ''} onClick={() => setMode('rovid')}>✍️ Füzetbe (rövid)</button>
        </div>
        <button className={`btn btn-sm${hide ? ' btn-primary' : ''}`} onClick={() => setHide((h) => !h)} title="Takard le a jegyzetet, és a bal oldali kérdések alapján mondd fel!">{hide ? '👁️ Felfedés' : '🙈 Kikérdezés (takarás)'}</button>
        <button className="btn btn-sm" onClick={() => setEdit((e) => !e)}>{edit ? '✅ Kész' : '✏️ Átírom'}</button>
        <button className="btn btn-sm" onClick={() => { document.body.classList.add('printing-cornell'); setTimeout(() => { window.print(); document.body.classList.remove('printing-cornell'); }, 50); }}>🖨️ Nyomtatás</button>
        <button className="btn btn-sm" onClick={copy}>📋 Másolás</button>
        <span className="cn-zoom" role="group" aria-label="Betűméret">
          <button className="btn btn-sm" onClick={() => setZoom(fz - 0.1)} aria-label="Kisebb betű" disabled={fz <= 0.8}>A−</button>
          <span className="small">{Math.round(fz * 100)}%</span>
          <button className="btn btn-sm" onClick={() => setZoom(fz + 0.1)} aria-label="Nagyobb betű" disabled={fz >= 2.2}>A＋</button>
        </span>
        <button className="btn btn-sm" onClick={() => setZoomOpen(true)} title="Nagyító: mozgasd és nagyítsd ki a jegyzet bármely részét">🔍 Nagyító</button>
        {mine && <button className="btn btn-sm" onClick={reset}>↺ Eredeti</button>}
      </div>
      <p className="small muted no-print">
        A Cornell-módszer: a <b>jobb oldalra</b> jegyzetelsz, a <b>bal oldalra</b> kulcsszavakat és kérdéseket írsz, <b>alul</b> 2–3 mondatban összefoglalod.
        Tanuláskor takard le a jobb oldalt, és a bal oszlop alapján mondd fel. A „Füzetbe” változat rövidebb, hogy kézzel könnyen le tudd írni.
      </p>
      {zoom && <ContentZoom node={sheet.current} onClose={() => setZoomOpen(false)} />}
      <div className="cornell-print" ref={sheet}>
      <Timeline periods={periodsOf(ch, meta)} />
      <div className="cornell" style={fz !== 1 ? { fontSize: `${fz}em` } : undefined}>
        <div className="cornell-head"><b>{title}</b><span>Név: ………………… · Dátum: ………………</span></div>
        <div className="cornell-colhead"><span>Kulcsszavak, kérdések</span><span>Jegyzet</span></div>
        {data.rows.map((r, i) => (
          <div key={i} className="cornell-row">
            <div className="cornell-cue">
              {edit ? <textarea value={r.cue} onChange={(e) => upd(i, 'cue', e.target.value)} rows={2} /> : <b>{r.cue}</b>}
              {edit ? <textarea value={r.q} onChange={(e) => upd(i, 'q', e.target.value)} rows={2} placeholder="Kérdés…" /> : r.q && r.q.split('\n').filter(Boolean).map((q, k) => <span key={k} className="cornell-q">❓ {q}</span>)}
            </div>
            <div className={`cornell-notes${hide && !show[i] ? ' covered' : ''}`} onClick={() => hide && setShow((s) => ({ ...s, [i]: true }))}>
              {hide && !show[i] && <span className="cornell-cover no-print">Mondd fel! – kattints a felfedéshez</span>}
              {edit
                ? <textarea value={r.notes.join('\n')} onChange={(e) => upd(i, 'notes', e.target.value)} rows={Math.min(14, r.notes.length + 1)} />
                : <ul>{notesOf(r).map((n, k) => <li key={k} dangerouslySetInnerHTML={{ __html: md(n) }} />)}</ul>}
            </div>
          </div>
        ))}
        <div className="cornell-sum">
          <b>Összefoglalás</b>
          {edit ? <textarea value={data.summary} onChange={(e) => save({ ...data, summary: e.target.value })} rows={3} /> : <p>{data.summary}</p>}
          <p className="small muted no-print">Írd le saját szavaiddal is 2–3 mondatban – így marad meg igazán!</p>
        </div>
      </div>
      <MindMap map={mindmapOf(ch, meta)} storeKey={storeKey} />
      </div>
    </div>
  );
}
