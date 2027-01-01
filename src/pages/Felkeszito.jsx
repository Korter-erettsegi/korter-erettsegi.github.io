// Érettségi felkészítő történelemből és földrajzból: heti és napi beosztás az írásbeliig, a hivatalos követelményekkel, tankönyvi leckékkel
// és atlasszal, közép- és emelt szinten. A haladás a diák eszközén marad, tantárgyanként külön.
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { loadLexika } from '../data.js';
import { loadBesorolas } from '../KorValaszto.jsx';
import { useAsync } from '../useAsync.js';
import { useVizsgaszint } from '../vizsgaszint.js';
import { subtopicById } from '../graphics.js';
import { TEMASOR } from '../toriatlasz.js';
import { SAVOK } from '../felkeszito/temak.js';
import { SAVOK_F } from '../felkeszito/temak-foldrajz.js';
import { LEXIKA_DB_F } from '../felkeszito/kovetelmeny-foldrajz.js';
import LeckeTar, { leckeCim, leckeUt, temaLeckei } from '../LeckeTar.jsx';
import { useLessons } from '../lessonsData.js';
import { useAllowed, useSubject } from '../subject.jsx';
import { ALAPKEZDET, ALTALANOS, RITMUS, TARGYAK, VIZSGAMENET, VIZSGAMENET_F, NAPNEV, beosztas, emeltTetelek, haladas, helyiNap, kovetelmenyek, kulonbseg, nap, naptar, szobeliTerv, temaKesz, temakor, tol } from '../felkeszito/terv.js';
import { ALKALMAZAS, HOVA, MEGJEGYZES, belepve, emeltUt } from '../felkeszito/sajat.js';
import './felkeszito.css';

const KULCS = { tortenelem: 'tori-felkeszito', foldrajz: 'foldrajz-felkeszito' };
const olvas = (targy) => { try { return { pipak: {}, ...(JSON.parse(localStorage.getItem(KULCS[targy])) || {}) }; } catch { return { pipak: {} }; } };
const TERKEPNEV = Object.fromEntries(TEMASOR.flatMap(([, l]) => l.map(([cim, id]) => [id, cim])));
const fold = (t) => t.alt[0][0] === 'F';
const lepesei = (t) => TARGYAK[fold(t) ? 'foldrajz' : 'tortenelem'].lepesek;
const LEPES = (t, l) => { const [, cim, mit] = lepesei(t).find(([k]) => k === l); return { cim, mit }; };
const KATEGORIA = [['fogalom', 'Fogalmak'], ['személy', 'Személyek'], ['évszám', 'Évszámok'], ['topográfia', 'Topográfia']];
const FULEK = [['terv', 'Heti beosztás'], ['temak', 'Követelmények'], ['szobeli', 'Szóbeli']];
const napCim = (n) => `${NAPNEV[(new Date(`${n}T12:00:00Z`).getUTCDay() + 6) % 7]}, ${nap(n)}`;
const alSzam = (a) => a.slice(1).split('_').map(Number).join('.'); // T04_3 → 4.3
const alUt = (a) => `/temakor/${a.split('_')[0]}/${a}`;

function Szamlalo({ cim, ertek, alatta }) {
  return <div className="fk-szam"><span>{cim}</span><b>{ertek}</b><small>{alatta}</small></div>;
}

