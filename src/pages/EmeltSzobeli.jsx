// Emelt szintű szóbeli érettségi, 2027: a hivatalos 30 témakör hat egységben.
// A témakörök az „Emelt szóbeli 2027” tananyag leckéi: kidolgozás, Cornell-jegyzet, tankönyvi oldalak és atlasztérképek.
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAsync } from '../useAsync.js';
import { leckeExtras, withExtras } from '../leckeExtra.js';
import { useEmeltAccess } from '../features.js';
import { loadDone } from '../emeltDone.js';
import './emelt-szobeli.css';

export const EMELT_MID = '110f7d2d-ced5-4158-94e4-4d0280dbddfe';

// a témakör 15 perces feleletének címe (EmeltTetel.jsx)
const tetelId = (num) => `emelt-2027-${String(num).padStart(2, '0')}`;

export default function EmeltSzobeli() {
  const ok = useEmeltAccess();
  if (!ok) return <div className="container page"><h1>Emelt szóbeli témakörök 2027</h1><p className="muted">Ezt a tananyagot a tanárod még nem osztotta meg veled.</p></div>;
  return <EmeltList />;
}

function EmeltList() {
  const nav = useNavigate();
  const done = loadDone();
  const dig = useAsync(async () => {
    const { data, error } = await supabase.from('material_digests').select('data').eq('material_id', EMELT_MID).maybeSingle();
    if (error) throw new Error(error.message);
    return withExtras(data?.data || null, EMELT_MID, await leckeExtras());
  }, []);
  const chs = dig.data?.chapters || [];
  return (
    <div className="container page emelt-page">
      <p className="emp-kicker">Történelem · emelt szint</p>
      <h1>Emelt szóbeli témakörök 2027</h1>
      <p className="muted">
        A hivatalos 2027-es tematika 30 témaköre hat egységben. Mindegyik egy lecke: a teljes kidolgozás a „Tananyag” fülön,
        mellette Cornell-jegyzet, a témához illő tankönyvi oldalak és atlasztérképek. Az emelt szintű szóbeli feleletre
        kb. 15 perc jut, a témakört a vizsgán egy forrás alapján kell kifejteni.
      </p>
      <div className="row gap wrap center-v">
        <button type="button" className="btn btn-primary" onClick={() => nav(`/szobeli-emelt/${tetelId(1 + Math.floor(Math.random() * 30))}?mod=vizsga`)}>🎲 Tételhúzás – vizsgaszimuláció</button>
        <Link className="btn" to="/konyv?kotet=emelt">Emelt könyv Cornell-jegyzetekkel, nyomtatható</Link>
        <span className="small muted">{done.length}/30 témakört jelöltél megtanultnak</span>
      </div>
      {dig.loading && <p className="muted">Betöltés…</p>}
      {dig.error && <div className="notice error">{dig.error.message}</div>}
      {!dig.loading && !chs.length && !dig.error && <p className="muted">A témakörök még nincsenek feltöltve.</p>}
      {chs.map((c) => (
        <section key={c.idx} className="emelt-unit">
          <h2>{c.title}</h2>
          <div className="emelt-grid">
            {(c.subs || []).map((s, k) => (
              <div key={s.num} className="emelt-cell">
              <Link to={`/tanulas/${EMELT_MID}/${c.idx}?al=${k}`} className="emelt-card">
                <span className="emelt-num">{s.num}.</span>
                <span className="emelt-t">{s.title}</span>
                <span className="small muted">{s.scope === 'magyar' ? 'Magyar' : 'Egyetemes'} történelem · {s.from < 0 ? `Kr. e. ${-s.from}` : s.from}–{s.to}</span>
              </Link>
              <div className="emelt-cell-row">
                <Link className="btn btn-sm" to={`/szobeli-emelt/${tetelId(s.num)}`}>⏱️ 15 perces felelet</Link>
                <Link className="btn btn-sm" to={`/szobeli-emelt/${tetelId(s.num)}?mod=vizsga`}>Vizsgamód</Link>
                {done.includes(tetelId(s.num)) && <span className="small">✓ Megtanultam</span>}
              </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="emelt-unit">
        <h2>VII. Szabad témakör</h2>
        <div className="emelt-grid">
          <div className="emelt-cell">
            <div className="emelt-card">
              <span className="emelt-num">31.</span>
              <span className="emelt-t">Szabad témakör, az iskola által kijelölt téma</span>
              <span className="small muted">A szabad témakört az iskola jelöli ki a hivatalos tematika alapján, a kidolgozást a tanárod adja meg.</span>
            </div>
          </div>
        </div>
      </section>
      <section className="emelt-unit">
        <h2>Topográfia</h2>
        <div className="emelt-grid">
          <div className="emelt-cell">
            <Link to="/erettsegi-feladatok/topografia" className="emelt-card">
              <span className="emelt-num">🗺️</span>
              <span className="emelt-t">Topográfiai ismeretek gyakorlása</span>
              <span className="small muted">A szóbeli felelethez tartozó helynevek és térképi tájékozódás önálló egységben gyakorolható.</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
