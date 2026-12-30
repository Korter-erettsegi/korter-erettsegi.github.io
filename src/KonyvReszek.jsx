// A digitális könyv fejezeteinek állandó részei: Cornell-jegyzet és gyakorló feladatok, nyomtatható formában.
import { lapCim } from './fajlJegy.js';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Cornell from './pages/Cornell.jsx';
import { readyCornell } from './readyCornell.js';
import { collectReqs, useReqItems } from './reqHighlight.js';
import { loadTasks, sourceLine } from './pages/Feladatgyujtemeny.jsx';
import { pick } from './data/fgyPick.js';
import { bankKerdesek, BETU, kever, OH_FOLDRAJZ, parosito } from './konyvFeladat.js';
import { SZINTFELMERO } from './szintfelmeroKerdesek.js';

const abs = lapCim;

export function useJegyzet(lesson) {
  const [j, setJ] = useState(undefined); // undefined: töltődik, null: nincs
  useEffect(() => { let on = true; setJ(undefined); readyCornell(lesson.mid, lesson.idx).then((c) => on && setJ(c)); return () => { on = false; }; }, [lesson.key]);
  return j;
}

// Ugyanaz a jegyzet, mint a lecke Cornell-jegyzet fülén: a saját módosítás és az ismétlés állapota is közös.
export function KonyvJegyzet({ jegyzet, lesson, cim, meta, subject, szint, nyitva, setNyitva }) {
  const ch = useMemo(() => (jegyzet ? { title: cim, cornell: jegyzet, cornellV: 3 } : null), [jegyzet, cim]);
  if (jegyzet === undefined) return <p className="muted" role="status">A Cornell-jegyzet betöltése…</p>;
  if (!ch) return <p className="notice">Ehhez a fejezethez a Cornell-jegyzet most nem tölthető be.</p>;
  return <section className="konyv-jegyzet" aria-label="Cornell-jegyzet"><h2 className="konyv-noprint">Cornell-jegyzet</h2><Cornell key={lesson.key} ch={ch} meta={meta} title={cim} storeKey={lesson.key} subject={subject} szint={szint} nyitva={nyitva} setNyitva={setNyitva} /></section>;
}

const Megoldas = ({ children, onOpen }) => <details className="kf-meg" onToggle={(e) => e.currentTarget.open && onOpen?.()}><summary>Megoldás</summary>{children}</details>;

function ErettsegiFeladat({ t, lv, sor }) {
  const [nyitva, setNyitva] = useState(false);
  const items = (t.items || []).filter((x) => x.t !== 'key');
  return (
    <article className="kf">
      <h4>{sor}. {t.head.replace(/^\d+\.\s*/, '')} <span className="kf-szint">{t.essay ? 'esszé, ' : ''}{lv === 'e' ? 'emelt szint' : 'középszint'}</span></h4>
      {t.img.map((u) => <img key={u} src={abs(u)} alt={`${t.head}, a feladat a feladatgyűjteményből`} loading="lazy" />)}
      <Megoldas onOpen={() => setNyitva(true)}>
        {items.map((it, j) => <div key={j} className="kf-valasz"><p><b>{it.k}</b> {it.a}</p>{it.x && it.x !== it.a && <p className="small muted">{it.x}</p>}</div>)}
        {nyitva && t.key?.map((u) => <img key={u} src={abs(u)} alt="Hivatalos megoldókulcs" />)}
        {!items.length && !t.key?.length && <p className="small muted">Ehhez a feladathoz még nincs kidolgozott megoldás.</p>}
      </Megoldas>
      <p className="small konyv-noprint"><Link to={`/erettsegi-feladatok/${t.id}`}>Megoldom kitölthető mezőkkel, ellenőrzéssel</Link></p>
    </article>
  );
}

// meta: { title, from, to, scope }, szoveg: a fejezet szövege és jegyzete, temak: a követelmény témaköreinek kulcsai
export function KonyvFeladatok({ lesson, meta, subject, szint, szoveg, temak }) {
  const [fgy, setFgy] = useState(null);
  useEffect(() => {
    if (subject !== 'tortenelem') return undefined;
    let on = true;
    Promise.all([loadTasks('k'), loadTasks('e')]).then(([k, e]) => on && setFgy(pick([...k.map((t) => ({ t, lv: 'k' })), ...e.map((t) => ({ t, lv: 'e' }))], meta)));
    return () => { on = false; };
  }, [lesson.key]);
  const erettsegi = (fgy || []).filter((x) => szint === 'emelt' || x.lv === 'k');
  const items = useReqItems(subject, meta.from, meta.to, szint);
  const par = useMemo(() => (szoveg && items.length ? parosito(collectReqs(szoveg, items), `${lesson.key}:${szint}`) : null), [szoveg, items, lesson.key, szint]);
  const kerdesek = useMemo(() => bankKerdesek(SZINTFELMERO[subject], szint, temak, `${meta.title} ${szoveg}`), [szoveg, szint, lesson.key]);
  const oh = subject === 'foldrajz' ? [...new Map(temak.flatMap((k) => OH_FOLDRAJZ[k] || []).map((x) => [x[0], x])).values()] : [];
  return (
    <section className="kfs">
      <h2>Érettségi gyakorló feladatok</h2>
      {erettsegi.length > 0 && <>
        {erettsegi.map(({ t, lv }, i) => <ErettsegiFeladat key={t.id} t={t} lv={lv} sor={i + 1} />)}
        <p className="small muted">{[...new Set(erettsegi.map((x) => x.lv))].map(sourceLine).join(' ')}</p>
      </>}
      {kerdesek.length > 0 && <div className="kf"><h4>Feleletválasztós kérdések</h4><ol>
        {kerdesek.map((q) => { const v = kever(q.valaszok, q.kerdes); return (
          <li key={q.kerdes}>{q.forras && <blockquote className="tt-idezet">{q.forras.szoveg}{q.forras.hely ? ` (${q.forras.hely})` : ''}</blockquote>}<p>{q.kerdes}</p>
            <ol type="A">{v.map((x) => <li key={x}>{x}</li>)}</ol>
            <Megoldas><p><b>{BETU[v.indexOf(q.valaszok[0])]}</b>: {q.valaszok[0]}. {q.magyarazat}</p></Megoldas></li>); })}
      </ol></div>}
      {par && <div className="kf"><h4>Párosító: melyik meghatározás melyik fogalomhoz tartozik?</h4>
        <div className="kf-par">
          <ol>{par.bal.map((t) => <li key={t}>{t} <span aria-hidden="true">……</span></li>)}</ol>
          <ol type="A">{par.jobb.map((x) => <li key={x}>{x}</li>)}</ol>
        </div>
        <Megoldas><p>{par.megoldas.map((m, i) => `${i + 1}. ${BETU[m]}`).join(', ')}</p></Megoldas>
      </div>}
      {!par && !kerdesek.length && !erettsegi.length && <p className="muted">Válaszolj a jegyzet bal oldali kérdéseire a jobb oldal letakarásával.</p>}
      {oh.length > 0 && <div className="konyv-noprint"><h3>Az Oktatási Hivatal feladatgyűjteménye a témához</h3><ul>{oh.map(([id, c]) => <li key={id}><Link to={`/tananyagok/${id}`}>{c}</Link></li>)}</ul><p><Link to="/topografia">Topográfiai gyakorlás térképen</Link></p></div>}
    </section>
  );
}
