// „📲 Telepítés” gomb minden platformra.
// Ha a böngésző felkínálja (Chrome, Edge, Brave, Opera, Samsung Internet stb. Androidon és számítógépen),
// egy koppintással telepít; ha nem, felismeri az eszközt és a böngészőt, és pontosan azt a teendőt mutatja.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

let deferred = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('korter-can-install')); });
}
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

// Eszköz és böngésző felismerése
export function detectEnv() {
  const ua = navigator.userAgent || '';
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /android/i.test(ua);
  const mac = !ios && /Macintosh|Mac OS X/i.test(ua);
  const os = ios ? 'ios' : android ? 'android' : mac ? 'mac' : /Windows/i.test(ua) ? 'windows' : /CrOS/i.test(ua) ? 'chromeos' : 'linux';
  const app = /FBAN|FBAV|FB_IAB|FBIOS|Messenger/i.test(ua) ? 'Messenger / Facebook'
    : /Instagram/i.test(ua) ? 'Instagram'
      : /TikTok|musical_ly|BytedanceWebview/i.test(ua) ? 'TikTok'
        : /Snapchat/i.test(ua) ? 'Snapchat'
          : /Line\//i.test(ua) ? 'LINE'
            : /MicroMessenger/i.test(ua) ? 'WeChat'
              : /Viber/i.test(ua) ? 'Viber'
                : /; wv\)/.test(ua) ? 'egy alkalmazás' : '';
  let br = 'other';
  if (ios) br = /CriOS/i.test(ua) ? 'chrome' : /FxiOS/i.test(ua) ? 'firefox' : /EdgiOS/i.test(ua) ? 'edge' : /OPiOS|OPT\//i.test(ua) ? 'opera' : /Safari/i.test(ua) ? 'safari' : 'other';
  else if (/SamsungBrowser/i.test(ua)) br = 'samsung';
  else if (/Edg\//i.test(ua)) br = 'edge';
  else if (/OPR\/|Opera/i.test(ua)) br = 'opera';
  else if (/Firefox\//i.test(ua)) br = 'firefox';
  else if (navigator.brave) br = 'brave';
  else if (/YaBrowser/i.test(ua)) br = 'yandex';
  else if (/MiuiBrowser|XiaoMi/i.test(ua)) br = 'miui';
  else if (/HuaweiBrowser/i.test(ua)) br = 'huawei';
  else if (/Vivaldi/i.test(ua)) br = 'vivaldi';
  else if (/Chrome\//i.test(ua)) br = 'chrome';
  else if (/Safari\//i.test(ua)) br = 'safari';
  return { os, br, app };
}

const BR_NAME = { chrome: 'Chrome', safari: 'Safari', firefox: 'Firefox', edge: 'Edge', opera: 'Opera', brave: 'Brave', samsung: 'Samsung Internet', yandex: 'Yandex', miui: 'Mi böngésző', huawei: 'Huawei böngésző', vivaldi: 'Vivaldi', other: 'ismeretlen böngésző' };
const OS_NAME = { ios: 'iPhone / iPad', android: 'Android', mac: 'Mac', windows: 'Windows', chromeos: 'Chromebook', linux: 'Linux' };

// A felismert környezethez tartozó lépések
function stepsFor({ os, br }) {
  const B = (t) => <b>{t}</b>;
  if (os === 'ios') {
    if (br === 'safari') return [<>Koppints a {B('Megosztás')} gombra (négyzet felfelé mutató nyíllal – iPhone-on alul, iPaden felül).</>, <>Görgess le, és válaszd: {B('Főképernyőhöz adás')}.</>, <>Koppints a {B('Hozzáadás')} gombra.</>];
    if (br === 'chrome' || br === 'edge') return [<>Koppints a címsor melletti {B('Megosztás')} ikonra (négyzet nyíllal).</>, <>Válaszd: {B('Főképernyőhöz adás')}.</>, <>Ha nincs ilyen pont: nyisd meg az oldalt a {B('Safariban')}, és ott add hozzá.</>];
    return [<>iPhone-on a legbiztosabb a {B('Safari')}: másold ki a linket, és nyisd meg Safariban.</>, <>Safariban: {B('Megosztás')} → {B('Főképernyőhöz adás')} → {B('Hozzáadás')}.</>];
  }
  if (os === 'android') {
    if (br === 'samsung') return [<>Koppints a címsorban a {B('telepítés')} ikonra (lefelé mutató nyíl), ha látod.</>, <>Vagy: jobb alul {B('≡ menü')} → {B('Oldal hozzáadása')} → {B('Kezdőképernyő')}.</>];
    if (br === 'firefox') return [<>Koppints a {B('⋮ menüre')} (jobb felül vagy jobb alul).</>, <>Válaszd: {B('Telepítés')} vagy {B('Hozzáadás a kezdőképernyőhöz')}.</>];
    if (br === 'brave') return [<>Koppints a {B('⋮ menüre')} (jobb felül vagy jobb alul).</>, <>Válaszd: {B('Hozzáadás a kezdőképernyőhöz')}, majd {B('Telepítés')}.</>, <>Ha nem jelenik meg: koppints a címsorban az {B('oroszlán')} ikonra, kapcsold ki a pajzsot erre az oldalra, töltsd újra, és próbáld újra.</>];
    if (br === 'miui' || br === 'huawei' || br === 'yandex' || br === 'other') return [<>Keresd a menüben (⋮ vagy ≡) a {B('Hozzáadás a kezdőképernyőhöz')} pontot.</>, <>Ha nincs ilyen: nyisd meg az oldalt {B('Chrome-ban')} – ott biztosan működik.</>];
    return [<>Koppints a {B('⋮ menüre')} (jobb felül{br === 'opera' ? ' vagy jobb alul' : ''}).</>, <>Válaszd: {B('Alkalmazás telepítése')} vagy {B('Hozzáadás a kezdőképernyőhöz')}.</>, <>Erősítsd meg: {B('Telepítés')}.</>];
  }
  // számítógép
  if (br === 'safari') return [<>Menüsor: {B('Fájl')} → {B('Hozzáadás a Dockhoz')} (macOS Sonoma vagy újabb).</>, <>Régebbi macOS-en használd a Chrome-ot vagy az Edge-et.</>];
  if (br === 'firefox') return [<>A Firefox számítógépen nem mindig tud alkalmazást telepíteni. Ha a címsor jobb szélén látsz telepítés ikont, kattints rá.</>, <>Ha nem: nyisd meg az oldalt {B('Chrome-ban')} vagy {B('Edge-ben')} – vagy tedd könyvjelzőbe (Ctrl+D).</>];
  if (br === 'edge') return [<>Kattints a címsor jobb oldalán az {B('Alkalmazás telepítése')} ikonra (három négyzet és egy plusz).</>, <>Vagy: {B('… menü')} → {B('Alkalmazások')} → {B('Az oldal telepítése alkalmazásként')}.</>];
  return [<>Kattints a címsor jobb oldalán a {B('telepítés')} ikonra (monitor lefelé mutató nyíllal).</>, <>Vagy: {B('⋮ menü')} → {B('Mentés és megosztás')} / {B('KorTér telepítése')}.</>];
}

const ALL = [
  ['📱 Android', 'Chrome, Edge, Brave, Opera: ⋮ menü → Alkalmazás telepítése / Hozzáadás a kezdőképernyőhöz. Samsung Internet: ≡ menü → Oldal hozzáadása → Kezdőképernyő. Firefox: ⋮ → Telepítés.'],
  ['🍏 iPhone / iPad', 'Safari: Megosztás (négyzet nyíllal) → Főképernyőhöz adás → Hozzáadás. Újabb iOS-en Chrome-ban és Edge-ben is a Megosztás menüben.'],
  ['💻 Windows, Chromebook, Linux', 'Chrome, Edge, Brave, Opera: telepítés ikon a címsor jobb szélén, vagy a menüben „Telepítés”.'],
  ['🖥️ Mac', 'Safari: Fájl → Hozzáadás a Dockhoz. Chrome / Edge: telepítés ikon a címsorban.'],
  ['💬 Messenger, Instagram, TikTok', 'Ezek beépített böngészőjéből nem lehet telepíteni: ⋯ menü → Megnyitás böngészőben, és ott telepítsd.'],
];

export default function InstallButton({ className = 'btn' }) {
  const [help, setHelp] = useState(false);
  const [copied, setCopied] = useState(false);
  const [done, setDone] = useState(standalone());
  useEffect(() => {
    const inst = () => { setDone(true); deferred = null; };
    window.addEventListener('appinstalled', inst);
    return () => window.removeEventListener('appinstalled', inst);
  }, []);
  if (done) return null;
  const click = async () => {
    if (deferred) {
      try { deferred.prompt(); const r = await deferred.userChoice; if (r.outcome === 'accepted') setDone(true); } catch { setHelp(true); }
      deferred = null;
    } else setHelp(true);
  };
  const env = help ? detectEnv() : null;
  const copy = () => {
    const ok = () => setCopied(true);
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(location.href).then(ok, () => window.prompt('Másold ki a linket:', location.href));
    else window.prompt('Másold ki a linket:', location.href);
  };
  return (
    <>
      <button className={className} onClick={click} title="A KorTér telepítése alkalmazásként (számítógépre, telefonra)"><span aria-hidden="true">📲</span><span className="inst-txt"> Telepítés</span></button>
      {help && createPortal(
        <div className="room-picker" role="dialog" aria-modal="true" onClick={() => setHelp(false)}>
          <div className="rp-box install-box" onClick={(e) => e.stopPropagation()}>
            <div className="rp-head"><h2>📲 KorTér telepítése</h2><button className="icon-btn" onClick={() => setHelp(false)} aria-label="Bezárás">✕</button></div>
            {env.app ? (
              <>
                <p className="install-warn">⚠️ Most a(z) <b>{env.app}</b> beépített böngészőjében vagy – innen nem lehet telepíteni. Előbb nyisd meg az oldalt a telefonod rendes böngészőjében{env.os === 'ios' ? <> (iPhone-on: <b>Safari</b>)</> : ''}:</p>
                <ol>
                  <li>Koppints a jobb felső <b>⋯</b> (vagy ⋮) menüre → <b>{env.os === 'ios' ? 'Megnyitás Safariban / böngészőben' : 'Megnyitás böngészőben'}</b>.</li>
                  <li>A megnyílt böngészőben koppints újra a <b>📲 Telepítés</b> gombra – ott megmutatjuk a pontos lépéseket.</li>
                </ol>
                <div className="row gap wrap">
                  {env.os === 'android' && <a className="btn btn-primary" href={`intent://${location.host}${location.pathname}${location.hash}#Intent;scheme=https;end`}>🌐 Megnyitás böngészőben</a>}
                  <button className="btn" onClick={copy}>{copied ? '✓ Link kimásolva' : '🔗 Link másolása'}</button>
                </div>
                {copied && <p className="small muted">Nyisd meg a böngésződet, és illeszd be a linket a címsorba.</p>}
              </>
            ) : (
              <>
                <p className="small muted m0">Felismert eszköz: <b>{OS_NAME[env.os]}</b> · <b>{BR_NAME[env.br]}</b></p>
                <ol>{stepsFor(env).map((s, i) => <li key={i}>{s}</li>)}</ol>
              </>
            )}
            <p className="small muted">Utána a KorTér saját ikonnal indul, külön ablakban, mint egy alkalmazás.</p>
            <details className="install-all">
              <summary>Más eszköz vagy böngésző? Az összes útmutató</summary>
              <dl>{ALL.map(([h, t]) => <div key={h}><dt>{h}</dt><dd>{t}</dd></div>)}</dl>
            </details>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
