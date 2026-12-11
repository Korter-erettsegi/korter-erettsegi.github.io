import { useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { STORAGE_BUCKET } from '../config.js';
import { SUBJECTS, FOLDERS, DEFAULT_FOLDER } from '../data.js';

// Fájlnévből olvasható cím: "1._Az_ókor_és_kultúrája.pdf" → "1. Az ókor és kultúrája"
export function titleFromFile(name) {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/_+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^(\d+)\s*\.?\s*/, '$1. ')
    .trim();
}

function safeName(name) {
  const dot = name.lastIndexOf('.');
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'fajl';
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
  return ext ? `${base}.${ext}` : base;
}

// Több fájl feltöltése egyszerre: minden fájl külön tananyag lesz
export default function BulkUpload({ onDone }) {
  const [rows, setRows] = useState([]);
  const [topic, setTopic] = useState('Témakör-összefoglalók');
  const [subject, setSubject] = useState('tortenelem');
  const [folder, setFolder] = useState(DEFAULT_FOLDER);
  const [publish, setPublish] = useState(true);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const input = useRef();

  const add = (list) => {
    const files = [...list].sort((a, b) => a.name.localeCompare(b.name, 'hu', { numeric: true }));
    setRows((r) => [...r, ...files.map((f) => ({ file: f, title: titleFromFile(f.name), state: '' }))]);
  };
  const set = (i, patch) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const upload = async () => {
    setBusy(true);
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row.state === 'kész ✓') continue;
      if (row.file.size > 50 * 1024 * 1024) { set(i, { state: 'túl nagy (max. 50 MB)' }); continue; }
      set(i, { state: 'feltöltés…' });
      const rec = { title: row.title.trim() || row.file.name, subject, topic: topic.trim() || null, level: 'kozos', status: publish ? 'published' : 'draft', folder: folder.trim() || DEFAULT_FOLDER };
      let { data: m, error } = await supabase.from('materials').insert(rec).select().single();
      if (error && /folder/.test(error.message || '')) {
        // a 04_mappak.sql még nincs lefuttatva: feltöltés mappa nélkül
        const { folder: _f, ...rest } = rec;
        ({ data: m, error } = await supabase.from('materials').insert(rest).select().single());
      }
      if (error) { set(i, { state: `hiba: ${error.message}` }); continue; }
      const path = `${m.id}/${crypto.randomUUID().slice(0, 8)}-${safeName(row.file.name)}`;
      const up = await supabase.storage.from(STORAGE_BUCKET).upload(path, row.file, { contentType: row.file.type || undefined });
      if (up.error) {
        await supabase.from('materials').delete().eq('id', m.id);
        set(i, { state: `hiba: ${up.error.message}` });
        continue;
      }
      const fr = await supabase.from('material_files')
        .insert({ material_id: m.id, path, name: row.file.name, mime: row.file.type || null, size: row.file.size, sort: 0 });
      set(i, { state: fr.error ? `hiba: ${fr.error.message}` : 'kész ✓' });
    }
    setBusy(false);
    onDone?.();
  };

  return (
    <details className="panel" open={rows.length > 0}>
      <summary>📦 Több fájl feltöltése egyszerre (minden fájl külön tananyag lesz)</summary>
      <div
        className={drag ? 'dropzone on mt' : 'dropzone mt'}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        onClick={() => input.current?.click()}
      >
        <div className="drop-icon">⬆</div>
        <b>Húzd ide a fájlokat, vagy kattints</b>
        <div className="muted small">A cím a fájlnévből készül, feltöltés előtt átírhatod.</div>
        <input ref={input} type="file" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      </div>
      {rows.length > 0 && (
        <>
          <div className="row gap wrap mt">
            <div>
              <label className="field-label">Tantárgy</label>
              <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
                {Object.entries(SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Mappa</label>
              <input className="input" list="bulk-folders" value={folder} onChange={(e) => setFolder(e.target.value)} />
              <datalist id="bulk-folders">{FOLDERS.map(([n]) => <option key={n} value={n} />)}</datalist>
            </div>
            <div className="grow">
              <label className="field-label">Témakör (csoport a listában)</label>
              <input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} />
            </div>
          </div>
          <label className="check mt-s"><input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} /> Rögtön közzététel (a diákok látják)</label>
          <ul className="bulk-list">
            {rows.map((r, i) => (
              <li key={i}>
                <input className="input" value={r.title} onChange={(e) => set(i, { title: e.target.value })} disabled={busy || r.state === 'kész ✓'} />
                <span className="muted small nowrap">{(r.file.size / 1024 / 1024).toFixed(1)} MB</span>
                <span className="small nowrap">{r.state}</span>
                {!busy && r.state !== 'kész ✓' && <button className="icon-btn danger" onClick={() => setRows(rows.filter((_, j) => j !== i))}>✕</button>}
              </li>
            ))}
          </ul>
          <div className="row gap mt">
            <button className="btn btn-primary" disabled={busy} onClick={upload}>{busy ? 'Feltöltés folyamatban…' : `Feltöltés (${rows.filter((r) => r.state !== 'kész ✓').length} fájl)`}</button>
            <button className="btn btn-ghost" disabled={busy} onClick={() => setRows([])}>Lista ürítése</button>
          </div>
        </>
      )}
    </details>
  );
}
