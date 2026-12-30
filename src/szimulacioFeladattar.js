// Érettségi szimuláció, saját feladatok. A feladatsor nagyobb része a lexikából és az Esszéműhelyből áll össze (src/szimulacio.js).
// Szintjelölés: 'mind' közép- és emelt szinten is szerepelhet, 'emelt' csak emelt szinten.
// Mindenhol az első válasz a helyes, a sorrendet az összeállító keveri.

// Forráselemző alapfeladatok korszakonként (1–7). A rossz válaszok a szomszédos korszakok feladataiból jönnek.
export const TORI_FORRAS = [
  {szint: 'mind', korszak: 1, tema: "Athéni demokrácia", forras: "A népgyűlésen minden szabad polgár felszólalhatott, a tisztségeket gyakran sorsolással töltötték be.", ido: "Kr. e. 5. század", kihez: "Periklész", hatas: "A polgárok közvetlen részvétele erősödött a közügyekben"},
  {szint: 'mind', korszak: 1, tema: "Római köztársaság", forras: "A szenátus és a népgyűlések mellett két consul vezette az államot, hatalmukat egymás korlátozta.", ido: "Kr. e. 509", kihez: "consul", hatas: "A hatalommegosztás megakadályozta az egyeduralmat"},
  {szint: 'mind', korszak: 1, tema: "Kereszténység", forras: "A milánói rendelet szabad vallásgyakorlást adott, később a kereszténység lett a birodalom hivatalos vallása.", ido: "313", kihez: "Nagy Konstantin", hatas: "Az egyház szervezete beépült a birodalom életébe"},
  {szint: 'mind', korszak: 2, tema: "Iszlám világ", forras: "A kereskedőutak mentén városok, iskolák és könyvtárak fejlődtek, a tudományok virágoztak.", ido: "7. század", kihez: "Mohamed", hatas: "Az arab kultúra közvetítő szerepet kapott Európa felé"},
  {szint: 'mind', korszak: 2, tema: "Honfoglalás", forras: "A magyar törzsek a Kárpát-medencében telepedtek le, majd kalandozó hadjáratokat vezettek nyugatra.", ido: "895", kihez: "Árpád", hatas: "Kialakult a magyar szállásterület a Kárpát-medencében"},
  {szint: 'mind', korszak: 2, tema: "Szent István állama", forras: "A király vármegyéket és püspökségeket szervezett, törvényekkel erősítette a keresztény államot.", ido: "1000", kihez: "Szent István", hatas: "Magyarország a keresztény Európa részévé vált"},
  {szint: 'mind', korszak: 2, tema: "Tatárjárás", forras: "A mongol seregek feldúlták az országot, a király a tengerpartra menekült, majd újjáépítés kezdődött.", ido: "1241", kihez: "IV. Béla", hatas: "Várépítés és telepítések indultak a védelem erősítésére"},
  {szint: 'mind', korszak: 3, tema: "Földrajzi felfedezések", forras: "Az óceáni hajózás új kereskedelmi utakat nyitott, Amerika kincsei Európába áramlottak.", ido: "1492", kihez: "Kolumbusz Kristóf", hatas: "A világkereskedelem súlypontja az Atlanti-óceánra került"},
  {szint: 'mind', korszak: 3, tema: "Reformáció", forras: "A búcsúcédulák elleni fellépés egyházszakadáshoz és új felekezetek kialakulásához vezetett.", ido: "1517", kihez: "Luther Márton", hatas: "Európa vallási egysége megszűnt"},
  {szint: 'mind', korszak: 3, tema: "Mohács és három részre szakadás", forras: "A király elesett a csatában, az ország középső része oszmán uralom alá került.", ido: "1526", kihez: "II. Lajos", hatas: "Az ország három részre szakadt"},
  {szint: 'mind', korszak: 3, tema: "Erdélyi Fejedelemség", forras: "A fejedelemség a két nagyhatalom között egyensúlyozva őrizte belső önállóságát.", ido: "1541", kihez: "Bethlen Gábor", hatas: "Erdély a magyar kultúra egyik központja maradt"},
  {szint: 'mind', korszak: 3, tema: "Rákóczi-szabadságharc", forras: "A kuruc seregek a Habsburg-uralom ellen harcoltak, a szabadságharc szatmári békével zárult.", ido: "1703", kihez: "II. Rákóczi Ferenc", hatas: "A rendi jogok egy része megmaradt"},
  {szint: 'mind', korszak: 4, tema: "Ipari forradalom", forras: "A gőzgép és a gyárak átalakították a termelést, a városok gyorsan növekedtek.", ido: "18. század vége", kihez: "gőzgép", hatas: "Kialakult a gyári munkásság és a nagyvárosi életforma"},
  {szint: 'mind', korszak: 4, tema: "Széchenyi reformjai", forras: "Hitel, közlekedés és intézmények fejlesztésével a polgári átalakulást készítette elő.", ido: "1830", kihez: "Széchenyi István", hatas: "Megindult a reformkor modernizációs programja"},
  {szint: 'mind', korszak: 4, tema: "1848–49 szabadságharc", forras: "Az áprilisi törvények polgári államot teremtettek, a szabadságharcot külső segítséggel verték le.", ido: "1848", kihez: "Kossuth Lajos", hatas: "A jobbágyfelszabadítás eredménye megmaradt"},
  {szint: 'mind', korszak: 4, tema: "Kiegyezés és dualizmus", forras: "Magyarország belső önállóságot kapott a Monarchián belül, közös ügyekkel.", ido: "1867", kihez: "Deák Ferenc", hatas: "Gyors gazdasági és városi fejlődés indult"},
  {szint: 'mind', korszak: 4, tema: "Nemzetállamok", forras: "Az egységes Németország és Olaszország létrejötte átrendezte Európa hatalmi viszonyait.", ido: "1871", kihez: "Bismarck", hatas: "Új nagyhatalmak jelentek meg Európában"},
  {szint: 'mind', korszak: 5, tema: "Első világháború", forras: "A szövetségi rendszerek szembenállása világméretű háborúhoz vezetett.", ido: "1914", kihez: "szövetségi rendszerek", hatas: "Négy birodalom omlott össze"},
  {szint: 'mind', korszak: 5, tema: "Trianon", forras: "A békeszerződés Magyarország területének és lakosságának nagy részét elcsatolta.", ido: "1920", kihez: "trianoni béke", hatas: "Milliók kerültek kisebbségi sorba"},
  {szint: 'mind', korszak: 5, tema: "Náci Németország", forras: "A diktatúra faji ideológiára épült, terjeszkedése újabb világháborúhoz vezetett.", ido: "1933", kihez: "Hitler", hatas: "Európa békéje összeomlott"},
  {szint: 'mind', korszak: 5, tema: "Holokauszt Magyarországon", forras: "A zsidó lakosságot gettókba zárták, majd deportálták, többségüket meggyilkolták.", ido: "1944", kihez: "deportálás", hatas: "Százezrek estek áldozatul"},
  {szint: 'mind', korszak: 6, tema: "Hidegháború", forras: "A két szuperhatalom katonai szövetségei szemben álltak, közvetlen háború nélkül.", ido: "1947", kihez: "NATO és Varsói Szerződés", hatas: "Európa kettéosztottsága évtizedekig tartott"},
  {szint: 'mind', korszak: 6, tema: "1956-os forradalom", forras: "A felkelést szovjet csapatok verték le, sokan emigráltak, megtorlás következett.", ido: "1956", kihez: "Nagy Imre", hatas: "A Kádár-rendszer kiépülése következett"},
  {szint: 'mind', korszak: 6, tema: "Kádár-korszak", forras: "A konszolidáció után az életszínvonal lassan emelkedett, a politikai szabadság korlátozott maradt.", ido: "1956 után", kihez: "Kádár János", hatas: "A rendszer elfogadottsága a fogyasztásra épült"},
  {szint: 'mind', korszak: 7, tema: "Rendszerváltás", forras: "A többpártrendszer és a piacgazdaság kiépülésével Magyarország demokratikus állammá vált.", ido: "1989", kihez: "Antall József", hatas: "Megtörténtek az első szabad választások"},
  {szint: 'mind', korszak: 7, tema: "Európai integráció", forras: "Az európai államok gazdasági és politikai együttműködése egyre szorosabbá vált.", ido: "1993", kihez: "Európai Unió", hatas: "Közös piac és közös intézmények működnek"},
  {szint: 'mind', korszak: 7, tema: "Magyarság a Kárpát-medencében", forras: "A határon túli magyar közösségek nyelvük és kultúrájuk megőrzésére törekszenek.", ido: "1920 után", kihez: "kisebbségi lét", hatas: "A nemzetpolitika központi kérdéssé vált"},
];

