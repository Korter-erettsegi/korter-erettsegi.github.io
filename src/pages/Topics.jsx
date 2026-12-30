// Témakör (pl. T01 Az ókor) és altéma (pl. T01_1 Politika) oldal:
// grafikai fejléc, alatta az altémák saját ikonnal, illetve az altéma leckéi – valós haladással.
import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { topicByKey, subtopicById, REFORMKOR } from '../graphics.js';
import { setSubject } from '../subject.jsx';
import { lessonsOfSub, progressOf } from '../altemak.js';
import { useLessons, useDone } from '../lessonsData.js';
import { TopicBanner, SubtopicCard } from '../ui/kit.jsx';

const SUBJ = { tortenelem: 'Történelem', foldrajz: 'Földrajz' };

export function TopicPage() {
  const { key } = useParams();
  const topic = topicByKey(key);
  const { data: lessons, error } = useLessons();
  const done = useDone();
  useEffect(() => { if (topic) setSubject(topic.subject); }, [topic?.subject]);
  if (!topic) return <Navigate to="/tanulok" replace />;
  const all = lessons ? [...new Map(lessons.filter((l) => l.subs.some((id) => id.startsWith(`${key}_`))).map((l) => [l.key, l])).values()] : [];
  const total = lessons ? progressOf(all, done) : null;
  return (
    <div className="kt-page">
      <nav className="kt-crumbs" aria-label="Hol vagy"><Link to="/tanulok">Tanulok</Link><span aria-hidden>›</span><span>{topic.num}. {topic.title}</span></nav>
      <TopicBanner type="tema" id={key} kicker={`${topic.num}. témakör · ${SUBJ[topic.subject]}`} title={topic.title} progress={total} sub={`${topic.subs.length} altéma`} />
      {error && <p className="error">{error}</p>}
      <h2 className="kt-section-t">Altémák</h2>
      <div className="kt-sgrid">
        {topic.subs.map((s) => {
          const list = lessons ? lessonsOfSub(lessons, s.id) : [];
          return <SubtopicCard key={s.id} sub={s} to={`/temakor/${key}/${s.id}`} count={lessons ? list.length : null} progress={lessons ? progressOf(list, done) : null} />;
        })}
      </div>
    </div>
  );
}

export function SubtopicPage() {
  const { key, sub: subId } = useParams();
  const topic = topicByKey(key);
  const sub = subtopicById(subId);
  const { data: lessons, error } = useLessons();
  const done = useDone();
  useEffect(() => { if (topic) setSubject(topic.subject); }, [topic?.subject]);
  if (!topic || !sub || sub.key !== key) return <Navigate to={topic ? `/temakor/${key}` : '/tanulok'} replace />;
  const list = lessons ? lessonsOfSub(lessons, sub.id) : null;
  const pct = list ? progressOf(list, done) : null;
  const idx = topic.subs.findIndex((s) => s.id === sub.id);
  const prev = topic.subs[idx - 1];
  const next = topic.subs[idx + 1];
  return (
    <div className="kt-page">
      <nav className="kt-crumbs" aria-label="Hol vagy"><Link to="/tanulok">Tanulok</Link><span aria-hidden>›</span><Link to={`/temakor/${key}`}>{topic.num}. {topic.title}</Link><span aria-hidden>›</span><span>{sub.num}. {sub.title}</span></nav>
      <TopicBanner type="fejlec" id={sub.id} kicker={`${sub.num} · ${SUBJ[topic.subject]}`} title={sub.title} progress={pct} />
      {error && <p className="error">{error}</p>}
      <h2 className="kt-section-t">Leckék</h2>
      {!list ? <p className="muted">Betöltés…</p> : !list.length ? (
        <p className="muted">Ehhez az altémához még nincs feldolgozott tankönyvi lecke. Nézd meg a Fogalomtárban a témakör fogalmait!</p>
      ) : (
        <ul className="kt-lessons">
          {list.map((l) => (
            <li key={l.key}>
              <Link to={l.to} className="kt-lesson">
                <span className="kt-lesson-num">{l.num.replace(/^\d+\//, '')}</span>
                <span className="kt-lesson-t">{l.label.replace(/^[\dIVX]+[.\d–-]*\.\s*/, '')}<span className="kt-lesson-mat">{l.mat}</span></span>
                {done?.has(l.key) && <span className="kt-done">✓ Kész</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="row space wrap gap mt">
        {prev ? <Link className="btn" to={`/temakor/${key}/${prev.id}`}>← {prev.num}. {prev.title}</Link> : <span />}
        {next ? <Link className="btn" to={`/temakor/${key}/${next.id}`}>{next.num}. {next.title} →</Link> : <Link className="btn" to={`/temakor/${key}`}>Vissza a témakörhöz</Link>}
      </div>
    </div>
  );
}

export default TopicPage;
export { REFORMKOR };
