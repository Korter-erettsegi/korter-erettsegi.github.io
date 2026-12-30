// Teljes képernyős doboz: a benne lévő tartalmat (modell, földgömb, idősáv, vezérlők) együtt teszi teljes képernyőre.
// Ha a böngésző nem ismeri a Fullscreen API-t (pl. iPhone Safari), az ablakot tölti ki.
import { useEffect, useRef, useState } from 'react';
import { ContentZoom } from './PageZoom.jsx';

export function useFullscreen() {
  const ref = useRef(null);
  const [real, setReal] = useState(false);
  const [pseudo, setPseudo] = useState(false);
  useEffect(() => {
    const f = () => {
      setReal((document.fullscreenElement || document.webkitFullscreenElement) === ref.current);
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    };
    document.addEventListener('fullscreenchange', f);
    document.addEventListener('webkitfullscreenchange', f);
    return () => { document.removeEventListener('fullscreenchange', f); document.removeEventListener('webkitfullscreenchange', f); };
  }, []);
  useEffect(() => {
    if (!pseudo) return undefined;
    const esc = (e) => { if (e.key === 'Escape') setPseudo(false); };
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; setTimeout(() => window.dispatchEvent(new Event('resize')), 60); };
  }, [pseudo]);
  const on = real || pseudo;
  const toggle = (e) => {
    e?.stopPropagation?.();
    const el = ref.current;
    if (real) { (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); return; }
    if (pseudo) { setPseudo(false); return; }
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) Promise.resolve(req.call(el)).catch(() => setPseudo(true));
    else setPseudo(true);
  };
  return { ref, on, pseudo, toggle };
}

export function FsButton({ fs, className = 'btn btn-sm' }) {
  return (
    <button type="button" className={className} onClick={fs.toggle} title={fs.on ? 'Kilépés a teljes képernyőből (Esc)' : 'Teljes képernyő'}>
      {fs.on ? '✕ Kilépés' : '⛶ Teljes képernyő'}
    </button>
  );
}

export default function FullscreenBox({ children, className = '', ...rest }) {
  const fs = useFullscreen();
  const { ref, on, pseudo } = fs;
  const [zoom, setZoom] = useState(false);
  useEffect(() => { if (!on) setZoom(false); }, [on]);
  return (
    <div ref={ref} {...rest} className={`fs-box ${on ? 'fs-on' : ''} ${pseudo ? 'fs-pseudo' : ''} ${className}`}>
      <FsButton fs={fs} className="btn btn-sm fs-btn" />
      {on && !className.includes('fs-media') && <button type="button" className="btn btn-sm fs-zoom-btn" onClick={() => setZoom(true)} title="Nagyító: mozgasd és nagyítsd ki bármely részét">🔍 Nagyító</button>}
      {zoom && <ContentZoom node={ref.current} wrapClass={className} onClose={() => setZoom(false)} />}
      {children}
    </div>
  );
}
