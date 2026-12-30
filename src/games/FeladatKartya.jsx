// Összetett feladat (sorrend, párosítás, igaz–hamis) a célzott ismétlésben, ugyanazzal a megjelenítéssel, mint a játékban
import { useState } from 'react';
import { TaskView } from '../escape/Player.jsx';
import { checkTask, ready } from '../escape/check.js';

export default function FeladatKartya({ b, onDone }) {
  const [ans, setAns] = useState(null); const [bad, setBad] = useState(0); const [ok, setOk] = useState(false);
  const nez = () => { const r = checkTask(b.task, ans); if (r.ok) { setOk(true); setBad(0); } else setBad(r.bad); };
  return (
    <div className="quiz-card gm-q">
      {b.ask && <div className="muted">{b.ask}</div>}<div className="quiz-prompt long">{b.kerdes}</div>
      <TaskView task={b.task} ans={ans} setAns={(v) => { setAns(v); setBad(0); }} solved={ok} clues={[]} />
      {bad > 0 && <div className="feedback bad" role="status"><b>{bad} elem nincs a helyén.</b> Javítsd ki, és nézd meg újra!</div>}
      {ok ? <div className="feedback ok" role="status"><b>Helyes! ✓</b>{b.miert && <div className="mt-s">{b.miert}</div>}<button type="button" className="btn btn-primary mt-s" onClick={() => onDone(true)}>Tovább</button></div>
        : <button type="button" className="btn btn-primary mt" disabled={!ready(b.task, ans)} onClick={nez}>Ellenőrzés</button>}
    </div>
  );
}
