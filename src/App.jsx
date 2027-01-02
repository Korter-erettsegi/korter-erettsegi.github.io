import { kodKellE } from './Ketlepcso.jsx';
import { jegyKell, jegyLegfeljebb } from './fajlJegy.js';
import { createPortal } from 'react-dom';
import ClassPicker from './ClassPicker.jsx';
import { ZoomHost } from './PageZoom.jsx';
import { isPreview, previewInfo, startPreview, stopPreview } from './preview.js';
import { VisitorCounter } from './latogato.js';
import Hub, { FEATURES, DOORS, useVisibleFeatures } from './pages/Hub.jsx';
import { createContext, lazy, Suspense, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MenuIcon, ThemeSwitcher, useSlidingIndicator } from './ui/kit.jsx';
import { useChatUnread } from './ChatBell.jsx';
import InstallButton from './Install.jsx';
import { SubjectSwitch, setAllowed, useAllowed, useSubject, setSubject } from './subject.jsx';
import VisszaJatek from './vilag/Vissza.jsx';
import { NavLink, Navigate, Route, Routes, Link, useLocation } from 'react-router-dom';
import { getStudent, clearStudent, checkStudent } from './student.js';
import { HeroProvider, HeroBadge, Toasts } from './hero.jsx';
import Dock from './Dock.jsx';
import RoomBackdrop from './RoomBackdrop.jsx';
import { SzobaKapcsolo } from './diak/szobaKinezet.jsx';
import BackButton from './BackButton.jsx';
import GameExit from './GameExit.jsx';
import { GameWorldProvider, GameFrame, QuickChallenge, Classroom } from './gameworld/World.jsx';
import { HeroJourney } from './gameworld/Hos.jsx';
import { useFeatures, useExamAccess, useSavariaAccess, useFoldlaborAccess } from './features.js';
import Landing from './pages/Landing.jsx';
import { supabase, hasBackend } from './supabase.js';
import Home, { Szoba } from './pages/Home.jsx';
import { KeresesGomb } from './diak/elemek.jsx';
import { TanulokOldal } from './diak/Oldalak.jsx';
import { useKeskeny } from './fejlecHely.jsx';
import Materials from './pages/Materials.jsx';
const MaterialDetail = lazy(() => import('./pages/MaterialDetail.jsx'));
const CornellMaker = lazy(() => import('./pages/CornellMaker.jsx'));
const CornellView = lazy(() => import('./pages/CornellMaker.jsx').then((m) => ({ default: m.CornellView })));
const Hero = lazy(() => import('./pages/Hero.jsx'));
const Lexikon = lazy(() => import('./pages/Lexikon.jsx'));
const ErettsegiFogalmak = lazy(() => import('./pages/ErettsegiFogalmak.jsx'));
const Porgeto = lazy(() => import('./pages/Porgeto.jsx'));
const GyorsKor = lazy(() => import('./pages/GyorsKor.jsx'));
const Villam = lazy(() => import('./pages/Villam.jsx'));
const Varfoglalo = lazy(() => import('./varfoglalo/Varfoglalo.jsx'));
const VarOsztaly = lazy(() => import('./varfoglalo/Osztaly.jsx'));
const VarDiak = lazy(() => import('./varfoglalo/Osztaly.jsx').then((m) => ({ default: m.OsztalyDiak })));
const OsztalyMod = lazy(() => import('./pages/OsztalyMod.jsx'));
const OsztalyModDiak = lazy(() => import('./pages/OsztalyMod.jsx').then((m) => ({ default: m.OsztalyModDiak })));
const Idoutazo = lazy(() => import('./pages/Idoutazo.jsx'));
const KiVagyokEn = lazy(() => import('./pages/KiVagyokEn.jsx'));
const Vetelkedo = lazy(() => import('./pages/Vetelkedo.jsx'));
const Tarsas = lazy(() => import('./pages/Tarsas.jsx'));
const Szabaduloszoba = lazy(() => import('./pages/Szabaduloszoba.jsx'));
const Foldgomb = lazy(() => import('./pages/Foldgomb.jsx'));
const FoldTortenet = lazy(() => import('./pages/FoldTortenet.jsx'));
const Geoflow = lazy(() => import('./pages/Geoflow.jsx'));
const Toriatlasz = lazy(() => import('./pages/Toriatlasz.jsx'));
const Magyarorszag = lazy(() => import('./pages/Magyarorszag.jsx'));
const Mozgasban = lazy(() => import('./pages/Mozgasban.jsx'));
const Modellek = lazy(() => import('./pages/Modellek.jsx'));
const Animaciok = lazy(() => import('./pages/Animaciok.jsx'));
const Uzenofal = lazy(() => import('./pages/Uzenofal.jsx'));
const Visszajelzes = lazy(() => import('./pages/Visszajelzes.jsx'));
import Essays from './pages/Essays.jsx';
const EssayDetail = lazy(() => import('./pages/EssayDetail.jsx'));
const Teacher = lazy(() => import('./pages/Teacher.jsx'));
const Sugo = lazy(() => import('./pages/Sugo.jsx'));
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
const QuickProgress = lazy(() => import('./pages/Progress.jsx').then((m) => ({ default: m.QuickProgress })));
const EmeltSzobeli = lazy(() => import('./pages/EmeltSzobeli.jsx'));
const EmeltTetel = lazy(() => import('./pages/EmeltTetel.jsx'));
const Korszakok = lazy(() => import('./pages/Korszakok.jsx'));
const Savaria = lazy(() => import('./pages/Savaria.jsx'));
const SourceList = lazy(() => import('./pages/Sources.jsx').then((m) => ({ default: m.SourceList })));
const SourceView = lazy(() => import('./pages/Sources.jsx').then((m) => ({ default: m.SourceView })));
const SourceEditor = lazy(() => import('./pages/Sources.jsx').then((m) => ({ default: m.SourceEditor })));
const Empire = lazy(() => import('./pages/Empire.jsx'));
const ArenaList = lazy(() => import('./pages/Arena.jsx').then((m) => ({ default: m.ArenaList })));
const StudyHome = lazy(() => import('./pages/Study.jsx').then((m) => ({ default: m.StudyHome })));
const StudyChapter = lazy(() => import('./pages/Study.jsx').then((m) => ({ default: m.StudyChapter })));
const Ladder = lazy(() => import('./pages/Ladder.jsx'));
const Oral = lazy(() => import('./pages/Oral.jsx'));
const Learn = lazy(() => import('./pages/Learn.jsx'));
const TopicPage = lazy(() => import('./pages/Topics.jsx').then((m) => ({ default: m.TopicPage })));
const SubtopicPage = lazy(() => import('./pages/Topics.jsx').then((m) => ({ default: m.SubtopicPage })));
const MyProgress = lazy(() => import('./pages/MyProgress.jsx'));
const TanulasiUt = lazy(() => import('./pages/TanulasiUt.jsx'));
const Felkeszito = lazy(() => import('./pages/Felkeszito.jsx'));
const ErettsegiStat = lazy(() => import('./pages/ErettsegiStat.jsx'));
const Latogatottsag = lazy(() => import('./pages/Latogatottsag.jsx'));
const Konyv = lazy(() => import('./pages/Konyv.jsx'));
const LearnToLearn = lazy(() => import('./pages/LearnToLearn.jsx'));
const KiDont = lazy(() => import('./pages/KiDont.jsx'));
const MissionList = lazy(() => import('./pages/Kuldetesek.jsx').then((m) => ({ default: m.MissionList })));
const MissionEditor = lazy(() => import('./pages/Kuldetesek.jsx').then((m) => ({ default: m.MissionEditor })));
const MissionStudent = lazy(() => import('./pages/Kuldetesek.jsx').then((m) => ({ default: m.MissionStudent })));
const Tatar = lazy(() => import('./pages/Tatar.jsx').then((m) => ({ default: m.default })));
const TatarKiralysag = lazy(() => import('./pages/Tatar.jsx').then((m) => ({ default: m.Kiralysag })));
const TatarHost = lazy(() => import('./pages/Tatar.jsx').then((m) => ({ default: m.VersenyHost })));
const TatarJoin = lazy(() => import('./pages/Tatar.jsx').then((m) => ({ default: m.VersenyJoin })));
const BirodalomHome = lazy(() => import('./pages/Kampany.jsx').then((m) => ({ default: m.BirodalomHome })));
const CampaignPage = lazy(() => import('./pages/Kampany.jsx').then((m) => ({ default: m.CampaignPage })));
const BirodalomTar = lazy(() => import('./pages/Kampany.jsx').then((m) => ({ default: m.Tar })));
const ScenarioPage = lazy(() => import('./pages/Kampany.jsx').then((m) => ({ default: m.ScenarioPage })));
const Dontes = lazy(() => import('./pages/Dontes.jsx'));
const Nyomozo = lazy(() => import('./pages/Nyomozas.jsx').then((m) => ({ default: m.Nyomozo })));
const Feltaras = lazy(() => import('./pages/Nyomozas.jsx').then((m) => ({ default: m.Feltaras })));
const Vilagok = lazy(() => import('./vilag/Vilagok.jsx'));
const VilagJatek = lazy(() => import('./vilag/Jatek.jsx'));
const Empire2 = lazy(() => import('./pages/Empire2.jsx'));
const HallsHome = lazy(() => import('./pages/Halls.jsx').then((m) => ({ default: m.HallsHome })));
const HallsBranch = lazy(() => import('./pages/Halls.jsx').then((m) => ({ default: m.HallsBranch })));
const HallsRoom = lazy(() => import('./pages/Halls.jsx').then((m) => ({ default: m.HallsRoom })));
const Memorial = lazy(() => import('./pages/Halls.jsx').then((m) => ({ default: m.Memorial })));
const GeoHalls = lazy(() => import('./pages/Halls.jsx').then((m) => ({ default: m.GeoHalls })));
const HallsReview = lazy(() => import('./pages/Halls.jsx').then((m) => ({ default: m.HallsReview })));
const HallsCheck = lazy(() => import('./pages/Halls.jsx').then((m) => ({ default: m.HallsCheck })));
const HallsWalk = lazy(() => import('./pages/HallsWalk.jsx'));
const LexKepek = lazy(() => import('./pages/LexKepek.jsx'));
const HpHome = lazy(() => import('./pages/Hosproba.jsx').then((m) => ({ default: m.HosprobaHome })));
const HpCampaign = lazy(() => import('./pages/Hosproba.jsx').then((m) => ({ default: m.HosprobaCampaign })));
const HpPlay = lazy(() => import('./pages/Hosproba.jsx').then((m) => ({ default: m.HosprobaPlay })));
const HpFix = lazy(() => import('./pages/Hosproba.jsx').then((m) => ({ default: m.HosprobaFix })));
const HpMemorial = lazy(() => import('./pages/Hosproba.jsx').then((m) => ({ default: m.HosprobaMemorial })));
const HpCert = lazy(() => import('./pages/Hosproba.jsx').then((m) => ({ default: m.HosprobaCertificate })));
const HpTeacher = lazy(() => import('./pages/Hosproba.jsx').then((m) => ({ default: m.HosprobaTeacher })));
const Folyamatok = lazy(() => import('./pages/Folyamatok.jsx'));
const Fogalmak = lazy(() => import('./pages/Fogalmak.jsx'));
const ScoreCalc = lazy(() => import('./pages/ScoreCalc.jsx'));
const ArenaGame = lazy(() => import('./pages/Arena.jsx').then((m) => ({ default: m.ArenaGame })));

