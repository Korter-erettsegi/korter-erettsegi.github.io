// „Ki dönt a birodalomban?” – államformák és hatalomgyakorlás szimulációja.
// Ugyanaz a települési probléma különböző (egyszerűsített, ideáltipikus) állami berendezkedésekben: ki hagyja jóvá, ki hajtja végre, mi korlátozza?
// Jutalom a döntési eljárás megértéséért jár (modellenként és problémánként egyszer), nem a választott rendszerért.
import TudasProba from '../games/TudasProba.jsx';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { felulre } from '../games/felulre.js';
import { MenetVege, useGyors, useMenet } from '../games/Menet.jsx';
import { szovegBej } from '../games/tudas.js';
import DATA from '../data/allamformak.json';
import { useHero, toast } from '../hero.jsx';
import { useAuth } from '../App.jsx';
import './kidont.css';

const KEY = 'kortar-kidont-v1';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* nincs tárhely */ } };
const STEP_NAMES = ['Ki hagyja jóvá?', 'Ki hajtja végre?', 'Mi jellemzi, mi korlátozza?'];
const form = (m) => (/köztársaság/i.test(m.type + m.name) ? 'Köztársaság' : /monarchia/i.test(m.type + m.name) ? 'Monarchia' : 'Ókori polisz');