// Egymással összetéveszthető témapárok, ezek nem lehetnek egymás rossz válaszai.
export const NEM_EGYUTT = [
  ['Mohács és három részre szakadás', 'Erdélyi Fejedelemség'], ['1956-os forradalom', 'Kádár-korszak'], ['Trianon', 'Magyarság a Kárpát-medencében'],
  ['Náci Németország', 'Holokauszt Magyarországon'], ['Széchenyi reformjai', '1848–49 szabadságharc'], ['1848–49 szabadságharc', 'Kiegyezés és dualizmus'],
];

// Vegyes földrajzi kérdések
export const FOLD_VEGYES = [
  {szint: 'mind', kerdes: "Egy térképen 1 centiméter 5 kilométernek felel meg. Mekkora a valóságban 4 centiméteres távolság?", valaszok: ["20 kilométer","9 kilométer","15 kilométer","25 kilométer"]},
  {szint: 'mind', kerdes: "Mi okozza az évszakok váltakozását?", valaszok: ["A Föld tengelyferdesége és keringése","A Föld és a Nap távolságának nagy változása","A Hold keringése","A légkör mozgása"]},
  {szint: 'mind', kerdes: "Melyik folyamat hozza létre a vulkáni hegységeket?", valaszok: ["A magma felszínre törése és megszilárdulása","A folyók hordaléklerakása","A szél munkája","A jégtakaró mozgása"]},
  {szint: 'mind', kerdes: "Melyik éghajlaton jellemző a forró, száraz nyár és az enyhe, csapadékos tél?", valaszok: ["Mediterrán éghajlat","Óceáni éghajlat","Szavanna éghajlat","Tundra éghajlat"]},
  {szint: 'mind', kerdes: "Mi a vízgyűjtő terület?", valaszok: ["Az a terület, ahonnan a víz egy folyóba gyűlik","A folyó torkolata","A tengerpart sávja","A talajvíz rétege"]},
  {szint: 'mind', kerdes: "Mit mutat a természetes szaporodás?", valaszok: ["A születések és halálozások különbségét","A bevándorlók számát","A népsűrűséget","A városlakók arányát"]},
  {szint: 'mind', kerdes: "Melyik tényező segíti leginkább a nagyvárosok növekedését?", valaszok: ["Munkahelyek és szolgáltatások koncentrációja","Mezőgazdasági földterület bősége","Alacsony népsűrűség","Távolság a közlekedési utaktól"]},
  {szint: 'mind', kerdes: "Melyik gazdasági szektorba tartozik a szoftverfejlesztés?", valaszok: ["Kvaterner szektor","Primer szektor","Szekunder szektor","Tercier szektor"]},
  {szint: 'mind', kerdes: "Melyik táj található a Duna és a Tisza között?", valaszok: ["Duna–Tisza köze","Kisalföld","Mezőföld","Dráva menti síkság"]},
  {szint: 'mind', kerdes: "Melyik folyó torkollik a Fekete-tengerbe?", valaszok: ["Duna","Rajna","Elba","Visztula"]},
  {szint: 'mind', kerdes: "Melyik gáz tartozik az üvegházhatású gázok közé?", valaszok: ["Szén-dioxid","Oxigén","Nitrogén","Argon"]},
  {szint: 'mind', kerdes: "Melyik ország fővárosa Bécs?", valaszok: ["Ausztria","Csehország","Szlovákia","Szlovénia"]},
];

