// Súgó: minden mód rövid leírása és használati ötletek (diákoknak és tanárnak).
// subj: 'tortenelem' | 'foldrajz' | undefined (mindkettő); teacher: csak a tanár látja.
export const HELP_GROUPS = [
  ['tanulas', '📚 Tanulás'],
  ['gyakorlas', '🎮 Gyakorlás és játék'],
  ['labor', '🔬 Földrajz: térképek és Labor'],
  ['kozosseg', '✉️ Kapcsolat'],
  ['tanar', '🎓 Tanári eszközök'],
];

export const HELP = [
  { g: 'tanulas', to: '/tanulas', icon: '🧭', name: 'Tanulás', d: 'A tananyagok fejezetei – történelemből idővonalon (egyetemes és magyar sáv), földrajzból témakörönként. Egy fejezetre kattintva a Mentor vázlatot, fogalmakat, évszámokat, személyeket, ok-okozati láncot és lépésről lépésre haladó magyarázatot ad.',
    tips: ['Ismétléskor kezdd a Vázlat füllel, aztán a „Lépésről lépésre” résszel ellenőrizd magad.', 'A pipa (✓) mutatja, mely fejezeteket dolgoztad már fel – dolgozatírás előtt nézd meg, mi maradt ki.', 'A Kérdezz fülön a fejezettel kapcsolatban bármit megkérdezhetsz a Mentortól.'] },
  { g: 'tanulas', to: '/tananyagok', icon: '📂', name: 'Tananyagok', d: 'Az összes feltöltött anyag mappákban: összefoglalók, magyarázó lapok, illusztrált tanulólapok, feladatlapok, diasorok és érettségi tételek. A PDF-ek a böngészőben is megnyílnak, teljes képernyőn is.',
    tips: ['Keress rá egy szóra a keresőben (pl. „reformkor”, „1848”). Mindig a kiválasztott tantárgyban keres.', 'Telefonon a ⛶ Teljes képernyő gombbal kényelmesebb olvasni.'] },
  { g: 'tanulas', to: '/diasorok', icon: '🎞️', name: 'Diasorok', d: 'Az órai bemutatók korszakonként és témánként – megnézheted vagy letöltheted őket.', tips: ['Ha hiányoztál, a diasorból pótolhatod az órát.', 'Szóbeli előtt lapozd végig a témához tartozó diasort.'] },
  { g: 'tanulas', to: '/forrasok', icon: '📜', subj: 'tortenelem', name: 'Források', d: 'Korábbi érettségik és órai források (szöveg, kép, térkép, diagram) kérdésekkel. Az MI a javítókulcs alapján pontoz és visszajelez.',
    tips: ['Szűrj korszakra az idővonalon, és oldj meg egyszerre 3–4 forrást ugyanabból a korból.', 'A rossz válasznál olvasd el a visszajelzést – abból tanulsz a legtöbbet.'] },
  { g: 'tanulas', to: '/kovetelmenyek', icon: '📖', name: 'Fogalomtár', d: 'A történelem- és földrajzérettségi követelmények fogalmai, évszámai, személyei és topográfiai nevei rövid magyarázattal, közép- és emelt szint szerint.',
    tips: ['A „🦉 Magyarázd el” gombbal a Mentor bővebben elmagyarázza a fogalmat.', 'A 🎬 Animáció gomb a fogalomhoz tartozó animációkra visz (földrajz).', 'Dolgozat előtt szűrj a témakörre, és takard le a magyarázatot: tudod-e fejből?'] },
  { g: 'tanulas', to: '/esszemuhely', icon: '✍️', subj: 'tortenelem', name: 'Esszék', d: 'Történelem esszéfeladatok közép- és emelt szinten, forrással, szószedettel, javítókulccsal és mintaesszével. Írhatsz szószedettel vagy vizsgakörülmények között, időmérővel.',
    tips: ['Először szószedettel gyakorolj, később időre, segítség nélkül.', 'Írás után vesd össze a sajátodat a mintaesszével és a javítókulccsal.'] },
  { g: 'tanulas', to: '/szobeli', icon: '🎓', name: 'Szóbeli', d: 'A szóbeli érettségi tételei a 12 perces feleletút mentén. Hangosan elmondhatod, a Mentor megmondja, mi maradt ki; a végén húzhatsz tételt, mint a vizsgán.',
    tips: ['Naponta egy tétel: olvasd el, mondd el hangosan, és nézd meg, mi maradt ki.', 'A vizsga előtti héten használd a Tételhúzást – ugyanúgy, mint élesben.'] },
  { g: 'tanulas', to: '/foldgomb', icon: '🌍', subj: 'tortenelem', name: 'Földgömb (történelem)', d: 'Domborzati térkép idősávval: húzd az időt, és megnézheted, hol és mikor történt, ami a történelemérettségihez kell.',
    tips: ['Egy korszak ismétlésekor görgesd végig az idősávot, és figyeld a helyszíneket.', 'Kivetítve teljes képernyőn órai szemléltetésre is jó.'] },

  { g: 'gyakorlas', to: '/feladatok', icon: '📝', name: 'Feladatok', d: 'A tanártól kapott kvízek, tesztek és gyakorló feladatok. Itt oldod meg őket, és itt látod az eredményed.', tips: ['A határidős feladatokat oldd meg előbb.', 'A rossz válaszokat nézd meg a végén – legközelebb már tudni fogod.'] },
  { g: 'gyakorlas', to: '/hos', icon: '🦸', name: 'Hősöm', d: 'A hősöd a megoldott feladatokból él: aranyat gyűjt, szintet lép – de ha napokig nem gyakorolsz, megéhezik és elgyengül.', tips: ['Napi 10 perc gyakorlás elég, hogy a hősöd erős maradjon.', 'Az aranyat a Birodalomban építkezésre költheted.'] },
  { g: 'gyakorlas', to: '/toronyostrom', icon: '🏰', name: 'Toronyostrom', d: 'Ostromold meg a 15 emeletes tornyot: minden emeleten egyre nehezebb kérdés vár a választott tananyagból. Az 5. és a 10. emelet megerősített őrhely.',
    tips: ['Válaszd ki az aktuális témakört – így pont azt gyakorolod, amiből dolgozat lesz.', 'A segítségeket (felező, közönség) a nehéz emeletekre tartogasd.'] },
  { g: 'gyakorlas', to: '/birodalom', icon: '🏛️', name: 'Birodalom', d: 'A hősöddel birodalmat alapítasz egy folyóparti faluból; ahogy tanulsz, korszakról korszakra fejlődik egészen a jelenkorig.', tips: ['Minden építmény egy korszak jellemzőjét mutatja – nézd meg, mi az!', 'Hasonlítsd össze a birodalmadat az osztálytársaidéval.'] },
  { g: 'gyakorlas', to: '/arena', icon: '⚔️', name: 'Térkép-aréna', d: 'Foglald el a Kárpát-medencét! Helyes válasszal a mező a tiéd, az ellenfél mezőjét is elfoglalhatod. A győztes elviszi a tétet.', tips: ['Párban vagy kis csoportban a legizgalmasabb.', 'Óra végén 10 perces ismétlő játéknak is jó.'] },
  { g: 'gyakorlas', to: '/porgeto', icon: '🎡', name: 'Pörgető', d: 'Pörgesd meg a kereket, és válaszolj a kidobott évszámra, fogalomra, személyre vagy topográfiai névre! A gyors válasz több pontot ér.', tips: ['Billentyűzettel az 1–4 gombokkal gyorsabb.', 'Buszon, sorban állás közben is lepöröghetsz egy kört.'] },

  { g: 'labor', to: '/topografia', icon: '🗺️', subj: 'foldrajz', name: 'Topográfia', d: 'A középszintű topográfiai névanyag térségenként: hol van, mi köthető hozzá, és gyakorlás térképen. Az atlasz oldalai is itt lapozhatók (forgatható, teljes képernyős).',
    tips: ['Az „Önellenőrzés: 10 véletlen név” gombbal gyorsan felmérheted magad.', 'Egy térséget egyszerre tanulj: előbb nézd meg az atlaszban, aztán gyakorold.'] },
  { g: 'labor', to: '/abratar', icon: '🖼️', subj: 'foldrajz', name: 'Ábratár', d: 'A tananyagok és az érettségi feladatsorok ábrái, térképei és képei egy helyen, nagyíthatóan.', tips: ['Ábraelemzés előtt keress rá a témára, és nézd meg a hasonló ábrákat.', 'Órán teljes képernyőn kivetíthető.'] },
  { g: 'labor', to: '/foldtortenet', icon: '🌋', subj: 'foldrajz', name: 'Földtörténeti földgömb', d: 'Így nézett ki a Föld az egyes korokban: kontinensek, lemezmozgások, eljegesedés, forró pontok és vulkánok – és hol volt akkor a mai Magyarország.',
    tips: ['Indítsd el a „Lemezmozgás 540 M → ma” animációt, és figyeld a Pangea szétesését.', 'Kapcsold be a vulkánok réteget, és nézd meg: hol vannak a lemezhatárokon?'] },
  { g: 'labor', to: '/modellek', icon: '🔬', subj: 'foldrajz', name: 'Labor – Modellek', d: 'Interaktív modellek a Föld kozmikus környezetéhez és a légkörhöz: Naprendszer, a Föld mozgásai, fogyatkozások, tengerjárás, szél, frontok, csapadék, éghajlat.',
    tips: ['Állítsd be a saját születésnapod dátumát a „Föld mozgásai” modellben: milyen magasan delelt a Nap?', 'A csapadék-modellben próbáld ki: mekkora hegy kell, hogy felhő képződjön?'] },
  { g: 'labor', to: '/terepasztal', icon: '⛰️', subj: 'foldrajz', name: 'Labor – Terepasztal', d: 'A felszínformáló folyamatok terepasztalai: hegységképződés, a folyók és a szél munkája, aprózódás, fagyaprózódás.', tips: ['Húzd lassan az idő csúszkát, és figyeld, mi változik lépésről lépésre.', 'Hasonlítsd össze a gyűrődést és a rögösödést: miben más?'] },
  { g: 'labor', to: '/animaciok', icon: '🎬', subj: 'foldrajz', name: 'Labor – Animációk', d: 'Természetföldrajzi animációk és szimulációk az internetről (NASA, NOAA, Wikimedia, PhET), a fogalomtár fogalmaihoz kötve.', tips: ['A „Fogalmak szerint” nézetben egy fogalomhoz megtalálod az összes animációt.', 'A PhET-szimulációkban magad is kísérletezhetsz.'] },

  { g: 'kozosseg', icon: '🦉', name: 'Mentor', d: 'Az MI-tanársegéd számítógépen a jobb alsó sarokban, telefonon a fejlécben: bármit megkérdezhetsz tőle a tananyaggal kapcsolatban, elmagyarázza és kikérdez.', tips: ['Kérd így: „Kérdezz ki 5 kérdéssel a reformkorból!”', 'Ha nem érted a magyarázatot, kérd egyszerűbben, példával.'] },
  { g: 'kozosseg', icon: '✉️', name: 'Üzenőfal', d: 'Tanári közlemények, az osztályod fala és üzenet a tanárnak. A tanár minden üzenetet lát.', tips: ['Ha elakadtál egy feladatban, kérdezd meg az osztálytársaidat az osztályfalon.', 'A „Közlemények” fülön hozzá is szólhatsz a tanár üzeneteihez.', 'Az „Írok a tanárnak” fülön írt üzenetet az osztálytársaid nem látják.'] },
  { g: 'kozosseg', icon: '⭐', name: 'Értékelés, javaslat, hibajelentés', d: 'Értékeld a KorTért, írj ötletet, vagy jelezd, ha valami nem működik. A tanár válaszol rá.', tips: ['Hibajelentésnél írd le, mit csináltál, mi történt, és mit vártál volna.'] },
  { g: 'kozosseg', icon: '📲', name: 'Telepítés', d: 'A KorTér alkalmazásként is telepíthető telefonra és számítógépre – saját ikonnal indul. A 📲 gomb megmutatja a lépéseket a te böngésződre.', tips: ['Messengerből előbb nyisd meg a linket a böngésződben.'] },

  { g: 'tanar', teacher: true, to: '/tanar', icon: '🗂️', name: 'Tanári felület – anyagok', d: 'Tananyagok feltöltése, mappázása, közzététele; a Mentor ezekből dolgozik.', tips: ['Feltöltés után nézd át a feldolgozott fejezeteket a Tanulás oldalon.'] },
  { g: 'tanar', teacher: true, to: '/tanar/kvizek', icon: '❓', name: 'Kvízek', d: 'Kvíz készítése tananyagból MI-vel; indíthatod élő játékként, kiadhatod tesztként vagy gyakorlásra.', tips: ['Óra eleji 5 perces élő kvíz: gyors ismétlés az előző óráról.'] },
  { g: 'tanar', teacher: true, to: '/vazlat', icon: '📝', name: 'Vázlatok, óraterv', d: 'Tananyag-fejezetből többféle vázlat (plakát, képregény, kártyák, kitöltendő vázlat) és 45 perces óraterv; nyomtatható.', tips: ['A kitöltendő vázlat jó órai munkalapnak; a plakát kivetíthető összefoglaló.'] },
  { g: 'tanar', teacher: true, to: '/tanar/diasor', icon: '🎞️', name: 'Diasor-készítő', d: 'Fejezetből vagy szóbeli tételből PowerPoint-diasor, Canvában szerkeszthető.', tips: ['Készítsd el, majd Canvában igazítsd a saját stílusodhoz.'] },
  { g: 'tanar', teacher: true, to: '/tanar/osztalyok', icon: '🏫', name: 'Osztályok', d: 'Osztályok felvétele, belépési kódok, és osztályonként mit látnak: történelem, földrajz, szóbeli tételsorok, üzenőfal.', tips: ['Új osztálynál először itt állítsd be, mely tantárgyakat lássák.'] },
  { g: 'tanar', teacher: true, to: '/tanar/eredmenyek', icon: '📊', name: 'Eredmények', d: 'A diákok eredményei és aktivitása.', tips: ['Hetente nézd meg, ki nem gyakorolt – egy üzenőfal-üzenet sokat segít.'] },
  { g: 'tanar', teacher: true, to: '/visszajelzes', icon: '⭐', name: 'Visszajelzések', d: 'A diákok értékelései, javaslatai és hibajelentései névvel; válaszolhatsz és állapotot állíthatsz.', tips: ['A hibajelentéseknél az oldal címe és az eszköz adatai is ott vannak.'] },
];
