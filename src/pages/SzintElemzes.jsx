// A szintfelmérő utáni részletes elemzés témánként, a gyenge pontok javaslatokkal és a heti terv.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadEsszek } from '../data.js';
import { useLessons } from '../lessonsData.js';
import { OH_FOLDRAJZ } from '../konyvFeladat.js';
import { loadTasks } from './Feladatgyujtemeny.jsx';
import { HETI_MAX, ajanlas, helyiNap, hetiTerv, napPlusz, tervNapja } from '../szintElemzes.js';

const nagy = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// a javaslatokhoz elérhető leckék, érettségi feladatok és esszék; betöltés közben a témakör oldala a cél
export function useKinalat(subject, szint) {
  const { data: leckek } = useLessons();
  const [tori, setTori] = useState({});
  useEffect(() => {
    if (subject !== 'tortenelem') return undefined;
    let on = true;
    Promise.all([loadTasks('k'), szint === 'emelt' ? loadTasks('e') : [], loadEsszek().catch(() => [])])
      .then(([k, e, esszek]) => on && setTori({ feladatok: [...e, ...k], esszek }));
    return () => { on = false; };
  }, [subject, szint]);
  return useMemo(() => ({ leckek: leckek || [], ...tori, oh: OH_FOLDRAJZ }), [leckek, tori]);
}

const Sav = ({ pct, cimke }) => (
  <span className="tu-sav" role="img" aria-label={`${cimke}: ${pct} százalék`}><i style={{ width: `${pct}%` }} /></span>
);

const TIPUS_TANACS = {
  'forráselemzés': ['Forráselemzésnél előbb nézd meg, ki írta, mikor és kinek, majd húzd alá a kérdéshez tartozó szavakat. A válasz általában a forrásban van.', '/forrasok', 'Forráselemző'],
  'térképes gondolkodás': ['Térképnél és diagramnál a címmel, az időponttal és a jelmagyarázattal kezdj, csak utána olvasd a nyilakat, vonalakat, értékeket.', null, 'Topográfia'],
  'összefüggés': ['Összefüggéseknél az okot és a következményt tanuld meg együtt. A lecke Vázlat és Cornell-jegyzet füle ehhez ad kérdéseket.', '/konyv', 'KorTér könyv'],
};

function Kerdes({ k, javitott }) {
  return (
    <li>
      <b>{k.ok ? '✓' : k.kihagyva ? '–' : '✗'} {k.kerdes}</b>
      {javitott && <span className="tu-javitott">azóta javítva</span>}
      <br />{k.kihagyva && 'Kihagytad. '}Helyes válasz: {k.jo}. {k.magyarazat}
      {k.forras && <details><summary>{k.forras.cim}</summary><p>{k.forras.szoveg}{k.forras.hely ? ` (${k.forras.hely})` : ''}</p></details>}
    </li>
  );
}

