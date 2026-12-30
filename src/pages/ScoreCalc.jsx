// Érettségi pontszámító: vizsgarészenkénti pontokból százalék, érdemjegy és felvételi érettségi pont.
// Szabályok (2024-től): elégségeshez vizsgarészenként legalább 12%, összesen 25%;
// jegyhatárok középszinten 80/60/40/25%, emelt szinten 60/47/33/25%;
// felvételi érettségi pont: emelt szinten a százalék, középszinten annak kétharmada (100% → 67 pont).
import { useState } from 'react';
import { MenuIcon } from '../ui/kit.jsx';

const LIMITS = { kozep: [80, 60, 40, 25], emelt: [60, 47, 33, 25] };
const GRADE = ['jeles (5)', 'jó (4)', 'közepes (3)', 'elégséges (2)'];

function evalSubject(s) {
  const w = Number(s.w) || 0; const wm = Number(s.wm) || 0; const o = Number(s.o) || 0; const om = Number(s.om) || 0;
  if (!(wm + om) || (s.w === '' && s.o === '')) return null;
  const pct = Math.round(((w + o) / (wm + om)) * 100);
  const partOk = (!wm || (w / wm) * 100 >= 12) && (!om || (o / om) * 100 >= 12);
  const lim = LIMITS[s.lvl];
  const gi = partOk ? lim.findIndex((x) => pct >= x) : -1;
  const grade = gi >= 0 ? GRADE[gi] : 'elégtelen (1)';
  const pts = gi >= 0 ? (s.lvl === 'emelt' ? pct : Math.round((pct * 2) / 3)) : 0;
  return { pct, grade, pts, partOk };
}

const blank = (name) => ({ name, lvl: 'kozep', w: '', wm: 100, o: '', om: 50 });

export default function ScoreCalc() {
  const [subs, setSubs] = useState([blank('Történelem'), blank('Földrajz')]);
  const set = (i, k, v) => setSubs((l) => l.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const res = subs.map(evalSubject);
  const sum = res.reduce((a, r) => a + (r?.pts || 0), 0);
  return (
    <div className="kt-page" style={{ maxWidth: 900 }}>
      <div className="kt-title"><MenuIcon name="szamologep" size={40} /><h1>Érettségi pontszámító</h1></div>
      <p className="muted">Írd be, hány pontot értél el (vagy szeretnél elérni) az írásbelin és a szóbelin. A maximumot a vizsgaleírás szerint igazíthatod.</p>
      <div className="kt-calc">
        {subs.map((s, i) => {
          const r = res[i];
          return (
            <fieldset key={i} className="kt-calc-card">
              <legend><input className="input" value={s.name} onChange={(e) => set(i, 'name', e.target.value)} aria-label="Tantárgy" /></legend>
              <div className="kt-subjtabs" role="radiogroup" aria-label="Szint">
                {[['kozep', 'Középszint'], ['emelt', 'Emelt szint']].map(([k, l]) => (
                  <button key={k} type="button" role="radio" aria-checked={s.lvl === k} className={s.lvl === k ? 'on' : ''} onClick={() => set(i, 'lvl', k)}>{l}</button>
                ))}
              </div>
              <div className="kt-calc-grid">
                <label>Írásbeli pont<input className="input" type="number" min="0" max={s.wm} value={s.w} onChange={(e) => set(i, 'w', e.target.value)} /></label>
                <label>max.<input className="input" type="number" min="1" value={s.wm} onChange={(e) => set(i, 'wm', e.target.value)} /></label>
                <label>Szóbeli pont<input className="input" type="number" min="0" max={s.om} value={s.o} onChange={(e) => set(i, 'o', e.target.value)} /></label>
                <label>max.<input className="input" type="number" min="1" value={s.om} onChange={(e) => set(i, 'om', e.target.value)} /></label>
              </div>
              {r && (
                <div className="kt-calc-res" aria-live="polite">
                  <div><span>Eredmény</span><b>{r.pct}%</b></div>
                  <div><span>Érdemjegy</span><b>{r.grade}</b></div>
                  <div><span>Felvételi pont</span><b>{r.pts}</b></div>
                </div>
              )}
              {r && !r.partOk && <p className="small" style={{ color: 'var(--bad)' }}>Valamelyik vizsgarész 12% alatt van: ilyenkor az eredmény elégtelen.</p>}
            </fieldset>
          );
        })}
      </div>
      <section className="kt-calc-sum">
        <div><span>Érettségi pontok (két tárgy)</span><b>{sum} / 200</b></div>
        <div><span>Duplázva</span><b>{sum * 2} / 400</b></div>
      </section>
      <p className="small muted mt">Jegyhatárok: középszinten 80 / 60 / 40 / 25%, emelt szinten 60 / 47 / 33 / 25%; vizsgarészenként legalább 12% kell. A felvételin az emelt szintű százalék teljes értékű, a középszintűnek a kétharmada számít. A végleges pontszámítás szakonként eltérhet (tanulmányi és intézményi pontok, többletpont) – nézd meg a felvi.hu-n.</p>
    </div>
  );
}
