// Egy menet közös kerete minden játékhoz: válasznapló, átlátható tudáspont, hibalista és célzott ismétlés, egykoppintásos indítás.
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useHero } from '../hero.jsx';
import { useWorld } from '../gameworld/World.jsx';
import { hashText, levelOf, lexReview, ROLES, skillFor } from '../gameworld/model.js';
import { loadLexika, shuffle } from '../data.js';
import { makeQuestion } from './pool.js';
import { QCard } from './ui.jsx';
import { felulre } from './felulre.js';
import { betolt, gyakorolhato, jegyez, jovair, lezar, ment, nevelo, PONT } from './tudas.js';
import { ertekeles, hosIndul, hosIsmetles, hosJavitva, hosNaplo, hosUzen, hosVege } from './hosJel.js';
import { HosAlak } from './HosTars.jsx';
import './menet.css';

const FeladatKartya = lazy(() => import('./FeladatKartya.jsx'));
const KEP = { 'topográfia': 'topografia', fogalom: 'fogalom', 'évszám': 'kronologia' };
// a kiszolgálós játékok pótjátékosa (vendég vagy egyéni fiók) ugyanaz a személy, ezért ugyanaz a hibanaplója
export const useKi = () => { const { student, profile } = useAuth(); const sajat = student && !student.potlek && student.className !== 'Vendég'; return (sajat && student.memberId) || profile?.id || 'vendeg'; };

const KESZSEG = { nyomozo: 'forras', feltaras: 'forras', dontes: 'erveles' };
// új, most először megtudott elemért küldetés-XP jár a hősnek (elemenként egyszer)
const xpTetel = (jatek, b) => (b.item ? { ...lexReview({ item: b.item }, true), ok: true } : { id: b.xpId || `menet:${hashText(b.k)}`, skill: b.skill || skillFor(b.kep) || KESZSEG[jatek] || 'ismeret', ok: true });
export function useMenet(jatek, onLog = null) {
  const vilag = useWorld(); const [xp, setXp] = useState(0);
  const hero = useHero(); const ki = useKi();
  const [log, setLog] = useState([]); const [arany, setArany] = useState(0);
  // csak naplóz (ahol az aranyat a szerver vagy a játék saját szabálya adja)
  const jegyezd = useCallback((ok, bej) => {
    const r = jegyez(betolt(ki), Boolean(ok), bej); ment(ki, r.s); hosNaplo(Boolean(ok), r.javitott);
    if (ok) { const elott = levelOf(vilag.p); const x = vilag.award([xpTetel(jatek, bej)]); if (x.xp) { setXp((n) => n + x.xp); const most = levelOf(x.progress); if (most > elott) hosUzen(`Szintet léptem: ${most}. szint! ⭐`); } }
    setLog((l) => [...l, { ...bej, ok: Boolean(ok), javitott: r.javitott }]); return r.javitott;
  }, [ki, jatek, vilag]);
  // naplóz, és a helyes válaszért aranyat ad a hősnek: a kijavított hiba duplát ér
  const valasz = useCallback((ok, bej, forras = 'jatek', kep) => {
    const jav = jegyezd(ok, bej);
    return Promise.resolve(hero?.answer?.(Boolean(ok), forras, kep || KEP[bej.item?.c] || 'ismeret', jav ? 2 : 1, true)).then((r) => { if (r?.coins) setArany((a) => a + r.coins); return r || null; });
  }, [jegyezd, hero?.answer]);
  const uj = useCallback(() => { setLog([]); setArany(0); setXp(0); hosIndul(); }, []);
  useEffect(() => { if (log.length) onLog?.(log); }, [log]);
  return useMemo(() => ({ jatek, ki, log, arany, xp, valasz, jegyezd, uj }), [jatek, ki, log, arany, xp, valasz, jegyezd, uj]);
}

const Ctx = createContext(null);
export const useMenetCtx = () => useContext(Ctx);
// a történetes játékok beágyazott feladatai (Step, Task) is ugyanabba a naplóba írnak
export function MenetKeret({ jatek, children }) { const m = useMenet(jatek); return <Ctx.Provider value={m}>{children}</Ctx.Provider>; }

// Egykoppintásos indítás: a ?gyors=1 útvonalon a beállítások helyett azonnal indul a menet.
// kesz: indítható, nem: biztosan nem indítható (például kevés az elem), ilyenkor a beállítások látszanak
export function useGyors(kesz, indit, nem = false) {
  const [sp] = useSearchParams(); const gyors = sp.get('gyors') === '1'; const [volt, setVolt] = useState(false);
  useEffect(() => { if (gyors && kesz && !volt) { setVolt(true); indit(); } }, [gyors, kesz, volt]);
  return { gyors, indul: gyors && !volt && !nem };
}
export const Indul = () => <div className="container page"><p className="muted" role="status">Indul a gyors menet…</p></div>;

