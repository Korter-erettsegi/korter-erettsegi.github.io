import { createPortal } from 'react-dom';
import ClassPicker from './ClassPicker.jsx';
import { ZoomHost } from './PageZoom.jsx';
import { isPreview, previewInfo, startPreview, stopPreview } from './preview.js';
import Hub, { FEATURES, DOORS, useVisibleFeatures } from './pages/Hub.jsx';
import { createContext, lazy, Suspense, useContext, useEffect, useState } from 'react';
import InstallButton from './Install.jsx';
import { SubjectSwitch, setAllowed, useAllowed, useSubject } from './subject.jsx';
import { NavLink, Navigate, Route, Routes, Link, useLocation } from 'react-router-dom';
import { getStudent, clearStudent, checkStudent } from './student.js';
import { HeroProvider, HeroBadge, Toasts } from './hero.jsx';
import Dock from './Dock.jsx';
import RoomBackdrop from './RoomBackdrop.jsx';
import BackButton from './BackButton.jsx';
import { useFeatures } from './features.js';
import Landing from './pages/Landing.jsx';
import { supabase, hasBackend } from './supabase.js';
import Home from './pages/Home.jsx';
import Materials from './pages/Materials.jsx';
const MaterialDetail = lazy(() => import('./pages/MaterialDetail.jsx'));
const CornellMaker = lazy(() => import('./pages/CornellMaker.jsx'));
const CornellView = lazy(() => import('./pages/CornellMaker.jsx').then((m) => ({ default: m.CornellView })));
const Hero = lazy(() => import('./pages/Hero.jsx'));
const Lexikon = lazy(() => import('./pages/Lexikon.jsx'));
const Porgeto = lazy(() => import('./pages/Porgeto.jsx'));
const Idoutazo = lazy(() => import('./pages/Idoutazo.jsx'));
const KiVagyokEn = lazy(() => import('./pages/KiVagyokEn.jsx'));
const Vetelkedo = lazy(() => import('./pages/Vetelkedo.jsx'));
const Tarsas = lazy(() => import('./pages/Tarsas.jsx'));
const Szabaduloszoba = lazy(() => import('./pages/Szabaduloszoba.jsx'));
const Foldgomb = lazy(() => import('./pages/Foldgomb.jsx'));
const FoldTortenet = lazy(() => import('./pages/FoldTortenet.jsx'));
const Modellek = lazy(() => import('./pages/Modellek.jsx'));
const Animaciok = lazy(() => import('./pages/Animaciok.jsx'));
const Uzenofal = lazy(() => import('./pages/Uzenofal.jsx'));
const Visszajelzes = lazy(() => import('./pages/Visszajelzes.jsx'));
import Essays from './pages/Essays.jsx';
const EssayDetail = lazy(() => import('./pages/EssayDetail.jsx'));
const Teacher = lazy(() => import('./pages/Teacher.jsx'));
const ClassAdmin = lazy(() => import('./pages/ClassAdmin.jsx'));
const MaterialEditor = lazy(() => import('./pages/MaterialEditor.jsx'));
const QuizList = lazy(() => import('./pages/Quizzes.jsx').then((m) => ({ default: m.QuizList })));
const SourceImport = lazy(() => import('./pages/SourceImport.jsx'));
const Decks = lazy(() => import('./pages/Decks.jsx'));
const Planner = lazy(() => import('./pages/Planner.jsx'));
const Topografia = lazy(() => import('./pages/Topografia.jsx'));
const Feladatgyujtemeny = lazy(() => import('./pages/Feladatgyujtemeny.jsx'));
const Abratar = lazy(() => import('./pages/Abratar.jsx'));
const PptImport = lazy(() => import('./pages/PptImport.jsx'));
const Slides = lazy(() => import('./pages/Slides.jsx'));
const QuizEditor = lazy(() => import('./pages/Quizzes.jsx').then((m) => ({ default: m.QuizEditor })));
const GameHost = lazy(() => import('./pages/GameHost.jsx'));
const Tasks = lazy(() => import('./pages/Tasks.jsx'));
const QuizTake = lazy(() => import('./pages/QuizTake.jsx'));
const GamePlay = lazy(() => import('./pages/GamePlay.jsx'));
const Mentor = lazy(() => import('./Mentor.jsx'));
const Progress = lazy(() => import('./pages/Progress.jsx'));
const SourceList = lazy(() => import('./pages/Sources.jsx').then((m) => ({ default: m.SourceList })));
const SourceView = lazy(() => import('./pages/Sources.jsx').then((m) => ({ default: m.SourceView })));
const SourceEditor = lazy(() => import('./pages/Sources.jsx').then((m) => ({ default: m.SourceEditor })));
const Empire = lazy(() => import('./pages/Empire.jsx'));
const ArenaList = lazy(() => import('./pages/Arena.jsx').then((m) => ({ default: m.ArenaList })));
const StudyHome = lazy(() => import('./pages/Study.jsx').then((m) => ({ default: m.StudyHome })));
const StudyChapter = lazy(() => import('./pages/Study.jsx').then((m) => ({ default: m.StudyChapter })));
const Ladder = lazy(() => import('./pages/Ladder.jsx'));
const Oral = lazy(() => import('./pages/Oral.jsx'));
const ArenaGame = lazy(() => import('./pages/Arena.jsx').then((m) => ({ default: m.ArenaGame })));

