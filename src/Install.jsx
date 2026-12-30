// „📲 Telepítés” gomb minden platformra.
// Ha a böngésző felkínálja (Chrome, Edge, Brave, Opera, Samsung Internet stb. Androidon és számítógépen),
// egy koppintással telepít; ha nem, felismeri az eszközt és a böngészőt, és pontosan azt a teendőt mutatja.
import { lazy, Suspense, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

let deferred = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('korter-can-install')); });
}
export const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

// A QR-kód csak akkor töltődik be, ha kell (a qrcode csomag ne a fő programfájlt hízlalja)
const QrImage = lazy(() => import('./JoinLink.jsx').then((m) => ({ default: m.QrImage })));

// Telepítő link: megnyitáskor magától felugrik a telepítési útmutató (?telepit=1)
export const installLink = () => `${location.origin}${location.pathname}?telepit=1`;
const wantsInstall = () => /[?&]telepit=1/.test(location.search) || /[?&]telepit=1/.test(location.hash);
const dropInstallParam = () => {
  try {
    const u = new URL(location.href);
    u.searchParams.delete('telepit');
    u.hash = u.hash.replace(/([?&])telepit=1&?/, '$1').replace(/[?&]$/, '');
    history.replaceState(history.state, '', u.toString());
  } catch { /* nem baj */ }
};
let autoClaimed = false; // több Telepítés gomb is van az oldalon – csak az egyik nyissa meg magától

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
  const ipad = ios && !/iphone|ipod/i.test(ua);
  const sv = +((ua.match(/Version\/(\d+)/) || [])[1] || 0); // Safari főverzió (iOS 26-tól = iOS verzió)
  return { os, br, app, ipad, sv };
}

const BR_NAME = { chrome: 'Chrome', safari: 'Safari', firefox: 'Firefox', edge: 'Edge', opera: 'Opera', brave: 'Brave', samsung: 'Samsung Internet', yandex: 'Yandex', miui: 'Mi böngésző', huawei: 'Huawei böngésző', vivaldi: 'Vivaldi', other: 'ismeretlen böngésző' };
const OS_NAME = { ios: 'iPhone / iPad', android: 'Android', mac: 'Mac', windows: 'Windows', chromeos: 'Chromebook', linux: 'Linux' };

// SVG ikonok, hogy a diák pontosan azt lássa, amit a telefonján keresnie kell
const IcShare = () => <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
const IcAdd = () => <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
const IcDots = ({ v }) => <span className="inst-glyph" aria-hidden="true">{v ? '⋮' : '⋯'}</span>;
const IcOk = () => <span className="inst-glyph inst-ok" aria-hidden="true">✓</span>;

