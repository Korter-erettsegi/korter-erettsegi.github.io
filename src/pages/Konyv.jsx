// KorTér digitális könyv: lapozható fejezetek a leckékből, Cornell-jegyzettel, atlaszoldalakkal és gyakorló feladatokkal.
// Két kötet: a tankönyvi leckék, és (akivel a tanár megosztotta) az emelt szóbeli témakörök (?kotet=emelt).
// A fejezet szövegét ugyanaz a betöltő adja, mint a leckeoldalon (leckeSzoveg.js), a kiemelés a TananyagSzoveg rendszere.
import { leckeOsszefoglalo } from '../leckeOsszefoglalo.js';
import { lapCim } from '../fajlJegy.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SubjectTabs, useSubject } from '../subject.jsx';
import { topicsOf } from '../graphics.js';
import { loadEmeltKonyv, loadKonyv } from '../lessonsData.js';
import { leckeExtras, withExtras } from '../leckeExtra.js';
import { keszSzakaszok, leckeSzoveg } from '../leckeSzoveg.js';
import { emeltLapok, fejezetCim, helySorok, konyvLapok, lapozasIrany } from '../konyvLapok.js';
import { useExamLevel } from '../reqHighlight.js';
import AtlasMaps from '../AtlasMaps.jsx';
import KorabeliFotok from '../KorabeliFotok.jsx';
import { KonyvFeladatok, KonyvJegyzet, useJegyzet } from '../KonyvReszek.jsx';
import { useEmeltAccess } from '../features.js';
import { EMELT_MID } from './EmeltSzobeli.jsx';
import PageZoom, { ContentZoom } from '../PageZoom.jsx';
import TananyagSzoveg from '../TananyagSzoveg.jsx';
import './konyv.css';

// ezekre kattintva a saját dolguk történik, nem lapozás
const SAJAT = 'a, button, input, select, textarea, label, summary, details, .cornell-wrap, .tt-tabla, .konyv-gombok, [role=dialog], [contenteditable]';
const nyugodt = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Lapozó animáció: a régi lap látható részének másolata a gerinc (bal szél) körül fordul.
// Előre: a régi lap átfordul, alatta ott az új. Vissza: az új lap fordul rá a régire.
function lapFordul(burok, lap, irany) {
  burok.querySelectorAll('.konyv-fordulo').forEach((x) => x.remove());
  lap.getAnimations?.().forEach((a) => a.cancel());
  if (nyugodt() || !lap.animate) return;
  const r = lap.getBoundingClientRect();
  const fent = Math.max(r.top, 0); const lent = Math.min(r.bottom, window.innerHeight);
  if (lent - fent < 40) return;
  const keret = document.createElement('div');
  keret.className = `konyv-fordulo ${irany > 0 ? 'elore' : 'vissza'}`;
  keret.setAttribute('aria-hidden', 'true'); keret.inert = true;
  Object.assign(keret.style, { left: `${r.left}px`, top: `${fent}px`, width: `${r.width}px`, height: `${lent - fent}px` });
  const masolat = lap.cloneNode(true);
  masolat.removeAttribute('tabindex');
  masolat.style.marginTop = `${r.top - fent}px`;
  keret.appendChild(masolat);
  burok.appendChild(keret);
  const alap = { duration: 620, easing: 'cubic-bezier(.45,.05,.35,1)' };
  const all = 'perspective(2200px) rotateY(0deg)'; const fordult = 'perspective(2200px) rotateY(-104deg)';
  const mozgo = irany > 0 ? keret : lap;
  lap.style.transformOrigin = `0 ${Math.round(window.innerHeight / 2)}px`;
  const a = mozgo.animate(irany > 0
    ? [{ transform: all, filter: 'brightness(1)' }, { transform: fordult, filter: 'brightness(.7)' }]
    : [{ transform: fordult, filter: 'brightness(.7)' }, { transform: all, filter: 'brightness(1)' }], alap);
  const vege = () => keret.remove();
  a.onfinish = vege; a.oncancel = vege;
}

