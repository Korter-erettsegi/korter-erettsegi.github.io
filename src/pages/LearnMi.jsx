// Tanulok → Mesterséges intelligencia fül: a „Mesterséges intelligencia a kutatásban” (DEMIK) tananyag fejezetei és leckéi.
// Csak az látja, akinek a tanár az Osztályok oldalon bekapcsolta (useDemikAccess), a tanár mindig.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import { DEMIK_MID } from '../subject.jsx';
import { useDone, readLast } from '../lessonsData.js';
import { ContinueLearningCard, LearningCard, ProgressBar } from '../ui/kit.jsx';

// a leckék melyik füle nyíljon meg (a másik két tantárgy Cornell / Gondolattérkép / Tanulókártyák kártyáinak megfelelője)
const VIEWS = [
  ['teljes', 'Tananyag', 'A leckék teljes, kidolgozott szövege.'],
  ['cornell', 'Cornell-jegyzetek', 'Kérdések, jegyzetek és összefoglalás leckénként.'],
  ['terkep', 'Gondolattérképek', 'A lecke felépítése egy ábrán.'],
  ['fogalmak', 'Tanulókártyák', 'Fogalomkártyák leckénként, önellenőrzéshez.'],
];
const VIEW_KEY = 'kortar-mi-nezet';

export default function LearnMi() {
  const { isTeacher } = useAuth();
  const done = useDone();
  const [view, setViewRaw] = useState(() => { try { const v = localStorage.getItem(VIEW_KEY); return VIEWS.some(([k]) => k === v) ? v : 'cornell'; } catch { return 'cornell'; } });
  const setView = (v) => { setViewRaw(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* nincs tárhely */ } };
  const dig = useAsync(async () => {
    const { data, error } = await supabase.from('material_digests').select('data').eq('material_id', DEMIK_MID).maybeSingle();
    if (error) throw new Error(error.message);
    return data?.data || null;
  }, []);
  const chapters = dig.data?.chapters || [];
  const to = (ci, k) => `/tanulas/${DEMIK_MID}/${ci}?al=${k}&ful=${view}`;
  const isDone = (ci, k) => Boolean(done?.has(`${DEMIK_MID}:${1000 + ci * 50 + k}`));
  const last = useMemo(() => {
    const l = readLast();
    return l?.to?.includes(DEMIK_MID) ? { to: l.to, title: l.title, sub: l.mat, graphic: null } : null;
  }, []);

  if (dig.loading) return <p className="muted">Betöltés…</p>;
  if (dig.error) return <div className="notice error">{dig.error.message}</div>;
  if (!chapters.length) return <div className="notice">{isTeacher ? 'A tananyag leckéi még nincsenek az adatbázisban. Futtasd le a Supabase SQL Editorban a 70_demik_tananyag.sql fájlt, utána itt jelennek meg.' : 'A tananyag feltöltése folyamatban van, nézz vissza később.'}</div>;
  return (
    <>
      <ContinueLearningCard last={last} progress={null} startTo={to(chapters[0].idx, 0)} />

      <h2 className="kt-section-t">Tananyagok</h2>
      <div className="kt-lgrid">
        <LearningCard featured to={`/tananyagok/${DEMIK_MID}`} icon="leckek" title="Mesterséges intelligencia a kutatásban" desc={dig.data.summary} />
      </div>
      <p className="small muted mi-pick-t">Mi nyíljon meg, ha leckét választasz?</p>
      <div className="kt-subjtabs mi-pick" role="group" aria-label="A lecke megnyíló füle">
        {VIEWS.map(([k, t, d]) => <button key={k} type="button" className={view === k ? 'on' : ''} aria-pressed={view === k} title={d} onClick={() => setView(k)}>{t}</button>)}
      </div>

      <h2 className="kt-section-t" style={{ marginTop: 28 }}>Fejezetek és leckék</h2>
      {chapters.map((c) => {
        const subs = c.subs || [];
        const n = subs.filter((_, k) => isDone(c.idx, k)).length;
        return (
          <section key={c.idx} className="mi-ch">
            <h3>{c.title}</h3>
            {c.summary && <p className="small muted">{c.summary}</p>}
            {done && subs.length > 0 && <div className="kt-subcard-prog mi-prog"><ProgressBar value={(n / subs.length) * 100} label={`${c.title} – haladás`} /><b>{n}/{subs.length}</b></div>}
            <ul className="kt-lessons">
              {subs.map((s, k) => (
                <li key={s.num}>
                  <Link to={to(c.idx, k)} className="kt-lesson">
                    <span className="kt-lesson-num">{s.num}</span>
                    <span className="kt-lesson-t">{s.title}</span>
                    {isDone(c.idx, k) && <span className="kt-done">✓ Kész</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
