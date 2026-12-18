// Küldetés megoldása – a diákoldal és a tanári kipróbálás közös lejátszója.
import { useState } from 'react';
import { TaskView } from '../escape/Player.jsx';
import { checkTask, ready } from '../escape/check.js';
import { mixOptions } from './rules.js';

// done: { lépésazonosító: … }; onSolved(step, tries, hints) → Promise; hiba esetén a lépés újra elmenthető
export default function MissionPlay({ data, done, onSolved, finished, children }) {
  const firstOpen = data.steps.findIndex((s) => !done[s.id]);
  const [at, setAt] = useState(firstOpen < 0 ? 0 : firstOpen);
  const n = data.steps.length; const solvedN = data.steps.filter((s) => done[s.id]).length;
  return (
    <>
      {data.intro && <p className="ms-intro">{data.intro}</p>}
      <p className="small"><b>{solvedN}/{n} feladat kész</b>{data.minutes > 0 && ` · javasolt idő: ${data.minutes} perc`}{data.level === 'emelt' && ' · emelt szint'}</p>
      <div className="ms-nav" role="group" aria-label="Feladatok">{data.steps.map((s, i) => <button key={s.id} type="button" className={`study-chip${i === at ? ' active' : ''}`} aria-pressed={i === at} aria-label={`${i + 1}. feladat${done[s.id] ? ', kész' : ''}`} onClick={() => setAt(i)}>{done[s.id] ? '✓ ' : ''}{i + 1}</button>)}</div>
      <StepPlay key={data.steps[at].id} step={data.steps[at]} no={at + 1} hintsOff={data.hintsOff} wasDone={!!done[data.steps[at].id]} onSolved={onSolved} next={at + 1 < n ? () => setAt(at + 1) : null} />
      {finished && <div className="feedback ok mt" role="status"><b>Küldetés teljesítve!</b> A feladatokat szabadon átnézheted és újra megoldhatod.</div>}
      {children}
    </>
  );
}
function StepPlay({ step, no, hintsOff, wasDone, onSolved, next }) {
  const [ans, setAns] = useState(null); const [tries, setTries] = useState(0); const [hints, setHints] = useState(0);
  const [bad, setBad] = useState(null); const [ok, setOk] = useState(false); const [save, setSave] = useState('');
  const [t] = useState(() => mixOptions(step.task)); const H = (step.hints || []).filter((h) => h.trim());
  const send = async (n) => { if (wasDone) return; setSave('ment'); try { await onSolved(step, n, hints); setSave(''); } catch (e) { setSave(/fetch|network/i.test(e.message || '') ? 'nincs internetkapcsolat.' : e.message || 'ismeretlen hiba.'); } };
  const check = () => { const r = checkTask(t, ans); const n = tries + 1; setTries(n); if (r.ok) { setOk(true); setBad(null); send(n); } else setBad(r.bad); };
  return (
    <section className="panel mt" aria-label={`${no}. feladat`}>
      <h2>{no}. {step.title || 'feladat'}</h2>
      <p className="sz-prompt">{t.prompt}</p>
      <TaskView task={t} ans={ans} setAns={(v) => { setAns(v); setBad(null); }} solved={ok} clues={[]} />
      {hints > 0 && <ol className="sz-hints">{H.slice(0, hints).map((h, k) => <li key={k}>💡 {h}</li>)}</ol>}
      <div role="status">
        {bad != null && <div className="feedback bad mt-s">{t.type === 'choice' || t.type === 'code' ? 'Ez nem a helyes válasz. Próbáld újra!' : `${bad} elem nem stimmel. Próbáld újra!`}</div>}
        {ok && <div className="feedback ok mt-s"><b>Helyes!</b>{step.explain && <div className="mt-s">{step.explain}</div>}</div>}
        {save && save !== 'ment' && <div className="feedback bad mt-s">A megoldásod jó, de nem sikerült elmenteni: {save} <button type="button" className="btn btn-sm" onClick={() => send(tries)}>Mentés újra</button></div>}
      </div>
      <div className="row gap wrap mt">
        {!ok && <button type="button" className="btn btn-primary" disabled={!ready(t, ans)} onClick={check}>Ellenőrzés</button>}
        {!ok && !hintsOff && hints < H.length && <button type="button" className="btn" onClick={() => setHints(hints + 1)}>💡 Segítség ({hints + 1}/{H.length})</button>}
        {(ok || wasDone) && next && <button type="button" className={`btn${ok ? ' btn-primary' : ''}`} disabled={save !== ''} onClick={next}>Következő feladat</button>}
      </div>
    </section>
  );
}
