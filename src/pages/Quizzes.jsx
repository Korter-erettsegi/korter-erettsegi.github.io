import { frissCim } from '../fajlJegy.js';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSubject, SubjectTabs, subjOf, getSubject } from '../subject.jsx';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import { askAI, ANSWER_STYLES } from '../ai.js';
import { uploadFiles } from '../upload.js';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { SUBJECTS, loadLexika } from '../data.js';

const emptyQ = () => ({ q: '', o: ['', '', '', ''], c: 0, e: '', t: 20 });
const TIMES = [10, 20, 30, 45, 60, 90];

function needTeacher(isTeacher) {
  if (isTeacher) return null;
  return (
    <div className="container page narrow">
      <h1>Kvízek</h1>
      <p>Ez az oldal a tanároknak szól. <Link to="/tanar">Tanári belépés</Link></p>
    </div>
  );
}

// Hiányzó 05_kviz_ai.sql esetén érthető üzenet
function dbError(e) {
  const m = e?.message || String(e);
  if (/relation .* does not exist|Could not find the table|schema cache/i.test(m)) {
    return 'A kvízekhez le kell futtatni a supabase/05_kviz_ai.sql fájlt a Supabase SQL Editorban.';
  }
  return m;
}

async function startGame(quizId, navigate) {
  const { data, error } = await supabase.rpc('game_create', { p_quiz: quizId });
  if (error) return alert(dbError(error));
  navigate(`/tanar/jatek/${data.id}`);
}

