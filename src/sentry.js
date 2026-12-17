// Hibakövetés: ha a config.js-ben meg van adva a SENTRY_DSN, a böngészőben történt hibák
// a Sentrybe kerülnek. Személyes adatot nem küld (nincs név, becenév, token, IP-cím, képernyőfelvétel).
import { SENTRY_DSN } from './config.js';

const SECRET_KEYS = /token|pin|password|jelszo|apikey|authorization/i;
function scrub(obj, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 4) return obj;
  for (const k of Object.keys(obj)) {
    if (SECRET_KEYS.test(k)) obj[k] = '[törölve]';
    else scrub(obj[k], depth + 1);
  }
  return obj;
}
const cleanUrl = (u) => String(u || '').replace(/([?&](?:token|pin|code|kod)=)[^&#]*/gi, '$1[törölve]');

export async function initSentry() {
  if (!SENTRY_DSN || !import.meta.env.PROD) return;
  try {
    const Sentry = await import('@sentry/react');
    Sentry.init({
      dsn: SENTRY_DSN,
      release: typeof __BUILD__ !== 'undefined' ? String(__BUILD__) : undefined,
      sendDefaultPii: false,
      tracesSampleRate: 0,
      // a böngészőbővítmények és a hálózati megszakadások zaját nem küldjük
      ignoreErrors: ['ResizeObserver loop', 'Non-Error promise rejection', 'Load failed', 'Failed to fetch', 'NetworkError', 'AbortError'],
      denyUrls: [/extensions\//i, /^chrome:\/\//i, /^moz-extension:\/\//i, /^safari-web-extension:\/\//i],
      beforeBreadcrumb(b) {
        if (b.category === 'console') return null;
        if (b.data?.url) b.data.url = cleanUrl(b.data.url);
        return b;
      },
      beforeSend(ev) {
        if (ev.request?.url) ev.request.url = cleanUrl(ev.request.url);
        delete ev.user;
        scrub(ev.extra); scrub(ev.contexts);
        return ev;
      },
    });
    Sentry.setTag('szerep', location.hash.startsWith('#/tanar') ? 'tanar' : 'diak');
  } catch { /* a hibakövetés nem akadályozhatja az oldalt */ }
}
