import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, hasBackend } from '../supabase.js';
import { useAsync } from '../useAsync.js';
import { SUBJECTS, LEVELS, normalize } from '../data.js';

export function MaterialCard({ m, to }) {
  return (
    <Link to={to || `/tananyagok/${m.id}`} className="card material-card">
      <div className="badges">
        <span className={`badge subj-${m.subject}`}>{SUBJECTS[m.subject]}</span>
        {m.level && m.level !== 'kozos' && <span className="badge">{LEVELS[m.level]}</span>}
        {m.status === 'draft' && <span className="badge badge-warn">Piszkozat</span>}
      </div>
      <h3>{m.title}</h3>
      {m.topic && <div className="muted small">{m.topic}</div>}
      {m.summary && <p className="clamp">{m.summary}</p>}
      <div className="muted small">Frissítve: {new Date(m.updated_at).toLocaleDateString('hu-HU')}</div>
    </Link>
  );
}

export default function Materials() {
  const [subject, setSubject] = useState('');
  const [q, setQ] = useState('');

  const list = useAsync(async () => {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('materials')
      .select('id,title,subject,topic,level,summary,updated_at,status')
      .eq('status', 'published')
      .order('subject')
      .order('topic')
      .order('title');
    if (error) throw error;
    return data;
  }, []);

  const filtered = useMemo(() => {
    const nq = normalize(q);
    const nat = (a, b) => (a || '').localeCompare(b || '', 'hu', { numeric: true });
    return [...(list.data || [])].sort((a, b) => nat(a.subject, b.subject) || nat(a.topic, b.topic) || nat(a.title, b.title)).filter(
      (m) =>
        (!subject || m.subject === subject) &&
        (!nq || normalize(`${m.title} ${m.topic} ${m.summary}`).includes(nq))
    );
  }, [list.data, subject, q]);

  const groups = useMemo(() => {
    const g = new Map();
    filtered.forEach((m) => {
      const k = `${SUBJECTS[m.subject]} · ${m.topic || 'Egyéb'}`;
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(m);
    });
    return [...g.entries()];
  }, [filtered]);

  return (
    <div className="container page">
      <h1>Tananyagok</h1>
      <p className="lead">Az órai összefoglalók, diák, dokumentumok és képek.</p>

      <div className="toolbar">
        <div className="seg">
          <button className={!subject ? 'on' : ''} onClick={() => setSubject('')}>Mind</button>
          {Object.entries(SUBJECTS).map(([k, v]) => (
            <button key={k} className={subject === k ? 'on' : ''} onClick={() => setSubject(k)}>{v}</button>
          ))}
        </div>
        <input className="input grow" placeholder="Keresés a tananyagok között" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {!hasBackend && <div className="notice">A tárhely még nincs beállítva.</div>}
      {hasBackend && list.loading && <p className="muted">Betöltés…</p>}
      {list.error && <div className="notice error">Hiba: {list.error.message}</div>}
      {list.data && filtered.length === 0 && <div className="empty">Nincs a feltételeknek megfelelő tananyag.</div>}

      {groups.map(([title, items]) => (
        <section key={title} className="group">
          <h2 className="group-title">{title}</h2>
          <div className="card-grid">
            {items.map((m) => <MaterialCard key={m.id} m={m} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
