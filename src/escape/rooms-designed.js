// KorTér – hat kézzel tervezett szabadulószoba (a KorTér leckéire kapcsolva).
export const ROOMS_DESIGNED = [
  {
    "id": "tf-athen-01",
    "title": "A népgyűlés elveszett jegyzőkönyve",
    "era": "1. Az ókor",
    "place": "Athén • Kr. e. V. század közepe",
    "bg": "szobak/escape-athen.webp",
    "minutes": 40,
    "intro": "Egy fiktív athéni jegyzőkönyv öt melléklete összekeveredett. Ti vagytok a városi levéltár ellenőrei. A polgárjogot, az intézmények hatáskörét és a döntések anyagi feltételeit kell ellenőriznetek, mielőtt a hitelesített irat a népgyűlés elé kerülhet. A szereplők és adatlapok fiktívek.",
    "objects": [
      {
        "id": "reform",
        "name": "Törvénytöredékek",
        "role": "alap",
        "skill": "Kronológia és ok-okozat",
        "clue": "4",
        "requires": [],
        "task": {
          "type": "order",
          "prompt": "A reformok iratait a legkorábbitól a legkésőbbiig rendezd. Szolón vagyoni osztályainak száma adja az első bizonyítékot.",
          "items": [
            "Drakón: írott törvények",
            "Szolón: adósrabszolgaság megszüntetése, vagyoni osztályok",
            "Kleiszthenész: területi alapú politikai szervezés",
            "Periklész kora: a napidíj segíti a részvételt"
          ]
        },
        "hints": [
          "A Kr. e. évszámok visszafelé csökkennek.",
          "Szolón előbb volt, mint Kleiszthenész.",
          "Drakón → Szolón → Kleiszthenész → Periklész."
        ],
        "explain": "A reformok nem egyszerre születtek. Szolón négy vagyoni osztályt hozott létre; bizonyíték: 4.",
        "icon": "🏺",
        "x": 6,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "jog",
        "name": "A polgárjogi névjegyzék",
        "role": "alap",
        "skill": "Társadalmi forráskritika",
        "clue": "2",
        "requires": [],
        "task": {
          "type": "multi",
          "prompt": "Periklész polgárjogi törvénye utáni, fiktív névjegyzék. A népgyűlésen részt vehet a legalább 20 éves athéni polgárférfi, ha mindkét szülője athéni. Jelöld az ÖSSZES jogosultat.",
          "options": [
            "A: 35 éves férfi, mindkét szülő athéni, fazekas",
            "B: 42 éves nő, mindkét szülő athéni",
            "C: 38 éves szabad, betelepült kereskedő, nem athéni szülőkkel",
            "D: 19 éves férfi, mindkét szülő athéni",
            "E: 24 éves férfi, mindkét szülő athéni, földműves",
            "F: 30 éves rabszolga"
          ],
          "answers": [
            0,
            4
          ]
        },
        "hints": [
          "A vagyon önmagában nem feltétel.",
          "A nőket, metoikoszokat és rabszolgákat kizárták; a 19 éves még nem jogosult.",
          "A és E."
        ],
        "explain": "A két jogosult A és E; bizonyíték: 2. A démosz politikai joga nem terjedt ki minden lakosra.",
        "icon": "📋",
        "x": 37,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "phyle",
        "name": "A területi beosztás térképlegendája",
        "role": "alap",
        "skill": "Térbeli logika",
        "clue": "3",
        "requires": [
          "reform"
        ],
        "task": {
          "type": "sort",
          "prompt": "Kleiszthenész egy-egy phüléje három eltérő tájtípus egy-egy részéből állt. Rekonstruáld a fiktív térképlegendát. Egy phülébe ezekből hányféle kerül?",
          "groups": [
            "Városi",
            "Tengerparti",
            "Belső, szárazföldi"
          ],
          "items": [
            {
              "s": "agora körüli városnegyed",
              "g": 0
            },
            {
              "s": "Akropolisz alatti lakónegyed",
              "g": 0
            },
            {
              "s": "kikötői halásztelep",
              "g": 1
            },
            {
              "s": "partvidéki hajóépítő telep",
              "g": 1
            },
            {
              "s": "hegyek közötti olajfalvak",
              "g": 2
            },
            {
              "s": "belső attikai gabonatermő község",
              "g": 2
            }
          ]
        },
        "hints": [
          "A három zóna a város, a part és a belső vidék.",
          "A kikötő és hajóépítés a parthoz tartozik.",
          "Két-két kártya jut mindhárom zónába."
        ],
        "explain": "A vegyes területi beosztás gyengítette az arisztokrata rokoni hálózatokat. Három tájtípus: 3.",
        "icon": "🗺️",
        "x": 69,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "intezmeny",
        "name": "Az üres hatásköri pecsétek",
        "role": "alap",
        "skill": "Intézményi működés",
        "clue": "5",
        "requires": [],
        "task": {
          "type": "match",
          "prompt": "A jegyzőkönyv mellékleteit a megfelelő intézményhez rendeld. A tanács létszámának százasokban megadott értéke a bizonyíték.",
          "pairs": [
            [
              "Népgyűlés",
              "A polgárok közvetlenül döntenek a törvényekről"
            ],
            [
              "Ötszázak tanácsa",
              "Előkészíti a döntéseket és napi ügyeket intéz"
            ],
            [
              "Esküdtbíróság",
              "Perek eldöntése"
            ],
            [
              "Sztratégoszok",
              "Választott katonai vezetői tisztségek"
            ],
            [
              "Cserépszavazás",
              "A zsarnokság veszélyének elhárítására alkalmazott eljárás"
            ]
          ]
        },
        "hints": [
          "A bulé nem végső törvényhozó.",
          "A sztratégoszokat szakértelem miatt választják.",
          "A tanács 500 tagja 5 száz; a többi név önmagát magyarázza."
        ],
        "explain": "Ötszáz tag, phülénként ötven; bizonyíték: 5.",
        "icon": "⚖️",
        "x": 6,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "merleg",
        "name": "A közélet pénztára",
        "role": "alap",
        "skill": "Gazdasági összefüggés",
        "clue": "1",
        "requires": [
          "jog",
          "intezmeny"
        ],
        "task": {
          "type": "multi",
          "prompt": "Egy modern történész öt következtetést készített a napidíjról. Jelöld az összes védhető állítást. Hány az alábbiak közül az a megoldás, amely közvetlenül csökkenti a szegény polgár kieső keresetének akadályát?",
          "options": [
            "A napidíj támogatja a szegényebb polgárok részvételét.",
            "A déloszi szövetség befizetései és a tengeri kereskedelem erősítették Athén anyagi hátterét.",
            "A rabszolgamunka megszüntetése tette lehetővé a napidíjat.",
            "Minden athéni lakos egyenlő politikai jogot kapott.",
            "A közvetlen demokrácia politikai részvételt jelent, nem általános egyenlőséget."
          ],
          "answers": [
            0,
            1,
            4
          ]
        },
        "hints": [
          "Válaszd szét a részvétel közvetlen ösztönzőjét és gazdasági hátterét.",
          "A rabszolgaság nem szűnt meg.",
          "Az első, második és ötödik védhető; közvetlenül csak a napidíj."
        ],
        "explain": "A napidíj az egyetlen felsorolt közvetlen kompenzációs eszköz: 1.",
        "icon": "🪙",
        "x": 37,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "lada",
        "name": "A lezárt irattartó",
        "role": "lada",
        "skill": "Bizonyítékok szintézise",
        "clue": "",
        "requires": [
          "reform",
          "jog",
          "phyle",
          "intezmeny",
          "merleg"
        ],
        "task": {
          "type": "code",
          "prompt": "Kód: rendezd a bizonyítékokat az alkotmányos fejlődés auditjának sorrendjébe: Szolón vagyoni csoportjai → Kleiszthenész tájtípusai → tanács létszámának százasa → jogosult mintapolgárok → napidíj mint közvetlen ösztönző. Írd össze az öt számjegyet.",
          "answers": [
            "43521"
          ]
        },
        "hints": [
          "Az időrendi reformlap az első.",
          "A phülé a második, a tanács a harmadik.",
          "4–3–5–2–1."
        ],
        "explain": "43521: a politikai reformoktól a részvétel tényleges feltételeiig.",
        "icon": "🔒",
        "x": 69,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "ajto",
        "name": "A kijárat – szakértői döntés",
        "role": "ajto",
        "skill": "Érvelés és szintézis",
        "clue": "",
        "requires": [
          "lada"
        ],
        "task": {
          "type": "multi",
          "prompt": "A hitelesítéshez válaszd ki mindazt, ami együttesen helytálló értékelés az athéni demokráciáról.",
          "options": [
            "A döntéshozatal közvetlen volt a polgárok körében.",
            "A rendszer a mai általános választójoggal azonos.",
            "A sorsolás és a rotáció korlátozta a hatalom koncentrációját.",
            "A politikai jogokból a lakosság jelentős része ki volt zárva.",
            "A napidíj a rabszolgák politikai szavazatát biztosította."
          ],
          "answers": [
            0,
            2,
            3
          ]
        },
        "hints": [
          "A polgár és a lakos nem azonos fogalom.",
          "A sorsolás ellenpontja a választott sztratégosz.",
          "Az 1., 3. és 4. helytálló."
        ],
        "explain": "A részvétel intenzív, de a jogosultak köre szűk volt.",
        "icon": "🚪",
        "x": 37,
        "y": 72,
        "w": 25,
        "h": 18
      }
    ],
    "debrief": "Miért volt egyszerre demokratikus és kirekesztő Athén? Hasonlítsátok össze a mai képviseleti demokráciával; említsetek két intézményt és egy társadalmi korlátot.",
    "exit": [
      {
        "q": "Mi gyengítette a rokoni alapú hatalmi csoportokat?",
        "o": [
          "Területi phülék",
          "Pénzrontás",
          "Céhrendszer"
        ],
        "a": 0
      },
      {
        "q": "Ki készítette elő a népgyűlés döntéseit?",
        "o": [
          "Sztratégosz",
          "Bulé",
          "Metoikosz"
        ],
        "a": 1
      },
      {
        "q": "Mely állítás igaz?",
        "o": [
          "Minden felnőtt lakos szavazott.",
          "A nők politikai jogai azonosak voltak.",
          "A napidíj a szegény polgárok részvételét könnyítette."
        ],
        "a": 2
      }
    ],
    "lessonRefs": [
      {
        "id": "bb1e1571-0544-49b9-a0d5-9bd14348a82f:1050",
        "num": "1.2.1",
        "title": "1.2.1. Az athéni demokrácia intézményei és működése",
        "path": "/tanulas/bb1e1571-0544-49b9-a0d5-9bd14348a82f/1?al=0"
      },
      {
        "id": "bb1e1571-0544-49b9-a0d5-9bd14348a82f:1151",
        "num": "1.4.2",
        "title": "1.4.2. A klasszikus kor és a hellenizmus kimagasló kulturális emlékei",
        "path": "/tanulas/bb1e1571-0544-49b9-a0d5-9bd14348a82f/3?al=1"
      }
    ],
    "art": "athen.webp",
    "difficulty": "Emelt / haladó",
    "sourceNote": "A történet és a feladatlapokon szereplő mintairatok didaktikai rekonstrukciók, nem eredeti történeti dokumentumok. A számpéldák külön jelölve fiktívek."
  },
  {
    "id": "tf-bela-02",
    "title": "A második honalapítás – a királyi tanács titka",
    "era": "2. A középkor",
    "place": "Királyi kancellária • 1242 után",
    "bg": "szobak/escape-bela.webp",
    "minutes": 40,
    "intro": "A tatárjárás után a királyi tanács elé kerülő újjáépítési terv pecsétjeit összekeverték. Egy meggyőző és végrehajtható javaslatot kell összeállítanotok: hogyan állítsuk helyre a gazdaságot, a biztonságot és az ország népességét? A helyzet fiktív, a történelmi összefüggések a leckékre épülnek.",
    "objects": [
      {
        "id": "ev",
        "name": "A kancellária szétszórt iratai",
        "role": "alap",
        "skill": "Időrend",
        "clue": "2",
        "requires": [],
        "task": {
          "type": "order",
          "prompt": "Rendezd a döntéseket és eseményeket történeti sorrendbe. A két tatárjárási év utolsó évének utolsó számjegye a pecsét.",
          "items": [
            "II. András kiadja az Aranybullát",
            "IV. Béla trónra lép",
            "A tatárjárás eléri Magyarországot",
            "A tatárok kivonulnak",
            "IV. Béla erődítési és városfejlesztési politikája kibontakozik"
          ]
        },
        "hints": [
          "1222 az Aranybulla éve.",
          "IV. Béla 1235-től uralkodott.",
          "1222 → 1235 → 1241 → 1242 → újjáépítés."
        ],
        "explain": "A fordulat 1242 után következett. Pecsét: 2.",
        "icon": "📜",
        "x": 6,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "bulla",
        "name": "Két király birtoklevelei",
        "role": "alap",
        "skill": "Forráselemzés és összevetés",
        "clue": "3",
        "requires": [],
        "task": {
          "type": "sort",
          "prompt": "Az alábbiak fiktív, tananyagból szerkesztett kivonatok. Különítsd el a korszakok politikáját; a háború utáni csoport iratainak száma a pecsét.",
          "groups": [
            "II. András birtokpolitikája és Aranybullája",
            "IV. Béla 1241 előtti politikája",
            "IV. Béla 1242 utáni politikája"
          ],
          "items": [
            {
              "s": "Nagy birtokadományok, csökkenő királyi birtokállomány",
              "g": 0
            },
            {
              "s": "A királyi szerviensek jogainak írásba foglalása",
              "g": 0
            },
            {
              "s": "Korábban eladományozott királyi birtokok visszavétele",
              "g": 1
            },
            {
              "s": "A bárók támogatásának gyengülése a király intézkedései nyomán",
              "g": 1
            },
            {
              "s": "Adomány feltételként előírt várépítéssel",
              "g": 2
            },
            {
              "s": "Városi kiváltságok és erős falak ösztönzése",
              "g": 2
            },
            {
              "s": "A kunok visszahívása és megtelepítése",
              "g": 2
            }
          ]
        },
        "hints": [
          "A birtokvisszavétel a tatárjárás előtt történt.",
          "Az új adományok feltételhez kötődtek.",
          "Az utolsó három irat a tatárjárás utáni politika."
        ],
        "explain": "A király előbb birtokot vont vissza, utóbb adományozott, védekezési kötelezettségekhez kötve. Három háború utáni irat: 3.",
        "icon": "⚖️",
        "x": 37,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "hely",
        "name": "Négy földrajzi jelentés",
        "role": "alap",
        "skill": "Topográfia, térségi különbségek",
        "clue": "4",
        "requires": [],
        "task": {
          "type": "match",
          "prompt": "A fiktív jelentések eltérő területek jellemzőit rögzítik. Azonosítsd mind a négyet.",
          "pairs": [
            [
              "Alföld",
              "Síkvidéki, különösen súlyosan érintett térség; kun letelepedés"
            ],
            [
              "Buda",
              "A királyi vár- és városfejlődés egyik központja"
            ],
            [
              "Erdély",
              "Korábbi szász telepítések, Nagyszeben térsége"
            ],
            [
              "Pannonhalma",
              "Erős falú monostor, amely ellenállt a pusztításnak"
            ]
          ]
        },
        "hints": [
          "A kunok jellegzetes lakóterülete az Alföld.",
          "Nagyszeben Erdélyben található.",
          "Buda várváros; Pannonhalma monostor."
        ],
        "explain": "Négy azonosított földrajzi jelentés: 4. A pusztulás és újjáépítés területileg eltérő.",
        "icon": "🗺️",
        "x": 69,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "tanu",
        "name": "A tanúvallomások hitelessége",
        "role": "alap",
        "skill": "Forráskritika",
        "clue": "1",
        "requires": [
          "ev"
        ],
        "task": {
          "type": "multi",
          "prompt": "A) Egy szemtanú a helyben látott elnéptelenedést írja le. B) Utólagos, ismeretlen szerző az egész ország pontos lakosságveszteségét állítja, forrás nélkül. C) Egy mai kutató többféle forrást vet össze, és bizonytalanságot jelez. Jelöld a védhető értékeléseket; hány szöveg közvetlen szemtanúi jellegű?",
          "options": [
            "A értékes, de helyi és nézőpontfüggő.",
            "A automatikusan igazolja az országos veszteség pontos értékét.",
            "B száma bizonyíték nélkül nem igazolható.",
            "C módszertanilag óvatosabb a bizonytalan országos becslésnél.",
            "A és C ugyanazon típusú elsődleges szemtanú."
          ],
          "answers": [
            0,
            2,
            3
          ]
        },
        "hints": [
          "A szemtanú is csak ott látott eseményeket, ahol járt.",
          "A modern kutató másodlagos értelmezést végez.",
          "A, B és C értékeléséből az 1., 3., 4. helyes. Egy szemtanú van."
        ],
        "explain": "A Rogerius-féle szemtanúi nézőpont fontos, de nem bizonyít mindent. Egy közvetlen szemtanú: 1.",
        "icon": "📖",
        "x": 6,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "keret",
        "name": "A tanács erőforrás-mérlege",
        "role": "alap",
        "skill": "Összetett döntési probléma",
        "clue": "6",
        "requires": [
          "hely",
          "bulla"
        ],
        "task": {
          "type": "code",
          "prompt": "Fiktív tanácsi modell: 10 erőforráspontot költhettek. A kővár 4 pont, városi fal és vásár 3, telepesek befogadása 3, udvari pompára költés 2, minden adomány visszavétele 3. A cél egyszerre a védelem (kővár szükséges), a kereskedelem (vásár szükséges) és a népesség helyreállítása (telepesek szükségesek). Hány pont marad a vár 4 pontjának levonása után a két további célra?",
          "answers": [
            "6"
          ]
        },
        "hints": [
          "Mindhárom feltételt külön teljesíteni kell.",
          "A három szükséges beruházás 4+3+3 pont.",
          "10 − 4 = 6."
        ],
        "explain": "A vár mellett a városi beruházásra és telepesekre 6 pont marad. Ez nem valós középkori költségvetés, hanem oksági modell.",
        "icon": "🪙",
        "x": 37,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "lada",
        "name": "A lezárt irattartó",
        "role": "lada",
        "skill": "Bizonyítékok szintézise",
        "clue": "",
        "requires": [
          "ev",
          "bulla",
          "hely",
          "tanu",
          "keret"
        ],
        "task": {
          "type": "code",
          "prompt": "Öt számjegy: a tatár kivonulás évének utolsó jegye → a háború utáni birtokpolitika iratainak száma → a földrajzi jelentések száma → közvetlen szemtanú száma → a költségvetés vár utáni maradéka.",
          "answers": [
            "23416"
          ]
        },
        "hints": [
          "Az első az időrend, a második a birtoklevél.",
          "A helyek után a forráskritika, majd a költségvetés.",
          "2–3–4–1–6."
        ],
        "explain": "23416: időrend, politika, tér, forráskritika és gazdasági döntés.",
        "icon": "🔒",
        "x": 69,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "ajto",
        "name": "A kijárat – szakértői döntés",
        "role": "ajto",
        "skill": "Érvelés és szintézis",
        "clue": "",
        "requires": [
          "lada"
        ],
        "task": {
          "type": "multi",
          "prompt": "A királyi terv végső indoklásában mely tézisek állják meg a helyüket?",
          "options": [
            "A várépítéshez kötött adomány fokozhatta a helyi védelmet.",
            "A betelepítések segítették a népesség és a gazdaság helyreállítását.",
            "A bárók megerősödése nem jelentett kockázatot a királyi hatalomra.",
            "A városi kiváltságok segíthették a kereskedelmet.",
            "A tatárjárás pusztításáról egyetlen helyi forrásból teljesen pontos országos kép nyerhető."
          ],
          "answers": [
            0,
            1,
            3
          ]
        },
        "hints": [
          "A következmények között pozitív és negatív hatás is lehet.",
          "A várak birtokosai erősödhettek.",
          "Az 1., 2. és 4. állítás helyes."
        ],
        "explain": "A védelem, gazdaság és népesség helyreállítása együtt volt szükséges; a decentralizáció kockázatot jelentett.",
        "icon": "🚪",
        "x": 37,
        "y": 72,
        "w": 25,
        "h": 18
      }
    ],
    "debrief": "Miért nevezik IV. Bélát második honalapítónak? Különítsétek el a védelem, gazdaság, népesség és királyi hatalom szempontját.",
    "exit": [
      {
        "q": "Melyik király adta ki az Aranybullát?",
        "o": [
          "IV. Béla",
          "II. András",
          "III. Béla"
        ],
        "a": 1
      },
      {
        "q": "Mi volt az egyik új birtokadomány-feltétel?",
        "o": [
          "Kővár építése",
          "A céhrendszer felszámolása",
          "A koronázás megismétlése"
        ],
        "a": 0
      },
      {
        "q": "Mitől jó a szemtanúi forrás elemzése?",
        "o": [
          "Mindenre biztos választ ad.",
          "Azonnal országos statisztikává tehető.",
          "Térbeli, időbeli és nézőpontbeli korlátját is vizsgáljuk."
        ],
        "a": 2
      }
    ],
    "lessonRefs": [
      {
        "id": "55729d7d-b862-4b90-a4de-e5c6d09e6e8b:1100",
        "num": "3.3.1",
        "title": "3.3.1. Az Aranybulla",
        "path": "/tanulas/55729d7d-b862-4b90-a4de-e5c6d09e6e8b/2?al=0"
      },
      {
        "id": "55729d7d-b862-4b90-a4de-e5c6d09e6e8b:1101",
        "num": "3.3.2",
        "title": "3.3.2. A tatárjárás és az ország újjáépítése IV. Béla idején",
        "path": "/tanulas/55729d7d-b862-4b90-a4de-e5c6d09e6e8b/2?al=1"
      }
    ],
    "art": "castle.webp",
    "difficulty": "Emelt / haladó",
    "sourceNote": "A történet és a feladatlapokon szereplő mintairatok didaktikai rekonstrukciók, nem eredeti történeti dokumentumok. A számpéldák külön jelölve fiktívek."
  },
  {
    "id": "tf-atlantik-03",
    "title": "A hiányzó tengeri útvonal",
    "era": "3. A kora újkor",
    "place": "Európai térképműhely • 1529 után",
    "bg": "szobak/escape-atlantik.webp",
    "minutes": 40,
    "intro": "A térképészeti műhelyben határvonalak, útvonalak, árumozgások és fiktív kereskedelmi könyvelések keveredtek össze. Nem elég megtalálni az új óceáni utat: rekonstruáljátok, miként alakította át a felfedezés a világgazdaságot, és milyen következményekkel járt az őslakos népesség számára.",
    "objects": [
      {
        "id": "irany",
        "name": "A hiányos útvonalak",
        "role": "alap",
        "skill": "Topográfia",
        "clue": "4",
        "requires": [],
        "task": {
          "type": "match",
          "prompt": "Párosítsd az expedíciókat a földrajzi fordulópontjukkal — a négy helyes útvonal a bizonyíték.",
          "pairs": [
            [
              "Bartolomeu Dias",
              "Afrika déli csúcsa"
            ],
            [
              "Kolumbusz",
              "Karib-térség"
            ],
            [
              "Vasco da Gama",
              "Kalikut, India"
            ],
            [
              "Magellán–Elcano-expedíció",
              "Dél-Amerikától a Csendes-óceánon át, majd körül a Földön"
            ]
          ]
        },
        "hints": [
          "Portugália az afrikai kerülőutat kereste.",
          "Kolumbusz nem érte el Indiát.",
          "Dias → Afrika déli csúcsa; da Gama → India; Kolumbusz → Karib; Magellán–Elcano → körülhajózás."
        ],
        "explain": "A négy egymástól különböző expedíció bizonyítéka: 4.",
        "icon": "🧭",
        "x": 6,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "datum",
        "name": "A szétszórt hajónaplók",
        "role": "alap",
        "skill": "Kronológia",
        "clue": "2",
        "requires": [],
        "task": {
          "type": "order",
          "prompt": "Rendezd a naplókat időrendbe. Hány út szerepel a tordesillasi szerződés előtt?",
          "items": [
            "Dias megkerüli Afrika déli csúcsát",
            "Kolumbusz eléri a Karib-térséget",
            "Tordesillasi szerződés",
            "Da Gama eléri Indiát",
            "Magellán expedíciója elindul",
            "Elcano hazatér a Föld megkerülése után"
          ]
        },
        "hints": [
          "Dias 1488; Kolumbusz 1492.",
          "Tordesillas 1494; da Gama 1498.",
          "1488 → 1492 → 1494 → 1498 → 1519 → 1522."
        ],
        "explain": "Tordesillas (1494) előtt két expedíció szerepel: 2.",
        "icon": "📖",
        "x": 37,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "feltetel",
        "name": "A befektetői memorandum",
        "role": "alap",
        "skill": "Oksági besorolás",
        "clue": "3",
        "requires": [
          "irany"
        ],
        "task": {
          "type": "sort",
          "prompt": "A fiktív memorandum lapjait rendezd: gazdasági indíték, technikai lehetőség vagy következmény. Hány gazdasági indíték van?",
          "groups": [
            "Gazdasági indíték",
            "Technikai feltétel",
            "Következmény"
          ],
          "items": [
            {
              "s": "A keleti fűszerekhez közvetlen út keresése",
              "g": 0
            },
            {
              "s": "Nemesfém iránti igény",
              "g": 0
            },
            {
              "s": "A közvetítők költségeinek csökkentése",
              "g": 0
            },
            {
              "s": "Iránytű és óceáni navigáció",
              "g": 1
            },
            {
              "s": "Nyílt tengeri vitorlás hajó",
              "g": 1
            },
            {
              "s": "Atlanti kikötők szerepének növekedése",
              "g": 2
            },
            {
              "s": "Új amerikai növények európai elterjedése",
              "g": 2
            }
          ]
        },
        "hints": [
          "Az indíték az, ami miatt elindulnak.",
          "Az iránytű eszköz; a megváltozó világkereskedelem következmény.",
          "Az első három indíték; következő kettő feltétel; utolsó kettő következmény."
        ],
        "explain": "Három gazdasági indíték: 3.",
        "icon": "📜",
        "x": 69,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "aru",
        "name": "Az óceáni kereskedelem mérlege",
        "role": "alap",
        "skill": "Gazdasági és társadalmi következmények",
        "clue": "1",
        "requires": [
          "datum"
        ],
        "task": {
          "type": "match",
          "prompt": "Az emberkereskedelem erőszakos, embertelen rendszer volt. Térképezzétek fel az atlanti gazdasági kapcsolatok három irányát, majd a növények cseréjét.",
          "pairs": [
            [
              "Európa → Afrika",
              "Feldolgozott áruk"
            ],
            [
              "Afrika → Amerika",
              "Kényszerrel elhurcolt, rabszolgasorba taszított emberek"
            ],
            [
              "Amerika → Európa",
              "Nemesfémek és gyarmati nyersanyagok"
            ],
            [
              "Amerikai növény Európában",
              "Kukorica, burgonya"
            ]
          ]
        },
        "hints": [
          "A háromszög második szakasza emberkereskedelem volt, nem önkéntes migráció.",
          "A nemesfémek és gyarmati nyersanyagok fő iránya Európa.",
          "A növények közül a kukorica és burgonya Amerikából származik."
        ],
        "explain": "Az árumozgás mellett egy emberkereskedelmi irányt azonosítottatok: 1. Nem tekintjük az elhurcolt embereket árunak.",
        "icon": "🌐",
        "x": 6,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "konyv",
        "name": "A két út számadáskönyve",
        "role": "alap",
        "skill": "Adatok összehasonlítása",
        "clue": "5",
        "requires": [
          "feltetel"
        ],
        "task": {
          "type": "code",
          "prompt": "Fiktív, szemléltető számadás, nem történeti adat. A régi út bevétele 120, költsége 90. Az óceáni út bevétele 120, költsége 40. Hány tízegységgel nagyobb a második út nyeresége? A nyereség = bevétel − költség.",
          "answers": [
            "5"
          ]
        },
        "hints": [
          "Ne a bevételt, a profitot hasonlítsd össze.",
          "Régi: 30; új: 80.",
          "(80 − 30) / 10 = 5."
        ],
        "explain": "Azonos bevétel mellett a költségkülönbség 50 egység, vagyis öt tízegység: 5. A modell nem állítja, hogy minden út olcsóbb vagy nyereségesebb volt.",
        "icon": "🪙",
        "x": 37,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "lada",
        "name": "A lezárt irattartó",
        "role": "lada",
        "skill": "Bizonyítékok szintézise",
        "clue": "",
        "requires": [
          "irany",
          "datum",
          "feltetel",
          "aru",
          "konyv"
        ],
        "task": {
          "type": "code",
          "prompt": "A térképláda öt számjegye: indulás motivációi → földrajzi útvonalak → tordesillasi szerződés előtti utak → fiktív nyereségkülönbség tízegységben → a kényszerrel elhurcolt emberek útiránya.",
          "answers": [
            "34251"
          ]
        },
        "hints": [
          "A motiváció az indulás előtt van.",
          "A számadás a kronológia után következik.",
          "3–4–2–5–1."
        ],
        "explain": "34251: a felfedezések oka, térbelisége, időrendje, gazdasági és társadalmi következménye.",
        "icon": "🔒",
        "x": 69,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "ajto",
        "name": "A kijárat – szakértői döntés",
        "role": "ajto",
        "skill": "Érvelés és szintézis",
        "clue": "",
        "requires": [
          "lada"
        ],
        "task": {
          "type": "multi",
          "prompt": "A térkép hitelesítéséhez válaszd ki a kiegyensúlyozott összegzés három elemét.",
          "options": [
            "A közvetlen tengeri utak átrendezték a világkereskedelmet.",
            "A kontinensek kapcsolata mindenkinek egyenlő hasznot és szabadságot hozott.",
            "Az őslakos társadalmakat a hódítás, a kényszermunka és a behurcolt járványok súlyosan érintették.",
            "A Föld első körülhajózása Magellán és Elcano expedíciójához kötődik.",
            "A tordesillasi szerződés minden európai hatalom számára kötelező globális megállapodás volt."
          ],
          "answers": [
            0,
            2,
            3
          ]
        },
        "hints": [
          "A gazdasági haszon és emberi következmények nem azonosak.",
          "A körülhajózást Elcano fejezte be.",
          "Az 1., 3., 4. állítás helyes."
        ],
        "explain": "Az új globális kapcsolatok gazdasági növekedést és hatalmi átrendeződést, de gyarmatosítást, kényszert és súlyos emberi veszteségeket is jelentettek.",
        "icon": "🚪",
        "x": 37,
        "y": 72,
        "w": 25,
        "h": 18
      }
    ],
    "debrief": "Mely társadalmi csoportok nyertek és melyek veszítettek az új kapcsolatokon? Különítsétek el a kereskedelmi és emberi következményeket.",
    "exit": [
      {
        "q": "Melyik szerződés kapcsolódott a spanyol és portugál érdekszférákhoz?",
        "o": [
          "Vesztfáliai",
          "Tordesillasi",
          "Augsburgi"
        ],
        "a": 1
      },
      {
        "q": "Ki érte el Indiát tengeri úton Afrika megkerülésével?",
        "o": [
          "Vasco da Gama",
          "Kolumbusz",
          "Elcano"
        ],
        "a": 0
      },
      {
        "q": "Miért félrevezető pusztán az európai haszonról beszélni?",
        "o": [
          "Nem változott semmi.",
          "Az amerikai civilizációk nem léteztek.",
          "Figyelmen kívül marad a kényszermunka, a hódítás és a rabszolgaság."
        ],
        "a": 2
      }
    ],
    "lessonRefs": [
      {
        "id": "5358891e-8279-4de8-805d-71e058f2e5e8:1000",
        "num": "4.1.1",
        "title": "4.1.1. A nagy földrajzi felfedezések legfontosabb állomásai",
        "path": "/tanulas/5358891e-8279-4de8-805d-71e058f2e5e8/0?al=0"
      },
      {
        "id": "5358891e-8279-4de8-805d-71e058f2e5e8:1001",
        "num": "4.1.2",
        "title": "4.1.2. Az Európán kívüli civilizációk hatása Európára és a gyarmatosítás",
        "path": "/tanulas/5358891e-8279-4de8-805d-71e058f2e5e8/0?al=1"
      }
    ],
    "art": "navigation.webp",
    "difficulty": "Emelt / haladó",
    "sourceNote": "A történet és a feladatlapokon szereplő mintairatok didaktikai rekonstrukciók, nem eredeti történeti dokumentumok. A számpéldák külön jelölve fiktívek."
  },
  {
    "id": "tf-reformacio-04",
    "title": "Az eltűnt hitvitairat",
    "era": "3. A kora újkor",
    "place": "Európai könyvtár • 1648 után",
    "bg": "szobak/escape-reformacio.webp",
    "minutes": 40,
    "intro": "Egy tudós a reformáció és katolikus megújulás történetét mutatná be, de a kéziratában összekeveredtek a felekezetek tanai, a békeszerződések és politikai érdekek. Könyvtári szakértőként a hibátlan, több nézőpontot bemutató iratot kell hitelesítenetek. Minden tétel oktatási parafrázis, nem eredeti idézet.",
    "objects": [
      {
        "id": "tan",
        "name": "A négy felekezet dossziéi",
        "role": "alap",
        "skill": "Fogalmi forráselemzés",
        "clue": "4",
        "requires": [],
        "task": {
          "type": "match",
          "prompt": "Párosítsd a tanítások jellegzetes ismérveit a felekezethez.",
          "pairs": [
            [
              "Evangélikus",
              "Luther; hit általi megigazulás, Biblia elsődlegessége"
            ],
            [
              "Református",
              "Kálvin; predestináció hangsúlyozása"
            ],
            [
              "Anglikán",
              "Az angol uralkodó egyházfői szerepe"
            ],
            [
              "Katolikus megújulás",
              "Pápai főség és hét szentség megerősítése a tridenti zsinaton"
            ]
          ]
        },
        "hints": [
          "Predestináció: eleve elrendelés.",
          "Az anglikán egyház létrejöttében VIII. Henrik szerepe döntő.",
          "Luther → evangélikus; Kálvin → református; angol uralkodó → anglikán; Trident → katolikus."
        ],
        "explain": "Négy eltérő irányzat, az oktatási leírások nem teljes dogmatikai összefoglalók. Bizonyíték: 4.",
        "icon": "📚",
        "x": 6,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "idosor",
        "name": "Az évkönyvek",
        "role": "alap",
        "skill": "Kronológia",
        "clue": "5",
        "requires": [],
        "task": {
          "type": "order",
          "prompt": "Rendezd a történeti bejegyzéseket. Az augsburgi vallásbéke évének utolsó jegye a bizonyíték.",
          "items": [
            "Luther 95 tételének nyilvánosságra hozása",
            "A jezsuita rend pápai jóváhagyása",
            "A tridenti zsinat kezdete",
            "Az augsburgi vallásbéke",
            "A tridenti zsinat befejezése",
            "A vesztfáliai béke"
          ]
        },
        "hints": [
          "1517 az első év.",
          "A jezsuita rendet 1540-ben hagyták jóvá, Trident 1545–1563.",
          "1517 → 1540 → 1545 → 1555 → 1563 → 1648."
        ],
        "explain": "Augsburg 1555-ben: utolsó számjegye 5.",
        "icon": "🕰️",
        "x": 37,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "foldrajz",
        "name": "A vallásföldrajzi katalógus",
        "role": "alap",
        "skill": "Térbeli és intézményi kapcsolatok",
        "clue": "3",
        "requires": [
          "tan"
        ],
        "task": {
          "type": "match",
          "prompt": "A térképmelléklet három protestáns reformközpontot és egy katolikus megújulási helyszínt jelöl. Azonosítsd a négyet.",
          "pairs": [
            [
              "Wittenberg",
              "Luther fellépésének központja"
            ],
            [
              "Genf",
              "Kálvin működésének központja"
            ],
            [
              "Anglia",
              "Anglikán egyház kialakulása"
            ],
            [
              "Trident",
              "A katolikus zsinat helyszíne"
            ]
          ]
        },
        "hints": [
          "Wittenberg német, Genf svájci város.",
          "A negyedik helyszín zsinatot jelöl.",
          "Három protestáns központ: Wittenberg, Genf, Anglia."
        ],
        "explain": "A három protestáns reformközpont száma: 3. A leírások nem jelentik az egyes területek teljes vallási homogenitását.",
        "icon": "🗺️",
        "x": 69,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "jog",
        "name": "A békék összehasonlító lapja",
        "role": "alap",
        "skill": "Jogi forráskritika",
        "clue": "2",
        "requires": [
          "idosor"
        ],
        "task": {
          "type": "sort",
          "prompt": "Didaktikai parafrázisok. Döntsd el, melyik egyezményhez tartoznak a rendelkezések. Mennyi a vesztfáliai békéhez rendelt állítás?",
          "groups": [
            "Augsburg, 1555",
            "Vesztfália, 1648",
            "Egyik sem"
          ],
          "items": [
            {
              "s": "A birodalomban a katolikus és evangélikus felekezet elismerése",
              "g": 0
            },
            {
              "s": "A fejedelmek vallási döntésének elve",
              "g": 0
            },
            {
              "s": "A református felekezet birodalmi elismerése",
              "g": 1
            },
            {
              "s": "A német fejedelemségek önállóságának megerősítése",
              "g": 1
            },
            {
              "s": "Valamennyi vallás korlátozás nélküli egyéni szabadsága",
              "g": 2
            },
            {
              "s": "A katolikus egyház megszüntetése",
              "g": 2
            }
          ]
        },
        "hints": [
          "Augsburg nem ismerte el a kálvinizmust.",
          "Vesztfália szélesítette a felekezeti elismerést.",
          "Két vesztfáliai tétel: református elismerés és fejedelmi önállóság."
        ],
        "explain": "Vesztfáliához két kártya tartozik: 2. A korabeli vallásbéke nem azonos a modern vallásszabadsággal.",
        "icon": "⚖️",
        "x": 6,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "erdek",
        "name": "Miért terjedt a reformáció?",
        "role": "alap",
        "skill": "Többszempontú okság",
        "clue": "1",
        "requires": [
          "tan",
          "jog"
        ],
        "task": {
          "type": "multi",
          "prompt": "A történész öt állítást vizsgál. Jelöld mindazt, ami történelmileg védhető. Hány itt felsorolt védhető állítás utal a nyomtatás technológiai szerepére?",
          "options": [
            "A könyvnyomtatás gyorsította a röpiratok és hitviták terjedését.",
            "A fejedelmek politikai és birtokérdekei is hozzájárulhattak a terjedéshez.",
            "A katolikus megújulás kizárólag kényszerre épített, az oktatásnak nem volt szerepe.",
            "A katolikus Franciaország Habsburg-ellenes nagyhatalmi érdeke felülírhatta a felekezeti szolidaritást.",
            "A jezsuita oktatás és a papképzés a belső megújulás eszközei voltak."
          ],
          "answers": [
            0,
            1,
            3,
            4
          ]
        },
        "hints": [
          "A politika, vallás és technológia egymással összefüggött.",
          "A jezsuita oktatás nem a nyomtatás technikai szerepe.",
          "Helyes: 1., 2., 4., 5.; nyomtatás csak az elsőben."
        ],
        "explain": "Egy állítás nevezi meg közvetlenül a nyomtatást: 1. A reformációt nem lehet egyetlen okra visszavezetni.",
        "icon": "✒️",
        "x": 37,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "lada",
        "name": "A lezárt irattartó",
        "role": "lada",
        "skill": "Bizonyítékok szintézise",
        "clue": "",
        "requires": [
          "tan",
          "idosor",
          "foldrajz",
          "jog",
          "erdek"
        ],
        "task": {
          "type": "code",
          "prompt": "A kézirat ellenőrző kódja: a felekezetek száma → Augsburg évének utolsó jegye → a protestáns reformközpontok száma → vesztfáliai béketételek száma → a nyomtatást említő tétel száma.",
          "answers": [
            "45321"
          ]
        },
        "hints": [
          "A tanításokkal kezdd.",
          "A 1555-ös béke után a földrajz következik.",
          "4–5–3–2–1."
        ],
        "explain": "45321: teológia, kronológia, tér, jog és nyilvánosság.",
        "icon": "🔒",
        "x": 69,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "ajto",
        "name": "A kijárat – szakértői döntés",
        "role": "ajto",
        "skill": "Érvelés és szintézis",
        "clue": "",
        "requires": [
          "lada"
        ],
        "task": {
          "type": "multi",
          "prompt": "A kézirat záró megállapításaiban melyik négy állítás védhető?",
          "options": [
            "A reformáció vallási, politikai és társadalmi folyamat is volt.",
            "A katolikus megújulás oktatási és fegyelmi reformokat is jelentett.",
            "Az augsburgi vallásbéke minden felekezetet egyenlően elismert.",
            "A vesztfáliai béke az augsburgi keretekhez képest kiszélesítette a felekezeti elismerést.",
            "A hatalmi érdekek nem mindig követték a vallási törésvonalakat."
          ],
          "answers": [
            0,
            1,
            3,
            4
          ]
        },
        "hints": [
          "Különítsd el az ellenreformációt és a belső megújulást.",
          "Augsburg elismerése szűkebb volt.",
          "Az 1., 2., 4., 5. állítás helytálló."
        ],
        "explain": "A vallás, a politikai érdekek és a nyomtatott nyilvánosság együtt alakították a korszakot.",
        "icon": "🚪",
        "x": 37,
        "y": 72,
        "w": 25,
        "h": 18
      }
    ],
    "debrief": "Hasonlítsátok össze a reformációt és a katolikus megújulást. Nevezzetek meg egy vallási, egy politikai és egy kulturális következményt.",
    "exit": [
      {
        "q": "Melyik irányzat kapcsolódik Kálvinhoz?",
        "o": [
          "Anglikán",
          "Református",
          "Evangélikus"
        ],
        "a": 1
      },
      {
        "q": "Mi történt 1545–1563 között?",
        "o": [
          "Tridenti zsinat",
          "Vesztfáliai béke",
          "Nantes-i ediktum"
        ],
        "a": 0
      },
      {
        "q": "Mely állítás igaz?",
        "o": [
          "Augsburg minden vallás teljes szabadsága.",
          "A vallásháborúk kizárólag dogmatikai viták.",
          "A hatalmi érdekek felülírhatták a felekezeti szövetségeket."
        ],
        "a": 2
      }
    ],
    "lessonRefs": [
      {
        "id": "5358891e-8279-4de8-805d-71e058f2e5e8:1050",
        "num": "4.2.1",
        "title": "4.2.1. A reformáció főbb irányzatai",
        "path": "/tanulas/5358891e-8279-4de8-805d-71e058f2e5e8/1?al=0"
      },
      {
        "id": "5358891e-8279-4de8-805d-71e058f2e5e8:1051",
        "num": "4.2.2",
        "title": "4.2.2. A katolikus megújulás, az ellenreformáció kibontakozása",
        "path": "/tanulas/5358891e-8279-4de8-805d-71e058f2e5e8/1?al=1"
      }
    ],
    "art": "medieval.webp",
    "difficulty": "Emelt / haladó",
    "sourceNote": "A történet és a feladatlapokon szereplő mintairatok didaktikai rekonstrukciók, nem eredeti történeti dokumentumok. A számpéldák külön jelölve fiktívek."
  },
  {
    "id": "tf-dualizmus-05",
    "title": "A két központ titkos jegyzőkönyve",
    "era": "4. Az újkor",
    "place": "Budapesti levéltár • 1910 körül",
    "bg": "szobak/escape-dualizmus.webp",
    "minutes": 40,
    "intro": "Egy fiktív közjogi szakértői bizottságnak a Monarchia működéséről kell pontos jelentést átadnia. Szét kell választani a közös, önálló és időszakosan egyeztetett ügyeket, rekonstruálni a döntések hátterét és vizsgálni a nemzetiségi kérdést. A játékban a nézőpontok egyenrangúan elemzendők.",
    "objects": [
      {
        "id": "alku",
        "name": "A kompromisszum előzményei",
        "role": "alap",
        "skill": "Kronológia, politikai okság",
        "clue": "7",
        "requires": [],
        "task": {
          "type": "order",
          "prompt": "Rendezd a tárgyalások előzményeit és eredményét időrendbe. A kiegyezés évének utolsó számjegye a bizonyíték.",
          "items": [
            "Neoabszolutizmus kialakulása 1849 után",
            "Osztrák vereség Solferinónál",
            "Októberi diploma",
            "Deák húsvéti cikke",
            "Osztrák vereség Königgrätznél",
            "A kiegyezés törvényi rögzítése és koronázás"
          ]
        },
        "hints": [
          "Solferino 1859.",
          "Deák 1865-ben írta a húsvéti cikket; 1866 a következő külpolitikai fordulat.",
          "1849 → 1859 → 1860 → 1865 → 1866 → 1867."
        ],
        "explain": "1867 utolsó számjegye: 7. A megállapodás több bel- és külpolitikai tényező eredménye.",
        "icon": "🕰️",
        "x": 6,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "hatoskor",
        "name": "A közjogi akták",
        "role": "alap",
        "skill": "Hatáskör és intézményi logika",
        "clue": "3",
        "requires": [],
        "task": {
          "type": "sort",
          "prompt": "A hivatalokhoz érkezett ügyiratokat sorold a rendeltetési helyre. Hány szoros értelemben vett közös ügy van?",
          "groups": [
            "Közös ügy",
            "Magyar belügy",
            "Időszakos gazdasági megállapodás"
          ],
          "items": [
            {
              "s": "Külpolitikai diplomácia",
              "g": 0
            },
            {
              "s": "Közös hadsereg ügyei",
              "g": 0
            },
            {
              "s": "A közös had- és külügy kiadásainak pénzügye",
              "g": 0
            },
            {
              "s": "Magyar oktatási törvény",
              "g": 1
            },
            {
              "s": "Magyarországi igazságszolgáltatás",
              "g": 1
            },
            {
              "s": "Magyar közigazgatási reform",
              "g": 1
            },
            {
              "s": "Vám- és kereskedelmi szövetség megújítása",
              "g": 2
            },
            {
              "s": "Gazdasági megállapodás időszakos tárgyalása",
              "g": 2
            }
          ]
        },
        "hints": [
          "Nem az összes pénzügy közös.",
          "Az oktatás és a közigazgatás önálló.",
          "Három közös ügy: hadügy, külügy és ezek pénzügye."
        ],
        "explain": "Három szoros értelemben vett közös ügy: 3. A gazdasági megállapodást időszakosan újratárgyalták.",
        "icon": "⚖️",
        "x": 37,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "kvota",
        "name": "A delegáció könyvelése",
        "role": "alap",
        "skill": "Arányszámítás",
        "clue": "6",
        "requires": [
          "hatoskor"
        ],
        "task": {
          "type": "code",
          "prompt": "Fiktív közös kiadás: 200 egység. A kezdeti 70:30 osztrák–magyar kvóta szerint mennyit fizetne Magyarország, tízegységekben megadva?",
          "answers": [
            "6"
          ]
        },
        "hints": [
          "A magyar rész 30%.",
          "200 × 0,30 = 60.",
          "60 / 10 = 6."
        ],
        "explain": "A történeti arány 70:30, a 200-as összeg szemléltető. Hat tízegység: 6.",
        "icon": "🧮",
        "x": 69,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "nemzet",
        "name": "A nemzetiségi törvény kivonata",
        "role": "alap",
        "skill": "Jogi forráskritika",
        "clue": "2",
        "requires": [],
        "task": {
          "type": "multi",
          "prompt": "Az 1868-as törvény szerkesztett összefoglalója: egységes magyar politikai nemzet, magyar államnyelv, meghatározott helyi és kulturális nyelvhasználati lehetőségek. Melyik két következtetés helyes?",
          "options": [
            "A törvény elismerte az egyes nyelvek használatának bizonyos lehetőségeit.",
            "A nemzetiségek automatikusan területi autonómiát kaptak.",
            "Az egységes politikai nemzet elve nem azonos a kollektív területi önrendelkezéssel.",
            "Az 1868-as törvény az általános, titkos választójogot biztosította.",
            "A jogszabály teljesen megszüntetett minden nemzetiségi konfliktust."
          ],
          "answers": [
            0,
            2
          ]
        },
        "hints": [
          "A kulturális jog nem területi autonómia.",
          "A törvény nem választójogi reform volt.",
          "Az első és harmadik következtetés helyes."
        ],
        "explain": "Két helyes következtetés: 2. A törvény keretei és a tényleges végrehajtás nem azonosak.",
        "icon": "📜",
        "x": 6,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "nezo",
        "name": "Deák és Kossuth kettős dossziéja",
        "role": "alap",
        "skill": "Eltérő nézőpontok",
        "clue": "4",
        "requires": [
          "alku",
          "nemzet"
        ],
        "task": {
          "type": "match",
          "prompt": "A megfogalmazások történészi parafrázisok, nem Deák vagy Kossuth szó szerinti idézetei. Azonosítsd mind a négy értékelési szempontot.",
          "pairs": [
            [
              "Deák megközelítése",
              "Az adott erőviszonyok között az alkotmányosság helyreállítása"
            ],
            [
              "Kossuth aggálya",
              "A közös kül- és hadügyi keret az önállóságot korlátozza"
            ],
            [
              "Gazdasági mérleg",
              "A stabilitás, tőkeáramlás és közös piac lehetősége"
            ],
            [
              "Nemzetiségi mérleg",
              "A többnemzetiségű ország együttélési konfliktusainak megoldatlansága"
            ]
          ]
        },
        "hints": [
          "Deák elfogadta a közös ügyek keretét.",
          "Kossuth a birodalom sorsához kötött Magyarországot féltette.",
          "A jogi, gazdasági és nemzetiségi szempont nem azonos egymással."
        ],
        "explain": "Négy értékelési szempont: 4. A kiegyezésnek egyszerre voltak előnyei és korlátai.",
        "icon": "🪶",
        "x": 37,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "lada",
        "name": "A lezárt irattartó",
        "role": "lada",
        "skill": "Bizonyítékok szintézise",
        "clue": "",
        "requires": [
          "alku",
          "hatoskor",
          "kvota",
          "nemzet",
          "nezo"
        ],
        "task": {
          "type": "code",
          "prompt": "A bizottsági széf kódja: politikai fordulat évének utolsó jegye → közös ügyek száma → magyar kvóta tízegységben → nemzetiségi következtetések száma → a mérleg nézőpontjainak száma.",
          "answers": [
            "73624"
          ]
        },
        "hints": [
          "Az évszám az első.",
          "A közös ügyek után a pénzügy következik.",
          "7–3–6–2–4."
        ],
        "explain": "73624: közjog, gazdaság, kisebbségi jogok és politikai értékelés.",
        "icon": "🔒",
        "x": 69,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "ajto",
        "name": "A kijárat – szakértői döntés",
        "role": "ajto",
        "skill": "Érvelés és szintézis",
        "clue": "",
        "requires": [
          "lada"
        ],
        "task": {
          "type": "multi",
          "prompt": "Készítsetek szakértői összegzést. Mely állítások együttesen helytállóak?",
          "options": [
            "Magyarország alkotmányos önállósága jelentősen helyreállt.",
            "A közös hadügy és külügy korlátozta a teljes szuverenitást.",
            "A kiegyezés az általános, titkos választójogot is bevezette.",
            "A dinamikus gazdasági fejlődés mellett társadalmi és nemzetiségi feszültségek maradtak.",
            "A gazdasági megállapodás és a három közös ügy jogi természete teljesen azonos volt."
          ],
          "answers": [
            0,
            1,
            3
          ]
        },
        "hints": [
          "Válaszd szét az alkotmányosságot a teljes függetlenségtől.",
          "A gazdasági fejlődés nem szüntet meg automatikusan politikai konfliktusokat.",
          "Az 1., 2., 4. helytálló."
        ],
        "explain": "A Monarchia alkotmányos kerete egyszerre jelentett stabilitást és korlátozott szuverenitást.",
        "icon": "🚪",
        "x": 37,
        "y": 72,
        "w": 25,
        "h": 18
      }
    ],
    "debrief": "Írjatok két érvet a kiegyezés mellett, kettőt ellene. Milyen nézőpontból értékelitek a gazdasági és a nemzetiségi következményeket?",
    "exit": [
      {
        "q": "Melyik ügy nem volt szoros értelemben közös?",
        "o": [
          "Külügy",
          "Magyar oktatásügy",
          "A közös hadügyet fedező pénzügy"
        ],
        "a": 1
      },
      {
        "q": "Mi volt a kezdeti magyar kvóta?",
        "o": [
          "30%",
          "70%",
          "50%"
        ],
        "a": 0
      },
      {
        "q": "Miben különbözött Deák és Kossuth megközelítése?",
        "o": [
          "Ugyanazt gondolták mindenről.",
          "Kossuth elutasította az önrendelkezést.",
          "A reális kompromisszum és a szuverenitás kockázata eltérő hangsúlyt kapott."
        ],
        "a": 2
      }
    ],
    "lessonRefs": [
      {
        "id": "9928bd40-696b-442d-b06a-37073e9448c6:1200",
        "num": "7.5.1",
        "title": "7.5.1. A kiegyezés megszületésének okai",
        "path": "/tanulas/9928bd40-696b-442d-b06a-37073e9448c6/4?al=0"
      },
      {
        "id": "9928bd40-696b-442d-b06a-37073e9448c6:1201",
        "num": "7.5.2",
        "title": "7.5.2. A kiegyezés tartalma és értékelése",
        "path": "/tanulas/9928bd40-696b-442d-b06a-37073e9448c6/4?al=1"
      },
      {
        "id": "9928bd40-696b-442d-b06a-37073e9448c6:1253",
        "num": "7.6.4",
        "title": "7.6.4. Nemzetiségek a dualizmus korában",
        "path": "/tanulas/9928bd40-696b-442d-b06a-37073e9448c6/5?al=3"
      }
    ],
    "art": "detective.webp",
    "difficulty": "Emelt / haladó",
    "sourceNote": "A történet és a feladatlapokon szereplő mintairatok didaktikai rekonstrukciók, nem eredeti történeti dokumentumok. A számpéldák külön jelölve fiktívek."
  },
  {
    "id": "tf-atmenet-06",
    "title": "A nyilvánosság felszabadítása",
    "era": "6. A hidegháború kora",
    "place": "Történeti szerkesztőség • 1991 után",
    "bg": "szobak/escape-atmenet.webp",
    "minutes": 40,
    "intro": "Egy fiktív szerkesztőség rendszerváltoztatásról szóló különszámához az újságarchívumból többféle forrást hoztak. Nem elég dátumokat keresni: rekonstruáljátok a gazdasági, belpolitikai és nemzetközi folyamatokat, és különítsétek el a jogállami változásokat a gazdasági nehézségektől.",
    "objects": [
      {
        "id": "jelek",
        "name": "A változás kronológiája",
        "role": "alap",
        "skill": "Kronológia",
        "clue": "3",
        "requires": [],
        "task": {
          "type": "order",
          "prompt": "Rendezd a rendszerváltoztatás előzményeit és döntéseit időrendbe. A köztársaság kikiáltása napjának utolsó számjegye a bizonyíték.",
          "items": [
            "Gorbacsov reformpolitikájának kezdete",
            "Lakiteleki találkozó",
            "Kádár leváltása a párt éléről",
            "Nagy Imre újratemetése",
            "A Nemzeti Kerekasztal megállapodása",
            "A köztársaság kikiáltása",
            "Az első szabad országgyűlési választások"
          ]
        },
        "hints": [
          "1985 → 1987 → 1988.",
          "Nagy Imre újratemetése 1989 júniusában, a megállapodás szeptemberben történt.",
          "1989. október 23. a köztársaság kikiáltása; utána 1990 választása."
        ],
        "explain": "A dátum 1989. október 23.: a nap utolsó számjegye 3.",
        "icon": "🕰️",
        "x": 6,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "europa",
        "name": "A közép-európai hírlánc",
        "role": "alap",
        "skill": "Térbeli összevetés",
        "clue": "4",
        "requires": [],
        "task": {
          "type": "match",
          "prompt": "Párosítsd a négy országot / térséget a váltás különböző jellegű közéleti folyamataival.",
          "pairs": [
            [
              "Lengyelország",
              "Szolidaritás és 1989-es tárgyalásos átmenet"
            ],
            [
              "Csehszlovákia",
              "Charta 77, majd bársonyos forradalom"
            ],
            [
              "NDK",
              "A berlini fal megnyitása, majd a német újraegyesítés"
            ],
            [
              "Magyarország",
              "Ellenzéki és Nemzeti Kerekasztal, majd szabad választás"
            ]
          ]
        },
        "hints": [
          "A Szolidaritás Lengyelországhoz kötődik.",
          "Havel és Charta 77 Csehszlovákiához.",
          "Berlin az NDK; Kerekasztal Magyarország."
        ],
        "explain": "Négy eltérő országos kapcsolat: 4. A demokratikus átmenetek nem azonos módon zajlottak.",
        "icon": "🗺️",
        "x": 37,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "okok",
        "name": "A válság három aktája",
        "role": "alap",
        "skill": "Többszintű okság",
        "clue": "2",
        "requires": [
          "europa"
        ],
        "task": {
          "type": "sort",
          "prompt": "Besorolás: a gazdasági vagy társadalmi belső okot, a nemzetközi feltételt, illetve az átalakulás intézményi következményét válaszd. Hány belső gazdasági-társadalmi válságtényező szerepel?",
          "groups": [
            "Belső válságtényező",
            "Nemzetközi feltétel",
            "Intézményi következmény"
          ],
          "items": [
            {
              "s": "Eladósodás és infláció",
              "g": 0
            },
            {
              "s": "Az életszínvonal romlása, a kádári alku megrendülése",
              "g": 0
            },
            {
              "s": "Gorbacsov glasznoszty- és peresztrojka-politikája",
              "g": 1
            },
            {
              "s": "A szovjet vezetés változó viszonya a kelet-közép-európai országokhoz",
              "g": 1
            },
            {
              "s": "Többpárti szabad választás",
              "g": 2
            },
            {
              "s": "Független alkotmányossági kontroll létrejötte",
              "g": 2
            }
          ]
        },
        "hints": [
          "A belső válság nem azonos a külpolitikai mozgástérrel.",
          "A választás a változás intézményi eredménye.",
          "Két-két tétel tartozik minden csoporthoz."
        ],
        "explain": "Két belső válságtényező: 2. A változás sok ok egymásra hatásából következett.",
        "icon": "📰",
        "x": 69,
        "y": 12,
        "w": 25,
        "h": 18
      },
      {
        "id": "jogallam",
        "name": "A kerekasztal dossziéja",
        "role": "alap",
        "skill": "Intézményi forráskritika",
        "clue": "5",
        "requires": [
          "jelek"
        ],
        "task": {
          "type": "multi",
          "prompt": "Didaktikai összefoglaló: a parlamentáris demokrácia jogállami működéséhez melyik ÖT rendelkezés illeszkedik?",
          "options": [
            "Többpárti, versengő választás.",
            "Bíróságok függetlensége.",
            "Alkotmányossági kontroll.",
            "Az egypárt kizárólagos, ellenőrizhetetlen vezető szerepe.",
            "Szabad véleménynyilvánítás és egyesülés.",
            "Jogszabály által korlátozott közhatalom.",
            "A bírósági döntések pártutasítás alapján születnek."
          ],
          "answers": [
            0,
            1,
            2,
            4,
            5
          ]
        },
        "hints": [
          "A jogállam a hatalmat is korlátozza.",
          "A pártutasítás nem fér össze a független bírósággal.",
          "Helyes az 1., 2., 3., 5., 6."
        ],
        "explain": "Öt alkotmányos intézményi alapelv: 5. A többpártrendszer szükséges, de önmagában nem elegendő a jogállamhoz.",
        "icon": "⚖️",
        "x": 6,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "graf",
        "name": "A gazdasági változás mérlege",
        "role": "alap",
        "skill": "Adatértelmezés",
        "clue": "6",
        "requires": [
          "okok",
          "jogallam"
        ],
        "task": {
          "type": "code",
          "prompt": "Fiktív települési modell, nem országos történeti adat: az aktív korú népesség mindkét évben 1000 fő. Regisztrált munkanélküliek: első év 20 fő, második év 80 fő. Hány százalékponttal nőtt a munkanélküliek aránya az aktív korúak között? Csak számot írj.",
          "answers": [
            "6"
          ]
        },
        "hints": [
          "20/1000 = 2%; 80/1000 = 8%.",
          "Százalékpontot kérünk, nem relatív százalékos növekedést.",
          "8 − 2 = 6 százalékpont."
        ],
        "explain": "A minta aránya 2%-ról 8%-ra nőtt: 6 százalékpont. Fiktív példa a társadalmi költségek elemzésére.",
        "icon": "📊",
        "x": 37,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "lada",
        "name": "A lezárt irattartó",
        "role": "lada",
        "skill": "Bizonyítékok szintézise",
        "clue": "",
        "requires": [
          "jelek",
          "europa",
          "okok",
          "jogallam",
          "graf"
        ],
        "task": {
          "type": "code",
          "prompt": "A különszám ellenőrző kódja: belső válságtényezők száma → összevetett országok száma → köztársasági nap utolsó számjegye → jogállami rendelkezések száma → a fiktív munkanélküliségi arány változása százalékpontban.",
          "answers": [
            "24356"
          ]
        },
        "hints": [
          "A válság és a nemzetközi összevetés az első kettő.",
          "Az október 23-i dátum után jönnek a jogállami elvek.",
          "2–4–3–5–6."
        ],
        "explain": "24356: gazdasági okok, tágabb környezet, politikai fordulat, intézmények és társadalmi következmények.",
        "icon": "🔒",
        "x": 69,
        "y": 42,
        "w": 25,
        "h": 18
      },
      {
        "id": "ajto",
        "name": "A kijárat – szakértői döntés",
        "role": "ajto",
        "skill": "Érvelés és szintézis",
        "clue": "",
        "requires": [
          "lada"
        ],
        "task": {
          "type": "multi",
          "prompt": "A különszámot csak akkor publikáljátok, ha a záró elemzés minden igaz állítását kiválasztjátok.",
          "options": [
            "Magyarországon a tárgyalásos átmenet az egypártrendszer megszűnéséhez és szabad választáshoz vezetett.",
            "A piacgazdasági átalakulás mindenki számára azonnal magasabb életszínvonalat garantált.",
            "A szovjet reformok és a nemzetközi helyzet módosulása tágította a hazai politikai mozgásteret.",
            "A demokratikus intézményi átalakulás és a gazdasági megrázkódtatás egymás mellett jelentkezhetett.",
            "A jogállam azt jelenti, hogy a közhatalomnak nincs jogi korlátja."
          ],
          "answers": [
            0,
            2,
            3
          ]
        },
        "hints": [
          "A politikai jogok és a gazdasági eredmények eltérő mutatók.",
          "A nemzetközi helyzet fontos feltétel.",
          "Az 1., 3., 4. állítás igaz."
        ],
        "explain": "A demokratikus átmenet politikai eredményei és a piacgazdaság kiépülésének társadalmi költségei külön értékelendők.",
        "icon": "🚪",
        "x": 37,
        "y": 72,
        "w": 25,
        "h": 18
      }
    ],
    "debrief": "Mi tette lehetővé a magyar átmenet tárgyalásos jellegét? Mi az eltérés a politikai szabadság és a gazdasági biztonság között? Hasonlítsatok össze két közép-európai utat.",
    "exit": [
      {
        "q": "Melyik esemény történt 1989. október 23-án?",
        "o": [
          "Első szabad választások",
          "A köztársaság kikiáltása",
          "Varsói Szerződés megszűnése"
        ],
        "a": 1
      },
      {
        "q": "Mit jelent a jogállam?",
        "o": [
          "A hatalmat is korlátozó jogrend",
          "A párt korlátlan vezető szerepe",
          "Minden állami tulajdon megszüntetése"
        ],
        "a": 0
      },
      {
        "q": "Melyik országban jött létre a Szolidaritás?",
        "o": [
          "NDK",
          "Magyarország",
          "Lengyelország"
        ],
        "a": 2
      }
    ],
    "lessonRefs": [
      {
        "id": "bc2c4659-bc56-4160-8380-9e0a11d9f3ab:1401",
        "num": "8.9.2",
        "title": "8.9.2. Rendszerváltás Közép-Kelet-Európában",
        "path": "/tanulas/bc2c4659-bc56-4160-8380-9e0a11d9f3ab/8?al=1"
      },
      {
        "id": "a0b3d019-d854-4e0f-a4fd-bcafcae7d35c:1250",
        "num": "10.6.1",
        "title": "10.6.1. A rendszerváltás tartalma és következményei",
        "path": "/tanulas/a0b3d019-d854-4e0f-a4fd-bcafcae7d35c/5?al=0"
      }
    ],
    "art": "modern.webp",
    "difficulty": "Emelt / haladó",
    "sourceNote": "A történet és a feladatlapokon szereplő mintairatok didaktikai rekonstrukciók, nem eredeti történeti dokumentumok. A számpéldák külön jelölve fiktívek."
  }
];
