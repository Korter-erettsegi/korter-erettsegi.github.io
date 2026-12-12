// Diasorok: a feltöltött PowerPoint-anyagok korszakokra és témákra bontva, letöltéssel (diákoknak és tanárnak)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSubject, SubjectTabs, subjOf, getSubject } from '../subject.jsx';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { publicUrl } from '../upload.js';
import { ERAS } from './PptImport.jsx';

const ICON = ['🏺', '🏰', '⛵', '🏭', '⚔️', '🧱', '🌐'];

// fájlnévből olvasható cím: „02_okor_athen_demokracia” → „Athen demokracia” (a tanár átnevezheti)
const ERA_WORDS = /^(okor|kozepkor|kora_ujkor|ujkor|vilaghaboruk|hideghaboru|jelenkor)_/i;
export const prettyTitle = (t) => {
  if (!/_/.test(t) || /\s/.test(t)) return t;
  const x = t.replace(/^\d+[_-]?/, '').replace(ERA_WORDS, '').replace(/^(\d+_)+/, '').replace(/_/g, ' ').trim();
  return x ? x[0].toUpperCase() + x.slice(1) : t;
};

export default function Decks() {
  const { isTeacher } = useAuth();
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  const [subject] = useSubject();
  useEffect(() => {
    (async () => {
      let qq = supabase.from('materials').select('id,title,subject,topic,summary,status,folder,link,material_files(path,name,mime,size,sort)').like('folder', 'Diasorok%').order('title');
      if (!isTeacher) qq = qq.eq('status', 'published');
      const { data } = await qq; setList(data || []);
    })();
  }, [isTeacher]);
  if (!list) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  const s = q.trim().toLowerCase();
  // üres maradékok (se fájl, se link) elrejtése, azonos nevűekből a legteljesebb marad
  const best = new Map();
  list.forEach((m) => { const n = (m.material_files || []).length + (m.link ? 1 : 0); if (!n) return; const o = best.get(m.title); if (!o || n > o.n) best.set(m.title, { m, n }); });
  const all = [...best.values()].map((x) => x.m);
  const shown = all.filter((m) => subjOf(m) === subject).filter((m) => !s || m.title.toLowerCase().includes(s) || prettyTitle(m.title).toLowerCase().includes(s));
  const rename = async (m) => {
    const t = window.prompt('A diasor címe:', prettyTitle(m.title)); if (!t || !t.trim()) return;
    const { error } = await supabase.from('materials').update({ title: t.trim() }).eq('id', m.id);
    if (!error) setList(list.map((x) => (x.id === m.id ? { ...x, title: t.trim() } : x)));
  };
  const groups = [...ERAS, ''].map((era, i) => ({ era, i, items: shown.filter((m) => (m.topic || '') === era || (!era && !ERAS.includes(m.topic || ''))) })).filter((g) => g.items.length);
  return (
    <div className="container page">
      <div className="row space wrap center-v">
        <div><h1 className="m0">🎞️ Diasorok</h1><p className="lead">Az órai bemutatók korszakonként és témánként – nézd meg vagy töltsd le őket.</p></div>
        {isTeacher && <Link className="btn btn-primary" to="/tanar/ppt-import">📥 Diasorok feltöltése</Link>}
      </div>
      <SubjectTabs counts={{ tortenelem: all.filter((m) => subjOf(m) === 'tortenelem').length, foldrajz: all.filter((m) => subjOf(m) === 'foldrajz').length }} />
      <input className="input mb" placeholder="🔎 Keresés a témák között" value={q} onChange={(e) => setQ(e.target.value)} />
      {!groups.length && <p className="muted">{isTeacher ? 'Még nincs feltöltött diasor. A „📥 Diasorok feltöltése” gombbal tölthetsz fel PowerPointot vagy ZIP-et.' : 'A tanár hamarosan feltölti a diasorokat.'}</p>}
      {groups.map((g) => (
        <section key={g.era || 'egyeb'} className="deck-era">
          <h2>{g.era ? `${ICON[g.i] || '📚'} ${g.era}` : '📚 Egyéb'} <small className="muted">· {g.items.length} téma</small></h2>
          <div className="deck-grid">
            {g.items.map((m) => {
              const files = [...(m.material_files || [])].sort((a, b) => a.sort - b.sort);
              const ppt = files.find((f) => /presentation|\.pptx?$/i.test(f.mime || f.name));
              const img = files.find((f) => (f.mime || '').startsWith('image/'));
              return (
                <div key={m.id} className="deck-card">
                  {img ? <img src={publicUrl(img.path)} alt="" loading="lazy" /> : <div className="deck-noimg">🎞️</div>}
                  <div className="deck-body">
                    <b>{prettyTitle(m.title)}{isTeacher && <button className="btn-link small" title="Átnevezés" onClick={() => rename(m)}> ✏️</button>}</b>
                    <small className="muted">{m.summary}{m.status === 'draft' ? ' · rejtett' : ''}</small>
                    <div className="row gap wrap mt-s">
                      {ppt && <a className="btn btn-sm btn-primary" href={publicUrl(ppt.path)} download={ppt.name}>⬇ Letöltés ({Math.max(1, Math.round((ppt.size || 0) / 1048576))} MB)</a>}
                      {!ppt && m.link && <a className="btn btn-sm btn-primary" href={m.link} target="_blank" rel="noreferrer" title={`A Drive-mappában: ${m.title}`}>⬇ Letöltés (Drive)</a>}
                      <Link className="btn btn-sm" to={`/tananyagok/${m.id}`}>Megnyitás</Link>
                      {!ppt && !m.link && isTeacher && <small className="muted">Nincs letölthető fájl – a Diasorok feltöltésénél add meg a Drive-linket vagy a tömörített másolatot.</small>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
