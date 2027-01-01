// Emelt szóbeli 2027: egy témakör 20 perces felelete – vázlat, időbeosztás, gyakorló időzítő, forráskérdések, vizsgamód.
// Adat: src/emeltSzobeli.js. Csak az látja, akinek a tanár megosztotta (useEmeltAccess, osztályonként vagy diákonként).
import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { EMELT_TETELEK } from '../emeltSzobeli.js';
import { useEmeltAccess } from '../features.js';
import { EMELT_MID } from '../subject.jsx';
import { loadDone, saveDone } from '../emeltDone.js';
import './emelt-szobeli.css';

const FELELET_PERC = 20;
// a témakör leckéje az „Emelt szóbeli 2027” tananyagban, a Cornell-jegyzet fülön
function cornellTo(t) {
  const units = [...new Set(EMELT_TETELEK.map((x) => x.egyseg))];
  const si = EMELT_TETELEK.filter((x) => x.egyseg === t.egyseg).indexOf(t);
  return `/tanulas/${EMELT_MID}/${units.indexOf(t.egyseg)}?al=${si}&ful=cornell`;
}

export default function EmeltTetel() {
  const ok = useEmeltAccess();
  const { id } = useParams();
  const [sp] = useSearchParams();
  if (!ok) return <div className="container page"><h1>Emelt szóbeli témakörök 2027</h1><p className="muted">Ezt a tananyagot a tanárod még nem osztotta meg veled.</p></div>;
  const tetel = EMELT_TETELEK.find((t) => t.id === id);
  if (!tetel) return <div className="container page"><h1>Nincs ilyen témakör</h1><p><Link to="/szobeli-emelt">← Emelt témakörök (2027)</Link></p></div>;
  const exam = sp.get('mod') === 'vizsga';
  return <TetelView key={`${id}:${exam}`} tetel={tetel} exam={exam} />;
}

