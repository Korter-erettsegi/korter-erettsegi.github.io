// 40 perces osztálymód: /osztalymod a tanár kivetítője, /osztalymod/:kod a diák telefonja. A menetek a játékok gyors menetei
// (Korpörgető, Időzavar, Álarc mögött), közöttük közös hibamegbeszélés és egyéni javító kör. Menetrend: src/games/ora40.js
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BelepoQr, JoinLinkModal, osztalymodLink } from '../JoinLink.jsx';
import { kodUt } from '../games/oraAllapot.js';
import { belep, felejtDiak, inditOra, mentettDiak, mentettOra, useOraDiak, useOraTanar } from '../games/oraElo.js';
import { loadLexikaAll, shuffle } from '../data.js';
import { kerdez } from '../kerdez.js';
import { useAuth } from '../App.jsx';
import { toast } from '../hero.jsx';
import { olvasSzint } from '../vizsgaszint.js';
import { useGameScope } from '../games/ui.jsx';
import { lessonItems, makeQuestion, mask, parseYear } from '../games/pool.js';
import { Ismetles, MenetVege, useMenet } from '../games/Menet.jsx';
import { felulre } from '../games/felulre.js';
import { gyakorolhato, sorsol } from '../games/tudas.js';
import { atlag, cimA, FAZISOK, fazisIdx, fejlodes, jatekA, osszeallit, OSSZPERC } from '../games/ora40.js';
import { KerdesKor } from './GyorsKor.jsx';
import Porgeto from './Porgeto.jsx';
import Idoutazo from './Idoutazo.jsx';
import KiVagyokEn from './KiVagyokEn.jsx';
import { hosIndul } from '../games/hosJel.js';
import './osztalymod.css';