// ======================= Lista =======================
export function QuizList() {
  const { isTeacher } = useAuth();
  const navigate = useNavigate();
  const [reload, setReload] = useState(0);
  const [subject] = useSubject();
  const list = useAsync(async () => {
    if (!isTeacher) return [];
    const { data, error } = await supabase.from('quizzes')
      .select('id,title,subject,topic,questions,updated_at,quiz_assignments(count)')
      .order('updated_at', { ascending: false });
    if (error) throw new Error(dbError(error));
    return data;
  }, [isTeacher, reload]);

  const blocked = needTeacher(isTeacher);
  if (blocked) return blocked;

  const remove = async (q) => {
    if (!confirm(`Törlöd a(z) „${q.title}” kvízt? A kiadások és eredmények is törlődnek.`)) return;
    const { error } = await supabase.from('quizzes').delete().eq('id', q.id);
    if (error) alert(error.message); else setReload((r) => r + 1);
  };

  return (
    <div className="container page">
      <p><Link to="/tanar">← Tanári felület</Link></p>
      <div className="row space center-v wrap gap">
        <div>
          <h1>Kvízek és játékok</h1>
          <p className="lead">Készíts kvízt egy feltöltött tananyagból az MI segítségével, aztán indítsd élő játékként, add ki tesztként vagy gyakorlásra.</p>
        </div>
        <Link to="/tanar/kviz/uj" className="btn btn-primary">＋ Új kvíz</Link>
      </div>
      <SubjectTabs counts={{ tortenelem: (list.data || []).filter((q) => subjOf(q) === 'tortenelem').length, foldrajz: (list.data || []).filter((q) => subjOf(q) === 'foldrajz').length }} />
      {list.loading && <p className="muted">Betöltés…</p>}
      {list.error && <div className="notice error">{list.error.message}</div>}
      {list.data && list.data.length === 0 && (
        <div className="empty">Még nincs kvíz. Kezdd az „Új kvíz” gombbal, vagy egy tananyag oldalán a „Kvíz ebből” gombbal.</div>
      )}
      <div className="quiz-grid">
        {(list.data || []).filter((q) => subjOf(q) === subject).map((q) => (
          <div key={q.id} className="card quiz-card">
            <div className="badges">
              <span className={`badge subj-${q.subject}`}>{SUBJECTS[q.subject] || q.subject}</span>
              <span className="badge">{q.questions.length} kérdés</span>
              {q.quiz_assignments?.[0]?.count > 0 && <span className="badge">{q.quiz_assignments[0].count} kiadás</span>}
            </div>
            <h3>{q.title}</h3>
            {q.topic && <div className="muted small">{q.topic}</div>}
            <div className="row gap wrap mt">
              <button className="btn btn-primary btn-sm" disabled={!q.questions.length} onClick={() => startGame(q.id, navigate)}>▶ Élő játék</button>
              <Link className="btn btn-sm" to={`/tanar/kviz/${q.id}`}>Szerkesztés és kiadás</Link>
              <button className="icon-btn danger" title="Törlés" onClick={() => remove(q)}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ======================= Szerkesztő =======================
export function QuizEditor() {
  const { isTeacher } = useAuth();
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const isNew = id === 'uj';
  const [quiz, setQuiz] = useState({ title: '', subject: getSubject(), topic: '', material_id: params.get('anyag') || null, questions: [] });
  const [loaded, setLoaded] = useState(isNew);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [dirty, setDirty] = useState(false);

  // generálás
  const [gen, setGen] = useState({ material: params.get('anyag') || '', text: '', count: 10, level: 'kozep', focus: '', mode: 'append', kind: params.get('tipus') === 'abra' ? 'abra' : 'mc', files: [] });
  const [upBusy, setUpBusy] = useState(false);
  const [genBusy, setGenBusy] = useState(false);
  // lecke, érettségi vagy emelt szóbeli témakör: a kör követelményelemei adják a Mentornak a forrásszöveget
  const kor = useKor(); const kvLex = useAsync(loadLexika, []); const kvElemek = useMemo(() => (kvLex.data || []).filter((i) => i.s === quiz.subject && (gen.level === 'emelt' || i.l === 'kozep')), [kvLex.data, quiz.subject, gen.level]);
  const korSzoveg = () => (kor.mas && kor.kor.v ? `Csak ehhez a körhöz készüljön kérdés: ${kor.cim}. A kör követelményelemei:\n${kvElemek.filter(kor.szuro).slice(0, 70).map((i) => `${i.t}: ${i.e || i.x}`).join('\n')}` : '');

  const materials = useAsync(async () => {
    if (!isTeacher) return [];
    const { data } = await supabase.from('materials').select('id,title,subject,topic').order('updated_at', { ascending: false });
    return data || [];
  }, [isTeacher]);

  useEffect(() => {
    if (isNew || !isTeacher) return;
    supabase.from('quizzes').select('*').eq('id', id).single().then(({ data, error }) => {
      if (error) setMsg({ err: true, text: dbError(error) });
      else setQuiz(data);
      setLoaded(true);
    });
  }, [id, isTeacher]);

  // új kvíznél a kiválasztott tananyag adatait átvesszük
  useEffect(() => {
    if (!isNew || !gen.material || !materials.data) return;
    const m = materials.data.find((x) => x.id === gen.material);
    if (m) setQuiz((q) => ({ ...q, material_id: m.id, subject: m.subject, topic: q.topic || m.topic || '', title: q.title || m.title }));
  }, [gen.material, materials.data]);

  const blocked = needTeacher(isTeacher);
  if (blocked) return blocked;
  if (!loaded) return <div className="container page"><p className="muted">Betöltés…</p></div>;

  const upd = (patch) => { setQuiz((q) => ({ ...q, ...patch })); setDirty(true); };
  const updQ = (i, patch) => upd({ questions: quiz.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  const move = (i, d) => {
    const qs = [...quiz.questions];
    const j = i + d;
    if (j < 0 || j >= qs.length) return;
    [qs[i], qs[j]] = [qs[j], qs[i]];
    upd({ questions: qs });
  };

  const generate = async () => {
    if (!gen.material && !(kor.mas && kor.kor.v) && !gen.files.length && gen.text.trim().length < 80) {
      setMsg({ err: true, text: 'Válassz tananyagot, tölts fel fájlt, vagy illessz be legalább néhány mondatnyi szöveget.' });
      return;
    }
    setGenBusy(true);
    setMsg(null);
    try {
      const res = await askAI({
        action: 'quiz', material_id: gen.material || null, text: [korSzoveg(), gen.text].filter(Boolean).join('\n\n'), count: gen.count, level: gen.level, focus: gen.focus,
        mode: gen.kind, files: gen.files.map(({ path, name, mime, size }) => ({ path, name, mime, size })),
      });
      upd({
        title: quiz.title || kor.cim || res.title,
        material_id: gen.material || quiz.material_id,
        questions: gen.mode === 'replace' ? res.questions : [...quiz.questions, ...res.questions],
      });
      setMsg({ text: `${res.questions.length} kérdés elkészült. Nézd át őket, javíts, ahol kell, aztán mentsd el a kvízt.` });
    } catch (e) {
      setMsg({ err: true, text: e.message });
    } finally {
      setGenBusy(false);
    }
  };

  const problems = quiz.questions.map((q, i) => {
    if (!q.q.trim()) return `${i + 1}. kérdés: hiányzik a kérdés szövege.`;
    if (q.o.filter((x) => x.trim()).length < 2) return `${i + 1}. kérdés: legalább két válasz kell.`;
    if (!q.o[q.c]?.trim()) return `${i + 1}. kérdés: a helyesnek jelölt válasz üres.`;
    return null;
  }).filter(Boolean);

  const save = async () => {
    if (!quiz.title.trim()) return setMsg({ err: true, text: 'Adj címet a kvíznek.' });
    if (problems.length) return setMsg({ err: true, text: problems[0] });
    setSaving(true);
    // üres válaszlehetőségek kihagyása (a helyes sorszám igazítása)
    const questions = quiz.questions.map((q) => {
      const keep = q.o.map((x, i) => [x.trim(), i]).filter(([x]) => x);
      return { q: q.q.trim(), o: keep.map(([x]) => x), c: keep.findIndex(([, i]) => i === q.c), e: (q.e || '').trim(), t: q.t || 20, ...(q.img ? { img: q.img } : {}) };
    });
    const payload = { title: quiz.title.trim(), subject: quiz.subject, topic: quiz.topic?.trim() || null, material_id: quiz.material_id || null, questions };
    const res = isNew
      ? await supabase.from('quizzes').insert(payload).select().single()
      : await supabase.from('quizzes').update(payload).eq('id', id).select().single();
    setSaving(false);
    if (res.error) return setMsg({ err: true, text: dbError(res.error) });
    setDirty(false);
    setMsg({ text: 'Mentve.' });
    if (isNew) navigate(`/tanar/kviz/${res.data.id}`, { replace: true });
    else setQuiz(res.data);
  };

  return (
    <div className="container page">
      <p><Link to="/tanar/kvizek">← Kvízek</Link></p>
      <div className="row space center-v wrap gap">
        <h1>{isNew ? 'Új kvíz' : quiz.title || 'Kvíz'}</h1>
        <div className="row gap">
          {!isNew && <button className="btn" disabled={dirty || !quiz.questions.length} title={dirty ? 'Előbb mentsd el' : ''} onClick={() => startGame(id, navigate)}>▶ Élő játék</button>}
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Mentés…' : dirty || isNew ? 'Mentés' : 'Mentve ✓'}</button>
        </div>
      </div>
      {msg && <div className={msg.err ? 'notice error' : 'notice'}>{msg.text}</div>}

      <div className="panel form">
        <label className="field-label">Cím</label>
        <input className="input" value={quiz.title} onChange={(e) => upd({ title: e.target.value })} placeholder="Pl. Mohács és az ország három részre szakadása" />
        <div className="row gap wrap">
          <div>
            <label className="field-label">Tantárgy</label>
            <select className="input" value={quiz.subject} onChange={(e) => upd({ subject: e.target.value })}>
              {Object.entries(SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="grow">
            <label className="field-label">Témakör</label>
            <input className="input" value={quiz.topic || ''} onChange={(e) => upd({ topic: e.target.value })} />
          </div>
        </div>
      </div>

      <details className="panel gen-panel" open={quiz.questions.length === 0}>
        <summary><b>✨ Kérdések készítése MI-vel egy tananyagból</b></summary>
        <p className="muted small">Az MI elolvassa a tananyag szövegét és a csatolt fájlokat (PDF, kép, illusztrált tanulólap, Word, PowerPoint), és feleletválasztós kérdéseket készít belőlük – teszthez, gyakorló kvízhez vagy élő (Kahoot-típusú) osztályjátékhoz. Mentés előtt mindig nézd át őket!</p>
        <label className="field-label">Feladat típusa</label>
        <div className="seg">
          <button type="button" className={gen.kind === 'mc' ? 'active' : ''} onClick={() => setGen({ ...gen, kind: 'mc' })}>🧩 Feleletválasztós kvíz</button>
          <button type="button" className={gen.kind === 'abra' ? 'active' : ''} onClick={() => setGen({ ...gen, kind: 'abra' })}>🖼️ Ábraelemzés</button>
          <Link className="seg-link" to={`/tanar/forras/uj${gen.material ? `?anyag=${gen.material}` : ''}`}>📜 Nyílt kérdéssor / forráselemzés →</Link>
        </div>
        {gen.kind === 'abra' && <p className="small muted">Ábraelemzéshez kép kell (térkép, grafikon, karikatúra, fotó, illusztrált tanulólap – JPG/PNG/WebP). Minden kérdés mellett megjelenik a kép.</p>}
        <label className="field-label">Fájl feltöltése közvetlenül (nem kötelező)</label>
        <div className="row gap wrap center-v">
          <label className="btn btn-sm">
            {upBusy ? 'Feltöltés…' : '⬆ Fájl(ok) kiválasztása'}
            <input type="file" multiple hidden accept=".pdf,.docx,.pptx,.txt,image/*" disabled={upBusy} onChange={async (e) => {
              const fl = e.target.files; e.target.value = '';
              setUpBusy(true); setMsg(null);
              try { const up = await uploadFiles(fl, 'ai-feltoltes'); setGen((g) => ({ ...g, files: [...g.files, ...up] })); }
              catch (err) { setMsg({ err: true, text: err.message }); }
              finally { setUpBusy(false); }
            }} />
          </label>
          {gen.files.map((f, k) => (
            <span key={f.path} className="chip">
              {/^image\//.test(f.mime) ? <img src={f.url} alt="" className="gen-thumb" /> : '📄'} {f.name}
              <button type="button" className="icon-btn" onClick={() => setGen((g) => ({ ...g, files: g.files.filter((_, j) => j !== k) }))} aria-label="Eltávolítás">✕</button>
            </span>
          ))}
        </div>
        <KorValaszto k={kor} targy={quiz.subject} elemek={kvElemek} min={4} felirat="Miből kérdezzen?" egyseg="követelményelem" tema={<>
        <label className="field-label">Tananyag a könyvtárból</label>
        <select className="input" value={gen.material} onChange={(e) => setGen({ ...gen, material: e.target.value })}>
          <option value="">– nincs, csak a beillesztett szövegből –</option>
          {(materials.data || []).filter((m) => subjOf(m) === quiz.subject).map((m) => <option key={m.id} value={m.id}>{m.title}{m.topic ? ` · ${m.topic}` : ''}</option>)}
        </select></>} />
        <label className="field-label">Szöveg beillesztése (nem kötelező)</label>
        <textarea className="input" rows={4} value={gen.text} onChange={(e) => setGen({ ...gen, text: e.target.value })} placeholder="Ide bemásolhatsz tankönyvi részt, vázlatot vagy forrásszöveget." />
        <div className="row gap wrap">
          <div>
            <label className="field-label">Kérdések száma</label>
            <select className="input" value={gen.count} onChange={(e) => setGen({ ...gen, count: Number(e.target.value) })}>
              {[5, 8, 10, 12, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Nehézség</label>
            <select className="input" value={gen.level} onChange={(e) => setGen({ ...gen, level: e.target.value })}>
              <option value="kozep">Középszint</option>
              <option value="emelt">Emelt szint</option>
            </select>
          </div>
          <div className="grow">
            <label className="field-label">Mire figyeljen? (nem kötelező)</label>
            <input className="input" value={gen.focus} onChange={(e) => setGen({ ...gen, focus: e.target.value })} placeholder="Pl. évszámok és helyszínek; ne legyenek túl könnyűek" />
          </div>
        </div>
        {quiz.questions.length > 0 && (
          <div className="row gap mt">
            <label className="check small"><input type="radio" checked={gen.mode === 'append'} onChange={() => setGen({ ...gen, mode: 'append' })} /> hozzáadás a meglévőkhöz</label>
            <label className="check small"><input type="radio" checked={gen.mode === 'replace'} onChange={() => setGen({ ...gen, mode: 'replace' })} /> a meglévők cseréje</label>
          </div>
        )}
        <button className="btn btn-primary mt" onClick={generate} disabled={genBusy}>
          {genBusy ? 'Az MI dolgozik… (10–40 másodperc)' : '✨ Kérdések készítése'}
        </button>
      </details>

      <h2 className="mt">Kérdések ({quiz.questions.length})</h2>
      {quiz.questions.map((q, i) => (
        <div key={i} className="panel qedit">
          <div className="row space center-v">
            <b>{i + 1}. kérdés</b>
            <div className="row gap center-v">
              <select className="input input-sm" value={q.t || 20} onChange={(e) => updQ(i, { t: Number(e.target.value) })} title="Idő az élő játékban">
                {TIMES.map((t) => <option key={t} value={t}>{t} mp</option>)}
              </select>
              <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Fel">↑</button>
              <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === quiz.questions.length - 1} aria-label="Le">↓</button>
              <button className="icon-btn danger" onClick={() => upd({ questions: quiz.questions.filter((_, j) => j !== i) })} aria-label="Törlés">🗑</button>
            </div>
          </div>
          {q.img && (
            <div className="qimg">
              <img src={frissCim(q.img)} alt="A kérdéshez tartozó ábra" />
              <button type="button" className="btn btn-sm" onClick={() => updQ(i, { img: undefined })}>Kép eltávolítása</button>
            </div>
          )}
          <textarea className="input" rows={2} value={q.q} onChange={(e) => updQ(i, { q: e.target.value })} placeholder="A kérdés szövege" />
          <div className="qopts">
            {[0, 1, 2, 3].map((k) => (
              <label key={k} className={q.c === k ? 'qopt ok' : 'qopt'} style={{ '--ans': ANSWER_STYLES[k].color }}>
                <input type="radio" name={`c${i}`} checked={q.c === k} onChange={() => updQ(i, { c: k })} title="Ez a helyes válasz" />
                <span className="qshape" aria-hidden="true">{ANSWER_STYLES[k].shape}</span>
                <input className="input" value={q.o[k] || ''} placeholder={k < 2 ? `${k + 1}. válasz` : `${k + 1}. válasz (nem kötelező)`}
                  onChange={(e) => { const o = [...q.o]; while (o.length < 4) o.push(''); o[k] = e.target.value; updQ(i, { o }); }} />
              </label>
            ))}
          </div>
          <input className="input small" value={q.e || ''} onChange={(e) => updQ(i, { e: e.target.value })} placeholder="Magyarázat (a megoldás után látják a diákok)" />
        </div>
      ))}
      <button className="btn" onClick={() => upd({ questions: [...quiz.questions, emptyQ()] })}>＋ Új kérdés kézzel</button>

      {!isNew && <Assignments quizId={id} dirty={dirty} count={quiz.questions.length} />}
    </div>
  );
}

// ======================= Kiadás és eredmények =======================
function Assignments({ quizId, dirty, count }) {
  const [reload, setReload] = useState(0);
  const [form, setForm] = useState({ class_id: '', mode: 'test', due: '', show_answers: true });
  const [open, setOpen] = useState(null);
  const [msg, setMsg] = useState(null);

  const classes = useAsync(async () => {
    const { data } = await supabase.from('classes').select('id,name,active').order('name');
    return (data || []).filter((c) => c.active);
  }, []);
  const list = useAsync(async () => {
    const { data, error } = await supabase.from('quiz_assignments')
      .select('id,mode,due_at,active,created_at,show_answers,classes(name),quiz_attempts(count)')
      .eq('quiz_id', quizId).order('created_at', { ascending: false });
    if (error) throw new Error(dbError(error));
    return data;
  }, [quizId, reload]);

  const assign = async () => {
    if (!form.class_id) return setMsg({ err: true, text: 'Válassz osztályt.' });
    if (form.mode === 'test' && !form.due) return setMsg({ err: true, text: 'Tesztnél adj meg határidőt.' });
    const { error } = await supabase.from('quiz_assignments').insert({
      quiz_id: quizId, class_id: form.class_id, mode: form.mode, show_answers: form.show_answers,
      due_at: form.due ? new Date(form.due).toISOString() : null,
    });
    if (error) return setMsg({ err: true, text: dbError(error) });
    setMsg({ text: 'Kiadva. A diákok a Feladatok oldalon látják.' });
    setReload((r) => r + 1);
  };

  const toggle = async (a) => {
    await supabase.from('quiz_assignments').update({ active: !a.active }).eq('id', a.id);
    setReload((r) => r + 1);
  };
  const remove = async (a) => {
    if (!confirm('Törlöd ezt a kiadást az eredményekkel együtt?')) return;
    await supabase.from('quiz_assignments').delete().eq('id', a.id);
    setReload((r) => r + 1);
  };

  return (
    <section className="mt">
      <h2>Kiadás az osztálynak</h2>
      <div className="panel form">
        {dirty && <div className="notice small">Előbb mentsd el a kvízt, hogy a diákok a legfrissebb változatot kapják.</div>}
        <div className="row gap wrap">
          <div>
            <label className="field-label">Osztály</label>
            <select className="input" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })}>
              <option value="">– válassz –</option>
              {(classes.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Forma</label>
            <div className="seg">
              <button className={form.mode === 'test' ? 'on' : ''} onClick={() => setForm({ ...form, mode: 'test' })}>📝 Teszt határidővel</button>
              <button className={form.mode === 'practice' ? 'on' : ''} onClick={() => setForm({ ...form, mode: 'practice' })}>🔁 Gyakorló kvíz</button>
            </div>
          </div>
          <div>
            <label className="field-label">Határidő {form.mode === 'practice' && '(nem kötelező)'}</label>
            <input className="input" type="datetime-local" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
          </div>
        </div>
        {form.mode === 'test' && (
          <label className="check small mt"><input type="checkbox" checked={form.show_answers} onChange={(e) => setForm({ ...form, show_answers: e.target.checked })} /> Beadás után a diák lássa a helyes válaszokat és a magyarázatokat</label>
        )}
        <p className="muted small">{form.mode === 'test'
          ? 'Teszt: minden diák egyszer oldhatja meg a határidőig; a pontszámokat itt látod.'
          : 'Gyakorló kvíz: a diák akárhányszor megoldhatja, minden válasz után azonnal látja, jó volt-e.'}</p>
        <button className="btn btn-primary" onClick={assign} disabled={!count || dirty}>📤 Kiadás</button>
        {msg && <div className={msg.err ? 'notice error small mt' : 'notice small mt'}>{msg.text}</div>}
      </div>

      {list.error && <div className="notice error">{list.error.message}</div>}
      {(list.data || []).length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Osztály</th><th>Forma</th><th>Határidő</th><th>Megoldások</th><th /></tr></thead>
            <tbody>
              {list.data.map((a) => (
                <ResultRow key={a.id} a={a} open={open === a.id} onOpen={() => setOpen(open === a.id ? null : a.id)} onToggle={() => toggle(a)} onRemove={() => remove(a)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ResultRow({ a, open, onOpen, onToggle, onRemove }) {
  const res = useAsync(async () => {
    if (!open) return null;
    const { data: at } = await supabase.from('quiz_attempts')
      .select('id,score,max,answers,finished_at,class_members(nickname)').eq('assignment_id', a.id).order('finished_at');
    const { data: as } = await supabase.from('quiz_assignments').select('quizzes(questions),class_id').eq('id', a.id).single();
    const { data: mem } = await supabase.from('class_members').select('id,nickname').eq('class_id', as.class_id).order('nickname');
    return { attempts: at || [], questions: as?.quizzes?.questions || [], members: mem || [] };
  }, [open, a.id]);

  const stats = useMemo(() => {
    if (!res.data) return null;
    const { attempts, questions, members } = res.data;
    // diákonként a legjobb (tesztnél az egyetlen) megoldás
    const best = new Map();
    attempts.forEach((t) => {
      const n = t.class_members?.nickname || '?';
      const cur = best.get(n);
      if (!cur || t.score > cur.score) best.set(n, { ...t, tries: (cur?.tries || 0) + 1 });
      else cur.tries += 1;
    });
    const perQ = questions.map((q, i) => {
      const done = attempts.filter((t) => Array.isArray(t.answers));
      const ok = done.filter((t) => Number(t.answers[i]) === q.c).length;
      return { q: q.q, pct: done.length ? Math.round((ok / done.length) * 100) : 0 };
    });
    const missing = members.filter((m) => !best.has(m.nickname)).map((m) => m.nickname);
    return { best: [...best.entries()].sort((x, y) => y[1].score - x[1].score), perQ, missing };
  }, [res.data]);

  return (
    <>
      <tr className={a.active ? '' : 'muted'}>
        <td>{a.classes?.name}</td>
        <td>{a.mode === 'test' ? '📝 Teszt' : '🔁 Gyakorló'}{!a.active && ' (lezárva)'}</td>
        <td className="small">{a.due_at ? new Date(a.due_at).toLocaleString('hu-HU', { dateStyle: 'short', timeStyle: 'short' }) : '–'}</td>
        <td>{a.quiz_attempts?.[0]?.count || 0}</td>
        <td className="nowrap">
          <button className="btn btn-sm" onClick={onOpen}>{open ? 'Bezár' : 'Eredmények'}</button>
          <button className="btn btn-sm btn-ghost" onClick={onToggle}>{a.active ? 'Lezárás' : 'Újranyitás'}</button>
          <button className="icon-btn danger" onClick={onRemove} aria-label="Törlés">🗑</button>
        </td>
      </tr>
      {open && (
        <tr><td colSpan={5}>
          {!stats && <p className="muted">Betöltés…</p>}
          {stats && (
            <div className="results">
              <div>
                <h4>Diákok</h4>
                {stats.best.length === 0 && <p className="muted small">Még senki nem oldotta meg.</p>}
                <ol className="result-list">
                  {stats.best.map(([n, t]) => (
                    <li key={n}><b>{n}</b> <span>{t.score}/{t.max} ({Math.round((t.score / Math.max(1, t.max)) * 100)}%)</span>{t.tries > 1 && <span className="muted small"> · {t.tries} próbálkozás</span>}</li>
                  ))}
                </ol>
                {stats.missing.length > 0 && <p className="small muted">Még nem oldotta meg: {stats.missing.join(', ')}</p>}
              </div>
              <div>
                <h4>Kérdésenként (helyes válaszok aránya)</h4>
                {stats.perQ.map((p, i) => (
                  <div key={i} className="qstat">
                    <span className="small">{i + 1}. {p.q}</span>
                    <div className="bar"><span style={{ width: `${p.pct}%`, background: p.pct < 50 ? 'var(--bad)' : 'var(--hist)' }} /></div>
                    <b className="small">{p.pct}%</b>
                  </div>
                ))}
              </div>
            </div>
          )}
        </td></tr>
      )}
    </>
  );
}
