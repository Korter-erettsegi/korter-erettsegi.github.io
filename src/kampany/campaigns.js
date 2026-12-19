// Birodalom – három történelmi kampány (3 fejezet × 2 helyszín, 2 projekt, 1 döntés). Az erőforrások, költségek és körök játékértékek, nem történeti adatok.
// resources/cost/effect/bonus sorrendje: a kampány resources tömbje. task: a közös feladatmodell (src/escape/check.js). Források: docs/BIRODALOM_KAMPANYOK.md
export const CAMPAIGNS = [
 {
  "id": "tatar",
  "title": "IV. Béla – Egy ország újjáépítése",
  "date": "1241–1270",
  "role": "A királyi tanács gazdasági és települési megbízottja",
  "image": "tatar_board.webp",
  "intro": "A tatárjárás után a királyságnak helyre kell állítania a megélhetést, a településhálózatot és a biztonságot. Az újjáépítést szervezed, nem a csatát játszod újra.",
  "resources": [
   [
    "🌾",
    "Élelem"
   ],
   [
    "🪵",
    "Építőanyag"
   ],
   [
    "🪙",
    "Kincstár"
   ],
   [
    "📜",
    "Ismeret"
   ]
  ],
  "start": [
   32,
   30,
   26,
   0
  ],
  "income": [
   8,
   6,
   5,
   0
  ],
  "trust": "Közösségi bizalom",
  "bounds": [
   46,
   48.32,
   16.9,
   21.6
  ],
  "phases": [
   {
    "date": "1241–1242",
    "title": "A pusztítás megértése",
    "brief": "Mérd fel, mit rombolt le a tatárjárás, és miből élnek meg most az emberek.",
    "locations": [
     {
      "id": "muhi",
      "name": "Muhi",
      "lat": 47.976,
      "lon": 20.932,
      "art": "epulet/muhi_memorial",
      "desc": "A muhi csata 1241-ben a tatárjárás egyik döntő eseménye. A vereség után a mongol sereg előtt megnyílt az ország.",
      "task": {
       "type": "choice",
       "prompt": "Mi indokolta leginkább a gazdasági újjáépítést?",
       "options": [
        "A termelés sok helyen megszakadt, és hiányzott a munkáskéz.",
        "A mongol sereg tartósan megszállta és adóztatta az országot.",
        "A királyi hatalom megszűnt, és az ország részekre szakadt."
       ],
       "answer": 0,
       "explain": "A mongol sereg 1242-ben kivonult, a király hatalma megmaradt. A népesség és a termelés vesztesége viszont évtizedekre szóló feladatot adott."
      }
     },
     {
      "id": "esztergom",
      "name": "Esztergom",
      "lat": 47.791,
      "lon": 18.742,
      "art": "epulet/esztergom_1240",
      "desc": "Esztergom országos jelentőségű egyházi központ. A várost feldúlták, de a fellegvár kitartott, és az egyházi szervezet tovább működött.",
      "task": {
       "type": "match",
       "prompt": "Párosítsd a fogalmat a következménnyel!",
       "pairs": [
        [
         "Élelmiszer-tartalék",
         "A megélhetés stabilizálása"
        ],
        [
         "Települési kiváltság",
         "A betelepülés és gazdaság ösztönzése"
        ],
        [
         "Kőépítkezés",
         "Tartósabb épített környezet"
        ]
       ],
       "explain": "Az újjáépítés többféle, egymást kiegészítő intézkedést igényelt."
      }
     }
    ],
    "projects": [
     {
      "id": "granary",
      "name": "Közös magtár",
      "loc": "muhi",
      "art": "epulet/medieval_granary_1250",
      "cost": [
       10,
       12,
       4,
       0
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       0,
       0
      ],
      "bonus": [
       4,
       0,
       0,
       0
      ],
      "desc": "Raktár a hiány idejére. Nem egy valódi muhi épületet ábrázol.",
      "required": true
     },
     {
      "id": "farmstead",
      "name": "Gazdaságok helyreállítása",
      "loc": "esztergom",
      "art": "kornyezet/gabonafold",
      "cost": [
       7,
       8,
       7,
       0
      ],
      "turns": 1,
      "effect": [
       4,
       0,
       0,
       0
      ],
      "bonus": [
       2,
       1,
       0,
       0
      ],
      "desc": "A földművelés újraindítása.",
      "required": false
     }
    ],
    "decision": {
     "title": "Elsősegély vagy tartalék?",
     "prompt": "A királyi tanácsnak döntenie kell a rendelkezésre álló javak elosztásáról.",
     "options": [
      {
       "label": "Élelmiszersegély",
       "cost": [
        8,
        0,
        4,
        0
       ],
       "gain": [
        0,
        0,
        0,
        0
       ],
       "trust": 12,
       "desc": "A megélhetés támogatása növeli a közösségi bizalmat."
      },
      {
       "label": "Tartalékot képezünk",
       "cost": [
        0,
        0,
        0,
        0
       ],
       "gain": [
        4,
        5,
        3,
        0
       ],
       "trust": -3,
       "desc": "Több készlet marad, de a gyors segítség elmarad."
      }
     ],
     "history": "Az 1241–1242. évi tatárjárást követően IV. Béla uralkodásának meghatározó feladata lett az ország helyreállítása. A számszerű következmények játékmodellek."
    }
   },
   {
    "date": "1242 után",
    "title": "A falvak és városok új élete",
    "brief": "Éleszd újra a gazdaságot: mit adtak ehhez a városok és a betelepülők?",
    "locations": [
     {
      "id": "pest",
      "name": "Pest",
      "lat": 47.495,
      "lon": 19.065,
      "art": "okor_kozepkor/piacter",
      "desc": "A Duna menti Pest kereskedelmi kapcsolatai jól szemléltetik, miért fontos a közlekedés és a városi gazdaság helyreállítása.",
      "task": {
       "type": "sort",
       "prompt": "Rendezd a kártyákat!",
       "groups": [
        "Gazdasági tevékenység",
        "Településpolitika"
       ],
       "items": [
        {
         "s": "Kereskedelem",
         "g": 0
        },
        {
         "s": "Helyi kézműipar",
         "g": 0
        },
        {
         "s": "Betelepülés ösztönzése",
         "g": 1
        },
        {
         "s": "Települési jogok",
         "g": 1
        }
       ],
       "explain": "A termelés, kereskedelem és a településpolitika együttesen segítette az újjáépítést."
      }
     },
     {
      "id": "szeged",
      "name": "Szeged",
      "lat": 46.253,
      "lon": 20.151,
      "art": "okor_kozepkor/paraszthaz",
      "desc": "A Tisza térsége a folyó menti gazdálkodás és közlekedés vizsgálatára alkalmas. A kunok visszatelepítése IV. Béla társadalompolitikájának fontos része.",
      "task": {
       "type": "choice",
       "prompt": "Melyik intézkedés segíthette hosszabb távon a termelés újraindulását?",
       "options": [
        "Telepesek hívása és a kunok visszafogadása",
        "A városi kiváltságok visszavonása",
        "A vásárok királyi monopóliummá tétele"
       ],
       "answer": 0,
       "explain": "IV. Béla telepeseket hívott, visszafogadta a kunokat, és városi kiváltságokat adott: az embereknek megérte letelepedni."
      }
     }
    ],
    "projects": [
     {
      "id": "market",
      "name": "Városi vásártér",
      "loc": "pest",
      "art": "okor_kozepkor/piacter",
      "cost": [
       8,
       15,
       12,
       1
      ],
      "turns": 2,
      "effect": [
       0,
       0,
       5,
       0
      ],
      "bonus": [
       0,
       0,
       3,
       0
      ],
      "desc": "A kereskedelem minden körben bevételt hoz.",
      "required": true
     },
     {
      "id": "settlement",
      "name": "Falusi gazdaságok",
      "loc": "szeged",
      "art": "okor_kozepkor/paraszthaz",
      "cost": [
       12,
       10,
       6,
       1
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       0,
       0
      ],
      "bonus": [
       3,
       2,
       0,
       0
      ],
      "desc": "A közösségi és termelési hálózat bővítése.",
      "required": false
     }
    ],
    "decision": {
     "title": "Kiváltságok és bevételek",
     "prompt": "Milyen eszközzel ösztönzöd az újjáéledő településeket?",
     "options": [
      {
       "label": "Kedvezmények a telepeseknek",
       "cost": [
        0,
        0,
        8,
        0
       ],
       "gain": [
        8,
        0,
        0,
        0
       ],
       "trust": 10,
       "desc": "Rövid távon kisebb bevétel, de több embernek lesz érdemes letelepednie."
      },
      {
       "label": "Mérsékelt vásári díjak",
       "cost": [
        0,
        3,
        0,
        0
       ],
       "gain": [
        0,
        0,
        8,
        0
       ],
       "trust": 2,
       "desc": "A bevételek gyorsabban gyarapodnak."
      }
     ],
     "history": "A városi jogok, a kiváltságok és a betelepülés a középkori királyság hosszú távú megerősödését szolgálhatták."
    }
   },
   {
    "date": "1240-es évek végétől",
    "title": "Tartós épített környezet",
    "brief": "Kővárak és megerősödő városok: így készült fel az ország a következő évtizedekre.",
    "locations": [
     {
      "id": "visegrad",
      "name": "Visegrád",
      "lat": 47.786,
      "lon": 18.97,
      "art": "epulet/visegrad_citadel_1270",
      "desc": "A visegrádi fellegvár a tatárjárás után IV. Béla uralkodása alatt épült, Laszkarisz Mária támogatásával.",
      "task": {
       "type": "choice",
       "prompt": "Melyik állítás igaz a visegrádi fellegvárra?",
       "options": [
        "IV. Béla idejében, a tatárjárás után épült.",
        "Szent István emeltette a vármegye központjának.",
        "Károly Róbert építtette, amikor Visegrádra tette az udvarát."
       ],
       "answer": 0,
       "explain": "A fellegvár IV. Béla korában, Laszkarisz Mária támogatásával épült. Károly Róbert később a már álló vár alá helyezte az udvarát."
      }
     },
     {
      "id": "buda",
      "name": "Buda",
      "lat": 47.503,
      "lon": 19.034,
      "art": "epulet/buda_1243",
      "desc": "Buda városi fejlődésének a tatárjárás utáni átalakulás adott lendületet. A város, az utak és az intézmények összekapcsolódása az újjáépítés kulcsa.",
      "task": {
       "type": "order",
       "prompt": "Tedd időrendbe IV. Béla korának eseményeit!",
       "items": [
        "IV. Béla trónra lépése",
        "A muhi csata",
        "A mongol sereg kivonulása",
        "A visegrádi fellegvár építése",
        "IV. Béla halála"
       ],
       "explain": "1235 → 1241 → 1242 → az 1250-es évek → 1270. A helyreállítás több évtizedes folyamat volt."
      }
     }
    ],
    "projects": [
     {
      "id": "stone",
      "name": "Visegrádi kőépítkezés",
      "loc": "visegrad",
      "art": "epulet/visegrad_citadel_1270",
      "cost": [
       9,
       26,
       19,
       3
      ],
      "turns": 2,
      "effect": [
       0,
       0,
       5,
       0
      ],
      "bonus": [
       0,
       1,
       0,
       0
      ],
      "desc": "Sok anyagot és időt igénylő építkezés.",
      "required": true
     },
     {
      "id": "civic",
      "name": "Városi műhelyek",
      "loc": "buda",
      "art": "okor_kozepkor/kezmuves_muhely",
      "cost": [
       7,
       11,
       12,
       2
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       4,
       0
      ],
      "bonus": [
       0,
       1,
       3,
       0
      ],
      "desc": "Kézműipari és városi kapacitás.",
      "required": false
     }
    ],
    "decision": {
     "title": "A hosszú távú egyensúly",
     "prompt": "Mire fordítod az újjáépítés utolsó tartalékait?",
     "options": [
      {
       "label": "Városok és megélhetés",
       "cost": [
        6,
        5,
        8,
        0
       ],
       "gain": [
        0,
        0,
        0,
        1
       ],
       "trust": 12,
       "desc": "A közösségek megerősödnek."
      },
      {
       "label": "Építési tartalék",
       "cost": [
        0,
        0,
        5,
        0
       ],
       "gain": [
        0,
        9,
        0,
        0
       ],
       "trust": 3,
       "desc": "További építkezések anyagi alapja készül el."
      }
     ],
     "history": "IV. Béla újjáépítő intézkedéseinek összessége miatt a történeti emlékezet a második honalapító jelzővel is illeti."
    }
   }
  ]
 },
 {
  "id": "hunyadi",
  "title": "Hunyadiak – Az ország és a reneszánsz udvar",
  "date": "1456–1490",
  "role": "Királyi tanácsadó és udvari gazdaságszervező",
  "image": "hunyadi_board.webp",
  "intro": "Hunyadi János korának örökségéből indulva vizsgáld Mátyás királyságának gazdaságát, kulturális életét és külpolitikai mozgásterét.",
  "resources": [
   [
    "🌾",
    "Ellátás"
   ],
   [
    "⚒️",
    "Munka"
   ],
   [
    "🪙",
    "Kincstár"
   ],
   [
    "📜",
    "Ismeret"
   ]
  ],
  "start": [
   29,
   29,
   30,
   0
  ],
  "income": [
   7,
   6,
   7,
   0
  ],
  "trust": "Rendi támogatás",
  "bounds": [
   44.55,
   48.42,
   16.15,
   24.3
  ],
  "phases": [
   {
    "date": "1456–1458",
    "title": "Hunyadi öröksége",
    "brief": "Ismerd meg, hogyan lett a Hunyadi család az ország vezetője.",
    "locations": [
     {
      "id": "nandor",
      "name": "Nándorfehérvár",
      "lat": 44.82,
      "lon": 20.46,
      "art": "epulet/nandor_1456",
      "desc": "Az 1456. évi nándorfehérvári győzelem Hunyadi János pályájának és az ország történetének kiemelkedő eseménye. A győzelem évtizedekre megállította az oszmán előrenyomulást.",
      "task": {
       "type": "choice",
       "prompt": "Kinek a nevéhez kapcsolódik az 1456-os nándorfehérvári győzelem?",
       "options": [
        "Hunyadi János",
        "Hunyadi Mátyás",
        "Luxemburgi Zsigmond"
       ],
       "answer": 0,
       "explain": "Hunyadi János vezette a felmentő sereget Kapisztrán János kereszteseivel együtt. Mátyás két évvel később lett király."
      }
     },
     {
      "id": "kolozsvar",
      "name": "Kolozsvár",
      "lat": 46.77,
      "lon": 23.59,
      "art": "epulet/kolozsvar_birthhouse_1443",
      "desc": "Hunyadi Mátyás szülővárosa. 1458-ban magyar királlyá választották.",
      "task": {
       "type": "order",
       "prompt": "Rendezd a korszak mérföldköveit!",
       "items": [
        "Hunyadi János kormányzóságának kezdete",
        "Nándorfehérvár",
        "Mátyás királlyá választása",
        "Mátyás uralkodásának vége"
       ],
       "explain": "1446 → 1456 → 1458 → 1490. Hunyadi János és Mátyás pályája ugyanannak a családnak két eltérő nemzedékét mutatja."
      }
     }
    ],
    "projects": [
     {
      "id": "stores",
      "name": "Országos ellátási raktár",
      "loc": "nandor",
      "art": "epulet/medieval_granary_1250",
      "cost": [
       11,
       12,
       10,
       0
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       0,
       0
      ],
      "bonus": [
       4,
       1,
       0,
       0
      ],
      "desc": "Ellátás az ország működéséhez.",
      "required": true
     },
     {
      "id": "guild",
      "name": "Városi céhműhely",
      "loc": "kolozsvar",
      "art": "okor_kozepkor/kezmuves_muhely",
      "cost": [
       5,
       10,
       8,
       1
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       2,
       0
      ],
      "bonus": [
       0,
       2,
       1,
       0
      ],
      "desc": "Kézműipar és javak előállítása.",
      "required": false
     }
    ],
    "decision": {
     "title": "Országos támogatás",
     "prompt": "Milyen egyensúlyt keresel a királyi tanácsban?",
     "options": [
      {
       "label": "Megállapodás a rendekkel",
       "cost": [
        0,
        0,
        10,
        0
       ],
       "gain": [
        0,
        2,
        0,
        0
       ],
       "trust": 12,
       "desc": "A tanács támogatást szerez, de a kincstárból engedményeket tesz."
      },
      {
       "label": "Kincstári tartalék megtartása",
       "cost": [
        0,
        0,
        0,
        0
       ],
       "gain": [
        0,
        0,
        8,
        0
       ],
       "trust": -4,
       "desc": "Több erőforrás áll rendelkezésre, de nehezebb az együttműködés."
      }
     ],
     "history": "Mátyás 1458. januári megválasztása a rendi politika és a Hunyadi család helyzetének összefüggésében értelmezhető."
    }
   },
   {
    "date": "1458–1470-es évek",
    "title": "Kincstár és gazdaság",
    "brief": "A bevételek teremtsenek fedezetet a királyi feladatokra. Figyeld meg a terhek és az állami működés kapcsolatát.",
    "locations": [
     {
      "id": "buda",
      "name": "Buda",
      "lat": 47.5,
      "lon": 19.04,
      "art": "epulet/buda_royal_palace",
      "desc": "A királyi udvar és a kincstár működése a bevételektől függött. Mátyás adópolitikája a központi hatalom anyagi feltételeit erősítette.",
      "task": {
       "type": "match",
       "prompt": "Párosítsd a fogalmakat!",
       "pairs": [
        [
         "Adó",
         "Királyi bevétel"
        ],
        [
         "Udvari kiadás",
         "A királyi központ fenntartása"
        ],
        [
         "Kézműipar és piac",
         "Termelő és kereskedelmi tevékenység"
        ]
       ],
       "explain": "A bevételi rendszer és a kiadások összefüggnek; a központi hatalom anyagi lehetőségei nem korlátlanok."
      }
     },
     {
      "id": "pozsony",
      "name": "Pozsony",
      "lat": 48.15,
      "lon": 17.11,
      "art": "epulet/pozsony_castle_1540",
      "desc": "A nyugati kereskedelmi kapcsolatok és a városok megmutatják a gazdasági erőforrások jelentőségét.",
      "task": {
       "type": "sort",
       "prompt": "Melyik növeli közvetlenül a bevételt, melyik jelent kiadást?",
       "groups": [
        "Bevételi oldal",
        "Kiadási oldal"
       ],
       "items": [
        {
         "s": "Adóbevétel",
         "g": 0
        },
        {
         "s": "Kereskedelemhez kötődő vám",
         "g": 0
        },
        {
         "s": "Udvar fenntartása",
         "g": 1
        },
        {
         "s": "Építkezés finanszírozása",
         "g": 1
        }
       ],
       "explain": "Ez leegyszerűsített állami költségvetési modell, nem Mátyás tényleges költségvetése."
      }
     }
    ],
    "projects": [
     {
      "id": "treasury",
      "name": "Kincstári hivatal",
      "loc": "buda",
      "art": "epulet/buda_royal_palace",
      "cost": [
       6,
       15,
       17,
       2
      ],
      "turns": 2,
      "effect": [
       0,
       0,
       0,
       0
      ],
      "bonus": [
       0,
       0,
       5,
       0
      ],
      "desc": "Rendszeres királyi bevétel.",
      "required": true
     },
     {
      "id": "trade",
      "name": "Kereskedelmi piac",
      "loc": "pozsony",
      "art": "okor_kozepkor/piacter",
      "cost": [
       8,
       12,
       12,
       1
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       3,
       0
      ],
      "bonus": [
       0,
       0,
       3,
       0
      ],
      "desc": "A kereskedelmi erő fenntartása.",
      "required": false
     }
    ],
    "decision": {
     "title": "A királyi bevételek kezelése",
     "prompt": "Pénz kell a hadseregre és az udvarra, de a terheket valaki megfizeti. Mennyi adót vetsz ki?",
     "options": [
      {
       "label": "Nagyobb központi bevétel",
       "cost": [
        0,
        0,
        0,
        0
       ],
       "gain": [
        0,
        0,
        18,
        0
       ],
       "trust": -10,
       "desc": "Sürgős fejlesztésekre több pénz jut, de a terhek növelése ellenállást válthat ki."
      },
      {
       "label": "Egyezség a rendekkel",
       "cost": [
        0,
        0,
        0,
        0
       ],
       "gain": [
        0,
        0,
        9,
        0
       ],
       "trust": -2,
       "desc": "Közepes bevétel, kisebb ellenállás, a rendek viszont beleszólnak a felhasználásába."
      },
      {
       "label": "Mérsékeltebb terhek",
       "cost": [
        0,
        2,
        7,
        0
       ],
       "gain": [
        3,
        0,
        0,
        0
       ],
       "trust": 9,
       "desc": "A társadalmi támogatás stabilabb, a bővítés lassabb."
      }
     ],
     "history": "Mátyás szinte évente szedetett rendkívüli hadiadót a jobbágytelkek után, és ebből tartotta fenn zsoldosait. Halála után a rendek épp ennek eltörlését szabták feltételül utódának. A választható lehetőségek oktatási modellt alkotnak, nem egy konkrét rendeletet."
    }
   },
   {
    "date": "1470-es–1480-as évek",
    "title": "Kultúra és királyi reprezentáció",
    "brief": "Fejleszd a tudás és kultúra intézményeit, miközben megőrzöd a gazdasági egyensúlyt.",
    "locations": [
     {
      "id": "visegrad",
      "name": "Visegrád",
      "lat": 47.79,
      "lon": 18.97,
      "art": "epulet/visegrad_palace_1485",
      "desc": "Mátyás udvarában a reneszánsz és későgótikus művészet együtt volt jelen; Visegrád királyi palotája ennek fontos emlékhelye.",
      "task": {
       "type": "choice",
       "prompt": "Melyik állítás jellemzi Mátyás udvarának művészetét?",
       "options": [
        "A reneszánsz mellett a késő gótika is jelen volt.",
        "A reneszánsz teljesen kiszorította a gótikát.",
        "A barokk építészet vált uralkodóvá."
       ],
       "answer": 0,
       "explain": "A két stílus együtt élt. A barokk csak a 17. században terjedt el Magyarországon."
      }
     },
     {
      "id": "buda_court",
      "name": "Budai udvar",
      "lat": 47.497,
      "lon": 19.04,
      "art": "epulet/buda_royal_palace",
      "desc": "A Bibliotheca Corviniana Mátyás király híres könyvtára volt. A kéziratok és a tudósok támogatása az uralkodói tekintélyt is szolgálta.",
      "task": {
       "type": "match",
       "prompt": "Párosítsd a fogalmat a jellemzőjével!",
       "pairs": [
        [
         "Corvina",
         "A királyi könyvtárhoz kapcsolódó kódex"
        ],
        [
         "Humanizmus",
         "Az ember és az antik műveltség iránti érdeklődés"
        ],
        [
         "Királyi reprezentáció",
         "Az uralkodó tekintélyének megjelenítése"
        ]
       ],
       "explain": "A műveltség és a királyi reprezentáció kapcsolatban állt egymással."
      }
     }
    ],
    "projects": [
     {
      "id": "library",
      "name": "Corvina-könyvtár",
      "loc": "buda_court",
      "art": "epulet/corvina_library_1485",
      "cost": [
       6,
       16,
       24,
       3
      ],
      "turns": 2,
      "effect": [
       0,
       0,
       0,
       4
      ],
      "bonus": [
       0,
       0,
       0,
       1
      ],
      "desc": "Tudás és uralkodói tekintély. A kép jelképes.",
      "required": true
     },
     {
      "id": "court",
      "name": "Királyi palotaműhely",
      "loc": "visegrad",
      "art": "epulet/visegrad_palace_1485",
      "cost": [
       8,
       14,
       16,
       2
      ],
      "turns": 2,
      "effect": [
       0,
       0,
       0,
       0
      ],
      "bonus": [
       0,
       2,
       0,
       1
      ],
      "desc": "Udvari mesterségek és művészeti tevékenység.",
      "required": false
     }
    ],
    "decision": {
     "title": "Mecenatúra vagy tartalék?",
     "prompt": "Hogyan záruljon a kulturális program?",
     "options": [
      {
       "label": "Tudósok és könyvkultúra pártolása",
       "cost": [
        0,
        4,
        12,
        0
       ],
       "gain": [
        0,
        0,
        0,
        3
       ],
       "trust": 8,
       "desc": "A műveltség és a reprezentáció révén erősödik a tekintély."
      },
      {
       "label": "A kincstár stabilizálása",
       "cost": [
        0,
        0,
        0,
        0
       ],
       "gain": [
        0,
        0,
        11,
        0
       ],
       "trust": 2,
       "desc": "Biztosabb pénzügyi helyzet marad fenn."
      }
     ],
     "history": "Mátyás uralkodása 1490-ben véget ért. Udvarának jelentős kulturális öröksége a Corvina-könyvtár és a reneszánsz művészet emlékei."
    }
   }
  ]
 },
 {
  "id": "reform",
  "title": "Reformkor – A polgári átalakulás útján",
  "date": "1825–1848",
  "role": "Reformkori követ és fejlesztési bizottsági tag",
  "image": "reform_board.webp",
  "intro": "Kövesd végig az utat a reformeszméktől a gazdaság fejlesztésén át az 1848-as átalakulásig.",
  "resources": [
   [
    "🌾",
    "Termény"
   ],
   [
    "⚒️",
    "Munka"
   ],
   [
    "🪙",
    "Tőke"
   ],
   [
    "📜",
    "Ismeret"
   ]
  ],
  "start": [
   29,
   30,
   30,
   0
  ],
  "income": [
   7,
   7,
   6,
   0
  ],
  "trust": "Társadalmi támogatás",
  "bounds": [
   46.75,
   48.25,
   16.35,
   22
  ],
  "phases": [
   {
    "date": "1825–1832",
    "title": "A reformgondolat megszületése",
    "brief": "A rendi viszonyoktól a gazdasági modernizációig – a változáshoz tudás és társadalmi támogatás kell.",
    "locations": [
     {
      "id": "nagycenk",
      "name": "Nagycenk",
      "lat": 47.606,
      "lon": 16.697,
      "art": "epulet/nagycenk_mansion_1840",
      "desc": "Széchenyi István családi birtokközpontja. A Hitel 1830-ban jelent meg; a birtokfejlesztés és a korszerű gazdálkodás kérdéseit is tárgyalta.",
      "task": {
       "type": "choice",
       "prompt": "Mi a Hitel (1830) központi kérdése?",
       "options": [
        "Miért nem jut hitelhez a birtokos, és hogyan lehetne ezen változtatni?",
        "Hogyan lehetne védővámokkal fellendíteni a hazai ipart?",
        "Hogyan lehetne a jobbágyokat állami kárpótlással felszabadítani?"
       ],
       "answer": 0,
       "explain": "Széchenyi az ősiségben és a rendi viszonyokban látta a hitelezés akadályát. A védővám Kossuth, az állami kárpótlás 1848 témája."
      }
     },
     {
      "id": "pozsony",
      "name": "Pozsony",
      "lat": 48.144,
      "lon": 17.108,
      "art": "epulet/pozsony_diet_1840",
      "desc": "A rendi országgyűlések fontos helyszíne. 1825-ben Széchenyi felajánlása hozzájárult a Magyar Tudós Társaság létrejöttéhez.",
      "task": {
       "type": "order",
       "prompt": "Tedd sorba a három mérföldkövet!",
       "items": [
        "Széchenyi felajánlása a Tudós Társaságra",
        "A Hitel megjelenése",
        "A Stádium megjelenése"
       ],
       "explain": "1825 → 1830 → 1833. A reformgondolatok az 1820-as és 1830-as években egyre szélesebb programokká fejlődtek."
      }
     }
    ],
    "projects": [
     {
      "id": "academy",
      "name": "Tudós társaság támogatása",
      "loc": "pozsony",
      "art": "epulet/reform_study_1825",
      "cost": [
       3,
       13,
       16,
       2
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       0,
       3
      ],
      "bonus": [
       0,
       0,
       0,
       1
      ],
      "desc": "A felajánlás támogatása. Az Akadémia székháza nem Pozsonyban állt.",
      "required": true
     },
     {
      "id": "estate",
      "name": "Korszerű mintagazdaság",
      "loc": "nagycenk",
      "art": "kornyezet/gabonafold",
      "cost": [
       9,
       11,
       10,
       1
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       2,
       0
      ],
      "bonus": [
       3,
       0,
       0,
       0
      ],
      "desc": "Gazdálkodási fejlesztések szemléltetése.",
      "required": false
     }
    ],
    "decision": {
     "title": "A változás társadalmi alapja",
     "prompt": "Melyik program kapjon több támogatást?",
     "options": [
      {
       "label": "Gazdasági korszerűsítés",
       "cost": [
        0,
        0,
        6,
        0
       ],
       "gain": [
        0,
        6,
        3,
        0
       ],
       "trust": 3,
       "desc": "További fejlesztésekhez termelőkapacitást nyersz."
      },
      {
       "label": "Oktatás és közéleti párbeszéd",
       "cost": [
        0,
        5,
        5,
        0
       ],
       "gain": [
        0,
        0,
        0,
        2
       ],
       "trust": 12,
       "desc": "A reformok társadalmi támogatottsága növekszik."
      }
     ],
     "history": "A reformkorban a gazdasági, társadalmi és politikai változások kérdései összekapcsolódtak."
    }
   },
   {
    "date": "1832–1846",
    "title": "Közlekedés és gazdaság",
    "brief": "Építs kapcsolatot a gazdasági központok között. Az infrastruktúra a kereskedelem, az ipar és a városiasodás egyik feltétele.",
    "locations": [
     {
      "id": "vac",
      "name": "Vác",
      "lat": 47.779,
      "lon": 19.13,
      "art": "epulet/vac_rail_1846",
      "desc": "1846-ban Pest és Vác között megnyílt Magyarország első gőzvontatású vasútvonala.",
      "task": {
       "type": "choice",
       "prompt": "Melyik volt az ország első gőzvontatású vasútvonala, 1846-ban?",
       "options": [
        "Pest–Vác",
        "Pest–Szolnok",
        "Pozsony–Nagyszombat"
       ],
       "answer": 0,
       "explain": "A Pest–Szolnok vonal egy évvel később nyílt meg, a Pozsony–Nagyszombat vasút pedig lóvontatású volt."
      }
     },
     {
      "id": "buda",
      "name": "Buda és Pest – Duna",
      "lat": 47.498,
      "lon": 19.043,
      "art": "epulet/chain_bridge_1849",
      "desc": "Az állandó híd építése a reformkorban indult, a Lánchíd 1849-ben készült el. A játékban a reformkorhoz az előkészítés és az építkezés tartozik.",
      "task": {
       "type": "match",
       "prompt": "Párosítsd a fejlesztéseket a szerepükkel!",
       "pairs": [
        [
         "Állandó Duna-híd",
         "Két parti város közötti megbízhatóbb kapcsolat"
        ],
        [
         "Vasúti kapcsolat",
         "Gyorsabb szárazföldi áruforgalom"
        ],
        [
         "Hajózás",
         "Folyami kereskedelem"
        ]
       ],
       "explain": "A közlekedési fejlesztések csökkenthették a gazdasági kapcsolatok akadályait."
      }
     }
    ],
    "projects": [
     {
      "id": "rail1846",
      "name": "Pest–Vác vasút előkészítése",
      "loc": "vac",
      "art": "epulet/vac_rail_1846",
      "cost": [
       5,
       20,
       20,
       3
      ],
      "turns": 2,
      "effect": [
       0,
       0,
       4,
       0
      ],
      "bonus": [
       0,
       1,
       3,
       0
      ],
      "desc": "Az 1846-os megnyitáshoz vezető fejlesztési folyamat modellje.",
      "required": true
     },
     {
      "id": "chain",
      "name": "Lánchíd építési program",
      "loc": "buda",
      "art": "epulet/chain_bridge_1849",
      "cost": [
       6,
       19,
       22,
       2
      ],
      "turns": 2,
      "effect": [
       0,
       0,
       0,
       0
      ],
      "bonus": [
       0,
       1,
       2,
       0
      ],
      "desc": "Építési szakasz, nem 1848 előtti átadás; a tényleges befejezés 1849.",
      "required": false
     }
    ],
    "decision": {
     "title": "Mire jusson a tőkéből?",
     "prompt": "A fejlesztések tőkeigénye eltér. Melyik kiegészítő programot választod?",
     "options": [
      {
       "label": "Közlekedési beruházás",
       "cost": [
        4,
        7,
        12,
        0
       ],
       "gain": [
        0,
        0,
        8,
        0
       ],
       "trust": 7,
       "desc": "A fejlesztés a közlekedési gazdaságot ösztönzi."
      },
      {
       "label": "Helyi vállalkozások támogatása",
       "cost": [
        0,
        2,
        7,
        0
       ],
       "gain": [
        5,
        4,
        0,
        0
       ],
       "trust": 6,
       "desc": "A helyi termelési kapacitás növekszik."
      }
     ],
     "history": "A reformkor infrastruktúra-fejlesztései a gazdasági kapcsolatok erősödését szolgálták."
    }
   },
   {
    "date": "1844–1848",
    "title": "A társadalmi és politikai átalakulás",
    "brief": "Mi különbözteti meg a rendi és a polgári társadalmat? Döntéseid a játékban hatnak, a történelmi események adottak.",
    "locations": [
     {
      "id": "pest",
      "name": "Pest – nyilvánosság",
      "lat": 47.495,
      "lon": 19.06,
      "art": "epulet/pest_print_1848",
      "desc": "Pest növekvő sajtója és közélete segítette a reformeszmékről szóló vitát. 1844-ben törvény iktatta be a magyar hivatalos nyelv használatát.",
      "task": {
       "type": "sort",
       "prompt": "Rendezd a fogalmakat!",
       "groups": [
        "Rendi kiváltságok",
        "Polgári átalakulás céljai"
       ],
       "items": [
        {
         "s": "Adómentes nemesi kiváltság",
         "g": 0
        },
        {
         "s": "Jobbágyság fennállása",
         "g": 0
        },
        {
         "s": "Közteherviselés",
         "g": 1
        },
        {
         "s": "Jobbágyfelszabadítás",
         "g": 1
        }
       ],
       "explain": "A reformpolitika célja a rendi társadalom több meghatározó intézményének átalakítása volt."
      }
     },
     {
      "id": "debrecen",
      "name": "Debrecen",
      "lat": 47.531,
      "lon": 21.627,
      "art": "epulet/debrecen_college_1840",
      "desc": "A kollégium és a városi élet a reformkori művelődés példája. Az áprilisi törvények 1848-ban új jogi keretet teremtettek.",
      "task": {
       "type": "order",
       "prompt": "Állítsd időrendbe!",
       "items": [
        "Magyar államnyelv törvénye",
        "A Pest–Vác vasút megnyitása",
        "Az áprilisi törvények szentesítése",
        "A Lánchíd elkészülte"
       ],
       "explain": "1844 → 1846 → 1848 → 1849. Az áprilisi törvények 1848-ban a polgári átalakulás alapvető mérföldkövét jelentették; a Lánchíd később készült el."
      }
     }
    ],
    "projects": [
     {
      "id": "public",
      "name": "Reformkori nyomda és olvasókör",
      "loc": "pest",
      "art": "epulet/pest_print_1848",
      "cost": [
       4,
       14,
       14,
       2
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       0,
       3
      ],
      "bonus": [
       0,
       0,
       1,
       1
      ],
      "desc": "A nyilvánosság és az eszmecsere intézményeinek modellje.",
      "required": true
     },
     {
      "id": "college",
      "name": "Művelődési program",
      "loc": "debrecen",
      "art": "epulet/debrecen_college_1840",
      "cost": [
       4,
       13,
       16,
       2
      ],
      "turns": 1,
      "effect": [
       0,
       0,
       0,
       0
      ],
      "bonus": [
       0,
       1,
       0,
       2
      ],
      "desc": "Tudás és közösségi részvétel.",
      "required": false
     }
    ],
    "decision": {
     "title": "A reformok elfogadottsága",
     "prompt": "Melyik kiegészítő programot javaslod a társadalmi átalakuláshoz?",
     "options": [
      {
       "label": "Társadalmi párbeszéd",
       "cost": [
        0,
        6,
        5,
        0
       ],
       "gain": [
        0,
        0,
        0,
        2
       ],
       "trust": 14,
       "desc": "A támogatottság nő, a szervezés munkaigényes."
      },
      {
       "label": "Gazdasági alkalmazkodás",
       "cost": [
        5,
        2,
        6,
        0
       ],
       "gain": [
        4,
        3,
        4,
        0
       ],
       "trust": 6,
       "desc": "A gazdasági alapok erősödnek."
      }
     ],
     "history": "Az 1848. áprilisi törvények nem a játékos választásától függtek: az örökváltság helyett állami kárpótlással megvalósuló jobbágyfelszabadítás, a közteherviselés és az alkotmányos átalakulás alapjaivá váltak."
    }
   }
  ]
 }
];
