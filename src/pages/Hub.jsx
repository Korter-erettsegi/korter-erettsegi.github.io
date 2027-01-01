// A négy főajtó (Kezdőlap · Tanulok · Gyakorlok · Játék) gyűjtőoldalai: nagy, egyértelmű kártyák
// rövid leírással, hogy a diák mindig tudja, hová kattintson.
import { useMemo, useState } from 'react';
import { JATEK, NEHEZ } from '../games/adat.js';
import { betolt, gyakorolhato, hibak } from '../games/tudas.js';
import { useKi } from '../games/Menet.jsx';
import { Link } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useFeatures, useEmeltAccess } from '../features.js';
import GombSor, { HUB_SOROK } from '../ui/GombSor.jsx';
import { useAllowed, useSubject, SubjectTabs } from '../subject.jsx';
import Kereso from '../Kereso.jsx';
import { GameHubLead } from '../gameworld/World.jsx';
import { MenuIcon, SubjectSwitcher, LearningCard as LearningCardLite } from '../ui/kit.jsx';

// saját ikon a funkciókártyákhoz (ahol van megfelelő)
const ICON = { '/tanulasi-ut': 'iranytu', '/tanulas': 'leckek', '/tananyagok': 'tankonyvek', '/kovetelmenyek': 'fogalomtar', '/erettsegi-fogalmak': 'fogalomtar', '/vazlat': 'vazlatok', '/diasorok': 'diasorok', '/forrasok': 'forrasgyujtemeny', '/abratar': 'haladas', '/modellek': 'foldrajz', '/foldgomb': 'foldgomb', '/szobeli': 'iskola', '/erettsegi-feladatok': 'gyakorlok', '/erettsegi-feladatok/topografia': 'tortenelem', '/topografia': 'foldrajz', '/feladatok': 'vazlatok', '/esszemuhely': 'forrasgyujtemeny' };