// ---------- Bejelentkezési állapot ----------
const AuthCtx = createContext({ session: null, isTeacher: false, ready: false, student: null, setStudent: () => {} });
export const useAuth = () => useContext(AuthCtx);

function AuthProvider({ children }) {
  const [state, setState] = useState({ session: null, isTeacher: false, ready: !hasBackend });
  const [student, setStudent] = useState(getStudent);

  // A tárolt osztálykód még érvényes-e (pl. a tanár lezárta-e az osztályt)
  useEffect(() => {
    const s = getStudent();
    if (!s || !supabase) return;
    checkStudent(s.token).then((res) => {
      if (res === null) { clearStudent(); setStudent(null); }
      else if (res) setStudent(res);
    });
  }, []);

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

  // Tanulási idő: percenként „itt vagyok” jelzés, amíg a diák előtt nyitva van az oldal
  useEffect(() => {
    if (!student?.token || !supabase) return undefined;
    const ping = () => {
      if (document.visibilityState === 'visible') supabase.rpc('student_ping', { p_token: student.token }).then(() => {}, () => {});
    };
    const t = setInterval(ping, 60000);
    return () => clearInterval(t);
  }, [student?.token]);

  const logoutStudent = () => { clearStudent(); setStudent(null); };
  // diáknézet: a valódi tanár diákként látja az alkalmazást (a kiválasztott osztály beállításaival)
  const preview = state.isTeacher && isPreview() ? previewInfo() : null;
  const value = preview
    ? { ...state, isTeacher: false, realTeacher: true, preview, student, setStudent, logoutStudent: stopPreview }
    : { ...state, realTeacher: state.isTeacher, preview: null, student, setStudent, logoutStudent };
  return (
    <AuthCtx.Provider value={value}>
      {children}
    </AuthCtx.Provider>
  );
}

