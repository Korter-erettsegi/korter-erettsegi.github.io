// Tanári küldetések: lista és szerkesztő (/tanar/kuldetesek), diákoldali megoldás (/kuldetes/:id), lista a Feladatok oldalhoz.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { supabase } from '../supabase.js';
import { srpc } from '../ai.js';
import { useAsync } from '../useAsync.js';
import { useHero, toast } from '../hero.jsx';
import { SUBJECTS } from '../data.js';
import { useGameScope } from '../games/ui.jsx';
import { taskFromBank } from '../escape/generate.js';
import { LIBRARY } from '../missions/library.js';
import TaskForm from '../missions/TaskForm.jsx';
import MissionPlay from '../missions/Play.jsx';
import { cleanData, tidy, problems, taskProblem, newStep, newId, exportText, importText, TYPE_NAME, MAX_STEPS, MAX_FILE } from '../missions/rules.js';
import './kuldetesek.css';

// amíg az adatbázis-módosítás (64_kuldetesek.sql) nem fut le, érthető üzenetet adunk
const missing = (e) => /missions?|mission_|schema cache|does not exist/i.test(e?.message || '') && /not find|does not exist|schema cache/i.test(e?.message || '');
const err = (e) => new Error(missing(e) ? 'A küldetések még nincsenek bekapcsolva az adatbázisban (64_kuldetesek.sql).' : e.message);
const BANK = [['order', 'Időrend évszámokból'], ['match-people', 'Személyek párosítása'], ['match-places', 'Helyszínek párosítása'], ['choice', 'Fogalomkérdés'], ['multi', 'A korszak fogalmai'], ['truefalse', 'Igaz–hamis állítások']];
const when = (d) => new Date(d).toLocaleString('hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

// ---------- Tanár: lista ----------
export function MissionList() {
  const { isTeacher, ready } = useAuth(); const nav = useNavigate();
  const [rl, setRl] = useState(0); const [msg, setMsg] = useState('');
  const list = useAsync(async () => {
    if (!isTeacher) return [];
    const { data, error } = await supabase.from('missions').select('id,title,subject,data,updated_at,mission_assignments(count)').order('updated_at', { ascending: false });
    if (error) throw err(error); return data;
  }, [isTeacher, rl]);
  if (ready && !isTeacher) return <NotTeacher />;
  const insert = async (m) => {
    const { data, error } = await supabase.from('missions').insert(tidy(m)).select('id').single();
    if (error) throw err(error); return data.id;
  };
  const onFile = async (f) => {
    if (!f) return; setMsg('');
    try {
      if (f.size > MAX_FILE) throw new Error('A fájl túl nagy (legfeljebb 300 kB lehet).');
      const { m, lost } = importText(await f.text()); const id = await insert(m);
      toast(lost ? `Importálva. ${lost} hibás feladat kimaradt.` : 'Importálva.', lost ? 'bad' : 'ok'); nav(`/tanar/kuldetesek/${id}`);
    } catch (e) { setMsg(e.message); }
  };
  const copy = async (m) => { try { await insert({ ...m, title: `${m.title} (másolat)`, data: cleanData(m.data) }); setRl(rl + 1); } catch (e) { setMsg(e.message); } };
  const remove = async (m) => {
    if (!confirm(`Törlöd: „${m.title}”? A kiadásai és a diákok haladása is törlődik. Ez nem vonható vissza.`)) return;
    const { error } = await supabase.from('missions').delete().eq('id', m.id); if (error) setMsg(error.message); setRl(rl + 1);
  };
  return (
    <div className="container page ms">
      <p className="small"><Link to="/tanar">← Tanári felület</Link></p>
      <h1>🧭 Küldetések</h1>
      <p className="lead">Állíts össze feladatsort kész vagy saját feladatokból, és add ki az osztályaidnak. A diákok a Feladatok oldalon találják meg.</p>
      <div className="row gap wrap">
        <Link to="/tanar/kuldetesek/uj" className="btn btn-primary">＋ Új küldetés</Link>
        <label className="btn">📥 Importálás fájlból<input type="file" accept=".json,application/json" className="ms-file" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} /></label>
      </div>
      {(msg || list.error) && <div className="notice error mt" role="alert">{msg || list.error.message}</div>}
      {list.loading && <p className="muted">Betöltés…</p>}
      {list.data && !list.data.length && <p className="muted mt">Még nincs küldetésed.</p>}
      <div className="ms-cards">{(list.data || []).map((m) => (
        <article key={m.id} className="panel"><h2><Link to={`/tanar/kuldetesek/${m.id}`}>{m.title}</Link></h2>
          <p className="small muted">{SUBJECTS[m.subject]} · {m.data?.steps?.length || 0} feladat · {m.mission_assignments?.[0]?.count || 0} kiadás</p>
          <div className="row gap wrap"><Link className="btn btn-sm btn-primary" to={`/tanar/kuldetesek/${m.id}`}>Megnyitás</Link><button type="button" className="btn btn-sm" onClick={() => copy(m)}>Másolat</button><button type="button" className="btn btn-sm btn-ghost" onClick={() => remove(m)}>Törlés</button></div>
        </article>))}</div>
    </div>
  );
}
const NotTeacher = () => <div className="container page"><p>Ez az oldal tanári belépéssel érhető el.</p><Link className="btn" to="/tanar">Tanári belépés</Link></div>;