// ---------- Bejelentkezési állapot ----------
const AuthCtx = createContext({ session: null, isTeacher: false, ready: false, student: null, setStudent: () => {} });
export const useAuth = () => useContext(AuthCtx);

function AuthProvider({ children }) {
  const [state, setState] = useState({ session: null, isTeacher: false, ready: !hasBackend });
  const ellenoriz = useRef(null); // a belépés újraellenőrzése, például a kód megadása után
  const refreshAuth = () => ellenoriz.current?.();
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
      let isTeacher = false; let kodKell = false;
      if (session) {
        const { data } = await supabase.rpc('is_teacher');
        isTeacher = data === true;
        // kétlépcsős belépés: a megjegyzett gép magától igazol, máskülönben a tanári oldal kéri a kódot
        if (!isTeacher) { kodKell = await kodKellE(); if (!kodKell) isTeacher = (await supabase.rpc('is_teacher')).data === true; }
      }
      if (isTeacher) await jegyLegfeljebb({ ki: session.user.id, jwt: session.access_token }); // a tananyagfájlok jegye
      setState({ session, isTeacher, kodKell, ready: true });
    };
    ellenoriz.current = async () => { const { data } = await supabase.auth.getSession(); await check(data.session); };
    ellenoriz.current();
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

  // a tananyagfájlok jegyét félóránként megújítjuk, amíg az oldal nyitva van
  useEffect(() => {
    if (!state.ready) return undefined;
    const uj = () => { if (state.isTeacher) supabase.auth.getSession().then(({ data }) => data.session && jegyKell({ ki: data.session.user.id, jwt: data.session.access_token })); else if (student?.token) jegyKell({ ki: student.memberId, token: student.token }); };
    uj(); const t = setInterval(uj, 1800000);
    return () => clearInterval(t);
  }, [state.ready, state.isTeacher, student?.token]);

  const logoutStudent = () => { clearStudent(); setStudent(null); };
  // diáknézet: a valódi tanár diákként látja az alkalmazást (a kiválasztott osztály beállításaival)
  const preview = state.isTeacher && isPreview() ? previewInfo() : null;
  const value = preview
    ? { ...state, refreshAuth, isTeacher: false, realTeacher: true, preview, student, setStudent, logoutStudent: stopPreview }
    : { ...state, refreshAuth, realTeacher: state.isTeacher, preview: null, student, setStudent, logoutStudent };
  return (
    <AuthCtx.Provider value={value}>
      {children}
    </AuthCtx.Provider>
  );
}