export default function SzintElemzes({ e, level, szint, subject, kinalat, onKviz }) {
  const javitva = new Set(level.javitva || []);
  const erosek = e.temankent.filter((t) => t.allapot === 'erős');
  const elter = level.elozo ? level.pct - level.elozo.pct : null;
  const gyenge = e.gyenge;
  const leggyengebb = e.tipusonkent[0];
  const pont = (g) => {
    const a = ajanlas(g, szint, kinalat);
    return (
      <li key={g.sub.id}>
        <h4>{g.sub.title}</h4>
        <p className="muted small">{g.tema.num}. {g.tema.title} · {g.hibak.length} hiba {g.db} kérdésből{g.hibak.every((h) => javitva.has(h.kerdes)) ? ' · azóta javítva' : ''}</p>
        <p>Ezt nézd át: {g.hibak.map((h) => h.jo).join('; ')}.</p>
        <ul className="tu-linkek">
          {a.leckek.map((l) => <li key={l.key}><Link to={l.to}>📖 Lecke: {l.label}</Link></li>)}
          {a.leckek[0] && <li><Link to={`${a.leckek[0].to}&ful=cornell`}>📓 Cornell-jegyzet</Link></li>}
          {!a.leckek.length && <li><Link to={a.temaTo}>📖 Az altéma leckéi</Link></li>}
          <li><button type="button" className="tu-link" onClick={() => onKviz(g.tema.key)}>❓ Fogalomkvíz: {g.tema.title}</button></li>
          {a.feladatok.map((t) => <li key={t.id}><Link to={`/erettsegi-feladatok/${t.id}`}>📝 Érettségi feladat: {t.topic || t.head}</Link></li>)}
          {a.essze && <li><Link to={`/esszemuhely/${a.essze.id}`}>✍️ Esszé: {a.essze.title}</Link></li>}
          {a.oh.map(([id, c]) => <li key={id}><Link to={`/tananyagok/${id}`}>📝 OH feladatgyűjtemény: {c}</Link></li>)}
        </ul>
      </li>
    );
  };
  return (
    <section className="tu-elemzes" aria-label="Részletes elemzés">
      <h2>Részletes elemzés</h2>
      <p>{e.jo} jó válasz {e.db} kérdésből, {e.pct} százalék, {szint === 'emelt' ? 'emelt szint' : 'középszint'}, {level.date}.{e.kihagyva > 0 ? ` ${e.kihagyva} kérdést kihagytál, ezek hibának számítanak.` : ''}
        {elter != null && ` Az előző felméréshez (${level.elozo.date}, ${level.elozo.pct} százalék) képest ${elter > 0 ? `${elter} százalékpontot javultál` : elter < 0 ? `${-elter} százalékponttal gyengébb` : 'nem változott az eredményed'}.`}</p>

      <h3>Témánként</h3>
      <p className="muted small">Nyisd le a témát, és látod a kérdéseit, a helyes választ és a magyarázatot. Egy-egy témából csak néhány kérdés volt, ezért ez jelzés, nem osztályzat.</p>
      <div className="tu-temak">
        {e.temankent.map((t) => (
          <details key={t.tema.key} className="tu-tema">
            <summary>
              <span className="tu-tema-nev">{t.tema.num}. {t.tema.title}</span>
              <Sav pct={t.pct} cimke={t.tema.title} />
              <span className="tu-tema-pont">{t.jo} / {t.db}</span>
              <span className={`tu-allapot ${t.allapot === 'gyenge' ? 'gy' : ''}`}>{nagy(t.allapot)}</span>
            </summary>
            {t.tema.subs.filter((s) => t.kerdesek.some((k) => k.altema === s.id)).map((s) => (
              <div key={s.id}>
                <h4>{s.num}. {s.title}</h4>
                <ul className="tu-review">{t.kerdesek.filter((k) => k.altema === s.id).map((k) => <Kerdes key={k.kerdes} k={k} javitott={javitva.has(k.kerdes)} />)}</ul>
              </div>
            ))}
          </details>
        ))}
      </div>

      <h3>Feladattípusonként</h3>
      <ul className="tu-tipusok">
        {e.tipusonkent.map((t) => <li key={t.tipus}><span>{nagy(t.tipus)}</span><Sav pct={t.pct} cimke={t.tipus} /><span>{t.jo} / {t.db}</span></li>)}
      </ul>
      {leggyengebb && leggyengebb.pct < 80 && TIPUS_TANACS[leggyengebb.tipus] && (
        <p>{TIPUS_TANACS[leggyengebb.tipus][0]} Gyakorolhatod itt: <Link to={TIPUS_TANACS[leggyengebb.tipus][1] || (subject === 'foldrajz' ? '/topografia' : '/erettsegi-feladatok/topografia')}>{TIPUS_TANACS[leggyengebb.tipus][2]}</Link>.</p>
      )}

      <h3>Gyenge pontok és javaslatok</h3>
      {!gyenge.length && <p>Nem volt hibád, szép munka. A heti terv a szinten tartásban segít{szint === 'emelt' ? '' : ', és kipróbálhatod az emelt szintű felmérést is'}.</p>}
      {gyenge.length > HETI_MAX && <p className="muted small">A legfontosabbak vannak elöl. Az első {HETI_MAX} kerül az e heti tervbe, a többi maradhat a következő hétre.</p>}
      <ol className="tu-gyenge">{gyenge.slice(0, HETI_MAX).map(pont)}</ol>
      {gyenge.length > HETI_MAX && (
        <details className="tu-tobbi">
          <summary>További gyenge pontok ({gyenge.length - HETI_MAX})</summary>
          <ol className="tu-gyenge" style={{ counterReset: `gy ${HETI_MAX}` }}>{gyenge.slice(HETI_MAX).map(pont)}</ol>
        </details>
      )}
      {erosek.length > 0 && <p><b>Erősségeid:</b> {erosek.map((t) => t.tema.title).join(', ')}.</p>}
    </section>
  );
}

