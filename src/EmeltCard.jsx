// Kezdőlap: az Emelt szóbeli 2027 témakörei. Csak az látja, akinek a tanár megosztotta;
// a tanár a „Kik láthatják?” gombbal osztályonként vagy diákonként választ.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';
import { useEmeltAccess, EMELT_FEATURE } from './features.js';
import { toast } from './hero.jsx';
import { MenuIcon } from './ui/kit.jsx';

// „Ki láthatja?” választó: osztályonként vagy diákonként kapcsol egy funkciót (feature_classes)
// rejto: ha meg van adva, csak ott kell megosztani, ahol ez a sor megvan (például nincs_foldrajz), máshol mindenki látja; link: másolható hivatkozás
export function SharePicker({ onClose, feature = EMELT_FEATURE, cim = 'Ki láthatja az Emelt szóbeli témaköröket?', leiras = 'Akit kipipálsz, annak a kezdőlapján és a Tanulás fülön megjelenik a 30 emelt szóbeli témakör, és a leckékből játszhat is. A többiek nem látják.', rejto = '', link = '' }) {
  const [classes, setClasses] = useState([]);
  const [cls, setCls] = useState('');
  const [students, setStudents] = useState(null);
  const [on, setOn] = useState(new Set()); // a megosztás kulcsai ebben az osztályban
  const [alapbol, setAlapbol] = useState(false); // ebben az osztályban megosztás nélkül is mindenki látja
  const [masolva, setMasolva] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from('classes').select('id,name').order('name').then(({ data }) => {
      setClasses(data || []);
      if (data?.length) setCls((c) => c || data[0].id);
    });
  }, []);
  useEffect(() => {
    if (!cls) return;
    let off = false;
    setStudents(null);
    (async () => {
      const [{ data: st, error }, { data: f }, { data: rej, error: rejHiba }] = await Promise.all([
        supabase.rpc('teacher_progress', { p_class: cls }),
        supabase.from('feature_classes').select('feature').eq('class_id', cls).like('feature', `${feature}%`),
        rejto ? supabase.from('feature_classes').select('feature').eq('class_id', cls).eq('feature', rejto) : { data: null },
      ]);
      if (off) return;
      if (error) toast(error.message, 'bad');
      setStudents([...(st || [])].sort((a, b) => String(a.nickname).localeCompare(String(b.nickname), 'hu')));
      setOn(new Set((f || []).map((x) => x.feature)));
      setAlapbol(Boolean(rejto && !rejHiba && !rej?.length));
    })();
    return () => { off = true; };
  }, [cls]);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const set = async (feature, want) => {
    setBusy(true);
    const { error } = want
      ? await supabase.from('feature_classes').insert({ feature, class_id: cls })
      : await supabase.from('feature_classes').delete().eq('feature', feature).eq('class_id', cls);
    setBusy(false);
    if (error) { toast(error.message, 'bad'); return false; }
    setOn((s) => { const n = new Set(s); if (want) n.add(feature); else n.delete(feature); return n; });
    return true;
  };
  const whole = on.has(feature);
  const key = (id) => `${feature}:${id}`;
  const setAll = async (want) => {
    for (const s of students || []) { if (on.has(key(s.id)) !== want) { if (!(await set(key(s.id), want))) return; } }
  };
  const masol = async () => {
    try { await navigator.clipboard.writeText(link); setMasolva(true); setTimeout(() => setMasolva(false), 1800); } catch { /* nincs vágólap, a mezőből kimásolható */ }
  };
  const n = (students || []).filter((s) => whole || on.has(key(s.id))).length;

  return (
    <div className="modal-back" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal emelt-share" role="dialog" aria-modal="true" aria-label={cim}>
        <div className="row space center-v"><h2 className="m0">Ki láthatja?</h2><button className="btn btn-sm" onClick={onClose}>✕</button></div>
        <p className="small muted">{leiras}</p>
        <div className="seg wrap">{classes.map((c) => <button key={c.id} className={cls === c.id ? 'on' : ''} onClick={() => setCls(c.id)}>{c.name}</button>)}</div>
        {students === null ? <p className="muted">Betöltés…</p> : alapbol ? (
          <p className="notice">Ebben az osztályban a földrajz be van kapcsolva, ezért itt minden diák látja. Nem kell külön megosztani.</p>
        ) : (
          <>
            <label className="check emelt-whole"><input type="checkbox" checked={whole} disabled={busy} onChange={(e) => set(feature, e.target.checked)} /> <b>Az egész osztály</b> (az új diákok is)</label>
            {!whole && (
              <>
                <div className="row gap wrap"><button className="btn btn-sm" disabled={busy} onClick={() => setAll(true)}>Mindenkit kijelöl</button><button className="btn btn-sm" disabled={busy} onClick={() => setAll(false)}>Senkit</button></div>
                <ul className="emelt-students">
                  {students.map((s) => (
                    <li key={s.id}><label className="check"><input type="checkbox" checked={on.has(key(s.id))} disabled={busy} onChange={(e) => set(key(s.id), e.target.checked)} /> {s.nickname}</label></li>
                  ))}
                  {!students.length && <li className="muted">Ebben az osztályban még nincs diák.</li>}
                </ul>
              </>
            )}
            <p className="small"><b>{n}</b> / {students.length} diák látja ebben az osztályban.</p>
          </>
        )}
        {link && (
          <div className="row gap mt-s">
            <input className="input grow small" readOnly value={link} aria-label="Link a diáknak" onFocus={(e) => e.target.select()} />
            <button type="button" className="btn btn-primary" onClick={masol}>{masolva ? 'Másolva ✓' : 'Link másolása'}</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EmeltCard({ to = '/szobeli-emelt' }) {
  const { isTeacher } = useAuth();
  const ok = useEmeltAccess();
  const [pick, setPick] = useState(false);
  if (!ok) return null;
  return (
    <div className="start-emelt">
      <Link to={to} className="start-konyv">
        <MenuIcon name="iskola" size={56} />
        <span className="start-konyv-t"><b>Emelt szóbeli, 30 témakör</b><span>A 2027-es hivatalos témakörök kidolgozva, Cornell-jegyzettel, térképpel és feladatokkal.</span></span>
        <span className="start-konyv-go">Megnyitom →</span>
      </Link>
      <p className="start-emelt-sor"><Link to="/konyv?kotet=emelt">Lapozható emelt könyvként</Link>
        {isTeacher && <button className="btn btn-sm" onClick={() => setPick(true)}>Kik láthatják?</button>}</p>
      {pick && <SharePicker onClose={() => setPick(false)} />}
    </div>
  );
}