// egy témakör lépéséhez tartozó hivatkozások
const vanKvizhez = (a) => a[0] !== 'F' || LEXIKA_DB_F[a][0] >= 8; // földrajznál nem minden altémához tartozik elég kérdés
function LeckeLinkek({ t }) {
  const { data } = useLessons(); const l = temaLeckei(data || [], t.alt);
  if (l.length && l.length <= 6) return l.map((x) => <Link key={x.key} to={leckeUt(x)}>{leckeCim(x)}</Link>);
  return <>{t.alt.map((a) => <Link key={a} to={alUt(a)}>{alSzam(a)} {subtopicById(a)?.title}</Link>)}{l.length > 0 && <Link to={`${HOVA.temak}&tema=${t.id}`}>{l.length} tankönyvi lecke</Link>}</>;
}
function Hivatkozasok({ t, lepes, szint }) {
  if (lepes === 'lecke') return <LeckeLinkek t={t} />;
  if (lepes === 'terkep' && t.labor) return <>{t.labor.map(([n, c]) => <Link key={c} to={`/geoflow/${c}`}>{n}</Link>)}<Link to={`${HOVA.temak}&tema=${t.id}`}>Atlaszlapok</Link></>;
  if (lepes === 'terkep') return <>{t.terkep.map((x) => <Link key={x} to={`/tori-atlasz/${x}`}>{x.startsWith('film-') ? '▶ ' : ''}{TERKEPNEV[x]}</Link>)}<Link to={`${HOVA.temak}&tema=${t.id}`}>Atlaszlapok</Link></>;
  if (lepes === 'proba') return t.alt.filter(vanKvizhez).map((a) => <Link key={a} to={`/jatek/villam?kor=erettsegi|${a}`}>Kvíz{t.alt.length > 1 ? `: ${subtopicById(a)?.title || a}` : ''}</Link>);
  if (lepes === 'lexika') return t.alt.filter((a) => a[0] !== 'F' || LEXIKA_DB_F[a][0] + LEXIKA_DB_F[a][1] > 0).map((a) => <Link key={a} to={`${HOVA.fogalmak}?kor=erettsegi|${a}`}>Kártyák{t.alt.length > 1 ? `: ${subtopicById(a)?.title || a}` : ''}</Link>);
  return <Link to={`${HOVA.temak}&tema=${t.id}`}>{kovetelmenyek(t, szint).length} követelmény{fold(t) ? '' : ' és esszé'}</Link>;
}

function Teendo({ x, szint, pipa, onPipa }) {
  const t = x.tema && temakor(x.tema); const [cim, mit, hova] = t ? [LEPES(t, x.lepes).cim, LEPES(t, x.lepes).mit] : ALTALANOS[x.lepes];
  return (
    <li className={pipa ? 'kesz' : ''}>
      <label><input type="checkbox" checked={Boolean(pipa)} onChange={(e) => onPipa(x.kulcs, e.target.checked)} /><span><b>{cim}</b>{t && <em>{t.cim}</em>}<small>{mit}</small></span></label>
      <div className="fk-linkek no-print">{t ? <Hivatkozasok t={t} lepes={x.lepes} szint={szint} /> : hova && <Link to={HOVA[hova]}>Megnyitás</Link>}</div>
    </li>
  );
}

function Het({ h, ma, szint, pipak, onPipa, nyitva }) {
  const most = ma >= h.kezd && ma <= h.veg; const mind = h.napok.flatMap((n) => n.teendok); const kesz = mind.filter((x) => pipak[x.kulcs]).length;
  return (
    <details className={`fk-het ${h.tipus}${most ? ' most' : ''}`} open={nyitva}>
      <summary>
        <span className="fk-het-sz">{h.tipus === 'vizsga' ? 'Vizsga' : `${h.sorszam}. hét`}<small>{tol(h.kezd, h.veg)}</small></span>
        <span className="fk-het-cim">{h.tipus === 'tanulas' ? h.temak.map((id) => <b key={id}>{temakor(id).cim}</b>) : <b>{h.cim}</b>}{most && <i>Ezen a héten</i>}</span>
        <span className="fk-het-db" aria-label={`${kesz} kész a ${mind.length} teendőből`}>{kesz}/{mind.length}</span>
      </summary>
      {h.napok.map((n) => (
        <section key={n.nap} className={`fk-nap${n.nap === ma ? ' ma' : ''}`}>
          <h3>{napCim(n.nap)}{n.nap === ma && <i>ma</i>}</h3>
          <ul>{n.teendok.map((x) => <Teendo key={x.kulcs} x={x} szint={szint} pipa={pipak[x.kulcs]} onPipa={onPipa} />)}</ul>
        </section>
      ))}
    </details>
  );
}

