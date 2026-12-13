// „📲 Telepítés” gomb: Androidon/számítógépen a böngésző telepítőjét hívja, iPhone-on megmutatja a teendőt.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

let deferred = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('korter-can-install')); });
}
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
// Alkalmazásba épített böngésző (Messenger, Facebook, Instagram, TikTok stb.): ezekből nem lehet telepíteni
const inApp = () => /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|; wv\)/i.test(navigator.userAgent);
const isBrave = () => !!navigator.brave;
const isAndroid = () => /android/i.test(navigator.userAgent);
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export default function InstallButton({ className = 'btn' }) {
  const [can, setCan] = useState(!!deferred);
  const [help, setHelp] = useState(false);
  const [copied, setCopied] = useState(false);
  const [done, setDone] = useState(standalone());
  useEffect(() => {
    const on = () => setCan(true);
    const inst = () => { setDone(true); deferred = null; };
    window.addEventListener('korter-can-install', on); window.addEventListener('appinstalled', inst);
    return () => { window.removeEventListener('korter-can-install', on); window.removeEventListener('appinstalled', inst); };
  }, []);
  if (done) return null;
  const click = async () => {
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice; if (r.outcome === 'accepted') setDone(true); deferred = null; setCan(false); }
    else setHelp(true);
  };
  return (
    <>
      <button className={className} onClick={click} title="A KorTér telepítése alkalmazásként (számítógépre, telefonra)"><span aria-hidden="true">📲</span><span className="inst-txt"> Telepítés</span></button>
      {help && createPortal(
        <div className="room-picker" role="dialog" aria-modal="true" onClick={() => setHelp(false)}>
          <div className="rp-box install-box" onClick={(e) => e.stopPropagation()}>
            <div className="rp-head"><h2>📲 KorTér telepítése</h2><button className="icon-btn" onClick={() => setHelp(false)} aria-label="Bezárás">✕</button></div>
            {inApp() ? (
              <>
                <p className="install-warn">⚠️ Most a <b>Messenger</b> (vagy más alkalmazás) <b>beépített böngészőjében</b> vagy – innen nem lehet telepíteni. Előbb nyisd meg az oldalt {isIOS() ? <>a <b>Safariban</b></> : <>a saját böngésződben (<b>Chrome, Brave, Edge, Samsung Internet</b>)</>}:</p>
                <ol>
                  <li>Koppints a jobb felső <b>⋯</b> (vagy ⋮) menüre → <b>{isIOS() ? 'Megnyitás Safariban' : 'Megnyitás böngészőben / Megnyitás Chrome-ban'}</b>.</li>
                  <li>A megnyílt böngészőben koppints újra a <b>📲 Telepítés</b> gombra{isIOS() ? ', majd: Megosztás → Hozzáadás a Főképernyőhöz' : ''}.</li>
                </ol>
                <div className="row gap wrap">
                  {isAndroid() && <a className="btn btn-primary" href={`intent://${location.host}${location.pathname}${location.hash}#Intent;scheme=https;end`}>🌐 Megnyitás böngészőben</a>}
                  <button className="btn" onClick={() => { navigator.clipboard?.writeText(location.href).then(() => setCopied(true), () => {}); }}>{copied ? '✓ Link kimásolva' : '🔗 Link másolása'}</button>
                </div>
                {copied && <p className="small muted">Illeszd be a linket a böngésződ címsorába.</p>}
              </>
            ) : isIOS() ? (
              <ol>
                <li>Nyisd meg az oldalt a <b>Safari</b> böngészőben.</li>
                <li>Koppints a <b>Megosztás</b> gombra (négyzet felfelé mutató nyíllal).</li>
                <li>Válaszd: <b>Hozzáadás a Főképernyőhöz</b>, majd <b>Hozzáadás</b>.</li>
              </ol>
            ) : (
              <ol>
                {isBrave() && isAndroid() && <li className="install-warn"><b>Brave (Android):</b> ⋮ menü (jobb felül vagy jobb alul) → <b>Hozzáadás a kezdőképernyőhöz</b> → <b>Telepítés</b>. Ha nem jelenik meg, kapcsold ki erre az oldalra a Brave Shields pajzsot (oroszlán ikon a címsorban), és töltsd újra.</li>}
                <li><b>Android (Chrome, Brave, Edge):</b> ⋮ menü → <b>Alkalmazás telepítése</b> / <b>Hozzáadás a kezdőképernyőhöz</b>.</li>
                <li><b>Samsung Internet:</b> ≡ menü → <b>Oldal hozzáadása</b> → <b>Kezdőképernyő</b>.</li>
                <li><b>Számítógép (Chrome, Edge):</b> a címsor jobb oldalán a <b>telepítés ikon</b> (monitor nyíllal), vagy ⋮ menü → <b>KorTér telepítése</b>.</li>
                <li>Mac Safari: <b>Fájl → Hozzáadás a Dockhoz</b>.</li>
              </ol>
            )}
            <p className="small muted">Utána a KorTér saját ikonnal indul, külön ablakban, mint egy alkalmazás.</p>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