// ---------- Elrendezés ----------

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
  const { isTeacher, student, logoutStudent } = useAuth();
  const inside = isTeacher || student;
  const loc = useLocation();
  const has = useFeatures();
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  // az osztálynak engedélyezett tantárgyak (a tanár a „Tanári felület → Osztályok” részben állítja be)
  const allowKey = isTeacher || !student ? 'tortenelem,foldrajz' : ['tortenelem', 'foldrajz'].filter((k) => !has(`nincs_${k}`)).join(',');
  useEffect(() => { setAllowed(allowKey.split(',')); }, [allowKey]);
  const feats = useVisibleFeatures();
  const [pv, setPv] = useState(false);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <img src="./logo-128.png" alt="" width="34" height="34" />
          <span>KorTér</span>
        </Link>
        {inside && (
          <nav className={open ? 'nav open' : 'nav'}>
            <div className="nav-row nav-doors">
              {DOORS.map(([to, ic, label]) => (
                <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `door-${to.replace('/', '') || 'home'}${isActive || (to !== '/' && doorOf(loc.pathname) === to) ? ' active' : ''}`}>{ic} {label}</NavLink>
              ))}
              {isTeacher && <NavLink to="/tanar/eredmenyek" className="nav-teacher" title="Diákok eredményei">📊<span className="nt-l"> Eredmények</span></NavLink>}
              {isTeacher && <NavLink to="/tanar/osztalyok" className="nav-teacher" title="Osztályok és láthatóság">🏫<span className="nt-l"> Osztályok</span></NavLink>}
            </div>
            {open && (
              <div className="nav-all">
                {[['tanulok', '📚 Tanulok'], ['gyakorlok', '✍️ Gyakorlok'], ['jatek', '🎮 Játék']].map(([d, h]) => (
                  <div key={d}><b>{h}</b>{feats.filter((f) => f[0] === d).map(([, to, ic, label]) => <NavLink key={to} to={to}>{ic} {label}</NavLink>)}</div>
                ))}
              </div>
            )}
            <InstallButton className="nav-logout nav-install" />
            {student && !isTeacher && (
              <button className="nav-logout" onClick={logoutStudent}>Kilépés ({student.nickname})</button>
            )}
          </nav>
        )}
        <div className="topbar-actions">
          {inside && <SubjectSwitch />}
          <InstallButton className="btn btn-sm install-top" />
          <button className="icon-btn" onClick={() => setDark(!dark)} title="Világos / sötét mód" aria-label="Világos / sötét mód">
            {dark ? '☀' : '☾'}
          </button>
          {isTeacher && <Link to="/tanar" className="btn btn-primary btn-sm">Tanári felület</Link>}
          {isTeacher && <button className="btn btn-sm pv-btn" onClick={() => setPv(true)} title="Nézd meg, hogyan látják a diákok">👁️<span className="nt-l"> Diáknézet</span></button>}
          {pv && <PreviewPicker onClose={() => setPv(false)} />}
          {student && !isTeacher && <HeroBadge />}
          {student && !isTeacher && (
            <span className="student-chip" title={student.className}>
              👤 {student.nickname}
              <button className="btn btn-sm btn-ghost" onClick={logoutStudent}>Kilépés</button>
            </span>
          )}
          {inside && <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="Menü">☰</button>}
        </div>
      </div>
    </header>
  );
}

// diáknézet: osztályválasztó (tanár) és felső sáv (diáknézetben)
export function PreviewPicker({ onClose }) {
  const [list, setList] = useState(null);
  const [sel, setSel] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { supabase.from('classes').select('id,name,active').order('name').then(({ data }) => setList((data || []).filter((c) => c.active !== false))); }, []);
  const go = async (c) => { if (!c) return; setBusy(true); try { await startPreview(c); } catch (e) { alert(e.message); setBusy(false); } };
  // a dokumentum gyökerébe rajzoljuk, hogy görgethető sáv vagy áttetsző szülő ne vágja le
  return createPortal(
    <div className="pv-modal" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="pv-wrap">
        <ClassPicker classes={list} value={sel} onChange={(c) => setSel(c.id)} onConfirm={go} onClose={onClose} busy={busy}
          title="Diáknézet" note="A diákok statisztikái nem változnak." />
      </div>
    </div>,
    document.body,
  );
}

function PreviewBar() {
  const { preview } = useAuth();
  const [pick, setPick] = useState(false);
  if (!preview) return null;
  return (
    <div className="pv-bar no-print">
      <span>👁️ <b>Diáknézet</b> · {preview.className} – így látják a diákok</span>
      <button className="btn btn-sm" onClick={() => setPick(true)}>Másik osztály</button>
      <button className="btn btn-sm btn-primary" onClick={stopPreview}>✕ Vissza a tanári nézetbe</button>
      {pick && <PreviewPicker onClose={() => setPick(false)} />}
    </div>
  );
}

// melyik főajtóhoz tartozik az oldal (a kiemeléshez)
function doorOf(path) {
  const f = FEATURES.find(([, to]) => to !== '/' && (path === to || path.startsWith(`${to}/`)));
  if (f) return `/${f[0]}`;
  if (/^\/(tananyagok|tanulas|foldtortenet|terepasztal|animaciok)/.test(path)) return '/tanulok';
  if (/^\/(szobeli|erettsegi)/.test(path)) return '/gyakorlok';
  return '';
}

