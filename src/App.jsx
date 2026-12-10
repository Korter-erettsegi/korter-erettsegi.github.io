import { createContext, lazy, Suspense, useContext, useEffect, useState } from 'react';
import { NavLink, Route, Routes, Link, useLocation } from 'react-router-dom';
import { supabase, hasBackend } from './supabase.js';
import Home from './pages/Home.jsx';
import Materials from './pages/Materials.jsx';
const MaterialDetail = lazy(() => import('./pages/MaterialDetail.jsx'));
const Lexikon = lazy(() => import('./pages/Lexikon.jsx'));
const Porgeto = lazy(() => import('./pages/Porgeto.jsx'));
import Essays from './pages/Essays.jsx';
const EssayDetail = lazy(() => import('./pages/EssayDetail.jsx'));
const Teacher = lazy(() => import('./pages/Teacher.jsx'));
const MaterialEditor = lazy(() => import('./pages/MaterialEditor.jsx'));

// ---------- Bejelentkezési állapot ----------
const AuthCtx = createContext({ session: null, isTeacher: false, ready: false });
export const useAuth = () => useContext(AuthCtx);

function AuthProvider({ children }) {
  const [state, setState] = useState({ session: null, isTeacher: false, ready: !hasBackend });

  useEffect(() => {
    if (!supabase) return;
    const check = async (session) => {
      let isTeacher = false;
      if (session) {
        const { data } = await supabase.rpc('is_teacher');
        isTeacher = data === true;
      }
      setState({ session, isTeacher, ready: true });
    };
    supabase.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      // a callbackben nem hívunk közvetlenül Supabase-t (holtpont elkerülése)
      setTimeout(() => check(session), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return <AuthCtx.Provider value={state}>{children}</AuthCtx.Provider>;
}

// ---------- Elrendezés ----------
const NAV = [
  ['/', 'Kezdőlap', true],
  ['/tananyagok', 'Tananyagok'],
  ['/kovetelmenyek', 'Követelmények'],
  ['/porgeto', 'Pörgető'],
  ['/esszemuhely', 'Esszéműhely'],
];

function useTheme() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('kortar-theme') === 'dark'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('kortar-theme', dark ? 'dark' : 'light'); } catch { /* nincs tárhely */ }
  }, [dark]);
  return [dark, setDark];
}

function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useTheme();
  const { isTeacher } = useAuth();
  const loc = useLocation();
  useEffect(() => { setOpen(false); }, [loc.pathname]);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <img src="./logo-128.png" alt="" width="34" height="34" />
          <span>KorTér</span>
        </Link>
        <nav className={open ? 'nav open' : 'nav'}>
          {NAV.map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end}>{label}</NavLink>
          ))}
        </nav>
        <div className="topbar-actions">
          <button className="icon-btn" onClick={() => setDark(!dark)} title="Világos / sötét mód" aria-label="Világos / sötét mód">
            {dark ? '☀' : '☾'}
          </button>
          <Link to="/tanar" className="btn btn-primary btn-sm">{isTeacher ? 'Tanári felület' : 'Tanári belépés'}</Link>
          <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="Menü">☰</button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>KorTér · érettségi felkészítő történelemből és földrajzból</span>
        <span>A lexikon és az esszék magyarázatai MI segítségével készültek, tanári ellenőrzésük folyamatos.</span>
        <a href="https://www.oktatas.hu/kozneveles/erettsegi/feladatsorok" target="_blank" rel="noreferrer">
          Hivatalos érettségi feladatsorok (Oktatási Hivatal)
        </a>
      </div>
    </footer>
  );
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="container page">
      <h1>Nincs ilyen oldal</h1>
      <p><Link to="/">Vissza a kezdőlapra</Link></p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ScrollTop />
      <Header />
      <main>
        <Suspense fallback={<div className="container page"><p className="muted">Betöltés…</p></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tananyagok" element={<Materials />} />
          <Route path="/tananyagok/:id" element={<MaterialDetail />} />
          <Route path="/kovetelmenyek" element={<Lexikon />} />
          <Route path="/porgeto" element={<Porgeto />} />
          <Route path="/esszemuhely" element={<Essays />} />
          <Route path="/esszemuhely/:id" element={<EssayDetail />} />
          <Route path="/tanar" element={<Teacher />} />
          <Route path="/tanar/uj" element={<MaterialEditor />} />
          <Route path="/tanar/szerkeszt/:id" element={<MaterialEditor />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />
    </AuthProvider>
  );
}