export default function KiDont() {
  const { student } = useAuth();
  const hero = useHero(); const menet = useMenet('kidont');
  const [results, setResults] = useState(read);
  const [scen, setScen] = useState(0);
  const [model, setModel] = useState(null);
  const [q, setQ] = useState(0);
  const [pick, setPick] = useState(null);
  const [tries, setTries] = useState(0);
  const [phase, setPhase] = useState('valaszt'); // valaszt | kerdes | beruhazas | kesz
  const [why, setWhy] = useState('');
  const m = DATA.models.find((x) => x.id === model);
  const S = DATA.scenarios[scen];
  useEffect(() => write(results), [results]);

  const start = (id) => { setModel(id); setQ(0); setPick(null); setTries(0); setWhy(''); setPhase('kerdes'); menet.uj(); felulre(); };
  // egy koppintással: az első még ki nem próbált berendezkedés ezzel a problémával
  const { gyors } = useGyors(true, () => { for (let k = 0; k < DATA.scenarios.length; k++) { const x = DATA.models.find((y) => !results[`${y.id}:${k}`]); if (x) { setScen(k); start(x.id); return; } } start(DATA.models[Math.floor(Math.random() * DATA.models.length)].id); });
  const answer = (i) => {
    if (pick !== null && pick === m.questions[q].answer) return;
    // a naplóba az első válasz kerül kérdésenként
    if (pick === null) { const Q = m.questions[q]; menet.valasz(i === Q.answer, szovegBej('kidont', `${m.name}: ${Q.q}`, Q.choices, Q.choices[Q.answer], Q.choices[i], Q.why)); }
    setPick(i); setTries((t) => t + 1);
    setWhy(m.questions[q].why);
  };
  const next = () => {
    if (q < m.questions.length - 1) { setQ(q + 1); setPick(null); setWhy(''); } else setPhase('beruhazas');
  };
  const invest = async (c) => {
    const key = `${model}:${scen}`;
    const firstTime = !results[key];
    setResults((r) => ({ ...r, [key]: { model, scen, tries, choice: c.label, cost: c.cost, at: Date.now() } }));
    setPhase('kesz');
    // a jutalom a hibátlanul végigvitt döntési eljárásért jár, modellenként és problémánként egyszer
    if (student && hero?.avatar && firstTime) {
      const r = await hero.earn('kidont', key, null, 'a döntési eljárás megértéséért ⚖️');
      if (r?.already) toast('Ezért a modellért és problémáért már kaptál jutalmat – a gyakorlás most is számít!', 'info');
    }
  };
  const done = (id) => Object.values(results).filter((r) => r.model === id).length;
  const rows = useMemo(() => DATA.models.map((x) => ({ x, r: results[`${x.id}:${scen}`] })).filter((o) => o.r), [results, scen]);

  return (
    <div className={`kd-page${gyors && phase !== 'valaszt' ? ' kd-gyors' : ''}`}>
      <header className="kd-hero">
        <img src="./assets/korter/jatek/allamformak/hatter.webp" srcSet="./assets/korter/jatek/allamformak/hatter-800.webp 800w, ./assets/korter/jatek/allamformak/hatter.webp 1600w" sizes="100vw" alt="" aria-hidden />
        <div className="kd-hero-in">
          <p className="kd-kicker">Birodalmi küldetés · Történelem</p>
          <h1>Ki dönt a birodalomban?</h1>
          <p>Ugyanaz a probléma – más szabályok szerint. Kövesd végig, ki hagyja jóvá a kiadást, ki hajtja végre, és mi korlátozza a hatalmat.</p>
        </div>
      </header>

      <div className="container">
        <details className="kd-concepts panel">
          <summary>Fogalmak: államforma, kormányforma, politikai rendszer</summary>
          <dl>
            <dt>Államforma</dt><dd>Ki az állam feje, és hogyan jut a tisztségéhez: <b>monarchia</b> (uralkodó, általában öröklés) vagy <b>köztársaság</b> (választott vagy kijelölt államfő meghatározott időre).</dd>
            <dt>Kormányforma</dt><dd>Hogyan oszlik meg a hatalom az államfő, a kormány és a törvényhozás között – pl. abszolút, rendi, alkotmányos (dualisztikus), parlamentáris vagy elnöki.</dd>
            <dt>Politikai rendszer</dt><dd>Hogyan működik a hatalom a valóságban: demokratikus vagy diktatórikus, kik vehetnek részt a döntésben. A köztársaság önmagában nem jelent demokráciát, az alkotmányos monarchia pedig lehet demokratikus.</dd>
          </dl>
          <p className="muted small">A játék egyszerűsített ideáltípusokat mutat be, nem egy-egy ország teljes alkotmányát. A történelmi modellekben a korlátozott jogok bemutatása értelmezés, nem helyeslés. Egyik berendezkedés választása sem „jobb” vagy „rosszabb” pontszám.</p>
        </details>

        {phase === 'valaszt' && <>
          <section className="kd-sec">
            <h2>1. Melyik probléma elé állítod a birodalmat?</h2>
            <div className="kd-scen" role="radiogroup" aria-label="Probléma">
              {DATA.scenarios.map((s, i) => (
                <button key={s.name} role="radio" aria-checked={scen === i} className={scen === i ? 'on' : ''} onClick={() => setScen(i)}>
                  <b>{s.name}</b><span>{s.desc}</span>
                </button>
              ))}
            </div>
            <p className="muted small">A kincstárban 100 arany van.</p>
          </section>
          <section className="kd-sec">
            <h2>2. Melyik berendezkedésben döntsön a birodalom?</h2>
            <div className="kd-models">
              {DATA.models.map((x) => (
                <article key={x.id} className="kd-model">
                  <span className={`kd-form f-${form(x).slice(0, 3).toLowerCase()}`}>{form(x)}</span>
                  <h3>{x.name}</h3>
                  <p className="small muted">{x.type}</p>
                  <p className="small">{x.intro}</p>
                  <div className="kd-mfoot">
                    {done(x.id) > 0 && <span className="badge">✔ {done(x.id)} problémában kipróbálva</span>}
                    <button className="btn btn-primary btn-sm" onClick={() => start(x.id)}>Kipróbálom</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>}

        {phase === 'kerdes' && m && (
          <section className="kd-sec kd-play panel" aria-live="polite">
            <div className="kd-play-top">
              <div><span className={`kd-form f-${form(m).slice(0, 3).toLowerCase()}`}>{form(m)}</span> <b>{m.name}</b> · {S.name}</div>
              <button className="btn btn-sm" onClick={() => setPhase('valaszt')}>‹ Másik modell</button>
            </div>
            <ol className="kd-steps" aria-label="Döntési lánc">{STEP_NAMES.map((n, i) => <li key={n} className={i < q ? 'ok' : i === q ? 'now' : ''}>{n}</li>)}</ol>
            <h2 className="kd-q">{m.questions[q].q}</h2>
            <div className="kd-choices">
              {m.questions[q].choices.map((c, i) => {
                const right = pick !== null && i === m.questions[q].answer && pick === i;
                const wrong = pick === i && i !== m.questions[q].answer;
                return (
                  <button key={c} className={`kd-choice${right ? ' right' : ''}${wrong ? ' wrong' : ''}`} onClick={() => answer(i)} disabled={pick === m.questions[q].answer}>
                    <span className="kd-letter" aria-hidden>{'ABC'[i]}</span>{c}
                  </button>
                );
              })}
            </div>
            {pick !== null && (
              <div className={`kd-why ${pick === m.questions[q].answer ? 'ok' : 'no'}`} role="status">
                <b>{pick === m.questions[q].answer ? 'Helyes!' : 'Nem egészen – próbáld újra!'}</b> {pick === m.questions[q].answer ? why : 'Gondold végig, ebben a modellben melyik intézménynek van jogköre. Nincs büntetés, újra választhatsz.'}
              </div>
            )}
            {pick === m.questions[q].answer && <button className="btn btn-primary" onClick={next}>{q < m.questions.length - 1 ? 'Következő lépés →' : 'Tovább a beruházáshoz →'}</button>}
          </section>
        )}

        {phase === 'beruhazas' && m && (
          <section className="kd-sec kd-play panel">
            <h2>A döntés útja megvan – mire költsön a kincstár?</h2>
            <p>A(z) <b>{m.name}</b> szabályai szerint a kiadás jóváhagyható. Kincstár: <b>🪙 100</b>. (A költségek játékértékek; az eljárásból nem következik előre a gazdasági eredmény.)</p>
            <div className="kd-scen">
              {S.choices.map((c) => (
                <button key={c.label} onClick={() => invest(c)}>
                  <b>{c.label}</b><span>{c.effect}</span><span className="kd-cost">Költség: {c.cost} · marad: {100 - c.cost}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {phase === 'kesz' && m && (
          <section className="kd-sec kd-play panel">
            <h2>Kész! Most hasonlítsd össze más berendezkedéssel.</h2>
            <p>Ugyanezt a problémát („{S.name}”) próbáld ki egy másik modellben is – a táblázat megmutatja, mi változik: ki dönt, ki hajtja végre, mi korlátoz.</p>
            <div className="row gap wrap">
              <button className="btn btn-primary" onClick={() => setPhase('valaszt')}>Másik modell kipróbálása</button>
              <button className="btn" onClick={() => start(model)}>Újra ezzel a modellel</button>
              <Link className="btn" to="/birodalom">👑 Vissza a Birodalomba</Link>
            </div>
          </section>
        )}

        {phase === 'kesz' && <div className="panel"><MenetVege menet={menet} /></div>}
        {phase === 'kesz' && <TudasProba temak={['A felvilágosodás kora', 'A reformkor', 'A dualizmus kora', 'A középkori Magyar Királyság fénykora']} />}

        <section className="kd-sec">
          <h2>Összehasonlító eredménytábla – {S.name}</h2>
          {rows.length ? (
            <div className="kd-tablewrap"><table className="kd-table">
              <thead><tr><th>Berendezkedés</th><th>Államforma</th><th>Ki hagyja jóvá?</th><th>Ki hajtja végre?</th><th>Jellemző / korlát</th><th>Beruházás</th><th>Próbálkozás</th></tr></thead>
              <tbody>{rows.map(({ x, r }) => (
                <tr key={x.id}>
                  <th scope="row">{x.name}</th><td>{form(x)}</td>
                  {x.questions.map((qq) => <td key={qq.q}>{qq.choices[qq.answer]}</td>)}
                  <td>{r.choice} ({r.cost})</td><td>{r.tries} válasz / {x.questions.length} kérdés</td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p className="muted">Még nem próbáltál ki modellt ezzel a problémával.</p>}
          <p className="muted small">A tábla az intézmények szerepét hasonlítja össze, nem rangsorolja a berendezkedéseket. Az eredmények ezen a gépen maradnak.</p>
        </section>

        <section className="kd-sec panel kd-class">
          <h2>Tanórai változat (20–40 perc)</h2>
          <ol className="small">
            <li>5 perc: fogalmak – államforma, kormányforma, politikai rendszer.</li>
            <li>10 perc: 4–6 fős csoportok, mindegyik ugyanazt a problémát kapja, de más berendezkedést.</li>
            <li>10 perc: döntés a modell szabályai szerint (a rendi modellben csak a rendek szavaznak, a parlamentárisban a parlament, az elnökiben a törvényhozás és az elnöki vétó).</li>
            <li>5 perc: összehasonlítás – ki döntött, kik nem vehettek részt, ki hajtotta végre, milyen korlátok voltak?</li>
            <li>5–10 perc: egyéni fogalmi ellenőrzés, érettségi jellegű forráselemzés.</li>
          </ol>
        </section>
      </div>
    </div>
  );
}
