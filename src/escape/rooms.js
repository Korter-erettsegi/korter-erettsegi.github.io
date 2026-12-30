// Szabadulószoba – beépített mintaszoba (1848. március 15.) és korszakonkénti háttérképek.
// Egy szoba adatai: történet, háttérkép, tárgyak (kattintható helyek), feladatok, megoldások, segítségek, feloldási feltételek.
// A tárgyak szerepe: 'alap' (bizonyíték), 'lada' (összetett zárófeladat), 'ajto' (kijárat).
// Feladattípusok: order (időrend), choice (egy jó válasz), multi (több jó válasz), match (párosítás), sort (csoportosítás), reconstruct (széttépett irat), truefalse (igaz/hamis), code (beírt megfejtés).

export const ROOM_IMAGES = [
  ['szobak/nyomda.jpg', 'Pesti nyomda, 1848'], ['szobak/oskor.jpg', 'Őskori kunyhó'], ['szobak/egyiptom.jpg', 'Ókori Kelet / Egyiptom'], ['szobak/kozepkor.jpg', 'Középkori kolostor'],
  ['szobak/felfedezesek.jpg', 'Felfedezések kora'], ['szobak/felvilagosodas.jpg', '18–19. századi szalon'], ['szobak/vilaghaboruk.jpg', 'Világháborúk kora'],
  ['szobak/jelen.jpg', 'Jelenkor'], ['szobak/aztek.jpg', 'Azték'], ['szobak/maja.jpg', 'Maja'], ['szobak/inka.jpg', 'Inka'], ['szobak/jovo.jpg', 'Jövő'],
];
export const ERA_IMAGE = {
  '1. Az ókor': 'szobak/egyiptom.jpg', '2. A középkor': 'szobak/kozepkor.jpg', '3. A kora újkor': 'szobak/felfedezesek.jpg',
  '4. Az újkor': 'szobak/felvilagosodas.jpg', '5. A világháborúk kora': 'szobak/vilaghaboruk.jpg', '6. A hidegháború kora': 'szobak/jelen.jpg', '7. A jelenkor': 'szobak/jelen.jpg',
};
// alapértelmezett tárgyhelyek (százalékban), ha a szobához nincs kijelölés
export const DEFAULT_SPOTS = [[30, 48], [48, 58], [62, 30], [76, 62], [86, 24], [15, 76], [94, 46]];

export const ROLES = [
  ['Krónikás', 'időrend és évszámok'], ['Térképész', 'földrajzi helyszínek'], ['Levéltáros', 'történelmi források'],
  ['Szerkesztő', 'összefüggések és következtetések'], ['Nyomozó', 'ellentmondások és hibák keresése'],
];

