// Várfoglaló osztálymód: /varfoglalo/osztaly a kivetítő (térkép, ranglista, QR-kód), /varfoglalo/osztaly/:kod a diák telefonja.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { loadLexika, shuffle } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useAuth } from '../App.jsx';
import { kerdez } from '../kerdez.js';
import { BelepoQr, JoinLinkModal, varfoglaloLink } from '../JoinLink.jsx';
import { alapSzint } from '../games/ui.jsx';
import { MenetVege, useMenet } from '../games/Menet.jsx';
import { kerdesBej, leiras } from '../games/tudas.js';
import { ir, olvas } from '../games/elo.js';
import { kodUt, ujKod } from '../games/oraAllapot.js';
import { hosUzen } from '../games/hosJel.js';
import { felulre } from '../games/felulre.js';
import Terkep, { Allapot, Jel, TERKEPEK, useTerkep } from './Terkep.jsx';
import { keszlet, pakli } from './kerdes.js';
import { celok, el, HAZAK, ove, rangsor, regiok, terulet, ujJatek } from './szabaly.js';
import { hatra, HOSSZAK, indul, itt, keszen, lep, szunet, szavazatok } from './osztaly.js';
import { csatlakozik, felejtKatona, mentettHadjarat, mentettKatona, mentHadjarat, useKivetito, useTelefon } from './varElo.js';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { korJel } from '../kerdesKor.js';
import { Allas, Fejlec, hir, KOR_MIN, KORSZAKOK, Szabalyok } from './Varfoglalo.jsx';
import '../pages/osztalymod.css';
import './varfoglalo.css';

const perc = (mp) => `${Math.floor(mp / 60)}:${String(Math.floor(mp % 60)).padStart(2, '0')}`;
const FAZ = { cel: 'Válasszatok célpontot!', kerdes: 'Válaszoljatok!', eredmeny: 'A csata eredménye' };
const szaz = (x) => (x == null ? 'nem válaszolt' : `${Math.round(x * 100)}%`);
const useMost = () => { const [m, setM] = useState(Date.now()); useEffect(() => { const t = setInterval(() => setM(Date.now()), 300); return () => clearInterval(t); }, []); return m; };

