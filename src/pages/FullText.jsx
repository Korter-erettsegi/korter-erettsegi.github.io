// „📖 Teljes tananyag”: a fejezet szövege pontosan a PDF-ből, tagolva (címek, rövid bekezdések vagy mondatonként pontok),
// az érettségi követelmények kiemelésével a választott szinten.
import PageZoom from '../PageZoom.jsx';
import { useMemo, useState } from 'react';
import { markup } from '../pdfText.js';
import { pdfSzakaszok } from '../tagolas.js';
import TananyagSzoveg from '../TananyagSzoveg.jsx';
import PdfPages from '../PdfPages.jsx';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// a hozzá tartozó OH-tankönyvi lecke(k) oldalai (Történelem 9–12. tankönyv)
export function TkPages({ tk }) {
  const [z, setZ] = useState(null);
  if (!tk?.length) return null;
  const all = tk.flatMap((l) => Array.from({ length: l.p1 - l.p0 + 1 }, (_, i) => ({ l, p: l.p0 + i, src: new URL(`tortk/${l.b}/${l.p0 + i}.webp`, document.baseURI).href })));
  return (
    <div className="tk-pages">
      <p className="small muted no-print" style={{ margin: '0 0 6px' }}>📗 A témához tartozó lecke a középiskolai <b>Történelem tankönyvből</b> (Oktatási Hivatal, NAT 2020). 🔍 Koppints egy oldalra a nagyításhoz – nagyítva húzással mozgathatod.</p>
      {tk.map((l) => (
        <section key={`${l.b}-${l.n}`} className="tk-lesson">
          <h3>Történelem {l.b}. · {l.n}. lecke: {l.t} <span className="small muted">({l.p0}–{l.p1}. oldal)</span></h3>
          <div className="pdfp-pages">
            {all.filter((x) => x.l === l).map((x) => <img key={x.src} className="pdfp-page pz-open" src={x.src} alt={`${l.b}. tankönyv, ${x.p}. oldal`} loading="lazy" style={{ width: '100%', maxWidth: 1000 }} onClick={() => setZ(all.indexOf(x))} />)}
          </div>
        </section>
      ))}
      {z != null && <PageZoom srcs={all.map((x) => x.src)} captions={all.map((x) => `Történelem ${x.l.b}. tankönyv · ${x.l.n}. ${x.l.t} · ${x.p}. oldal`)} start={z} onClose={() => setZ(null)} />}
    </div>
  );
}

export default function FullText({ secs, from, images, body, loading, error, pdfUrl, pageImgs, tk, subject, era, fajta }) {
  const [zoomAt, setZoomAt] = useState(null);
  const [view, setView] = useState('tagolt'); // tagolt | pontok | pdf
  const kesz = useMemo(() => (secs?.length ? { secs: pdfSzakaszok(secs, (x, p) => markup(esc(x), p), view), text: secs.flatMap((s) => [s.h || '', ...(s.paras || []).map((p) => p.t)]).join('\n') } : null), [secs, view]);
  const lap = { subject, from: era?.from, to: era?.to, fajta };
  const [tkOnly, setTkOnly] = useState(false);
  if (tk?.length && (tkOnly || (!secs?.length && !body)) && !loading) return (
    <div className="fulltext">
      {(secs?.length > 0 || body) && <button className="btn btn-sm no-print" onClick={() => setTkOnly(false)}>← Vissza a tananyag szövegéhez</button>}
      <TkPages tk={tk} />
    </div>
  );
  if (loading) return <div className="study-loading"><span className="spinner" /> A PDF szövegének kinyerése és rendszerezése…</div>;
  if (error) return <p className="error">{error}</p>;
  if (!secs?.length && images?.length) return (
    <div className="fulltext">
      <p className="small muted">Ez a tananyag <b>illusztrált tanulólap</b> (kép), nem szöveges PDF. A teljes lap itt látható; a Vázlat, a Cornell-jegyzet és a többi fül a Mentor feldolgozását mutatja.</p>
      <div className="zoomable">{images.map((im) => <img key={im.url} src={im.url} alt={im.name} style={{ width: '100%', height: 'auto', borderRadius: 8, display: 'block', margin: '8px 0', cursor: 'zoom-in' }} />)}</div>
    </div>
  );
  if (!secs?.length && body) return (
    <div className="fulltext">
      <p className="small muted row space wrap gap"><span>A fejezet <b>teljes szövege</b>, ahogy a tananyagba fel lett töltve.</span>
        {tk?.length > 0 && <button className="btn btn-sm no-print" onClick={() => setTkOnly(true)}>📗 Tankönyvi oldalak ({[...new Set(tk.map((l) => `${l.b}.`))].join(', ')} évf.)</button>}</p>
      <TananyagSzoveg body={body} {...lap} />
    </div>
  );
  if (!secs?.length) return <p className="muted">Ehhez a fejezethez nincs szöveges PDF (a tananyag Word-fájl, kép vagy beszkennelt oldal). Ilyenkor a Vázlat fül a Mentor feldolgozását mutatja.</p>;
  return (
    <div className="fulltext">
      <div className="row space wrap no-print">
        <p className="small muted" style={{ margin: 0 }}>{view === 'pdf' ? <>A <b>tankönyv PDF-je</b> pontosan ezzel az alfejezettel.</> : <>{from?.length ? <>A témához tartozó <b>tananyag-PDF</b>: {from.join('; ')}. </> : null}A fejezet <b>teljes szövege a PDF-ből</b>, szó szerint – csak rendszerezve. Semmi nem marad ki belőle. A tankönyv kiemelései (<b>félkövér</b>, <i>dőlt</i>) megmaradnak.</>}</p>
        <div className="seg" role="group" aria-label="Nézet">
          <button className={view === 'tagolt' ? 'on' : ''} onClick={() => setView('tagolt')}>¶ Tagolt szöveg</button>
          <button className={view === 'pontok' ? 'on' : ''} onClick={() => setView('pontok')}>• Pontokba szedve</button>
          {(pdfUrl || pageImgs?.length) && <button className={view === 'pdf' ? 'on' : ''} onClick={() => setView('pdf')}>📄 {pageImgs?.length ? 'Tankönyvi oldalak' : tk?.length ? 'Tananyag PDF' : 'Tankönyvi PDF'}</button>}
          {tk?.length > 0 && <button onClick={() => setTkOnly(true)}>📗 Tankönyv ({[...new Set(tk.map((l) => `${l.b}.`))].join(', ')} évf.)</button>}
        </div>
      </div>
      {view === 'pdf' && pageImgs?.length ? <div className="pdfp-pages"><p className="small muted no-print" style={{ margin: 0 }}>🔍 Koppints egy oldalra a nagyításhoz – nagyítva húzással mozgathatod.</p>{pageImgs.map((u, k) => <img key={u} className="pdfp-page pz-open" src={new URL(u, document.baseURI).href} alt={`${k + 1}. oldal`} loading="lazy" style={{ width: '100%', maxWidth: 1000 }} onClick={() => setZoomAt(k)} />)}{zoomAt != null && <PageZoom srcs={pageImgs.map((u) => new URL(u, document.baseURI).href)} start={zoomAt} onClose={() => setZoomAt(null)} />}</div> : view === 'pdf' && pdfUrl ? <PdfPages url={pdfUrl} /> : <TananyagSzoveg kesz={kesz} {...lap} />}
    </div>
  );
}
