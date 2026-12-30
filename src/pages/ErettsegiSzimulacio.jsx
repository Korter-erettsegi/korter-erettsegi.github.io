// Érettségi szimuláció: a feladatsort az src/szimulacio.js állítja össze, minden indításkor mást.
// A megkezdett vizsga a böngészőben megmarad: bezáráskor az óra megáll, és később folytatható.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadEsszek, loadLexika } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useAuth } from '../App.jsx';
import { EssaySourceKeys, EssaySources } from '../ValogatottForrasok.jsx';
import { ESSZE_NEV, VIZSGA, esszeTiltott, jegy, osszeallit, pontoz } from '../szimulacio.js';
import { olvasSzint } from '../vizsgaszint.js';

const LEIRAS = {
  tortenelem: {
    kozep: '180 perc, 100 pont. I. rész 12 rövid feladat, 50 pont. II. rész egy rövid egyetemes és egy hosszú magyar esszé, 17 és 33 pont. A két részt szabad sorrendben oldhatod meg.',
    emelt: '240 perc, 100 pont. I. rész 100 perc, 12 rövid feladat, 50 pont. II. rész 140 perc, rövid, hosszú és komplex esszé, 10, 18 és 22 pont.',
  },
  foldrajz: {
    kozep: '120 perc, 90 pont. I. feladatlap 20 perc, topográfia atlasz nélkül, 20 pont. II. feladatlap 100 perc, 70 pont, itt használhatsz atlaszt, számológépet és vonalzót.',
    emelt: '240 perc, 100 pont, egyetlen feladatsor. Atlaszt nem használhatsz, számológépet és vonalzót igen.',
  },
};
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const szavak = (s) => (String(s || '').trim() ? String(s).trim().split(/\s+/).length : 0);
const ido = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function ErettsegiSzimulacio({ subject, onClose, onFinish }) {
  const { student } = useAuth();
  const key = `kortar-szimulacio:${student?.memberId || 'local'}:${subject}`;
  const adat = useAsync(() => Promise.all([loadLexika(), loadEsszek()]), []);
  const [szint, setSzint] = useState(olvasSzint) /* kiindulásként a diák választott szintje */;
  const [mentett, setMentett] = useState(() => read(key));
  const [all, setAll] = useState(null); // { sor, resz, left, valaszok, essze, szoveg, onpont, kesz }
  const allRef = useRef(null);
  allRef.current = all;
  const top = useRef(null);

  const ment = (a) => { try { localStorage.setItem(key, JSON.stringify(a)); } catch { /* nincs tárhely */ } };
  const mod = (f) => setAll((a) => ({ ...a, ...f(a) }));
  const fut = Boolean(all && !all.kesz);

  // óra: a tényleg eltelt időt vonja le, így háttérben lévő lapon is pontos
  useEffect(() => {
    if (!fut) return undefined;
    let elozo = Date.now(); let n = 0;
    const t = setInterval(() => {
      const most = Date.now(); const d = (most - elozo) / 1000; elozo = most;
      setAll((a) => (a && !a.kesz ? { ...a, left: Math.max(0, a.left - d) } : a));
      n += 1; if (n % 10 === 0 && allRef.current) ment(allRef.current);
    }, 1000);
    return () => { clearInterval(t); if (allRef.current) ment(allRef.current); };
  }, [fut]); // eslint-disable-line
  // minden válasz után mentés
  useEffect(() => { if (all) ment(all); }, [all?.valaszok, all?.essze, all?.szoveg, all?.onpont, all?.resz, all?.kesz]); // eslint-disable-line
  useEffect(() => { if (fut && all.left <= 0) tovabb(true); }, [all?.left]); // eslint-disable-line

  const indit = () => {
    const [lexika, esszek] = adat.data;
    const sor = osszeallit(subject, szint, lexika, esszek);
    setAll({ sor, resz: 0, left: VIZSGA[subject][szint].reszek[0].perc * 60, valaszok: {}, essze: {}, szoveg: {}, onpont: {}, kesz: false });
  };
  const gorget = () => setTimeout(() => top.current?.scrollIntoView({ block: 'start' }), 0);

  const p = useMemo(() => (all ? pontoz(all.sor, all.valaszok, all.onpont) : null), [all?.sor, all?.valaszok, all?.onpont]); // eslint-disable-line

  if (!all) {
    const regi = mentett?.sor?.tasks ? mentett : null;
    return (
      <div className="tu-sim">
        <h2>⏱ Érettségi szimuláció, {subject === 'foldrajz' ? 'földrajz' : 'történelem'}</h2>
        <p className="muted">Az érettségi időkeretével és pontozásával. Minden indításkor új feladatsor áll össze a követelmények témaköreiből.</p>
        {regi && (
          <div className="notice">
            {regi.kesz ? 'Megvan az utolsó megoldott feladatsorod.' : `Van egy félbehagyott feladatsorod, ${regi.sor.szint === 'emelt' ? 'emelt szint' : 'középszint'}, a hátralévő idő ${ido(regi.left)}.`}{' '}
            <button type="button" className="btn btn-primary" onClick={() => setAll(regi)}>{regi.kesz ? 'Megnézem' : 'Folytatom'}</button>
          </div>
        )}
        <div className="tu-level" role="group" aria-label="Szimuláció szintje">
          <button type="button" className={`btn ${szint === 'kozep' ? 'btn-primary' : ''}`} aria-pressed={szint === 'kozep'} onClick={() => setSzint('kozep')}>Középszint</button>
          <button type="button" className={`btn ${szint === 'emelt' ? 'btn-primary' : ''}`} aria-pressed={szint === 'emelt'} onClick={() => setSzint('emelt')}>Emelt szint</button>
        </div>
        <p>{LEIRAS[subject][szint]}</p>
        <p className="muted small">Az igazi írásbelin nyílt végű, képes és térképes feladatok is vannak, itt a rövid feladatok feleletválasztósak. Ha kilépsz, az óra megáll, és ezen az eszközön később folytathatod.</p>
        {adat.error && <p className="tu-bad">A feladattár nem töltődött be. Frissítsd az oldalt.</p>}
        <div className="tu-actions">
          <button type="button" className="btn btn-primary" disabled={!adat.data} onClick={() => {
            if (regi && !regi.kesz && !window.confirm('Az új indítás felülírja a félbehagyott feladatsorodat. Indulhat az új?')) return;
            indit(); gorget();
          }}>{adat.data ? 'Szimuláció indítása' : 'Feladattár betöltése…'}</button>
          <button type="button" className="btn" onClick={onClose}>← Vissza a tanulási úthoz</button>
        </div>
      </div>
    );
  }

  const { sor, resz, valaszok, kesz } = all;
  const v = VIZSGA[sor.subject][sor.szint];
  const tori = sor.subject === 'tortenelem';
  const ketResz = v.reszek.length > 1;
  const latTopo = sor.topo.length > 0 && (kesz || !ketResz || resz === 0);
  const latRovid = kesz || (tori ? (!ketResz || resz === 0) : (!ketResz || resz === 1));
  const latEssze = tori && (kesz || !ketResz || resz === 1);
  const lathato = [...(latTopo ? sor.topo : []), ...(latRovid ? sor.tasks.flatMap((t) => t.al) : [])];
  const ures = lathato.filter((a) => valaszok[a.id] == null).length + (latEssze ? Object.keys(sor.esszek).filter((k) => !all.essze[k] || !szavak(all.szoveg[k])).length : 0);

  function tovabb(lejart) {
    if (!lejart && ures && !window.confirm(`Még ${ures} feladat megoldatlan, és ide később nem térhetsz vissza. Biztosan beadod?`)) return;
    if (resz + 1 < v.reszek.length) mod(() => ({ resz: resz + 1, left: v.reszek[resz + 1].perc * 60 }));
    else {
      mod(() => ({ kesz: true }));
      onFinish?.([...sor.topo, ...sor.tasks.flatMap((t) => t.al)].filter((a) => a.lexId && valaszok[a.id] != null).map((a) => ({ id: a.lexId, ok: valaszok[a.id] === a.jo })));
    }
    gorget();
  }
  const kilep = () => { ment(all); setMentett(all); onClose(); };

  const kerdes = (a, i) => (
    <div key={a.id} className="tu-sim-sub" role="group" aria-label={`${i + 1}. kérdés`}>
      <p><b>{i + 1}.</b> {a.kerdes}</p>
      <div className="tu-options">
        {a.opts.map((o) => {
          const valasztott = valaszok[a.id] === o;
          const allapot = kesz ? (o === a.jo ? 'ok' : valasztott ? 'bad' : '') : valasztott ? 'picked' : '';
          return (
            <button key={o} type="button" disabled={kesz} aria-pressed={valasztott} className={`tu-option ${allapot}`}
              onClick={() => mod((s) => ({ valaszok: { ...s.valaszok, [a.id]: o } }))}>{o}</button>
          );
        })}
      </div>
      {kesz && <p className={valaszok[a.id] === a.jo ? 'tu-good' : 'tu-bad'}>{valaszok[a.id] === a.jo ? 'Helyes, 1 pont.' : `${valaszok[a.id] == null ? 'Nem válaszoltál' : 'Nem ez a helyes'}. A jó válasz: ${a.jo}`}</p>}
    </div>
  );

  return (
    <div className="tu-sim" ref={top}>
      <div className="tu-sim-head">
        <b>{tori ? 'Történelem' : 'Földrajz'}, {sor.szint === 'emelt' ? 'emelt szint' : 'középszint'}</b>
        {!kesz && <span>{v.reszek[resz].cim}</span>}
        {!kesz && <b className={all.left < 300 ? 'tu-time-low' : ''} role="timer">⏱ {ido(all.left)}</b>}
        <button type="button" className="btn btn-sm" onClick={kilep}>{kesz ? 'Bezárás' : 'Szünet és kilépés'}</button>
      </div>

      {kesz && (
        <div className="tu-result">
          <h3>Eredmény: {p.ossz} / {p.max} pont, {p.pct} százalék</h3>
          <p>{tori ? `I. rész ${p.rovid} / 50 pont, esszék ${p.essze} / 50 pont.` : sor.szint === 'kozep' ? `Topográfia ${p.topo} / 20 pont, II. feladatlap ${p.rovid} / 70 pont.` : `Topográfia ${p.topo} / 20 pont, a többi feladat ${p.rovid} / 80 pont.`}</p>
          {tori && <p><b>Az esszéidet lent te pontozod a javítókulcs alapján.</b> Az eredmény azzal együtt frissül, a tanári javítás pontosabb.</p>}
          <p>Jegybecslés az írásbeli alapján: {jegy(p.pct, sor.szint)}. A végleges jegyhez a szóbeli is számít.</p>
          <div className="tu-actions">
            <button type="button" className="btn btn-primary" onClick={() => { setMentett(null); setSzint(sor.szint); setAll(null); }}>Új szimuláció, más feladatsorral</button>
            <button type="button" className="btn" onClick={kilep}>← Vissza a tanulási úthoz</button>
          </div>
        </div>
      )}

      {latTopo && (
        <section className="tu-sim-task">
          <h3>{ketResz ? 'I. feladatlap, topográfia' : 'Topográfia'}, 20 pont, atlasz nélkül</h3>
          {sor.topo.map(kerdes)}
        </section>
      )}
      {latRovid && (
        <>
          <h3>{tori ? 'I. rész, rövid feladatok, 50 pont' : ketResz ? 'II. feladatlap, földrajzi ismeretek és képességek, 70 pont' : 'Földrajzi ismeretek és képességek, 80 pont'}</h3>
          {sor.tasks.map((t, i) => (
            <section key={t.id} className="tu-sim-task">
              <h4>{i + 1}. feladat, {t.cim}, {t.al.length} pont</h4>
              <p className="muted small">{t.tema}</p>
              {t.forras && <p className="tu-forras">{t.forras}</p>}
              {t.al.map(kerdes)}
            </section>
          ))}
        </>
      )}
      {latEssze && (
        <>
          <h3>II. rész, esszék, 50 pont</h3>
          <p className="muted">Minden esszéfajtából egyet válassz. A rövid és a hosszú esszéd közül az egyik az 1849-ig tartó, a másik az 1849 utáni időszakról szóljon.</p>
          {Object.entries(sor.esszek).map(([fajta, lista]) => {
            const e = lista.find((x) => x.id === all.essze[fajta]);
            const k = v.esszek[fajta]; const db = szavak(all.szoveg[fajta]);
            return (
              <section key={fajta} className="tu-sim-task">
                <h4>{ESSZE_NEV[fajta]}, {k.pont} pont, {k.szo[0]}–{k.szo[1]} szó</h4>
                {lista.map((x) => {
                  const tilt = esszeTiltott(sor.esszek, all.essze, fajta, x);
                  return (
                    <label key={x.id} className={`tu-essay-choice${tilt ? ' muted' : ''}`}>
                      <input type="radio" name={`essze-${fajta}`} disabled={kesz || tilt} checked={all.essze[fajta] === x.id}
                        onChange={() => mod((s) => ({ essze: { ...s.essze, [fajta]: x.id } }))} />
                      <span><b>{x.title}</b>{fajta !== 'komplex' && <small> ({x.period})</small>}{tilt && <small> A másik esszéddel azonos korszak, ezért nem választható.</small>}</span>
                    </label>
                  );
                })}
                {!kesz && fajta !== 'komplex' && e && <button type="button" className="btn btn-sm" onClick={() => mod((s) => ({ essze: { ...s.essze, [fajta]: undefined } }))}>Választás törlése</button>}
                {e && (
                  <>
                    <p>{e.task}</p>
                    <EssaySources essay={e} hideKeys vizsga />
                    <textarea rows={10} readOnly={kesz} aria-label={`${ESSZE_NEV[fajta]} szövege`} value={all.szoveg[fajta] || ''} placeholder="Ide írd az esszédet"
                      onChange={(ev) => { const s1 = ev.target.value; mod((s) => ({ szoveg: { ...s.szoveg, [fajta]: s1 } })); }} />
                    <p className="muted small">{db} szó, az előírás {k.szo[0]}–{k.szo[1]}.</p>
                    {kesz && (
                      <div className="tu-forras">
                        <b>Javítókulcs</b>
                        <ul>
                          {e.T.map((t) => <li key={t.label}>{t.what || t.fact}</li>)}
                          {e.E.map((t) => <li key={t.label}>{t.fact} {t.statement}</li>)}
                          <li>Önálló, logikus felépítésű szöveg, helyes szakkifejezésekkel, a megadott terjedelemben.</li>
                        </ul>
                        <EssaySourceKeys essay={e} />
                        <label>Ennyi pontot adok, legfeljebb {k.pont}:{' '}
                          <input type="number" min="0" max={k.pont} value={all.onpont[fajta] ?? ''}
                            onChange={(ev) => { const n = ev.target.value === '' ? '' : Math.min(k.pont, Math.max(0, Math.round(Number(ev.target.value)))); mod((s) => ({ onpont: { ...s.onpont, [fajta]: n } })); }} />
                        </label>
                        <p><Link to={`/esszemuhely/${e.id}`}>Mintamegoldás az Esszéműhelyben</Link></p>
                      </div>
                    )}
                  </>
                )}
              </section>
            );
          })}
        </>
      )}

      {!kesz && (
        <p className="tu-sim-end">
          <button type="button" className="btn btn-primary" onClick={() => tovabb(false)}>{resz + 1 < v.reszek.length ? `Beadom, tovább: ${v.reszek[resz + 1].cim}` : 'Beadás és eredmény'}</button>
          <span className="muted small">{ures ? `Még ${ures} megoldatlan.` : 'Mindenre válaszoltál.'}</span>
        </p>
      )}
    </div>
  );
}