// a kötelező fogalmak, nevek, évszámok, helyszínek: rákattintva a magyarázat
function Lexika({ t, szint, nyithato }) {
  const lex = useAsync(loadLexika, []); const bes = useAsync(loadBesorolas, []); const [nyit, setNyit] = useState('');
  const l = useMemo(() => (!lex.data || !bes.data ? [] : lex.data.filter((i) => i.s === (fold(t) ? 'foldrajz' : 'tortenelem') && (szint === 'emelt' || i.l === 'kozep') && t.alt.includes(bes.data.elemek[i.id]?.[0][0]))), [lex.data, bes.data, t, szint]);
  if (lex.error || bes.error) return <p className="notice error">A fogalomlista most nem tölthető be. Frissítsd az oldalt!</p>;
  if (!l.length) return <p className="muted">Betöltés…</p>;
  const k = l.find((i) => i.id === nyit);
  return KATEGORIA.map(([kat, cim]) => { const r = l.filter((i) => i.c === kat); return r.length > 0 && (
    <div key={kat} className="fk-lex">
      <h4>{cim} <small>{r.length}</small></h4>
      <div className="fk-chipek">{r.map((i) => (nyithato
        ? <button key={i.id} type="button" className={`fk-chip${i.l === 'emelt' ? ' emelt' : ''}${nyit === i.id ? ' on' : ''}`} aria-expanded={nyit === i.id} onClick={() => setNyit(nyit === i.id ? '' : i.id)}>{i.t}</button>
        : <span key={i.id} className={`fk-chip${i.l === 'emelt' ? ' emelt' : ''}`}>{i.t}</span>))}</div>
      {k?.c === kat && <p className="fk-magyarazat" role="status"><b>{k.t}:</b> {k.x}</p>}
    </div>
  ); });
}

// földrajzból sok a követelmény, ezért altémánként, résztémánként csoportosítva
function FoldKov({ kov }) {
  const cs = []; for (const k of kov) { const c = `${alSzam(k[1])} ${k[4] || subtopicById(k[1])?.title}`; if (cs.at(-1)?.[0] !== c) cs.push([c, []]); cs.at(-1)[1].push(k); }
  return cs.map(([c, l]) => <div key={c} className="fk-kovcs"><h4>{c}</h4><ul>{l.map(([id, , s, req]) => <li key={id}>{req}{s === 'emelt' && <em className="fk-emelt">emelt</em>}</li>)}</ul></div>);
}