// minden funkció egy helyen: [ajtó, útvonal, ikon, cím, leírás, tantárgy (ha csak az egyiknél), funkciókapcsoló, kiemelt]
export const FEATURES = [
  ['tanulok', '/tanulas', '🕰️', 'Leckék időrendben', 'A tananyag fejezetenként: vázlat, gondolattérkép, Cornell-jegyzet, kártyák.', null, null, true],
  ['tanulok', '/tananyagok', '📚', 'Tankönyvek, tananyagok', 'A feltöltött tankönyvek és anyagok leckénként.'],
  ['tanulok', '/konyv', '📖', 'Könyv', 'Lapozható könyv Cornell-jegyzettel, atlaszoldalakkal és érettségi feladatokkal, nyomtatható.'],
  ['tanulok', '/kovetelmenyek', '💡', 'Fogalomtár', 'Az érettségi fogalmai, évszámai, személyei, helyei magyarázattal.'],
  ['tanulok', '/erettsegi-fogalmak', '🧠', 'Érettségi fogalmak', 'Mennyit tudsz a követelményekből? Ami halványul, azt ismételd át.'],
  ['tanulok', '/vazlat', '📋', 'Vázlatok', 'Rövid, nyomtatható vázlatok témakörönként.'],
  ['tanulok', '/diasorok', '🎞️', 'Diasorok', 'A tanórák diái.'],
  ['tanulok', '/folyamatok', '🕰️', 'Nagy ívek', 'Államformák, társadalom, gazdaság és mindennapi élet az ókortól napjainkig, egyetemes és magyar sávval.', 'tortenelem'],
  ['tanulok', '/fogalomfejto', '💡', 'Fogalomfejtő', 'Izmusok, államformák, hatalmi ágak, gazdasági és társadalmi fogalmak érthetően, helyzetekkel.', 'tortenelem'],
  ['tanulok', '/forrasok', '📜', 'Forrásgyűjtemény', 'Képi és szöveges források elemzéssel.', 'tortenelem'],
  ['tanulok', '/abratar', '📊', 'Ábratár', 'Diagramok, ábrák értelmezése.', 'foldrajz'],
  ['tanulok', '/modellek', '🧪', 'Labor', 'Modellek, terepasztal, animációk.', 'foldrajz'],
  ['tanulok', '/foldgomb', '🌍', 'Földgömb', 'Történelmi és földrajzi térképek a földgömbön.'],
  ['gyakorlok', '/tanulasi-ut', '🧭', 'Tanulási út', 'Szintfelmérés, heti terv, hibák ismétlése, próbaérettségi és napi széria.', null, null, true],
  ['gyakorlok', '/felkeszito', '📅', 'Érettségi felkészítő', 'Heti és napi beosztás az írásbeliig történelemből és földrajzból, a hivatalos követelményekkel, tankönyvi leckékkel és atlasszal.', null, null, true],
  ['gyakorlok', '/szobeli', '🎓', 'Szóbeli tételek', 'Tételkártya, 12 perces felelet felolvasva, Cornell-jegyzet, „Mondd el!”.', null, 'szobeli', true],
  ['gyakorlok', '/erettsegi-feladatok', '✍️', 'Érettségi feladatok', 'Az OH közép- és emelt szintű feladatai témakörönként, megoldással.', 'tortenelem', null, true],
  ['gyakorlok', '/erettsegi-feladatok/topografia', '📍', 'Topográfia (történelem)', 'Hol van? Mi ez a hely? – térképes gyakorlás.', 'tortenelem'],
  ['gyakorlok', '/topografia', '🗺️', 'Topográfia (földrajz)', 'Térképes gyakorlás földrajzból.', 'foldrajz'],
  ['gyakorlok', '/feladatok', '🧩', 'Feladatok, kvízek', 'A tanár által kiadott feladatok és kvízek.'],
  ['gyakorlok', '/esszemuhely', '🖋️', 'Esszéműhely', 'Esszék, kifejtős feladatok szempontokkal.', 'tortenelem'],
  ['jatek', '/varfoglalo', '🏰', 'Várfoglaló', 'Hódítsd meg Magyarországot, Európát vagy a világot! Minden várat a tudásoddal foglalsz el, egyedül vagy osztállyal.'],
  ['jatek', '/tatar', '🏇', 'Jönnek a tatárok!', 'Te vagy a király, és három perced van megmenteni az országot. Egyedül vagy az osztállyal.', 'tortenelem'],
  ['jatek', '/hos', '🦸', 'KorHős', 'Minden jó válasszal aranyat és tapasztalatot kap a hősöd – szintlépéskor új képességet szerzel.'],
  ['jatek', '/toronyostrom', '🏰', 'Toronyroham', 'Jó válasz, új emelet. Felérsz a zászlóig?'],
  ['jatek', '/birodalom', '👑', 'Trónra fel!', 'Építs várat a megszerzett aranyból, és szerezz új tartományokat!'],
  ['jatek', '/hosproba', '🧭', 'A nagy hőspróba', 'Az időkapuk őre: 10 kérdéses szakaszok, életek, 80/90/100% cél – az egész érettségi lexikonon át, több alkalommal folytatható.'],
  ['jatek', '/ki-dont', '⚖️', 'Ki dönt a birodalomban?', 'Ugyanaz a probléma, más államforma: ki hagyja jóvá, ki hajtja végre, mi korlátozza?', 'tortenelem'],
  ['jatek', '/arena', '⚔️', 'TérHarc', 'Foglald el a Kárpát-medencét! Jó válasszal tiéd a térkép mezője.'],
  ['jatek', '/porgeto', '🎡', 'Korpörgető', 'Pörgesd meg a kereket! Fogalom, évszám, személy vagy helyszín jön?'],
  ['jatek', '/idoutazo', '⏳', 'Időzavar', 'Összekeveredtek az események. Rakj rendet az idővonalon!', 'tortenelem'],
  ['jatek', '/kivagyoken', '🎭', 'Álarc mögött', 'Fejtsd meg a személyt, helyet vagy fogalmat minél kevesebb nyomból!'],
  ['jatek', '/vetelkedo', '📺', 'Kvízcsata', 'Válasszatok kategóriát és tétet a kvízfalon!'],
  ['jatek', '/tarsas', '🎲', 'Idővándor', 'Dobj, válassz útvonalat, és gyűjtsd össze a hat ereklyét!'],
  ['jatek', '/szabaduloszoba', '🔐', 'Szabadulószoba', 'Fedezd fel a szobát, gyűjtsd össze az öt bizonyítékot, és juss ki időben!'],
  ['jatek', '/nyomozo', '🔎', 'Történelmi nyomozó', 'Valódi, vitatott ügyek: kérj ki forrásokat, ütköztesd őket, és hozz ítéletet!', 'tortenelem'],
  ['jatek', '/feltaras', '⛏️', 'Régészeti feltárás', 'Tárd fel a leleteket, és döntsd el, mit bizonyítanak, és mit csak sejthetünk!', 'tortenelem'],
  ['jatek', '/dontes', '🏛️', 'Döntési szimulátor', 'Király tanácsosa, miniszter vagy polgármester vagy: minden döntésnek politikai, gazdasági és társadalmi ára van.', 'tortenelem'],
];

