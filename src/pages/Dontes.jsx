// Döntési szimulátor (/dontes): történelmi helyzetek, döntések és késleltetett következmények.
// Nincs „győztes” út: jutalom a végén, a valós történelem feldolgozásáért jár, pályánként egyszer.
import TudasProba from '../games/TudasProba.jsx';
import { useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { MenetKeret, MenetVege, useMenetCtx } from '../games/Menet.jsx';
import { load } from '../nyomozas/rules.js';
import { SCENARIOS } from '../dontes/data.js';
import { run, extremes, cleanSim, MAX } from '../dontes/rules.js';
import { DEEP } from '../dontes/deep.js';
import { cleanDeep } from '../dontes/deepRules.js';
import DontesDeep from './DontesDeep.jsx';
import { useSaved, GyorsPalya, List, Step } from './Nyomozas.jsx';

export default function Dontes() {
  const { id } = useParams(); const [sp] = useSearchParams();
  const deep = DEEP.find((x) => x.id === id); if (deep) return <MenetKeret jatek="dontes" key={deep.id}><DontesDeep sc={deep} /></MenetKeret>;
  const sc = SCENARIOS.find((x) => x.id === id);
  if (!sc && sp.get('gyors') === '1') return <GyorsPalya items={SCENARIOS} base="/dontes" kesz={(w, x) => cleanSim(load(w, `dontes-${x.id}`), x).done} />;
  if (!sc) return <List title="⚖️ Döntési szimulátor" lead="Minden döntésnek politikai, gazdasági és társadalmi ára van, és később is visszahat. A végén összeveted a játékot azzal, ami valóban történt." items={[...DEEP.map((x) => ({ ...x, intro: x.goal })), ...SCENARIOS.map((x) => ({ ...x, era: `${x.era} · rövidebb`, intro: x.role }))]} base="/dontes" prefix={(x) => (x.deep ? 'mely-' : 'dontes-')} clean={(v, x) => { const s = (x.deep ? cleanDeep : cleanSim)(v, x); return { ...s, open: s.picks }; }} foot="A mutatók egyszerűsített oktatási modell értékei, nem történeti statisztikák." />;
  return <MenetKeret jatek="dontes" key={sc.id}><Sim sc={sc} /></MenetKeret>;
}
const sign = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0');

function Sim({ sc }) {
  const menet = useMenetCtx();
  const [s, put, finish, reset] = useSaved(`dontes-${sc.id}`, cleanSim, sc);
  const { values, log } = run(sc, s.picks);
  const n = sc.steps.length;
  const showing = s.seen < s.picks.length; // a legutóbbi döntés következménye látszik
  const i = showing ? s.picks.length - 1 : s.picks.length; const step = sc.steps[i];
  const last = log[log.length - 1]; const ended = s.seen === n;
  const head = useRef(null); const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus(); }, [i, showing, ended]);
  const ex = extremes(values);
  return (
    <div className="container page ny">
      <p className="small"><Link to="/dontes">← Helyzetek</Link></p>
      <h1>{sc.icon} {sc.title}</h1><p className="muted">{sc.era}</p>
      {s.picks.length === 0 && <p>{sc.role}</p>}
      <div className="panel dn-meters" role="group" aria-label="Mutatók">
        {sc.meters.map(([ic, name], k) => (
          <div key={name} className="dn-meter"><span><span aria-hidden="true">{ic}</span> {name}</span>
            <b>{values[k]}/{MAX}{showing && last.diff[k] !== 0 && <em className={last.diff[k] > 0 ? 'up' : 'down'}> {sign(last.diff[k])}</em>}</b>
            <div className="dn-bar" aria-hidden="true"><i style={{ width: `${(values[k] / MAX) * 100}%` }} className={values[k] <= 2 ? 'low' : ''} /></div></div>
        ))}
      </div>
      {!ended && (
        <section className="panel mt">
          <p className="small muted">{i + 1}. döntés / {n} · {step.year}</p>
          <h2 ref={head} tabIndex={-1} className="dn-q">{showing ? 'A döntésed következménye' : step.q}</h2>
          {!showing && <div className="sz-opts">{step.o.map((o, k) => <button key={o.t} type="button" className="sz-opt" onClick={() => put({ picks: [...s.picks, k] })}>{o.t}</button>)}</div>}
          {showing && <>
            <p><b>{step.o[last.pick].t}</b></p><p>{last.x}</p>
            {last.echo.map((e) => <p key={e} className="dn-echo"><b>Korábbi döntésed hatása:</b> {e}</p>)}
            <div className="dn-real"><b>Ami valóban történt</b><p>{step.real}</p></div>
            <button type="button" className="btn btn-primary" onClick={() => put({ seen: s.picks.length })}>{i + 1 < n ? 'Következő döntés' : 'Összegzés'}</button>
          </>}
        </section>
      )}
      {ended && (
        <section className="panel mt">
          <h2 ref={head} tabIndex={-1} className="dn-q">Visszatekintés</h2>
          <p>{sc.ends[ex.top]}</p>
          <p>Legerősebb mutatód: <b>{sc.meters[ex.top][1]}</b>. Legtöbbet ebből áldoztál: <b>{sc.meters[ex.low][1]}</b>. Egyik út sem hibátlan: más döntésekkel más lett volna az ára.</p>
          {values.some((v) => v === 0) && <p>Teljesen elfogyott: <b>{sc.meters.filter((_, k) => values[k] === 0).map((m) => m[1]).join(', ')}</b>. A valóságban ez megakaszthatta volna a terveidet.</p>}
          <details><summary>Döntési naplód</summary><ol>{log.map((l) => <li key={l.step} className="small"><b>{sc.steps[l.step].year}:</b> {sc.steps[l.step].o[l.pick].t} {l.x}</li>)}</ol></details>
        </section>
      )}
      {ended && !s.matched && <Step key="m" title="Játék és valóság" task={() => sc.match} onDone={() => put({ matched: true })} />}
      {s.matched && !s.done && <Step key="t" title="Ellenőrizd magad!" task={() => sc.tf} onDone={() => finish({})} />}
      {s.done && <div className="feedback ok mt" role="status"><b>Kész! Összevetetted a döntéseidet a történelemmel.</b><div className="mt-s">{sc.note}</div></div>}
      {s.done && <MenetVege menet={menet} />}
      {s.done && <TudasProba kor={sc.era} />}
      {ended && <div className="row gap wrap mt">{s.done && <Link className="btn btn-primary" to="/dontes">Másik helyzet</Link>}<button type="button" className="btn" onClick={reset}>↻ Újra, más döntésekkel</button></div>}
    </div>
  );
}
