import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';
import { lablecIndit } from './nyomtatas/lablec.js';
import './ui/ui.css';
import './jegyzet-tordeles.css';
import './nyitooldal.css';
import './fabAutoHide.js';
import { initSentry } from './sentry.js';
import { getStudent } from './student.js';
import { jegyLegfeljebb } from './fajlJegy.js';

lablecIndit(); // TöriFlow-jelölés minden nyomtatott lapon

initSentry();

// belépett diáknál a tananyagfájlok jegye az első kirajzolás előtt kell, különben a képek jegy nélkül kérnék magukat
const diak = getStudent();
const indul = diak ? jegyLegfeljebb({ ki: diak.memberId, token: diak.token }, 2500) : Promise.resolve();
indul.finally(() => createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
));

// Új közzététel után a régi programrészek eltűnnek: ilyenkor egyszer automatikusan újratöltünk
window.addEventListener('vite:preloadError', (e) => {
  try { if (sessionStorage.getItem('korter-reloaded')) return; sessionStorage.setItem('korter-reloaded', '1'); } catch { return; }
  e.preventDefault(); window.location.reload();
});
setTimeout(() => { try { sessionStorage.removeItem('korter-reloaded'); } catch { /* */ } }, 10000);

// Új változat figyelése: ha közben új közzététel történt, az oldal magától frissül (megnyitáskor, visszaváltáskor, 5 percenként)
async function checkVersion() {
  if (!import.meta.env.PROD) return;
  try {
    const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
    const { v } = await r.json();
    if (v && v !== __BUILD__) {
      if (sessionStorage.getItem('korter-ver') === v) return; // ugyanerre már frissítettünk egyszer
      sessionStorage.setItem('korter-ver', v);
      window.location.reload();
    }
  } catch { /* nincs net */ }
}
checkVersion();
setInterval(checkVersion, 5 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkVersion(); });

// Telepíthető alkalmazás (PWA): service worker regisztrálása
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}

// Közzététel közben a böngésző néha üres stíluslapot tárol el (formázás nélküli, „csupasz” oldal).
// Ha a stílusok nem érvényesek, a stíluslapot gyorsítótár nélkül újratöltjük.
function fixEmptyCss() {
  if (getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()) return;
  document.querySelectorAll('link[rel="stylesheet"][href*="assets/"]').forEach((l) => {
    const n = l.cloneNode();
    n.href = `${l.href.split('?')[0]}?r=${Date.now()}`;
    l.after(n);
  });
}
fixEmptyCss();
window.addEventListener('load', () => setTimeout(fixEmptyCss, 300));