// ---------- Elrendezés ----------

// Profil és további beállítások (lenyíló menü; mobilon alulról felnyíló lap)
// kilépés: a diák a kódos belépésből, a tanár a fiókjából; diáknézetben vissza a tanári nézetbe
// szűk fejlécben (ikon fölött, felirat alatta) a hosszú menüpontok rövid felirata
const ROVID = { '/tori-atlasz': 'Atlasz', '/geoflow': 'Földlabor', '/tanar/haladas': 'Haladás', '/tanar/statisztika': 'Statisztika', '/tanar/latogatottsag': 'Látogatók', '/szobeli': 'Szóbeli', '/tanar/eredmenyek': 'Eredmények' };

function useLogout() {
  const { isTeacher, student, logoutStudent, preview } = useAuth();
  if (student && !isTeacher) return { label: preview ? 'Vissza a tanári nézetbe' : 'Kilépés', run: logoutStudent };
  if (isTeacher) return { label: 'Kilépés', run: async () => { await supabase?.auth.signOut(); window.location.hash = '#/'; } };
  return null;
}

function ProfileMenu({ onClose, sheet }) {
  const { isTeacher, student, preview } = useAuth();
  const out = useLogout();
  const has = useFeatures();
  const savaria = useSavariaAccess();
  const ok = useAllowed();
  const foldlabor = useFoldlaborAccess();
  const oral = useOralMenu();
  const ref = useRef(null);
  useEffect(() => {
    const away = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest?.('.ah-profile-btn')) onClose(); };
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc);
    ref.current?.querySelector('a,button')?.focus();
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, []);
  return (
    <div ref={ref} className={`ah-menu${sheet ? ' sheet' : ''}`} role="menu" aria-label="Profil és beállítások">
      <div className="ah-menu-head">
        <MenuIcon name="profil" size={28} />
        <div>
          <b>{student ? student.nickname : isTeacher ? 'Tanár' : ''}</b>
          {student?.className && <span>{student.className}</span>}
          {preview && <span>Diáknézet · {preview.className}</span>}
        </div>
      </div>
      {student && !isTeacher && <div className="ah-menu-row"><HeroBadge /></div>}
      {ok.length > 1 && <div className="ah-menu-row"><span className="small muted">Tantárgy</span><SubjectSwitch /></div>}
      {sheet && <div className="ah-menu-row"><span className="small muted">Világos vagy sötét</span><ThemeSwitcher /></div>}
      <div className="ah-menu-row"><SzobaKapcsolo /></div>
      {oral && <Link role="menuitem" to="/szobeli" className="ah-menu-oral" onClick={() => { oral.go(); onClose(); }}><MenuIcon name="diasorok" /><span>Szóbeli témakörök<small>{oral.which}</small></span></Link>}
      {has('korszakok') && <Link role="menuitem" to="/korszakok" onClick={onClose}><MenuIcon name="tanulok" />Korszakok</Link>}
      <Link role="menuitem" to="/tanulasi-ut" onClick={onClose}><MenuIcon name="iranytu" />Tanulási út</Link>
      <Link role="menuitem" to="/felkeszito" onClick={onClose}><MenuIcon name="gyakorlok" />Érettségi felkészítő</Link>
      {savaria && <Link role="menuitem" to="/savaria" onClick={onClose}><MenuIcon name="iskola" />Savaria felkészülés</Link>}
      {ok.includes('tortenelem') && <Link role="menuitem" to="/tori-atlasz" onClick={onClose}><MenuIcon name="terkep" />Történelmi atlasz</Link>}
      {foldlabor && <Link role="menuitem" to="/geoflow" onClick={onClose}><MenuIcon name="foldgomb" />GeoFlow Földlabor</Link>}
      <Link role="menuitem" to="/haladasom" onClick={onClose}><MenuIcon name="haladas" />Haladásom</Link>
      <Link role="menuitem" to="/szoba" onClick={onClose}><MenuIcon name="kezdolap" />A szobám</Link>
      <Link role="menuitem" to="/pontszamito" onClick={onClose}><MenuIcon name="szamologep" />Érettségi pontszámító</Link>
      <Link role="menuitem" to="/uzenofal" onClick={onClose}><MenuIcon name="uzenofal" />Üzenőfal</Link>
      {isTeacher && <Link role="menuitem" to="/tanar/osztalyok" onClick={onClose}><MenuIcon name="iskola" />Osztályok</Link>}
      {isTeacher && <Link role="menuitem" to="/tanar/statisztika" onClick={onClose}><MenuIcon name="haladas" />Érettségi statisztika</Link>}
      {isTeacher && <Link role="menuitem" to="/tanar/latogatottsag" onClick={onClose}><MenuIcon name="diaknezet" />Látogatottság</Link>}
      {isTeacher && <Link role="menuitem" to="/tanar" onClick={onClose}><MenuIcon name="beallitasok" />Tanári beállítások</Link>}
      <Link role="menuitem" to="/visszajelzes" onClick={onClose}><MenuIcon name="uzenofal" />{isTeacher ? 'Visszajelzések' : 'Értékelés, javaslat'}</Link>
      <InstallButton className="ah-menu-install" />
      {out && <button role="menuitem" type="button" className="ah-menu-out" onClick={() => { onClose(); out.run(); }}>{out.label}</button>}
    </div>
  );
}

