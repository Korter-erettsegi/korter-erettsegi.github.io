// Honnan érkezett a látogató: a hivatkozó oldal tartományneve, az UTM-címkék és az első oldal. Külső szolgáltatás, süti és ujjlenyomat nélkül.
// Betöltéskor egyszer olvassuk ki, mielőtt a program átirányítana.
const SAJAT = /(^|\.)(toriflow\.hu|toriflow\.pages\.dev|korter-erettsegi\.github\.io|localhost|127\.0\.0\.1)$/;

export function forrasOlvas({ referrer = '', href = '' }) {
  let u; try { u = new URL(href); } catch { return { ref: '', landing: '/' }; }
  const [ut, hq = ''] = u.hash.replace(/^#/, '').split('?');
  const p = u.searchParams; const h = new URLSearchParams(hq);
  const q = (k) => (p.get(k) || h.get(k) || '').trim().slice(0, 80);
  let ref = ''; try { ref = new URL(referrer).hostname.toLowerCase(); } catch { /* nincs hivatkozó oldal */ }
  if (SAJAT.test(ref)) ref = '';
  // a hirdetési azonosító értékét nem mentjük, csak azt, hogy melyik oldalról jött
  if (!ref) ref = q('fbclid') ? 'facebook.com' : q('gclid') ? 'google.com' : '';
  // az osztály- és játékkódot a mentett útvonalból kihagyjuk
  const landing = (ut || '/').replace(/\/[^/]*\d[^/]*/g, '/…').slice(0, 120);
  return { ref, utm_source: q('utm_source'), utm_medium: q('utm_medium'), utm_campaign: q('utm_campaign'), landing };
}

const van = typeof document !== 'undefined';
const mostani = van ? forrasOlvas({ referrer: document.referrer, href: window.location.href }) : { ref: '', landing: '/' };

// aki a böngészőjében kéri, hogy ne kövessék, annál csak a látogatás ténye számít
const kimarad = () => van && (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1');
// automata böngésző (teszt, keresőrobot) nem látogató
export const robot = () => van && (navigator.webdriver === true || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent));

export const latogatasForras = () => (kimarad() ? { landing: mostani.landing } : mostani);

// Első érintés: a böngésző megjegyzi, honnan érkezett először. regi: a mérés bevezetése előtt is járt már itt.
export function elsoForras(kulcs, regi) {
  if (kimarad()) return { elozo: true };
  try {
    const m = JSON.parse(localStorage.getItem(kulcs) || 'null'); if (m) return m;
    const uj = { ...mostani, at: new Date().toISOString(), ...(regi ? { elozo: true } : {}) };
    localStorage.setItem(kulcs, JSON.stringify(uj)); return uj;
  } catch { return mostani; }
}
