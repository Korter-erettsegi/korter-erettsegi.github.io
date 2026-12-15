// „📖 Teljes tananyag”: a fejezet szövege pontosan a PDF-ből, rendszerezve (címek, bekezdések, mondatonként pontokba szedve).
import PageZoom from '../PageZoom.jsx';
import { useState } from 'react';
import { hiYears, sentences, markup } from '../pdfText.js';
import { mdToHtml } from '../ai.js';
import PdfPages from '../PdfPages.jsx';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export default function FullText({ secs, from, images, body, loading, error, pdfUrl, pageImgs }) {
  const [zoomAt, setZoomAt] = useState(null);
  const [view, setView] = useState('pontok'); // pontok | szoveg | pdf
  if (loading) return <div className="study-loading"><span className="spinner" /> A PDF szövegének kinyerése és rendszerezése…</div>;
  if (error) return <p className="error">{error}</p>;
  if (!secs?.length && images?.length) return (
    <div className="fulltext">
      <p className="small muted">Ez a tananyag <b>illusztrált tanulólap</b> (kép), nem szöveges PDF. A teljes lap itt látható; a Vázlat, a Cornell-jegyzet és a többi fül a Mentor feldolgozását mutatja.</p>
      {images.map((im) => <a key={im.url} href={im.url} target="_blank" rel="noreferrer"><img src={im.url} alt={im.name} style={{ width: '100%', height: 'auto', borderRadius: 8, display: 'block', margin: '8px 0' }} /></a>)}
    </div>
  );
  if (!secs?.length && body) return <div className="fulltext"><p className="small muted">A fejezet <b>teljes szövege</b>, ahogy a tananyagba fel lett töltve.</p><div dangerouslySetInnerHTML={{ __html: mdToHtml(body) }} /></div>;
  if (!secs?.length) return <p className="muted">Ehhez a fejezethez nincs szöveges PDF (a tananyag Word-fájl, kép vagy beszkennelt oldal). Ilyenkor a Vázlat fül a Mentor feldolgozását mutatja.</p>;
  return (
    <div className="fulltext">
      <div className="row space wrap no-print">
        <p className="small muted" style={{ margin: 0 }}>{view === 'pdf' ? <>A <b>tankönyv PDF-je</b> pontosan ezzel az alfejezettel.</> : <>{from?.length ? <>A témához tartozó <b>tananyag-PDF</b>: {from.join('; ')}. </> : null}A fejezet <b>teljes szövege a PDF-ből</b>, szó szerint – csak rendszerezve. Semmi nem marad ki belőle. A tankönyv kiemelései (<b>félkövér</b>, <i>dőlt</i>) és az évszámok megmaradnak.</>}</p>
        <div className="seg" role="group" aria-label="Nézet">
          <button className={view === 'pontok' ? 'on' : ''} onClick={() => setView('pontok')}>• Pontokba szedve</button>
          <button className={view === 'szoveg' ? 'on' : ''} onClick={() => setView('szoveg')}>¶ Folyó szöveg</button>
          {(pdfUrl || pageImgs?.length) && <button className={view === 'pdf' ? 'on' : ''} onClick={() => setView('pdf')}>📄 {pageImgs?.length ? 'Tankönyvi oldalak' : 'Tankönyvi PDF'}</button>}
        </div>
      </div>
      {view === 'pdf' && pageImgs?.length ? <div className="pdfp-pages"><p className="small muted no-print" style={{ margin: 0 }}>🔍 Koppints egy oldalra a nagyításhoz – nagyítva húzással mozgathatod.</p>{pageImgs.map((u, k) => <img key={u} className="pdfp-page pz-open" src={new URL(u, document.baseURI).href} alt={`${k + 1}. oldal`} loading="lazy" style={{ width: '100%', maxWidth: 1000 }} onClick={() => setZoomAt(k)} />)}{zoomAt != null && <PageZoom srcs={pageImgs.map((u) => new URL(u, document.baseURI).href)} start={zoomAt} onClose={() => setZoomAt(null)} />}</div> : view === 'pdf' && pdfUrl ? <PdfPages url={pdfUrl} /> : secs.map((s, k) => (
        <section key={k} className={`ft-sec lvl${s.level || 2}`}>
          {s.h && <h3>{s.h}</h3>}
          {view === 'pontok' ? (
            <ul>
              {s.paras.flatMap((p, j) => (p.bullet ? [[`${j}`, p.t, p]] : sentences(p.t).map((x, m) => [`${j}-${m}`, x, p])))
                .map(([id, x, p]) => <li key={id} dangerouslySetInnerHTML={{ __html: hiYears(markup(esc(x), p)) }} />)}
            </ul>
          ) : (
            s.paras.map((p, j) => (p.bullet
              ? <p key={j} className="ft-bullet" dangerouslySetInnerHTML={{ __html: `➢ ${hiYears(markup(esc(p.t), p))}` }} />
              : <p key={j} dangerouslySetInnerHTML={{ __html: hiYears(markup(esc(p.t), p)) }} />))
          )}
        </section>
      ))}
    </div>
  );
}
