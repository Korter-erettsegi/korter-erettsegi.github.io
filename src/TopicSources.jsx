// „Források ehhez a témához” blokk: a Tanulás fejezetoldalán (és máshol) a téma évszámaihoz és sávjához illő források
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KIND, kindOf, sourcesFor } from './sourceKinds.js';
import { publicUrl } from './upload.js';

export default function TopicSources({ from, to, scope, title }) {
  const [list, setList] = useState(null);
  const [k, setK] = useState('');
  useEffect(() => { let off = false; sourcesFor({ from, to, scope }, { limit: 80 }).then((l) => { if (!off) setList(l); }, () => setList([])); return () => { off = true; }; }, [from, to, scope]);
  if (!list) return <p className="muted">Források keresése…</p>;
  const shown = list.filter((s) => !k || kindOf(s) === k);
  const n = (x) => list.filter((s) => kindOf(s) === x).length;
  return (
    <div>
      <p>Források a témához{title ? ` („${title}”)` : ''}: a korszak évszámai és sávja alapján válogatva. Válassz egyet, olvasd el, és oldd meg a feladatot – <b>tény rögzítése + megállapítás</b>.</p>
      <div className="study-chips">
        <button className={`study-chip${!k ? ' active' : ''}`} onClick={() => setK('')}>Mind ({list.length})</button>
        {Object.entries(KIND).map(([kk, [ico, l]]) => n(kk) > 0 && <button key={kk} className={`study-chip${k === kk ? ' active' : ''}`} onClick={() => setK(kk)}>{ico} {l} ({n(kk)})</button>)}
      </div>
      {!list.length && <p className="muted">Ehhez a témához még nincs forrás a gyűjteményben.</p>}
      <div className="ts-grid">
        {shown.map((s) => {
          const kk = kindOf(s);
          return (
            <Link key={s.id} to={`/forrasok/${s.id}`} className="ts-card">
              {s.images?.[0] ? <img src={publicUrl(s.images[0].path)} alt="" loading="lazy" /> : <span className="ts-ico">{KIND[kk][0]}</span>}
              <span><b>{s.title}</b><small className="muted">{KIND[kk][1]} · {s.year_from === s.year_to || s.year_to == null ? s.year_from : `${s.year_from}–${s.year_to}`}</small>
                {kk === 'szoveg' && <small className="ts-snip">{String(s.body || '').replace(/\s+/g, ' ').slice(0, 140)}…</small>}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