// ---------- kivetítő ----------
export default function Osztaly() {
  const [A, setA] = useState(mentettHadjarat); const M = useTerkep(A?.terkep || 'magyar');
  if (!A) return <Nyito onKesz={(x) => { mentHadjarat(x); setA(x); }} />;
  return M ? <Vezet key={A.kod} M={M} kezdo={A} vege={() => setA(null)} /> : <div className="container page"><p className="muted">A térkép betöltése…</p></div>;
}
function Nyito({ onKesz }) {
  const nav = useNavigate(); const [b, setB] = useState({ terkep: 'magyar', cs: 4, korok: 12, gond: 35, tk: '' }); const M = useTerkep(b.terkep); const [kod, setKod] = useState(''); const mod = (x) => setB({ ...b, ...x });
  const k = useKor(); const lexN = useAsync(loadLexika, []); const bank = useMemo(() => keszlet(lexN.data || [], 'magyar', alapSzint(), '', () => true), [lexN.data]); const kevesKor = k.mas && bank.filter(k.szuro).length < Math.max(KOR_MIN, b.korok); // körönként egy kérdés kell
  const indit = () => onKesz({ kod: ujKod(true), kezdve: Date.now(), terkep: b.terkep, tk: b.tk, idk: k.mas ? bank.filter(k.szuro).map((i) => i.id) : null, kor: korJel(k.kor), szint: alapSzint(), S: ujJatek(M, HAZAK.slice(0, b.cs).map(([nev, jel, szin]) => ({ nev, jel, szin, tip: 'ember', lv: 2 })), b.korok), mp: { cel: 20, kerdes: b.gond, eredmeny: 14 }, faz: 'lobbi', vege: null, maradt: null, diak: {}, ban: [], szav: {}, val: {}, k: null, hirek: [], volt: [] });
  return (
    <div className="container page vf">
      <Fejlec><div><h1>Várfoglaló osztálymód</h1><p className="lead">Csapatok hódítanak a kivetített térképen. Mindenki a telefonján szavaz a célpontról és válaszol, a csapat tudása dönti el az ostromot.</p></div></Fejlec>
      <div className="vf-ket mt"><section className="panel"><h2>Tanár: új hadjárat</h2>
        <label className="field-label">Térkép</label><div className="seg wrap">{TERKEPEK.map(([id, n]) => <button key={id} type="button" className={b.terkep === id ? 'on' : ''} onClick={() => mod({ terkep: id })}>{n}</button>)}</div>
        <label className="field-label">Csapatok száma</label><div className="seg wrap">{[2, 3, 4, 5, 6, 7, 8].map((n) => <button key={n} type="button" className={b.cs === n ? 'on' : ''} onClick={() => mod({ cs: n })}>{n}</button>)}</div><p className="small muted">Ha legfeljebb nyolcan vagytok, annyi csapatot válassz, ahányan játszotok: így mindenki a saját birodalmát vezeti. Az üres csapatot a gép irányítja.</p>
        <label className="field-label">Hossz</label><div className="seg wrap">{HOSSZAK.map(([k, p]) => <button key={k} type="button" className={b.korok === k ? 'on' : ''} onClick={() => mod({ korok: k })}>{k} kör, {p}</button>)}</div>
        <label className="field-label">Gondolkodási idő kérdésenként</label><div className="seg wrap">{[25, 35, 50].map((k) => <button key={k} type="button" className={b.gond === k ? 'on' : ''} onClick={() => mod({ gond: k })}>{k} mp</button>)}</div>
        <KorValaszto k={k} targy="tortenelem" elemek={bank} min={Math.max(KOR_MIN, b.korok)} tema={<><label className="kv-cimke" htmlFor="vo-tk">Korszak</label><select id="vo-tk" className="input" value={b.tk} onChange={(e) => mod({ tk: e.target.value })}><option value="">A térképhez illő témák</option>{KORSZAKOK.map((t) => <option key={t} value={t}>{t}</option>)}</select></>} />
        <button type="button" className="btn btn-primary btn-lg mt" disabled={!M || kevesKor} onClick={indit}>🏰 Csatlakozás megnyitása</button></section>
        <section className="panel"><h2>Diák: belépés kóddal</h2><form className="om-kod" onSubmit={(e) => { e.preventDefault(); if (/^\d{5}$/.test(kod)) nav(kodUt(kod)); }}><label htmlFor="vo-k">Ötjegyű kód a kivetítőről</label><input id="vo-k" className="input" inputMode="numeric" maxLength={5} value={kod} onChange={(e) => setKod(e.target.value.replace(/\D/g, ''))} /><button type="submit" className="btn btn-primary" disabled={kod.length !== 5}>Belépek</button></form><p className="small muted mt">Telefonok nélkül is játszhattok: a <Link to="/varfoglalo">Várfoglaló oldalán</Link> 2–4 csapat felváltva játszik egy gépnél, kivetítve.</p></section></div>
      <Szabalyok /><p className="small muted">A diákok egy becenevet írnak be. A játék adatai csak ezen a gépen vannak, és a hadjárat lezárásakor törlődnek.</p>
    </div>
  );
}
function Vezet({ M, kezdo, vege }) {
  const { A, R, elo, all, zarol } = useKivetito(M, kezdo); const most = useMost(); const lex = useAsync(loadLexika, []); const [qr, setQr] = useState(false); const [auto, setAuto] = useState(true); const { S } = A; const mp = hatra(A, most); const all_ = A.vege == null && A.maradt != null;
  const P = useMemo(() => { if (!lex.data) return null; const volt = new Set(R.current.volt); return pakli(keszlet(lex.data, A.terkep, A.szint, A.tk, A.idk ? (i) => A.idk.includes(i.id) : null).filter((i) => !volt.has(i.id)), lex.data.filter((i) => i.s === 'tortenelem'), { q: {} }, 60); }, [lex.data]);
  const l = itt(A, null, most); const tagok = (p) => Object.entries(A.diak).filter(([, x]) => x.cs === p); const url = varfoglaloLink(A.kod);
  const kov = () => { const a = R.current; const k = a.faz === 'cel' ? P.kov() : null; const u = lep(M, a, k); all(k ? { ...u, volt: [...u.volt, k.item.id] } : u); felulre(); };
  useEffect(() => { felulre(); }, []);
  // letelt az idő, vagy mindenki kész: magától lép tovább
  const kesz = keszen(A, most); useEffect(() => { if (P && !all_ && ['cel', 'kerdes', 'eredmeny'].includes(A.faz) && ((mp === 0 && auto) || (mp === 0 && A.faz !== 'eredmeny') || kesz)) { const t = setTimeout(kov, kesz ? 700 : 0); return () => clearTimeout(t); } return undefined; }, [mp === 0, kesz, A.faz, all_, auto, P]);
  const bezar = async () => { if (A.faz !== 'vege' && !(await kerdez('A hadjárat lezárul, a becenevek és az eredmények törlődnek.', { cim: 'Befejezed a játékot?', igen: 'Befejezem', nem: 'Maradok' }))) return; await zarol(); vege(); };
  const modal = qr && <JoinLinkModal title={`Belépés a hadjáratba, kód: ${A.kod}`} url={url} note="Aki később érkezik, a legkisebb csapatba kerül. Olvassa be a telefon kamerájával, majd írjon be egy becenevet." onClose={() => setQr(false)} />;
  const nevek = (p, x) => <span key={p}>{x.nev}{A.faz === 'lobbi' && <button type="button" aria-label={`${x.nev} eltávolítása`} onClick={() => { const { [p]: _, ...diak } = A.diak; all({ ...A, diak, ban: [...A.ban, p] }); }}>✕</button>}</span>;
  if (A.faz === 'lobbi') return (
    <div className="container page om vf vf-host"><p className="om-kis">Várfoglaló · {M.name} · {S.korok} kör</p><h1>Csatlakozzatok!</h1>{!elo && <p className="notice" role="status">Kapcsolódás a telefonokhoz…</p>}
      <div className="om-lobbi"><BelepoQr url={url} /><div><p className="om-lepes"><b>1.</b> Olvassátok be a QR-kódot a telefon kamerájával. <b>2.</b> Írjatok be egy becenevet. Kész!</p><p>Kamera nélkül: KorTér, <b>Játékok, Várfoglaló, Osztálymód</b>, és ez a kód:</p><p className="om-nagykod" aria-label={`Kód: ${A.kod}`}>{A.kod}</p>
        <button type="button" className="btn btn-primary btn-lg" disabled={!P || !Object.keys(A.diak).length} onClick={() => { all(indul(R.current)); felulre(); }}>⚔️ Indul a hadjárat ({Object.keys(A.diak).length} játékos)</button></div></div>
      <div className="vf-csapatok">{S.jat.map((j, p) => <section key={p} style={{ '--c': j.szin }}><h2><Jel j={j.jel} /> {j.nev}</h2><div className="om-nevek">{tagok(p).map(([q, x]) => nevek(q, x))}{!tagok(p).length && <small>Ha üres marad, a gép vezeti.</small>}</div></section>)}</div>
      <p className="mt"><button type="button" className="btn btn-ghost" onClick={bezar}>Játék befejezése</button></p></div>);
  if (A.faz === 'vege') { const L = rangsor(M, S); const J = Object.values(A.diak).filter((x) => x.ossz >= 3).sort((a, b) => b.jo / b.ossz - a.jo / a.ossz || b.jo - a.jo).slice(0, 3); return (
    <div className="container page vf vf-host"><Allapot nagy mi="gyozelem" /><h1><Jel j={L[0].jel} /> Győztek: {L[0].nev}!</h1><p className="lead">{L[0].db} terület, {L[0].pont} pont.{regiok(M, S, L[0].p).length > 0 && ` Teljes régió: ${regiok(M, S, L[0].p).map((z) => M.zones[z].name).join(', ')}.`}</p>
      <div className="vf-tabla"><Terkep M={M} S={S} /><div className="vf-also"><Allas M={M} S={S} />{J.length > 0 && <section className="panel"><h2>A legbiztosabb tudás</h2><ol>{J.map((x) => <li key={x.nev}><b>{x.nev}</b> <Jel j={S.jat[x.cs].jel} /> {x.jo} / {x.ossz} helyes</li>)}</ol></section>}<p className="om-kerdes">Beszéljétek meg: melyik kérdés volt a legnehezebb, és miért?</p><button type="button" className="btn btn-primary btn-lg" onClick={bezar}>Játék lezárása</button></div></div></div>); }
  const cels = A.faz === 'cel' ? S.jat.map((_, p) => Object.entries(szavazatok(A, p)).sort((a, b) => b[1] - a[1])[0]?.[0]) : []; const val = Object.keys(A.val).length;
  return (
    <div className="container page vf vf-host">
      <div className="om-fej"><div><p className="om-kis">Várfoglaló · {Math.min(S.kor - (A.faz === 'eredmeny' ? 1 : 0), S.korok)}. kör / {S.korok}</p><h1>{FAZ[A.faz]}</h1></div><div className={`om-ora${mp < 6 && !all_ ? ' fogy' : ''}`} role="timer">{perc(mp ?? 0)}</div></div>
      <div className="row gap wrap om-vez"><button type="button" className="btn" onClick={() => all(szunet(A, !all_))}>{all_ ? '▶ Folytatás' : '⏸ Szünet'}</button><button type="button" className="btn btn-primary" onClick={kov}>Tovább ▶</button><label className="check"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Az eredmény után magától lép</label><button type="button" className="btn" onClick={() => setQr(true)}>📱 QR-kód: <b>{A.kod}</b></button><span className="muted">{l.length} telefon</span><button type="button" className="btn btn-ghost" onClick={bezar}>Befejezés</button></div>
      {modal}
      <div className={`vf-tabla${A.faz === 'cel' ? '' : ' fele'}`}>
        {A.faz === 'cel' ? <Terkep M={M} S={S} /> : <div className="vf-also">{A.k && <section className="vf-nagyk"><small>{A.k.ask}</small><h2 className={A.k.promptIsLong ? 'hosszu' : ''}>{A.k.prompt}</h2><ol>{A.k.options.map((o) => <li key={o} className={A.faz === 'eredmeny' ? (o === A.k.correct ? 'jo' : 'dim') : ''}>{o}{A.faz === 'eredmeny' && o === A.k.correct ? ' ✓' : ''}</li>)}</ol>{A.faz === 'eredmeny' ? <p>{leiras(A.k.item)}</p> : <p><b>{val} / {l.length}</b> válasz érkezett</p>}</section>}
          {A.faz === 'eredmeny' && <ul className="vf-hirek">{A.hirek.map((h, i) => <li key={i} style={{ '--c': S.jat[h.p].szin }}><Jel j={S.jat[h.p].jel} /> {hir(M, S, h)} <small>{szaz(A.arany[h.p])} helyes{h.vedett ? `, de a védők (${szaz(h.rq)}) állták` : ''}</small></li>)}</ul>}</div>}
        <div className="vf-also">{A.faz === 'cel' ? <ul className="vf-hirek">{S.jat.map((j, p) => el(S, p) && <li key={p} style={{ '--c': j.szin }}><Jel j={j.jel} /> <b>{j.nev}</b> {j.tip === 'gep' ? 'gépi csapat' : cels[p] ? `célpont: ${terulet(M, cels[p]).name}` : 'még tanakodnak…'}</li>)}</ul> : <Terkep M={M} S={S} villan={A.faz === 'eredmeny' ? A.hirek.find((h) => h.mi === 'foglalt')?.cel : null} />}
          <Allas M={M} S={S} /></div>
      </div>
    </div>
  );
}