// telefonon alul, nagy ikonokkal a négy főajtó
function BottomBar() {
  const { isTeacher, student } = useAuth();
  const loc = useLocation();
  if (!(isTeacher || student)) return null;
  return (
    <nav className="bottombar" aria-label="Fő menü">
      {DOORS.map(([to, ic, label]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive || (to !== '/' && doorOf(loc.pathname) === to) ? 'active' : '')}>
          <span>{ic}</span><b>{label}</b>
        </NavLink>
      ))}
    </nav>
  );
}

function Footer() {
  const { isTeacher, student, preview } = useAuth();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        {!isTeacher && !preview && <Link to="/tanar">Tanári belépés</Link>}
        {(isTeacher || student) && <Link to="/visszajelzes">⭐ {isTeacher ? 'Visszajelzések' : 'Értékelés, javaslat'}</Link>}
        <span>KorTér · érettségi felkészítő történelemből és földrajzból</span>
        <span>A lexikon és az esszék magyarázatai MI segítségével készültek, tanári ellenőrzésük folyamatos.</span>
        <a href="https://www.oktatas.hu/kozneveles/erettsegi/feladatsorok" target="_blank" rel="noreferrer">
          Hivatalos érettségi feladatsorok (Oktatási Hivatal)
        </a>
      </div>
    </footer>
  );
}

