// Az öt főajtó (Kezdőlap · Tanulok · Gyakorlok · Érettségi · Játékok) funkciólistája.
// Az oldalak felépítése a src/diak mappában van, minden oldalon ugyanaz a minta.
import { useAuth } from '../App.jsx';
import { useFeatures } from '../features.js';
import { HUB_SOROK } from '../ui/GombSor.jsx';
import { useAllowed, useSubject } from '../subject.jsx';
import Jatekter from '../diak/Jatekter.jsx';
import { ErettsegiOldal, GyakorlokOldal } from '../diak/Oldalak.jsx';

// minden funkció egy helyen: [ajtó, útvonal, ikon, cím, leírás, tantárgy (ha csak az egyiknél), funkciókapcsoló, kiemelt]
export const FEATURES = [
  ['tanulok', '/tanulas', '🕰️', 'Leckék időrendben', 'A tananyag fejezetenként: vázlat, gondolattérkép, Cornell-jegyzet, kártyák.', null, null, true],
  ['tanulok', '/tananyagok', '📚', 'Tankönyvek, tananyagok', 'A feltöltött tankönyvek és anyagok leckénként.'],
  ['tanulok', '/konyv', '📖', 'Könyv', 'Lapozható könyv Cornell-jegyzettel, atlaszoldalakkal és érettségi feladatokkal, nyomtatható.'],
  ['tanulok', '/kovetelmenyek', '💡', 'Fogalomtár', 'Az érettségi fogalmai, évszámai, személyei, helyei magyarázattal.'],
  ['erettsegi', '/erettsegi-fogalmak', '🧠', 'Érettségi fogalmak', 'Mennyit tudsz a követelményekből? Ami halványul, azt ismételd át.'],
  ['tanulok', '/vazlat', '📋', 'Vázlatok', 'Rövid, nyomtatható vázlatok témakörönként.'],
  ['tanulok', '/diasorok', '🎞️', 'Diasorok', 'A tanórák diái.'],
  ['tanulok', '/folyamatok', '🕰️', 'Nagy ívek', 'Államformák, társadalom, gazdaság és mindennapi élet az ókortól napjainkig, egyetemes és magyar sávval.', 'tortenelem'],
  ['tanulok', '/fogalomfejto', '💡', 'Fogalomfejtő', 'Izmusok, államformák, hatalmi ágak, gazdasági és társadalmi fogalmak érthetően, helyzetekkel.', 'tortenelem'],
  ['tanulok', '/forrasok', '📜', 'Forrásgyűjtemény', 'Képi és szöveges források elemzéssel.', 'tortenelem'],
  ['tanulok', '/abratar', '📊', 'Ábratár', 'Diagramok, ábrák értelmezése.', 'foldrajz'],
  ['tanulok', '/modellek', '🧪', 'Labor', 'Modellek, terepasztal, animációk.', 'foldrajz'],
  ['tanulok', '/foldgomb', '🌍', 'Földgömb', 'Történelmi és földrajzi térképek a földgömbön.'],
  ['gyakorlok', '/tanulasi-ut', '🧭', 'Tanulási út', 'Szintfelmérés, heti terv, hibák ismétlése, próbaérettségi és napi széria.', null, null, true],
  ['erettsegi', '/felkeszito', '📅', 'Érettségi felkészítő', 'Heti és napi beosztás az írásbeliig történelemből és földrajzból, a hivatalos követelményekkel, tankönyvi leckékkel és atlasszal.', null, null, true],
  ['erettsegi', '/szobeli', '🎓', 'Szóbeli tételek', 'Tételkártya, 12 perces felelet felolvasva, Cornell-jegyzet, „Mondd el!”.', null, 'szobeli', true],
  ['erettsegi', '/erettsegi-feladatok', '✍️', 'Érettségi feladatok', 'Az OH közép- és emelt szintű feladatai témakörönként, megoldással.', 'tortenelem', null, true],
  ['gyakorlok', '/erettsegi-feladatok/topografia', '📍', 'Topográfia (történelem)', 'Hol van? Mi ez a hely? – térképes gyakorlás.', 'tortenelem'],
  ['gyakorlok', '/topografia', '🗺️', 'Topográfia (földrajz)', 'Térképes gyakorlás földrajzból.', 'foldrajz'],
  ['gyakorlok', '/feladatok', '🧩', 'Feladatok, kvízek', 'A tanár által kiadott feladatok és kvízek.'],
  ['erettsegi', '/esszemuhely', '🖋️', 'Esszéműhely', 'Esszék, kifejtős feladatok szempontokkal.', 'tortenelem'],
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
  ['/erettsegi', '🎓', 'Érettségi'],
  ['/jatek', '🎮', 'Játékok'],
];

export function useVisibleFeatures() {
  const has = useFeatures();
  const ok = useAllowed();
  const [subj] = useSubject();
  return FEATURES.filter(([, , , , , s, f]) => (!f || has(f)) && (!s || (ok.includes(s) && s === subj)));
}

// a játékok képe: a saját ikon, ahol még nincs, ott a funkció jele látszik
const KEPEK = { ...Object.fromEntries(Object.entries(GAMES).map(([to, [num, , , , ikon]]) => [to, ikon || (num ? `jatek-ikon/${num}.webp` : '')])), '/hosproba': './assets/korter/hosproba/proba.webp' };
const FAJTAK = HUB_SOROK.jatek.filter(([c]) => c !== 'Tanóra');

// a Gyakorlok, az Érettségi és a Játékok oldal (src/diak). A tanórai módok (/osztalymod, /varfoglalo/osztaly) a Játékok oldal alján vannak.
export default function Hub({ door }) {
  const list = useVisibleFeatures().filter((f) => f[0] === door);
  if (door === 'erettsegi') return <ErettsegiOldal />;
  if (door === 'gyakorlok') return <GyakorlokOldal />;
  return <Jatekter cim="Játékok" list={list} kepek={KEPEK} fajtak={FAJTAK} />;
}
