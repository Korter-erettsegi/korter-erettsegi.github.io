import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase, hasBackend, fileUrl } from '../supabase.js';
import { useAsync } from '../useAsync.js';
import {
  SUBJECTS, LEVELS, FOLDERS, normalize, folderIcon, folderOf, sortFolders, withFolderFallback,
} from '../data.js';

// Az első csatolt kép (sorrend szerint) – a kártyán bélyegképként jelenik meg
function firstImage(m) {
  const imgs = (m.material_files || []).filter((f) => (f.mime || '').startsWith('image/'));
  imgs.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
  return imgs[0] || null;
}

export function MaterialCard({ m, to }) {
  const img = firstImage(m);
  return (
    <Link to={to || `/tananyagok/${m.id}`} className={img ? 'card material-card has-thumb' : 'card material-card'}>
      {img && (
        <div className="material-thumb">
          <img src={fileUrl(img.path)} alt="" loading="lazy" />
        </div>
      )}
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

const COLS = 'id,title,subject,topic,level,summary,updated_at,status,material_files(path,mime,sort)';

export default function Materials() {
  const [params, setParams] = useSearchParams();
  const folder = params.get('mappa') || '';
  const [subject, setSubject] = useState('');
  const [q, setQ] = useState('');

  const list = useAsync(async () => {
    if (!supabase) return [];
    const { data, error } = await withFolderFallback((withFolder) =>
      supabase
        .from('materials')
        .select(withFolder ? `${COLS},folder` : COLS)
        .eq('status', 'published')
    );
    if (error) throw error;
    return data;
  }, []);

  // Mappák az anyagokból, darabszámmal; az alapmappák akkor is látszanak, ha üresek
  const folders = useMemo(() => {
    const counts = new Map();
    (list.data || []).forEach((m) => counts.set(folderOf(m), (counts.get(folderOf(m)) || 0) + 1));
    const names = sortFolders([...FOLDERS.map(([n]) => n), ...counts.keys()]);
    return names.map((n) => [n, counts.get(n) || 0]);
  }, [list.data]);

  const setFolder = (f) => {
    const p = new URLSearchParams(params);
    if (f) p.set('mappa', f); else p.delete('mappa');
    setParams(p, { replace: true });
  };

  const filtered = useMemo(() => {
    const nq = normalize(q);
    const nat = (a, b) => (a || '').localeCompare(b || '', 'hu', { numeric: true });
    return [...(list.data || [])]
      .sort((a, b) => nat(a.subject, b.subject) || nat(a.topic, b.topic) || nat(a.title, b.title))
      .filter(
        (m) =>
          (!folder || folderOf(m) === folder) &&
          (!subject || m.subject === subject) &&
          (!nq || normalize(`${m.title} ${m.topic} ${m.summary}`).includes(nq))
      );
  }, [list.data, subject, q, folder]);

  // Mappán belül tantárgy és témakör szerint; „Minden mappa” nézetben mappánként
  const groups = useMemo(() => {
    const g = new Map();
    filtered.forEach((m) => {
      const k = folder
        ? `${SUBJECTS[m.subject]} · ${m.topic || 'Egyéb'}`
        : `${folderIcon(folderOf(m))} ${folderOf(m)}`;
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(m);
    });
    const entries = [...g.entries()];
    if (!folder) {
      const order = folders.map(([n]) => `${folderIcon(n)} ${n}`);
      entries.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
    }
    return entries;
  }, [filtered, folder, folders]);

  useEffect(() => { window.scrollTo(0, 0); }, [folder]);

  const info = FOLDERS.find(([n]) => n === folder);

  return (
    <div className="container page">
      <h1>Tananyagok</h1>
      <p className="lead">Válassz mappát: összefoglalók, magyarázó lapok, illusztrált tanulólapok és feladatlapok.</p>

      <div className="folder-grid">
        <button className={!folder ? 'folder-tile on' : 'folder-tile'} onClick={() => setFolder('')}>
          <span className="folder-ico" aria-hidden="true">🗂️</span>
          <b>Minden mappa</b>
          <span className="muted small">{(list.data || []).length} anyag</span>
        </button>
        {folders.map(([n, c]) => (
          <button key={n} className={folder === n ? 'folder-tile on' : 'folder-tile'} onClick={() => setFolder(n)}>
            <span className="folder-ico" aria-hidden="true">{folderIcon(n)}</span>
            <b>{n}</b>
            <span className="muted small">{c} anyag</span>
          </button>
        ))}
      </div>

      {info && <p className="muted">{info[2]}</p>}

      <div className="toolbar">
        <div className="seg">
          <button className={!subject ? 'on' : ''} onClick={() => setSubject('')}>Mind</button>
          {Object.entries(SUBJECTS).map(([k, v]) => (
            <button key={k} className={subject === k ? 'on' : ''} onClick={() => setSubject(k)}>{v}</button>
          ))}
        </div>
        <input className="input grow" placeholder={folder ? `Keresés: ${folder}` : 'Keresés a tananyagok között'} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {!hasBackend && <div className="notice">A tárhely még nincs beállítva.</div>}
      {hasBackend && list.loading && <p className="muted">Betöltés…</p>}
      {list.error && <div className="notice error">Hiba: {list.error.message}</div>}
      {list.data && filtered.length === 0 && (
        <div className="empty">{folder ? `A(z) „${folder}” mappában még nincs anyag.` : 'Nincs a feltételeknek megfelelő tananyag.'}</div>
      )}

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