const abs = lapCim;

// a földrajzkönyv oldalai az ábrákkal: csak lenyitáskor töltődnek
function TankonyviAbrak({ imgs, cim }) {
  const [nyitva, setNyitva] = useState(false);
  const [nagy, setNagy] = useState(null);
  if (!imgs?.length) return null;
  return (
    <details className="konyv-abrak" onToggle={(e) => setNyitva(e.currentTarget.open)}>
      <summary>A fejezet ábrái a tankönyv oldalain ({imgs.length} oldal)</summary>
      {nyitva && <div className="atlas-grid">{imgs.map((u, k) => (
        <button key={u} type="button" className="atlas-card" onClick={() => setNagy(k)}>
          <img src={abs(u)} alt={`${cim}, ${k + 1}. tankönyvi oldal`} loading="lazy" />
        </button>
      ))}</div>}
      {nagy != null && <PageZoom srcs={imgs.map(abs)} start={nagy} onClose={() => setNagy(null)} />}
    </details>
  );
}

function Fejezet({ lap, mats, subj, kotet, nyitva, setNyitva, onNagyit }) {
  const { lesson, helyek } = lap;
  const [valasztott] = useExamLevel();
  const szint = kotet === 'emelt' ? 'emelt' : valasztott;
  const jegyzet = useJegyzet(lesson);
  const [adat, setAdat] = useState(null);
  const i = Math.floor((lesson.idx - 1000) / 50);
  const al = (lesson.idx - 1000) % 50;
  useEffect(() => {
    let on = true;
    setAdat(null);
    (async () => {
      const m = mats.find((x) => x.id === lesson.mid);
      const d = withExtras(m.digest, m.id, await leckeExtras());
      if (!on) return;
      const chapter = d.chapters?.[i]; const s = chapter?.subs?.[al];
      const alap = { chapter, s, m };
      setAdat({ ...alap, tolt: true });
      const { full } = await leckeSzoveg({ mid: m.id, i, al, d, m });
      if (on) setAdat({ ...alap, full });
    })().catch((e) => on && setAdat({ hiba: e.message }));
    return () => { on = false; };
  }, [lesson.key]);
  const full = adat?.full;
  const kesz = useMemo(() => {
    const k = keszSzakaszok(full?.secs);
    // a lap címe már kiírja a lecke címét, a szöveg elején nem ismétlődik
    if (k?.secs[0]?.cim && fejezetCim(k.secs[0].cim).toLowerCase() === fejezetCim(lesson.label).toLowerCase()) k.secs[0] = { ...k.secs[0], cim: null };
    return k;
  }, [full]);
  const s = adat?.s;
  const temak = useMemo(() => [...new Set(helyek.map((h) => h.topic.key))], [helyek]);
  // a feladatok a fejezet szövegéből és jegyzetéből készülnek; középszinten a követelménylista szűri őket
  const anyag = useMemo(() => (full && jegyzet !== undefined ? [kesz?.text || full.body || '', ...(s?.emelt || []).map((e) => (szint === 'emelt' ? e.szoveg : '')), ...(jegyzet?.rows || []).flatMap((r) => r.notes), jegyzet?.summary || ''].join('\n').replace(/\*/g, '') : ''), [full, kesz, jegyzet, szint]);
  const cim = fejezetCim(lesson.label);
  const osszefoglalo = leckeOsszefoglalo({ jegyzet, sub: s, chapter: adat?.chapter, level: szint });
  const szoveg = kesz || full?.body;
  const jegyzetLap = <KonyvJegyzet jegyzet={jegyzet} lesson={lesson} cim={cim} meta={s ? { ...adat.chapter, title: s.label, summary: s.summary, from: s.from, to: s.to, scope: s.scope } : adat?.chapter} subject={subj} szint={kotet === 'emelt' ? 'emelt' : undefined} nyitva={nyitva} setNyitva={setNyitva} />;
  return (
    <section className="konyv-szoveg">
      {(helyek.length ? helySorok(helyek) : ['További leckék']).map((h) => <p key={h} className="konyv-kicker">{h}</p>)}
      <h1>{cim}</h1>
      <p className="muted">{lesson.mat}, {lesson.label.slice(0, lesson.label.length - cim.length).trim()} lecke</p>
      <p className="konyv-valto konyv-noprint"><button type="button" className="btn btn-primary" disabled={!full} onClick={() => setNyitva(true)}>Cornell-jegyzet megnyitása</button> <button type="button" className="btn" disabled={!full} onClick={onNagyit}>Lecke nagyítása, teljes képernyő</button></p>
      {adat?.hiba && <p className="error">A fejezet nem töltődött be: {adat.hiba}</p>}
      {(!adat || adat.tolt) && <p className="muted" role="status"><span className="spinner" /> A fejezet szövegének betöltése…</p>}
      {full && (szoveg
        ? <TananyagSzoveg kesz={kesz} body={full.body} summary={osszefoglalo} subject={subj} from={s?.from} to={s?.to} emelt={s?.emelt} szint={kotet === 'emelt' ? 'emelt' : undefined} />
        : <><p className="notice">Ennek a fejezetnek a teljes szövege most nem tölthető be, itt az összefoglalója olvasható.</p>
          <TananyagSzoveg body={osszefoglalo || ''} subject={subj} from={s?.from} to={s?.to} emelt={s?.emelt} szint={kotet === 'emelt' ? 'emelt' : undefined} /></>)}
      {full && <>
        {jegyzetLap}
        <AtlasMaps maps={s?.maps} />
        <KorabeliFotok lessonKey={`${lesson.mid}:${lesson.idx}`} />
        <TankonyviAbrak key={lesson.key} imgs={s?.imgs} cim={cim} />
        {s && <KonyvFeladatok lesson={lesson} meta={{ title: s.label, from: s.from, to: s.to, scope: s.scope }} subject={subj} szint={szint} szoveg={anyag} temak={temak} />}
        <p className="small konyv-noprint"><Link to={lesson.to}>A lecke megnyitása jegyzettel és gyakorlással →</Link></p>
      </>}
    </section>
  );
}