// a Játéktér kártyái: [sorszám, régi név, típus, szín] útvonal szerint (ikon: /jatek-ikon/{sorszám}.webp)
export const GAMES = {
  '/varfoglalo': [0, '', 'Hadjárat', '#8c3026', 'jatek-ikon/varfoglalo.svg'],
  '/tatar': [0, '', 'Akció', '#ff6754'],
  '/hos': [1, 'Hősöm', 'Karakter', '#11e5cb'],
  '/toronyostrom': [2, 'Toronyostrom', 'Kihívás', '#b480ff'],
  '/birodalom': [3, 'Birodalom', 'Stratégia', '#ffc338'],
  '/arena': [4, 'Térkép-aréna', 'Párbaj', '#ff8154'],
  '/porgeto': [5, 'Pörgető', 'Villámkvíz', '#ffc338'],
  '/idoutazo': [6, 'Időutazó', 'Időrend', '#1ce3ec'],
  '/kivagyoken': [7, 'Ki vagyok én?', 'Nyomozás', '#ca83ff'],
  '/vetelkedo': [8, 'Tudásfal – vetélkedő', 'Csapatjáték', '#ff6754'],
  '/tarsas': [9, 'Időút társasjáték', 'Társasjáték', '#13ddca'],
  '/szabaduloszoba': [10, '', 'Nyomozás', '#e3a43a'],
  '/nyomozo': [0, '', 'Forráskritika', '#ffc338'],
  '/feltaras': [0, '', 'Forráskritika', '#ff8154'],
  '/dontes': [0, '', 'Stratégia', '#13ddca'],
};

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

// a kártyák felett: a tanórai mód és a korábbi hibák gyakorlása
function Kiemelt() {
  const ki = useKi(); const n = useMemo(() => hibak(betolt(ki)).filter(gyakorolhato).length, [ki]);
  return (
    <div className="jt-kiemelt">
      <Link to="/osztalymod"><span aria-hidden="true">🏫</span><div><b>40 perces osztálymód</b><small>Kész óraterv gyors menetekből: kivetítő, telefonok kóddal, közös hibajavítás.</small></div></Link>
      {n > 0 && <Link to="/gyors/hibaim"><span aria-hidden="true">🎯</span><div><b>Hibáim ({n})</b><small>Csak azt gyakorlod, amit eddig elrontottál. A kijavított hiba duplát ér.</small></div></Link>}
    </div>
  );
}

// Játéktér: illusztrált kártyák sorszámmal, típussal; a régi nevek kérésre látszanak
function GameGrid({ list }) {
  const [old, setOld] = useState(() => { try { return localStorage.getItem('kortar-regi-nevek') === '1'; } catch { return false; } });
  const tog = () => setOld((o) => { try { localStorage.setItem('kortar-regi-nevek', o ? '0' : '1'); } catch { /* nincs */ } return !o; });
  return (
    <>
      <GameHubLead />
      <div className="row space center-v wrap gap jt-bar">
        <h2 className="jt-h">Játéktér <em>/</em> Válassz kihívást!</h2>
        <button type="button" className="btn btn-sm" onClick={tog}>{old ? 'Régi nevek elrejtése' : 'Régi nevek mutatása'}</button>
      </div>
      <p className="muted jt-sugo">A <b>▶ Gyors játék</b> egy koppintással, beállítás nélkül indul. A kártyára koppintva a teljes játékot és a beállításait nyitod meg.</p>
      <Kiemelt />
      <div className="jt-grid">
        {list.map(([, to, , title, desc]) => {
          const [num, oldName, type, color, ikon] = GAMES[to] || [0, '', 'Játék', '#13ddca']; const a = JATEK[to];
          return (
            <div key={to} className="jt-kartya">
            <Link to={to} className="jt-card" style={{ '--c': color }}>
              {num || ikon ? <img className="jt-ic" src={ikon || `jatek-ikon/${num}.webp`} alt="" loading="lazy" /> : null}
              <span className="jt-body">
                <small>{num ? `${String(num).padStart(2, '0')} / ` : ''}{type}</small>
                <span className="jt-t">{title}</span>
                <span className="jt-d">{desc}</span>
                {a && <span className="jt-meta"><span>⏱ {a.teljes}</span><span><span className="jt-pont" aria-hidden="true">{'●'.repeat(a.nehez)}{'○'.repeat(3 - a.nehez)}</span> {NEHEZ[a.nehez]}</span></span>}
                {old && oldName && <span className="jt-old">Korábban · {oldName}</span>}
              </span>
            </Link>
            {a && <Link to={a.gyors} className="jt-gyors" aria-label={`Gyors játék: ${title}, körülbelül ${a.gyorsPerc} perc`}>▶ Gyors játék · {a.gyorsPerc} perc <small>{a.mi}</small></Link>}
            </div>
          );
        })}
      </div>
      <p className="small muted jt-foot">KorTér / Történelem és földrajz · {String(list.length).padStart(2, '0')} játék</p>
    </>
  );
}

