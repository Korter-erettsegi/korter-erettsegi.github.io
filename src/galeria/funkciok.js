// A nyitóoldali galéria tartalma: 15 tabló négy szárnyban, a KorTér saját funkcióiból (lásd pages/Hub.jsx FEATURES).
// A falon és az ablakban a tablók: public/assets/galeria/tablo/*.webp (1280 × 720).
// Itt írható át minden szöveg. Az ut belépés után nyílik meg (a vendéget a belépéshez visszük, utána oda).
export const SZARNYAK = [
  ['Tanulás', 'Leckék, könyv, fogalmak'],
  ['Térkép és földrajz', 'Hol történt? Hol van?'],
  ['Érettségi', 'Közép- és emelt szintre'],
  ['Játék', 'Egyedül vagy az osztállyal'],
];
const SZOBELI = 'A tanár kapcsolja be az osztálynak';
// [tabló, szárny, cím, egy sor, mit tud, év közben, érettségihez, jelölés, útvonal, mintafeladat]
const TABLOK = [
  ['01-leckek', 0, 'Leckék időrendben', 'Egyetemes és magyar sáv', ['A tananyag fejezetenként', 'Vázlat, gondolattérkép, Cornell-jegyzet', 'Kártyák az ismétléshez'], 'Az órai anyag átnézése, hiányzás pótlása.', 'A teljes anyag időrendben, közép- és emelt szinten.', '', '/tanulas', 'Válassz egy leckét, és foglald össze két mondatban a lényegét!'],
  ['02-konyv', 0, 'Könyv', 'Lapozható és nyomtatható', ['Cornell-jegyzettel', 'Atlaszoldalakkal', 'Érettségi feladatokkal'], 'Dolgozat előtti ismétlés egy helyen.', 'Fejezetenként feladatok az érettségi mintájára.', '', '/konyv', 'Lapozz egy fejezetet, és keresd meg hozzá az atlaszoldalt!'],
  ['03-fogalomtar', 0, 'Fogalomtár', 'Az érettségi lexikája', ['Fogalmak, évszámok, személyek, helyek', 'Magyarázattal', 'Ami halványul, azt ismételd át'], 'Amikor egy órai fogalom nem állt össze.', 'A követelmények fogalmai egy helyen.', '', '/kovetelmenyek', 'Magyarázd meg saját szavaiddal egy fogalom jelentését, majd ellenőrizd!'],
  ['04-csarnokok', 0, 'Korszakok csarnokai', 'Magyar és egyetemes termek', ['Időutazó séta 3D-ben', 'Tárgyak és témák termenként', 'Korabeli fotók (Fortepan)'], 'Új korszak kezdésekor, ráhangolódásnak.', 'A lexika felidézése képekhez kötve.', '', '/csarnokok', 'Válassz egy termet, és keress három tárgyat, amely a korszak életmódjára utal!'],
  ['05-nagy-ivek', 0, 'Nagy ívek', 'Az ókortól napjainkig', ['Államformák, társadalom', 'Gazdaság és mindennapi élet', 'Egyetemes és magyar sáv'], 'Korszakokon átívelő összefüggések.', 'Hosszmetszetek a kifejtős feladatokhoz.', '', '/folyamatok', 'Hogyan változott az államforma egy választott ország történetében?'],
  ['06-foldgomb', 1, 'Földgömb', 'Történelmi és földrajzi térképek', ['Térképek a földgömbön', 'Történelem és földrajz', 'Forgatható, nagyítható'], 'Egy lecke helyszíneinek megértése.', 'Térben is el tudod helyezni az eseményeket.', '', '/foldgomb', 'Keresd meg a földgömbön a leckéd egyik helyszínét!'],
  ['07-topografia', 1, 'Topográfia', 'Hol van? Mi ez a hely?', ['Történelmi helyszínek térképen', 'Földrajzi topográfia', 'Térképes gyakorlás'], 'Témazáró előtti gyors térképes ismétlés.', 'Az érettségi topográfiai követelményei.', '', '/erettsegi-feladatok/topografia', 'Nevezz meg három helyszínt egy korszakból, és mutasd meg őket a térképen!'],
  ['08-labor', 1, 'Labor', 'Földrajz modellekkel', ['Modellek', 'Terepasztal', 'Animációk'], 'Nehezebb földrajzi folyamatok szemléltetése.', 'A folyamatok megértése a feladatokhoz.', '', '/modellek', 'Melyik földrajzi folyamatot értenéd meg könnyebben egy modellen?'],
  ['09-tanulasi-ut', 2, 'Tanulási út', 'Szintfelmérőtől a próbaérettségiig', ['Szintfelmérés és heti terv', 'A hibák ismétlése', 'Próbaérettségi és napi széria'], 'Rendszeres tanulás a saját tempódban.', 'A vizsgáig vezető terv lépésről lépésre.', '', '/tanulasi-ut', 'Tervezz egy rövid ismétlést: 10 perc tananyag, 5 perc felidézés, 5 perc ellenőrzés.'],
  ['10-erettsegi-feladatok', 2, 'Érettségi feladatok', 'Az OH feladatai témakörönként', ['Közép- és emelt szint', 'Témakörönként', 'Megoldással'], 'Gyakorlás a témazáró előtt.', 'A valódi érettségi feladatok típusai.', '', '/erettsegi-feladatok', 'Oldj meg egy feladatot, és vesd össze a megoldással!'],
  ['11-szobeli', 2, 'Szóbeli tételek', 'Tételkártyától a feleletig', ['Tételkártya', '12 perces felelet felolvasva', 'Cornell-jegyzet és „Mondd el!”'], 'Szóbeli felelethez is jó minta a felépítése.', 'Felkészülés a szóbeli vizsgára.', SZOBELI, '/szobeli', 'Gyakorold a bevezetést: helyezd el a választott témát térben és időben!'],
  ['12-esszemuhely', 2, 'Esszéműhely', 'Kifejtős feladatok szempontokkal', ['Esszék és kifejtős feladatok', 'Szempontok a javításhoz', 'Forráselemzés'], 'Megtanulsz összefüggő választ írni a dolgozatban is.', 'A szöveges feladatok felépítése.', '', '/esszemuhely', 'Fogalmazz meg egy ok-okozati mondatot egy általad választott eseményről!'],
  ['13-korhos', 3, 'KorHős', 'A hősöd a tanulásodból erősödik', ['Minden jó válasszal arany és tapasztalat', 'Szintlépéskor új képesség', 'Trónra fel!: vár a megszerzett aranyból'], 'Kedvet ad a napi gyakorláshoz.', 'A rendszeres ismétlés jutalma.', '', '/hos', 'Mennyi jó válasz kell ma ahhoz, hogy a hősöd szintet lépjen?'],
  ['14-tatarok', 3, 'Jönnek a tatárok!', 'Te vagy a király', ['Három perced van megmenteni az országot', 'Döntések és következmények', 'Egyedül vagy az osztállyal'], 'Egy óra anyaga pár perces játékban.', 'A tatárjárás okai és következményei élményből.', '', '/tatar', 'Milyen szerepe volt a várépítésnek az 1242 utáni újjáépítésben?'],
  ['15-hosproba', 3, 'A nagy hőspróba', 'Az időkapuk őre', ['10 kérdéses szakaszok, életek', '80/90/100%-os cél', 'Az egész érettségi lexikonon át'], 'Egy korszak lezárásakor játékos ismétlés.', 'Több alkalommal folytatható nagy ismétlés.', '', '/hosproba', 'Idézz fel három fontos történelmi személyt különböző korszakokból!'],
];
export const FUNKCIOK = TABLOK.map(([id, szarny, cim, alcim, tud, evkozben, erettsegihez, jel, ut, feladat], i) => {
  const kep = `./assets/galeria/tablo/${id}.webp`;
  return { cim, alcim, tud, evkozben, erettsegihez, jel, ut, i, szarny, feladat, kep, kepernyo: kep };
});
// minden szárny első tablója (a szárnygombokhoz)
export const ELSO = SZARNYAK.map((_, k) => FUNKCIOK.findIndex((f) => f.szarny === k));

export const KINEK = [
  ['Történelem és földrajz', 'Két tantárgy egy helyen, leckékkel, térképekkel és gyakorlással.'],
  ['Dolgozat előtt', 'Jegyzet, fogalmak és gyors gyakorlás arról a korszakról, amelyik éppen soron van.'],
  ['Érettségire készülve', 'Tanulási út, érettségi feladatok, esszék és szóbeli tételek közép- és emelt szintre.'],
];
