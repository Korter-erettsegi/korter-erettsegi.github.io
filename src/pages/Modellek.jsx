import { Suspense, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import FullscreenBox from '../FullscreenBox.jsx';
import { MODEL_GROUPS, MODELS } from '../models/registry.js';
import { loadLexika } from '../data.js';
import { useAsync } from '../useAsync.js';

export default function Modellek() {
  const { id } = useParams();
  if (id) return <ModelDetail id={id} />;
  return (
    <div className="container page">
      <h1>🔬 Modellek</h1>
      <p className="lead">Interaktív földrajzi modellek és terepasztalok: mozgasd a csúszkákat, indítsd el az animációt, és figyeld meg, mi változik.</p>
      {MODEL_GROUPS.map(([g, title, sub]) => (
        <section key={g} className="mt">
          <h2>{title}</h2>
          <p className="small muted">{sub}</p>
          <div className="md-grid">
            {MODELS.filter((m) => m.g === g).map((m) => (
              <Link key={m.id} to={`/modellek/${m.id}`} className="card md-card">
                <span className="md-icon">{m.icon}</span>
                <b>{m.title}</b>
                <span className="small muted">{m.sub}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function ModelDetail({ id }) {
  const idx = MODELS.findIndex((m) => m.id === id);
  const m = MODELS[idx];
  const lex = useAsync(loadLexika, []);
  const terms = useMemo(() => {
    if (!m || !lex.data) return [];
    const by = new Map(lex.data.map((i) => [i.id, i]));
    return m.lex.map((k) => by.get(k)).filter(Boolean);
  }, [m, lex.data]);
  if (!m) return <div className="container page"><p>Nincs ilyen modell. <Link to="/modellek">Vissza a modellekhez</Link></p></div>;
  const prev = MODELS[idx - 1], next = MODELS[idx + 1];
  const C = m.C;
  return (
    <div className="container page">
      <p className="small"><Link to="/modellek">← Modellek</Link> · {MODEL_GROUPS.find((g) => g[0] === m.g)?.[1]}</p>
      <h1>{m.icon} {m.title}</h1>
      <p className="lead">{m.sub}</p>
      <FullscreenBox className="card md-stage">
        <h2 className="fs-title">{m.icon} {m.title}</h2>
        <Suspense fallback={<p className="muted">Modell betöltése…</p>}><C /></Suspense>
      </FullscreenBox>
      {terms.length > 0 && (
        <section className="mt">
          <h3>Kapcsolódó fogalmak</h3>
          <dl className="md-terms">
            {terms.map((t) => <div key={t.id}><dt>{t.t}</dt><dd>{t.x}</dd></div>)}
          </dl>
          <p className="small"><Link to="/kovetelmenyek?s=foldrajz">Teljes fogalomtár →</Link></p>
        </section>
      )}
      <div className="md-pager mt">
        {prev ? <Link className="btn btn-sm" to={`/modellek/${prev.id}`}>← {prev.title}</Link> : <span />}
        {next ? <Link className="btn btn-sm" to={`/modellek/${next.id}`}>{next.title} →</Link> : <span />}
      </div>
    </div>
  );
}
