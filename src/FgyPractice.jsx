// Gyakorló érettségi feladatok egy Tanulás-lecke alján: a közép- és emelt szintű OH-feladatgyűjtemény
// azon feladatai, amelyek témaköre időben és jellegben (egyetemes/magyar) a leckéhez tartozik.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadTasks } from './pages/Feladatgyujtemeny.jsx';
import { pick } from './data/fgyPick.js';

// szint: 'kozep' esetén csak középszintű feladat jelenik meg; megadás nélkül mindkettő
export default function FgyPractice({ meta, szint }) {
  const [list, setList] = useState(null);
  useEffect(() => {
    let on = true;
    Promise.all([loadTasks('k'), loadTasks('e')]).then(([k, e]) => {
      if (!on) return;
      setList(pick([...k.map((t) => ({ t, lv: 'k' })), ...e.map((t) => ({ t, lv: 'e' }))], meta || {}));
    });
    return () => { on = false; };
  }, [meta?.from, meta?.to, meta?.scope, meta?.title]);
  const latszik = (list || []).filter((x) => szint !== 'kozep' || x.lv === 'k');
  if (!latszik.length) return null;
  return (
    <section className="fgy-practice">
      <h3>📝 Gyakorló érettségi feladatok ehhez a témához</h3>
      <ul>
        {latszik.map(({ t, lv }) => (
          <li key={t.id}>
            <span className={`lvl ${lv}`}>{lv === 'e' ? 'emelt' : 'közép'}</span>
            <Link to={`/erettsegi-feladatok/${t.id}`}>{t.num}. feladat – {t.head.replace(/^\d+\.\s*/, '').replace(/^A feladat (az? )?/, '').replace(/ kapcsolatos\.?$/, '')}</Link>
            {t.topic && <span className="small muted"> · {t.topic}</span>}
          </li>
        ))}
      </ul>
      <p className="small muted mt">Az Oktatási Hivatal érettségi feladatgyűjteményeiből, megoldással. <Link to="/erettsegi-feladatok">Az összes feladat →</Link></p>
    </section>
  );
}