// Diák tevékenységnapló: oldalváltáskor (kis késleltetéssel) elküldi, melyik oldalon jár, az oldal címével.
// A tanár az Osztályok oldalon látja. Diáknézetben (tanár) nem naplóz.
const KINDS = { tanulas: 'Tanulás', tanulok: 'Tanulok', gyakorlok: 'Gyakorlok', jatek: 'Játék', szobeli: 'Szóbeli', feladatgyujtemeny: 'Érettségi feladatok', lexikon: 'Fogalomtár', topografia: 'Topográfia', porgeto: 'Korpörgető', toronyostrom: 'Toronyroham', arena: 'TérHarc', birodalom: 'Trónra fel!', hos: 'KorHős', idoutazo: 'Időzavar', kivagyoken: 'Álarc mögött', vetelkedo: 'Kvízcsata', tarsas: 'Idővándor', szabaduloszoba: 'Szabadulószoba', forrasok: 'Forráselemzés', kviz: 'Kvíz' };
function ActivityLog() {
  const loc = useLocation();
  useEffect(() => {
    if (!supabase || isPreview()) return undefined;
    let st = null; try { st = JSON.parse(localStorage.getItem('kortar-student') || 'null'); } catch { /* nincs */ }
    if (!st?.token) return undefined;
    const t = setTimeout(() => {
      const seg = loc.pathname.split('/')[1] || 'kezdolap';
      const h1 = document.querySelector('main h1, .page h1, h1')?.textContent?.trim() || '';
      supabase.rpc('student_activity', { p_token: st.token, p_kind: KINDS[seg] || (seg === 'kezdolap' ? 'Kezdőlap' : seg), p_title: h1.slice(0, 160), p_path: loc.pathname + loc.search }).then(() => {}, () => {});
    }, 1800);
    return () => clearTimeout(t);
  }, [loc.pathname, loc.search]);
  return null;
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

function AppRoutes() {
  const { isTeacher, student, ready } = useAuth();
  const loc = useLocation();
  if (!isTeacher && !student) {
    // Belépés nélkül csak a nyitólap és a tanári belépés érhető el
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/tanar/*" element={ready ? <Teacher /> : null} />
        <Route path="*" element={ready ? <Navigate to={`/?vissza=${encodeURIComponent(loc.pathname + loc.search)}`} replace /> : null} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/tananyagok" element={<Materials />} />
      <Route path="/tanulok" element={<Hub door="tanulok" />} />
      <Route path="/gyakorlok" element={<Hub door="gyakorlok" />} />
      <Route path="/jatek" element={<Hub door="jatek" />} />
      <Route path="/tananyagok/:id" element={<MaterialDetail />} />
      <Route path="/kovetelmenyek" element={<Lexikon />} />
      <Route path="/porgeto" element={<Porgeto />} />
      <Route path="/idoutazo" element={<Idoutazo />} />
      <Route path="/kivagyoken" element={<KiVagyokEn />} />
      <Route path="/vetelkedo" element={<Vetelkedo />} />
      <Route path="/tarsas" element={<Tarsas />} />
      <Route path="/szabaduloszoba" element={<Szabaduloszoba />} />
      <Route path="/szabaduloszoba/:id" element={<Szabaduloszoba />} />
      <Route path="/szabaduloszoba/:id/:mode" element={<Szabaduloszoba />} />
      <Route path="/foldgomb" element={<Foldgomb />} />
      <Route path="/foldtortenet" element={<FoldTortenet />} />
      <Route path="/modellek" element={<Modellek />} />
      <Route path="/modellek/:id" element={<Modellek />} />
      <Route path="/terepasztal" element={<Modellek only={['terepasztal']} terep />} />
      <Route path="/animaciok" element={<Animaciok />} />
      <Route path="/uzenofal" element={<Uzenofal />} />
      <Route path="/visszajelzes" element={<Visszajelzes />} />
      <Route path="/esszemuhely" element={<Essays />} />
      <Route path="/esszemuhely/:id" element={<EssayDetail />} />
      <Route path="/hos" element={<Hero />} />
      <Route path="/birodalom" element={<Empire />} />
      <Route path="/forrasok" element={<SourceList />} />
      <Route path="/forrasok/:id" element={<SourceView />} />
      <Route path="/tanar/forras/:id" element={<SourceEditor />} />
      <Route path="/tanulas" element={<StudyHome />} />
      <Route path="/tanulas/:mid/:idx" element={<StudyChapter />} />
      <Route path="/toronyostrom" element={<Ladder />} />
      <Route path="/aranyletra" element={<Navigate to="/toronyostrom" replace />} />
      <Route path="/szobeli" element={<Oral />} />
      <Route path="/szobeli/:id" element={<Oral />} />
      <Route path="/arena" element={<ArenaList />} />
      <Route path="/arena/:id" element={<ArenaGame />} />
      <Route path="/tanar" element={<Teacher />} />
      <Route path="/tanar/uj" element={<MaterialEditor />} />
      <Route path="/tanar/szerkeszt/:id" element={<MaterialEditor />} />
      <Route path="/tanar/kvizek" element={<QuizList />} />
      <Route path="/tanar/diasor" element={<Slides />} />
      <Route path="/tanar/forras-import" element={<SourceImport />} />
      <Route path="/tanar/ppt-import" element={<PptImport />} />
      <Route path="/tanar/oraterv" element={<Planner />} />
      <Route path="/tanar/cornell" element={<CornellMaker />} />
      <Route path="/cornell/:id" element={<CornellView />} />
      <Route path="/diasorok" element={<Decks />} />
      <Route path="/tanar/osztalyok" element={<ClassAdmin />} />
      <Route path="/tanar/diakok" element={<Progress />} />
      <Route path="/tanar/eredmenyek" element={<Progress />} />
      <Route path="/vazlat" element={<Planner />} />
      <Route path="/topografia" element={<Topografia />} />
      <Route path="/erettsegi-feladatok" element={<Feladatgyujtemeny />} />
      <Route path="/erettsegi-feladatok/:id" element={<Feladatgyujtemeny />} />
      <Route path="/abratar" element={<Abratar />} />
      <Route path="/tanar/kviz/:id" element={<QuizEditor />} />
      <Route path="/tanar/jatek/:id" element={<GameHost />} />
      <Route path="/feladatok" element={<Tasks />} />
      <Route path="/feladatok/:id" element={<QuizTake />} />
      <Route path="/jatek/:id" element={<GamePlay />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

// A Mentor asszisztens csak belépés után látszik, és a kivetítős játéknézetben nem
function MentorSlot() {
  const { isTeacher, student } = useAuth();
  const { pathname } = useLocation();
  if (!(isTeacher || student) || /^\/(tanar\/jatek|jatek)\//.test(pathname)) return null;
  return <><Dock /><Suspense fallback={null}><Mentor /></Suspense></>;
}

export default function App() {
  return (
    <AuthProvider>
      <HeroProvider>
      <ScrollTop />
      <RoomBackdrop />
      <BackButton />
      <PreviewBar />
      <ZoomHost />
      <ActivityLog />
      <Header />
      <main>
        <Suspense fallback={<div className="container page"><p className="muted">Betöltés…</p></div>}>
        <AppRoutes />
        </Suspense>
      </main>
      <Footer />
      <BottomBar />
      <MentorSlot />
      <Toasts />
      </HeroProvider>
    </AuthProvider>
  );
}
