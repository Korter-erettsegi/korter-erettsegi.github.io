import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { supabase, fileUrl } from '../supabase.js';
import { STORAGE_BUCKET } from '../config.js';
import { useAuth } from '../App.jsx';
import { loadLexika, SUBJECTS, LEVELS, uniqueInOrder, FOLDERS, DEFAULT_FOLDER } from '../data.js';
import { useAsync } from '../useAsync.js';
import { fileKind, formatSize } from './MaterialDetail.jsx';

const EMPTY = { title: '', subject: 'tortenelem', topic: '', level: 'kozos', summary: '', body: '', status: 'draft', folder: DEFAULT_FOLDER };
const MAX_MB = 50;

function safeName(name) {
  const dot = name.lastIndexOf('.');
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'fajl';
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
  return ext ? `${base}.${ext}` : base;
}

export default function MaterialEditor() {
  const { id } = useParams();
  const { isTeacher, ready } = useAuth();
  const nav = useNavigate();
  const [m, setM] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState(null);
  const [uploads, setUploads] = useState([]); // {name, state}
  const [preview, setPreview] = useState(false);
  const [drag, setDrag] = useState(false);
  const bodyRef = useRef();
  const fileInput = useRef();

  const lex = useAsync(loadLexika, []);
  const topicOptions = useMemo(
    () => uniqueInOrder((lex.data || []).filter((i) => i.s === m.subject).map((i) => i.tk)),
    [lex.data, m.subject]
  );

  const currentId = useRef(null);
  currentId.current = m.id || null;
  useEffect(() => {
    if (!supabase) return;
    if (!id) { setM(EMPTY); setFiles([]); setLoading(false); return; }
    if (id === currentId.current) return; // épp most hoztuk létre, már nálunk van
    setLoading(true);
    (async () => {
      const [{ data, error }, { data: f }] = await Promise.all([
        supabase.from('materials').select('*').eq('id', id).maybeSingle(),
        supabase.from('material_files').select('*').eq('material_id', id).order('sort').order('created_at'),
      ]);
      if (error || !data) setMsg({ err: true, text: error?.message || 'Nem található a tananyag.' });
      else setM(data);
      setFiles(f || []);
      setLoading(false);
    })();
  }, [id]);

  // figyelmeztetés mentetlen változásnál
  useEffect(() => {
    const h = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const set = (k) => (e) => { setM((p) => ({ ...p, [k]: e.target.value })); setDirty(true); };

  // Mentés; visszaadja a tananyag azonosítóját (új esetén létrehozza).
  const save = async (overrides = {}) => {
    const rec = { ...m, ...overrides };
    if (!rec.title.trim()) {
      setMsg({ err: true, text: 'Adj címet a tananyagnak.' });
      return null;
    }
    setSaving(true);
    setMsg(null);
    const payload = {
      title: rec.title.trim(), subject: rec.subject, topic: rec.topic?.trim() || null, level: rec.level,
      summary: rec.summary?.trim() || null, body: rec.body || null, status: rec.status,
      folder: rec.folder?.trim() || DEFAULT_FOLDER,
    };
    const write = (p) => (m.id
      ? supabase.from('materials').update(p).eq('id', m.id).select().single()
      : supabase.from('materials').insert(p).select().single());
    let res = await write(payload);
    let noFolder = false;
    if (res.error && /folder/.test(res.error.message || '')) {
      // a 04_mappak.sql még nincs lefuttatva: mentés mappa nélkül
      const { folder: _f, ...rest } = payload;
      res = await write(rest);
      noFolder = true;
    }
    setSaving(false);
    if (res.error) {
      setMsg({ err: true, text: `Mentési hiba: ${res.error.message}` });
      return null;
    }
    setM(res.data);
    setDirty(false);
    setMsg({ err: noFolder, text: (res.data.status === 'published' ? 'Mentve, közzétéve.' : 'Mentve piszkozatként.')
      + (noFolder ? ' A mappa nem mentődött: futtasd le a supabase/04_mappak.sql fájlt a Supabase SQL Editorban.' : '') });
    if (!m.id) nav(`/tanar/szerkeszt/${res.data.id}`, { replace: true });
    return res.data.id;
  };

  const upload = async (fileList) => {
    const list = [...fileList];
    if (!list.length) return;
    let materialId = m.id;
    if (!materialId) {
      if (!m.title.trim()) {
        setMsg({ err: true, text: 'Feltöltés előtt adj címet a tananyagnak (automatikusan elmentjük piszkozatként).' });
        return;
      }
      materialId = await save();
      if (!materialId) return;
    }
    setUploads(list.map((f) => ({ name: f.name, state: 'várakozik' })));
    let sort = files.length;
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      const mark = (state) => setUploads((u) => u.map((x, j) => (j === i ? { ...x, state } : x)));
      if (f.size > MAX_MB * 1024 * 1024) { mark(`túl nagy (max. ${MAX_MB} MB)`); continue; }
      mark('feltöltés…');
      const path = `${materialId}/${crypto.randomUUID().slice(0, 8)}-${safeName(f.name)}`;
      const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, f, {
        contentType: f.type || undefined, upsert: false,
      });
      if (error) { mark(`hiba: ${error.message}`); continue; }
      const { data, error: e2 } = await supabase.from('material_files')
        .insert({ material_id: materialId, path, name: f.name, mime: f.type || null, size: f.size, sort: sort++ })
        .select().single();
      if (e2) { mark(`hiba: ${e2.message}`); continue; }
      setFiles((fs) => [...fs, data]);
      mark('kész ✓');
    }
    setTimeout(() => setUploads([]), 4000);
  };

  const removeFile = async (f) => {
    if (!confirm(`Törlöd ezt a fájlt? ${f.name}`)) return;
    await supabase.storage.from(STORAGE_BUCKET).remove([f.path]);
    const { error } = await supabase.from('material_files').delete().eq('id', f.id);
    if (error) return alert(error.message);
    setFiles((fs) => fs.filter((x) => x.id !== f.id));
  };

  const move = async (idx, dir) => {
    const arr = [...files];
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    setFiles(arr);
    await Promise.all(arr.map((f, k) => supabase.from('material_files').update({ sort: k }).eq('id', f.id)));
  };

  const insertIntoBody = (f) => {
    const url = fileUrl(f.path);
    const snippet = fileKind(f) === 'image' ? `\n![${f.name}](${url})\n` : `\n[${f.name}](${url})\n`;
    const el = bodyRef.current;
    const pos = el ? el.selectionStart : m.body.length;
    setM((p) => ({ ...p, body: (p.body || '').slice(0, pos) + snippet + (p.body || '').slice(pos) }));
    setDirty(true);
    setPreview(false);
  };

  const removeMaterial = async () => {
    if (!confirm('Biztosan törlöd a tananyagot az összes csatolt fájllal együtt? Ez nem vonható vissza.')) return;
    if (files.length) await supabase.storage.from(STORAGE_BUCKET).remove(files.map((f) => f.path));
    const { error } = await supabase.from('materials').delete().eq('id', m.id);
    if (error) return alert(error.message);
    setDirty(false);
    nav('/tanar');
  };

  if (!ready) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  if (!isTeacher) return <div className="container page"><p>Ehhez tanári belépés kell. <Link to="/tanar">Belépés</Link></p></div>;
  if (loading) return <div className="container page"><p className="muted">Betöltés…</p></div>;

  return (
    <div className="container page">
      <p><Link to="/tanar">← Tanári felület</Link></p>
      <div className="row space center-v wrap gap">
        <h1>{m.id ? 'Tananyag szerkesztése' : 'Új tananyag'}</h1>
        <div className="row gap">
          {m.id && <Link className="btn btn-ghost" to={`/tananyagok/${m.id}`}>Előnézet</Link>}
          <button className="btn" disabled={saving} onClick={() => save({ status: 'draft' })}>Mentés piszkozatként</button>
          <button className="btn btn-primary" disabled={saving} onClick={() => save({ status: 'published' })}>
            {m.status === 'published' ? 'Mentés (közzétéve)' : 'Mentés és közzététel'}
          </button>
        </div>
      </div>
      {msg && <div className={msg.err ? 'notice error' : 'notice ok'}>{msg.text}</div>}
      {dirty && <p className="muted small">Nem mentett változások vannak.</p>}

      <div className="editor-grid">
        <div className="panel form">
          <label className="field-label">Cím *</label>
          <input className="input" value={m.title} onChange={set('title')} placeholder="pl. Az Árpád-kori államalapítás" />

          <div className="row gap wrap">
            <div className="grow">
              <label className="field-label">Tantárgy</label>
              <select className="input" value={m.subject} onChange={set('subject')}>
                {Object.entries(SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="grow">
              <label className="field-label">Szint</label>
              <select className="input" value={m.level} onChange={set('level')}>
                {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>

          <label className="field-label">Mappa</label>
          <input className="input" list="folders" value={m.folder || ''} onChange={set('folder')} placeholder="Válassz a listából, vagy írj be új mappanevet" />
          <datalist id="folders">{FOLDERS.map(([n]) => <option key={n} value={n} />)}</datalist>

          <label className="field-label">Témakör</label>
          <input className="input" list="topics" value={m.topic || ''} onChange={set('topic')} placeholder="Válassz a listából, vagy írj be sajátot" />
          <datalist id="topics">{topicOptions.map((t) => <option key={t} value={t} />)}</datalist>

          <label className="field-label">Rövid leírás (a listában jelenik meg)</label>
          <textarea className="input" rows={2} value={m.summary || ''} onChange={set('summary')} />

          <div className="row space center-v mt">
            <label className="field-label">Tananyag szövege</label>
            <div className="seg seg-sm">
              <button className={!preview ? 'on' : ''} onClick={() => setPreview(false)}>Szerkesztés</button>
              <button className={preview ? 'on' : ''} onClick={() => setPreview(true)}>Előnézet</button>
            </div>
          </div>
          {!preview ? (
            <>
              <textarea ref={bodyRef} className="input body-input" value={m.body || ''} onChange={set('body')}
                placeholder={'Írd vagy másold ide a vázlatot.\n\n## Alcím\n- felsorolás\n**félkövér**, *dőlt*\n\n| táblázat | is | megy |'} />
              <p className="muted small">Formázás: ## alcím · **félkövér** · *dőlt* · - felsorolás · 1. számozás · | táblázat |</p>
            </>
          ) : (
            <article className="prose preview-box">
              {m.body ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.body}</ReactMarkdown> : <p className="muted">Nincs szöveg.</p>}
            </article>
          )}
        </div>

        <div className="panel">
          <h2 className="h3">Fájlok</h2>
          <div
            className={drag ? 'dropzone on' : 'dropzone'}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
            onClick={() => fileInput.current?.click()}
          >
            <div className="drop-icon">⬆</div>
            <b>Húzd ide a fájlokat, vagy kattints</b>
            <div className="muted small">PDF, PPTX, DOCX, képek, hang, videó · max. {MAX_MB} MB / fájl</div>
            <input ref={fileInput} type="file" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
          </div>
          {uploads.length > 0 && (
            <ul className="upload-list">
              {uploads.map((u, i) => <li key={i}><span>{u.name}</span><span className="muted small">{u.state}</span></li>)}
            </ul>
          )}
          {files.length === 0 && <p className="muted small mt">Még nincs csatolt fájl.</p>}
          <ul className="file-list">
            {files.map((f, i) => (
              <li key={f.id}>
                {fileKind(f) === 'image' ? <img src={fileUrl(f.path)} alt="" /> : <span className="file-ico">{fileKind(f) === 'pdf' ? 'PDF' : (f.name.split('.').pop() || '').toUpperCase().slice(0, 4)}</span>}
                <div className="grow">
                  <a href={fileUrl(f.path)} target="_blank" rel="noreferrer">{f.name}</a>
                  <div className="muted small">{formatSize(f.size)}</div>
                </div>
                <div className="file-actions">
                  <button className="icon-btn" title="Fel" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                  <button className="icon-btn" title="Le" onClick={() => move(i, 1)} disabled={i === files.length - 1}>↓</button>
                  <button className="icon-btn" title="Beszúrás a szövegbe" onClick={() => insertIntoBody(f)}>⤵</button>
                  <button className="icon-btn danger" title="Törlés" onClick={() => removeFile(f)}>✕</button>
                </div>
              </li>
            ))}
          </ul>
          <p className="muted small">A PDF-ek, képek és diák (PPTX) a tananyag oldalán közvetlenül megtekinthetők. A ⤵ gombbal a képet a szöveg közé illesztheted.</p>
        </div>
      </div>

      {m.id && (
        <div className="danger-zone">
          <button className="btn btn-danger" onClick={removeMaterial}>Tananyag törlése</button>
        </div>
      )}
    </div>
  );
}
