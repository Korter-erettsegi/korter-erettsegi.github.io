import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadEsszek, ESSAY_KINDS, normalize, uniqueInOrder } from '../data.js';
import { useAsync } from '../useAsync.js';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { korSzuro } from '../kerdesKor.js';

const LEVEL_SHORT = { kozep: 'Közép', emelt: 'Emelt' };

// Korszakokon átívelő (emelt szintű komplex) esszék rendszerezve: tématerület, vizsgaidőszak, átfogott időszak
function CrossPeriod({ list }) {
  const byTema = new Map();
  list.forEach((e) => { if (!byTema.has(e.tema)) byTema.set(e.tema, []); byTema.get(e.tema).push(e); });
  return (
    <section className="cross-period">
      <h2>Korszakokon átívelő esszék – az eddigi érettségi témák rendszerezve</h2>
      <p className="small muted">
        Emelt szinten a harmadik, komplex esszé lehet összehasonlító vagy korszakokon átívelő. Az utóbbi egy jelenség hosszabb távú
        változását kéri számon, ezért a térbeli és időbeli tájékozódásnál a kronologikus szerkesztés (T3) is pontot ér. Az alábbi
        témák a 2024 óta megtartott vizsgákon szerepeltek; a feladatszövegek és a mintaesszék saját megfogalmazásúak, az eredeti
        feladatlapok az Oktatási Hivatal oldalán érhetők el.
      </p>
      <div className="table-wrap">
        <table className="cross-table">
          <thead><tr><th>Tématerület</th><th>Esszé</th><th>Időszak</th><th>Kör</th><th>Érettségin</th></tr></thead>
          <tbody>
            {[...byTema.entries()].map(([tema, es]) => es.map((e, i) => (
              <tr key={e.id}>
                {i === 0 && <td rowSpan={es.length}><b>{tema}</b></td>}
                <td><Link to={`/esszemuhely/${e.id}`}>{e.title}</Link></td>
                <td>{e.period}</td>
                <td>{e.scope}</td>
                <td>{e.vizsga}</td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Essays() {
  const ess = useAsync(loadEsszek, []);
  const [level, setLevel] = useState('kozep');
  const [kind, setKind] = useState('');
  const [topic, setTopic] = useState(''); const kor = useKor(); const kSzuro = useMemo(() => korSzuro(kor.bes, kor.kor, 'esszek'), [kor.bes, kor.kor]);
  const [q, setQ] = useState('');

  const all = ess.data || [];
  const topics = useMemo(() => uniqueInOrder(all.map((e) => e.tk)), [all]);
  const szintu = useMemo(() => all.filter((e) => !level || e.level === level), [all, level]);
  const items = useMemo(() => {
    const nq = normalize(q);
    return all.filter(
      (e) =>
        (!level || e.level === level) &&
        (!kind || (kind === 'atfogo' ? e.atfogo : e.kind === kind)) &&
        (kor.mas ? !kor.kor.v || kSzuro(e) : !topic || e.tk === topic) &&
        (!nq || normalize(`${e.title} ${e.tema} ${e.req}`).includes(nq))
    );
  }, [all, level, kind, topic, q, kor.mas, kor.kor, kSzuro]);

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
        feladathoz tartoznak eredeti történelmi források, szószedet, javítókulcs és jelölt mintaesszé. Írhatsz szószedettel, vagy
        önállóan, vizsgakörülmények között, időmérővel.
      </p>

      <div className="toolbar">
        <div className="seg">
          {[['kozep', 'Középszint'], ['emelt', 'Emelt szint'], ['', 'Mind']].map(([k, v]) => (
            <button key={k} className={level === k ? 'on' : ''} onClick={() => setLevel(k)}>{v}</button>
          ))}
        </div>
        <div className="seg">
          {[['', 'Minden típus'], ...Object.entries(ESSAY_KINDS), ['atfogo', 'Korszakokon átívelő']].map(([k, v]) => (
            <button key={k} className={kind === k ? 'on' : ''} onClick={() => { setKind(k); if (k === 'atfogo') setLevel('emelt'); }}>{v}</button>
          ))}
        </div>
      </div>
      <KorValaszto k={kor} targy="tortenelem" elemek={szintu} tabla="esszek" felirat="Melyik kör feladatai?" egyseg="esszéfeladat" bovebb={level ? <button type="button" className="btn btn-sm" onClick={() => setLevel('')}>Mindkét szint feladatai</button> : null} tema={<>
        <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">Minden témakör</option>
          {topics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </>} />
      <div className="toolbar">
        <input className="input grow" placeholder="Keresés a témák között" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {ess.loading && <p className="muted">Betöltés…</p>}
      {ess.error && <div className="notice error">{ess.error.message}</div>}
      {ess.data && <p className="muted small">{items.length} feladat</p>}

      {kind === 'atfogo' && <CrossPeriod list={items} />}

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
