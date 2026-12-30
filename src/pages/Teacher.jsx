import { PreviewPicker } from '../App.jsx';
import { useEffect, useMemo, useState } from 'react';
import { ensureLexikon } from '../lexikonSync.js';
import { Link } from 'react-router-dom';
import { KetlepcsoBeallitas, KodBekeres } from '../Ketlepcso.jsx';
import FajlVedelem from '../FajlVedelem.jsx';
import { useSubject, SubjectTabs, subjOf } from '../subject.jsx';
import { supabase, hasBackend } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import { SUBJECTS, normalize, FOLDERS, folderOf, folderIcon, sortFolders, withFolderFallback } from '../data.js';
import HeroAdmin from './HeroAdmin.jsx';
import BulkUpload from './BulkUpload.jsx';
import MentorIndexAdmin from './MentorIndexAdmin.jsx';
import CornellPrepAdmin from './CornellPrepAdmin.jsx';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const submit = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setMsg({ err: true, text: error.message === 'Invalid login credentials' ? 'Hibás e-mail-cím vagy jelszó.' : error.message });
  };

  const reset = async () => {
    if (!email.trim()) return setMsg({ err: true, text: 'Előbb írd be az e-mail-címed.' });
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.href.split('#')[0] + '#/tanar',
    });
    setMsg(error ? { err: true, text: error.message } : { text: 'Elküldtük a jelszó-visszaállító levelet.' });
  };

  return (
    <div className="container page narrow">
      <h1>Tanári belépés</h1>
      <form className="panel form" onSubmit={submit}>
        <label className="field-label" htmlFor="em">E-mail-cím</label>
        <input id="em" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label className="field-label" htmlFor="pw">Jelszó</label>
        <input id="pw" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {msg && <div className={msg.err ? 'notice error' : 'notice'}>{msg.text}</div>}
        <div className="row gap mt">
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Belépés…' : 'Belépés'}</button>
          <button type="button" className="btn btn-ghost" onClick={reset}>Elfelejtett jelszó</button>
        </div>
      </form>
      <p className="muted small">Tanári fiókot a rendszergazda hoz létre a Supabase felületén. Diákoknak nem kell belépniük.</p>
    </div>
  );
}

function SetPassword() {
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState(null);
  const save = async () => {
    if (pw.length < 8) return setMsg({ err: true, text: 'Legalább 8 karakter legyen.' });
    const { error } = await supabase.auth.updateUser({ password: pw });
    setMsg(error ? { err: true, text: error.message } : { text: 'Jelszó módosítva.' });
    if (!error) setPw('');
  };
  return (
    <details className="panel">
      <summary>Jelszó módosítása</summary>
      <div className="row gap mt">
        <input className="input" type="password" autoComplete="new-password" placeholder="Új jelszó" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button className="btn" onClick={save}>Mentés</button>
      </div>
      {msg && <div className={msg.err ? 'notice error' : 'notice'}>{msg.text}</div>}
    </details>
  );
}