export default function Konyv() {
  const [valasztottTargy] = useSubject();
  const [sp, setSp] = useSearchParams();
  const emeltOk = useEmeltAccess();
  const kotet = emeltOk && sp.get('kotet') === 'emelt' ? 'emelt' : 'alap';
  const subj = kotet === 'emelt' ? 'tortenelem' : valasztottTargy;
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [nagyito, setNagyito] = useState(false); // a teljes lap nagyítója
  const [jegyzetNyitva, setJegyzetNyitva] = useState(false); // a Cornell-jegyzet teljes képernyőn
  const touch = useRef(null);
  const lapRef = useRef(null);
  const burokRef = useRef(null);

  useEffect(() => {
    let on = true;
    setData(null); setErr('');
    (kotet === 'emelt' ? loadEmeltKonyv(EMELT_MID).then((m) => ({ mats: [m], emelt: m })) : loadKonyv()).then((d) => on && setData(d), (e) => on && setErr(e.message || 'A könyv nem töltődött be.'));
    return () => { on = false; };
  }, [kotet]);

  const { lapok, tartalom, tovabbi } = useMemo(() => (kotet === 'emelt' ? emeltLapok(data?.emelt?.digest, EMELT_MID) : konyvLapok(topicsOf(subj), data?.lessons, subj)), [data, subj, kotet]);
  const page = Math.min(Math.max(Math.trunc(Number(sp.get('oldal'))) - 1 || 0, 0), lapok.length - 1);
  // elozmeny: a tartalomjegyzékből nyitott fejezetről a böngésző Vissza gombja a tartalomjegyzékhez visz
  const go = (n, elozmeny = false) => {
    const uj = Math.min(Math.max(n, 0), lapok.length - 1);
    if (uj === page) return;
    if (burokRef.current && lapRef.current) lapFordul(burokRef.current, lapRef.current, uj > page ? 1 : -1);
    setSp((p) => { const q = new URLSearchParams(p); q.set('oldal', String(uj + 1)); return q; }, { replace: !elozmeny });
    window.scrollTo({ top: 0, behavior: 'instant' });
    lapRef.current?.focus({ preventScroll: true });
  };
  // tantárgyváltáskor a másik könyv a borítójával nyílik
  const elozo = useRef(subj);
  useEffect(() => { if (elozo.current !== subj) { elozo.current = subj; go(0); } }, [subj]);

  useEffect(() => {
    const onKey = (e) => {
      // beviteli mezőben, nagyított képnél és gyorsbillentyűnél a nyíl nem lapoz
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest?.('input, textarea, select, [contenteditable=true], .tt-tabla, [role=tab]') || document.querySelector('.pz, [role=dialog]')) return;
      if (e.key === 'ArrowRight') go(page + 1);
      if (e.key === 'ArrowLeft') go(page - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // nyomtatásban a lecke végi listák minden eleme látszik, utána visszacsukódnak
  useEffect(() => {
    let nyitott = [];
    const elott = () => { nyitott = [...document.querySelectorAll('.konyv .tt-card details:not([open])')]; nyitott.forEach((d) => { d.open = true; }); };
    const utan = () => { nyitott.forEach((d) => { d.open = false; }); nyitott = []; };
    window.addEventListener('beforeprint', elott); window.addEventListener('afterprint', utan);
    return () => { window.removeEventListener('beforeprint', elott); window.removeEventListener('afterprint', utan); };
  }, []);

  const nyomtat = async () => {
    // a még le nem töltött térképek se maradjanak üresen a papíron
    const kepek = [...(lapRef.current?.querySelectorAll('img') || [])];
    kepek.forEach((k) => { k.loading = 'eager'; });
    await Promise.race([Promise.allSettled(kepek.map((k) => k.decode())), new Promise((r) => { setTimeout(r, 8000); })]);
    window.print();
  };

  if (err) return <div className="container page"><p className="error">{err}</p></div>;
  if (!data) return <div className="container page"><p className="muted" role="status">A könyv betöltése…</p></div>;

  const cur = lapok[page];
  const Sor = ({ lesson, lap }) => (
    <li key={lesson.key}><button type="button" className="konyv-toc-link" onClick={() => go(lap, true)}><span>{fejezetCim(lesson.label)}</span><span className="konyv-toc-szam" aria-label={`${lap + 1}. oldal`}>{lap + 1}</span></button></li>
  );

  // témakör és altéma címe: az első fejezetére visz
  const Cim = ({ lap, children }) => (lap == null ? children : <button type="button" className="konyv-toc-cim" onClick={() => go(lap, true)}>{children}</button>);

  return (
    <div className="kt-page konyv" ref={burokRef}
      onClick={(e) => {
        // a lap jobb felére kattintva előre, a bal felére vissza; szövegkijelölés és gomb, hivatkozás közben nem
        if (e.defaultPrevented || !e.currentTarget.contains(e.target) || e.target.closest(SAJAT) || !window.getSelection()?.isCollapsed) return;
        const r = lapRef.current.getBoundingClientRect();
        go(page + lapozasIrany(e.clientX, r.left, r.width));
      }}
      onTouchStart={(e) => { touch.current = e.touches.length === 1 && !e.target.closest('.tt-tabla, .cornell-wrap, .pz') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }}
      onTouchEnd={(e) => {
        const t = touch.current; touch.current = null;
        if (!t || !window.getSelection()?.isCollapsed) return;
        const dx = e.changedTouches[0].clientX - t.x; const dy = e.changedTouches[0].clientY - t.y;
        if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) go(page + (dx < 0 ? 1 : -1)); // görgetés közben nem lapoz
      }}>
      <article className="konyv-lap" ref={lapRef} tabIndex={-1} aria-label={`${page + 1}. oldal`}>
        {cur.kind === 'cover' && (
          <section className="konyv-borito">
            <p className="konyv-kicker">Érettségi felkészítő könyv, gyakorlással</p>
            <h1>KorTér</h1>
            <p className="konyv-alcim">{kotet === 'emelt' ? 'Történelem, emelt szintű kötet a szóbeli témakörökhöz' : subj === 'foldrajz' ? 'Földrajz érettségire, lépésről lépésre' : 'Történelem érettségire, lépésről lépésre'}</p>
            <p>{lapok.length - 2} fejezet a leckékből, Cornell-jegyzettel, atlaszoldalakkal és gyakorló feladatokkal. Kattints a lap jobb oldalára az előre, a bal oldalára a visszalapozáshoz. A nyílbillentyűk, a húzás és az alsó gombok is lapoznak.</p>
            {kotet !== 'emelt' && <div className="konyv-noprint"><SubjectTabs /></div>}
            {emeltOk && <button type="button" className="btn konyv-noprint" onClick={() => setSp(kotet === 'emelt' ? {} : { kotet: 'emelt' })}>{kotet === 'emelt' ? 'A tankönyvi leckék kötete' : 'Emelt kötet, szóbeli témakörök'}</button>}
            <button type="button" className="btn btn-primary konyv-noprint" onClick={() => go(1)}>Tartalomjegyzék</button>
          </section>
        )}
        {cur.kind === 'toc' && (
          <section>
            <h1>Tartalomjegyzék</h1>
            {tartalom.map(({ topic, subs }) => (
              <div key={topic.key} className="konyv-toc-tema">
                <h2><Cim lap={subs.find((x) => x.fejezetek.length)?.fejezetek[0].lap}>{topic.num}. {topic.title}</Cim></h2>
                {subs.map(({ sub, fejezetek }) => (
                  <div key={sub?.id || topic.key}>
                    {sub && <h3><Cim lap={fejezetek[0]?.lap}>{sub.num}. {sub.title}</Cim></h3>}
                    {fejezetek.length ? <ul>{fejezetek.map(Sor)}</ul> : <p className="small muted">Még nincs fejezet.</p>}
                  </div>
                ))}
              </div>
            ))}
            {tovabbi.length > 0 && <div className="konyv-toc-tema"><h2>További leckék</h2><ul>{tovabbi.map(Sor)}</ul></div>}
          </section>
        )}
        {cur.kind === 'chapter' && <Fejezet key={cur.lesson.key} lap={cur} mats={data.mats} subj={subj} kotet={kotet} nyitva={jegyzetNyitva} setNyitva={setJegyzetNyitva} onNagyit={() => setNagyito(true)} />}
        <p className="konyv-oldalszam">{page + 1} / {lapok.length}</p>
      </article>
      {nagyito && <ContentZoom node={lapRef.current} wrapClass="konyv" gorgoNagyit helyben onClose={() => setNagyito(false)} onPrint={() => { setNagyito(false); setTimeout(nyomtat, 50); }} />}
      <div className="konyv-gombok konyv-noprint">
        <button type="button" className="btn" disabled={page === 0} onClick={() => go(page - 1)}>← Előző</button>
        <button type="button" className="btn" disabled={page === 1} onClick={() => go(1)}>Tartalom</button>
        <button type="button" className="btn" onClick={() => setNagyito(true)}>Nagyítás</button>
        <button type="button" className="btn" onClick={nyomtat}>Nyomtatás</button>
        <button type="button" className="btn btn-primary" disabled={page >= lapok.length - 1} onClick={() => go(page + 1)}>Következő →</button>
      </div>
    </div>
  );
}
