// „📖 Teljes tananyag”: a fejezet szövege pontosan a PDF-ből, rendszerezve (címek, bekezdések, mondatonként pontokba szedve).
import { useEffect, useState } from 'react';
import { hiYears, sentences } from '../pdfText.js';
import { mdToHtml } from '../ai.js';
import PdfPages from '../PdfPages.jsx';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export default function FullText({ secs, from, images, body, loading, error, pdfUrl }) {
  const [view, setView] = useState(pdfUrl ? 'pdf' : 'pontok'); // pdf | pontok | szoveg
  useEffect(() => { if (pdfUrl) setView('pdf'); }, [pdfUrl]);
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
        <p className="small muted" style={{ margin: 0 }}>{view === 'pdf' ? <>A <b>tankönyv PDF-je</b> pontosan ezzel az alfejezettel. Mellette a szöveg pontokba szedve vagy folyó szövegként is olvasható.</> : <>{from?.length ? <>A témához tartozó <b>tananyag-PDF</b>: {from.join('; ')}. </> : null}A fejezet <b>teljes szövege a PDF-ből</b>, szó szerint – csak rendszerezve. Semmi nem marad ki belőle. Az évszámok ki vannak emelve.</>}</p>
        <div className="seg" role="group" aria-label="Nézet">
          {pdfUrl && <button className={view === 'pdf' ? 'on' : ''} onClick={() => setView('pdf')}>📄 Tankönyvi PDF</button>}
          <button className={view === 'pontok' ? 'on' : ''} onClick={() => setView('pontok')}>• Pontokba szedve</button>
          <button className={view === 'szoveg' ? 'on' : ''} onClick={() => setView('szoveg')}>¶ Folyó szöveg</button>
        </div>
      </div>
      {view === 'pdf' && pdfUrl ? <PdfPages url={pdfUrl} /> : secs.map((s, k) => (
        <section key={k} className={`ft-sec lvl${s.level || 2}`}>
          {s.h && <h3>{s.h}</h3>}
          {view === 'pontok' ? (
            <ul>
              {s.paras.flatMap((p, j) => (p.bullet ? [[`${j}`, p.t]] : sentences(p.t).map((x, m) => [`${j}-${m}`, x])))
                .map(([id, x]) => <li key={id} dangerouslySetInnerHTML={{ __html: hiYears(esc(x)) }} />)}
            </ul>
          ) : (
            s.paras.map((p, j) => (p.bullet
              ? <p key={j} className="ft-bullet" dangerouslySetInnerHTML={{ __html: `• ${hiYears(esc(p.t))}` }} />
              : <p key={j} dangerouslySetInnerHTML={{ __html: hiYears(esc(p.t)) }} />))
          )}
        </section>
      ))}
    </div>
  );
}
