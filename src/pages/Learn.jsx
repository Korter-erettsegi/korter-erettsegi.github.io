// Tanulok: oldalcím · tantárgyválasztó és kereső · „Itt tartottál” · Tananyagok · Témakörök
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useAllowed, useSubject, DEMIK_MID } from '../subject.jsx';
import { useDemikAccess, useEmeltAccess, useFoldlaborAccess, useSavariaAccess } from '../features.js';
import LearnMi from './LearnMi.jsx';
import GombSor from '../ui/GombSor.jsx';
import Kereso from '../Kereso.jsx';
import { topicsOf, subtopicById, REFORMKOR } from '../graphics.js';
import { subtopicsOfLesson, lessonsOfSub, progressOf } from '../altemak.js';
import { useLessons, useDone, readLast } from '../lessonsData.js';
import { MenuIcon, SubjectSwitcher, ContinueLearningCard, LearningCard, TopicCard } from '../ui/kit.jsx';

// melyik leckefülre vigyen a kártya (a lecke választása után)
const toLessons = (ful) => () => { try { sessionStorage.setItem('kortar-next-ful', ful); } catch { /* nincs */ } };

// a harmadik fül (Mesterséges intelligencia) a címben és a böngészőben is megmarad, mint a tantárgy választása
const MI_KEY = 'kortar-tanulok-mi';
const savedMi = () => { try { return localStorage.getItem(MI_KEY) === '1'; } catch { return false; } };

