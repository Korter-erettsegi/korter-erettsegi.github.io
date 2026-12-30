// Forráselemző: érettségi források (szöveg, kép, térkép, grafikon) nyílt kérdésekkel, MI-értékeléssel
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSubject, SubjectTabs, subjOf, getSubject, setSubject as setGlobalSubject } from '../subject.jsx';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import { askAI, mdToHtml } from '../ai.js';
import { uploadFiles, publicUrl } from '../upload.js';
import { SUBJECTS } from '../data.js';
import { toast, useHero } from '../hero.jsx';
import Highlighter from '../Highlighter.jsx';
import { KIND, kindOf, loadAll } from '../sourceKinds.js';
import EraDesk, { eraFor } from '../EraDesk.jsx';
import { UNIVERSAL, HUNGARIAN } from '../studyEras.js';

const yl = (y) => (y == null ? '' : y < 0 ? `Kr. e. ${-y}` : `${y}`);
const yrs = (s) => (s.year_from == null ? '' : s.year_to && s.year_to !== s.year_from ? `${yl(s.year_from)}–${yl(s.year_to)}` : yl(s.year_from));
const ERAS = ['1. Az ókor', '2. A középkor', '3. A kora újkor', '4. Az újkor', '5. A világháborúk kora', '6. A hidegháború kora', '7. A jelenkor'];

