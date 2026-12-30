// Savaria felkészülés: a XXVIII. Savaria országos történelemverseny témakörei kategóriánként és fordulónként, témáról témára.
// Minden témánál a KorTér leckéi, a kész Cornell-jegyzetek és az atlasz térképei. Csak az látja, akinek a tanár megosztotta.
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useSavariaAccess, SAVARIA_FEATURE } from '../features.js';
import { SharePicker } from '../EmeltCard.jsx';
import { loadKonyv } from '../lessonsData.js';
import { readyCornell } from '../readyCornell.js';
import AtlasMaps from '../AtlasMaps.jsx';
import { MenuIcon } from '../ui/kit.jsx';
import { KAT, FORDULOK, KIIRAS, UTEM, FELADATOK, PROBA, KULCS } from '../savariaTemak.js';
import './savaria.css';

// a leckék sorszám szerint, a hozzájuk tartozó atlasztérképekkel (a tankönyvi kivonatból)
function useLeckek() {
  const [st, set] = useState(null);
  useEffect(() => {
    let el = true;
    loadKonyv().then(({ lessons, mats }) => {
      if (!el) return;
      const m = new Map();
      for (const l of lessons || []) {
        if (l.subject !== 'tortenelem') continue;
        const c = Math.floor((l.idx - 1000) / 50); const al = (l.idx - 1000) % 50;
        const mat = (mats || []).find((x) => x.id === l.mid);
        const sub = (mat?.digest?.chapters || []).find((x) => x.idx === c)?.subs?.[al];
        if (!m.has(l.num)) m.set(l.num, { ...l, maps: sub?.maps || [] });
      }
      set(m);
    }, () => el && set(new Map()));
    return () => { el = false; };
  }, []);
  return st;
}

function Cornell({ l }) {
  const [nyitva, setNyitva] = useState(false);
  const [c, setC] = useState(undefined);
  useEffect(() => { if (nyitva && c === undefined) readyCornell(l.mid, l.idx).then(setC); }, [nyitva]);
  return (
    <details className="sv-cornell" onToggle={(e) => setNyitva(e.currentTarget.open)}>
      <summary>📓 Cornell-jegyzet: {l.label}</summary>
      {c === undefined ? <p className="muted small">Betöltés…</p> : !c ? (
        <p className="small">Ehhez a leckéhez még nincs kész jegyzet. <Link to={`${l.to}&ful=cornell`}>A lecke Cornell-fülén</Link> elkészíthető.</p>
      ) : (
        <>
          <div className="sv-cornell-sorok">
            {c.rows.map((r, k) => (
              <div key={k} className="sv-cornell-sor">
                <div className="sv-cue"><b>{r.cue}</b>{r.q?.length > 0 && <ul>{r.q.map((q) => <li key={q}>{q}</li>)}</ul>}</div>
                <ul className="sv-notes">{(r.notes || []).map((n) => <li key={n}>{n}</li>)}</ul>
              </div>
            ))}
          </div>
          {c.summary && <p className="sv-osszegzes"><b>Összefoglalás:</b> {c.summary}</p>}
        </>
      )}
    </details>
  );
}

function Tema({ t, n, leckek }) {
  const sajat = (t.nums || []).map((x) => leckek?.get(x)).filter(Boolean);
  const terkepek = [];
  sajat.forEach((l) => l.maps.forEach((m) => { if (!terkepek.some((x) => x.src === m.src && x.ref === m.ref)) terkepek.push(m); }));
  return (
    <article className="sv-tema" id={`tema-${n}`}>
      <h3><span className="sv-szam">{n}.</span> {t.cim}</h3>
      {t.szoveg && <p>{t.szoveg}</p>}
      {t.fogalom && <p><b>Fogalmak:</b> {t.fogalom.join(', ')}</p>}
      {t.evszam && <p><b>Évszámok:</b> {t.evszam.join(' · ')}</p>}
      {t.topo && <p>{t.topo}</p>}
      {t.forras && <p>{t.forras}</p>}
      {t.kerdes && <details className="sv-onell"><summary>Önellenőrzés: {t.kerdes}</summary><p>{t.valasz}</p></details>}
      <h4>A KorTér leckéi</h4>
      {leckek === null ? <p className="muted small">Leckék betöltése…</p> : sajat.length ? (
        <>
          <p className="sv-leckek">{sajat.map((l) => <Link key={l.key} className="sv-lecke" to={l.to}>{l.label}</Link>)}</p>
          {sajat.map((l) => <Cornell key={l.key} l={l} />)}
        </>
      ) : <p className="muted small">Ehhez a témához nincs külön lecke, a tankönyv és az atlasz a forrás.</p>}
      {terkepek.length > 0 && <AtlasMaps maps={terkepek} />}
    </article>
  );
}