// szóbeli témakörök: annak jelenik meg a menüben, akinek legalább egy tantárgyból engedélyezett (a tanár mindkettőt látja)
function useOralMenu() {
  const exam = useExamAccess();
  const subs = ['tortenelem', 'foldrajz'].filter((k) => exam(k));
  if (!subs.length) return null;
  const which = subs.length === 2 ? 'Történelem · Földrajz' : subs[0] === 'foldrajz' ? 'Földrajz' : 'Történelem';
  return { subs, which, go: () => { if (subs.length === 1) setSubject(subs[0]); } };
}

// a felső navigáció főmenüpontjai
const MAIN = [['/', 'kezdolap', 'Kezdőlap'], ['/tanulok', 'tanulok', 'Tanulok'], ['/gyakorlok', 'gyakorlok', 'Gyakorlok'], ['/erettsegi', 'erettsegi', 'Érettségi'], ['/jatek', 'jatek', 'Játékok']];

function Header() {
  const { isTeacher, student, realTeacher, preview } = useAuth();
  const logout = useLogout();
  const inside = isTeacher || student;
  const loc = useLocation();
  const has = useFeatures();
  // az osztálynak engedélyezett tantárgyak (a tanár a „Tanári felület → Osztályok” részben állítja be)
  const allowKey = isTeacher || !student ? 'tortenelem,foldrajz' : ['tortenelem', 'foldrajz'].filter((k) => !has(`nincs_${k}`)).join(',');
  useEffect(() => { setAllowed(allowKey.split(',')); }, [allowKey]);
  const [pv, setPv] = useState(false);
  const [menu, setMenu] = useState(false);
  const keskeny = useKeskeny(900);
  const [fit, setFit] = useState(0);
  useEffect(() => { setMenu(false); }, [loc.pathname]);
  const unread = useChatUnread();
  const oral = useOralMenu();
  const savaria = useSavariaAccess();
  const foldlabor = useFoldlaborAccess();
  // a Történelmi atlasz annak látszik, akinek a történelem, a Földlabor annak, akinek a földrajz engedélyezett vagy a tanár megosztotta (a tanárnak mindkettő)
  const items = [...MAIN, ...(allowKey.includes('tortenelem') ? [['/tori-atlasz', 'terkep', 'Történelmi atlasz']] : []), ...(foldlabor ? [['/geoflow', 'foldgomb', 'GeoFlow Földlabor']] : []), ...(oral ? [['/szobeli', 'diasorok', <span key="o" className="ah-oral">Szóbeli témakörök<small>{oral.which}</small></span>, oral.go]] : []),
    ...(has('korszakok') ? [['/korszakok', 'tanulok', 'Korszakok']] : []),
    ...(savaria ? [['/savaria', 'tortenelem', 'Savaria']] : []),
    ...(isTeacher && !preview ? [['/tanar/eredmenyek', 'vazlatok', 'Eredmények'], ['/tanar/haladas', 'iskola', 'Diákjaim haladása'], ['/tanar/statisztika', 'haladas', 'Érettségi statisztika'], ['/tanar/latogatottsag', 'diaknezet', 'Látogatottság']] : [['/haladasom', 'haladas', 'Haladásom']])];
  const onOral = /^\/szobeli(\/|$)/.test(loc.pathname);
  const activeOf = (to) => (to === '/' ? loc.pathname === '/' : (loc.pathname === to || loc.pathname.startsWith(`${to}/`) || (doorOf(loc.pathname) === to && !(oral && onOral))));
  const [navRef, bar] = useSlidingIndicator([loc.pathname, inside, fit]);
  // ha a menü nem fér el (képernyőméret, nagyítás, tanári gombok), lépésenként tömörödik: 1) kisebb közök, alcím nélkül,
  // 2) ikon fölött kis felirat, 3) ugyanez rövid felirattal és szűkebben – a cím mindig látszik, és sosem csúszik rá a jobb oldali ikonokra
  const navEl = useRef(null);
  useLayoutEffect(() => {
    const el = navEl.current; if (!el) return;
    if (el.scrollWidth > el.clientWidth + 1 && fit < 3) setFit(fit + 1);
  });
  useEffect(() => {
    const reset = () => setFit(0);
    window.addEventListener('resize', reset);
    return () => window.removeEventListener('resize', reset);
  }, []);

  return (
    <header className={`app-header ah-fit${fit}${inside ? ' dk-bent' : ''}${inside && !isTeacher ? ' dk-diak' : ''}`}>
      <div className="ah-inner">
        <Link to="/" className="ah-brand" aria-label="KorTér – kezdőlap">
          <img src="./logo-128.png" alt="" width="36" height="36" />
          <span>KorTér</span>
        </Link>
        {inside && (
          <nav className="ah-nav" aria-label="Fő menü" ref={(el) => { navEl.current = el; if (typeof navRef === 'function') navRef(el); else if (navRef) navRef.current = el; }}>
            {items.map(([to, ic, label, onClick]) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={onClick} className={activeOf(to) ? 'active' : ''} aria-current={activeOf(to) ? 'page' : undefined} title={typeof label === 'string' ? label : `Szóbeli témakörök (${oral?.which})`}>
                <MenuIcon name={ic} /><span className="ah-lbl"><span className="ah-hosszu">{label}</span>{ROVID[to] && <span className="ah-rovid">{ROVID[to]}</span>}</span>
              </NavLink>
            ))}
            {bar && <i className="ah-bar" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} aria-hidden />}
          </nav>
        )}
        <div className="ah-actions">
          {inside && unread >= 0 && (
            <Link to="/uzenofal" className="kt-iconbtn ah-hide-s" title="Üzenőfal" aria-label={`Üzenőfal${unread > 0 ? `, ${unread} olvasatlan` : ''}`}>
              <MenuIcon name="uzenofal" />{unread > 0 && <i className="ah-badge">{unread > 99 ? '99+' : unread}</i>}
            </Link>
          )}
          {inside && <Link to="/pontszamito" className="kt-iconbtn ah-hide-s" title="Érettségi pontszámító" aria-label="Érettségi pontszámító"><MenuIcon name="szamologep" /></Link>}
          {inside && <KeresesGomb />}
          <span id="fejlec-gombok" className="ah-lebego" />
          <ThemeSwitcher className="dk-tema" />
          {!inside && !loc.pathname.startsWith('/tanar') && <Link to="/tanar" className="ah-teacher-link">Tanári belépés</Link>}
          {realTeacher && !preview && <Link to="/tanar" className="ah-pill ah-hide-s" title="Tanári felület"><MenuIcon name="tanari" size={22} /><span>Tanári felület</span></Link>}
          {realTeacher && !preview && <button type="button" className="kt-iconbtn ah-hide-s" onClick={() => setPv(true)} title="Diáknézet – így látják a diákok" aria-label="Diáknézet"><MenuIcon name="diaknezet" /></button>}
          {pv && <PreviewPicker onClose={() => setPv(false)} />}
          {inside && (
            <div className="ah-profile">
              <button type="button" className="kt-iconbtn ah-profile-btn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)} title="Profil és beállítások" aria-label="Profil és beállítások">
                <span className="dk-nagy"><MenuIcon name="profil" /></span><span className="dk-monogram" aria-hidden="true">{(student?.nickname || 'P').trim().charAt(0).toUpperCase()}</span>
              </button>
              {menu && !keskeny && <ProfileMenu onClose={() => setMenu(false)} />}
              {menu && keskeny && createPortal(<ProfileMenu sheet onClose={() => setMenu(false)} />, document.body)}
            </div>
          )}
          {inside && logout && !preview && <button type="button" className="ah-teacher-link ah-kilepes ah-hide-s" onClick={logout.run}>{logout.label}</button>}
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
  if (/^\/(tananyagok|tanulas|tanulj-tanulni|csarnokok|temakor|foldtortenet|terepasztal|animaciok)/.test(path)) return '/tanulok';
  if (/^\/(szobeli|erettsegi|esszemuhely|pontszamito|felkeszito)/.test(path)) return '/erettsegi';
  if (/^\/(tanulasi-ut|feladatok)/.test(path)) return '/gyakorlok';
  return '';
}