export const ROOM_1848 = {
  id: 'minta-1848',
  title: 'Az utolsó levonat',
  era: '4. Az újkor',
  place: 'Pest, 1848. március 15., este',
  bg: 'szobak/nyomda.jpg',
  minutes: 25,
  intro: 'Pest, 1848. március 15., este. A nyomdában dolgoztok, odakint esik az eső, a téren még áll a tömeg. A futár már az ajtó előtt várakozik, ám valaki összekeverte az esti hírlap szövegét. A szerkesztő eltűnt, az ajtó bezárult, a kulcs pedig egy lezárt ládában van. Rekonstruáljátok a nap eseményeit, javítsátok ki a hamis állításokat, nyissátok ki a ládát, és jussatok ki, mielőtt a futár elmegy!',
  objects: [
    {
      id: 'naplo', icon: '📖', name: 'A szerkesztő naplója', role: 'alap', skill: 'Kronológia', x: 9, y: 65, w: 22, h: 18, clue: 'S', requires: [],
      task: { type: 'order', prompt: 'A napló lapjai kihullottak. Rakd időrendbe március 15. eseményeit!', items: [
        'A márciusi ifjak reggel a Pilvax kávéházban gyülekeznek.',
        'Az egyetemi ifjúság előtt felolvassák a 12 pontot és elszavalják a Nemzeti dalt.',
        'A Landerer és Heckenast nyomdában cenzori engedély nélkül kinyomtatják a 12 pontot és a Nemzeti dalt.',
        'Délután nagygyűlés a Nemzeti Múzeum előtt.',
        'A tömeg átvonul Budára, a Helytartótanács eltörli a cenzúrát, Táncsics Mihályt kiszabadítják.',
      ] },
      hints: ['A nap egy kávéházban kezdődött, és Budán zárult.', 'A nyomtatás a felolvasás után, de a múzeumi nagygyűlés előtt történt.', 'Az első lap: Pilvax kávéház. Az utolsó: Helytartótanács, Táncsics kiszabadítása.'],
      explain: 'A márciusi ifjak a Pilvaxból indultak az egyetemekre, majd a nyomdába; délután a Múzeumnál, végül Budán, a Helytartótanácsnál értek célt.',
    },
    {
      id: 'ablak', icon: '🗺️', name: 'A falitérkép – Pest-Buda', role: 'alap', skill: 'Térbeli tájékozódás', x: 0, y: 2, w: 21, h: 44, clue: 'A', requires: [],
      task: { type: 'match', prompt: 'A falitérképen a szerkesztő bejelölte a nap helyszíneit. Melyik helyszínen mi történt március 15-én? Párosítsd!', pairs: [
        ['Pilvax kávéház', 'a márciusi ifjak gyülekezőhelye'],
        ['Landerer és Heckenast nyomda', 'a 12 pont és a Nemzeti dal cenzúra nélküli kinyomtatása'],
        ['Nemzeti Múzeum', 'a délutáni nagygyűlés'],
        ['Helytartótanács (Buda)', 'a cenzúra eltörlése, Táncsics kiszabadítása'],
        ['Nemzeti Színház', 'az esti ünnepi Bánk bán-előadás'],
      ] },
      hints: ['A színházban este előadást tartottak, nem gyűlést.', 'A Helytartótanács Budán volt: ott döntöttek a cenzúráról.', 'A nyomda neve két nyomdász nevét őrzi; ott született meg az első szabad nyomtatvány.'],
      explain: 'Az események Pest és Buda több pontján zajlottak: kávéház → egyetem → nyomda → Múzeum → városháza → Helytartótanács, este a Nemzeti Színház.',
    },
    {
      id: 'irat', icon: '📜', name: 'A száradó levonatok', role: 'alap', skill: 'Forráselemzés', x: 48, y: 12, w: 17, h: 15, clue: 'J', requires: ['naplo'],
      task: { type: 'sort', prompt: '„Mit kíván a magyar nemzet. Legyen béke, szabadság és egyetértés.” A kötélen száradó levonatok közé oda nem illő lapok keveredtek. Válogasd szét: mi szerepel valóban a 12 pontban, és mi nem?', groups: ['A 12 pont követelése', 'Nem szerepel a 12 pontban'], items: [
        { s: 'Kívánjuk a sajtó szabadságát, censura eltörlését.', g: 0 },
        { s: 'Felelős minisztériumot Buda-Pesten.', g: 0 },
        { s: 'Nemzeti őrsereg.', g: 0 },
        { s: 'Közös teherviselés.', g: 0 },
        { s: 'Magyarország teljes elszakadását a Habsburg-háztól.', g: 1 },
        { s: 'A köztársaság azonnali kikiáltását.', g: 1 },
        { s: 'A nemzetiségek területi önkormányzatát.', g: 1 },
        { s: 'Általános választójogot a nők számára is.', g: 1 },
      ] },
      hints: ['A 12 pont reformokat követelt, nem a dinasztia megdöntését.', 'A függetlenség kimondására csak 1849 tavaszán került sor.', 'A 12 pontban szerepel: sajtószabadság, felelős minisztérium, nemzetőrség, közteherviselés. A másik négy nem.'],
      explain: 'A 12 pont polgári átalakulást és alkotmányos önállóságot követelt a Habsburg-birodalmon belül (sajtószabadság, felelős kormány, közteherviselés, nemzetőrség, unió Erdéllyel stb.).',
    },
    {
      id: 'ora', icon: '⚙️', name: 'A sajtógép', role: 'alap', skill: 'Történelmi gondolkodás', x: 37, y: 30, w: 23, h: 42, clue: 'T', requires: [],
      task: { type: 'match', prompt: 'A sajtógép mellett a következő hetek jegyzetei. Mi lett a következménye? Párosítsd az eseményt a következményével!', pairs: [
        ['A cenzúra eltörlése', 'sorra jelennek meg az új, szabad lapok'],
        ['Az áprilisi törvények szentesítése', 'jobbágyfelszabadítás és felelős kormány'],
        ['Batthyány Lajos kinevezése', 'megalakul az első felelős magyar kormány'],
        ['A nemzetőrség felállítása', 'polgári fegyveres testület védi a rendet'],
      ] },
      hints: ['Gondold végig: kié volt a kormányfői szerep 1848 tavaszán?', 'Az áprilisi törvényeket 1848. április 11-én szentesítették.', 'Batthyány → kormány; áprilisi törvények → jobbágyfelszabadítás.'],
      explain: 'A pesti forradalom után a pozsonyi országgyűlés elfogadta az áprilisi törvényeket; Batthyány Lajos vezetésével megalakult az első felelős magyar kormány.',
    },
    {
      id: 'level', icon: '✉️', name: 'A pecsétes levél', role: 'alap', skill: 'Forráskritika', x: 70, y: 79, w: 19, h: 12, clue: 'Ó', requires: ['ablak'],
      task: { type: 'truefalse', prompt: 'Egy névtelen levél „híreket” közöl. Melyik állítás igaz, melyik hamis?', items: [
        { s: 'A Nemzeti dalt és a 12 pontot cenzori engedély nélkül nyomtatták ki.', t: true },
        { s: 'Március 15-én Kossuth Lajos szavalta el a Nemzeti dalt Pesten.', t: false },
        { s: 'Táncsics Mihályt ezen a napon kiszabadították a börtönből.', t: true },
        { s: 'A pesti forradalom vértelenül zajlott le.', t: true },
        { s: 'Március 15-én kimondták Magyarország függetlenségét.', t: false },
      ] },
      hints: ['Kossuth ekkor Pozsonyban, illetve Bécsben járt az országgyűlési küldöttséggel.', 'A Függetlenségi nyilatkozat 1849. április 14-én született.', 'Két állítás hamis: Kossuth szavalata és a függetlenség kimondása.'],
      explain: 'A Nemzeti dalt Petőfi Sándor szavalta. A függetlenséget csak 1849. április 14-én, Debrecenben mondták ki. A pesti forradalom vértelen volt.',
    },
    {
      id: 'lada', icon: '🧰', name: 'A lezárt láda', role: 'lada', skill: 'Komplex problémamegoldás', x: 76, y: 56, w: 22, h: 24, clue: '', requires: ['naplo', 'ablak', 'irat', 'ora', 'level'],
      task: { type: 'code', prompt: 'A lakat öt betűt vár. A bizonyítékokból kapott betűkből rakd ki a 12 pont első követelésének kulcsszavát: „Kívánjuk a … szabadságát, censura eltörlését.”', answers: ['sajtó', 'sajto'] },
      hints: ['A betűk: S, A, J, T, Ó.', 'Arról van szó, amit aznap a nyomdában először gyakoroltak.', 'A megfejtés: SAJTÓ.'],
      explain: 'Az első követelés a sajtószabadság volt – és a márciusi ifjak ezt még aznap ki is vívták a nyomdában.',
    },
    {
      id: 'ajto', icon: '🚪', name: 'A nyomda ajtaja', role: 'ajto', skill: 'Szintézis', x: 70.5, y: 22, w: 9.5, h: 38, clue: '', requires: ['lada'],
      task: { type: 'choice', prompt: 'A kulcs a zárban. A futár utolsó kérdése: miért tekintjük március 15-ét a magyar sajtószabadság napjának?', options: [
        'Mert a 12 pontot és a Nemzeti dalt cenzúra nélkül nyomtatták ki: ez volt az első szabad magyar nyomtatvány.',
        'Mert ezen a napon jelent meg az első magyar napilap.',
        'Mert március 15-én léptek hatályba az áprilisi törvények.',
        'Mert Kossuth Lajos ezen a napon indította el a Pesti Hírlapot.',
      ], answer: 0 },
      hints: ['A Pesti Hírlap már 1841-ben megindult.', 'Az áprilisi törvények áprilisban születtek.', 'A nyomdai esemény a kulcs: engedély nélküli nyomtatás.'],
      explain: 'A Landerer és Heckenast nyomdában a 12 pontot és a Nemzeti dalt a cenzor engedélye nélkül nyomtatták ki – a sajtószabadságot a forradalmárok maguk vívták ki.',
    },
  ],
  debrief: 'Beszéljétek meg: Miért éppen a nyomda volt a forradalom kulcshelyszíne? Mi volt a 12 pont legfontosabb célja? Mi történt március 15. után, és hogyan jutott el a forradalom az áprilisi törvényekig?',
  exit: [
    { q: 'Ki szavalta el a Nemzeti dalt március 15-én?', o: ['Petőfi Sándor', 'Kossuth Lajos', 'Vasvári Pál', 'Jókai Mór'], a: 0 },
    { q: 'Hol nyomtatták ki cenzúra nélkül a 12 pontot?', o: ['Landerer és Heckenast nyomdájában', 'a Nemzeti Múzeumban', 'a Pilvax kávéházban', 'a Helytartótanácsnál'], a: 0 },
    { q: 'Mikor szentesítették az áprilisi törvényeket?', o: ['1848. április 11.', '1848. március 15.', '1849. április 14.', '1847. november 11.'], a: 0 },
  ],
};