function formatIdo(sec) {
  const s = Math.max(0, Math.floor(sec));
  const p = Math.floor(s / 60);
  const m = s % 60;
  return `${String(p).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// 20 perces gyakorló időzítő. A szakaszjelzés az időbeosztás alapján mutatja,
// éppen melyik feleletszakaszban jár a diák.
function FeleletIdozito({ idobeosztas }) {
  const osszes = FELELET_PERC * 60;
  const [hatra, setHatra] = useState(osszes);
  const [fut, setFut] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!fut) return undefined;
    timerRef.current = setInterval(() => {
      setHatra((h) => {
        if (h <= 1) { setFut(false); return 0; }
        return h - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [fut]);

  const elteltPerc = (osszes - hatra) / 60;
  let szakasz = null;
  if (idobeosztas?.length) {
    let kezd = 0;
    for (const sz of idobeosztas) {
      if (elteltPerc < kezd + sz.perc) { szakasz = { ...sz, kezd, veg: kezd + sz.perc }; break; }
      kezd += sz.perc;
    }
    if (!szakasz) szakasz = { ...idobeosztas[idobeosztas.length - 1], kezd: FELELET_PERC - idobeosztas[idobeosztas.length - 1].perc, veg: FELELET_PERC };
  }
  const szazalek = Math.min(100, ((osszes - hatra) / osszes) * 100);

  return (
    <section className="panel emelt-timer no-print">
      <h2>⏱️ 20 perces felelet – gyakorló időzítő</h2>
      <div className="emelt-timer-row">
        <div className={`emelt-clock${hatra === 0 ? ' vege' : ''}${hatra <= 60 && hatra > 0 ? ' utolso-perc' : ''}`}>{formatIdo(hatra)}</div>
        <div className="emelt-timer-info">
          {szakasz && (
            <p className="emelt-phase">
              Most itt járj: <b>{szakasz.szakasz}</b> ({szakasz.kezd}–{szakasz.veg}. perc)
            </p>
          )}
          <div className="emelt-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(szazalek)}>
            <div className="emelt-progress-fill" style={{ width: `${szazalek}%` }} />
          </div>
          <div className="row gap wrap">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setFut((f) => !f)} disabled={hatra === 0}>
              {fut ? 'Szünet' : hatra === osszes ? 'Indítás' : 'Folytatás'}
            </button>
            <button type="button" className="btn btn-sm" onClick={() => { setFut(false); setHatra(osszes); }}>Újraindítás</button>
          </div>
          {hatra === 0 && <p className="small">Lejárt a 20 perc. Nézd meg, melyik szakasz csúszott túl, és gyakorold újra a vázlat időkereteivel.</p>}
        </div>
      </div>
    </section>
  );
}

function TetelView({ tetel: t, exam }) {
  const [revealed, setRevealed] = useState(!exam);
  const [feleletMod, setFeleletMod] = useState(false);
  const [done, setDone] = useState(loadDone);
  const isDone = done.includes(t.id);
  const toggleDone = () => {
    const next = isDone ? done.filter((x) => x !== t.id) : [...done, t.id];
    setDone(next); saveDone(next);
  };
  const idx = EMELT_TETELEK.findIndex((x) => x.id === t.id);
  const prev = EMELT_TETELEK[idx - 1];
  const next = EMELT_TETELEK[idx + 1];
  return (
    <div className="container page emelt-page emelt-detail">
      <p className="small"><Link to="/szobeli-emelt">← Emelt témakörök (2027)</Link></p>
      <header className="emelt-detail-head">
        <p className="emp-kicker">{t.temakor} · {t.sorszam}. témakör · emelt szint · 2027-es hivatalos tematika</p>
        <h1>{t.cim}</h1>
        <p className="small muted">
          A témakörcím forrása: Oktatási Hivatal, 2027. tavaszi vizsgaidőszak nyilvános anyagai.
          Követelmény-témák: {t.reqs.join(', ')}
          {t.leckek?.length ? <> · Kapcsolódó leckék: {t.leckek.join(', ')}</> : null}
        </p>
        <div className="row gap wrap no-print">
          <Link className="btn btn-sm" to={cornellTo(t)}>📓 Cornell-jegyzet</Link>
          <button type="button" className="btn btn-sm" onClick={() => window.print()}>🖨️ Nyomtatás</button>
          <button type="button" className="btn btn-sm" onClick={toggleDone}>{isDone ? '✓ Megtanultam' : 'Megtanultam'}</button>
          <button type="button" className={`btn btn-sm${feleletMod ? ' btn-primary' : ''}`} onClick={() => setFeleletMod((v) => !v)}>
            ⏱️ 20 perces felelet mód {feleletMod ? 'bekapcsolva' : ''}
          </button>
          {exam && !revealed && <button type="button" className="btn btn-primary btn-sm" onClick={() => setRevealed(true)}>Vázlat megmutatása</button>}
        </div>
      </header>

      {exam && !revealed && (
        <div className="panel emelt-exam">
          <h2>🎲 Vizsgamód</h2>
          <p>Mondd el a tételt hangosan, 20 percben, a vázlat nélkül! Az időzítő segít tartani az időbeosztást. A forráskérdéseket lent találod, a vizsgán a forrás elemzése kötelező elem. Ha végeztél, mutasd meg a vázlatot, és ellenőrizd, mi maradt ki.</p>
        </div>
      )}

      <FeleletIdozito idobeosztas={t.idobeosztas} />

      {(t.bontas?.length > 0 || t.feldolgozasiSzempontok?.length > 0) && (
        <section className="panel">
          <h2>🧩 A témakör szempontjai</h2>
          {t.bontas?.length > 0 && (
            <>
              <h3>A hivatalos tematika tartalmi bontása</h3>
              <ul>{t.bontas.map((b, i) => <li key={i}>{b}</li>)}</ul>
            </>
          )}
          {t.feldolgozasiSzempontok?.length > 0 && (
            <>
              <h3>Feldolgozási szempontok a felelethez</h3>
              <ol>{t.feldolgozasiSzempontok.map((s, i) => <li key={i}>{s}</li>)}</ol>
              <p className="small muted">A szóbeli tételek három–öt feldolgozási szempontot jelölnek ki, és forrásértelmezést is elvárnak (Oktatási Hivatal).</p>
            </>
          )}
        </section>
      )}

      {t.idobeosztas?.length > 0 && (
        <section className="panel">
          <h2>🕒 Időbeosztás a 20 perces felelethez</h2>
          <table className="emelt-ido-table">
            <thead><tr><th>Szakasz</th><th>Idő</th><th>Mit csinálj</th></tr></thead>
            <tbody>
              {t.idobeosztas.map((sz, i) => (
                <tr key={i}><td>{sz.szakasz}</td><td>{sz.perc} perc</td><td>{sz.leiras}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="panel emelt-sources">
        <h2>📜 Források és forrásértelmezési kérdések</h2>
        {t.forrasok.map((f) => (
          <div key={f.id} className="emelt-source">
            <h3><Link to={`/forrasok/${f.id}`}>{f.cim}</Link></h3>
            <ol>{f.kerdesek.map((q, i) => <li key={i}>{q}</li>)}</ol>
          </div>
        ))}
        <p className="small muted">Forráskritikai alapkérdések minden forrásnál: ki a szerző, mikor és milyen céllal keletkezett, kinek szólt, mennyire hiteles, mit hallgat el?</p>
      </section>

      {revealed && (
        <>
          <section className="panel">
            <h2>🎤 Szóbeli vázlat{feleletMod ? ' időkeretekkel' : ''}</h2>
            <h3>Bevezetés{feleletMod ? ` · kb. ${t.idobeosztas[0].perc} perc` : ''}</h3>
            <p>{t.bevezetes}</p>
            {t.targyalas.map((s, i) => (
              <div key={i} className={feleletMod ? 'emelt-szakasz-ido' : undefined}>
                <h3>
                  {i + 1}. {s.cim}
                  {feleletMod && s.perc ? <span className="emelt-perc-badge">kb. {s.perc} perc</span> : null}
                </h3>
                <ul>{s.pontok.map((p, j) => <li key={j}>{p}</li>)}</ul>
              </div>
            ))}
            <h3>Következtetés{feleletMod ? ` · kb. ${t.idobeosztas.at(-1).perc} perc` : ''}</h3>
            <p>{t.kovetkeztetes}</p>
          </section>

          <section className="panel">
            <h2>🔑 Kulcsfogalmak</h2>
            <dl className="emelt-terms">
              {t.fogalmak.map((f, i) => (
                <div key={i}><dt>{f.fogalom}</dt><dd>{f.magyarazat}</dd></div>
              ))}
            </dl>
            <p className="small muted">A fogalmak részletes magyarázata a <Link to="/kovetelmenyek">Fogalomtárban</Link> is megtalálható.</p>
          </section>

          <section className="panel emelt-facts">
            <div>
              <h2>📅 Kulcsévszámok</h2>
              <ul>{t.evszamok.map((e, i) => <li key={i}><b>{e.ev}</b> – {e.esemeny}</li>)}</ul>
            </div>
            <div>
              <h2>👤 Kulcsszemélyek</h2>
              <ul>{t.szemelyek.map((s, i) => <li key={i}><b>{s.nev}</b> – {s.szerep}</li>)}</ul>
            </div>
          </section>

          <section className="panel">
            <h2>🧭 Érvelési szempontok</h2>
            <ul>{t.ervek.map((e, i) => <li key={i}>{e}</li>)}</ul>
            <h2>❓ Lehetséges vizsgáztatói kérdések</h2>
            {t.vizsgaztatoiKerdesek.map((v, i) => (
              <details key={i} className="emelt-q">
                <summary>{v.kerdes}</summary>
                <p>{v.valaszvazlat}</p>
              </details>
            ))}
            <h2>⚠️ Tipikus hibák</h2>
            <ul>{t.hibak.map((h, i) => <li key={i}>{h}</li>)}</ul>
          </section>
        </>
      )}

      <nav className="row gap wrap no-print emelt-nav">
        {prev && <Link className="btn" to={`/szobeli-emelt/${prev.id}`}>← {prev.sorszam}. témakör</Link>}
        {next && <Link className="btn" to={`/szobeli-emelt/${next.id}`}>{next.sorszam}. témakör →</Link>}
      </nav>
    </div>
  );
}