// ---------- Tanár: szerkesztő ----------
export function MissionEditor() {
  const { id } = useParams(); const { isTeacher, ready } = useAuth(); const nav = useNavigate();
  const isNew = id === 'uj';
  const [m, setM] = useState(null); const [dirty, setDirty] = useState(false); const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(null); const [test, setTest] = useState(false); const [add, setAdd] = useState(false);
  const kept = useRef(null);
  useEffect(() => {
    if (!isTeacher) return; if (kept.current === id) return; // most mentett új küldetés: a helyi állapot marad
    setMsg(null); setDirty(false); setOpen(null);
    if (isNew) { setM({ title: '', subject: 'tortenelem', data: cleanData({}) }); return; }
    supabase.from('missions').select('title,subject,data').eq('id', id).maybeSingle().then(({ data, error }) => { if (error || !data) setMsg({ bad: true, t: error ? err(error).message : 'Nincs ilyen küldetés.' }); else setM({ ...data, data: cleanData(data.data) }); });
  }, [id, isTeacher]);
  useEffect(() => { if (!dirty) return undefined; const f = (e) => { e.preventDefault(); e.returnValue = ''; }; window.addEventListener('beforeunload', f); return () => window.removeEventListener('beforeunload', f); }, [dirty]);
  if (ready && !isTeacher) return <NotTeacher />;
  if (!m) return <div className="container page">{msg ? <div className="notice error">{msg.t}</div> : <p className="muted">Betöltés…</p>}</div>;
  const up = (p) => { setM({ ...m, ...p }); setDirty(true); }; const upD = (p) => up({ data: { ...m.data, ...p } });
  const S = m.data.steps; const upS = (sid, p) => upD({ steps: S.map((s) => (s.id === sid ? { ...s, ...p } : s)) });
  const move = (i, d) => { const a = [...S]; [a[i], a[i + d]] = [a[i + d], a[i]]; upD({ steps: a }); };
  const addStep = (s) => { if (S.length >= MAX_STEPS) { toast(`Egy küldetésben legfeljebb ${MAX_STEPS} feladat lehet.`, 'bad'); return; } upD({ steps: [...S, s] }); setOpen(s.task.prompt ? null : s.id); if (s.task.prompt) toast('Feladat hozzáadva.', 'ok'); };
  const P = problems(m);
  const save = async () => {
    setBusy(true); setMsg(null); const row = tidy(m);
    const { data, error } = isNew ? await supabase.from('missions').insert(row).select('id').single() : await supabase.from('missions').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id).select('id').single();
    setBusy(false);
    if (error) { setMsg({ bad: true, t: err(error).message }); return; }
    setM(row); setDirty(false); setMsg({ t: 'Elmentve.' });
    if (isNew) { kept.current = data.id; nav(`/tanar/kuldetesek/${data.id}`, { replace: true }); }
  };
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportText(m)], { type: 'application/json' })); a.download = `kuldetes-${(m.title || 'nevtelen').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase().slice(0, 50)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  if (test) return <TryOut m={tidy(m)} back={() => setTest(false)} />;
  return (
    <div className="container page ms">
      <p className="small"><Link to="/tanar/kuldetesek" onClick={(e) => { if (dirty && !confirm('Nem mentett módosításaid vannak. Kilépsz?')) e.preventDefault(); }}>← Küldetések</Link></p>
      <h1>{isNew ? 'Új küldetés' : 'Küldetés szerkesztése'}</h1>
      <div className="row gap wrap ms-bar">
        <button type="button" className="btn btn-primary" disabled={busy || P.length > 0 || (!dirty && !isNew)} onClick={save}>{busy ? 'Mentés…' : '💾 Mentés'}</button>
        <button type="button" className="btn" disabled={P.length > 0} onClick={() => setTest(true)}>▶ Kipróbálom</button>
        <button type="button" className="btn" disabled={P.length > 0} onClick={download}>📤 Exportálás</button>
        {dirty && <span className="small muted">Nem mentett módosítások</span>}
      </div>
      <div role="status">{msg && <div className={msg.bad ? 'notice error' : 'notice'}>{msg.t}</div>}
        {P.length > 0 && (S.length > 0 || dirty) && <div className="notice"><b>Mentés előtt javítsd:</b><ul>{P.map((p) => <li key={p}>{p}</li>)}</ul></div>}</div>
      <section className="panel mt ms-form">
        <label className="field-label" htmlFor="ms-t">Cím</label><input id="ms-t" className="input" maxLength={160} value={m.title} onChange={(e) => up({ title: e.target.value })} />
        <label className="field-label" htmlFor="ms-i">Bevezető a diákoknak (nem kötelező)</label><textarea id="ms-i" className="input" rows={2} value={m.data.intro} onChange={(e) => upD({ intro: e.target.value })} />
        <div className="ms-opts">
          <label>Tantárgy<select className="input" value={m.subject} onChange={(e) => up({ subject: e.target.value })}>{Object.entries(SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>Szint<select className="input" value={m.data.level} onChange={(e) => upD({ level: e.target.value })}><option value="kozep">Közép</option><option value="emelt">Emelt</option></select></label>
          <label>Javasolt idő<select className="input" value={m.data.minutes} onChange={(e) => upD({ minutes: Number(e.target.value) })}>{[...new Set([0, 10, 20, 30, 45, 60, m.data.minutes])].sort((a, b) => a - b).map((x) => <option key={x} value={x}>{x ? `${x} perc` : 'Nincs'}</option>)}</select></label>
        </div>
        <label className="check small mt-s"><input type="checkbox" checked={!m.data.hintsOff} onChange={(e) => upD({ hintsOff: !e.target.checked })} /> A diákok kérhetnek segítséget</label>
      </section>

      <h2 className="mt">Feladatok ({S.length})</h2>
      <ol className="ms-steps">{S.map((s, i) => { const p = taskProblem(s.task); const on = open === s.id; return (
        <li key={s.id} className={`panel${p ? ' bad' : ''}`}>
          <div className="ms-step-h"><button type="button" className="ms-step-t" aria-expanded={on} onClick={() => setOpen(on ? null : s.id)}><b>{i + 1}. {s.title || s.task.prompt.slice(0, 70) || 'Új feladat'}</b><small>{TYPE_NAME[s.task.type]}{p ? ` · ${p}` : ''}</small></button>
            <span className="ms-acts"><button type="button" className="btn btn-sm" disabled={!i} aria-label={`${i + 1}. feladat feljebb`} onClick={() => move(i, -1)}>▲</button><button type="button" className="btn btn-sm" disabled={i === S.length - 1} aria-label={`${i + 1}. feladat lejjebb`} onClick={() => move(i, 1)}>▼</button>
              <button type="button" className="btn btn-sm" aria-label={`${i + 1}. feladat másolása`} onClick={() => upD({ steps: [...S.slice(0, i + 1), { ...JSON.parse(JSON.stringify(s)), id: newId() }, ...S.slice(i + 1)].slice(0, MAX_STEPS) })}>⧉</button>
              <button type="button" className="btn btn-sm btn-ghost" aria-label={`${i + 1}. feladat törlése`} onClick={() => { if (confirm('Törlöd ezt a feladatot?')) upD({ steps: S.filter((x) => x.id !== s.id) }); }}>✕</button></span></div>
          {on && <div className="mt-s">
            <label className="field-label" htmlFor={`ti-${s.id}`}>Feladat címe (nem kötelező)</label><input id={`ti-${s.id}`} className="input" value={s.title} maxLength={160} onChange={(e) => upS(s.id, { title: e.target.value })} />
            <TaskForm uid={s.id} task={s.task} onChange={(task) => upS(s.id, { task })} />
            <label className="field-label">Segítségek (egyre konkrétabb)</label>
            {[0, 1, 2].map((k) => <input key={k} className="input mt-s" aria-label={`${k + 1}. segítség`} placeholder={`${k + 1}. segítség`} value={s.hints[k]} onChange={(e) => upS(s.id, { hints: s.hints.map((h, n) => (n === k ? e.target.value : h)) })} />)}
            <label className="field-label" htmlFor={`ex-${s.id}`}>Magyarázat a megoldás után</label><textarea id={`ex-${s.id}`} className="input" rows={2} value={s.explain} onChange={(e) => upS(s.id, { explain: e.target.value })} />
          </div>}
        </li>); })}</ol>
      <div className="row gap wrap"><button type="button" className="btn btn-primary" onClick={() => addStep(newStep())}>＋ Saját feladat</button><button type="button" className="btn" aria-expanded={add} onClick={() => setAdd(!add)}>📚 Kész feladatok</button></div>
      {add && <Picker onAdd={(x) => addStep({ ...cleanData({ steps: [x] }).steps[0], id: newId() })} />}
      {!isNew && <Assign id={id} blocked={dirty} steps={S} />}
    </div>
  );
}
function Picker({ onAdd }) {
  const scope = useGameScope(); const [q, setQ] = useState('');
  const list = LIBRARY.filter((x) => `${x.from} ${x.title} ${x.task.prompt}`.toLowerCase().includes(q.toLowerCase()));
  const bank = (k) => { const t = taskFromBank(k, scope.items, scope.pool); if (!t) { toast('Ebben a körben kevés az elem ehhez. Válassz tágabb korszakot!', 'bad'); return; } onAdd({ title: '', ...t }); };
  return (
    <section className="panel mt">
      <h3>A KorTér fogalomtárából</h3><p className="small muted">A gép állítja össze a választott körből. Hozzáadás után átírhatod.</p>
      {scope.ui}
      <div className="row gap wrap mt-s">{BANK.map(([k, l]) => <button key={k} type="button" className="btn btn-sm" disabled={scope.loading} onClick={() => bank(k)}>＋ {l}</button>)}</div>
      <h3 className="mt">A játékok feladataiból</h3>
      <input className="input" type="search" placeholder="Keresés…" aria-label="Keresés a kész feladatok között" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="ms-lib">{list.map((x) => <li key={x.from + x.title + x.task.type}><span><b>{x.title}</b><small>{x.from} · {TYPE_NAME[x.task.type]}</small></span><button type="button" className="btn btn-sm" aria-label={`Hozzáadás: ${x.title}`} onClick={() => onAdd(x)}>＋ Hozzáadom</button></li>)}</ul>
    </section>
  );
}
function TryOut({ m, back }) {
  const [done, setDone] = useState({});
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return <div className="container page ms"><div className="notice">Kipróbálás: így látják a diákok. Az eredmény nem mentődik. <button type="button" className="btn btn-sm" onClick={back}>← Vissza a szerkesztőbe</button></div><h1>{m.title}</h1>
    <MissionPlay data={m.data} done={done} finished={m.data.steps.every((s) => done[s.id])} onSolved={async (s) => setDone((d) => ({ ...d, [s.id]: 1 }))} /></div>;
}

// ---------- Tanár: kiadás, haladás ----------
function Assign({ id, blocked, steps }) {
  const [rl, setRl] = useState(0); const [cls, setCls] = useState(''); const [due, setDue] = useState(''); const [msg, setMsg] = useState(''); const [open, setOpen] = useState(null);
  const classes = useAsync(async () => { const { data } = await supabase.from('classes').select('id,name,active').order('name'); return (data || []).filter((c) => c.active); }, []);
  const list = useAsync(async () => { const { data, error } = await supabase.from('mission_assignments').select('id,class_id,due_at,active,classes(name)').eq('mission_id', id).order('created_at'); if (error) throw err(error); return data; }, [id, rl]);
  const run = async (q) => { const { error } = await q; setMsg(error ? (error.code === '23505' ? 'Ennek az osztálynak már kiadtad.' : error.message) : ''); setRl((x) => x + 1); return !error; };
  const free = (classes.data || []).filter((c) => !(list.data || []).some((a) => a.class_id === c.id));
  return (
    <section className="mt">
      <h2>Kiadás és haladás</h2>
      <div className="panel">
        <div className="ms-opts">
          <label>Osztály<select className="input" value={cls} onChange={(e) => setCls(e.target.value)}><option value="">– válassz –</option>{free.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Határidő (nem kötelező)<input className="input" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} /></label>
        </div>
        <button type="button" className="btn btn-primary mt-s" disabled={!cls || blocked} onClick={async () => { if (await run(supabase.from('mission_assignments').insert({ mission_id: id, class_id: cls, due_at: due ? new Date(due).toISOString() : null }))) { setCls(''); setDue(''); } }}>📤 Kiadás az osztálynak</button>
        {blocked && <p className="small muted">Előbb mentsd el a módosításokat.</p>}
        <p className="small muted">Gyakorló feladatsor: határidő után is megoldható, de a táblázat jelzi a késést. Jegyre ne használd, mert a megoldás a diák böngészőjében ellenőrződik. Ahhoz a Kvízek tesztje való.</p>
        {(msg || list.error) && <div className="notice error" role="alert">{msg || list.error.message}</div>}
      </div>
      {(list.data || []).map((a) => (
        <div key={a.id} className="panel mt-s">
          <div className="ms-step-h"><span><b>{a.classes?.name}</b> <small className="muted">{a.due_at ? `határidő: ${when(a.due_at)}` : 'határidő nélkül'}{a.active ? '' : ' · szünetel'}</small></span>
            <span className="ms-acts"><button type="button" className="btn btn-sm" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)}>📊 Haladás</button><button type="button" className="btn btn-sm" onClick={() => run(supabase.from('mission_assignments').update({ active: !a.active }).eq('id', a.id))}>{a.active ? 'Szüneteltetés' : 'Folytatás'}</button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => { if (confirm('Visszavonod a kiadást? Az osztály haladása is törlődik. Ez nem vonható vissza.')) run(supabase.from('mission_assignments').delete().eq('id', a.id)); }}>Törlés</button></span></div>
          {open === a.id && <Results a={a} steps={steps} />}
        </div>))}
    </section>
  );
}
function Results({ a, steps }) {
  const r = useAsync(async () => {
    const [p, mem] = await Promise.all([supabase.from('mission_progress').select('member_id,steps,finished_at').eq('assignment_id', a.id), supabase.from('class_members').select('id,nickname,is_teacher').eq('class_id', a.class_id).order('nickname')]);
    if (p.error || mem.error) throw new Error((p.error || mem.error).message);
    const by = Object.fromEntries(p.data.map((x) => [x.member_id, x])); return mem.data.filter((x) => !x.is_teacher).map((x) => ({ ...x, p: by[x.id] }));
  }, [a.id]);
  if (r.error) return <div className="notice error">{r.error.message}</div>;
  if (!r.data) return <p className="muted">Betöltés…</p>;
  if (!r.data.length) return <p className="muted">Ebben az osztályban még nincs diák.</p>;
  const st = r.data.filter((x) => x.p);
  return (
    <div className="table-wrap mt-s"><table className="table ms-res"><thead><tr><th>Diák</th><th>Kész</th>{steps.map((s, i) => <th key={s.id} title={s.title || s.task.prompt}>{i + 1}.</th>)}<th>Befejezte</th></tr></thead>
      <tbody>{r.data.map((x) => <tr key={x.id}><td>{x.nickname}</td><td>{steps.filter((s) => x.p?.steps?.[s.id]).length}/{steps.length}</td>
        {steps.map((s) => { const v = x.p?.steps?.[s.id]; return <td key={s.id} title={v ? `${v.t} próbálkozás, ${v.h} segítség` : 'még nincs kész'}>{v ? (v.t === 1 && !v.h ? '✓' : `${v.t}×${v.h ? ` 💡${v.h}` : ''}`) : '–'}</td>; })}
        <td className="small">{x.p?.finished_at ? `${when(x.p.finished_at)}${a.due_at && x.p.finished_at > a.due_at ? ' (késve)' : ''}` : '–'}</td></tr>)}
        {st.length > 0 && <tr className="ms-sum"><td>Elsőre, segítség nélkül</td><td />{steps.map((s) => { const d = st.filter((x) => x.p.steps[s.id]); return <td key={s.id}>{d.length ? `${Math.round((100 * d.filter((x) => x.p.steps[s.id].t === 1 && !x.p.steps[s.id].h).length) / d.length)}%` : '–'}</td>; })}<td /></tr>}</tbody></table>
      <p className="small muted">✓ elsőre, segítség nélkül · 3× három próbálkozás · 💡1 egy segítség</p></div>
  );
}

// ---------- Diák ----------
export function MissionStudent() {
  const { id } = useParams(); const { student } = useAuth(); const hero = useHero();
  const [m, setM] = useState(null); const [e, setE] = useState('');
  useEffect(() => { if (!student) return; setM(null); setE(''); srpc('mission_get', { p_assignment: id }).then((x) => setM({ ...x, data: cleanData(x.data) })).catch((x) => setE(err(x).message)); }, [id, student?.token]);
  if (!student) return <div className="container page"><p>A küldetés diákbelépéssel nyitható meg.</p></div>;
  if (e) return <div className="container page"><div className="notice error">{e}</div><Link className="btn" to="/feladatok">← Feladatok</Link></div>;
  if (!m) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  const solved = async (s, tries, hints) => {
    const r = await srpc('mission_save', { p_assignment: id, p_step: s.id, p_tries: tries, p_hints: hints });
    setM((x) => ({ ...x, steps: r.steps, finished_at: r.finished_at }));
    if (r.coins > 0) { toast(`Küldetés teljesítve! +${r.coins} 🪙`, 'gold'); hero?.refresh?.(); }
  };
  return (
    <div className="container page ms"><p className="small"><Link to="/feladatok">← Feladatok</Link></p><h1>{m.title}</h1>
      {m.due_at && <p className="small muted">Határidő: {when(m.due_at)}</p>}
      {m.data.steps.length ? <MissionPlay data={m.data} done={m.steps || {}} finished={!!m.finished_at} onSolved={solved}>{m.finished_at && <Link className="btn btn-primary mt" to="/feladatok">Vissza a feladatokhoz</Link>}</MissionPlay> : <p>Ebben a küldetésben nincs feladat.</p>}
    </div>
  );
}
// a Feladatok oldal „Küldetések” része: amíg nincs kiadott küldetés (vagy nincs bekapcsolva), nem jelenik meg
export function MyMissions({ subject }) {
  const { student } = useAuth();
  const l = useAsync(() => (student ? srpc('mission_my').catch(() => []) : Promise.resolve([])), [student?.token]);
  const mine = useMemo(() => (l.data || []).filter((x) => x.subject === subject), [l.data, subject]);
  if (!mine.length) return null;
  return (<><h2 className="mt">Küldetések</h2><div className="card-grid">{mine.map((x) => (
    <Link key={x.id} to={`/kuldetes/${x.id}`} className="card task-card"><div className="badges"><span className="badge">🧭 Küldetés</span><span className={`badge subj-${x.subject}`}>{SUBJECTS[x.subject]}</span></div>
      <h3>{x.title}</h3><div className="muted small">{x.solved}/{x.count} feladat kész{x.minutes ? ` · kb. ${x.minutes} perc` : ''}</div>{x.due_at && <div className="small task-due">Határidő: {when(x.due_at)}</div>}
      <span className="btn btn-primary btn-sm mt">{x.finished_at ? 'Átnézem' : x.solved ? 'Folytatom' : 'Elkezdem'}</span></Link>))}</div></>);
}
