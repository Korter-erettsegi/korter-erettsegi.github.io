// „📲 Telepítés” gomb: Androidon/számítógépen a böngésző telepítőjét hívja, iPhone-on megmutatja a teendőt.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

let deferred = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('korter-can-install')); });
}
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export default function InstallButton({ className = 'btn' }) {
  const [can, setCan] = useState(!!deferred);
  const [help, setHelp] = useState(false);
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
            {isIOS() ? (
              <ol>
                <li>Nyisd meg az oldalt a <b>Safari</b> böngészőben.</li>
                <li>Koppints a <b>Megosztás</b> gombra (négyzet felfelé mutató nyíllal).</li>
                <li>Válaszd: <b>Hozzáadás a Főképernyőhöz</b>, majd <b>Hozzáadás</b>.</li>
              </ol>
            ) : (
              <ol>
                <li><b>Android (Chrome):</b> jobb felső ⋮ menü → <b>Alkalmazás telepítése</b> / <b>Hozzáadás a kezdőképernyőhöz</b>.</li>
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