// MobileNavigation: telefonon alul a főmenü (Kezdőlap · Tanulok · Gyakorlok · Érettségi · Játékok). A Tanulási út a kezdőlapon egy koppintás.
// A diák profilja a fejlécben van, a tanáré itt.
function BottomBar() {
  const { isTeacher, student } = useAuth();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  useEffect(() => { setMenu(false); }, [loc.pathname]);
  if (!(isTeacher || student)) return null;
  return (
    <nav className={`mobile-nav${isTeacher ? '' : ' ot'}`} aria-label="Fő menü">
      {MAIN.map(([to, ic, label]) => {
        const on = to === '/' ? loc.pathname === '/' : (doorOf(loc.pathname) || loc.pathname) === to;
        return (
          <NavLink key={to} to={to} end={to === '/'} className={on ? 'active' : ''} aria-current={on ? 'page' : undefined}>
            <MenuIcon name={ic} size={24} /><b>{label}</b>
          </NavLink>
        );
      })}
      {isTeacher && <button type="button" className={`ah-profile-btn${menu ? ' active' : ''}`} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
        <MenuIcon name="profil" size={24} /><b>Profil</b>
      </button>}
      {menu && <ProfileMenu sheet onClose={() => setMenu(false)} />}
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
        <Link to="/sugo">Súgó és kapcsolat</Link>
        <Link to="/sugo#adatkezeles">Adatkezelési tájékoztató</Link>
        <Link to="/sugo#aszf">Használati feltételek</Link>
        <a href="https://www.oktatas.hu/kozneveles/erettsegi/feladatsorok" target="_blank" rel="noreferrer">
          Hivatalos érettségi feladatsorok (Oktatási Hivatal)
        </a>
      </div>
    </footer>
  );
}

