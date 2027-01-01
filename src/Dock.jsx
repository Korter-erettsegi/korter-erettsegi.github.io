// A Mentor gomb fölötti ✉️ gomb: rákattintva felugró panel – üzenőfal, értékelés/javaslat, hibajelentés, súgó.
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from './App.jsx';
import { useChatUnread } from './ChatBell.jsx';
import { HELP, HELP_GROUPS } from './helpData.js';
import { useSubject } from './subject.jsx';
import { MenuIcon } from './ui/kit.jsx';
import FejlecbeVagyLebeg from './fejlecHely.jsx';

const StudentChat = lazy(() => import('./pages/Uzenofal.jsx').then((m) => ({ default: m.StudentChat })));
const TeacherChat = lazy(() => import('./pages/Uzenofal.jsx').then((m) => ({ default: m.TeacherChat })));
const StudentFeedback = lazy(() => import('./pages/Visszajelzes.jsx').then((m) => ({ default: m.StudentFeedback })));
const TeacherFeedback = lazy(() => import('./pages/Visszajelzes.jsx').then((m) => ({ default: m.TeacherFeedback })));

function Help({ isTeacher }) {
  const loc = useLocation();
  const [subject] = useSubject();
  const [q, setQ] = useState('');
  const here = HELP.find((h) => h.to && (loc.pathname === h.to || loc.pathname.startsWith(`${h.to}/`)));
  const [open, setOpen] = useState(here?.name || '');
  const items = useMemo(() => {
    const n = q.trim().toLowerCase();
    return HELP.filter((h) => (!h.teacher || isTeacher) && (!h.subj || !subject || h.subj === subject || isTeacher)
      && (!n || `${h.name} ${h.d} ${h.tips.join(' ')}`.toLowerCase().includes(n)));
  }, [q, isTeacher, subject]);
  return (
    <div className="dock-help">
      <input className="input" placeholder="🔎 Mit keresel? (pl. szóbeli, térkép, telepítés)" value={q} onChange={(e) => setQ(e.target.value)} />
      {here && !q && (
        <div className="dock-here">
          <b>Ezen az oldalon vagy: {here.icon} {here.name}</b>
          <p>{here.d}</p>
          <ul>{here.tips.map((t) => <li key={t}>💡 {t}</li>)}</ul>
        </div>
      )}
      {HELP_GROUPS.map(([g, label]) => {
        const list = items.filter((h) => h.g === g);
        if (!list.length) return null;
        return (
          <section key={g}>
            <h4>{label}</h4>
            {list.map((h) => (
              <details key={h.name} open={open === h.name || !!q} onToggle={(e) => { if (e.currentTarget.open) setOpen(h.name); }}>
                <summary>{h.icon} {h.name}</summary>
                <p>{h.d}</p>
                <ul>{h.tips.map((t) => <li key={t}>💡 {t}</li>)}</ul>
                {h.to && <Link className="btn btn-sm" to={h.to}>Megnyitás →</Link>}
              </details>
            ))}
          </section>
        );
      })}
      {!items.length && <p className="muted">Nincs találat.</p>}
    </div>
  );
}

export default function Dock() {
  const { isTeacher, student } = useAuth();
  const unread = useChatUnread();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const chatOff = !isTeacher && unread < 0;
  const tabs = isTeacher
    ? [['chat', '💬 Üzenőfal'], ['fb', '⭐ Visszajelzések'], ['help', '❓ Súgó']]
    : [...(chatOff ? [] : [['chat', '💬 Üzenőfal']]), ['fb', '⭐ Értékelés, javaslat'], ['bug', '🐞 Hibajelentés'], ['help', '❓ Súgó']];
  const [tab, setTab] = useState('chat');
  const cur = tabs.find((t) => t[0] === tab) ? tab : tabs[0][0];
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open]);
  useEffect(() => { const f = (e) => { setTab(e.detail || 'chat'); setOpen(true); }; window.addEventListener('korter-dock', f); return () => window.removeEventListener('korter-dock', f); }, []);
  if (!isTeacher && !student) return null;
  if (/^\/(uzenofal|visszajelzes)/.test(loc.pathname) && !open) return null;
  return (
    <>
      {!open && (
        <FejlecbeVagyLebeg><button className="dock-fab" onClick={() => setOpen(true)} title="Üzenőfal, visszajelzés, hibajelentés, súgó" aria-label="Üzenőfal és súgó">
          <span className="dk-nagy">✉️</span><span className="dk-kis"><MenuIcon name="uzenofal" size={22} /></span><b><span className="dk-hosszu">Üzenőfal</span><span className="dk-rovid">Üzenet</span></b>
          {unread > 0 && <i className="chat-badge">{unread > 99 ? '99+' : unread}</i>}
        </button></FejlecbeVagyLebeg>
      )}
      {open && (
        <div className="dock-panel" role="dialog" aria-label="Üzenőfal és súgó">
          <div className="dock-head">
            <div className="dock-tabs">
              {tabs.map(([k, l]) => <button key={k} className={cur === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{k === 'chat' && unread > 0 && <i className="chat-badge">{unread}</i>}</button>)}
            </div>
            <Link className="icon-btn" to={cur === 'fb' && isTeacher ? '/visszajelzes' : cur === 'chat' ? '/uzenofal' : cur === 'fb' ? '/visszajelzes' : loc.pathname} onClick={() => setOpen(false)} title="Megnyitás teljes oldalon">⤢</Link>
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Bezárás">✕</button>
          </div>
          <div className="dock-body">
            <Suspense fallback={<p className="muted">Betöltés…</p>}>
              {cur === 'chat' && (isTeacher ? <TeacherChat compact /> : <StudentChat student={student} compact />)}
              {cur === 'fb' && (isTeacher ? <TeacherFeedback /> : <StudentFeedback student={student} compact />)}
              {cur === 'bug' && <StudentFeedback student={student} compact bug page={loc.pathname} />}
              {cur === 'help' && <Help isTeacher={isTeacher} />}
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
}