// a gombsor olyan oldalai, amelyek nem kártyák a gyűjtőoldalon: [felirat, tantárgy (ha csak az egyiknél), csak emelt]
const EXTRA = { '/osztalymod': ['40 perces osztálymód'], '/varfoglalo/osztaly': ['Várfoglaló osztálymód'], '/jatek/villam': ['Villámküldetés'], '/tanulasi-ut': ['Tanulási út'], '/szobeli-emelt': ['Emelt szóbeli, 30 témakör', 'tortenelem', true] };

// „Mit keresel?” gombsor a gyűjtőoldal tetején: a látható funkciók csoportokban, a maradék az „Egyéb” sorban
function HubGombSor({ door, list }) {
  const [subj] = useSubject();
  const emelt = useEmeltAccess();
  const cim = Object.fromEntries(list.map((f) => [f[1], f[3]]));
  const ut = (to) => (to === '/foldgomb' && subj === 'foldrajz' ? '/foldtortenet' : to);
  const gomb = (to) => {
    if (cim[to]) return { to: ut(to), label: cim[to] };
    const e = EXTRA[to];
    if (!e || (e[1] && e[1] !== subj) || (e[2] && !emelt)) return null;
    return { to, label: e[0] };
  };
  const sorok = (HUB_SOROK[door] || []).map(([c, utak]) => [c, utak.map(gomb)]);
  const benne = new Set((HUB_SOROK[door] || []).flatMap(([, u]) => u));
  const maradek = list.filter((f) => !benne.has(f[1])).map((f) => ({ to: ut(f[1]), label: f[3] }));
  if (maradek.length) sorok.push(['Egyéb', maradek]);
  return <GombSor cim={door === 'jatek' ? 'Mivel játszanál?' : 'Mit keresel?'} sorok={sorok} className="hub-gombsor" />;
}

const TITLES = {
  tanulok: ['Tanulok', 'tanulok'],
  gyakorlok: ['Gyakorlok', 'gyakorlok'],
  jatek: ['Játék', 'jatek'],
};

export default function Hub({ door }) {
  const { isTeacher } = useAuth();
  const list = useVisibleFeatures().filter((f) => f[0] === door);
  const [subj] = useSubject();
  const [t, ic] = TITLES[door];
  return (
    <div className="kt-page hub">
      <div className="kt-title"><MenuIcon name={ic} size={40} /><h1>{t}</h1></div>
      {door !== 'jatek' && <SubjectSwitcher><div className="kt-search"><Kereso compact /></div></SubjectSwitcher>}
      <HubGombSor door={door} list={list} />
      {door === 'jatek' ? <GameGrid list={list} /> : (
      <div className="kt-lgrid kt-fade" key={subj}>
        {list.map(([, to0, ic2, title, desc]) => { const to = to0 === '/foldgomb' && subj === 'foldrajz' ? '/foldtortenet' : to0; return (
          ICON[to0]
            ? <LearningCardLite key={to} to={to} icon={ICON[to0]} title={title} desc={desc} />
            : <Link key={to} to={to} className="kt-lcard"><span className="kt-lcard-ic hub-ic">{ic2}</span><span className="kt-lcard-sep" aria-hidden /><span className="kt-lcard-body"><span className="kt-lcard-t">{title}</span><span className="kt-lcard-d">{desc}</span></span></Link>
        ); })}
      </div>)}
      {isTeacher && <p className="small muted mt">Tanárként minden funkciót látsz; a diákok az osztályuknak bekapcsolt részeket látják.</p>}
    </div>
  );
}