function Tema({ t, n, szint, pipak, onPipa, nyitva, mikor, emelt, be }) {
  const [nyit, setNyit] = useState(nyitva); useEffect(() => { if (nyitva) { setNyit(true); document.getElementById(`tema-${t.id}`)?.scrollIntoView({ block: 'start' }); } }, [nyitva, t.id]);
  const kov = kovetelmenyek(t, szint); const kesz = lepesei(t).filter(([l]) => pipak[`${t.id}.${l}`]).length; const tetelek = szint === 'emelt' && !fold(t) ? emeltTetelek(t, emelt) : [];
  return (
    <details id={`tema-${t.id}`} className={`fk-tema ${t.sav}`} open={nyit} onToggle={(e) => setNyit(e.currentTarget.open)}>
      <summary>
        <span className="fk-tema-n">{String(n).padStart(2, '0')}</span>
        <span className="fk-tema-c"><b>{t.cim}</b><small>{t.ev} · {(fold(t) ? SAVOK_F : SAVOK)[t.sav]}{mikor ? ` · ${mikor}` : ''}</small></span>
        <span className="fk-het-db" aria-label={`${kesz} kész az 5 lépésből`}>{kesz}/5</span>
      </summary>
      {nyit && (
        <div className="fk-tema-t">
          <p>{t.lenyeg}</p>
          <h3>Mit kell tudnod a vizsgán?</h3>
          {fold(t) ? <FoldKov kov={kov} /> : <ul className="fk-kov">{kov.map(([id, , s, req]) => <li key={id}><span>{req}{s === 'emelt' && <em className="fk-emelt">emelt</em>}</span><Link className="no-print" to={`/esszemuhely/${id}`}>Esszé</Link></li>)}</ul>}
          <LeckeTar alt={t.alt} lapok={t.lap} />
          <h3>{fold(t) ? 'Földlabor térképei' : 'Digitális történelmi atlasz'}</h3>
          <div className="fk-linkek">{t.labor ? t.labor.map(([cim, c]) => <Link key={c} to={`/geoflow/${c}`}>{cim}</Link>) : t.terkep.map((x) => <Link key={x} to={`/tori-atlasz/${x}`}>{x.startsWith('film-') ? '▶ ' : ''}{TERKEPNEV[x]}</Link>)}</div>
          <h3>Kötelező fogalmak, nevek, évszámok, helyszínek</h3>
          {szint === 'emelt' && <p className="small muted">A zöld keretes elemek csak emelt szinten kellenek.</p>}
          <Lexika t={t} szint={szint} nyithato={be} />
          <h3>Kérdezd ki magad</h3>
          <ol className="fk-kerdes">{t.k.map((k) => <li key={k}>{k}</li>)}{szint === 'emelt' && <li>{t.e}<em className="fk-emelt">emelt</em></li>}</ol>
          {tetelek.length > 0 && <><h3>Kapcsolódó emelt szóbeli témakörök</h3><ul className="fk-tetelek">{tetelek.map(([s, cim]) => <li key={s}><Link to={emeltUt(s)}>{s}. {cim.replace(/ \(.*$/, '')}</Link></li>)}</ul></>}
          <h3>Lépések</h3>
          <ul className="fk-lepesek">{lepesei(t).filter(([l]) => l !== 'esszek').map(([l]) => <Teendo key={l} x={{ kulcs: `${t.id}.${l}`, tema: t.id, lepes: l }} szint={szint} pipa={pipak[`${t.id}.${l}`]} onPipa={onPipa} />)}
            <li className={pipak[`${t.id}.esszek`] ? 'kesz' : ''}><label><input type="checkbox" checked={Boolean(pipak[`${t.id}.esszek`])} onChange={(e) => onPipa(`${t.id}.esszek`, e.target.checked)} /><span><b>{LEPES(t, 'esszek').cim}</b><small>{LEPES(t, 'esszek').mit}</small></span></label></li></ul>
        </div>
      )}
    </details>
  );
}

function Szobeli({ szint, emelt, hiba, ma, targy }) {
  const F = targy === 'foldrajz'; const [a, b] = TARGYAK[targy].vizsga.szobeli[szint]; const t = szobeliTerv(szint, emelt, targy);
  return (
    <section>
      <h2>Szóbeli: {tol(a, b)}</h2>
      <p>{F ? `Egy tételben egy természetföldrajzi és egy társadalomföldrajzi feladat vár, ${szint === 'emelt' ? '20' : '15'} perc alatt. A beosztás a teljes anyagot átismétli, közben gyakorold, hogy minden témakört a falitérképen vagy az atlaszban mutatva mondj el. ${szint === 'emelt' ? 'Az emelt szóbeli témaköreit az Oktatási Hivatal teszi közzé.' : 'A témaköröket az iskolád állítja össze, kérd el a listát.'}` : szint === 'emelt'
        ? 'Az emelt szóbeli 30 hivatalos témakörre épül. Az írásbeli után négy hét alatt mindet átveszed, az utolsó két nap ismétlés. Naponta egy vagy két témakör jut.'
        : 'A középszintű szóbeli témaköreit az iskolád állítja össze, ezért kérd el a listát. Ez a beosztás a teljes anyagot ismétli át öt hét alatt, a saját tételeidet ehhez igazítsd.'} A pontos vizsganapodat az {szint === 'emelt' ? 'értesítésben' : 'iskolában'} kapod meg.</p>
      {hiba && <p className="notice error">A témakörlista most nem tölthető be. Frissítsd az oldalt!</p>}
      <ol className="fk-szobeli">{t.map((h) => (
        <li key={h.kezd} className={ma >= h.kezd && ma <= h.veg ? 'most' : ''}>
          <h3>{tol(h.kezd, h.veg)}</h3>
          {h.ismetles ? <p>Ismétlés: mondd el hangosan a bizonytalan témaköröket, témánként 20 percben.</p> : szint === 'emelt' && !F
            ? <ul>{h.temak.map(([n, cim]) => <li key={n}><Link to={emeltUt(n)}>{n}. {cim.replace(/ \(.*$/, '')}</Link></li>)}</ul>
            : <ul>{h.temak.map((id) => <li key={id}><Link to={`${HOVA.temak}&tema=${id}`}>{temakor(id).cim}</Link></li>)}</ul>}
        </li>))}
      </ol>
      <p className="no-print" hidden={F}><Link className="btn" to={szint === 'emelt' ? HOVA.emelt : HOVA.szobeli}>{szint === 'emelt' ? 'Emelt szóbeli témakörök' : 'Szóbeli gyakorlás'}</Link></p>
    </section>
  );
}

export default function Felkeszito() {
  const [valasztott, setTargy] = useSubject(); const szabad = useAllowed(); const targy = TARGYAK[valasztott] ? valasztott : 'tortenelem';
  return <Lap key={targy} targy={targy} setTargy={setTargy} szabad={szabad} />;
}

function Lap({ targy, setTargy, szabad }) {
  const T = TARGYAK[targy]; const { temak: TEMAKOROK, vizsga: VIZSGA, perc: PERC } = T; const F = targy === 'foldrajz';
  const auth = useAuth(); const be = belepve(auth); const [szint, setSzint] = useVizsgaszint(); const [sp, setSp] = useSearchParams(); const ful = FULEK.some(([f]) => f === sp.get('ful')) ? sp.get('ful') : 'terv';
  const ma = helyiNap(); const [m, setM] = useState(() => olvas(targy)); const [szuro, setSzuro] = useState('mind'); const [biztos, setBiztos] = useState(false); const bes = useAsync(loadBesorolas, []);
  const ment = (v) => { const uj = { ...olvas(targy), ...v }; setM(uj); try { localStorage.setItem(KULCS[targy], JSON.stringify(uj)); } catch { /* nincs tárhely */ } };
  const ritmus = RITMUS[m.ritmus] ? m.ritmus : 5; const kezdet = m.kezdet || (ma > ALAPKEZDET ? ma : ALAPKEZDET);
  const terv = useMemo(() => beosztas({ kezdet, szint, ritmus, keszek: m.keszek || [], targy }), [targy, kezdet, szint, ritmus, m.keszek]);
  // az első pipánál rögzül a kezdőnap, hogy a beosztás ne csússzon naponta
  const onPipa = (k, v) => ment({ pipak: { ...olvas(targy).pipak, [k]: v }, kezdet: m.kezdet || kezdet });
  const ujra = () => { ment({ kezdet: ma > ALAPKEZDET ? ma : ALAPKEZDET, keszek: TEMAKOROK.filter((t) => temaKesz(m.pipak, t)).map((t) => t.id) }); setBiztos(false); };
  const h = haladas(m.pipak, TEMAKOROK); const hatra = kulonbseg(ma, VIZSGA.irasbeli); const aktiv = terv.hetek.find((x) => ma <= x.veg); const mikor = Object.fromEntries(terv.hetek.filter((x) => x.tipus === 'tanulas').flatMap((x) => x.temak.map((t) => [t, `${x.sorszam}. hét, ${tol(x.kezd, x.veg)}`])));
  const letolt = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([naptar(terv, szint, `${window.location.origin}${window.location.pathname}#/felkeszito`, targy)], { type: 'text/calendar;charset=utf-8' })); a.download = `${F ? 'foldrajz' : 'tori'}-erettsegi-${szint}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const emelt = bes.data?.emelt || []; const db = TEMAKOROK.reduce((n, t) => n + kovetelmenyek(t, szint).length, 0);
  return (
    <div className="container page fk-page">
      <header className="fk-fej">
        <div>
          <p className="fk-kis">{T.nev} érettségi, 2027. {nap(VIZSGA.irasbeli)}</p>
          <h1>Érettségi felkészítő</h1>
          <p>{TEMAKOROK.length} témakör, {db} hivatalos követelmény, napokra beosztva a vizsgáig. Pipáld ki, amivel végeztél.</p>
        </div>
        <div className="fk-szamok">
          <Szamlalo cim="Írásbeli" ertek={hatra > 0 ? `${hatra} nap` : hatra === 0 ? 'ma' : 'lezajlott'} alatta={`${nap(VIZSGA.irasbeli)}, ${VIZSGA.ora}, ${PERC[szint]} perc`} />
          <Szamlalo cim="Szóbeli" ertek={kulonbseg(ma, VIZSGA.szobeli[szint][0]) > 0 ? `${kulonbseg(ma, VIZSGA.szobeli[szint][0])} nap` : 'most'} alatta={tol(...VIZSGA.szobeli[szint])} />
          <Szamlalo cim="Kész" ertek={`${h.pct}%`} alatta={`${h.kesz} a ${h.ossz} lépésből`} />
        </div>
      </header>

      <div className="fk-beall no-print">
        {szabad.length > 1 && <div role="group" aria-label="Tantárgy"><span>Tantárgy</span>{szabad.map((v) => <button key={v} type="button" className={targy === v ? 'on' : ''} aria-pressed={targy === v} onClick={() => setTargy(v)}>{TARGYAK[v].nev}</button>)}</div>}
        <div role="group" aria-label="Vizsgaszint"><span>Szint</span>{[['kozep', 'Középszint'], ['emelt', 'Emelt szint']].map(([v, l]) => <button key={v} type="button" className={szint === v ? 'on' : ''} aria-pressed={szint === v} onClick={() => setSzint(v)}>{l}</button>)}</div>
        <div role="group" aria-label="Heti tanulási napok"><span>Hetente</span>{[3, 5, 2].map((v) => <button key={v} type="button" className={ritmus === v ? 'on' : ''} aria-pressed={ritmus === v} onClick={() => ment({ ritmus: v })}>{RITMUS[v].nev}</button>)}</div>
      </div>

      <nav className="fk-fulek no-print" aria-label="A felkészítő részei">{FULEK.map(([f, l]) => <button key={f} type="button" className={ful === f ? 'on' : ''} aria-current={ful === f ? 'page' : undefined} onClick={() => setSp(f === 'terv' ? {} : { ful: f })}>{l}</button>)}</nav>

      {ful === 'terv' && (
        <section>
          {terv.kimarad.length > 0 && hatra > 0 && <p className="notice">Az új témakörök beosztásához már nincs elég hét a vizsgáig. A Követelmények fülön a bizonytalan részeket vedd előre.</p>}
          {hatra < 0 && <p className="notice">Az írásbeli lezajlott. A szóbeli beosztását a Szóbeli fülön találod.</p>}
          <div className="fk-hetek">{terv.hetek.map((x) => <Het key={`${x.kezd}${szint}`} h={x} ma={ma} szint={szint} pipak={m.pipak} onPipa={onPipa} nyitva={x === aktiv} />)}</div>
          <div className="fk-gombok no-print">
            <button type="button" className="btn btn-primary" onClick={letolt}>Letöltés naptárba</button>
            <button type="button" className="btn" onClick={() => window.print()}>Nyomtatás</button>
            {biztos ? <span className="fk-biztos">A kész témakörök kimaradnak, a többit mától osztom be újra. <button type="button" className="btn btn-primary" onClick={ujra}>Újratervezem</button> <button type="button" className="btn" onClick={() => setBiztos(false)}>Mégsem</button></span>
              : <button type="button" className="btn" onClick={() => setBiztos(true)}>Lemaradtam, tervezd újra</button>}
          </div>
        </section>
      )}

      {ful === 'temak' && (
        <section>
          <details className="fk-tema fk-menet"><summary><span className="fk-tema-c"><b>Így zajlik a vizsga</b><small>{szint === 'emelt' ? 'Emelt szint' : 'Középszint'}, a hivatalos vizsgaleírás szerint</small></span><span className="fk-het-db" aria-hidden="true" /></summary><dl>{(F ? VIZSGAMENET_F : VIZSGAMENET)[szint].map(([c, l]) => <div key={c}><dt>{c}</dt><dd>{l}</dd></div>)}</dl></details>
          <div className="fk-szuro no-print" role="group" aria-label="Szűrés">{[['mind', 'Mind'], ...(F ? Object.entries(SAVOK_F) : [['magyar', 'Magyar'], ['egyetemes', 'Egyetemes']]), ['hatra', 'Még hátravan']].map(([v, l]) => <button key={v} type="button" className={szuro === v ? 'on' : ''} aria-pressed={szuro === v} onClick={() => setSzuro(v)}>{l}</button>)}</div>
          <div className="fk-temak">{TEMAKOROK.map((t, i) => [t, i + 1]).filter(([t]) => szuro === 'mind' || (szuro === 'hatra' ? !temaKesz(m.pipak, t) : t.sav === szuro || t.sav === 'vegyes'))
            .map(([t, n]) => <Tema key={t.id} t={t} n={n} szint={szint} pipak={m.pipak} onPipa={onPipa} nyitva={sp.get('tema') === t.id} mikor={mikor[t.id]} emelt={emelt} be={be} />)}</div>
        </section>
      )}

      {ful === 'szobeli' && <Szobeli targy={targy} szint={szint} emelt={emelt} hiba={bes.error} ma={ma} />}

      <p className="small muted fk-lab">{!F && `${MEGJEGYZES} `}A haladásod ezen az eszközön marad. Az időpontok a 2026/2027-es tanév rendjét követik. {ALKALMAZAS}</p>
    </div>
  );
}