export default function Learn() {
  const miOk = useDemikAccess();
  const emeltOk = useEmeltAccess();
  const savariaOk = useSavariaAccess();
  const flOk = useFoldlaborAccess(); const targyak = useAllowed();
  const foldlabor = flOk && !targyak.includes('foldrajz'); // földrajz nélkül, külön megosztva
  const [sp, setSp] = useSearchParams();
  const mi = miOk && (sp.has('t') ? sp.get('t') === 'mi' : savedMi());
  const setMi = (on) => {
    try { localStorage.setItem(MI_KEY, on ? '1' : '0'); } catch { /* nincs tárhely */ }
    setSp((p) => { const n = new URLSearchParams(p); if (on) n.set('t', 'mi'); else n.delete('t'); return n; }, { replace: true });
  };
  const { isTeacher } = useAuth();
  const [subj] = useSubject();
  const geo = subj === 'foldrajz';
  const { data: lessons } = useLessons();
  const done = useDone();
  const topics = topicsOf(subj);

  // „Itt tartottál”: az utoljára megnyitott lecke, a hozzá tartozó altéma és a valós haladás
  const last = useMemo(() => {
    const l = readLast();
    if (!l?.to || l.demik) return null; // a DEMIK-lecke a saját fülén folytatható
    const subId = l.level !== 'alt' ? subtopicsOfLesson(l.num, l.title)[0] : null;
    const sub = subtopicById(subId);
    const graphic = sub ? { type: 'tema', id: sub.id === 'T04_3' ? REFORMKOR : sub.key } : null;
    return { to: l.to, title: sub ? sub.title : l.title, sub: sub ? l.title : l.mat, graphic, subId };
  }, []);
  const lastProgress = last?.subId && lessons ? progressOf(lessonsOfSub(lessons, last.subId), done) : null;

  const topicProgress = (t) => {
    if (!lessons || !done) return null;
    const list = lessons.filter((l) => l.subs.some((id) => id.startsWith(`${t.key}_`)));
    return progressOf([...new Map(list.map((l) => [l.key, l])).values()], done);
  };

  const cards = [
    ['/tananyagok', 'tankonyvek', 'Tankönyvek', 'A feltöltött tankönyvek és tananyagok leckénként.'],
    ['/kovetelmenyek', 'fogalomtar', 'Fogalomtár', 'Fogalmak, évszámok, személyek, helyek magyarázattal.'],
    ['/vazlat', 'vazlatok', 'Vázlatok', 'Rövid, nyomtatható vázlatok témakörönként.'],
    ['/diasorok', 'diasorok', 'Diasorok', 'A tanórák diái.'],
    geo ? ['/abratar', 'haladas', 'Ábratár', 'Diagramok, ábrák értelmezése.'] : ['/forrasok', 'forrasgyujtemeny', 'Forrásgyűjtemény', 'Képi és szöveges források elemzéssel.'],
    [geo ? '/foldtortenet' : '/foldgomb', 'foldgomb', 'Földgömb', geo ? 'Földtörténet és térképek a földgömbön.' : 'Történelmi térképek a földgömbön.'],
    ['/tanulas', 'tanulok', 'Cornell-jegyzetek', 'Válassz leckét, és nyisd meg a Cornell-jegyzetét.', 'cornell'],
    ['/tanulas', 'tanari', 'Gondolattérképek', 'Válassz leckét: a gondolattérkép a lecke fülén nyílik.', 'terkep'],
    ['/tanulas', 'gyakorlok', 'Tanulókártyák', 'Fogalomkártyák leckénként, önellenőrzéshez.', 'fogalmak'],
  ];
  if (geo) cards.push(['/modellek', 'foldrajz', 'Labor', 'Modellek, terepasztal, animációk.']);

  // „Mit tanulnál?” gombsor: ugyanazok a részek, mint a kártyákon, csoportokban
  const g = (to, label, ful) => ({ to, label, onClick: ful ? toLessons(ful) : undefined });
  const sorok = [
    ...(geo ? [] : [['Évfolyam', [g('/tanulas?szint=alt', '5–8. évfolyam'), g('/tanulas?szint=erettsegi', '9–12. évfolyam, érettségi')]]]),
    ['Tananyag', [g('/tanulas', geo ? 'Leckék témakörönként' : 'Leckék időrendben'), g('/konyv', 'Könyv'), g('/tananyagok', 'Tankönyvek'), g('/vazlat', 'Vázlatok'), g('/diasorok', 'Diasorok'), g('/tanulasi-ut', 'Tanulási út')]],
    ...(!geo && emeltOk ? [['Emelt szint', [g('/szobeli-emelt', 'Emelt szóbeli, 30 témakör')]]] : []),
    ['Jegyzet, fogalom', [g('/tanulas', 'Cornell-jegyzetek', 'cornell'), g('/tanulas', 'Gondolattérképek', 'terkep'), g('/tanulas', 'Tanulókártyák', 'fogalmak'), g('/kovetelmenyek', 'Fogalomtár'), !geo && g('/fogalomfejto', 'Fogalomfejtő'), !geo && g('/folyamatok', 'Nagy ívek')]],
    ['Térkép, forrás', [g(geo ? '/foldtortenet' : '/foldgomb', 'Földgömb'), !geo && g('/tori-atlasz', 'Történelmi atlasz'), geo ? g('/abratar', 'Ábratár') : g('/forrasok', 'Forrásgyűjtemény'), (geo || foldlabor) && g('/geoflow', 'GeoFlow Földlabor'), geo && g('/magyarorszag', 'Magyarország terepasztal'), geo && g('/animaciok', 'Animált leckék'), geo && g('/modellek', 'Labor')]],
    ['Felfedezés', [g('/csarnokok', 'Korszakok csarnokai'), g('/tanulj-tanulni', 'Tanulj tanulni'), !geo && savariaOk && g('/savaria', 'Savaria felkészülés')]],
    ['Témakör', topics.map((t) => g(`/temakor/${t.key}`, t.title))],
  ];

  return (
    <div className="kt-page">
      <div className="kt-title"><MenuIcon name="tanulok" size={40} /><h1>Tanulok</h1></div>
      <SubjectSwitcher extra={miOk ? { label: 'Mesterséges intelligencia', icon: 'fogalomtar', on: mi, set: setMi } : null}><div className="kt-search"><Kereso compact elore={mi ? DEMIK_MID : ''} /></div></SubjectSwitcher>

      {mi ? <div key="mi" className="kt-fade"><LearnMi /></div> : <div key={subj} className="kt-fade">
        <GombSor cim="Mit tanulnál?" sorok={sorok} className="hub-gombsor" />
        <ContinueLearningCard last={last} progress={lastProgress} startTo={`/temakor/${topics[0]?.key || 'T01'}`} />

        <h2 className="kt-section-t">Tananyagok</h2>
        <div className="kt-lgrid">
          <LearningCard featured to="/tanulas" icon="leckek" title={geo ? 'Leckék témakörönként' : 'Leckék időrendben'}
            desc={geo ? 'A 9–11. évfolyam tankönyveinek leckéi a tankönyv sorrendjében.' : 'A tananyag fejezetei idővonalon, egyetemes és magyar sávban.'} />
          <LearningCard to="/tanulasi-ut" icon="iranytu" title="Tanulási út"
            desc="Szintfelmérés, heti terv, hibák ismétlése, próbaérettségi és napi kvíz." />
          <LearningCard to="/konyv" icon="tankonyvek" title="Könyv"
            desc="Lapozható könyv a leckékből, atlaszoldalakkal és gyakorló feladatokkal, nyomtatható." />
          {!geo && <LearningCard featured to="/tori-atlasz" img="./terepasztalok/ikon.webp" title="Történelmi atlasz"
            desc="80 térkép az ókortól napjainkig, idővonallal, csatákkal és az érettségi topográfiával, 3D domborzaton." />}
          {(geo || foldlabor) && <LearningCard featured to="/geoflow" img="./geoflow/ikon.webp" title="GeoFlow Földlabor"
            desc="Világtérkép, Magyarország, az EU, Kína, az USA és más térségek terepasztala, globális felmelegedés, tanmenet szerint." />}
          {geo && <LearningCard featured to="/magyarorszag" img="./magyarorszag/ikon.webp" title="Magyarország terepasztal"
            desc="Magyarország domborzata, földtana, éghajlata, népessége és gazdasága egy kiemelhető terepasztalon, élő időképpel." />}
          {!geo && savariaOk && <LearningCard featured to="/savaria" icon="iskola" title="Savaria felkészülés"
            desc="XXVIII. Savaria történelemverseny, január 7. Két kategória leckékkel, gyakorló feladatokkal és 120 perces próbával." />}
          {!geo && emeltOk && <LearningCard featured to="/szobeli-emelt" icon="iskola" title="Emelt szóbeli, 30 témakör"
            desc="A 2027-es hivatalos témakörök kidolgozva, Cornell-jegyzettel, könyvként is." />}
          {!geo && <LearningCard to="/folyamatok" icon="leckek" title="Nagy ívek"
            desc="Államformák, hatalmi ágak, társadalom, gazdaság és mindennapi élet az ókortól napjainkig, egymás alatt egyetemes és magyar sávval." />}
          {!geo && <LearningCard to="/fogalomfejto" icon="fogalomtar" title="Fogalomfejtő"
            desc="Izmusok, rendiség, államformák, gazdasági és állampolgári fogalmak érthetően, helyzetekkel." />}
          <LearningCard to="/csarnokok" img="./assets/korter/csarnokok/03_ereklye_atlasz.webp" title="Korszakok csarnokai"
            desc={geo ? 'Földrajzi gyűjtemény témakörönként, felidézéssel és ismétléssel.' : 'Múzeumi termek: gyűjtemények, felidézés, ismétlés, állampolgári és emlékezeti szárny.'} />
          <LearningCard to="/tanulj-tanulni" img="./assets/korter/tanulj/ikon.webp" title={geo ? 'Tanulj meg földrajzot tanulni!' : 'Tanulj meg történelmet tanulni!'}
            desc="Tanulási technikák, felidézőkártyák, ismétlési naptár, önellenőrzés." />
          {cards.map(([to, ic, t, d, ful]) => (
            <span key={t} className="kt-lcard-wrap" onClickCapture={ful ? toLessons(ful) : undefined}>
              <LearningCard to={to} icon={ic} title={t} desc={d} />
            </span>
          ))}
        </div>

        <h2 className="kt-section-t" style={{ marginTop: 34 }}>Témakörök</h2>
        <div className="kt-tgrid">
          {topics.map((t) => <TopicCard key={t.key} topic={t} to={`/temakor/${t.key}`} progress={topicProgress(t)} />)}
        </div>
      </div>}
      {isTeacher && <p className="small muted mt">Tanárként minden funkciót látsz; a diákok az osztályuknak bekapcsolt részeket látják. A haladás a diákok saját adataiból számolódik.</p>}
    </div>
  );
}
