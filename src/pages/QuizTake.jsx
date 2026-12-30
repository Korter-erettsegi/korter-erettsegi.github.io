import { frissCim } from '../fajlJegy.js';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { srpc, ANSWER_STYLES } from '../ai.js';
import { useHero } from '../hero.jsx';

// Kiadott teszt vagy gyakorló kvíz megoldása
export default function QuizTake() {
  const { id } = useParams();
  const hero = useHero();
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [rewarded, setRewarded] = useState(null);

  useEffect(() => {
    srpc('quiz_start', { p_assignment: id })
      .then((d) => { setData(d); setPicks(Array(d.questions.length).fill(-1)); })
      .catch((e) => setErr(e.message));
  }, [id]);

  if (err) return <div className="container page narrow"><div className="notice error">{err}</div><Link to="/feladatok">← Feladatok</Link></div>;
  if (!data) return <div className="container page"><p className="muted">Betöltés…</p></div>;

  const qs = data.questions;
  const practice = data.mode === 'practice';
  const q = qs[i];
  const picked = picks[i];
  const shown = practice && picked >= 0; // gyakorlásnál a választás után azonnal látszik a megoldás

  const choose = (k) => {
    if (result || (practice && picked >= 0)) return;
    const p = [...picks]; p[i] = k; setPicks(p);
  };

  const submit = async () => {
    const left = picks.filter((p) => p < 0).length;
    if (!practice && left && !confirm(`${left} kérdésre még nem válaszoltál. Biztosan beadod?`)) return;
    setBusy(true);
    try {
      const r = await srpc('quiz_submit', { p_assignment: id, p_answers: picks });
      setResult(r);
      const rw = await hero.reward?.(r.score, 'kviz', 'ismeret');
      if (rw) setRewarded(rw);
      window.scrollTo(0, 0);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  if (result) {
    const sol = result.solutions || (practice ? qs : null);
    const pct = Math.round((result.score / Math.max(1, result.max)) * 100);
    return (
      <div className="container page narrow">
        <p><Link to="/feladatok">← Feladatok</Link></p>
        <div className="panel result-hero">
          <div className="result-big">{result.score}/{result.max}</div>
          <div className="lead">{pct >= 90 ? 'Kiváló! 🌟' : pct >= 70 ? 'Szép munka! 👏' : pct >= 50 ? 'Jó úton jársz! 💪' : 'Gyakorolj még egy kicsit! 📚'}</div>
          {rewarded?.coins > 0 && <div className="small">A hősöd kapott: +{rewarded.coins} arany, +{rewarded.xp} tapasztalat</div>}
          {practice && <button className="btn btn-primary mt" onClick={() => { setResult(null); setPicks(Array(qs.length).fill(-1)); setI(0); }}>↻ Újra</button>}
        </div>
        {sol && (
          <>
            <h2>Megoldások</h2>
            {sol.map((s, k) => (
              <div key={k} className={`panel review ${picks[k] === s.c ? 'ok' : 'bad'}`}>
                <b>{k + 1}. {s.q}</b>
                <div className="small">Te: {picks[k] >= 0 ? s.o[picks[k]] : '– nem válaszoltál –'} {picks[k] === s.c ? '✅' : '❌'}</div>
                {picks[k] !== s.c && <div className="small">Helyes: <b>{s.o[s.c]}</b></div>}
                {s.e && <div className="small muted">💡 {s.e}</div>}
                {picks[k] !== s.c && (
                  <button className="btn btn-sm btn-ghost" onClick={() => window.dispatchEvent(new CustomEvent('kortar-ask', { detail: { question: `Ezt a kvízkérdést elrontottam: „${s.q}” A helyes válasz: „${s.o[s.c]}”. Magyarázd el, miért ez a jó válasz!` } }))}>🦉 Magyarázd el</button>
                )}
              </div>
            ))}
          </>
        )}
        {!sol && <p className="muted">A helyes válaszokat a tanárod később mutatja meg.</p>}
      </div>
    );
  }

  return (
    <div className="container page narrow">
      <p><Link to="/feladatok">← Feladatok</Link></p>
      <div className="row space center-v">
        <h1 className="quiz-title">{data.title}</h1>
        <span className="badge">{practice ? '🔁 Gyakorló' : '📝 Teszt'}</span>
      </div>
      <div className="quiz-progress"><span style={{ width: `${((i + 1) / qs.length) * 100}%` }} /></div>
      <div className="quiz-dots">
        {qs.map((_, k) => (
          <button key={k} className={`qdot ${k === i ? 'on' : ''} ${picks[k] >= 0 ? 'done' : ''}`} onClick={() => setI(k)} aria-label={`${k + 1}. kérdés`}>{k + 1}</button>
        ))}
      </div>

      <div className="panel take">
        {q.img && <img className="q-figure" src={frissCim(q.img)} alt="Ábra a kérdéshez" />}
        <h2 className="take-q">{q.q}</h2>
        <div className="take-opts">
          {q.o.map((o, k) => {
            let cls = 'take-opt';
            if (picked === k) cls += ' picked';
            if (shown && k === q.c) cls += ' ok';
            if (shown && picked === k && k !== q.c) cls += ' bad';
            return (
              <button key={k} className={cls} style={{ '--ans': ANSWER_STYLES[k].color }} onClick={() => choose(k)}>
                <span className="take-shape">{ANSWER_STYLES[k].shape}</span><span>{o}</span>
              </button>
            );
          })}
        </div>
        {shown && (
          <div className={`take-feedback ${picked === q.c ? 'ok' : 'bad'}`}>
            <b>{picked === q.c ? '✅ Helyes!' : `❌ Nem talált. A helyes válasz: ${q.o[q.c]}`}</b>
            {q.e && <div>💡 {q.e}</div>}
          </div>
        )}
      </div>

      <div className="row space mt">
        <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Előző</button>
        {i < qs.length - 1
          ? <button className="btn btn-primary" onClick={() => setI(i + 1)} disabled={practice && picked < 0}>Következő →</button>
          : <button className="btn btn-primary" onClick={submit} disabled={busy || (practice && picked < 0)}>{busy ? 'Beküldés…' : practice ? 'Befejezés' : 'Beadás'}</button>}
      </div>
      {!practice && data.due_at && <p className="muted small mt">Határidő: {new Date(data.due_at).toLocaleString('hu-HU')}. Csak egyszer adhatod be.</p>}
    </div>
  );
}
