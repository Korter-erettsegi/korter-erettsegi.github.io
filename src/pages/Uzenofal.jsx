// Üzenőfal: a diákok az osztályuk csevegőjét és a nekik szóló tanári körüzeneteket látják;
// a tanár minden osztály csevegőjét látja és írhat bele, és körüzenetet küldhet kiválasztott osztályoknak vagy mindenkinek.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { toast } from '../hero.jsx';
import Scroll from '../Scroll.jsx';

const POLL = 4000;
const fmtTime = (s) => {
  const d = new Date(s); const today = new Date();
  const t = d.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === today.toDateString() ? t : `${d.toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' })} ${t}`;
};
import { seenKey, getSeen } from '../ChatBell.jsx';
const setSeen = (k, v) => { try { if (v > getSeen(k)) localStorage.setItem(k, String(v)); window.dispatchEvent(new Event('korter-chat-seen')); } catch { /* nincs tárhely */ } };

function usePoll(fn, deps) {
  useEffect(() => {
    let alive = true;
    const run = () => { if (alive && document.visibilityState === 'visible') fn(); };
    run();
    const t = setInterval(run, POLL);
    document.addEventListener('visibilitychange', run);
    return () => { alive = false; clearInterval(t); document.removeEventListener('visibilitychange', run); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function Messages({ list, onDelete, canDelete, empty, classNames }) {
  const ref = useRef(null);
  const last = list.length ? list[list.length - 1].id : 0;
  useEffect(() => { const el = ref.current; if (el) el.scrollTop = el.scrollHeight; }, [last]);
  return (
    <div className="chat-list" ref={ref}>
      {!list.length && <p className="chat-empty">{empty}</p>}
      {list.map((m) => (
        <div key={m.id} className={`chat-msg ${m.mine ? 'mine' : ''} ${m.teacher ? 'teacher' : ''} ${m.deleted ? 'deleted' : ''}`}>
          <div className="chat-meta">
            {m.teacher && <span className="chat-seal" title="Központ">🎓</span>}
            <b>{m.mine ? 'Én' : m.author}</b>
            <span>{fmtTime(m.at)}</span>
            {classNames && m.kind === 'announce' && (
              <span className="chat-to">→ {m.targets?.length ? m.targets.map((t) => classNames.get(t) || '?').join(', ') : 'mindenki'}</span>
            )}
            {!m.deleted && canDelete(m) && <button className="chat-del" onClick={() => onDelete(m)} title="Üzenet törlése">✕</button>}
          </div>
          <div className="chat-body">{m.deleted ? <i>törölt üzenet</i> : m.body}</div>
        </div>
      ))}
    </div>
  );
}

function Composer({ onSend, placeholder, disabled, extra }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const b = text.trim(); if (!b || busy) return;
    setBusy(true);
    try { await onSend(b); setText(''); } catch (e) { toast(e.message || 'Nem sikerült elküldeni.', 'bad'); }
    setBusy(false);
  };
  return (
    <div className="chat-compose">
      {extra}
      <div className="chat-compose-row">
        <textarea
          value={text} maxLength={1000} rows={2} placeholder={placeholder} disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
        />
        <button className="chat-send" onClick={send} disabled={disabled || busy || !text.trim()} title="Küldés (Enter)">
          <span>✉</span><small>Küldés</small>
        </button>
      </div>
      <div className="chat-hint">Enter: küldés · Shift+Enter: új sor · {text.length}/1000</div>
    </div>
  );
}

// ---------------------------------------------------------------- diák
export function StudentChat({ student, compact = false }) {
  const [tab, setTab] = useState('class');
  const [feed, setFeed] = useState({ class: [], announce: [] });
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('chat_feed', { p_token: student.token, p_after_class: 0, p_after_ann: 0 });
    if (error) { setErr(error.message); return; }
    setErr(''); setFeed(data || { class: [], announce: [] });
  }, [student.token]);
  usePoll(load, [load]);
  const lastC = feed.class.length ? feed.class[feed.class.length - 1].id : 0;
  const lastA = feed.announce.length ? feed.announce[feed.announce.length - 1].id : 0;
  useEffect(() => {
    if (err) return;
    const p = tab === 'class' ? { p_class: lastC, p_announce: 0 } : { p_class: 0, p_announce: lastA };
    if (p.p_class || p.p_announce) supabase.rpc('chat_mark_read', { p_token: student.token, ...p }).then(() => window.dispatchEvent(new Event('korter-chat-seen')));
  }, [tab, lastC, lastA, err, student.token]);
  const annNew = feed.announce.filter((m) => m.id > getSeen(`kortar-chat-ann-${student.memberId}`)).length;
  useEffect(() => { if (tab === 'announce' && lastA) setSeen(`kortar-chat-ann-${student.memberId}`, lastA); }, [tab, lastA, student.memberId]);

  if (err) return <div className="notice">{err}</div>;
  return (
    <>
      <div className="chat-tabs">
        <button className={tab === 'class' ? 'on' : ''} onClick={() => setTab('class')}>💬 {student.className}</button>
        <button className={tab === 'announce' ? 'on' : ''} onClick={() => setTab('announce')}>📢 Tanári üzenetek{annNew > 0 && tab !== 'announce' && <span className="chat-badge">{annNew}</span>}</button>
        {!compact && <Link to="/visszajelzes" className="chat-tab-link">⭐ Értékelés, javaslat</Link>}
      </div>
      <Scroll className={compact ? 'compact' : ''}>
        {tab === 'class' ? (
          <>
            <h2 className="scroll-title">{student.className} – osztályüzenőfal</h2>
            <Messages
              list={feed.class} empty="Még nincs üzenet. Írd meg az elsőt!"
              canDelete={(m) => m.mine}
              onDelete={async (m) => { if (!window.confirm('Törlöd az üzenetedet?')) return; await supabase.rpc('chat_delete_own', { p_token: student.token, p_id: m.id }); load(); }}
            />
            <Composer placeholder="Írj az osztálynak…" onSend={async (b) => { const { error } = await supabase.rpc('chat_send', { p_token: student.token, p_body: b }); if (error) throw error; load(); }} />
            <p className="chat-rules">Az üzeneteket a tanár is látja. Légy kedves és segítőkész – a bántó üzeneteket a tanár törli.</p>
          </>
        ) : (
          <>
            <h2 className="scroll-title">Tanári üzenetek</h2>
            <Messages list={feed.announce} empty="Még nincs tanári üzenet." canDelete={() => false} onDelete={() => {}} />
          </>
        )}
      </Scroll>
    </>
  );
}

// ---------------------------------------------------------------- tanár
export function TeacherChat({ compact = false }) {
  const [classes, setClasses] = useState(null);
  const [sel, setSel] = useState('announce');
  const [list, setList] = useState([]);
  const [targets, setTargets] = useState([]); // üres = mindenki
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((x) => x + 1); window.addEventListener('korter-chat-seen', f); return () => window.removeEventListener('korter-chat-seen', f); }, []);

  const loadOverview = useCallback(async () => {
    const { data, error } = await supabase.rpc('chat_t_overview');
    if (!error) setClasses(data || []);
  }, []);
  const loadList = useCallback(async () => {
    const { data, error } = sel === 'announce'
      ? await supabase.rpc('chat_t_announces', { p_after: 0 })
      : await supabase.rpc('chat_t_class', { p_class: sel, p_after: 0 });
    if (error) { toast(error.message, 'bad'); return; }
    setList(data || []);
  }, [sel]);
  usePoll(() => { loadOverview(); loadList(); }, [loadOverview, loadList]);
  useEffect(() => { setList([]); }, [sel]);
  const lastId = list.length ? list[list.length - 1].id : 0;
  useEffect(() => { if (sel !== 'announce' && lastId) setSeen(seenKey(sel), lastId); }, [sel, lastId]);

  const names = useMemo(() => new Map((classes || []).map((c) => [c.id, c.name])), [classes]);
  const cur = (classes || []).find((c) => c.id === sel);
  const del = async (m) => { if (!window.confirm('Törlöd ezt az üzenetet? (A diákoknál „törölt üzenet” jelenik meg.)')) return; await supabase.rpc('chat_t_delete', { p_id: m.id }); loadList(); };

  return (
    <>
      <div className="chat-tabs">
        <button className={sel === 'announce' ? 'on' : ''} onClick={() => setSel('announce')}>📢 Körüzenet</button>
        {!compact && <Link to="/visszajelzes" className="chat-tab-link">⭐ Visszajelzések</Link>}
        {(classes || []).map((c) => {
          const n = c.last_id && c.last_id > getSeen(seenKey(c.id)) && sel !== c.id;
          return (
            <button key={c.id} className={`${sel === c.id ? 'on' : ''} ${c.off ? 'off' : ''}`} onClick={() => setSel(c.id)} title={c.off ? 'Ebben az osztályban az üzenőfal ki van kapcsolva' : `${c.members} diák`}>
              💬 {c.name}{n ? <span className="chat-dot" /> : null}
            </button>
          );
        })}
      </div>
      <Scroll className={compact ? 'compact' : ''}>
        {sel === 'announce' ? (
          <>
            <h2 className="scroll-title">Körüzenet</h2>
            <p className="chat-rules">Itt választhatod ki, kinek szól az üzenet: mindenkinek vagy egy-egy osztálynak, csoportnak. A diákok a „📢 Tanári üzenetek” fülön látják, válaszolni nem tudnak rá.</p>
            <Messages list={list} empty="Még nem küldtél körüzenetet." canDelete={() => true} onDelete={del} classNames={names} />
            <Composer
              placeholder={targets.length ? `Üzenet: ${targets.map((t) => names.get(t)).join(', ')}` : 'Üzenet mindenkinek…'}
              extra={(
                <div className="chat-targets">
                  <span>Címzettek:</span>
                  <label className={!targets.length ? 'on' : ''}><input type="checkbox" checked={!targets.length} onChange={() => setTargets([])} /> 🌐 Mindenki</label>
                  {(classes || []).map((c) => (
                    <label key={c.id} className={targets.includes(c.id) ? 'on' : ''}>
                      <input type="checkbox" checked={targets.includes(c.id)} onChange={(e) => setTargets((t) => (e.target.checked ? [...t, c.id] : t.filter((x) => x !== c.id)))} /> {c.name}
                    </label>
                  ))}
                </div>
              )}
              onSend={async (b) => { const { error } = await supabase.rpc('chat_t_announce', { p_targets: targets, p_body: b }); if (error) throw error; toast(`Elküldve: ${targets.length ? targets.map((t) => names.get(t)).join(', ') : 'mindenki'}`, 'ok'); loadList(); }}
            />
          </>
        ) : (
          <>
            <h2 className="scroll-title">{cur?.name} – osztályüzenőfal</h2>
            {cur?.off && <p className="chat-rules">⚠️ Ebben az osztályban az üzenőfal ki van kapcsolva (a diákok nem látják). Bekapcsolás: <Link to="/tanar/osztalyok">🏫 Osztályok</Link>.</p>}
            <Messages list={list} empty="Még nincs üzenet ebben az osztályban." canDelete={() => true} onDelete={del} />
            <Composer placeholder={`Írj a(z) ${cur?.name || ''} osztálynak…`} onSend={async (b) => { const { error } = await supabase.rpc('chat_t_send', { p_class: sel, p_body: b }); if (error) throw error; loadList(); }} />
          </>
        )}
      </Scroll>
    </>
  );
}

export default function Uzenofal() {
  const { isTeacher, student, ready } = useAuth();
  return (
    <div className="container page chat-page">
      <h1>✉️ Üzenőfal</h1>
      {!supabase && <div className="notice">A tárhely nincs beállítva.</div>}
      {supabase && ready && isTeacher && <TeacherChat />}
      {supabase && !isTeacher && student && <StudentChat student={student} />}
      {supabase && ready && !isTeacher && !student && <div className="notice">Az üzenőfal használatához lépj be az osztálykóddal.</div>}
    </div>
  );
}