const JATEKOK = { porgeto: Porgeto, idoutazo: Idoutazo, kivagyoken: KiVagyokEn };
const olvas = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const ir = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* nincs tárhely */ } };
const ora = (mp) => `${Math.floor(mp / 60)}:${String(Math.floor(mp % 60)).padStart(2, '0')}`;
const szazalek = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`);

// a beállításból a kérdéskészletek elemei (a telefonok csak azonosítókat kapnak)
function useKeszlet(beall) {
  const [k, setK] = useState(null);
  const jel = beall ? JSON.stringify(beall.szettek) : '';
  useEffect(() => {
    if (!beall) return undefined; let on = true;
    (async () => {
      const lex = (await loadLexikaAll()).filter((i) => i.s === beall.targy); const l = beall.lecke ? (await lessonItems(beall.lecke, beall.leckeSzint))?.items || [] : [];
      const pool = [...l, ...lex.filter((i) => i.l !== 'alt')]; const M = new Map([...lex, ...l].map((i) => [i.id, i]));
      if (on) setK({ pool, M, sz: Object.fromEntries(Object.entries(beall.szettek).map(([n, ids]) => [n, ids.map((id) => M.get(id)).filter(Boolean)])) });
    })().catch((e) => toast(e.message, 'bad'));
    return () => { on = false; };
  }, [jel]);
  return k;
}
// visszaszámláló a tanár gépéről érkező hátralévő időből
function useOra(mp, szunet, jel) {
  const [veg, setVeg] = useState(null); const [most, setMost] = useState(Date.now());
  useEffect(() => { setVeg(mp == null ? null : szunet ? { all: mp } : { t: Date.now() + mp * 1000 }); }, [mp, szunet, jel]);
  useEffect(() => { const t = setInterval(() => setMost(Date.now()), 250); return () => clearInterval(t); }, []);
  return veg == null ? null : veg.all != null ? veg.all : Math.max(0, (veg.t - most) / 1000);
}
function Menet({ f, beall, keszlet, onVege, onLog }) {
  const J = JATEKOK[jatekA(f, beall)];
  const szett = useMemo(() => ({ items: shuffle(keszlet.sz[f.szett]), pool: keszlet.pool, cim: beall.cim, onVege, onLog }), [f.id]);
  return <J key={f.id} szett={szett} />;
}

// ---------- a tanár oldala ----------
export default function OsztalyMod() {
  const [en, setEn] = useState(mentettOra);
  return en ? <Vezeto key={en.kod} en={en} vege={() => setEn(null)} /> : <Nyito onKesz={setEn} />;
}

function Nyito({ onKesz }) {
  const scope = useGameScope(); const nav = useNavigate(); const [kod, setKod] = useState(''); const [b, setB] = useState(false);
  const terv = useMemo(() => (scope.loading ? null : osszeallit(scope.items, shuffle, (i) => (i.e || i.x) && parseYear(i.t) != null)), [scope.items, scope.loading]);
  const indit = async () => {
    setB(true);
    try {
      const s = osszeallit(scope.items, shuffle, (i) => (i.e || i.x) && parseYear(i.t) != null); const ids = Object.fromEntries(Object.entries(s.szettek).map(([k, l]) => [k, l.map((i) => i.id)]));
      const lecke = String(s.szettek.elso[0]?.id).startsWith('L-') ? new URLSearchParams(window.location.hash.split('?')[1] || '').get('lecke') : null;
      onKesz(inditOra({ cim: scope.title, targy: scope.subject, lecke, leckeSzint: olvasSzint(), szettek: ids, idoJatek: s.idoJatek }));
    } catch (e) { toast(e.message, 'bad'); } finally { setB(false); }
  };
  return (
    <div className="container page om">
      <h1>🏫 40 perces osztálymód</h1>
      <p className="lead">Egy teljes tanóra gyors menetekből. A kivetítő vezeti az órát, a diákok a telefonjukon, a saját tempójukban játszanak. A közös hibákat együtt beszélitek meg, a végén pedig látszik, mennyit fejlődtetek.</p>
      <div className="om-ket">
        <section className="panel"><h2>Tanár: óra indítása</h2><p className="small muted">Válaszd ki, miből legyen az óra. Ha semmit nem állítasz, minden korszakból válogatunk.</p>
          {scope.ui}
          <button type="button" className="btn btn-primary btn-lg mt" disabled={b || !terv?.jo} onClick={indit}>{b ? 'Készül…' : '▶ Óra indítása'}</button>
          {terv && !terv.jo && <p className="small">Ebben a körben kevés az elem. Válassz bővebb kört!</p>}</section>
        <section className="panel"><h2>Diák: belépés kóddal</h2><form className="om-kod" onSubmit={(e) => { e.preventDefault(); if (/^\d{5}$/.test(kod)) nav(kodUt(kod)); }}><label htmlFor="om-k">Ötjegyű kód a kivetítőről</label><input id="om-k" className="input" inputMode="numeric" maxLength={5} value={kod} onChange={(e) => setKod(e.target.value.replace(/\D/g, ''))} /><button type="submit" className="btn btn-primary" disabled={kod.length !== 5}>Belépek</button></form></section>
      </div>
      <p><Link className="btn" to="/varfoglalo/osztaly">🏰 Várfoglaló osztálymód: csapatverseny a térképen</Link></p>
      <h2>Az óra menete, {OSSZPERC} perc</h2>
      <Menetrend beall={{ idoJatek: terv?.idoJatek || 'idoutazo' }} />
      <p className="small muted">Telefon nélkül is működik: ilyenkor a menetek a kivetítőn mennek, az osztály közösen válaszol. A diákok QR-kóddal vagy számkóddal lépnek be, regisztráció nélkül, egy becenévvel. Az eredmények csak ezen a gépen vannak, és az óra végén törlődnek.</p>
    </div>
  );
}
function Menetrend({ most = -1, beall, onVal }) {
  let p = 0;
  return <ol className="om-rend">{FAZISOK.map((f, i) => { const k = p; p += f.perc; return <li key={f.id} className={i === most ? 'most' : i < most ? 'kesz' : ''} aria-current={i === most ? 'step' : undefined}><em>{k}–{p}. perc</em><b>{cimA(f, beall)}</b><small>{f.mit}</small>{onVal && i !== most && <button type="button" className="btn btn-sm" onClick={() => onVal(i)}>Ide ugrok</button>}</li>; })}</ol>;
}

function Vezeto({ en, vege }) {
  const { st, el, lep: leptet, kizar, vege: zarOra } = useOraTanar(en); const [auto, setAuto] = useState(true); const [qr, setQr] = useState(false); const [naplo, setNaplo] = useState(() => olvas(`tf-ora-naplo:${en.kod}`) || {});
  const [kivetit, setKivetit] = useState(null); const url = osztalymodLink(en.kod);
  useEffect(() => { felulre(); }, []); // a QR-kód azonnal teljes egészében látszódjon
  const keszlet = useKeszlet(st?.beall); const f = st && st.fazis >= 0 ? FAZISOK[st.fazis] : null; const mp = useOra(st?.mp, st?.szunet, st?.fazis);
  const lep = (i, m = FAZISOK[i]?.perc * 60, szunet = false) => { if (i !== st.fazis) { setKivetit(null); felulre(); } leptet(i, m, szunet); };
  // ha letelt az idő, magától továbblép (kikapcsolható); az utolsó szakasznál megáll
  useEffect(() => { if (auto && f && !st.szunet && mp === 0 && st.fazis < FAZISOK.length - 1) lep(st.fazis + 1); }, [mp, auto]);
  const bezar = async () => { if (!(await kerdez('Az óra lezárul, a becenevek és az eredmények törlődnek.', { cim: 'Befejezed az órát?', igen: 'Befejezem', nem: 'Maradok' }))) return; await zarOra(); ir(`tf-ora-naplo:${en.kod}`, null); vege(); };
  const beall = st.beall; const diak = st.diakok; const itt = diak.filter((d) => d.itt).length; const eltelt = FAZISOK.slice(0, Math.max(0, st.fazis)).reduce((x, y) => x + y.perc * 60, 0) + (f ? f.perc * 60 - Math.min(f.perc * 60, mp ?? 0) : 0);
  const helyi = (log) => { const n = { ...naplo, [f.id]: log }; setNaplo(n); ir(`tf-ora-naplo:${en.kod}`, n); };
  const kivet = kivetit ?? diak.length === 0; // telefon nélkül a menet a kivetítőn megy
  const hibakA = (honnan) => { const n = new Map(); for (const h of st.hibak) if (honnan.includes(FAZISOK[h.f]?.id)) n.set(h.k, (n.get(h.k) || 0) + h.n); for (const id of honnan) for (const x of naplo[id] || []) if (!x.ok && x.item) n.set(x.item.id, (n.get(x.item.id) || 0) + 1); return [...n].sort((x, y) => y[1] - x[1]).map(([id, db]) => ({ i: keszlet?.M.get(id), db })).filter((x) => x.i).slice(0, 5); };
  const kesz = st.menetek.filter((m) => m.f === st.fazis);
  return (
    <div className="container page om om-host">
      <div className="om-fej">
        <div><p className="om-kis">40 perces osztálymód · {beall.cim}</p><h1>{f ? cimA(f, beall) : 'Csatlakozzatok!'}</h1></div>
        {f && <div className={`om-ora${mp < 30 && !st.szunet ? ' fogy' : ''}`} role="timer" aria-label="A szakaszból hátralévő idő">{ora(mp ?? 0)}</div>}
      </div>
      {f && <div className="om-sav" role="progressbar" aria-valuemin={0} aria-valuemax={OSSZPERC} aria-valuenow={Math.floor(eltelt / 60)} aria-label="Az óra menete"><i style={{ width: `${Math.min(100, (eltelt / (OSSZPERC * 60)) * 100)}%` }} /><span>{Math.floor(eltelt / 60)}. perc / {OSSZPERC}</span></div>}
      {f && <div className="row gap wrap om-vez">
        <button type="button" className="btn" disabled={st.fazis === 0} onClick={() => lep(st.fazis - 1)}>◀ Előző</button>
        <button type="button" className="btn" onClick={() => lep(st.fazis, mp ?? 0, !st.szunet)}>{st.szunet ? '▶ Folytatás' : '⏸ Szünet'}</button>
        <button type="button" className="btn" onClick={() => lep(st.fazis, Math.min(3600, (mp ?? 0) + 60), st.szunet)}>+1 perc</button>
        {st.fazis < FAZISOK.length - 1 && <button type="button" className="btn btn-primary" onClick={() => lep(st.fazis + 1)}>Következő szakasz ▶</button>}
        <label className="check"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Magától lép tovább</label>
        <button type="button" className="btn" onClick={() => setQr(true)}>📱 Belépés QR-kóddal: <b>{en.kod}</b></button><span className="muted">{itt} telefon</span></div>}
      {qr && <JoinLinkModal title={`Belépés az órára, kód: ${en.kod}`} url={url} note="Aki később érkezik, most is beléphet. Olvassa be a telefon kamerájával, majd írjon be egy becenevet." onClose={() => setQr(false)} />}
      {!el && <p className="notice" role="status">Kapcsolódás a telefonokhoz… Kivetítve addig is játszhattok.</p>}

      {!f && <div className="om-lobbi"><BelepoQr url={url} /><div><p className="om-lepes"><b>1.</b> Olvassátok be a QR-kódot a telefon kamerájával. <b>2.</b> Írjatok be egy becenevet. Kész!</p><p>Kamera nélkül: KorTér, <b>Játékok, 40 perces osztálymód</b>, és ez a kód:</p><p className="om-nagykod" aria-label={`Kód: ${en.kod}`}>{en.kod}</p>
        <button type="button" className="btn btn-primary btn-lg" disabled={!keszlet} onClick={() => lep(0)}>▶ Kezdődhet az óra{diak.length ? ` (${diak.length} diák)` : ''}</button>{!diak.length && <p className="small muted">Telefon nélkül is indítható: a menetek ilyenkor a kivetítőn mennek.</p>}</div></div>}
      {!f && diak.length > 0 && <div className="om-nevek">{diak.map((d) => <span key={d.id}>{d.nev}<button type="button" aria-label={`${d.nev} eltávolítása`} onClick={() => kizar(d.id)}>✕</button></span>)}</div>}

      {f?.fajta === 'kozos0' && <section className="panel om-nagy"><ol><li>Három rövid menet jön, mindenki a saját telefonján játszik.</li><li><b>Nem a gyorsaság számít.</b> Pont a jó válaszért, a kijavított hibáért és a fejlődésért jár.</li><li>A hibákat nem osztályozzuk: közösen megbeszéljük, aztán mindenki kijavítja a sajátját.</li></ol><p className="om-kerdes">Mi jut eszetekbe elsőként erről: {beall.cim}? Mondjatok három dolgot!</p></section>}
      {f?.fajta === 'menet' && keszlet && (kivet
        ? <div className="om-kivetit"><p className="muted">Kivetített menet: az osztály közösen válaszol. {diak.length > 0 && <button type="button" className="btn btn-sm" onClick={() => setKivetit(false)}>Vissza a telefonokhoz</button>}</p><Menet f={f} beall={beall} keszlet={keszlet} onVege={helyi} onLog={helyi} /></div>
        : <section className="panel om-nagy"><p>{f.mit}</p><p className="om-szam">{kesz.length} / {diak.length}<small>diák fejezte be</small></p><div className="om-nevek">{diak.map((d) => <span key={d.id} className={kesz.some((m) => m.d === d.id) ? 'ok' : ''}>{kesz.some((m) => m.d === d.id) ? '✓ ' : ''}{d.nev}</span>)}</div>{kesz.length > 0 && kesz.length >= itt && <p><b>Mindenki kész, mehettek tovább!</b></p>}<button type="button" className="btn btn-sm" onClick={() => setKivetit(true)}>Inkább kivetítve játsszuk</button></section>)}
      {f?.fajta === 'kozos' && keszlet && <Kozos key={f.id} l={hibakA(f.honnan)} tartalek={f.honnan.flatMap((id) => keszlet.sz[FAZISOK[fazisIdx(id)].szett]).slice(0, 4)} />}
      {f?.fajta === 'javito' && keszlet && (diak.length ? <section className="panel om-nagy"><p>Mindenki a saját hibáit gyakorolja a telefonján. Aki kész, új kérdéseket kap.</p><p className="om-szam">{kesz.length} / {diak.length}<small>diák javította ki a hibáit</small></p></section> : <KozosJavito log={Object.values(naplo).flat()} />)}
      {f?.fajta === 'zaras' && <Zaras st={st} naplo={naplo} onVege={bezar} />}

      <details className="mt om-reszlet"><summary>Az óra menetrendje</summary><Menetrend most={st.fazis} beall={beall} onVal={lep} /></details>
      {f?.fajta !== 'zaras' && <p className="mt"><button type="button" className="btn btn-ghost" onClick={bezar}>Óra befejezése</button></p>}
    </div>
  );
}

// a leggyakoribb hibák egyenként: előbb a kérdés, aztán a válasz
function Kozos({ l, tartalek }) {
  const [lista] = useState(() => (l.length ? l : shuffle(tartalek).map((i) => ({ i, db: 0 })))); const [nyitva, setNyitva] = useState([]);
  return (
    <section className="om-kozos"><p>{l.length ? 'Ezek voltak a legnehezebbek. Kérdezz rá az osztályban, aztán mutasd meg a választ!' : 'Nem volt közös hiba. Ismétlésként ezeket nézzétek át:'}</p>
      {lista.map(({ i, db }, k) => <article key={i.id} className="panel"><div><small>{db > 0 ? `${db} hibás válasz` : 'Ismétlés'}</small><h2>{i.c === 'évszám' ? `Mikor történt? ${i.e || i.x}` : mask(i.x, i.t).replace(/▒▒▒/g, '…')}</h2>{nyitva.includes(k) && <p className="om-valasz"><b>{i.t}</b>{i.c === 'évszám' && i.x !== i.e ? ` ${i.x}` : ''}</p>}</div>{!nyitva.includes(k) && <button type="button" className="btn btn-primary" onClick={() => setNyitva([...nyitva, k])}>Mutasd a választ</button>}</article>)}
    </section>
  );
}
function KozosJavito({ log }) {
  const menet = useMenet('osztalymod'); const [h] = useState(() => [...new Map(log.filter((x) => !x.ok && gyakorolhato(x)).map((x) => [x.k, x])).values()].slice(0, 10));
  return h.length ? <Ismetles hibak={h} menet={menet} /> : <section className="panel om-nagy"><p>Eddig nem volt hiba. Kérdezzetek egymástól: mindenki mondjon egy fogalmat, a párja magyarázza el!</p></section>;
}
function Zaras({ st, naplo, onVege }) {
  const fe = fejlodes(st.menetek); const nev = new Map(st.diakok.map((d) => [d.id, d.nev])); const hely = (id) => { const l = naplo[id]; return l?.length ? l.filter((x) => x.ok).length / l.length : null; };
  const e = fe.n ? fe.elotte : hely('felmero') ?? atlag(st.menetek, fazisIdx('felmero')); const u = fe.n ? fe.utana : hely('zaro') ?? atlag(st.menetek, fazisIdx('zaro')); const l = fe.l.filter((x) => x.k > 0 && nev.has(x.d)).slice(0, 3);
  return (
    <section className="panel om-nagy"><h2>Az osztály fejlődése</h2>
      <div className="om-fejl"><div><small>1. menet</small><b>{szazalek(e)}</b></div><span aria-hidden="true">→</span><div><small>Záró menet</small><b>{szazalek(u)}</b></div></div>
      {fe.n > 0 && <p><b>{fe.javult} diák</b> tudott többet a záró menetben, mint az elsőben.</p>}
      {l.length > 0 && <p>🌟 A legtöbbet fejlődtek: <b>{l.map((x) => nev.get(x.d)).join(', ')}</b></p>}
      <p className="om-kerdes">Kilépőkérdés: melyik fogalmat tudod most jobban, mint az óra elején? Mondd el egy mondatban!</p>
      <button type="button" className="btn btn-primary" onClick={onVege}>Óra befejezése</button></section>
  );
}

// ---------- a diák oldala ----------
export function OsztalyModDiak() {
  const { kod } = useParams(); const [en, setEn] = useState(() => mentettDiak(kod)); const uj = () => { felejtDiak(); ir('tf-ora-sajat', null); setEn(null); };
  if (!/^\d{5}$/.test(kod)) return <div className="container page om"><h1>Hibás kód</h1><p>Az óra kódja öt számjegy.</p><Link className="btn btn-primary" to="/osztalymod">Kód beírása</Link></div>;
  return en ? <Diak key={en.pid} kod={kod} en={en} ki={uj} /> : <Belepo key={kod} kod={kod} onKesz={(x) => { ir('tf-ora-sajat', null); setEn(x); }} />;
}
function Belepo({ kod, onKesz }) {
  // a korábbi becenév (vagy a belépett diáké) előre ki van töltve, így a beolvasás után egy koppintás a belépés
  const { student } = useAuth(); const [nev, setNev] = useState(() => olvas('tf-becenev') || student?.nickname || ''); const [err, setErr] = useState(''); const [b, setB] = useState(false);
  const be = async (e) => { e.preventDefault(); setB(true); setErr(''); try { const x = await belep(kod, nev); ir('tf-becenev', x.nev); onKesz(x); } catch (x) { setErr(x.message); } finally { setB(false); } };
  return <div className="container page om"><h1>Belépés az órára</h1><p>Kód: <b>{kod}</b></p><form className="om-kod" onSubmit={be}><label htmlFor="om-n">Becenév</label><input id="om-n" className="input" maxLength={18} autoComplete="off" autoFocus enterKeyHint="go" value={nev} onChange={(e) => setNev(e.target.value)} /><p className="small muted">A kivetítőn látszik, ezért ne a teljes neved írd be!</p><button type="submit" className="btn btn-primary btn-lg" disabled={b || !nev.trim()}>{b ? 'Belépés…' : 'Belépek'}</button></form>{err && <p className="notice error" role="alert">{err}</p>}<p className="mt"><Link to="/osztalymod">Másik kódot írok be</Link></p></div>;
}
function Diak({ kod, en, ki }) {
  const { st, net, bead: bekuld } = useOraDiak(en); const [sajat, setSajat] = useState(() => { const x = olvas('tf-ora-sajat'); return x?.token === en.pid ? x.log : {}; });
  const logok = useRef({}); const beadva = useRef(new Set());
  const keszlet = useKeszlet(st?.beall); const fi = st?.fazis ?? -1; const f = fi >= 0 ? FAZISOK[fi] : null; const mp = useOra(st?.mp, st?.szunet, fi);
  const bead = useCallback((i, log) => {
    if (!log?.length || beadva.current.has(i)) return; beadva.current.add(i);
    setSajat((s) => { const n = { ...s, [i]: log }; ir('tf-ora-sajat', { token: en.pid, log: n }); return n; });
bekuld(i, { jo: log.filter((x) => x.ok).length, ossz: log.length, hibak: [...new Set(log.filter((x) => !x.ok && x.item).map((x) => String(x.item.id)))] });
  }, [bekuld, en.pid]);
  // ha a tanár továbblép, a félbemaradt menet eddigi válaszai is beérkeznek
  const elozo = useRef(fi);
  useEffect(() => { const e = elozo.current; if (e !== fi) { if (logok.current[e]) bead(e, logok.current[e]); elozo.current = fi; felulre(); } }, [fi, bead]);
  // a hős minden szakaszban azt mondja, ami éppen a dolgod (a javító körben az ismétlés maga szól)
  useEffect(() => { if (f?.fajta !== 'javito') hosIndul(!f ? 'Mindjárt kezdünk!' : f.fajta === 'menet' ? 'Nyugodtan, nem a gyorsaság számít!' : f.fajta === 'zaras' ? 'Jó munka volt! Nézd, hol tartasz.' : 'Most a kivetítőt figyeld!'); }, [fi, Boolean(keszlet)]);
  if (st?.nincs || st?.kizarva) return <div className="container page om"><h1>{st.nincs ? 'Az óra véget ért' : 'Kikerültél az óráról'}</h1><p>{st.nincs ? 'Köszönjük a munkádat! A hibáidat később is gyakorolhatod.' : 'A tanárod eltávolította ezt a becenevet. Beléphetsz egy másikkal.'}</p>{st.nincs ? <Link className="btn btn-primary" to="/gyors/hibaim">🎯 Hibáim</Link> : <button type="button" className="btn btn-primary" onClick={ki}>Új belépés</button>}</div>;
  if (!st || !keszlet) return <div className="container page"><p className="muted">{net ? 'Nincs kapcsolat. Újrapróbáljuk…' : 'Csatlakozás…'}</p></div>;
  const hibaim = [...new Map(Object.values(sajat).flat().map((x) => [x.k, x])).values()].filter((x) => !x.ok && gyakorolhato(x));
  const volt = st.menetek.find((m) => m.f === fi);
  return (
    <div className="om om-diak">
      <div className="om-csik"><b>{f ? cimA(f, st.beall) : 'Várakozás'}</b><span>{net ? '📴 nincs kapcsolat' : f && mp != null ? `${st.szunet ? '⏸ ' : ''}${ora(mp)}` : st.nev}</span></div>
      {f?.fajta === 'menet' && (volt && !logok.current[fi] ? <Varj cim="Ezt a menetet már beadtad" szoveg={`${volt.jo} / ${volt.ossz} helyes. Várd meg a következő szakaszt!`} /> : <Menet key={f.id} f={f} beall={st.beall} keszlet={keszlet} onLog={(l) => { logok.current[fi] = l; }} onVege={(l) => bead(fi, l)} />)}
      {f?.fajta === 'javito' && <Javito key="jav" hibaim={hibaim} keszlet={keszlet} onKesz={(l) => bead(fi, l)} />}
      {(!f || f.fajta === 'kozos0' || f.fajta === 'kozos') && <Varj cim={f ? 'Nézd a kivetítőt!' : `Bent vagy, ${st.nev}!`} szoveg={f ? f.mit : 'Az óra a tanárod jelére indul.'} />}
      {f?.fajta === 'zaras' && <SajatZaras st={st} hibaim={hibaim} />}
    </div>
  );
}
const Varj = ({ cim, szoveg }) => <div className="container page om-varj"><h1>{cim}</h1><p className="lead">{szoveg}</p></div>;
function Javito({ hibaim, keszlet, onKesz }) {
  const menet = useMenet('osztalymod'); const extra = useMenet('osztalymod'); const [h] = useState(hibaim); const [kesz, setKesz] = useState(!hibaim.length); const [k, setK] = useState(null); const [vege, setVege] = useState(false);
  const uj = () => { const tk = new Set(Object.values(keszlet.sz).flat().map((i) => i.tk)); extra.uj(); setVege(false); setK({ id: Date.now(), l: sorsol(keszlet.pool.filter((i) => tk.has(i.tk)), 10, { q: {} }, shuffle).map((i) => makeQuestion(i, keszlet.pool)).filter(Boolean).slice(0, 6) }); };
  return <div className="container page narrow">{!kesz ? <Ismetles hibak={h} menet={menet} jovairas vegeCim="Új kérdéseket kérek" onKesz={() => { setKesz(true); onKesz(menet.log); uj(); }} />
    : k && !vege ? <KerdesKor key={k.id} kerdesek={k.l} menet={extra} fej="Mesterkör" onKesz={() => setVege(true)} />
      : <><h1 className="mn-cim">{h.length ? 'Kijavítottad a hibáidat! 🌟' : 'Eddig nincs hibád! 🌟'}</h1>{vege ? <MenetVege key={k.id} menet={extra} onUj={uj} ujCim="Még egy mesterkör" /> : <button type="button" className="btn btn-primary btn-lg" onClick={uj}>Mesterkör: 6 új kérdés</button>}</>}</div>;
}
function SajatZaras({ st, hibaim }) {
  const m = (id) => st.menetek.find((x) => x.f === fazisIdx(id)); const a = m('felmero'); const b = m('zaro'); const d = a?.ossz && b?.ossz ? b.jo / b.ossz - a.jo / a.ossz : null;
  return <div className="container page om-varj"><h1>{d == null ? 'Vége az órának! 🏁' : d > 0 ? 'Fejlődtél! 🌟' : d === 0 ? 'Tartottad a szinted! 👏' : 'Gyakorolj még egy kicsit! 💪'}</h1><div className="om-fejl"><div><small>1. menet</small><b>{a ? `${a.jo}/${a.ossz}` : '–'}</b></div><span aria-hidden="true">→</span><div><small>Záró menet</small><b>{b ? `${b.jo}/${b.ossz}` : '–'}</b></div></div>{hibaim.length > 0 && <p>Maradt {hibaim.length} kérdés, amelyet érdemes otthon gyakorolni.</p>}<Link className="btn btn-primary btn-lg" to="/gyors/hibaim">🎯 Hibáim gyakorlása</Link></div>;
}
