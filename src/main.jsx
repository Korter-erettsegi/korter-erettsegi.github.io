import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);

// Új közzététel után a régi programrészek eltűnnek: ilyenkor egyszer automatikusan újratöltünk
window.addEventListener('vite:preloadError', (e) => {
  try { if (sessionStorage.getItem('korter-reloaded')) return; sessionStorage.setItem('korter-reloaded', '1'); } catch { return; }
  e.preventDefault(); window.location.reload();
});
setTimeout(() => { try { sessionStorage.removeItem('korter-reloaded'); } catch { /* */ } }, 10000);

// Telepíthető alkalmazás (PWA): service worker regisztrálása
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
