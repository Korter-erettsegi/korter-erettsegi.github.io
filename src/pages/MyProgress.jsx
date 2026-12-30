// Haladásom: a diák saját, valós tanulási adatai témakörönként (a kész leckék aránya).
import { Link } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useSubject } from '../subject.jsx';
import { topicsOf } from '../graphics.js';
import { progressOf } from '../altemak.js';
import { useLessons, useDone, readLast } from '../lessonsData.js';
import { MenuIcon, SubjectSwitcher, TopicCard, ProgressBar } from '../ui/kit.jsx';

export default function MyProgress() {
  const { isTeacher, preview } = useAuth();
  const [subj] = useSubject();
  const { data: lessons } = useLessons();
  const done = useDone();
  const topics = topicsOf(subj);
  const own = lessons ? lessons.filter((l) => l.subject === subj && l.subs.length) : [];
  const uniq = [...new Map(own.map((l) => [l.key, l])).values()];
  const total = progressOf(uniq, done);
  const doneN = done ? uniq.filter((l) => done.has(l.key)).length : 0;
  const last = readLast();
  const topicPct = (t) => progressOf([...new Map(own.filter((l) => l.subs.some((id) => id.startsWith(`${t.key}_`))).map((l) => [l.key, l])).values()], done);

  if (isTeacher && !preview) {
    return (
      <div className="kt-page">
        <div className="kt-title"><MenuIcon name="haladas" size={40} /><h1>Haladás</h1></div>
        <p>Tanárként nincs saját tanulási adatod. A diákok haladását az <Link to="/tanar/eredmenyek">Eredmények</Link> oldalon látod.</p>
      </div>
    );
  }
  return (
    <div className="kt-page">
      <div className="kt-title"><MenuIcon name="haladas" size={40} /><h1>Haladásom</h1></div>
      <SubjectSwitcher />
      <div key={subj} className="kt-fade">
        <section className="kt-calc-sum" style={{ marginTop: 0 }}>
          <div><span>Kész leckék</span><b>{done ? `${doneN} / ${uniq.length}` : '–'}</b></div>
          <div style={{ flex: 2 }}><span>Összesen</span><b style={{ display: 'flex', alignItems: 'center', gap: 12 }}>{total != null ? <><ProgressBar value={total} label="Összes haladás" /> {total}%</> : 'Még nincs adat'}</b></div>
        </section>
        {last?.to && <p className="mt">Utoljára: <Link to={last.to}>{last.title}</Link></p>}
        {!done && <p className="muted">A haladás akkor jelenik meg, amikor diákként végigmész egy lecke „Gyakorlás” lépésein.</p>}
        <h2 className="kt-section-t" style={{ marginTop: 24 }}>Témakörönként</h2>
        <div className="kt-tgrid">
          {topics.map((t) => <TopicCard key={t.key} topic={t} to={`/temakor/${t.key}`} progress={lessons ? topicPct(t) : null} />)}
        </div>
      </div>
    </div>
  );
}