export default function Savaria() {
  const { kat } = useParams();
  const [sp, setSp] = useSearchParams();
  const { isTeacher } = useAuth();
  const latja = useSavariaAccess();
  const [kik, setKik] = useState(false);
  const leckek = useLeckek();
  const k = KAT[kat] ? kat : '1';
  const f = ['1', '2', '3'].includes(sp.get('f')) ? sp.get('f') : '1';
  const fo = KAT[k].fordulok[f];
  const fordCim = FORDULOK.find(([x]) => x === f);
  const tartalom = useMemo(() => fo.temak.map((t, i) => [i + 1, t.cim]), [k, f]);

  if (!latja && !isTeacher) {
    return (
      <div className="container page">
        <h1>Savaria felkészülés</h1>
        <p>Ezt a részt a tanárod osztja meg azokkal, akik indulnak a versenyen. Ha te is indulsz, szólj neki.</p>
      </div>
    );
  }
  return (
    <div className="container page sv">
      <div className="row space center-v wrap gap">
        <h1 className="m0"><MenuIcon name="iskola" size={36} /> Savaria felkészülés</h1>
        {isTeacher && <button type="button" className="btn" onClick={() => setKik(true)}>👥 Ki láthatja?</button>}
      </div>
      <p><b>XXVIII. Savaria országos történelemverseny</b>, 9–10. évfolyam. Az iskolai forduló <b><i>2027. január 7-én 14:00-kor</i></b> kezdődik, 120 perc, segédeszköz nélkül. <a href={KIIRAS} target="_blank" rel="noreferrer">A hivatalos versenykiírás</a></p>

      <div className="sv-valaszto" role="group" aria-label="Kategória">
        {Object.entries(KAT).map(([kk, v]) => <Link key={kk} to={`/savaria/${kk}?f=${f}`} className={`kh-v-gomb${kk === k ? ' aktiv' : ''}`}>{v.cim}</Link>)}
      </div>
      <p className="muted">{KAT[k].alcim}</p>
      <div className="sv-valaszto" role="group" aria-label="Forduló">
        {FORDULOK.map(([ff, c]) => <button key={ff} type="button" className={`kh-v-gomb${ff === f ? ' aktiv' : ''}`} onClick={() => setSp({ f: ff }, { replace: true })}>{c}</button>)}
      </div>

      <section className="sv-fej">
        <h2>{fordCim[1]}{fordCim[2] ? `, ${fordCim[2]}` : ''}</h2>
        <p><b>Időszak:</b> {fo.idoszak}</p>
        <h3>Szakirodalom</h3>
        <ul>{fo.irodalom.map(([c, u]) => <li key={c}>{u ? <a href={u} target="_blank" rel="noreferrer">{c}</a> : c}</li>)}</ul>
        <nav className="sv-tartalom" aria-label="Témák">
          <b>Témáról témára:</b> {tartalom.map(([n, c]) => <a key={n} href={`#tema-${n}`} onClick={(e) => { e.preventDefault(); document.getElementById(`tema-${n}`)?.scrollIntoView({ behavior: 'smooth' }); }}>{n}. {c}</a>)}
        </nav>
      </section>

      {fo.temak.map((t, i) => <Tema key={t.cim} t={t} n={i + 1} leckek={leckek} />)}

      {f === '1' && (
        <>
          <h2>Felkészülési ütem december 26-tól január 7-ig</h2>
          {UTEM.map(([d, t]) => <p key={d}><b><i>{d}</i></b> {t}</p>)}
          <h2>Gyakorló feladattípusok</h2>
          {FELADATOK.map(([c, t]) => <article className="card sv-feladat" key={c}><h3>{c}</h3><p>{t}</p></article>)}
          <h2>120 perces próbafeladatlap, próba január 5-én</h2>
          <p>Oldd meg időre, egy ülésben. A megoldókulcsot csak a végén nyisd ki, majd írd fel a hibáidat témánként.</p>
          <ol>{PROBA.map((p) => <li key={p}>{p}</li>)}</ol>
          <details>
            <summary>Megoldókulcs pontozással</summary>
            <ol>{KULCS.map((p) => <li key={p}>{p}</li>)}</ol>
          </details>
        </>
      )}
      {kik && <SharePicker feature={SAVARIA_FEATURE} cim="Ki láthatja a Savaria felkészülést?" leiras="Akit kipipálsz, annak megjelenik a Savaria fül a menüben, és látja a témaköröket, jegyzeteket és térképeket. A többiek nem látják." onClose={() => setKik(false)} />}
    </div>
  );
}