function Dashboard() {
  const [pv, setPv] = useState(false);
  const { session } = useAuth();
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState('');
  const [reload, setReload] = useState(0);
  const [noFolderCol, setNoFolderCol] = useState(false);
  const list = useAsync(async () => {
    const cols = 'id,title,subject,topic,level,status,updated_at,material_files(count)';
    const res = await withFolderFallback((withFolder) => supabase
      .from('materials')
      .select(withFolder ? `${cols},folder` : cols)
      .order('updated_at', { ascending: false }));
    if (res.error) throw res.error;
    setNoFolderCol(Boolean(res.noFolderColumn));
    return res.data;
  }, [reload]);

  const folderNames = useMemo(
    () => sortFolders([...FOLDERS.map(([n]) => n), ...(list.data || []).map(folderOf)]),
    [list.data]
  );

  const [subject] = useSubject();
  const items = useMemo(() => {
    const nq = normalize(q);
    return (list.data || []).filter((m) => subjOf(m) === subject &&
      (!folder || folderOf(m) === folder) && (!nq || normalize(`${m.title} ${m.topic}`).includes(nq)));
  }, [list.data, q, folder, subject]);

  // Áthelyezés másik mappába; „＋ Új mappa…” esetén nevet kér
  const move = async (m, value) => {
    let target = value;
    if (value === '__new__') {
      target = (prompt('Az új mappa neve:') || '').trim();
      if (!target) return;
    }
    const { error } = await supabase.from('materials').update({ folder: target }).eq('id', m.id);
    if (error) alert(error.message);
    else setReload((r) => r + 1);
  };

  const toggle = async (m) => {
    const status = m.status === 'published' ? 'draft' : 'published';
    const { error } = await supabase.from('materials').update({ status }).eq('id', m.id);
    if (error) alert(error.message);
    else setReload((r) => r + 1);
  };

  const published = (list.data || []).filter((m) => m.status === 'published').length;

  return (
    <div className="container page">
      <div className="row space center-v wrap gap">
        <h1>Tanári felület</h1>
        <div className="row gap center-v">
          <span className="muted small">{session.user.email}</span>
          <button className="btn btn-sm" onClick={() => supabase.auth.signOut()}>Kilépés</button>
        </div>
      </div>

      <div className="row gap wrap mb">
        <Link to="/tanar/uj" className="btn btn-primary">＋ Új tananyag</Link>
        <Link to="/tanar/kvizek" className="btn">🧩 Kvízek és élő játék</Link>
        <Link to="/tanar/kuldetesek" className="btn">🧭 Küldetések</Link>
        <Link to="/tanar/oraterv" className="btn">📝 Óratervező, vázlat</Link>
        <Link to="/tanar/cornell" className="btn">🗒️ Cornell-jegyzet készítő</Link>
        <button type="button" className="btn" onClick={() => document.getElementById('cornell-elo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>📓 Cornell-jegyzetek előkészítése</button>
        <button className="btn" onClick={() => setPv(true)}>👁️ Diáknézet (így látják a diákok)</button>
        {pv && <PreviewPicker onClose={() => setPv(false)} />}
        <Link to="/tanar/diasor" className="btn">🎞️ Diasor (Canva)</Link>
        <Link to="/tanar/ppt-import" className="btn">📥 Diasorok feltöltése</Link>
        <Link to="/szobeli#feltoltes" className="btn">🎓 Érettségi tételek</Link>
        <Link to="/tanar/diakok" className="btn">📊 Diákok eredményei</Link>
        <Link to="/tanar/osztalyok" className="btn">🏫 Osztályok és láthatóság</Link>
        <Link to="/tanulas" className="btn">🧭 Tanulás</Link>
        <Link to="/toronyostrom" className="btn">🏰 Toronyostrom</Link>
        <Link to="/arena" className="btn">⚔️ Aréna</Link>
        <Link to="/forrasok" className="btn">📜 Források</Link>
        <input className="input grow" placeholder="Keresés" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {noFolderCol && (
        <div className="notice">
          A mappák használatához futtasd le egyszer a <code>supabase/04_mappak.sql</code> fájlt a Supabase
          SQL Editorban. Addig minden anyag a „Tananyagok” mappában látszik.
        </div>
      )}

      <BulkUpload onDone={() => setReload((r) => r + 1)} />

      <SubjectTabs counts={{ tortenelem: (list.data || []).filter((m) => subjOf(m) === 'tortenelem').length, foldrajz: (list.data || []).filter((m) => subjOf(m) === 'foldrajz').length }} />
      <div className="seg wrap">
        <button className={!folder ? 'on' : ''} onClick={() => setFolder('')}>Minden mappa</button>
        {folderNames.map((n) => (
          <button key={n} className={folder === n ? 'on' : ''} onClick={() => setFolder(n)}>
            {folderIcon(n)} {n} ({(list.data || []).filter((m) => subjOf(m) === subject && folderOf(m) === n).length})
          </button>
        ))}
      </div>

      {list.loading && <p className="muted">Betöltés…</p>}
      {list.error && <div className="notice error">{list.error.message}</div>}
      {list.data && (
        <p className="muted small">{list.data.length} tananyag, ebből {published} közzétéve</p>
      )}
      {list.data && list.data.length === 0 && (
        <div className="empty">Még nincs tananyag. Kattints az „Új tananyag” gombra, és töltsd fel az elsőt.</div>
      )}

      {items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Cím</th><th>Mappa</th><th>Tantárgy / témakör</th><th>Fájlok</th><th>Állapot</th><th>Frissítve</th><th></th></tr>
            </thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id}>
                  <td><Link to={`/tanar/szerkeszt/${m.id}`}><b>{m.title}</b></Link></td>
                  <td>
                    <select className="input input-sm" value={folderOf(m)} disabled={noFolderCol}
                      onChange={(e) => move(m, e.target.value)} title="Áthelyezés másik mappába">
                      {folderNames.map((n) => <option key={n} value={n}>{n}</option>)}
                      <option value="__new__">＋ Új mappa…</option>
                    </select>
                  </td>
                  <td className="small">{SUBJECTS[m.subject]}{m.topic ? ` · ${m.topic}` : ''}</td>
                  <td>{m.material_files?.[0]?.count ?? 0}</td>
                  <td>
                    <button className={m.status === 'published' ? 'pill pill-ok' : 'pill'} onClick={() => toggle(m)} title="Kattintásra vált">
                      {m.status === 'published' ? 'Közzétéve' : 'Piszkozat'}
                    </button>
                  </td>
                  <td className="small">{new Date(m.updated_at).toLocaleDateString('hu-HU')}</td>
                  <td className="row gap">
                    <Link className="btn btn-sm" to={`/tanar/szerkeszt/${m.id}`}>Szerkesztés</Link>
                    <Link className="btn btn-sm btn-ghost" to={`/tananyagok/${m.id}`}>Előnézet</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <section className="panel">
        <h2 className="h3">🏫 Osztályok</h2>
        <p className="muted small">Az osztályok felvétele, a belépési kódok és a diákok, valamint hogy melyik osztály mit lát (történelem, földrajz, szóbeli tételek): mind egy helyen.</p>
        <Link to="/tanar/osztalyok" className="btn btn-primary">Osztályok kezelése →</Link>
      </section>
      <CornellPrepAdmin />
      <MentorIndexAdmin />
      <HeroAdmin />
      <SetPassword />
      <KetlepcsoBeallitas />
      <FajlVedelem />
    </div>
  );
}

export default function Teacher() {
  const { session, isTeacher, ready, kodKell, refreshAuth } = useAuth();
  useEffect(() => { if (isTeacher) ensureLexikon().catch(() => {}); }, [isTeacher]);
  if (!hasBackend) {
    return (
      <div className="container page narrow">
        <h1>Tanári felület</h1>
        <div className="notice">A tárhely (Supabase) még nincs beállítva. A README leírja, hogyan kell.</div>
      </div>
    );
  }
  if (!ready) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  if (!session) return <Login />;
  if (kodKell) return <KodBekeres onKesz={refreshAuth} />;
  if (!isTeacher) {
    return (
      <div className="container page narrow">
        <h1>Nincs tanári jogosultság</h1>
        <p>A(z) <b>{session.user.email}</b> fiók be van jelentkezve, de nincs felvéve a tanárok közé.</p>
        <button className="btn" onClick={() => supabase.auth.signOut()}>Kilépés</button>
      </div>
    );
  }
  return <Dashboard />;
}