// ---------- telefon ----------
export function OsztalyDiak() {
  const { kod } = useParams(); const [en, setEn] = useState(() => mentettKatona(kod));
  if (!/^\d{5}$/.test(kod)) return <div className="container page"><h1>Hibás kód</h1><p>A játék kódja öt számjegy.</p><Link className="btn btn-primary" to="/varfoglalo/osztaly">Kód beírása</Link></div>;
  return en ? <Katona key={en.pid} en={en} ujra={() => { felejtKatona(); setEn(null); }} /> : <Belepo kod={kod} onKesz={setEn} />;
}
function Belepo({ kod, onKesz }) {
  const { student } = useAuth(); const [nev, setNev] = useState(() => olvas('tf-becenev') || student?.nickname || ''); const [err, setErr] = useState(''); const [b, setB] = useState(false);
  const be = async (e) => { e.preventDefault(); setB(true); setErr(''); try { const x = await csatlakozik(kod, nev); ir('tf-becenev', x.nev); onKesz(x); } catch (x) { setErr(x.message); setB(false); } };
  return <div className="container page om vf"><Fejlec><div><h1>Belépés a hadjáratba</h1><p>Kód: <b>{kod}</b></p></div></Fejlec><form className="om-kod mt" onSubmit={be}><label htmlFor="vb-n">Becenév</label><input id="vb-n" className="input" maxLength={18} autoComplete="off" autoFocus enterKeyHint="go" value={nev} onChange={(e) => setNev(e.target.value)} /><p className="small muted">A kivetítőn látszik, ezért ne a teljes neved írd be!</p><button type="submit" className="btn btn-primary btn-lg" disabled={b || !nev.trim()}>{b ? 'Belépés…' : 'Belépek'}</button></form>{err && <p className="notice error" role="alert">{err}</p>}<p className="mt"><Link to="/varfoglalo/osztaly">Másik kódot írok be</Link></p></div>;
}
function Katona({ en, ujra }) {
  const { st, net, mond } = useTelefon(en); const M = useTerkep(st?.terkep || 'magyar'); const menet = useMenet('varfoglalo'); const [cel, setCel] = useState(null); const [val, setVal] = useState(null); const regi = useRef(olvas('tf-var-uz')); const most = useMost(); const erk = useRef({}); const naploz = useRef(regi.current?.pid === en.pid ? regi.current.napl || 0 : 0); const jegyez = (x) => { regi.current = { ...(regi.current?.pid === en.pid ? regi.current : {}), pid: en.pid, ...x }; ir('tf-var-uz', regi.current); }; const [sor, setSor] = useState({});
  const S = st?.S; const kor = S?.kor; const faz = st?.faz; const cs = st?.cs?.[en.pid]; const jel = `${kor}${faz}`;
  // a válaszlehetőségek telefononként más sorrendben látszanak
  useEffect(() => { erk.current = { t: Date.now(), mp: st?.mp }; }, [st]);
  useEffect(() => { if (faz === 'cel') { setCel(null); setVal(null); } if (faz === 'kerdes') { setSor({ kor, l: shuffle(st.k.options.map((_, i) => i)) }); }
    // újratöltés után a már elküldött válasz megmarad
    if ((faz === 'kerdes' || faz === 'eredmeny') && val == null && regi.current?.pid === en.pid && regi.current.kor === (faz === 'kerdes' ? kor : kor - 1) && regi.current.val != null) setVal(regi.current.val); felulre(); }, [jel]);
  // az eredmény szakaszban derül ki a jó válasz: ekkor kerül a naplóba, és ekkor reagál a hős
  useEffect(() => {
    if (faz !== 'eredmeny' || !st.k?.item || naploz.current === kor) return; naploz.current = kor; jegyez({ napl: kor }); const h = st.hirek.find((x) => x.p === cs);
    if (val != null) menet.valasz(st.k.options[val] === st.k.correct, kerdesBej({ item: st.k.item, ask: st.k.ask, prompt: st.k.prompt, options: st.k.options, correct: st.k.correct }, st.k.options[val]), 'jatek'); else if (h) hosUzen('Erről a kérdésről lemaradtál.', 'rossz');
  }, [jel, val]);
  if (st?.nincs || st?.kizarva) return <div className="container page vf"><h1>{st.nincs ? 'A hadjárat véget ért' : 'Kikerültél a játékból'}</h1>{st.nincs ? <MenetVege menet={menet}><Link className="btn" to="/varfoglalo?gyors=1">⚔️ Egyéni hadjárat</Link></MenetVege> : <><p>A tanárod eltávolította ezt a becenevet. Beléphetsz egy másikkal.</p><button type="button" className="btn btn-primary" onClick={ujra}>Új belépés</button></>}</div>;
  if (!st || !M || cs == null) return <div className="container page"><p className="muted" role="status">{net ? 'Nincs kapcsolat a kivetítővel. Újrapróbáljuk…' : 'Csatlakozás…'}</p>{net && <button type="button" className="btn" onClick={ujra}>Új belépés</button>}</div>;
  const J = S.jat[cs]; const mp = st.mp == null ? null : st.szunet ? st.mp : Math.max(0, Math.round(st.mp - (most - (erk.current.t || most)) / 1000)); const l = faz === 'cel' ? celok(M, S, cs) : []; const sz = st.szav[cs] || {};
  const csik = <div className="om-csik" style={{ background: J.szin }}><b><Jel j={J.jel} /> {J.nev}</b><span>{net ? '📴 nincs kapcsolat' : faz === 'lobbi' || faz === 'vege' ? en.nev : `${st.szunet ? '⏸ ' : ''}${perc(mp ?? 0)}`}</span></div>;
  const valaszt = (id) => { setCel(id); mond({ kor, cel: id }); };
  return (
    <div className="om om-diak vf">{csik}<div className="container page narrow vf-telefon">
      {faz === 'lobbi' && <div className="om-varj"><h1>Bent vagy, {en.nev}!</h1><p className="lead">A csapatod: <b><Jel j={J.jel} /> {J.nev}</b>. A hadjárat a tanárod jelére indul.</p></div>}
      {faz === 'cel' && <><p className="vf-felir"><b>{kor}. kör: hová vonuljunk?</b> A csapat többsége dönt.</p><div className="vf-mterkep"><Terkep M={M} S={S} nagyithato valaszthato={new Set(l.map((x) => x.id))} onVal={valaszt} jelolt={cel} fokusz={cel || ove(S, cs)[0]} nev={J.nev} /></div>
        {l.length ? <div className="vf-celok">{l.slice(0, 8).map((x) => <button key={x.id} type="button" className={cel === x.id ? 'on' : ''} aria-pressed={cel === x.id} onClick={() => valaszt(x.id)}><b>{terulet(M, x.id).name}</b><span>⚔ {x.A} : {x.D} 🛡 {sz[x.id] ? ` · ${sz[x.id]} szavazat` : ''}</span></button>)}</div> : <p>Ebben a körben nincs elég katonátok támadni, de a válaszotok védi a várakat.</p>}</>}
      {faz === 'kerdes' && <section className="quiz-card gm-q"><div className="muted">{st.k.ask}</div><div className={st.k.hosszu ? 'quiz-prompt long' : 'quiz-prompt'}>{st.k.prompt}</div><div className="options">{(sor.kor === kor ? sor.l : st.k.options.map((_, i) => i)).map((i, n) => <button key={i} type="button" className={`option${val === i ? ' vf-kuldve' : val != null ? ' dim' : ''}`} disabled={val != null || mp === 0} onClick={() => { setVal(i); jegyez({ kor, val: i }); mond({ kor, val: i }); }}><span className="opt-key">{n + 1}</span><span>{st.k.options[i]}</span></button>)}</div>{val != null && <p role="status"><b>Elküldve.</b> Várjuk a többieket…</p>}</section>}
      {faz === 'eredmeny' && <><div className={`feedback ${val != null && st.k.options[val] === st.k.correct ? 'ok' : 'bad'}`}><b>{val == null ? 'Most nem válaszoltál.' : st.k.options[val] === st.k.correct ? 'Helyes! ✓' : 'Nem ez a helyes válasz.'}</b><div className="mt-s">{leiras(st.k.item)}</div></div><ul className="vf-hirek mt">{st.hirek.filter((h) => h.p === cs || h.q === cs).map((h, i) => <li key={i} style={{ '--c': S.jat[h.p].szin }}><Jel j={S.jat[h.p].jel} /> {hir(M, S, h)}</li>)}</ul><p>A csapatod {szaz(st.arany[cs])} arányban tudta.</p><Allas M={M} S={S} soron={cs} /></>}
      {faz === 'vege' && <><h1>{rangsor(M, S)[0].p === cs ? 'Győztetek! 👑' : `${rangsor(M, S).findIndex((x) => x.p === cs) + 1}. helyen végeztetek`}</h1><Allas M={M} S={S} soron={cs} /><MenetVege menet={menet} /></>}
    </div></div>
  );
}