// a hibából új kérdés: elemnél frissen fogalmazva, különben az eredeti válaszokkal, feladatnál maga a feladat
function kerdesbol(b, lex) {
  if (b.item) {
    const pool = lex.filter((i) => (!b.item.s || i.s === b.item.s)); const q = makeQuestion(b.item, pool, b.item.c === 'évszám' ? false : undefined);
    if (q) return { ...q, k: b.k };
  }
  if (b.opts?.length > 1 && b.opts.includes(b.jo)) return { k: b.k, item: { c: b.item?.c, t: b.jo, x: b.miert || '', tk: b.item?.tk || '' }, ask: b.ask || '', prompt: b.kerdes, promptIsLong: true, options: shuffle(b.opts), correct: b.jo, sima: true };
  return null;
}

// Célzott ismétlés: csak a hibák jönnek, és addig térnek vissza, amíg mindegyik sikerül
export function Ismetles({ hibak, onKesz, menet, vegeCim = 'Kész', jovairas = false }) {
  const [pont, setPont] = useState(0);
  const [lex, setLex] = useState(null); const [sor, setSor] = useState(hibak); const [jav, setJav] = useState(0); const [n, setN] = useState(0);
  useEffect(() => { let on = true; loadLexika().then((l) => on && setLex(l), () => on && setLex([])); return () => { on = false; }; }, []);
  useEffect(() => { hosIsmetles(hibak.length); }, []);
  const b = sor[0]; const q = useMemo(() => (lex && b && !b.task ? kerdesbol(b, lex) : null), [lex, b, n]);
  const kesz = (ok) => {
    menet.valasz(ok, b);
    if (ok) setJav((x) => x + 1);
    setSor((l) => (ok ? l.slice(1) : [...l.slice(1), l[0]])); setN((x) => x + 1); felulre();
  };
  useEffect(() => { if (lex && b && !b.task && !q) setSor((l) => l.slice(1)); }, [lex, b, q]);
  const vege = Boolean(lex) && !b;
  useEffect(() => { if (!vege) return; hosJavitva(jav); }, [vege]);
  // válaszonként írja jóvá, így a félbehagyott ismétlés pontja sem vész el
  useEffect(() => { if (!jovairas || !menet.log.length) return; const r = jovair(betolt(menet.ki), menet.log.slice(-1)); ment(menet.ki, r.s); setPont((p) => p + r.pont); }, [menet.log.length]);
  if (!lex) return <p className="muted" role="status">Betöltés…</p>;
  if (!b) return <div className="feedback ok mn-kesz" role="status"><b>{jav ? `Kijavítottad ${jav === 1 ? 'a hibádat' : `mind ${nevelo(jav)} ${jav} hibádat`}! 🌟` : 'Nincs több hiba.'}</b><div className="mt-s">{pont > 0 ? `+${pont} tudáspont: a kijavított hiba duplán számít.` : 'Az elrontott, majd megtudott kérdés duplán számít.'}</div>{onKesz && <button type="button" className="btn btn-primary mt-s" onClick={onKesz}>{vegeCim}</button>}</div>;
  return (
    <section className="mn-ism" aria-label="Célzott ismétlés">
      <p className="mn-hatra"><b>🎯 Csak a hibáid</b> · még {sor.length} kérdés</p>
      {b.task ? <Suspense fallback={<p className="muted">Betöltés…</p>}><FeladatKartya key={`${b.k}-${n}`} b={b} onDone={kesz} /></Suspense> : q && <QCard key={`${b.k}-${n}`} q={q} onDone={kesz} doneLabel={sor.length > 1 ? 'Következő' : 'Eredmény'} />}
    </section>
  );
}

