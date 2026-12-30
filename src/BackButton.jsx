// „← Vissza” gomb minden oldalon: az alkalmazáson belül megjegyzi, honnan jött a diák
// (pl. tananyag → forrás), és egy kattintással oda tér vissza – a telepített alkalmazásban is, ahol nincs böngészős vissza gomb.
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const KEY = 'kortar-back-stack';
const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch { return []; } };
const write = (s) => { try { sessionStorage.setItem(KEY, JSON.stringify(s.slice(-30))); } catch { /* nincs tárhely */ } };
const pageTitle = () => {
  const h = document.querySelector('main h1, .container h1, h1');
  return (h?.textContent || document.title || '').replace(/\s+/g, ' ').trim().slice(0, 60);
};

// savban: játék közben a kilépősáv jobb szélén áll (GameExit.jsx), máshol lebeg
export default function BackButton({ savban = false }) {
  const loc = useLocation();
  const nav = useNavigate();
  const [stack, setStack] = useState(read);
  const here = loc.pathname + loc.search;

  useEffect(() => {
    let s = read();
    const top = s[s.length - 1];
    if (top && top.path.split('?')[0] === loc.pathname) {
      s[s.length - 1] = { ...top, path: here }; // ugyanaz az oldal (pl. fülváltás): csak frissítjük
    } else if (s.length > 1 && s[s.length - 2].path === here) {
      s = s.slice(0, -1); // visszaléptünk
    } else {
      s = s.concat({ path: here, title: '' });
    }
    write(s); setStack(s);
    // az oldal címét kicsit később olvassuk ki, amikor már megjelent
    const t = setTimeout(() => {
      const cur = read(); const last = cur[cur.length - 1];
      if (last && last.path.split('?')[0] === loc.pathname) { last.title = pageTitle(); write(cur); }
    }, 1200);
    return () => clearTimeout(t);
  }, [here]);

  const [nearFooter, setNearFooter] = useState(false);
  useEffect(() => {
    const check = () => {
      const f = document.querySelector('.footer');
      setNearFooter(Boolean(f && f.getBoundingClientRect().top < window.innerHeight - 40));
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [here]);
  const prev = stack.length > 1 ? stack[stack.length - 2] : null;
  if (!prev || loc.pathname === '/') return null;
  const back = () => {
    const s = read().slice(0, -1); write(s); setStack(s);
    nav(prev.path);
  };
  return (
    <button className={`back-btn no-print${savban ? ' back-sor' : nearFooter ? ' near-footer' : ''}`} onClick={back} title={`Vissza ide: ${prev.title || prev.path}`}>
      ← Vissza{prev.title ? <span>: {prev.title}</span> : null}
    </button>
  );
}
