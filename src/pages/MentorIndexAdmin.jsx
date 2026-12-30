import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { askAI } from '../ai.js';

// Tanári panel: a Mentor tananyag-keresésének felépítése / frissítése.
// A feldolgozott tankönyvi fejezetekből (Tanulás) készít keresődarabokat; amit egyszer elkészített,
// azt nem csinálja újra, csak az új vagy megváltozott fejezeteket.
export default function MentorIndexAdmin() {
  const [st, setSt] = useState(null);
  const [run, setRun] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = async () => {
    const { data, error } = await supabase.rpc('mentor_index_allapot');
    if (error) { setSt({ missing: /does not exist|Could not find/i.test(error.message) }); return; }
    setSt(data || {});
  };
  useEffect(() => { load(); }, []);

  const start = async () => {
    setMsg(null);
    setRun({ kesz: st?.darabok || 0, osszes: null });
    try {
      for (let round = 0; round < 40; round += 1) {
        const r = await askAI({ action: 'mentor_index' });
        setRun({ kesz: r.kesz, osszes: r.osszes });
        if (r.uzenet) { setMsg({ err: true, text: `${r.uzenet} A már elkészült rész megmarad; később a gombbal folytathatod.` }); break; }
        if (!r.hatra) { setMsg({ text: `Kész: ${r.osszes} tananyag-darab kereshető.${r.torolve ? ` (${r.torolve} elavult darab törölve.)` : ''}` }); break; }
        if (!r.most) { setMsg({ err: true, text: 'A feldolgozás nem haladt. Próbáld újra kicsit később.' }); break; }
      }
    } catch (e) {
      setMsg({ err: true, text: e.message });
    } finally {
      setRun(null);
      load();
    }
  };

  if (!st) return null;
  return (
    <section className="panel">
      <h2 className="h3">🔎 Mentor: keresés a tananyagban</h2>
      {st.missing ? (
        <div className="notice small">Ehhez előbb le kell futtatni a <code>supabase/27_mentor_kereses.sql</code> fájlt a Supabase SQL Editorban.</div>
      ) : (
        <>
          <p className="muted small">
            A Mentor a kérdéshez illő részt a feldolgozott tankönyvi fejezetekből (Tanulás) keresi ki, és megmondja, melyik fejezetből veszi.
            Új vagy újra feldolgozott fejezet után nyomd meg újra a gombot: csak a változásokat dolgozza fel. A szóbeli tételek nem kerülnek bele.
          </p>
          <p className="small">
            Kereshető: <b>{st.fejezetek ?? 0}</b> / {st.osszes_fejezet ?? '?'} fejezet ({st.darabok ?? 0} darab)
          </p>
          {run && <div className="notice small">⏳ Feldolgozás… {run.osszes ? `${run.kesz} / ${run.osszes} darab` : ''} Ne zárd be az oldalt.</div>}
          <button className="btn btn-primary" disabled={Boolean(run)} onClick={start}>
            {(st.darabok || 0) > 0 ? '↻ Frissítés' : '▶ Keresés felépítése'}
          </button>
          {msg && <div className={msg.err ? 'notice error small' : 'notice small'}>{msg.text}</div>}
        </>
      )}
    </section>
  );
}
