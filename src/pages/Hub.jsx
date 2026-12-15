// A négy főajtó (Kezdőlap · Tanulok · Gyakorlok · Játék) gyűjtőoldalai: nagy, egyértelmű kártyák
// rövid leírással, hogy a diák mindig tudja, hová kattintson.
import { Link } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useFeatures } from '../features.js';
import { useAllowed, useSubject, SubjectTabs } from '../subject.jsx';
import Kereso from '../Kereso.jsx';

// minden funkció egy helyen: [ajtó, útvonal, ikon, cím, leírás, tantárgy (ha csak az egyiknél), funkciókapcsoló, kiemelt]
export const FEATURES = [
  ['tanulok', '/tanulas', '🕰️', 'Leckék időrendben', 'A tananyag fejezetenként: vázlat, gondolattérkép, Cornell-jegyzet, kártyák.', null, null, true],
  ['tanulok', '/tananyagok', '📚', 'Tankönyvek, tananyagok', 'A feltöltött tankönyvek és anyagok leckénként.'],
  ['tanulok', '/kovetelmenyek', '💡', 'Fogalomtár', 'Az érettségi fogalmai, évszámai, személyei, helyei magyarázattal.'],
  ['tanulok', '/vazlat', '📋', 'Vázlatok', 'Rövid, nyomtatható vázlatok témakörönként.'],
  ['tanulok', '/diasorok', '🎞️', 'Diasorok', 'A tanórák diái.'],
  ['tanulok', '/forrasok', '📜', 'Forrásgyűjtemény', 'Képi és szöveges források elemzéssel.', 'tortenelem'],
  ['tanulok', '/abratar', '📊', 'Ábratár', 'Diagramok, ábrák értelmezése.', 'foldrajz'],
  ['tanulok', '/modellek', '🧪', 'Labor', 'Modellek, terepasztal, animációk.', 'foldrajz'],
  ['tanulok', '/foldgomb', '🌍', 'Földgömb', 'Történelmi és földrajzi térképek a földgömbön.'],
  ['gyakorlok', '/szobeli', '🎓', 'Szóbeli tételek', 'Tételkártya, 12 perces felelet felolvasva, Cornell-jegyzet, „Mondd el!”.', null, 'szobeli', true],
  ['gyakorlok', '/erettsegi-feladatok', '✍️', 'Érettségi feladatok', 'Az OH közép- és emelt szintű feladatai témakörönként, megoldással.', 'tortenelem', null, true],
  ['gyakorlok', '/erettsegi-feladatok/topografia', '📍', 'Topográfia (történelem)', 'Hol van? Mi ez a hely? – térképes gyakorlás.', 'tortenelem'],
  ['gyakorlok', '/topografia', '🗺️', 'Topográfia (földrajz)', 'Térképes gyakorlás földrajzból.', 'foldrajz'],
  ['gyakorlok', '/feladatok', '🧩', 'Feladatok, kvízek', 'A tanár által kiadott feladatok és kvízek.'],
  ['gyakorlok', '/esszemuhely', '🖋️', 'Esszéműhely', 'Esszék, kifejtős feladatok szempontokkal.', 'tortenelem'],
  ['jatek', '/hos', '🦸', 'Hősöm', 'A saját hősöd – tanulással fejlődik.'],
  ['jatek', '/toronyostrom', '🏰', 'Toronyostrom', 'Kérdésről kérdésre egyre feljebb.'],
  ['jatek', '/birodalom', '👑', 'Birodalom', 'Építsd a birodalmad a megszerzett tudással.'],
  ['jatek', '/arena', '⚔️', 'Térkép-aréna', 'Térképes párbaj osztálytársakkal.'],
  ['jatek', '/porgeto', '🎡', 'Pörgető', 'Szerencsekerék gyors kérdésekkel.'],
  ['jatek', '/idoutazo', '⏳', 'Időutazó', 'Illeszd az eseményeket a jó helyre az idővonaladon!', 'tortenelem', null, true],
  ['jatek', '/kivagyoken', '🎭', 'Ki vagyok én?', 'Találd ki a személyt, fogalmat, helyet minél kevesebb tippből!', null, null, true],
  ['jatek', '/vetelkedo', '📺', 'Tudásfal – vetélkedő', 'Tévés vetélkedő csapatoknak, kivetítve az órán.'],
  ['jatek', '/tarsas', '🎲', 'Időút társasjáték', 'Dobókocka, kérdésmezők, Időkapu, Párbaj – 2–4 játékos.'],
];

export const DOORS = [
  ['/', '🏠', 'Kezdőlap'],
  ['/tanulok', '📚', 'Tanulok'],
  ['/gyakorlok', '✍️', 'Gyakorlok'],
  ['/jatek', '🎮', 'Játék'],
];

export function useVisibleFeatures() {
  const has = useFeatures();
  const ok = useAllowed();
  const [subj] = useSubject();
  return FEATURES.filter(([, , , , , s, f]) => (!f || has(f)) && (!s || (ok.includes(s) && s === subj)));
}

const TITLES = {
  tanulok: ['📚 Tanulok', 'Itt találod a tananyagot. Ha nem tudod, hol kezdd: „Leckék időrendben”.'],
  gyakorlok: ['✍️ Gyakorlok', 'Érettségire készülsz? Itt gyakorolhatsz feladatokkal, tételekkel, térképpel.'],
  jatek: ['🎮 Játék', 'Tanulás játékosan – egyedül vagy az osztálytársaiddal.'],
};

export default function Hub({ door }) {
  const { isTeacher } = useAuth();
  const list = useVisibleFeatures().filter((f) => f[0] === door);
  const [subj] = useSubject();
  const [t, lead] = TITLES[door];
  return (
    <div className="container page hub">
      <h1>{t}</h1>
      <p className="lead">{lead}</p>
      {door !== 'jatek' && <SubjectTabs />}
      {door !== 'jatek' && <Kereso compact />}
      <div className="hub-grid">
        {list.map(([, to0, ic, title, desc, , , big]) => { const to = to0 === '/foldgomb' && subj === 'foldrajz' ? '/foldtortenet' : to0; return (
          <Link key={to} to={to} className={`hub-card${big ? ' big' : ''}`}>
            <span className="hub-ic">{ic}</span>
            <span className="hub-t">{title}</span>
            <span className="hub-d">{desc}</span>
          </Link>
        ); })}
      </div>
      {isTeacher && <p className="small muted mt">Tanárként minden funkciót látsz; a diákok az osztályuknak bekapcsolt részeket látják.</p>}
    </div>
  );
}