// Diák tevékenységnapló: oldalváltáskor (kis késleltetéssel) elküldi, melyik oldalon jár, az oldal címével.
// A tanár az Osztályok oldalon látja. Diáknézetben (tanár) nem naplóz.
const KINDS = { tanulas: 'Tanulás', tanulok: 'Tanulok', gyakorlok: 'Gyakorlok', jatek: 'Játék', szobeli: 'Szóbeli', feladatgyujtemeny: 'Érettségi feladatok', lexikon: 'Fogalomtár', topografia: 'Topográfia', porgeto: 'Korpörgető', toronyostrom: 'Toronyroham', arena: 'TérHarc', birodalom: 'Trónra fel!', hos: 'KorHős', idoutazo: 'Időzavar', kivagyoken: 'Álarc mögött', vetelkedo: 'Kvízcsata', tarsas: 'Idővándor', szabaduloszoba: 'Szabadulószoba', nyomozo: 'Történelmi nyomozó', feltaras: 'Régészeti feltárás', dontes: 'Döntési szimulátor', kuldetes: 'Küldetés', forrasok: 'Forráselemzés', kviz: 'Kvíz' };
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

// Útvonaljelző és billentyűzetes irányítás (Alt+1..5 a főmenühöz)
const CRUMB = { '/tanulok': 'Tanulok', '/gyakorlok': 'Gyakorlok', '/jatek': 'Játék', '/tanulasi-ut': 'Tanulási út', '/felkeszito': 'Érettségi felkészítő', '/haladasom': 'Haladásom', '/tananyagok': 'Tananyagok', '/konyv': 'Könyv', '/tanulas': 'Leckék', '/esszemuhely': 'Esszéműhely', '/szobeli': 'Szóbeli témakörök', '/korszakok': 'Korszakok', '/erettsegi-fogalmak': 'Érettségi fogalmak', '/erettsegi-feladatok': 'Érettségi feladatok', '/pontszamito': 'Pontszámító', '/uzenofal': 'Üzenőfal' };
function Breadcrumb() {
  const { isTeacher, student } = useAuth();
  const loc = useLocation();
  if (!(isTeacher || student) || loc.pathname === '/') return null;
  const seg = '/' + (loc.pathname.split('/')[1] || '');
  const label = seg === '/jatek' && loc.pathname !== '/jatek' ? null : CRUMB[seg]; // a küldetéseknél a kilépősáv vezet vissza
  if (!label || MAIN.some(([to]) => to === loc.pathname)) return null; // a gyűjtőoldalakon a menü mutatja, hol jár a diák
  const door = doorOf(loc.pathname);
  const doorLabel = { '/tanulok': 'Tanulok', '/gyakorlok': 'Gyakorlok', '/erettsegi': 'Érettségi', '/jatek': 'Játékok' }[door];
  return (
    <nav className="breadcrumb no-print" aria-label="Útvonaljelző">
      <Link to="/">Kezdőlap</Link>
      {doorLabel && door !== seg && <><span aria-hidden>›</span><Link to={door}>{doorLabel}</Link></>}
      <span aria-hidden>›</span><span aria-current="page">{label}</span>
    </nav>
  );
}
function KeyboardNav() {
  const { isTeacher, student } = useAuth();
  useEffect(() => {
    if (!(isTeacher || student)) return undefined;
    const targets = ['/', '/tanulok', '/gyakorlok', '/jatek', '/tanulasi-ut', '/erettsegi'];
    const key = (e) => {
      if (!e.altKey || e.target.matches?.('input, textarea, select')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= targets.length) { e.preventDefault(); window.location.hash = targets[n - 1]; }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [isTeacher, student]);
  return null;
}

function AppRoutes() {
  const { isTeacher, student, ready } = useAuth();
  const loc = useLocation();
  if (!isTeacher && !student) {
    // Belépés nélkül csak a nyitólap és a tanári belépés érhető el
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/sugo" element={<Sugo />} />
        <Route path="/savaria" element={<Savaria />} />
        <Route path="/savaria/:kat" element={<Savaria />} />
        <Route path="/tanar/*" element={ready ? <Teacher /> : null} />
        <Route path="*" element={ready ? <Navigate to={`/?vissza=${encodeURIComponent(loc.pathname + loc.search)}`} replace /> : null} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/tananyagok" element={<Materials />} />
      <Route path="/tanulok" element={/[?&]t=mi/.test(loc.search) ? <Navigate to="/tanulok/minden?t=mi" replace /> : <TanulokOldal />} />
      <Route path="/tanulok/minden" element={<Learn />} />
      <Route path="/szoba" element={<Szoba />} />
      <Route path="/erettsegi" element={<Hub door="erettsegi" />} />
      <Route path="/gyakorlok" element={<Hub door="gyakorlok" />} />
      <Route path="/jatek" element={<Hub door="jatek" />} />
      <Route path="/tananyagok/:id" element={<MaterialDetail />} />
      <Route path="/kovetelmenyek" element={<Lexikon />} />
      <Route path="/erettsegi-fogalmak" element={<ErettsegiFogalmak />} />
      <Route path="/jatek/villam" element={<Villam />} />
      {['porgeto', 'idoutazo', 'vetelkedo'].map((g) => <Route key={g} path={`/jatek/gyors/${g}`} element={<Villam key={g} />} />)}
      <Route path="/jatek/gyors/:game" element={<QuickChallenge />} />
      <Route path="/jatek/tanora" element={<Classroom />} />
      <Route path="/gyors/:mod" element={<GyorsKor />} />
      <Route path="/varfoglalo" element={<Varfoglalo />} />
      <Route path="/varfoglalo/osztaly" element={<VarOsztaly />} />
      <Route path="/varfoglalo/osztaly/:kod" element={<VarDiak />} />
      <Route path="/osztalymod" element={<OsztalyMod />} />
      <Route path="/osztalymod/:kod" element={<OsztalyModDiak />} />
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
      <Route path="/tori-atlasz" element={<Toriatlasz />} />
      <Route path="/tori-atlasz/:cel" element={<Toriatlasz />} />
      <Route path="/geoflow" element={<Geoflow />} />
      <Route path="/geoflow/:cel" element={<Geoflow />} />
      <Route path="/magyarorszag" element={<Magyarorszag />} />
      <Route path="/mozgasban" element={<Mozgasban />} />
      <Route path="/mozgasban/:id" element={<Mozgasban />} />
      <Route path="/modellek" element={<Modellek />} />
      <Route path="/modellek/:id" element={<Modellek />} />
      <Route path="/terepasztal" element={<Modellek only={['terepasztal']} terep />} />
      <Route path="/animaciok" element={<Animaciok />} />
      <Route path="/uzenofal" element={<Uzenofal />} />
      <Route path="/visszajelzes" element={<Visszajelzes />} />
      <Route path="/esszemuhely" element={<Essays />} />
      <Route path="/esszemuhely/:id" element={<EssayDetail />} />
      <Route path="/hos" element={<><div className="container page"><h1>KorHős</h1><HeroJourney /></div><Hero /></>} />
      <Route path="/tatar" element={<Tatar />} />
      <Route path="/tatar/kiralysag" element={<TatarKiralysag />} />
      <Route path="/tatar/verseny" element={<TatarHost />} />
      <Route path="/tatar/verseny/:kod" element={<TatarJoin />} />
      <Route path="/birodalom" element={<BirodalomHome />} />
      <Route path="/birodalom/vilagok" element={<Vilagok />} />
      <Route path="/birodalom/vilag/:id" element={<VilagJatek />} />
      <Route path="/birodalom/szabad" element={<Empire2 />} />
      <Route path="/birodalom/kampany/:id" element={<CampaignPage />} />
      <Route path="/birodalom/szcenario/:id" element={<ScenarioPage />} />
      <Route path="/birodalom/tar" element={<BirodalomTar />} />
      <Route path="/birodalom/regi" element={<Empire />} />
      <Route path="/ki-dont" element={<KiDont />} />
      <Route path="/dontes" element={<Dontes />} />
      <Route path="/dontes/:id" element={<Dontes />} />
      <Route path="/nyomozo" element={<Nyomozo />} />
      <Route path="/nyomozo/:id" element={<Nyomozo />} />
      <Route path="/feltaras" element={<Feltaras />} />
      <Route path="/feltaras/:id" element={<Feltaras />} />
      <Route path="/folyamatok" element={<Folyamatok />} />
      <Route path="/fogalomfejto" element={<Fogalmak />} />
      <Route path="/fogalomfejto/:id" element={<Fogalmak />} />
      <Route path="/csarnokok" element={<HallsHome />} />
      <Route path="/csarnokok/ag/:branch" element={<HallsBranch />} />
      <Route path="/csarnokok/terem/:roomId" element={<HallsRoom />} />
      <Route path="/csarnokok/terem/:roomId/:topicId" element={<HallsRoom />} />
      <Route path="/csarnokok/emlekezet" element={<Memorial />} />
      <Route path="/csarnokok/emlekezet/:roomId" element={<Memorial />} />
      <Route path="/csarnokok/foldrajz" element={<GeoHalls />} />
      <Route path="/csarnokok/foldrajz/:sectionId" element={<GeoHalls />} />
      <Route path="/csarnokok/ismetles" element={<HallsReview />} />
      <Route path="/csarnokok/ellenorzes" element={<HallsCheck />} />
      <Route path="/csarnokok/seta/:branch" element={<HallsWalk />} />
      <Route path="/csarnokok/kepek" element={<LexKepek />} />
      <Route path="/hosproba" element={<HpHome />} />
      <Route path="/hosproba/k/:cid" element={<HpCampaign />} />
      <Route path="/hosproba/k/:cid/javitas" element={<HpFix />} />
      <Route path="/hosproba/k/:cid/emlek" element={<HpMemorial />} />
      <Route path="/hosproba/k/:cid/emlek/:stage" element={<HpMemorial />} />
      <Route path="/hosproba/b/:bid" element={<HpPlay />} />
      <Route path="/hosproba/oklevel/:subject/:level" element={<HpCert />} />
      <Route path="/hosproba/tanar" element={<HpTeacher />} />
      <Route path="/forrasok" element={<SourceList />} />
      <Route path="/forrasok/:id" element={<SourceView />} />
      <Route path="/tanar/forras/:id" element={<SourceEditor />} />
      <Route path="/tanulas" element={<StudyHome />} />
      <Route path="/temakor/:key" element={<TopicPage />} />
      <Route path="/temakor/:key/:sub" element={<SubtopicPage />} />
      <Route path="/haladasom" element={<MyProgress />} />
      <Route path="/tanulasi-ut" element={<TanulasiUt />} />
      <Route path="/felkeszito" element={<Felkeszito />} />
      <Route path="/konyv" element={<Konyv />} />
      <Route path="/sugo" element={<Sugo />} />
      <Route path="/tanulj-tanulni" element={<LearnToLearn />} />
      <Route path="/pontszamito" element={<ScoreCalc />} />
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
      <Route path="/tanar/kuldetesek" element={<MissionList />} />
      <Route path="/tanar/kuldetesek/:id" element={<MissionEditor />} />
      <Route path="/kuldetes/:id" element={<MissionStudent />} />
      <Route path="/tanar/diasor" element={<Slides />} />
      <Route path="/tanar/forras-import" element={<SourceImport />} />
      <Route path="/tanar/ppt-import" element={<PptImport />} />
      <Route path="/tanar/oraterv" element={<Planner />} />
      <Route path="/tanar/cornell" element={<CornellMaker />} />
      <Route path="/cornell/:id" element={<CornellView />} />
      <Route path="/diasorok" element={<Decks />} />
      <Route path="/tanar/osztalyok" element={<ClassAdmin />} />
      <Route path="/tanar/diakok" element={<Progress />} />
      <Route path="/tanar/statisztika" element={<ErettsegiStat />} />
      <Route path="/tanar/latogatottsag" element={<Latogatottsag />} />
      <Route path="/tanar/eredmenyek" element={<Progress />} />
      <Route path="/tanar/haladas" element={<QuickProgress />} />
      <Route path="/szobeli-emelt" element={<EmeltSzobeli />} />
      <Route path="/szobeli-emelt/:id" element={<EmeltTetel />} />
      <Route path="/korszakok" element={<Korszakok />} />
      <Route path="/savaria" element={<Savaria />} />
      <Route path="/savaria/:kat" element={<Savaria />} />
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

// ezeken az útvonalakon a játékok közös kilépősávja látszik, telefonon rögzített játéktérrel
const GAME_EXIT_ROOTS = [...FEATURES.filter(([door]) => door === 'jatek').map(([, path]) => path), '/gyors', '/osztalymod'];

export default function App() {
  return (
    <AuthProvider>
      <HeroProvider>
      <ScrollTop />
      <RoomBackdrop />
      <GameWorldProvider>
      <PreviewBar />
      <ZoomHost />
      <ActivityLog />
      <VisitorCounter />
      <Header />
      <Breadcrumb />
      <KeyboardNav />
      <GameExit roots={GAME_EXIT_ROOTS} vissza={<BackButton />} />
      <VisszaJatek />
      <GameFrame>
        <Suspense fallback={<div className="container page"><p className="muted">Betöltés…</p></div>}>
        <AppRoutes />
        </Suspense>
      </GameFrame>
      <Footer />
      <BottomBar />
      <MentorSlot />
      <Toasts />
      </GameWorldProvider>
      </HeroProvider>
    </AuthProvider>
  );
}