const NAPNEV = new Intl.DateTimeFormat('hu-HU', { weekday: 'long', month: 'long', day: 'numeric' });

// a heti terv a felmérés napjával indul, hét napra szól; a pipák a tervhez tartoznak
export function HetiTerv({ gyenge, szint, subject, kinalat, kezdet, vanHiba, kesz, onKesz, onAkcio, onUjra, vanFelmeres }) {
  const terv = useMemo(() => hetiTerv({ gyenge, szint, subject, kinalat, vanHiba }), [gyenge, szint, subject, kinalat, vanHiba]);
  const ma = tervNapja(kezdet, helyiNap());
  const mind = terv.flatMap((n, i) => n.feladatok.map((f) => `${i}:${f.id}`));
  const db = mind.filter((k) => kesz[k]).length;
  return (
    <section className="tu-heti" aria-label="Heti terv">
      <h2>Heti terv</h2>
      <p className="muted small">{vanFelmeres ? 'A terv a szintfelmérés gyenge pontjaira épül, a legfontosabb van elöl.' : 'Ez általános terv. Töltsd ki a szintfelmérést, és a saját gyenge pontjaidra készül.'} Pipáld ki, amit megcsináltál. Kész: {db} / {mind.length}.</p>
      <div className="tu-bar"><i style={{ width: `${mind.length ? (db / mind.length) * 100 : 0}%` }} /></div>
      {ma > 6 && <p className="notice">Letelt a hét. Végezz új szintfelmérést, vagy <button type="button" className="tu-link" onClick={onUjra}>indítsd újra ezt a tervet a mai naptól</button>.</p>}
      <ol className="tu-plan">
        {terv.map((n, i) => {
          const perc = n.feladatok.reduce((s, f) => s + (f.perc || 0), 0);
          return (
            <li key={i} className={i === ma ? 'ma' : ''} aria-current={i === ma ? 'date' : undefined}>
              <h3>{nagy(NAPNEV.format(napPlusz(kezdet, i)))}{i === ma ? ' · ma' : ''}<small>{n.cim}{perc ? ` · kb. ${perc} perc` : ''}</small></h3>
              <ul>
                {n.feladatok.map((f) => {
                  const k = `${i}:${f.id}`;
                  return (
                    <li key={k} className={kesz[k] ? 'done' : ''}>
                      <label><input type="checkbox" checked={Boolean(kesz[k])} onChange={(e) => onKesz(k, e.target.checked)} /><span>{f.szoveg}</span></label>
                      {f.to ? <Link to={f.to} aria-label={`Megnyitás: ${f.szoveg}`}>Megnyitás</Link>
                        : <button type="button" className="tu-link" aria-label={`Indítás: ${f.szoveg}`} onClick={() => onAkcio(f.akcio)}>Indítás</button>}
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
