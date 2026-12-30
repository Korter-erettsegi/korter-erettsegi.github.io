// Birodalom – 12 rövid történelmi szcenárió: négy állomás és egy döntés. sensitive: dokumentáló modul, pont és jutalom nélkül.
export const SCENARIOS = [
 {
  "id": "tatar",
  "title": "A tatárjárás és újjáépítés",
  "date": "1241–1242 és következményei",
  "image": "birodalom/tatar_board.webp",
  "intro": "Hogyan állt talpra az ország a pusztítás után?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Muhi – történelmi emlékhely",
    "art": "epulet/muhi_memorial",
    "desc": "A muhi vereség emléke és a történelmi következmények.",
    "task": {
     "type": "choice",
     "prompt": "Melyik évhez kapcsolódik a muhi csata?",
     "options": [
      "1222",
      "1241",
      "1301"
     ],
     "answer": 1,
     "explain": "A muhi vereség 1241-ben történt. A tatárjárást követően IV. Béla az ország újjászervezésére törekedett."
    }
   },
   {
    "name": "Királyi udvar",
    "art": "epulet/esztergom_1240",
    "desc": "IV. Béla újjáépítő politikája.",
    "task": {
     "type": "match",
     "prompt": "Kapcsold össze az intézkedést annak céljával!",
     "pairs": [
      [
       "Kővárépítés ösztönzése",
       "A királyság védelmének megerősítése"
      ],
      [
       "Betelepítések",
       "Munkaerő és népesség pótlása"
      ],
      [
       "Településfejlesztés",
       "Gazdasági újjászervezés"
      ]
     ],
     "explain": "A tatárjárás után a várépítések és a gazdasági-népességi újjászervezés fontos szerepet kaptak."
    }
   },
   {
    "name": "Elpusztult és újjáépülő falvak",
    "art": "okor_kozepkor/paraszthaz",
    "desc": "A háztartások és gazdaság újjászervezése.",
    "task": {
     "type": "sort",
     "prompt": "Válogasd szét az újjáépítést segítő és akadályozó tényezőket!",
     "groups": [
      "Segíti",
      "Akadályozza"
     ],
     "items": [
      {
       "s": "Földművelés újraindítása",
       "g": 0
      },
      {
       "s": "Települések benépesítése",
       "g": 0
      },
      {
       "s": "Tartós elnéptelenedés",
       "g": 1
      },
      {
       "s": "Ellátási hiány",
       "g": 1
      }
     ],
     "explain": "Az újjáépítés nemcsak katonai, hanem népességi és gazdasági feladat is volt."
    }
   },
   {
    "name": "Kővár és piactér",
    "art": "epulet/visegrad_citadel_1270",
    "desc": "Az ország tartós megerősítése.",
    "task": {
     "type": "order",
     "prompt": "Rendezd időrendbe a mozzanatokat!",
     "items": [
      "IV. Béla trónra lépése",
      "Tatárjárás",
      "Az újjáépítés és várépítések időszaka"
     ],
     "explain": "IV. Béla 1235-től uralkodott, a tatárjárás 1241–1242-ben zajlott, utána következett az újjászervezés."
    }
   }
  ],
  "decision": {
   "title": "Újjáépítési tanács",
   "prompt": "Kevés az erőforrás. Mit helyezel előtérbe?",
   "options": [
    {
     "label": "Gazdasági újraindítás",
     "desc": "A gazdasági alapok erősödnek."
    },
    {
     "label": "Várak és településhálózat",
     "desc": "A közösségi és védelmi infrastruktúra erősödik."
    }
   ],
   "history": "Történeti háttér: IV. Béla politikája többféle intézkedésből állt; az újjáépítés, várépítés és népességpótlás egymást kiegészítette."
  }
 },
 {
  "id": "hunyadi",
  "title": "A Hunyadiak kora",
  "date": "15. század közepe – 1490",
  "image": "birodalom/hunyadi_board.webp",
  "intro": "Hadvezér apa, reneszánsz uralkodó fia: mire épült a hatalmuk?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Nándorfehérvár emlékezete",
    "art": "epulet/nandor_1456",
    "desc": "Hunyadi János és az 1456-os győzelem történelmi jelentősége.",
    "task": {
     "type": "choice",
     "prompt": "Melyik év a nándorfehérvári diadal éve?",
     "options": [
      "1456",
      "1526",
      "1541"
     ],
     "answer": 0,
     "explain": "Az 1456-os győzelem az oszmán terjeszkedéssel szembeni védekezés fontos eseménye."
    }
   },
   {
    "name": "Buda – királyi udvar",
    "art": "epulet/buda_royal_palace",
    "desc": "Mátyás uralkodása és a központosítás.",
    "task": {
     "type": "match",
     "prompt": "Párosítsd a fogalmakat!",
     "pairs": [
      [
       "Rendkívüli hadiadó",
       "Királyi bevételek"
      ],
      [
       "Fekete sereg",
       "Mátyás zsoldoshadserege"
      ],
      [
       "Corvina",
       "Reneszánsz kódex"
      ]
     ],
     "explain": "Mátyás király politikájában az állami bevételek, a hadsereg és a művelődés fontos szerepet kaptak."
    }
   },
   {
    "name": "Visegrád – művelődés",
    "art": "epulet/visegrad_palace_1485",
    "desc": "Reneszánsz udvari kultúra.",
    "task": {
     "type": "choice",
     "prompt": "Mi jellemezte Mátyás udvarának műveltségét?",
     "options": [
      "Humanizmus és reneszánsz",
      "A reformáció tanainak terjesztése",
      "Barokk egyházi művészet"
     ],
     "answer": 0,
     "explain": "Mátyás udvara a magyarországi reneszánsz központja volt. A reformáció és a barokk későbbi."
    }
   },
   {
    "name": "Királyi kincstár",
    "art": "okor_kozepkor/piacter",
    "desc": "Bevételek, államszervezés és korszakhatár.",
    "task": {
     "type": "order",
     "prompt": "Állítsd helyes időrendbe!",
     "items": [
      "Nándorfehérvári diadal",
      "Mátyás királlyá választása",
      "Mátyás halála"
     ],
     "explain": "1456 → 1458 → 1490."
    }
   }
  ],
  "decision": {
   "title": "Királyi gazdálkodás",
   "prompt": "Mire költenél többet?",
   "options": [
    {
     "label": "Művelődés és udvari kultúra",
     "desc": "Növekszik a kulturális befolyás."
    },
    {
     "label": "Kereskedelem és állami bevételek",
     "desc": "Stabilabb gazdasági alapot teremtesz."
    }
   ],
   "history": "A történeti Mátyás politikájában mind az állami bevételek, mind a hadsereg és a reneszánsz kultúra jelentős volt."
  }
 },
 {
  "id": "split",
  "title": "Kettőből három országrész",
  "date": "1526–1541",
  "image": "csarnokok/korauj_magyar.webp",
  "intro": "Hogyan szakadt három részre az ország Mohács után?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Mohács – korszakhatár",
    "art": "epulet/mohacs_memorial",
    "desc": "A mohácsi vereség történeti jelentősége.",
    "task": {
     "type": "choice",
     "prompt": "Melyik évhez kapcsolódik a mohácsi csata?",
     "options": [
      "1456",
      "1526",
      "1606"
     ],
     "answer": 1,
     "explain": "1526 után a királyi hatalom kérdése és a külső nyomás meghatározta az ország helyzetét."
    }
   },
   {
    "name": "Pozsony – királyi Magyarország",
    "art": "epulet/pozsony_castle_1540",
    "desc": "Habsburg Ferdinánd és a királyi Magyarország.",
    "task": {
     "type": "match",
     "prompt": "Melyik uralkodó melyik családhoz tartozott?",
     "pairs": [
      [
       "II. Lajos",
       "Jagelló"
      ],
      [
       "I. Ferdinánd",
       "Habsburg"
      ],
      [
       "I. János",
       "Szapolyai"
      ]
     ],
     "explain": "II. Lajos halála után két királyt választottak: Szapolyai Jánost és Habsburg Ferdinándot."
    }
   },
   {
    "name": "Buda – hódoltság",
    "art": "epulet/buda_royal_palace",
    "desc": "1541 jelentősége, a három részre szakadás.",
    "task": {
     "type": "choice",
     "prompt": "Melyik évhez kötjük Buda oszmán fennhatóság alá kerülését és az ország három részre szakadását?",
     "options": [
      "1526",
      "1541",
      "1686"
     ],
     "answer": 1,
     "explain": "1541 a három részre szakadás fontos korszakhatára; az erdélyi államiság később külön fejedelemségi formát öltött."
    }
   },
   {
    "name": "Erdély és a határvidék",
    "art": "epulet/gyulafehervar_princely_1620",
    "desc": "Eltérő politikai berendezkedések.",
    "task": {
     "type": "match",
     "prompt": "Párosítsd a három területet a politikai hátterével!",
     "pairs": [
      [
       "Királyi Magyarország",
       "Habsburg uralom"
      ],
      [
       "Hódoltság",
       "Oszmán fennhatóság"
      ],
      [
       "Keleti országrész, később Erdélyi Fejedelemség",
       "Külön magyar államiság, oszmán függés"
      ]
     ],
     "explain": "A területek eltérő politikai viszonyok közé kerültek."
    }
   }
  ],
  "decision": {
   "title": "Határvidéki közösség",
   "prompt": "Egy végvidéki közösség fennmaradása a tét. Mire figyelnél jobban?",
   "options": [
    {
     "label": "Kereskedelmi kapcsolatok fenntartása",
     "desc": "Az árucsere támogatja az ellátást."
    },
    {
     "label": "Települések és intézmények fenntartása",
     "desc": "A helyi közösségek stabilitása erősödik."
    }
   ],
   "history": "Az évszázados megosztottság eltérő életkörülményekkel, közigazgatással és gazdasági viszonyokkal járt."
  }
 },
 {
  "id": "ottoman",
  "title": "Végvárak és hódoltsági városok",
  "date": "1541–1699",
  "image": "csarnokok/korauj_magyar.webp",
  "intro": "Hogyan éltek az emberek két birodalom határán?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Eger – végvári élet",
    "art": "epulet/eger_1552",
    "desc": "Az egri vár 1552-ben ellenállt az ostromnak, 1596-ban azonban elesett.",
    "task": {
     "type": "order",
     "prompt": "Rakd időrendbe a végvári harcok fordulópontjait!",
     "items": [
      "Jurisics Miklós megvédi Kőszeget",
      "Buda oszmán kézre kerül",
      "Dobó István megvédi Egert",
      "Zrínyi Miklós kirohanása Szigetvárnál"
     ],
     "explain": "1532 → 1541 → 1552 → 1566. A várak lassították a hódítást, de egyenként nem tudták megállítani."
    }
   },
   {
    "name": "Szigetvár – kettős fennhatóság",
    "art": "epulet/szigetvar_ottoman_1570",
    "desc": "Az 1566-ban elfoglalt várat az oszmánok újjáépítették. A környékbeli falvak innen és túlról is kaptak adószedőt.",
    "task": {
     "type": "match",
     "prompt": "Melyik adót ki szedte?",
     "pairs": [
      [
       "Dzsizje (fejadó)",
       "A szultáni kincstár a nem muszlimoktól"
      ],
      [
       "Földesúri cenzus és kilenced",
       "A magyar földesúr, sokszor a végváriak segítségével"
      ],
      [
       "Tized",
       "Eredetileg a katolikus egyház"
      ]
     ],
     "explain": "A hódoltság népe gyakran kétfelé adózott. Ez nagy teher volt, de azt is jelezte, hogy a magyar intézmények nem tűntek el teljesen."
    }
   },
   {
    "name": "Pécs – oszmán város",
    "art": "epulet/pecs_dzsami_1570",
    "desc": "Gázi Kászim pasa dzsámija a főtéren áll, ma templom. A hódoltsági városokba főleg katonák, kézművesek és kereskedők költöztek, nagy részük a Balkánról.",
    "task": {
     "type": "match",
     "prompt": "Mire szolgáltak az oszmán város épületei?",
     "pairs": [
      [
       "Dzsámi",
       "Közös pénteki ima"
      ],
      [
       "Medresze",
       "Vallási és jogi iskola"
      ],
      [
       "Türbe",
       "Sírkápolna"
      ],
      [
       "Hamam",
       "Gőzfürdő"
      ]
     ],
     "explain": "Pécs az oszmán kultúra egyik magyarországi központja lett. A katolikus, református és unitárius lakosok egy része is ott maradt."
    }
   },
   {
    "name": "Buda – tartományi központ",
    "art": "epulet/buda_kiraly_bath_1570",
    "desc": "Budán pasa székelt. A Király fürdő építése 1565-ben kezdődött.",
    "task": {
     "type": "sort",
     "prompt": "Mi változott meg tartósan, és mi maradt fenn a hódoltságban?",
     "groups": [
      "Megváltozott",
      "Részben fennmaradt"
     ],
     "items": [
      {
       "s": "A föld tulajdonosa a szultán lett",
       "g": 0
      },
      {
       "s": "Sok apró falu elnéptelenedett",
       "g": 0
      },
      {
       "s": "A mezővárosok választott bíróval intézték ügyeiket",
       "g": 1
      },
      {
       "s": "Protestáns és katolikus gyülekezetek működtek",
       "g": 1
      }
     ],
     "explain": "A háborúk és a kettős adózás miatt sok falu elpusztult, a nagy alföldi mezővárosok viszont önkormányzattal és marhatartással éltek tovább."
    }
   }
  ],
  "decision": {
   "title": "Múzeumi tanösvény",
   "prompt": "Tanösvényt tervezel a török korról. Mi legyen a fő szál?",
   "options": [
    {
     "label": "Várak és katonák",
     "desc": "Látványos és ismert, de azt sugallhatja, hogy a korszak csak harcból állt."
    },
    {
     "label": "Hétköznapok a hódoltságban",
     "desc": "Megmutatja az adózást, a piacot és a vallások együttélését, a háború pusztítása viszont háttérbe kerülhet."
    }
   ],
   "history": "A két nézőpont együtt ad teljes képet: állandó határháború és pusztulás az egyik oldalon, működő mezővárosok, kereskedelem és kulturális hatások a másikon."
  }
 },
 {
  "id": "reformation",
  "title": "Reformáció és megújulás",
  "date": "16–17. század",
  "image": "csarnokok/korauj_egy.webp",
  "intro": "Hogyan terjedt el néhány évtized alatt egy új vallási mozgalom?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Wittenberg – Luther",
    "art": "epulet/wittenberg_1517",
    "desc": "A reformáció kezdeti szakasza.",
    "task": {
     "type": "choice",
     "prompt": "Kihez kapcsolódik a reformáció hagyományos kezdőpontja?",
     "options": [
      "Luther Márton",
      "Kálvin János",
      "Gutenberg"
     ],
     "answer": 0,
     "explain": "1517-et Luther fellépésével kapcsoljuk össze."
    }
   },
   {
    "name": "Genf – Kálvin",
    "art": "epulet/geneva_1550",
    "desc": "Eltérő protestáns irányzatok.",
    "task": {
     "type": "match",
     "prompt": "Kapcsold össze a reformátort az irányzatával!",
     "pairs": [
      [
       "Luther Márton",
       "Evangélikus"
      ],
      [
       "Kálvin János",
       "Református"
      ],
      [
       "Loyolai Ignác",
       "Jezsuita rend"
      ]
     ],
     "explain": "A reformáció és katolikus megújulás különböző intézményeket és irányzatokat hozott létre."
    }
   },
   {
    "name": "Debrecen – iskola és nyomda",
    "art": "epulet/debrecen_print_1561",
    "desc": "Anyanyelvű művelődés és nyomtatás.",
    "task": {
     "type": "choice",
     "prompt": "Mi segítette leginkább a reformáció eszméinek terjedését?",
     "options": [
      "A könyvnyomtatás és az anyanyelvű szövegek",
      "A latin nyelvű istentisztelet megerősítése",
      "Az egyházi tized emelése"
     ],
     "answer": 0,
     "explain": "A nyomtatott, anyanyelvű szövegek sokkal több emberhez jutottak el."
    }
   },
   {
    "name": "Nagyszombat – oktatás",
    "art": "epulet/nagyszombat_university_1640",
    "desc": "Katolikus megújulás és oktatási intézmények.",
    "task": {
     "type": "sort",
     "prompt": "Rendeld a jelenségeket a megfelelő kategóriába!",
     "groups": [
      "Reformáció",
      "Katolikus megújulás"
     ],
     "items": [
      {
       "s": "Luther fellépése",
       "g": 0
      },
      {
       "s": "Kálvin tanítása",
       "g": 0
      },
      {
       "s": "Jezsuita oktatás",
       "g": 1
      },
      {
       "s": "Tridenti zsinat",
       "g": 1
      }
     ],
     "explain": "A reformáció mellett a katolikus egyházban is megújulási folyamatok indultak."
    }
   }
  ],
  "decision": {
   "title": "Városi művelődés",
   "prompt": "Egy intézményre van pénz. Melyiket fejlesztenéd?",
   "options": [
    {
     "label": "Nyomdaműhely",
     "desc": "A szövegek hozzáférhetősége javul."
    },
    {
     "label": "Iskolahálózat",
     "desc": "A tanulási lehetőségek bővülnek."
    }
   ],
   "history": "A korszakban az oktatás, a nyomdák és a felekezeti intézmények egymásra hatottak."
  }
 },
 {
  "id": "reform",
  "title": "Reformkor – építs modern Magyarországot",
  "date": "1825–1848",
  "image": "birodalom/reform_board.webp",
  "intro": "Mit akartak megváltoztatni a reformerek, és miért volt nehéz?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Pozsony – országgyűlés",
    "art": "epulet/pozsony_diet_1840",
    "desc": "Rendi politika és reformtörekvések.",
    "task": {
     "type": "choice",
     "prompt": "Melyik év az egyik hagyományos reformkori kezdőpont?",
     "options": [
      "1790",
      "1825",
      "1867"
     ],
     "answer": 1,
     "explain": "Az 1825–1827-es országgyűlés és a Magyar Tudós Társaság alapításának kezdeményezése fontos kezdőpont."
    }
   },
   {
    "name": "Széchenyi műhelye",
    "art": "epulet/nagycenk_mansion_1840",
    "desc": "Hitel, közlekedés és modernizáció.",
    "task": {
     "type": "match",
     "prompt": "Párosítsd a személyeket a hozzájuk tartozó tevékenységgel!",
     "pairs": [
      [
       "Széchenyi István",
       "Hitel"
      ],
      [
       "Kossuth Lajos",
       "Pesti Hírlap"
      ],
      [
       "Wesselényi Miklós",
       "Balítéletekről"
      ]
     ],
     "explain": "A reformer politikusok különböző megközelítésekkel sürgették az átalakulást."
    }
   },
   {
    "name": "Pest-Buda – Lánchíd",
    "art": "epulet/chain_bridge_1849",
    "desc": "Közlekedés és gazdasági integráció.",
    "task": {
     "type": "choice",
     "prompt": "Miért volt fontos az állandó híd Pest és Buda között?",
     "options": [
      "Egész évben biztos összeköttetést adott az áruforgalomnak.",
      "Feleslegessé tette a dunai hajózást.",
      "Vámmentes átkelést biztosított a nemeseknek."
     ],
     "answer": 0,
     "explain": "A hajóhidat télen el kellett bontani. A Lánchídon a nemesek is fizettek vámot. A hidat 1849-ben adták át."
    }
   },
   {
    "name": "Nyilvánosság és társadalom",
    "art": "epulet/pest_print_1848",
    "desc": "Közteherviselés, jogegyenlőség, sajtó.",
    "task": {
     "type": "sort",
     "prompt": "Rendeld a fogalmakat a reformcélokhoz vagy rendi viszonyokhoz!",
     "groups": [
      "Polgári reformcél",
      "Rendi viszony"
     ],
     "items": [
      {
       "s": "Közteherviselés",
       "g": 0
      },
      {
       "s": "Úrbéri terhek megszüntetése",
       "g": 0
      },
      {
       "s": "Nemesek adómentessége",
       "g": 1
      },
      {
       "s": "Rendi kiváltságok",
       "g": 1
      }
     ],
     "explain": "A reformkor fontos céljai a polgári átalakulás feltételeinek megteremtéséhez kapcsolódtak."
    }
   }
  ],
  "decision": {
   "title": "Reformországgyűlés",
   "prompt": "Melyik reformprogram kapjon elsőbbséget?",
   "options": [
    {
     "label": "Hitel és közlekedés",
     "desc": "A gazdasági fejlesztés erősödik."
    },
    {
     "label": "Társadalmi reformok és nyilvánosság",
     "desc": "A közösségi részvétel erősödik."
    }
   ],
   "history": "A reformkor összetett problémái gazdasági és társadalmi reformokat egyaránt igényeltek."
  }
 },
 {
  "id": "1848",
  "title": "1848–1849 – forradalom és szabadságharc",
  "date": "1848–1849",
  "image": "csarnokok/ujkor_magyar.webp",
  "intro": "Mit ért el a forradalom, és mi maradt meg belőle a vereség után?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Pilvax és pesti nyomda",
    "art": "epulet/pest_print_1848",
    "desc": "A márciusi események és a 12 pont.",
    "task": {
     "type": "sort",
     "prompt": "Melyek voltak a 12 pont követelései?",
     "groups": [
      "Szerepelt",
      "Nem szerepelt"
     ],
     "items": [
      {
       "s": "Sajtószabadság",
       "g": 0
      },
      {
       "s": "Közös teherviselés",
       "g": 0
      },
      {
       "s": "Céhek kötelező visszaállítása",
       "g": 1
      },
      {
       "s": "Gyáripar államosítása",
       "g": 1
      }
     ],
     "explain": "A sajtószabadság és a közteherviselés a követelések között szerepelt."
    }
   },
   {
    "name": "Pozsonyi országgyűlés",
    "art": "epulet/pozsony_diet_1840",
    "desc": "Áprilisi törvények és a polgári átalakulás.",
    "task": {
     "type": "match",
     "prompt": "Párosítsd az intézkedést a jelentésével!",
     "pairs": [
      [
       "Közteherviselés",
       "Rendi adómentesség megszüntetése"
      ],
      [
       "Jobbágyfelszabadítás",
       "Úrbéri függés megszüntetése"
      ],
      [
       "Felelős kormány",
       "Miniszteri felelősség elve"
      ]
     ],
     "explain": "Az áprilisi törvények fontos lépést jelentettek a polgári átalakulásban."
    }
   },
   {
    "name": "Debrecen – politikai központ",
    "art": "epulet/debrecen_greatchurch_1849",
    "desc": "A szabadságharc politikai fordulópontjai.",
    "task": {
     "type": "order",
     "prompt": "Rendezd az eseményeket!",
     "items": [
      "1848. március 15.",
      "Az áprilisi törvények szentesítése",
      "A Függetlenségi nyilatkozat",
      "A szabadságharc katonai veresége"
     ],
     "explain": "Az események 1848 tavaszától 1849 nyaráig tartó történelmi folyamatot alkottak."
    }
   },
   {
    "name": "Emlékezet és újjászerveződés",
    "art": "ujkor_jelenkor/iskola_konyvtar",
    "desc": "A szabadságharc következményei.",
    "task": {
     "type": "choice",
     "prompt": "Melyik állítás igaz a szabadságharc következményeire?",
     "options": [
      "Megtorlás követte, de a jobbágyfelszabadítás megmaradt.",
      "Visszaállították az úrbéri terheket és a rendi alkotmányt.",
      "A vereséget rögtön a kiegyezés követte."
     ],
     "answer": 0,
     "explain": "A vereség után megtorlás és önkényuralom következett, a polgári átalakulás több eredménye mégis fennmaradt. A kiegyezés 1867-ben jött létre."
    }
   }
  ],
  "decision": {
   "title": "Közösségi ellátás és nyilvánosság",
   "prompt": "Mire van most nagyobb szüksége a közösségnek?",
   "options": [
    {
     "label": "Nyilvános tájékoztatás",
     "desc": "Az információhoz való hozzáférés javul."
    },
    {
     "label": "Helyi ellátás és egészségügyi segítség",
     "desc": "A közösség támogatása erősödik."
    }
   ],
   "history": "A forradalom és szabadságharc nemcsak politikai, hanem jelentős társadalmi következményekkel is járt."
  }
 },
 {
  "id": "interwar",
  "title": "Trianontól a második világháborúig",
  "date": "1920–1941",
  "image": "csarnokok/vilag_magyar.webp",
  "intro": "Hogyan hatott a béke, a válság és a külpolitika az ország útjára?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Békeszerződés – Trianon",
    "art": "epulet/grand_trianon_1920",
    "desc": "A határváltozás és a társadalmi-gazdasági következmények.",
    "task": {
     "type": "choice",
     "prompt": "Mikor írták alá a trianoni békeszerződést?",
     "options": [
      "1918",
      "1920",
      "1938"
     ],
     "answer": 1,
     "explain": "A békeszerződést 1920. június 4-én írták alá; jelentős határváltozásokkal és társadalmi következményekkel járt."
    }
   },
   {
    "name": "Budapest – konszolidáció",
    "art": "epulet/parliament_1956",
    "desc": "Bethlen-korszak és politikai stabilizáció.",
    "task": {
     "type": "match",
     "prompt": "Párosítsd a fogalmat a hátterével!",
     "pairs": [
      [
       "Bethleni konszolidáció",
       "Politikai és gazdasági stabilizáció"
      ],
      [
       "Pengő",
       "Új pénznem"
      ],
      [
       "Revízió",
       "A területi rendezés megváltoztatásának célja"
      ]
     ],
     "explain": "Az 1920-as évek politikai stabilizációja és a revíziós célok eltérő folyamatokat jelentettek."
    }
   },
   {
    "name": "Gazdaság – világválság",
    "art": "ujkor_jelenkor/gyar",
    "desc": "Nemzetközi gazdasági kapcsolatok és válság.",
    "task": {
     "type": "choice",
     "prompt": "Melyik évhez kötjük a világválság kezdetét?",
     "options": [
      "1920",
      "1929",
      "1941"
     ],
     "answer": 1,
     "explain": "Az 1929-es válság Magyarország mezőgazdaságára és gazdaságára is súlyos hatást gyakorolt."
    }
   },
   {
    "name": "Külpolitikai fordulópontok",
    "art": "ujkor_jelenkor/vasutallomas",
    "desc": "A német orientáció és a háborúba lépés.",
    "task": {
     "type": "order",
     "prompt": "Rendezd a történelmi korszakpontokat!",
     "items": [
      "Trianoni békeszerződés",
      "Gazdasági világválság kezdete",
      "Első bécsi döntés",
      "Magyarország háborúba lépése a Szovjetunió ellen"
     ],
     "explain": "1920 → 1929 → 1938 → 1941. A revíziós politika egyre szorosabb külpolitikai függésekkel fonódott össze."
    }
   }
  ],
  "decision": {
   "title": "Gazdasági válságkezelés",
   "prompt": "Hogyan enyhítenéd a válság terheit?",
   "options": [
    {
     "label": "Munkahelyek és helyi gazdaság támogatása",
     "desc": "A gazdasági ellenállóképesség javul."
    },
    {
     "label": "Szociális és oktatási támogatás",
     "desc": "A társadalmi ellátás erősödik."
    }
   ],
   "history": "A világválság társadalmi és politikai következményekkel járt; a szimulált választás nem történeti ellenforgatókönyv."
  }
 },
 {
  "id": "ww1",
  "title": "Az első világháború",
  "date": "1914–1918 és békerendezés",
  "image": "csarnokok/vilag_egy.webp",
  "intro": "Miért terjedt ki a háború, és mit hagyott maga után?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Európai diplomácia",
    "art": "ujkor_jelenkor/reneszansz_palota",
    "desc": "Nagyhatalmi érdekek és szövetségi rendszerek.",
    "task": {
     "type": "sort",
     "prompt": "Melyik szövetségi rendszerhez tartoztak 1914 végén?",
     "groups": [
      "Központi hatalmak",
      "Antant"
     ],
     "items": [
      {
       "s": "Német Birodalom",
       "g": 0
      },
      {
       "s": "Osztrák–Magyar Monarchia",
       "g": 0
      },
      {
       "s": "Oszmán Birodalom",
       "g": 0
      },
      {
       "s": "Franciaország",
       "g": 1
      },
      {
       "s": "Nagy-Britannia",
       "g": 1
      },
      {
       "s": "Oroszország",
       "g": 1
      }
     ],
     "explain": "A szövetségi rendszerek és a hatalmi ellentétek hozzájárultak a konfliktus kiterjedéséhez."
    }
   },
   {
    "name": "Hátország – termelés",
    "art": "ujkor_jelenkor/gyar",
    "desc": "A gazdaság és társadalom terheinek vizsgálata.",
    "task": {
     "type": "sort",
     "prompt": "Melyik jelenség gazdasági, melyik társadalmi?",
     "groups": [
      "Gazdasági",
      "Társadalmi"
     ],
     "items": [
      {
       "s": "Hadigazdaság",
       "g": 0
      },
      {
       "s": "Nyersanyaghiány",
       "g": 0
      },
      {
       "s": "Családok elszakadása",
       "g": 1
      },
      {
       "s": "Életkörülmények romlása",
       "g": 1
      }
     ],
     "explain": "A totális háború a hátország gazdaságát és társadalmát is átalakította."
    }
   },
   {
    "name": "Monarchia – nemzetiségek",
    "art": "ujkor_jelenkor/varosi_lakohaz",
    "desc": "Soknemzetiségű állam és összeomlás.",
    "task": {
     "type": "choice",
     "prompt": "Mi lett az Osztrák–Magyar Monarchia sorsa?",
     "options": [
      "A háború végén felbomlott, és új államok alakultak.",
      "Ausztria és Magyarország közös uralkodóval együtt maradt.",
      "Már a háború első évében önálló államokra bomlott."
     ],
     "answer": 0,
     "explain": "A Monarchia 1918 őszén bomlott fel."
    }
   },
   {
    "name": "Békerendezés",
    "art": "epulet/grand_trianon_1920",
    "desc": "A háború és a békeszerződések időrendje.",
    "task": {
     "type": "order",
     "prompt": "Rendezd a korszakhatárokat!",
     "items": [
      "Első világháború kezdete",
      "Háború vége",
      "Versailles-i békeszerződés",
      "Trianoni békeszerződés"
     ],
     "explain": "1914 → 1918 → 1919 → 1920."
    }
   }
  ],
  "decision": {
   "title": "Hátországi ellátás",
   "prompt": "Hogyan segítenéd a hátország lakosságát?",
   "options": [
    {
     "label": "Élelmiszer-ellátás",
     "desc": "Az alapellátás javul."
    },
    {
     "label": "Közösségi gondoskodás",
     "desc": "A társadalmi támogatás erősödik."
    }
   ],
   "history": "A háború súlyos humanitárius, társadalmi és gazdasági következményekkel járt."
  }
 },
 {
  "id": "ww2",
  "title": "A második világháború",
  "date": "1939–1945",
  "image": "csarnokok/vilag_egy.webp",
  "intro": "Dokumentumok, civil sorsok, felelősség. Ebben a modulban nincs pont és jutalom.",
  "sensitive": true,
  "nodes": [
   {
    "name": "Európa – háborús korszak",
    "art": "ujkor_jelenkor/reneszansz_palota",
    "desc": "1939–1945 történeti kerete.",
    "task": {
     "type": "choice",
     "prompt": "Melyik évben kezdődött a második világháború Európában?",
     "options": [
      "1914",
      "1939",
      "1945"
     ],
     "answer": 1,
     "explain": "A háború Európában 1939-ben kezdődött és 1945-ben ért véget."
    }
   },
   {
    "name": "Hátország és ellátás",
    "art": "ujkor_jelenkor/gyar",
    "desc": "A totális háború gazdasági és civil következményei.",
    "task": {
     "type": "sort",
     "prompt": "Rendeld a jelenségeket fő hatásuk szerint!",
     "groups": [
      "Gazdasági",
      "Társadalmi-humanitárius"
     ],
     "items": [
      {
       "s": "Ipari termelés átszervezése",
       "g": 0
      },
      {
       "s": "Nyersanyaghiány",
       "g": 0
      },
      {
       "s": "Menekülés és kényszerű lakóhelyváltozás",
       "g": 1
      },
      {
       "s": "Üldözöttek jogfosztása",
       "g": 1
      }
     ],
     "explain": "A háború az államok gazdaságát, valamint a civilek életét és biztonságát is alapvetően érintette."
    }
   },
   {
    "name": "Magyarország – történelmi kontextus",
    "art": "ujkor_jelenkor/varosi_lakohaz",
    "desc": "A háborúba lépés, német megszállás és a magyar holokauszt története.",
    "task": {
     "type": "order",
     "prompt": "Tedd sorrendbe a nagy korszakpontokat!",
     "items": [
      "Magyarország háborúba lépése a Szovjetunió ellen",
      "Német megszállás",
      "Háború vége Európában"
     ],
     "explain": "1941 → 1944 → 1945. A német megszállás és a magyar állami szervek közreműködése a magyar holokauszt történetének fontos felelősségi kérdése."
    }
   },
   {
    "name": "Emlékezet és új világrend",
    "art": "ujkor_jelenkor/iskola_konyvtar",
    "desc": "A népirtás, az emberi jogok és a békerendezés kontextusa.",
    "task": {
     "type": "choice",
     "prompt": "Miért érdemes az áldozatok visszaemlékezéseit más forrásokkal együtt olvasni?",
     "options": [
      "Így az emberi tapasztalat és a felelősség is érthetőbb.",
      "Mert a személyes emlék minden hivatalos iratnál pontosabb.",
      "Mert a hivatalos iratok minden részletet megörökítettek."
     ],
     "answer": 0,
     "explain": "A holokauszt az európai zsidóság népirtása volt. Minden forrásnak megvan a maga nézőpontja: az összevetésük segít megérteni, mi történt."
    }
   }
  ],
  "decision": {
   "title": "Humanitárius és emlékezeti megközelítés",
   "prompt": "Melyik témát dolgoznád fel részletesebben?",
   "options": [
    {
     "label": "Civil ellátás dokumentálása",
     "desc": "A civil életkörülmények történeti vizsgálata."
    },
    {
     "label": "Emlékezet és források feldolgozása",
     "desc": "Az áldozatok emberi méltóságát középpontba helyező forráselemzés."
    }
   ],
   "history": "A második világháború és a holokauszt feldolgozásakor az emberi jogok, dokumentált tények és felelősség állnak a középpontban."
  }
 },
 {
  "id": "1956",
  "title": "1956 – forradalom és szabadságharc",
  "date": "1956 ősz",
  "image": "csarnokok/hideg_magyar.webp",
  "intro": "Követelések, emlékek, következmények. Ebben a modulban nincs pont és jutalom.",
  "sensitive": true,
  "nodes": [
   {
    "name": "Egyetemi ifjúság – követelések",
    "art": "epulet/bme_1956",
    "desc": "A politikai és társadalmi követelések.",
    "task": {
     "type": "choice",
     "prompt": "Melyik cél szerepelt 1956 követelései között?",
     "options": [
      "Nemzeti függetlenség és demokratikus szabadságjogok",
      "A nagybirtokrendszer visszaállítása",
      "A Varsói Szerződés megerősítése"
     ],
     "answer": 0,
     "explain": "A követelések a függetlenségről, a szabadságjogokról és a politikai változásról szóltak."
    }
   },
   {
    "name": "Országgyűlés és politika",
    "art": "epulet/parliament_1956",
    "desc": "Nagy Imre és a politikai átalakulás.",
    "task": {
     "type": "match",
     "prompt": "Párosítsd a fogalmat a jelentésével!",
     "pairs": [
      [
       "Nagy Imre",
       "A forradalom miniszterelnöke"
      ],
      [
       "Munkástanács",
       "Helyi munkás-önszerveződés"
      ],
      [
       "Semlegesség",
       "Törekvés a tömbön kívüli állami helyzetre"
      ]
     ],
     "explain": "1956 politikai és társadalmi mozgalom volt, eltérő szereplőkkel és célokkal."
    }
   },
   {
    "name": "Városi közösség",
    "art": "ujkor_jelenkor/varosi_lakohaz",
    "desc": "A civilek tapasztalata és szolidaritás.",
    "task": {
     "type": "choice",
     "prompt": "Hogyan ismerhetők meg legjobban az egyéni tapasztalatok?",
     "options": [
      "Több visszaemlékezés és dokumentum összevetésével",
      "A legrészletesebb visszaemlékezés alapján",
      "Kizárólag a hivatalos jelentésekből"
     ],
     "answer": 0,
     "explain": "Az emlékezet téved, a hivatalos jelentésnek pedig célja van. Az összevetés segít."
    }
   },
   {
    "name": "Emlékezet – következmények",
    "art": "ujkor_jelenkor/iskola_konyvtar",
    "desc": "A forradalom leverése, megtorlás, emigráció.",
    "task": {
     "type": "sort",
     "prompt": "Csoportosítsd a fogalmakat!",
     "groups": [
      "Előzmény",
      "Következmény"
     ],
     "items": [
      {
       "s": "Sztálinista diktatúra",
       "g": 0
      },
      {
       "s": "Politikai elnyomás",
       "g": 0
      },
      {
       "s": "Megtorlás",
       "g": 1
      },
      {
       "s": "Emigráció",
       "g": 1
      }
     ],
     "explain": "A forradalom leverése után megtorlás és emigráció is következett."
    }
   }
  ],
  "decision": {
   "title": "Közösségi emlékezet",
   "prompt": "Milyen iskolai dokumentációs projektet választanál?",
   "options": [
    {
     "label": "Korabeli követelések forráskritikája",
     "desc": "A források összehasonlítása a politikai célokat világítja meg."
    },
    {
     "label": "Családi visszaemlékezések feldolgozása",
     "desc": "A személyes tapasztalatok és eltérő nézőpontok jelennek meg."
    }
   ],
   "history": "A forradalom áldozatainak és a történelmi tapasztalatoknak a tisztelete elsődleges."
  }
 },
 {
  "id": "cold",
  "title": "A hidegháború – kétpólusú világ",
  "date": "1945–1991",
  "image": "csarnokok/hideg_egy.webp",
  "intro": "Két szuperhatalom, két tömb: hogyan alakult és hogyan bomlott fel ez a rend?",
  "sensitive": false,
  "nodes": [
   {
    "name": "Washington és Moszkva",
    "art": "epulet/cold_diplomacy",
    "desc": "Szuperhatalmak és kétpólusú rend.",
    "task": {
     "type": "match",
     "prompt": "Párosítsd a csoportokat a meghatározó államaikkal!",
     "pairs": [
      [
       "Nyugati tömb",
       "Egyesült Államok"
      ],
      [
       "Keleti tömb",
       "Szovjetunió"
      ],
      [
       "El nem kötelezettek",
       "India és Jugoszlávia"
      ]
     ],
     "explain": "A két szuperhatalom szembenállása mellett több állam igyekezett mindkét tömbön kívül maradni."
    }
   },
   {
    "name": "Berlin – megosztottság",
    "art": "epulet/berlin_wall_1980s",
    "desc": "A német megosztottság és a berlini fal jelképe.",
    "task": {
     "type": "choice",
     "prompt": "Melyik évben nyílt meg a berlini fal?",
     "options": [
      "1949",
      "1961",
      "1989"
     ],
     "answer": 2,
     "explain": "Az 1989-es falnyitás a hidegháborús rend felbomlásának egyik szimbóluma."
    }
   },
   {
    "name": "Szövetségi rendszerek",
    "art": "ujkor_jelenkor/iskola_konyvtar",
    "desc": "NATO és Varsói Szerződés.",
    "task": {
     "type": "match",
     "prompt": "Melyik szervezet mi volt?",
     "pairs": [
      [
       "NATO",
       "Nyugati katonai szövetség"
      ],
      [
       "Varsói Szerződés",
       "Keleti katonai szövetség"
      ],
      [
       "KGST",
       "A keleti tömb gazdasági szervezete"
      ],
      [
       "Európai Gazdasági Közösség",
       "Nyugat-európai gazdasági együttműködés"
      ]
     ],
     "explain": "A szembenállás katonai és gazdasági szervezetekben is megjelent."
    }
   },
   {
    "name": "Európa – rendszerváltozás",
    "art": "ujkor_jelenkor/iskola_konyvtar",
    "desc": "A hidegháborús rend felbomlása.",
    "task": {
     "type": "order",
     "prompt": "Rendezd a történelmi eseményeket!",
     "items": [
      "NATO megalakulása",
      "Berlini fal építése",
      "Berlini fal megnyitása",
      "Szovjetunió felbomlása"
     ],
     "explain": "1949 → 1961 → 1989 → 1991."
    }
   }
  ],
  "decision": {
   "title": "Diplomáciai fórum",
   "prompt": "Melyik utat javasolnád a tárgyalásokon?",
   "options": [
    {
     "label": "Gazdasági és kulturális csere",
     "desc": "Az együttműködés lehetőségei bővülnek."
    },
    {
     "label": "Párbeszéd és feszültségcsökkentés",
     "desc": "A diplomáciai kapcsolatok stabilabbá válnak."
    }
   ],
   "history": "A hidegháború során a szembenállás mellett időszakos enyhülési és együttműködési folyamatok is zajlottak."
  }
 }
];
