import { lapCim } from '../fajlJegy.js';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { askAI } from '../ai.js';
import { materialStructure, chapterSections, subSections, structureFromLines } from '../pdfText.js';
import { lessonsFromMaterials } from '../altemak.js';
import { normalize } from '../data.js';
import { reqsForText } from '../reqHighlight.js';
import { readyIndex } from '../readyCornell.js';

// Tanári panel: a Cornell-jegyzetek előzetes elkészítése minden leckéhez és szóbeli tételhez,
// hogy a diáknak ne kelljen lekérnie. Történelem: a feltöltött tananyag (PDF) + a középiskolai OH-tankönyv oldalai;
// földrajz: a tankönyvi lecke + az OH emelt szintű földrajz érettségi gyűjtemény illő része.
// Amit egyszer elkészített (v3), azt nem csinálja újra; megszakítás után folytatható.
const V = 3;
const numOf = (t) => Number(String(t).match(/(\d+)\s*\.?\s*tétel/i)?.[1] || String(t).match(/\d+/)?.[0] || 0);
const sleep = (ms, stop) => new Promise((ok) => { const t0 = Date.now(); const iv = setInterval(() => { if (stop?.current || Date.now() - t0 >= ms) { clearInterval(iv); ok(); } }, 500); });
// a szerver nyers hibaüzenetei érthetően
const friendly = (m) => (/non-2xx|546|Failed to fetch|timeout|túlterhelt/i.test(m || '') ? 'Az MI most túlterhelt vagy lassú.' : /kerete|quota/i.test(m || '') ? 'Elfogyott az MI napi kerete – holnap folytasd.' : m);
const secsText = (secs) => (secs || []).map((x) => `${x.h ? `## ${x.h}\n` : ''}${x.paras.map((p) => (p.bullet ? `- ${p.t}` : p.t)).join('\n')}`).join('\n\n');
const stems = (t) => new Set(String(t || '').toLowerCase().split(/[^a-záéíóöőúüű0-9]+/).filter((w) => w.length >= 5).map((w) => w.slice(0, 6)));

// altéma (pl. F03_2) → az OH földrajz gyűjtemény sorszáma (01–12)
const gyNum = (sub) => {
  const m = String(sub || '').match(/^F(\d\d)_(\d+)/); if (!m) return null;
  const n = Number(m[1]);
  const k = n < 3 ? n : n === 3 ? 2 + Number(m[2]) : n + 2;
  return k >= 1 && k <= 12 ? String(k).padStart(2, '0') : null;
};

export default function CornellPrepAdmin() {
  const [st, setSt] = useState(null);
  const [run, setRun] = useState(null);
  const [log, setLog] = useState([]);
  const stop = useRef(false);
  const say = (t) => setLog((l) => [t, ...l].slice(0, 60));

  const load = async () => {
    const [{ data: mats }, { data: digs }, { data: chs }, { data: orals }] = await Promise.all([
      supabase.from('materials').select('id,title,subject,level,folder,status').eq('status', 'published'),
      supabase.from('material_digests').select('material_id,data'),
      supabase.from('material_chapters').select('material_id,idx,v:data->cornellV'),
      supabase.from('oral_topics').select('id,idx,title,subject,material_id,v:data->full->cornellV,has:data->full->outline'),
    ]);
    const { data: oralMats } = await supabase.from('materials').select('id,title,subject,folder').in('folder', ['Szóbeli érettségi – Történelem', 'Szóbeli érettségi – Földrajz']);
    const dmap = Object.fromEntries((digs || []).map((d) => [d.material_id, d.data]));
    const list = (mats || []).filter((m) => dmap[m.id] && !/^szóbeli/i.test(m.folder || '') && m.folder !== 'Illusztrált tanulólapok' && m.folder !== 'Archív').map((m) => ({ ...m, digest: dmap[m.id] }));
    // általános iskola (5–8.): fejezetenként egy lecke, a saját tankönyvéből
    const alt = list.filter((m) => m.level === 'alt').flatMap((m) => (m.digest.chapters || []).map((c, i) => ({
      key: `${m.id}:${i}`, mid: m.id, idx: i, num: '', label: `${m.title.replace(/\s*[–(].*$/, '')} – ${c.title || ''}`, subject: m.subject === 'foldrajz' ? 'foldrajz' : 'tortenelem', alt: true, subs: [],
    })));
    const lessons = [...lessonsFromMaterials(list), ...alt];
    const done = new Set((chs || []).filter((c) => Number(c.v) >= V).map((c) => `${c.material_id}:${c.idx}`));
    for (const k of await readyIndex()) done.add(k); // előre megírt jegyzet: ehhez nem kell MI
    const gy = (mats || []).filter((m) => /^OH Foldrajz gyujtemeny \d\d/i.test(m.title)).map((m) => ({ id: m.id, n: m.title.match(/(\d\d)/)[1] }));
    const oral = (orals || []).filter((o) => o.has);
    // szóbeli tételfájlok, amelyekből még nincs tétel (ugyanabból a sorszámból csak egy; a duplikált feltöltés kimarad)
    const subjOf = (m) => (m.folder.endsWith('Földrajz') || m.subject === 'foldrajz' ? 'foldrajz' : 'tortenelem');
    const linked = new Set((orals || []).map((o) => o.material_id).filter(Boolean));
    const have = new Set((orals || []).map((o) => `${o.subject || 'tortenelem'}:${o.idx}`));
    const newOral = [];
    for (const m of (oralMats || []).filter((x) => /t[ée]tel/i.test(x.title)).sort((a, b) => numOf(a.title) - numOf(b.title))) {
      const k = `${subjOf(m)}:${numOf(m.title)}`;
      if (linked.has(m.id) || have.has(k) || !numOf(m.title)) continue;
      have.add(k); newOral.push({ ...m, subj: subjOf(m), n: numOf(m.title) });
    }
    const noFull = (orals || []).filter((o) => !o.has);
    setSt({ lessons, done, dmap, gy, oral, oralDone: oral.filter((o) => Number(o.v) >= V).length, newOral, noFull });
  };
  useEffect(() => { load().catch((e) => setSt({ err: e.message })); }, []);

  // a gyűjtemény PDF-jeinek szövege (egyszer olvassuk be)
  const gyCache = useRef({});
  const gySecs = async (n) => {
    const m = st.gy.find((g) => g.n === n); if (!m) return [];
    if (!gyCache.current[n]) gyCache.current[n] = materialStructure(m.id).then((s) => s?.secs || []).catch(() => []);
    return gyCache.current[n];
  };
  const gyExtra = async (lesson, text) => {
    const nums = [...new Set((lesson.subs || []).map(gyNum).filter(Boolean))];
    if (!nums.length) return '';
    const want = stems(`${lesson.label} ${text.slice(0, 6000)}`);
    const all = (await Promise.all(nums.map(gySecs))).flat();
    const scored = all.map((s) => { const t = secsText([s]); const S = stems(t); let n = 0; for (const w of S) if (want.has(w)) n += 1; return [n / Math.sqrt(S.size + 20), t]; }).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]);
    let out = ''; for (const [, t] of scored) { if (out.length + t.length > 22000) continue; out += `${t}\n\n`; if (out.length > 18000) break; }
    return out.trim();
  };

  const bodies = useRef({});
  const lessonText = async (l) => {
    const d = st.dmap[l.mid];
    if (l.alt) {
      if (!bodies.current[l.mid]) bodies.current[l.mid] = (await supabase.from('materials').select('body').eq('id', l.mid).single()).data?.body || '';
      const parts = bodies.current[l.mid].split(/\n(?=#{1,3} )/);
      const want = normalize(String(d.chapters?.[l.idx]?.title || '').replace(/^\s*[\d.]+\s*/, '')).slice(0, 25);
      const part = parts.find((x) => normalize(x.split('\n')[0]).includes(want)) || (d.chapters?.length === 1 ? bodies.current[l.mid] : '');
      return { text: part.slice(0, 45000) };
    } const i = Math.floor((l.idx - 1000) / 50); const al = (l.idx - 1000) % 50;
    const sub = d.chapters?.[i]?.subs?.[al];
    let secs = [];
    if (sub?.json) {
      const js = await fetch(lapCim(sub.json)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      secs = js ? structureFromLines(js.lines).secs : [];
    } else {
      const s = await materialStructure(l.mid);
      if (s) { secs = chapterSections(s, d.chapters || [], i); if (sub) secs = subSections(secs, d.chapters[i].subs, al); }
    }
    return { text: secsText(secs).slice(0, 45000), from: sub?.from, to: sub?.to };
  };

  const start = async (only) => {
    stop.current = false; setLog([]);
    // 1) szóbeli tételek: a még be nem olvasott tételfájlok beolvasása és teljes kidolgozása (felelet, vázlat, gondolattérkép)
    if (!only) {
      const fresh = [];
      for (const m of st.newOral) {
        if (stop.current) break;
        for (let k = 0; k < 3; k += 1) {
          try { const r = await askAI({ action: 'oral_topic', material_id: m.id, title: m.title, idx: m.n, subject: m.subj }); fresh.push(r?.id || r?.topic?.id); say(`📥 Szóbeli ${m.subj === 'foldrajz' ? 'földrajz' : 'történelem'} ${m.n}. tétel beolvasva`); break; }
          catch (e) { const f = friendly(e.message); say(`… ${m.title} – ${f}`); if (/napi kerete/.test(f)) { stop.current = true; break; } await sleep(30000 * (k + 1), stop); }
        }
      }
      const { data: need } = await supabase.from('oral_topics').select('id,idx,title,subject').is('data->full', null);
      for (const t of need || []) {
        if (stop.current) break;
        for (let k = 0; k < 3; k += 1) {
          try {
            say(`✍️ Szóbeli ${t.idx}. tétel kidolgozása (${t.title})…`);
            await askAI({ action: 'oral_research', topic_id: t.id });
            const r = await askAI({ action: 'oral_full', topic_id: t.id });
            say(`✔ Szóbeli ${t.idx}. tétel kidolgozva (${r.words ?? '?'} szó)`); break;
          } catch (e) { const f = friendly(e.message); say(`… ${t.idx}. tétel – ${f}`); if (/napi kerete/.test(f)) { stop.current = true; break; } await sleep(30000 * (k + 1), stop); }
        }
      }
      if (st.newOral.length || (need || []).length) {
        const { data: o2 } = await supabase.from('oral_topics').select('id,idx,title,subject,v:data->full->cornellV,has:data->full->outline');
        st.oral = (o2 || []).filter((o) => o.has);
      }
    }
    const todo = st.lessons.filter((l) => !st.done.has(l.key) && (!only || l.subject === only));
    let ok = 0; let bad = 0; let streak = 0;
    setRun({ n: 0, of: todo.length + (only ? 0 : st.oral.length - st.oralDone) });
    const one = async (l) => {
      const { text, from, to } = await lessonText(l);
      const ch = await askAI({ action: 'chapter', material_id: l.mid, idx: l.idx, fulltext: text, batch: true });
      if (Number(ch?.cornellV) >= V) return 'már kész';
      const reqs = l.alt ? [] : await reqsForText(l.subject, from, to, `${text} ${JSON.stringify(ch?.outline || [])} ${JSON.stringify(ch?.concepts || [])} ${JSON.stringify(ch?.people || [])} ${JSON.stringify(ch?.places || [])} ${JSON.stringify(ch?.dates || [])}`);
      const extra = l.subject === 'foldrajz' && !l.alt ? await gyExtra(l, text) : '';
      const r = await askAI({ action: 'cornell_build', material_id: l.mid, idx: l.idx, fulltext: text, extra, reqs: reqs.slice(0, 160), alt: !!l.alt });
      return `${r.rows} sor${r.tk ? `, ${r.tk} tankönyvi oldal` : ''}${extra ? ', gyűjtemény' : ''}, ${reqs.length} követelmény`;
    };
    // hiba esetén nem lép tovább: vár, és újrapróbálja ugyanazt a leckét (az MI gyakran csak pár percig túlterhelt)
    const name = (l) => `${l.num ? `${l.num} ` : ''}${l.label}`;
    const later = [];
    for (const l of todo) {
      if (stop.current) break;
      let done = false;
      for (let k = 0; k < 3 && !done && !stop.current; k += 1) {
        try { const res = await one(l); ok += 1; streak = 0; st.done.add(l.key); done = true; say(`✔ ${name(l)} – ${res}`); }
        catch (e) {
          const m = friendly(e.message);
          if (/napi kerete/.test(m)) { say(`⏸ ${m}`); stop.current = true; break; }
          streak += 1;
          const wait = Math.min(180, 30 * (k + 1) * (streak > 3 ? 2 : 1));
          say(`… ${name(l)} – ${m} ${k < 2 ? `Újrapróbálom ${wait} mp múlva.` : 'A kör végén még egyszer megpróbálom.'}`);
          if (k < 2) await sleep(wait * 1000, stop);
        }
      }
      if (!done && !stop.current) later.push(l);
      if (streak >= 9) { say('Az MI most tartósan túlterhelt – leállítottam. Pár óra múlva folytasd ugyanezzel a gombbal.'); stop.current = true; }
      setRun((r) => ({ ...r, n: r.n + 1 }));
      await sleep(4000, stop); // kis szünet két lecke között, hogy ne terheljük túl az MI-t
    }
    for (const l of later) {
      if (stop.current) break;
      try { const res = await one(l); ok += 1; st.done.add(l.key); say(`✔ ${name(l)} – ${res}`); }
      catch (e) { bad += 1; say(`✖ ${name(l)} – ${friendly(e.message)}`); await sleep(20000, stop); }
    }
    if (!only) {
      for (const o of st.oral.filter((x) => Number(x.v) < V || x.v == null)) {
        if (stop.current) break;
        try {
          const { data: t } = await supabase.from('oral_topics').select('data').eq('id', o.id).single();
          const f = t?.data?.full || {};
          const txt = `${o.title} ${JSON.stringify(f.outline || [])} ${JSON.stringify(f.cornell || {})} ${String(f.answer || f.text || '').slice(0, 20000)}`;
          const reqs = await reqsForText(o.subject || 'tortenelem', null, null, txt);
          const r = await askAI({ action: 'oral_cornell', topic_id: o.id, reqs: reqs.slice(0, 160) });
          ok += 1; streak = 0; say(`✔ Szóbeli: ${o.title} – ${r.rows ?? '?'} sor`);
        } catch (e) { bad += 1; streak += 1; const m = friendly(e.message); say(`✖ Szóbeli: ${o.title} – ${m}`); if (/napi kerete/.test(m) || streak >= 6) { stop.current = true; say('Leállítottam – később folytasd ugyanezzel a gombbal.'); } else await sleep(30000, stop); }
        setRun((r) => ({ ...r, n: r.n + 1 }));
      }
    }
    say(`Vége: ${ok} elkészült, ${bad} hiba.`);
    setRun(null); load();
  };

  if (!st) return <section id="cornell-elo" className="panel"><h2 className="h3">📓 Cornell-jegyzetek előkészítése</h2><p className="small muted">Betöltés…</p></section>;
  if (st.err) return <section id="cornell-elo" className="panel"><h2 className="h3">📓 Cornell-jegyzetek</h2><div className="notice error small">{st.err}</div></section>;
  const cnt = (s, a = false) => { const L = st.lessons.filter((l) => l.subject === s && !!l.alt === a); return [L.filter((l) => st.done.has(l.key)).length, L.length]; };
  const [th, tt] = cnt('tortenelem'); const [fh, ft] = cnt('foldrajz'); const [ah, at] = cnt('tortenelem', true); const [gh, gt] = cnt('foldrajz', true);
  return (
    <section id="cornell-elo" className="panel">
      <h2 className="h3">📓 Cornell-jegyzetek előkészítése</h2>
      <p className="muted small">
        Minden leckéhez és szóbeli tételhez előre elkészül a Cornell-jegyzet, így a diáknak nem kell lekérnie.
        Történelem: a Perger-féle tananyag + a középiskolai OH Történelem tankönyv (NAT 2020) oldalai. Földrajz: az OH 9–11. tankönyv leckéje + az OH emelt szintű földrajz érettségi gyűjtemény. Általános iskola: a saját 5–8. osztályos tankönyve.
        Az érettségi követelmények (név, fogalom, évszám, topográfia) mind belekerülnek, és a diáknál fekete félkövér dőlttel látszanak.
        A napi MI-keretet nem fogyasztja. Leckénként kb. fél–egy perc; bármikor leállíthatod és később folytathatod.
      </p>
      <p className="small">
        Történelem: <b>{th}</b> / {tt} lecke · Földrajz: <b>{fh}</b> / {ft} lecke · Szóbeli tételek: <b>{st.oralDone}</b> / {st.oral.length}
        <br />Általános iskola (5–8.): történelem <b>{ah}</b> / {at} · földrajz <b>{gh}</b> / {gt} fejezet
        {(st.newOral.length > 0 || st.noFull.length > 0) && <><br />Szóbeli: <b>{st.newOral.length}</b> új tételfájl beolvasásra vár{st.noFull.length ? `, ${st.noFull.length} tétel kidolgozásra vár` : ''} – a gomb ezeket is elkészíti.</>}
        {!st.gy.length && <span className="muted"> · (az OH földrajz gyűjtemény nem található a tananyagok között)</span>}
      </p>
      {run && <div className="notice small">⏳ {run.n} / {run.of} kész… Ne zárd be az oldalt.</div>}
      <div className="row gap wrap">
        {!run ? <>
          <button className="btn btn-primary" onClick={() => start(null)}>▶ Mindet elkészítem</button>
          <button className="btn" onClick={() => start('tortenelem')}>Csak történelem</button>
          <button className="btn" onClick={() => start('foldrajz')}>Csak földrajz</button>
        </> : <button className="btn" onClick={() => { stop.current = true; say('Leállítás a mostani lecke után…'); }}>⏹ Leállítás</button>}
      </div>
      {log.length > 0 && <ul className="small" style={{ maxHeight: 220, overflow: 'auto', marginTop: 8 }}>{log.map((t, k) => <li key={k}>{t}</li>)}</ul>}
    </section>
  );
}