function SourceBody({ src }) {
  const [zoom, setZoom] = useState(null);
  const [big, setBig] = useState(false);
  const { isTeacher, student } = useAuth();
  const who = isTeacher ? 'tanar' : (student?.memberId || 'vendeg');
  return (
    <div className={`src-body${big ? ' src-big' : ''}`}>
      <div className="row gap wrap src-tools">
        <span className="small muted">✏️ Jelöld ki a szöveget egérrel vagy ujjal, és válassz kiemelést vagy aláhúzást.</span>
        <button className="btn btn-sm" onClick={() => setBig(!big)}>{big ? '🔎 Normál méret' : '🖥️ Kivetítés (nagy betű)'}</button>
      </div>
      {src.intro && <div className="src-intro"><Highlighter text={src.intro} storeKey={`kortar-hl:${who}:${src.id}:intro`} big={big} /></div>}
      {(src.images || []).length > 0 && (
        <div className="src-images">
          {src.images.map((im) => (
            <figure key={im.path}>
              <img src={publicUrl(im.path)} alt={im.caption || im.name || 'Forrás'} onClick={() => setZoom(publicUrl(im.path))} />
              {im.caption && <figcaption>{im.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {src.body && <blockquote className="src-text"><Highlighter text={src.body} storeKey={`kortar-hl:${who}:${src.id}:body`} big={big} /></blockquote>}
      {zoom && <div className="src-zoom" onClick={() => setZoom(null)} role="dialog"><img src={zoom} alt="Nagyított forrás" /></div>}
    </div>
  );
}

// ---------- Lista ----------
export function SourceList() {
  const { isTeacher, student } = useAuth();
  const [subject] = useSubject();
  const [era, setEra] = useState('');
  const [band, setBand] = useState(null); // {scope, name, from, to}
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('');
  const [sel, setSel] = useState(new Set());
  const [sheet, setSheet] = useState(null);
  const [limit, setLimit] = useState(60);
  useEffect(() => { setLimit(60); }, [band, q, era, subject]);
  useEffect(() => { setBand(null); setEra(''); }, [subject]);
  const list = useAsync(async () => {
    // a szerver egyszerre max. 1000 sort ad – lapozva töltjük be mindet (különben a késői korszakok kimaradnak)
    return loadAll(() => supabase.from('sources').select('id,title,subject,topic,exam,level,questions,published,images,year_from,year_to,scope,intro').order('year_from', { ascending: true, nullsFirst: true }).order('id'));
  }, []);
  const scores = useAsync(async () => {
    if (!student) return {};
    const { data } = await supabase.rpc('source_my_scores', { p_token: student.token });
    return data || {};
  }, [student?.token]);
  const inBand = (s) => !band || (s.year_from != null && (!s.scope || s.scope === band.scope || s.scope === 'vegyes') && s.year_from <= band.to && (s.year_to ?? s.year_from) >= band.from);
  const qq = q.trim().toLowerCase();
  const shown = (list.data || []).filter((s) => subjOf(s) === subject && (!era || s.topic === era) && inBand(s) && (s.published || isTeacher) && (!qq || s.title.toLowerCase().includes(qq)) && (!kind || kindOf(s) === kind));
  const count = (scope, b) => (list.data || []).filter((s) => (s.published || isTeacher) && s.year_from != null && (!s.scope || s.scope === scope || s.scope === 'vegyes') && s.year_from <= b.to && (s.year_to ?? s.year_from) >= b.from).length;

  return (
    <div className="container page">
      <section className="src-hero">
        <div>
          <p className="emp-kicker">📜 Forráselemző</p>
          <h1>Fejtsd meg a forrásokat!</h1>
          <p className="lead">Korábbi érettségik forrásai és órai források: olvasd el, nézd meg a képet vagy a térképet, és válaszolj a kérdésekre. Az MI a javítókulcs alapján pontoz és visszajelez.</p>
        </div>
        {isTeacher && <div className="row gap wrap"><Link className="btn btn-primary" to="/tanar/forras/uj">＋ Új forrás</Link><Link className="btn" to="/tanar/forras-import">📥 Gyűjtemény importálása</Link></div>}
      </section>
      <SubjectTabs counts={{ tortenelem: (list.data || []).filter((x) => subjOf(x) === 'tortenelem' && (x.published || isTeacher)).length, foldrajz: (list.data || []).filter((x) => subjOf(x) === 'foldrajz' && (x.published || isTeacher)).length }} />
      {subject === 'tortenelem' && <section className="panel src-lanes">
        <h3 className="m0">🧭 Válassz korszakot az idővonalon</h3>
        {[['egyetemes', '🌍 Egyetemes', UNIVERSAL], ['magyar', '🇭🇺 Magyar', HUNGARIAN]].map(([sc, label, list2]) => (
          <div key={sc} className="src-lane"><b>{label}</b>
            <div className="src-lane-row">{list2.map((b) => {
              const n = count(sc, b);
              const on = band && band.scope === sc && band.name === b.name;
              return <button key={b.name} className={`src-band${on ? ' on' : ''}${n ? '' : ' empty'}`} style={{ '--c': b.color }} onClick={() => setBand(on ? null : { scope: sc, ...b })} title={`${b.start} → ${b.end}`}>
                <span>{b.name}</span><small>{b.from < 0 ? `Kr. e. ${-b.from}` : b.from}–{b.to >= 2026 ? '' : b.to} · {n} feladat</small></button>;
            })}</div>
          </div>
        ))}
        {band && <p className="small mt-s">Szűrés: <b>{band.name}</b> ({band.scope}) · {shown.length} feladat <button className="btn btn-sm" onClick={() => setBand(null)}>✕ összes</button></p>}
      </section>}
      <div className="row gap wrap" style={{ marginBottom: 12 }}>
        {subject === 'tortenelem' && <select className="input" value={era} onChange={(e) => setEra(e.target.value)}>
          <option value="">Minden korszak</option>
          {ERAS.map((e) => <option key={e}>{e}</option>)}
        </select>}
        <input className="input grow" placeholder="🔎 Keresés a címekben (pl. Hammurapi, jobbágy, 1848)" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="small muted center-v">{shown.length} forrás</span>
      </div>
      <div className="study-chips" style={{ marginBottom: 12 }}>
        <button className={`study-chip${!kind ? ' active' : ''}`} onClick={() => setKind('')}>Minden típus</button>
        {Object.entries(KIND).map(([k, [ico, l]]) => <button key={k} className={`study-chip${kind === k ? ' active' : ''}`} onClick={() => setKind(k)}>{ico} {l} ({(list.data || []).filter((s) => kindOf(s) === k && (s.published || isTeacher)).length})</button>)}
        {isTeacher && sel.size > 0 && <button className="btn btn-sm btn-primary" onClick={async () => { const { data } = await supabase.from('sources').select('*').in('id', [...sel]); setSheet((data || []).sort((a, b) => (a.year_from ?? 0) - (b.year_from ?? 0))); }}>🖨️ Feladatlap a kijelöltekből ({sel.size})</button>}
        {isTeacher && sel.size > 0 && <button className="btn btn-sm" onClick={() => setSel(new Set())}>✕ kijelölés törlése</button>}
      </div>
      {list.error && <p className="error">{/relation|does not exist/i.test(String(list.error.message)) ? 'A Forráselemző még nincs bekapcsolva (09_forrasok.sql).' : String(list.error.message)}</p>}
      {list.data && shown.length === 0 && <p className="muted">Még nincs forrás. {isTeacher ? 'Tölts fel egyet a „＋ Új forrás” gombbal!' : 'A tanárod hamarosan feltölt néhányat.'}</p>}
      <div className="card-grid">
        {shown.slice(0, limit).map((s) => {
          const best = scores.data?.[s.id];
          const pts = (s.questions || []).reduce((a, q) => a + (Number(q.points) || 1), 0);
          return (
            <Link key={s.id} to={`/forrasok/${s.id}`} className={`card src-card${sel.has(s.id) ? ' src-sel' : ''}`}>
              {isTeacher && <input type="checkbox" className="src-check" title="Feladatlapra" checked={sel.has(s.id)} onClick={(e) => e.stopPropagation()} onChange={(e) => { e.stopPropagation(); const n = new Set(sel); if (n.has(s.id)) n.delete(s.id); else n.add(s.id); setSel(n); }} />}
              {s.images?.[0] && <img className="src-thumb" src={publicUrl(s.images[0].path)} alt="" />}
              <h3>{KIND[kindOf(s)][0]} {s.title}</h3>
              <p className="small muted">{s.scope === 'magyar' ? '🇭🇺 ' : s.scope === 'egyetemes' ? '🌍 ' : ''}{yrs(s) || SUBJECTS[s.subject]}{s.topic ? ` · ${s.topic}` : ''}{s.exam ? ` · ${s.exam}` : ''}</p>
              <p className="small">{(s.questions || []).length} kérdés · {pts} pont {s.level === 'emelt' ? '· emelt' : ''}
                {!s.published && <span className="badge">vázlat</span>}
                {best != null && <span className={`badge ${best >= 60 ? 'badge-running' : 'badge-lobby'}`}>legjobb: {best}%</span>}</p>
            </Link>
          );
        })}
      </div>
      {sheet && <Worksheet list={sheet} onClose={() => setSheet(null)} />}
      {shown.length > limit && <p className="center mt"><button className="btn" onClick={() => setLimit(limit + 60)}>Továbbiak ({shown.length - limit})</button></p>}
    </div>
  );
}

// ---------- Megoldás ----------
export function SourceView() {
  const { id } = useParams();
  const { isTeacher, student } = useAuth();
  const src = useAsync(async () => {
    const { data, error } = await supabase.from('sources').select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  }, [id]);
  const hero = useHero();
  const [answers, setAnswers] = useState([]);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const prev = useAsync(async () => {
    if (!student) return null;
    const { data } = await supabase.rpc('source_my_attempts', { p_token: student.token, p_source: id });
    return data;
  }, [id, student?.token, res]);

  const qs = src.data?.questions || [];
  useEffect(() => { setAnswers(qs.map(() => '')); }, [src.data?.id]);

  const submit = async () => {
    if (answers.every((a) => !a.trim())) return setErr('Írj legalább egy választ.');
    setBusy(true); setErr('');
    try {
      const r = await askAI({ action: 'source_check', source_id: id, answers });
      setRes(r);
      // forráselemzés: az elért pontszámmal arányos arany (forrásonként naponta egyszer)
      if (student && r?.max) {
        const pct = r.score / r.max;
        hero?.earn?.('forras', id, Math.max(1, Math.round(pct * 10)), pct >= 0.8 ? '– kiváló forráselemzés! 🌟' : pct >= 0.5 ? '– szép munka!' : '– gyakorolj még, menni fog!');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  if (src.loading) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  if (src.error || !src.data) return <div className="container page"><p className="error">Nincs ilyen forrás.</p><Link to="/forrasok">← Források</Link></div>;
  const s = src.data;
  const keys = res?.keys || prev.data?.keys;
  const total = qs.reduce((a, q) => a + (Number(q.points) || 1), 0);

  return (
    <div className="container page src-page">
      <EraDesk era={eraFor({ from: s.year_from ?? s.from, to: s.year_to ?? s.to, subject: s.subject, text: `${s.title} ${s.topic || ''}` })}>
      <p className="row space wrap"><Link to="/forrasok">← Források</Link>{isTeacher && <Link className="btn btn-sm" to={`/tanar/forras/${s.id}`}>Szerkesztés és eredmények</Link>}</p>
      <h1>{s.title}</h1>
      <p className="muted small">{SUBJECTS[s.subject]}{s.topic ? ` · ${s.topic}` : ''}{s.exam ? ` · ${s.exam}` : ''}{yrs(s) ? ` · ${yrs(s)}` : ''} · {total} pont</p>
      {s.origin && <p className="small muted">Forrás: {s.origin}</p>}

      {res && (
        <div className="panel src-result">
          <div className="src-score"><b>{res.score}</b> / {res.max} pont <span>({res.max ? Math.round((res.score / res.max) * 100) : 0}%)</span></div>
          {res.result?.summary && <p>{res.result.summary}</p>}
        </div>
      )}

      <div className="src-layout">
        <div className="panel"><SourceBody src={s} /></div>
        <div className="src-questions">
          {qs.map((q, i) => {
            const it = res?.result?.items?.[i];
            return (
              <div key={i} className="panel src-q">
                <label className="field-label">{i + 1}. {q.q} <span className="muted">({q.points || 1} pont)</span></label>
                <textarea className="input" rows={3} value={answers[i] || ''} disabled={!!res} onChange={(e) => setAnswers((a) => a.map((x, j) => (j === i ? e.target.value : x)))} placeholder="Írd ide a válaszod…" />
                {it && (
                  <div className={`src-fb ${it.points >= it.max ? 'ok' : it.points > 0 ? 'mid' : 'bad'}`}>
                    <b>{it.points} / {it.max} pont</b> – {it.feedback}
                  </div>
                )}
                {keys?.[i] && <details className="src-key"><summary>Javítókulcs</summary><div dangerouslySetInnerHTML={{ __html: mdToHtml(keys[i]) }} /></details>}
              </div>
            );
          })}
          {err && <p className="error">{err}</p>}
          {!res ? (
            <button className="btn btn-primary" onClick={submit} disabled={busy || (!student && !isTeacher)}>
              {busy ? 'Az MI javít… (10–30 mp)' : '✅ Beküldés és értékelés'}
            </button>
          ) : (
            <button className="btn" onClick={() => { setRes(null); setAnswers(qs.map(() => '')); }}>Újra megoldom</button>
          )}
          {!student && !isTeacher && <p className="small muted">A beküldéshez lépj be az osztálykódoddal.</p>}
          {prev.data?.attempts?.length > 0 && !res && (
            <p className="small muted">Korábbi eredményeid: {prev.data.attempts.slice(0, 5).map((a) => `${a.score}/${a.max}`).join(', ')}</p>
          )}
        </div>
      </div>
      </EraDesk>
    </div>
  );
}

// ---------- Tanári szerkesztő ----------
const EMPTY = { title: '', subject: 'tortenelem', topic: '', exam: '', level: 'kozep', intro: 'Olvassa el a forrást, és válaszoljon a kérdésekre!', body: '', images: [], questions: [], published: false, material_id: null };

export function SourceEditor() {
  const { id } = useParams();
  const isNew = id === 'uj';
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { isTeacher } = useAuth();
  const [src, setSrc] = useState(() => ({ ...EMPTY, subject: getSubject() }));
  const [keys, setKeys] = useState([]);
  const [loaded, setLoaded] = useState(isNew);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [gen, setGen] = useState({ material: params.get('anyag') || '', kind: params.get('anyag') ? 'kerdessor' : 'forras', count: 5, files: [] });
  const [genBusy, setGenBusy] = useState(false);
  const [upBusy, setUpBusy] = useState(false);
  const materials = useAsync(async () => {
    const { data } = await supabase.from('materials').select('id,title,topic,subject').order('title');
    return data || [];
  }, []);

  useEffect(() => {
    if (isNew || !isTeacher) return;
    (async () => {
      const { data, error } = await supabase.from('sources').select('*').eq('id', id).single();
      if (error) { setMsg({ err: true, text: error.message }); return; }
      const { data: k } = await supabase.from('source_keys').select('keys').eq('source_id', id).maybeSingle();
      setSrc(data); setKeys(k?.keys || []); setLoaded(true);
    })();
  }, [id, isTeacher]);

  if (!isTeacher) return <div className="container page"><p>Ez a tanári felület része. <Link to="/tanar">Tanári belépés</Link></p></div>;
  if (!loaded) return <div className="container page"><p className="muted">Betöltés…</p></div>;

  const upd = (p) => setSrc((s) => ({ ...s, ...p }));
  const updQ = (i, p) => upd({ questions: src.questions.map((q, j) => (j === i ? { ...q, ...p } : q)) });
  const setKey = (i, v) => setKeys((k) => { const n = [...k]; while (n.length <= i) n.push(''); n[i] = v; return n; });

  const addImages = async (fl) => {
    setUpBusy(true); setMsg(null);
    try {
      const up = await uploadFiles(fl, `forrasok/${isNew ? 'uj' : id}`);
      const imgs = up.filter((f) => /^image\//.test(f.mime));
      if (imgs.length < up.length) setMsg({ err: true, text: 'A forráshoz csak képet (JPG, PNG, WebP) lehet csatolni; PDF-ből készíts képernyőképet.' });
      upd({ images: [...src.images, ...imgs.map(({ path, name, mime }) => ({ path, name, mime, caption: '' }))] });
    } catch (e) { setMsg({ err: true, text: e.message }); }
    finally { setUpBusy(false); }
  };

  const generate = async () => {
    setGenBusy(true); setMsg(null);
    try {
      const r = await askAI({
        action: 'source_questions', kind: gen.kind, count: gen.count, level: src.level,
        material_id: gen.material || null, body: src.body,
        files: [...src.images, ...gen.files].map(({ path, name, mime }) => ({ path, name, mime })),
      });
      upd({
        title: src.title || r.title, intro: src.intro && src.intro !== EMPTY.intro ? src.intro : r.intro || src.intro,
        body: src.body || r.body, material_id: gen.material || src.material_id,
        questions: r.questions.map(({ q, points }) => ({ q, points })),
      });
      setKeys(r.questions.map((q) => q.key));
      setMsg({ text: `${r.questions.length} kérdés javítókulccsal elkészült. Nézd át, javíts, aztán mentsd el.` });
    } catch (e) { setMsg({ err: true, text: e.message }); }
    finally { setGenBusy(false); }
  };

  const save = async (publish) => {
    if (!src.title.trim()) return setMsg({ err: true, text: 'Adj címet a forrásnak.' });
    if (!src.questions.length) return setMsg({ err: true, text: 'Legalább egy kérdés kell.' });
    setBusy(true);
    const payload = {
      title: src.title.trim(), subject: src.subject, topic: src.topic || null, exam: src.exam || null, level: src.level,
      intro: src.intro, body: src.body, images: src.images, material_id: src.material_id || null,
      questions: src.questions.filter((q) => q.q.trim()).map((q) => ({ q: q.q.trim(), points: Number(q.points) || 1 })),
      published: publish ?? src.published,
    };
    const res = isNew ? await supabase.from('sources').insert(payload).select().single()
      : await supabase.from('sources').update(payload).eq('id', id).select().single();
    if (res.error) { setBusy(false); return setMsg({ err: true, text: res.error.message }); }
    const k = await supabase.from('source_keys').upsert({ source_id: res.data.id, keys: src.questions.map((_, i) => keys[i] || '') });
    setBusy(false);
    if (k.error) return setMsg({ err: true, text: k.error.message });
    toast(publish ? 'Közzétéve – a diákok már látják.' : 'Mentve.', 'ok');
    if (isNew) nav(`/tanar/forras/${res.data.id}`, { replace: true });
    else setSrc(res.data);
  };

  const remove = async () => {
    if (!confirm('Biztosan törlöd ezt a forrást a diákok eredményeivel együtt?')) return;
    const { error } = await supabase.from('sources').delete().eq('id', id);
    if (error) setMsg({ err: true, text: error.message }); else nav('/forrasok');
  };

  return (
    <div className="container page">
      <p><Link to="/forrasok">← Források</Link></p>
      <div className="row space wrap gap center-v">
        <h1>{isNew ? 'Új forrás' : src.title}</h1>
        <div className="row gap">
          <button className="btn" disabled={busy} onClick={() => save()}>Mentés</button>
          <button className="btn btn-primary" disabled={busy} onClick={() => save(!src.published)}>{src.published ? 'Visszavonás (vázlat)' : 'Közzététel'}</button>
        </div>
      </div>
      {msg && <div className={msg.err ? 'notice error' : 'notice'}>{msg.text}</div>}

      <div className="panel form">
        <label className="field-label">Cím</label>
        <input className="input" value={src.title} onChange={(e) => upd({ title: e.target.value })} placeholder="Pl. Az Aranybulla (1222) – érettségi forrás" />
        <div className="row gap wrap">
          <div><label className="field-label">Tantárgy</label>
            <select className="input" value={src.subject} onChange={(e) => upd({ subject: e.target.value })}>{Object.entries(SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div><label className="field-label">Korszak / témakör</label>
            <select className="input" value={src.topic || ''} onChange={(e) => upd({ topic: e.target.value })}><option value="">–</option>{ERAS.map((e) => <option key={e}>{e}</option>)}</select></div>
          <div><label className="field-label">Szint</label>
            <select className="input" value={src.level} onChange={(e) => upd({ level: e.target.value })}><option value="kozep">Középszint</option><option value="emelt">Emelt szint</option></select></div>
          <div className="grow"><label className="field-label">Honnan? (nem kötelező)</label>
            <input className="input" value={src.exam || ''} onChange={(e) => upd({ exam: e.target.value })} placeholder="Pl. 2019. május, középszint, 4. feladat" /></div>
        </div>
        <label className="field-label">Feladatleírás</label>
        <input className="input" value={src.intro || ''} onChange={(e) => upd({ intro: e.target.value })} />
        <label className="field-label">A forrás szövege (ha szöveges)</label>
        <textarea className="input" rows={7} value={src.body || ''} onChange={(e) => upd({ body: e.target.value })} placeholder="Másold be a forrásrészletet. Bekezdéseket üres sorral válassz el." />
        <label className="field-label">Képek (térkép, grafikon, karikatúra, fénykép, táblázat)</label>
        <div className="src-images edit">
          {src.images.map((im, i) => (
            <figure key={im.path}>
              <img src={publicUrl(im.path)} alt="" />
              <input className="input input-sm" value={im.caption || ''} placeholder="Képaláírás" onChange={(e) => upd({ images: src.images.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)) })} />
              <button className="btn btn-sm" onClick={() => upd({ images: src.images.filter((_, j) => j !== i) })}>Eltávolítás</button>
            </figure>
          ))}
          <label className="src-add">
            {upBusy ? 'Feltöltés…' : '＋ Kép feltöltése'}
            <input type="file" accept="image/*" multiple hidden disabled={upBusy} onChange={(e) => { addImages(e.target.files); e.target.value = ''; }} />
          </label>
        </div>
      </div>

      <details className="panel gen-panel" open={!src.questions.length}>
        <summary><b>✨ Kérdések és javítókulcs MI-vel</b></summary>
        <div className="seg">
          <button type="button" className={gen.kind === 'forras' ? 'active' : ''} onClick={() => setGen({ ...gen, kind: 'forras' })}>📜 Forráselemző feladat (a fenti forrásból)</button>
          <button type="button" className={gen.kind === 'kerdessor' ? 'active' : ''} onClick={() => setGen({ ...gen, kind: 'kerdessor' })}>📝 Nyílt kérdéssor egy tananyagból</button>
        </div>
        <label className="field-label">Tananyag a könyvtárból (nem kötelező)</label>
        <select className="input" value={gen.material} onChange={(e) => setGen({ ...gen, material: e.target.value })}>
          <option value="">– nincs –</option>
          {(materials.data || []).filter((m) => subjOf(m) === subjOf(src)).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
        <div className="row gap wrap center-v mt">
          <label className="btn btn-sm">⬆ Fájl az MI-nek (PDF, Word, kép)
            <input type="file" multiple hidden accept=".pdf,.docx,.pptx,.txt,image/*" onChange={async (e) => {
              const fl = e.target.files; e.target.value = '';
              try { const up = await uploadFiles(fl, 'ai-feltoltes'); setGen((g) => ({ ...g, files: [...g.files, ...up] })); } catch (err) { setMsg({ err: true, text: err.message }); }
            }} />
          </label>
          {gen.files.map((f) => <span key={f.path} className="chip">📄 {f.name}</span>)}
          <label className="small">Kérdések száma <select className="input input-sm" value={gen.count} onChange={(e) => setGen({ ...gen, count: +e.target.value })}>{[3, 4, 5, 6, 8, 10].map((n) => <option key={n}>{n}</option>)}</select></label>
        </div>
        <button className="btn btn-primary mt" disabled={genBusy} onClick={generate}>{genBusy ? 'Az MI dolgozik… (10–40 mp)' : '✨ Kérdések készítése'}</button>
        <p className="small muted">Korábbi érettségi feladatsorokból: másold be a forrás szövegét, vagy tölts fel róla képet, és a kérdéseket és a javítókulcsot is beírhatod kézzel – az eredeti feladatsor szerint.</p>
      </details>

      <h2 className="mt">Kérdések ({src.questions.length})</h2>
      {src.questions.map((q, i) => (
        <div key={i} className="panel qedit">
          <div className="row space center-v">
            <b>{i + 1}. kérdés</b>
            <div className="row gap center-v">
              <label className="small">Pont <input className="input input-sm" style={{ width: 64, minWidth: 0 }} type="number" min="1" max="10" value={q.points || 1} onChange={(e) => updQ(i, { points: +e.target.value })} /></label>
              <button className="icon-btn danger" onClick={() => { upd({ questions: src.questions.filter((_, j) => j !== i) }); setKeys((k) => k.filter((_, j) => j !== i)); }} aria-label="Törlés">🗑</button>
            </div>
          </div>
          <textarea className="input" rows={2} value={q.q} onChange={(e) => updQ(i, { q: e.target.value })} placeholder="A kérdés" />
          <textarea className="input small" rows={2} value={keys[i] || ''} onChange={(e) => setKey(i, e.target.value)} placeholder="Javítókulcs: a helyes válasz lényege, elfogadható változatok, részpontok (a diák csak beküldés után látja)" />
        </div>
      ))}
      <button className="btn" onClick={() => upd({ questions: [...src.questions, { q: '', points: 2 }] })}>＋ Új kérdés kézzel</button>

      {!isNew && <SourceResults id={id} />}
      {!isNew && <p className="mt"><button className="btn btn-sm danger" onClick={remove}>Forrás törlése</button></p>}
    </div>
  );
}

function SourceResults({ id }) {
  const res = useAsync(async () => {
    const { data, error } = await supabase.rpc('source_results', { p_source: id });
    if (error) throw error;
    return data || [];
  }, [id]);
  const [open, setOpen] = useState(null);
  const avg = useMemo(() => {
    const r = res.data || [];
    return r.length ? Math.round(r.reduce((a, x) => a + (x.max ? x.score / x.max : 0), 0) / r.length * 100) : null;
  }, [res.data]);
  return (
    <section className="mt">
      <h2>Eredmények {avg != null && <span className="muted small">· átlag {avg}%</span>}</h2>
      {res.data?.length === 0 && <p className="muted">Még senki sem oldotta meg.</p>}
      {res.data?.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Diák</th><th>Osztály</th><th>Pont</th><th>Mikor</th><th /></tr></thead>
            <tbody>
              {res.data.map((r, i) => (
                <Fragment key={i}>
                  <tr><td>{r.nickname}</td><td>{r.class}</td><td><b>{r.score}</b> / {r.max}</td><td className="small">{new Date(r.at).toLocaleString('hu-HU')}</td>
                    <td><button className="btn btn-sm" onClick={() => setOpen(open === i ? null : i)}>{open === i ? 'Bezár' : 'Válaszok'}</button></td></tr>
                  {open === i && (
                    <tr><td colSpan={5}>
                      {(r.answers || []).map((a, k) => (
                        <p key={k} className="small"><b>{k + 1}.</b> {a || <i className="muted">üres</i>} <span className="muted">→ {r.result?.items?.[k]?.points}/{r.result?.items?.[k]?.max}: {r.result?.items?.[k]?.feedback}</span></p>
                      ))}
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}


// nyomtatható feladatlap a kijelölt forrásokból: forrás + „Tény rögzítése (1 p) / Megállapítás (2 p)” sorok
function Worksheet({ list, onClose }) {
  return (
    <div className="ws-wrap">
      <div className="row gap no-print"><button className="btn btn-primary" onClick={() => window.print()}>🖨️ Nyomtatás / PDF</button><button className="btn" onClick={onClose}>✕ Bezárás</button></div>
      <article className="ws-sheet">
        <header><h2>Forráselemzés – feladatlap</h2><span>Név: ……………………………… Osztály: ……… Dátum: ………</span></header>
        {list.map((s, i) => (
          <section key={s.id} className="ws-item">
            <h3>{i + 1}. {s.title}</h3>
            {(s.images || []).map((im) => <img key={im.path} src={publicUrl(im.path)} alt="" />)}
            {s.body && <div className="ws-text">{String(s.body).slice(0, 2500)}{String(s.body).length > 2500 ? ' […]' : ''}</div>}
            {(s.questions || []).map((q, j) => <div key={j} className="ws-q"><b>{q.q}</b> <span>(… / {q.points || 1} p)</span><div className="ws-lines" /></div>)}
          </section>
        ))}
        <footer className="small">Összesen: … / {list.reduce((a, s) => a + (s.questions || []).reduce((b, q) => b + (Number(q.points) || 1), 0), 0)} pont</footer>
      </article>
    </div>
  );
}
