import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import { srpc } from '../ai.js';
import { SUBJECTS } from '../data.js';
import { useSubject, SubjectTabs, subjOf } from '../subject.jsx';
import { MyMissions } from './Kuldetesek.jsx';

function dueText(a) {
  if (!a.due_at) return null;
  const d = new Date(a.due_at);
  const ms = d - Date.now();
  const when = d.toLocaleString('hu-HU', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  if (ms < 0) return `Lejárt: ${when}`;
  const h = Math.floor(ms / 3600000);
  return h < 48 ? `Határidő: ${when} (még ${h < 1 ? Math.ceil(ms / 60000) + ' perc' : h + ' óra'})` : `Határidő: ${when}`;
}

export default function Tasks() {
  const { student, isTeacher } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [pin, setPin] = useState((params.get('pin') || '').replace(/\D/g, '').slice(0, 6));
  const autoJoined = useRef(false);
  const [joinErr, setJoinErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const list = useAsync(() => (student ? srpc('quiz_my_assignments') : Promise.resolve([])), [student?.token]);

  const join = async (e) => {
    e?.preventDefault();
    setBusy(true); setJoinErr(null);
    try {
      const r = await srpc('game_join', { p_pin: pin.replace(/\D/g, '') });
      navigate(`/jatek/${r.game_id}`);
    } catch (er) { setJoinErr(er.message); }
    setBusy(false);
  };

  // Játéklinkről (QR-kód) érkezve egyből belépünk
  useEffect(() => {
    if (student && pin.length === 6 && params.get('pin') && !autoJoined.current) { autoJoined.current = true; join(); }
  }, [student]);

  if (isTeacher && !student) {
    return (
      <div className="container page narrow">
        <h1>Feladatok</h1>
        <p>Ezt az oldalt a diákok látják. Kvízt készíteni és kiadni a <Link to="/tanar/kvizek">Kvízek</Link> oldalon tudsz.</p>
      </div>
    );
  }

  const [subject] = useSubject();
  const mine = (list.data || []).filter((a) => subjOf(a) === subject);
  const cnt = (k) => (list.data || []).filter((a) => subjOf(a) === k && (a.mode === 'practice' || (!a.attempts && !a.past_due))).length;
  const open = mine.filter((a) => a.mode === 'practice' || (!a.attempts && !a.past_due));
  const done = mine.filter((a) => !open.includes(a));

  return (
    <div className="container page">
      <h1>Feladatok</h1>
      <form className="panel pin-box" onSubmit={join}>
        <div>
          <b>🎮 Élő játék</b>
          <div className="muted small">Írd be a kivetítőn látható PIN-kódot.</div>
        </div>
        <input className="input pin-input" inputMode="numeric" autoComplete="off" maxLength={7} placeholder="PIN" value={pin}
          onChange={(e) => setPin(e.target.value.replace(/[^\d ]/g, ''))} />
        <button className="btn btn-primary btn-lg" disabled={busy || pin.replace(/\D/g, '').length < 6}>Belépés</button>
        {joinErr && <div className="notice error small">{joinErr}</div>}
      </form>

      {list.loading && <p className="muted">Betöltés…</p>}
      {list.error && <div className="notice error">{list.error.message}</div>}

      <h2>Kiadott feladatok</h2>
      <SubjectTabs counts={{ tortenelem: cnt('tortenelem'), foldrajz: cnt('foldrajz') }} />
      {list.data && open.length === 0 && <div className="empty">Most nincs megoldandó feladatod. 🎉</div>}
      <div className="card-grid">
        {open.map((a) => (
          <Link key={a.id} to={`/feladatok/${a.id}`} className="card task-card">
            <div className="badges">
              <span className={`badge ${a.mode === 'test' ? 'badge-warn' : ''}`}>{a.mode === 'test' ? '📝 Teszt' : '🔁 Gyakorló'}</span>
              <span className={`badge subj-${a.subject}`}>{SUBJECTS[a.subject] || a.subject}</span>
            </div>
            <h3>{a.title}</h3>
            <div className="muted small">{a.count} kérdés{a.topic ? ` · ${a.topic}` : ''}</div>
            {dueText(a) && <div className="small task-due">{dueText(a)}</div>}
            {a.mode === 'practice' && a.attempts > 0 && <div className="small">Legjobb eredményed: <b>{a.best}/{a.max}</b> ({a.attempts}× gyakoroltad)</div>}
            <span className="btn btn-primary btn-sm mt">{a.mode === 'test' ? 'Megoldom' : a.attempts ? 'Újra gyakorlok' : 'Gyakorlok'}</span>
          </Link>
        ))}
      </div>

      <MyMissions subject={subject} />

      {done.length > 0 && (
        <>
          <h2 className="mt">Beadott és lejárt tesztek</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Teszt</th><th>Eredmény</th><th /></tr></thead>
              <tbody>
                {done.map((a) => (
                  <tr key={a.id}>
                    <td>{a.title}</td>
                    <td>{a.attempts ? <b>{a.best}/{a.max} ({Math.round((a.best / Math.max(1, a.max)) * 100)}%)</b> : <span className="muted">nem adtad be</span>}</td>
                    <td className="small muted">{dueText(a)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