// A menet vége: miért járt pont, mit rontottál el, és egy gomb, amely csak a hibákat gyakoroltatja
export function MenetVege({ menet, onUj, ujCim = 'Új menet', lesson = null, children }) {
  const { p } = useWorld(); const hosNev = ROLES[p.role].name;
  const [e, setE] = useState(null); const zart = useRef(false); const ism = useMenet(menet.jatek); const [gyak, setGyak] = useState(false); const [megvan, setMegvan] = useState(false);
  useEffect(() => { if (zart.current || !menet.log.length) return; zart.current = true; const r = lezar(betolt(menet.ki), menet.jatek, menet.log); ment(menet.ki, r.s); setE(r.e); }, [menet.log.length]);
  const rossz = useMemo(() => [...new Map(menet.log.filter((x) => !x.ok).map((x) => [x.k, x])).values()], [menet.log]);
  const jo = useMemo(() => rossz.filter(gyakorolhato), [rossz]);
  const v = useMemo(() => ertekeles({ jo: menet.log.filter((x) => x.ok).length, n: menet.log.length, jav: menet.log.filter((x) => x.javitott).length, elozo: e?.elozo, hibak: jo.length }), [menet.log, e, jo]);
  useEffect(() => { if (e && !gyak && !megvan) hosVege({ jo: e.jo, n: e.n, elozo: e.elozo, hibak: jo.length }); }, [e, gyak]);
  useEffect(() => () => hosIndul(), []); // új menetnél a hős is újrakezdi
  if (!menet.log.length) return onUj ? <div className="row gap mt"><button type="button" className="btn btn-primary" onClick={onUj}>{ujCim}</button>{children}</div> : null;
  if (gyak) return <section className="mn mn-gyak"><Ismetles hibak={jo} menet={ism} jovairas onKesz={() => { setGyak(false); setMegvan(true); ism.uj(); hosJavitva(jo.length); felulre(); }} vegeCim="Vissza az eredményhez" /></section>;
  return (
    <section className="mn" aria-label="A menet értékelése">
      <div className="ht-vege"><HosAlak /><div className="ht-vege-sz"><h2>{megvan ? 'Mindet kijavítottad!' : v.cim}</h2><p>{megvan ? 'Amit az előbb még nem tudtál, azt most már tudod. Jöhet egy új menet!' : v.mondat}</p></div></div>
      {jo.length > 0 && !megvan && <button type="button" className="btn btn-primary btn-lg mn-gomb" onClick={() => { setGyak(true); felulre(); }}>🎯 Csak a hibáimat gyakorlom ({jo.length})</button>}
      <div className="row gap wrap mt-s">{onUj && <button type="button" className={`btn${jo.length && !megvan ? '' : ' btn-primary'}`} onClick={onUj}>{ujCim}</button>}{megvan && <button type="button" className="btn" onClick={() => { setGyak(true); felulre(); }}>Még egyszer átveszem</button>}{children}</div>
      {e && (
        <div className="mn-pont">
          <h2>Miért kaptál pontot?</h2>
          <table><tbody>
            {e.sorok.map((s) => <tr key={s.cim}><th scope="row">{s.cim}<small>{s.miert}</small></th><td>+{s.pont}</td></tr>)}
            {!e.sorok.length && <tr><th scope="row">Most nem járt pont<small>Gyakorold a hibáidat, a kijavított hiba duplát ér.</small></th><td>0</td></tr>}
          </tbody><tfoot><tr><th scope="row">Tudáspont ebben a menetben<small>Összesen eddig: {e.osszes}</small></th><td>{e.pont}</td></tr></tfoot></table>
          <p className="small muted"><b>{hosNev}, {levelOf(p)}. szint:</b> {menet.xp + ism.xp > 0 ? `+${menet.xp + ism.xp} XP az újonnan megtudott elemekért.` : 'új XP csak eddig nem tudott elemért jár.'}{menet.arany > 0 && ` A fiókhősöd ${menet.arany} 🪙 aranyat kapott.`} Tudáspont a tudásért és a javulásért jár: a gyorsaság és a szerencse nem számít bele.</p>
        </div>
      )}
      <h2 className="mn-hc">{rossz.length ? megvan ? `Ezeket javítottad ki (${rossz.length})` : `Ezeket nézd át (${rossz.length})` : 'Hibátlan menet! 🌟'}</h2>
      {rossz.length > 0 && <ul className="mn-hibak">{rossz.map((x) => (
        <li key={x.k}>{x.ask && <small>{x.ask}</small>}<b>{x.kerdes}</b>
          {x.adott && <span className="mn-rossz">✗ Te: {x.adott}</span>}{x.jo && <span className="mn-jo">✓ Helyes: {x.jo}</span>}
          {x.miert && x.miert !== x.jo && <p>{x.miert}</p>}</li>))}</ul>}
      <p className="mn-lecke"><Link to={lesson?.to || '/tanulok'}>📖 {lesson?.title || 'Leckék és tananyagok'}</Link></p>
    </section>
  );
}
export const pontSzabaly = `Helyes válasz ${PONT.jo} pont, kijavított hiba még ${PONT.javitas}, legalább 80%-os menet ${PONT.pontos}, javulás ${PONT.javulas} pont.`;
