import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

const base = () => window.location.href.split('#')[0];
// Osztálylink: az osztálykód előre ki van töltve a belépésnél, és telefonon magától felugrik a telepítési útmutató
export const classLink = (code) => `${location.origin}${location.pathname}?telepit=1#/?kod=${encodeURIComponent(code)}`;
// Játéklink: belépés után egyből a PIN-kódos játékba visz
export const gameLink = (pin) => `${base()}#/feladatok?pin=${encodeURIComponent(pin)}`;

export const osztalymodLink = (kod) => `${base().split('?')[0]}#/osztalymod/${kod}`;
export const varfoglaloLink = (kod) => `${base().split('?')[0]}#/varfoglalo/osztaly/${kod}`;
export const arenaLink = (id) => `${base().split('?')[0]}#/arena/${id}`;

// Nagy, távolról is beolvasható QR-kód kivetítéshez: fekete a fehéren, szabványos fehér szegéllyel, sötét módban is
export function BelepoQr({ url, nagy = 340 }) {
  const [src, setSrc] = useState('');
  useEffect(() => { QRCode.toDataURL(url, { width: 960, margin: 4, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#ffffff' } }).then(setSrc, () => setSrc('')); }, [url]);
  return <div className="belepo-qr" style={{ '--qr': `${nagy}px` }}>{src && <img src={src} alt="QR-kód a belépéshez" width={nagy} height={nagy} />}</div>;
}

export function QrImage({ url, size = 220, dark = '#1c2433' }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(url, { width: size * 2, margin: 1, color: { dark, light: '#ffffff' } }).then(setSrc).catch(() => setSrc(''));
  }, [url, size, dark]);
  return src ? <img src={src} width={size} height={size} alt="QR-kód a belépéshez" className="qr-img" /> : null;
}

// Felugró ablak: nagy QR-kód kivetítéshez, a link másolható
export function JoinLinkModal({ title, url, note, onClose }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* nincs vágólap */ }
  };
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal join-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row space center-v">
          <h2 className="h3">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Bezárás">✕</button>
        </div>
        <BelepoQr url={url} nagy={360} />
        <p className="muted small">{note}</p>
        <div className="row gap">
          <input className="input grow small" readOnly value={url} onFocus={(e) => e.target.select()} />
          <button className="btn btn-primary" onClick={copy}>{copied ? 'Másolva ✓' : 'Link másolása'}</button>
        </div>
        <div className="row gap mt-s">
          <button className="btn btn-sm" onClick={() => document.querySelector('.join-modal')?.requestFullscreen?.()}>⛶ Kivetítés teljes képernyőn</button>
        </div>
      </div>
    </div>
  );
}