// Topográfiai alapkérdések
export const FOLD_TOPO = [
  {szint: 'mind', kerdes: "Melyik város Magyarország fővárosa?", valaszok: ["Budapest","Debrecen","Szeged","Pécs"]},
  {szint: 'mind', kerdes: "Melyik folyóba torkollik a Tisza?", valaszok: ["Duna","Dráva","Száva","Maros"]},
  {szint: 'mind', kerdes: "Melyik város Ausztria fővárosa?", valaszok: ["Bécs","Prága","Pozsony","Ljubljana"]},
  {szint: 'mind', kerdes: "Melyik a Balaton legnagyobb befolyója?", valaszok: ["Zala","Sió","Rába","Ipoly"]},
  {szint: 'mind', kerdes: "Melyik Európa leghosszabb folyója?", valaszok: ["Volga","Duna","Rajna","Elba"]},
  {szint: 'emelt', kerdes: "Melyik a Kárpátok legmagasabb csúcsa?", valaszok: ["Gerlachfalvi-csúcs","Kékes","Nagy-Hideg-hegy","Csóványos"]},
  {szint: 'mind', kerdes: "Melyik város Olaszország fővárosa?", valaszok: ["Róma","Milánó","Nápoly","Velence"]},
  {szint: 'mind', kerdes: "Melyik a Földközi-tenger legnagyobb szigete?", valaszok: ["Szicília","Ciprus","Málta","Kréta"]},
  {szint: 'mind', kerdes: "Debrecen melyik vármegye székhelye?", valaszok: ["Hajdú-Bihar","Szabolcs-Szatmár-Bereg","Békés","Jász-Nagykun-Szolnok"]},
  {szint: 'mind', kerdes: "Hogyan változik a Duna folyásiránya Magyarországon?", valaszok: ["Nyugat–keleti, majd észak–déli","Észak–déli, majd nyugat–keleti","Végig nyugat–keleti irányú","Végig észak–déli irányú"]},
];
