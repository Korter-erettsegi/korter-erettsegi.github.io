import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadEsszek, ESSAY_KINDS, normalize, uniqueInOrder } from '../data.js';
import { useAsync } from '../useAsync.js';

const LEVEL_SHORT = { kozep: 'Közép', emelt: 'Emelt' };

export default function Essays() {
  const ess = useAsync(loadEsszek, []);
  const [level, setLevel] = useState('kozep');
  const [kind, setKind] = useState('');
  const [topic, setTopic] = useState('');
  const [q, setQ] = useState('');

  const all = ess.data || [];
  const topics = useMemo(() => uniqueInOrder(all.map((e) => e.tk)), [all]);
  const items = useMemo(() => {
    const nq = normalize(q);
    return all.filter(
      (e) =>
        (!level || e.level === level) &&
        (!kind || e.kind === kind) &&
        (!topic || e.tk === topic) &&
        (!nq || normalize(`${e.title} ${e.tema} ${e.req}`).includes(nq))
    );
  }, [all, level, kind, topic, q]);

  const groups = useMemo(() => {
    const g = new Map();
    items.forEach((e) => {
      if (!g.has(e.tk)) g.set(e.tk, []);
      g.get(e.tk).push(e);
    });
    return [...g.entries()];
  }, [items]);

  return (
    <div className="container page">
      <h1>Esszéműhely</h1>
      <p className="lead">
        Történelem esszéfeladatok a 2024-től érvényes vizsgakövetelmény témáihoz, közép- és emelt szinten. Minden
        feladathoz tartozik forrás, válogatott eredeti történelmi szöveg, szószedet, javítókulcs és jelölt mintaesszé. Írhatsz szószedettel, vagy
        önállóan, vizsgakörülmények között, időmérővel.
      </p>

      <div className="toolbar">
        <div className="seg">
          {[['kozep', 'Középszint'], ['emelt', 'Emelt szint'], ['', 'Mind']].map(([k, v]) => (
            <button key={k} className={level === k ? 'on' : ''} onClick={() => setLevel(k)}>{v}</button>
          ))}
        </div>
        <div className="seg">
          {[['', 'Minden típus'], ...Object.entries(ESSAY_KINDS)].map(([k, v]) => (
            <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{v}</button>
          ))}
        </div>
      </div>
      <div className="toolbar">
        <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">Minden témakör</option>
          {topics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input className="input grow" placeholder="Keresés a témák között" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {ess.loading && <p className="muted">Betöltés…</p>}
      {ess.error && <div className="notice error">{ess.error.message}</div>}
      {ess.data && <p className="muted small">{items.length} feladat</p>}

      {groups.map(([tk, list]) => (
        <section key={tk} className="group">
          <h2 className="group-title">{tk}</h2>
          <div className="card-grid">
            {list.map((e) => (
              <Link key={e.id} to={`/esszemuhely/${e.id}`} className="card essay-card">
                <div className="badges">
                  <span className="badge">{e.code}</span>
                  <span className="badge">{ESSAY_KINDS[e.kind]}</span>
                  <span className={`badge lvl-${e.level}`}>{LEVEL_SHORT[e.level]}</span>
                  <span className="badge">{e.period}</span>
                </div>
                <h3>{e.title}</h3>
                <div className="muted small">{e.tema}</div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
