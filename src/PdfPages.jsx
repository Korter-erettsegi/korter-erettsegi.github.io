// A tankönyvi (al)fejezet PDF-je oldalanként, képként megjelenítve – telefonon és gépen is ugyanúgy látszik.
import { useEffect, useRef, useState } from 'react';
import { pdfjs } from './pdfText.js';

export default function PdfPages({ url }) {
  const box = useRef(null);
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let off = false;
    const el = box.current;
    (async () => {
      try {
        setState({ loading: true });
        const lib = await pdfjs();
        const r = await fetch(url);
        if (!r.ok) throw new Error(`A PDF nem tölthető le (${r.status}).`);
        const doc = await lib.getDocument({ data: new Uint8Array(await r.arrayBuffer()), isEvalSupported: false }).promise;
        if (off || !el) return;
        el.innerHTML = '';
        const width = Math.min(el.clientWidth || 800, 1000);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        for (let p = 1; p <= doc.numPages; p += 1) {
          const page = await doc.getPage(p);
          const vp0 = page.getViewport({ scale: 1 });
          const scale = width / vp0.width;
          const vp = page.getViewport({ scale: scale * dpr });
          const c = document.createElement('canvas');
          c.width = vp.width; c.height = vp.height;
          c.style.width = `${width}px`; c.style.height = `${vp.height / dpr}px`;
          c.className = 'pdfp-page';
          c.setAttribute('aria-label', `${p}. oldal`);
          el.appendChild(c);
          await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
          if (off) return;
        }
        setState({ pages: doc.numPages });
      } catch (e) { if (!off) setState({ error: e.message }); }
    })();
    return () => { off = true; };
  }, [url]);
  return (
    <div className="pdfp">
      <p className="small muted no-print" style={{ margin: '0 0 8px' }}>
        {state.loading ? 'A PDF betöltése…' : state.error ? <span className="error">{state.error}</span> : `${state.pages} oldal`} · <a href={url} target="_blank" rel="noreferrer">Megnyitás új lapon / letöltés</a>
      </p>
      <div ref={box} className="pdfp-pages" />
    </div>
  );
}
