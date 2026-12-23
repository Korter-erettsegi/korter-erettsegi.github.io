import { AttachedCornell } from './CornellMaker.jsx';
import { Link, useParams } from 'react-router-dom';
import FullscreenBox from '../FullscreenBox.jsx';
import { supabase, fileUrl } from '../supabase.js';
import { useAsync } from '../useAsync.js';
import { SUBJECTS, LEVELS, folderOf, folderIcon } from '../data.js';
import { useAuth } from '../App.jsx';
import { useDemikAccess } from '../features.js';
import { isDemikMat } from '../subject.jsx';
import { useVisitReward } from '../hero.jsx';
import EraDesk, { eraFor } from '../EraDesk.jsx';
import { MaterialFigures } from '../FigureGallery.jsx';
import TananyagSzoveg from '../TananyagSzoveg.jsx';

export function fileKind(f) {
  const m = f.mime || '';
  const n = (f.name || '').toLowerCase();
  if (m.startsWith('image/')) return 'image';
  if (m === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (m.startsWith('video/')) return 'video';
  if (m.startsWith('audio/')) return 'audio';
  if (/\.(pptx?|docx?|xlsx?)$/.test(n)) return 'office';
  return 'other';
}

export function formatSize(b) {
  if (!b && b !== 0) return '';
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} kB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}

const ICONS = { office: '📊', pdf: '📄', image: '🖼️', video: '🎬', audio: '🔊', other: '📎' };

function FileBlock({ f }) {
  const url = fileUrl(f.path);
  const kind = fileKind(f);
  return (
    <figure className="file-block">
      {kind === 'image' && <FullscreenBox className="fs-media"><img src={url} alt={f.name} loading="lazy" /></FullscreenBox>}
      {kind === 'pdf' && <FullscreenBox className="fs-media"><iframe src={url} title={f.name} className="pdf-frame" allowFullScreen /></FullscreenBox>}
      {kind === 'video' && <video src={url} controls preload="metadata" />}
      {kind === 'audio' && <audio src={url} controls preload="none" />}
      {kind === 'office' && (
        <FullscreenBox className="fs-media"><iframe
          src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`}
          title={f.name}
          className="pdf-frame"
          allowFullScreen
        /></FullscreenBox>
      )}
      <figcaption>
        <span>{ICONS[kind]} {f.name} <span className="muted small">{formatSize(f.size)}</span></span>
        <a className="btn btn-sm" href={url} target="_blank" rel="noreferrer" download={f.name}>Letöltés</a>
      </figcaption>
    </figure>
  );
}

export default function MaterialDetail() {
  const { id } = useParams();
  useVisitReward('felfedezes', id ? `anyag:${id}` : null, 'a tananyag olvasásáért 📚', 45000);
  const { isTeacher } = useAuth();
  const demikOk = useDemikAccess();
  const res = useAsync(async () => {
    if (!supabase) return null;
    const [{ data: m, error }, { data: files, error: e2 }] = await Promise.all([
      supabase.from('materials').select('*').eq('id', id).maybeSingle(),
      supabase.from('material_files').select('*').eq('material_id', id).order('sort').order('created_at'),
    ]);
    // a korszakháttérhez: a feldolgozott tananyag időszaka
    const { data: dgr } = await supabase.from('material_digests').select('data').eq('material_id', id).maybeSingle();
    if (m) m.dg = dgr?.data ? { from: dgr.data.from, to: dgr.data.to, geo: dgr.data.geo, chapters: dgr.data.chapters || [] } : null;
    if (error) throw error;
    if (e2) throw e2;
    return m ? { ...m, files: files || [] } : null;
  }, [id, isTeacher]);

  if (res.loading) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  if (res.error) return <div className="container page"><div className="notice error">Hiba: {res.error.message}</div></div>;
  const m = res.data;
  // osztályonként kapcsolható tananyag: kikapcsolva közvetlen linkről sem nyílik meg
  if (!m || (isDemikMat(m) && !demikOk)) return (
    <div className="container page">
      <h1>Nem található tananyag</h1>
      <p><Link to="/tananyagok">Vissza a tananyagokhoz</Link></p>
    </div>
  );

  return (
    <div className="container page narrow">
      <EraDesk era={eraFor({ from: m.dg?.from, to: m.dg?.to, subject: m.subject, text: `${m.title} ${m.topic || ''}` })}>
      <p><Link to="/tananyagok">← Tananyagok</Link> / <Link to={`/tananyagok?mappa=${encodeURIComponent(folderOf(m))}`}>{folderIcon(folderOf(m))} {folderOf(m)}</Link></p>
      <div className="badges">
        <span className={`badge subj-${m.subject}`}>{SUBJECTS[m.subject]}</span>
        {m.level !== 'kozos' && <span className="badge">{LEVELS[m.level]}</span>}
        {m.status === 'draft' && <span className="badge badge-warn">Piszkozat – a diákok nem látják</span>}
      </div>
      <h1>{m.title}</h1>
      {m.topic && <p className="muted">{m.topic}</p>}
      {isTeacher && (
        <p className="row gap">
          <Link className="btn btn-sm" to={`/tanar/szerkeszt/${m.id}`}>Szerkesztés</Link>
          <Link className="btn btn-sm btn-primary" to={`/tanar/kviz/uj?anyag=${m.id}`}>🧩 Kvíz ebből (MI)</Link>
          <Link className="btn btn-sm" to={`/tanar/kviz/uj?anyag=${m.id}&tipus=abra`}>🖼️ Ábraelemzés ebből</Link>
          <Link className="btn btn-sm" to={`/tanar/forras/uj?anyag=${m.id}`}>📝 Kérdéssor ebből</Link>
        </p>
      )}
      {m.body
        ? <TananyagSzoveg body={m.body} summary={m.summary} subject={m.subject} from={m.dg?.from} to={m.dg?.to} fajta={isDemikMat(m) ? 'egyetem' : m.level === 'alt' ? 'alt' : 'erettsegi'} />
        : m.summary && <p className="lead">{m.summary}</p>}
      <AttachedCornell materialId={m.id} />
      {m.dg?.chapters?.some((c) => c.subs?.length) && (
        <section className="md-lessons">
          <h2>{m.dg.geo ? 'Leckék témakörönként' : 'Fejezetek és alfejezetek'}</h2>
          {m.dg.chapters.map((c, i) => (
            <div key={i} className="md-lesson-group">
              <h3>{c.title}</h3>
              <ul>
                {(c.subs?.length ? c.subs : [null]).map((s, j) => (
                  <li key={j}>
                    <Link to={s ? `/tanulas/${m.id}/${i}?al=${j}` : `/tanulas/${m.id}/${i}`}>{s ? (s.label || `${s.num} ${s.title}`) : c.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      <MaterialFigures material={m} />
      {m.files.length > 0 && (
        <section>
          <h2>Csatolt anyagok</h2>
          {m.files.map((f) => <FileBlock key={f.id} f={f} />)}
        </section>
      )}
      </EraDesk>
    </div>
  );
}