// Lépések: [ikon, szöveg] – a lehető legrövidebben. arrow: hová mutasson a nyíl a képernyő szélén.
function planFor(env) {
  const { os, br, ipad, sv } = env;
  const B = (t) => <b>{t}</b>;
  if (os === 'ios') {
    if (br === 'safari') {
      if (sv >= 26 && !ipad) return { arrow: 'bottom-right', steps: [
        [<IcDots />, <>Koppints jobb alul a {B('⋯')} gombra, majd a {B('Megosztás')} pontra.</>],
        [<IcAdd />, <>Válaszd: {B('Főképernyőhöz adás')} (ha nem látod, görgess lejjebb).</>],
        [<IcOk />, <>Koppints a {B('Hozzáadás')} gombra. Kész!</>],
      ] };
      return { arrow: ipad ? 'top-right' : 'bottom', steps: [
        [<IcShare />, <>Koppints {ipad ? 'fent' : 'lent középen'} a {B('Megosztás')} gombra.</>],
        [<IcAdd />, <>Görgess le, és válaszd: {B('Főképernyőhöz adás')}.</>],
        [<IcOk />, <>Koppints a {B('Hozzáadás')} gombra. Kész!</>],
      ] };
    }
    if (br === 'chrome' || br === 'edge') return { arrow: br === 'chrome' ? 'top-right' : null, safari: true, steps: [
      [<IcShare />, <>Koppints {br === 'chrome' ? 'fent, a címsor jobb szélén' : 'a menüben'} a {B('Megosztás')} ikonra.</>],
      [<IcAdd />, <>Válaszd: {B('Főképernyőhöz adás')}, majd {B('Hozzáadás')}.</>],
    ] };
    return { arrow: null, safari: true, steps: [[<IcShare />, <>iPhone-on {B('Safariban')} megy a legkönnyebben – koppints lent a {B('Megnyitás Safariban')} gombra.</>]] };
  }
  if (os === 'android') {
    if (br === 'samsung') return { arrow: 'bottom-right', steps: [[<IcDots />, <>Koppints jobb alul a {B('≡ menüre')}.</>], [<IcAdd />, <>{B('Oldal hozzáadása')} → {B('Kezdőképernyő')}.</>]] };
    if (br === 'firefox') return { arrow: 'top-right', steps: [[<IcDots v />, <>Koppints a {B('⋮ menüre')}.</>], [<IcAdd />, <>Válaszd: {B('Telepítés')}.</>]] };
    if (br === 'miui' || br === 'huawei' || br === 'yandex' || br === 'other') return { arrow: null, chrome: true, steps: [[<IcDots v />, <>Ebben a böngészőben nehézkes. Nyisd meg {B('Chrome-ban')} – ott egy gombnyomás.</>]] };
    return { arrow: 'top-right', steps: [[<IcDots v />, <>Koppints jobb felül a {B('⋮ menüre')}.</>], [<IcAdd />, <>Válaszd: {B('Alkalmazás telepítése')} vagy {B('Hozzáadás a kezdőképernyőhöz')}.</>]] };
  }
  // számítógép
  if (br === 'safari') return { arrow: null, steps: [[<IcAdd />, <>Menüsor: {B('Fájl')} → {B('Hozzáadás a Dockhoz')}.</>]] };
  if (br === 'firefox') return { arrow: null, steps: [[<IcAdd />, <>A Firefox ezt nem tudja. Nyisd meg {B('Chrome-ban')} vagy {B('Edge-ben')}, ott egy kattintás.</>]] };
  if (br === 'edge') return { arrow: 'top-right', steps: [[<IcAdd />, <>Kattints a címsor jobb szélén az {B('Alkalmazás telepítése')} ikonra.</>]] };
  return { arrow: 'top-right', steps: [[<IcAdd />, <>Kattints a címsor jobb szélén a {B('telepítés')} ikonra (monitor lefelé nyíllal).</>]] };
}

const ALL = [
  ['📱 Android', 'Chrome, Edge, Brave, Opera: ⋮ menü → Alkalmazás telepítése / Hozzáadás a kezdőképernyőhöz. Samsung Internet: ≡ menü → Oldal hozzáadása → Kezdőképernyő. Firefox: ⋮ → Telepítés.'],
  ['🍏 iPhone / iPad', 'Safari: Megosztás (négyzet nyíllal; iOS 26-on a ⋯ gomb alatt) → Főképernyőhöz adás → Hozzáadás. Chrome-ban: Megosztás ikon a címsorban → Főképernyőhöz adás.'],
  ['💻 Windows, Chromebook, Linux', 'Chrome, Edge, Brave, Opera: telepítés ikon a címsor jobb szélén, vagy a menüben „Telepítés”.'],
  ['🖥️ Mac', 'Safari: Fájl → Hozzáadás a Dockhoz. Chrome / Edge: telepítés ikon a címsorban.'],
  ['💬 Messenger, Instagram, KRÉTA', 'Ezek beépített böngészőjéből nem lehet telepíteni: ⋯ menü → Megnyitás böngészőben (iPhone-on Safariban), és ott telepítsd.'],
];

export default function InstallButton({ className = 'btn' }) {
  const [help, setHelp] = useState(false);
  const [copied, setCopied] = useState(false);
  const [done, setDone] = useState(standalone());
  const [canPrompt, setCanPrompt] = useState(!!deferred);
  useEffect(() => {
    const inst = () => { setDone(true); setHelp(false); deferred = null; };
    const can = () => setCanPrompt(true);
    window.addEventListener('appinstalled', inst);
    window.addEventListener('korter-can-install', can);
    // Telepítő linkről (QR-kód) érkezett: magától felugrik az útmutató
    if (!autoClaimed && wantsInstall()) {
      autoClaimed = true;
      dropInstallParam();
      if (!standalone()) setHelp(true);
    }
    return () => { window.removeEventListener('appinstalled', inst); window.removeEventListener('korter-can-install', can); };
  }, []);
  if (done) return null;
  const prompt = async () => {
    if (!deferred) return false;
    try { deferred.prompt(); const r = await deferred.userChoice; deferred = null; setCanPrompt(false); if (r.outcome === 'accepted') { setDone(true); setHelp(false); } return true; } catch { return false; }
  };
  const click = async () => { if (!(await prompt())) setHelp(true); };
  const env = help ? detectEnv() : null;
  const plan = env && !env.app ? planFor(env) : null;
  const mobile = env && (env.os === 'ios' || env.os === 'android');
  const here = `${location.host}${location.pathname}?telepit=1`;
  const safariHref = `x-safari-https://${here}`;
  const chromeHref = `intent://${here}#Intent;scheme=https;package=com.android.chrome;end`;
  const browserHref = `intent://${here}#Intent;scheme=https;end`;
  const copy = () => {
    const url = installLink();
    const ok = () => setCopied(true);
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(ok, () => window.prompt('Másold ki a linket:', url));
    else window.prompt('Másold ki a linket:', url);
  };
  const arrow = plan && !canPrompt ? plan.arrow : null;
  return (
    <>
      <button className={className} onClick={click} title="A KorTér telepítése alkalmazásként (számítógépre, telefonra)"><span aria-hidden="true">📲</span><span className="inst-txt"> Telepítés</span></button>
      {help && createPortal(
        <div className={`room-picker install-layer${arrow ? ` inst-arrow-${arrow}` : ''}`} role="dialog" aria-modal="true" onClick={() => setHelp(false)}>
          {arrow && <div className="inst-pointer" aria-hidden="true">{arrow.startsWith('top') ? '⬆' : '⬇'}</div>}
          <div className="rp-box install-box" onClick={(e) => e.stopPropagation()}>
            <div className="rp-head"><h2>📲 KorTér a {mobile ? 'telefonodra' : 'gépedre'}</h2><button className="icon-btn" onClick={() => setHelp(false)} aria-label="Bezárás">✕</button></div>
            {canPrompt ? (
              <>
                <p className="m0">Egy gombnyomás, és a KorTér saját ikonnal indul, mint egy alkalmazás.</p>
                <button className="btn btn-primary install-big" onClick={prompt}>📲 Telepítés most</button>
              </>
            ) : env.app ? (
              <>
                <p className="install-warn">⚠️ A(z) <b>{env.app}</b> beépített böngészőjéből nem lehet telepíteni. Nyisd meg {env.os === 'ios' ? 'Safariban' : 'a rendes böngésződben'} – ott ez az ablak újra feljön.</p>
                {env.os === 'ios' && <a className="btn btn-primary install-big" href={safariHref}>🧭 Megnyitás Safariban</a>}
                {env.os === 'android' && <a className="btn btn-primary install-big" href={browserHref}>🌐 Megnyitás böngészőben</a>}
                <p className="small muted">Ha a gomb nem működik: jobb felül <b>⋯</b> → <b>Megnyitás {env.os === 'ios' ? 'Safariban' : 'böngészőben'}</b>, vagy <button className="linklike" onClick={copy}>{copied ? '✓ link kimásolva' : 'másold ki a linket'}</button>.</p>
              </>
            ) : (
              <>
                <ol className="inst-steps">{plan.steps.map(([ic, t], i) => <li key={i}><span className="inst-num">{i + 1}</span><span className="inst-ic">{ic}</span><span>{t}</span></li>)}</ol>
                {plan.safari && <a className="btn btn-primary install-big" href={safariHref}>🧭 Megnyitás Safariban</a>}
                {plan.chrome && <a className="btn btn-primary install-big" href={chromeHref}>🌐 Megnyitás Chrome-ban</a>}
                {arrow && <p className="small muted m0">A villogó nyíl mutatja, hol keresd.</p>}
              </>
            )}
            {!mobile && (
              <div className="inst-qr">
                <Suspense fallback={null}><QrImage url={installLink()} size={132} /></Suspense>
                <p className="small m0"><b>Telefonra?</b> Olvasd be a QR-kódot a telefonod kamerájával – megnyílik a KorTér, és rögtön megmutatja a teendőt.</p>
              </div>
            )}
            <details className="install-all">
              <summary>Más eszköz vagy böngésző?</summary>
              <p className="small muted">Felismert eszköz: <b>{OS_NAME[env.os]}</b> · <b>{BR_NAME[env.br]}</b></p>
              <dl>{ALL.map(([h, t]) => <div key={h}><dt>{h}</dt><dd>{t}</dd></div>)}</dl>
            </details>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
