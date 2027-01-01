// Emelt szintű szóbeli érettségi témakörök: a hivatalos 2027-es tematika
// 30 témaköre hat egységben, 20 perces felelethez kidolgozva.
// A témakörcímek forrása: Oktatási Hivatal, 2027. tavaszi vizsgaidőszak
// nyilvános anyagai (közzétéve 2026. december 17.).
// A kidolgozások saját megfogalmazásúak, a források a KorTér
// forráskártyáira hivatkoznak (id alapján, /forrasok/:id).
export const EMELT_TETELEK = [
 {
  "id": "emelt-2027-01",
  "sorszam": 1,
  "egyseg": "I. Gazdaság, gazdaságpolitika, anyagi kultúra",
  "temakor": "I. Gazdaság, gazdaságpolitika, anyagi kultúra",
  "temakorKod": 1,
  "cim": "Mezőgazdasági és ipari termelés, kereskedelem a középkorban és a kora újkori Európában",
  "bontas": [
   "Mezőgazdasági termelés a középkorban",
   "Ipari termelés és kézművesség",
   "Kereskedelem és városfejlődés",
   "Átalakulás a kora újkorban, a világgazdaság születése"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be, hogyan szervezte az uradalom a középkori mezőgazdasági termelést és a paraszti szolgáltatásokat.",
   "Értékelje a mezőgazdasági technika újításainak hatását a terméshozamra, a népességre és a munkamegosztásra.",
   "Magyarázza meg, miért vált a város a kézműves ipar és a kereskedelem központjává, és milyen szerepet játszottak a céhek.",
   "Hasonlítsa össze a középkori kereskedelem térségeit a kora újkori óceáni kereskedelemmel és a világgazdaság kialakulásával.",
   "Vizsgálja meg, hogyan hatott a felfedezések utáni árforradalom és munkamegosztás Európa nyugati és keleti térségeire."
  ],
  "reqs": [
   "2.2",
   "3.1"
  ],
  "leckek": [
   "2.2.2 A középkori uradalom jellemző vonásai",
   "2.2.3 A mezőgazdasági technika fejlődésének néhány jellemző mozzanata a X-XI. században",
   "2.2.5 A középkori kereskedelem sajátosságai",
   "3.1.1 A nagy földrajzi felfedezések legfontosabb állomásai"
  ],
  "bevezetes": "A tétel a középkori és a kora újkori Európa anyagi életének három pillérét, a mezőgazdaságot, a kézműves ipart és a kereskedelmet vizsgálja együtt. A kérdés nem az, hogy melyik ágazat volt fontosabb, hanem az, hogyan kapcsolódtak össze egy önellátásra berendezkedett, majd egyre inkább piacra termelő rendszerben. Feleletemben először az uradalomra épülő mezőgazdaságot és annak technikai változásait mutatom be, ezután a városi ipar és a céhek világát, majd a kereskedelmi hálózatok átrendeződését. Végül azt vizsgálom, hogyan vezetett a felfedezések kora a világgazdaság születéséhez, és miért érintette ez eltérően Európa nyugati és keleti térségeit. A felelet során külön figyelmet fordítok arra, hogy a termelés, a kereskedelem és a társadalmi viszonyok összefüggését adatokkal és példákkal támasszam alá. A forrásértelmezésben az uradalmi rend és a felfedezések korának ellentétét is bemutatom.",
  "targyalas": [
   {
    "cim": "Az uradalom és a középkori mezőgazdaság rendje",
    "perc": 3,
    "pontok": [
     "A kora középkori gazdaság alapja az uradalom volt, amely a földesúr majorságából és a jobbágyok által művelt telkekből állt. A jobbágy a föld használatáért robottal, terményjáradékkal és később pénzjáradékkal tartozott, emellett a földesúr bíráskodása alá tartozott. Ez a rendszer a termelés és a fogyasztás nagy részét helyi keretek között tartotta, ezért a távolsági kereskedelem szerepe sokáig korlátozott maradt. A majorság és a jobbágytelek aránya vidékenként eltért, ezért az uradalmi rend egységes képként nem kezelhető, ahogyan azt a korabeli uradalmi összeírások és a szolgáltatások rendje is mutatja.",
     "A termelés színvonalát a technika szabta meg, ezért a 10. és 11. századi újítások döntő jelentőségűek voltak. A nehézeke mélyebben forgatta a kötött talajt, a szügyhám és a patkó növelte a lovak vonóerejét, a vízimalom pedig az emberi és állati munkát tehermentesítette. Ezek együtt emelték a termelékenységet, és lehetővé tették, hogy kevesebb ember munkája több élelmiszert állítson elő. A malmok és az igásállatok elterjedése a falusi munka szervezetét is átalakította, miközben a szerszámok készítése a falusi kovácsok munkáját is igényelte.",
     "A háromnyomásos gazdálkodás elterjedése szintén a hozamok növekedését szolgálta, mert az őszi és tavaszi vetés mellett az ugar pihentette a földet. A jobb termés népességnövekedést indított el, a többlet pedig városok ellátását és kézművesek eltartását tette lehetővé. A mezőgazdasági fejlődés tehát nem önmagában állt, hanem a városfejlődés és a kereskedelem fellendülésének előfeltétele volt. A hozamok növekedése a gabonatermesztés mellett az állattartás bővülését is lehetővé tette, ami a paraszti háztartások táplálkozását és állatállományát is javította.",
     "A kolostorok és a királyi birtokok mintagazdaságként is működtek, mert írásbeli rendjük és nagyobb szervezőképességük miatt új módszereket próbálhattak ki. A Capitulare de villis Nagy Károly korából részletes előírásokat ad a királyi uradalmak vetéséről, állatállományáról és kézműveseiről. A forrás ugyanakkor királyi birtokot mutat, ezért nem általánosítható minden földesúri uradalomra. A királyi birtokok rendje a későbbi földesúri gazdálkodás számára is mintát adott, és ez a szervezeti minta a kisebb birtokok számára is követendő példaként szolgált.",
     "A paraszti gazdálkodás mindennapjait az évszakok rendje és a közösségi munkák, például a közös legeltetés és az aratás szervezése határozta meg. A faluközösség a határhasználat szabályaival a termelés rendjét is biztosította, mert a nyomásos rendszer csak közös megállapodással működött. A mezőgazdaság tehát egyszerre volt technikai, társadalmi és jogi rendszer, amely a városi jogrend és a piaci forgalom biztonságát együtt teremtette meg."
    ]
   },
   {
    "cim": "A város születése, a kézműves ipar és a céhek",
    "perc": 2,
    "pontok": [
     "A 11. és 12. századtól a mezőgazdasági többlet és a kereskedelmi utak mentén újra városok alakultak ki Európa nyugati részén. A város piachelyet, vásártartási jogot és jogi védelmet kínált, ezért kézművesek és kereskedők telepedtek le benne. A városi szabadság önkormányzatot, saját jogot és a földesúri terhek megváltását jelentette, ami a polgári státusz alapja lett. A városalapítás gyakran királyi vagy földesúri kiváltságlevéllel történt, amely a jogokat rögzítette, miközben a céhek közötti versengés a szakmák határait is rögzítette.",
     "A városi ipar a céhek keretei között szerveződött, amelyek egy szakma mestereit fogták össze. A céh szabályozta a termékek minőségét, az árakat, a munkaidőt és az inasok képzését, ezzel védte a fogyasztót és a mesterek megélhetését is. Ugyanakkor korlátozta a versenyt, nehezítette az újításokat és kizárta a céhen kívülieket, ezért egyszerre volt a minőség őre és a fejlődés féke. A mesterré válás feltételei a céhek zártságát is növelték, ahol a nyersanyag és a késztermék útja a kereskedelmi hálózatokat is kirajzolta.",
     "A kézművesség szakosodása egyre finomodott, a kovácsok, takácsok, tímárok és ötvösök külön utcákban dolgoztak. A posztóipar Flandriában és Észak-Itáliában már távolsági piacra termelt, mert a gyapjú és a festőanyagok is kereskedelem útján érkeztek. A város tehát nem önellátó sziget volt, hanem a nyersanyagokat és késztermékeket mozgató hálózat csomópontja. A posztóipar a festőanyagok kereskedelmével együtt a távolsági kapcsolatokat erősítette, és az építkezések a városi polgárság vagyonának látható bizonyítékai lettek.",
     "A városok anyagi kultúrája a gazdaság erejét is megmutatta, a városházak, céhházak és gótikus székesegyházak építése jelentős tőkét igényelt. A templomépítés egyszerre volt vallási tett, városi önreprezentáció és munkalehetőség a kézművesek számára. A középkori ipar ezért nem választható el a város társadalmi és kulturális életétől. Az építkezések a kőfaragók és ácsok vándorló munkáját is igényelték, amelyek a tengeri szállítás kockázatát közös szabályokkal csökkentették.",
     "A városi élet anyagi kultúráját a lakóházak, a piacok és a közkutak is formálták, a vízellátás és a hulladék kezelése a sűrű település új gondjait hozta. A városi tanács rendeletei a piac rendjét, az árakat és a tűzvédelmet szabályozták. A város így a gazdasági élet mellett a közigazgatás új formáit is megteremtette, ahogyan a váltók elterjedése a pénzforgalom gyorsulását is jelzi."
    ]
   },
   {
    "cim": "A középkori kereskedelem hálózatai",
    "perc": 2,
    "pontok": [
     "A középkori távolsági kereskedelem két fő térségben összpontosult, a Földközi-tenger medencéjében és az Északi-tenger valamint a Balti-tenger partvidékén. Velence és Genova a levantei fűszereket és selyemárukat közvetítette, a Hanza-szövetség városai pedig gabonát, heringet, fát és prémeket szállítottak. A két térséget szárazföldi vásárok, elsősorban a champagne-i vásárok kötötték össze. A Hanza városai közös érdekvédelemmel léptek fel a kereskedelmi kiváltságokért, miközben a nagykereskedelem haszna a kikötővárosokban összpontosult.",
     "A kereskedelmet a pénzhasználat terjedése és új üzleti formák könnyítették meg. A váltó és a hitellevél csökkentette a készpénz szállításának kockázatát, a kereskedelmi társaságok pedig megosztották a vállalkozók között a veszteség veszélyét. Ezek a megoldások a későbbi kapitalista gazdaság előzményei voltak, mert a tőke mozgását és a kockázat kezelését tették hatékonyabbá. A hitelformák a zsidó és olasz pénzemberek szerepét is növelték a városokban, ami a földesurak és a parasztok közötti alkuk új formáit hozta létre.",
     "A kereskedelem mégsem vált a gazdaság egészét meghatározó erővé, mert a lakosság döntő többsége falvakban élt és élelmiszert termelt. A szállítás lassú és drága volt, ezért főként nagy értékű, kis térfogatú áruk mozogtak nagy távolságra. A tömeges gabonakereskedelem csak a vízi utak mentén volt gazdaságos, a szárazföldi fuvarozás költsége a helyi piacoknak kedvezett. A helyi piacok a falusi termelők és a városi fogyasztók találkozását biztosították, és a térképek javulása a hajózás biztonságát is növelte.",
     "A 14. század válságai megmutatták a rendszer sebezhetőségét is. Az éhínségek, a pestis és a háborúk a népesség jelentős részét elpusztították, a munkaerőhiány miatt a földesurak bérleti formákkal és pénzjáradékkal igyekeztek megtartani a parasztokat. A válság így nyugaton a jobbágyi kötöttségek lazulását segítette, miközben a kereskedelmi városok egy része megőrizte erejét. A munkaerőhiány a bérek emelkedését is magával hozta a városokban, ahol a kereskedelmi monopóliumok az államok bevételét is gyarapították.",
     "A vásárok időpontját az egyházi ünnepek és a mezőgazdasági munkák rendje befolyásolta, a kereskedők karavánokban és fegyveres kísérettel utaztak. A vámok és útdíjak a kereskedelem költségét növelték, a földesurak és városok bevételeként azonban a hatalmi rend részét alkották. A kereskedelem szabadsága ezért kiváltságokon és megállapodásokon nyugodott, miközben az őslakos társadalmak ellenállása a hódítás ütemét is befolyásolta."
    ]
   },
   {
    "cim": "A kora újkor fordulata és a világgazdaság születése",
    "perc": 3,
    "pontok": [
     "A 15. század végén a portugál és spanyol expedíciók új tengeri utakat nyitottak, Dias 1488-ban megkerülte Afrika déli csúcsát, Kolumbusz 1492-ben Amerikába jutott, Vasco da Gama 1498-ban tengeri úton érte el Indiát. A felfedezések mögött a fűszerkereskedelem közvetítőinek kikerülése, a nemesfémhiány és a központosuló államok bevételigénye állt. A karavella, az iránytű és a térképezés fejlődése adta meg a technikai lehetőséget. A tengeri utak a fűszerek árát csökkentették, ami a fogyasztást bővítette, ami az európai mezőgazdaság szerkezetét hosszú távon is átalakította.",
     "Az új útvonalak a kereskedelem súlypontját a Földközi-tengerről az Atlanti-óceán partjaira helyezték át. Antwerpen, Amszterdam és London kikötői felvirágoztak, Velence és Genova szerepe viszont visszaszorult. A gyarmatokról érkező ezüst, cukor, dohány és fűszerek olyan mennyiségben áramlottak Európába, amely korábban elképzelhetetlen volt. A kikötővárosok raktárai és hajógyárai a kereskedelem infrastruktúráját adták, ahogyan a királyi pénzverés bővülése a forgalom növekedését követte.",
     "A gyarmatosítás két fő modellje alakult ki, a portugál kereskedelmi telepekre és tengeri monopóliumra épített, a spanyol területi birodalmat szervezett az encomienda rendszerével. Mindkét modell erőszakra és az őslakos népek kizsákmányolására épült, a járványok és a kényszermunka demográfiai katasztrófát okoztak Amerikában. A munkaerőhiányra válaszul megindult az afrikai rabszolgák Amerikába szállítása, amely a világgazdaság egyik legsötétebb alapja lett. A rabszolga-kereskedelem a gyarmati ültetvények munkaerőigényéhez kapcsolódott, miközben a központi térségek ipara a periféria piacaira is támaszkodott.",
     "A kolumbuszi csere kétirányú folyamat volt, Amerikából burgonya, kukorica, paradicsom és dohány érkezett Európába, Európából gabona, háziállatok és járványok jutottak Amerikába. Az új növények hosszabb távon az európai élelmiszerellátást is átalakították, mert a burgonya és a kukorica gyengébb földeken is termett. A csere tehát egyszerre jelentett gazdasági lehetőséget és pusztító járványügyi következményt. Az új növények elterjedése a táplálkozási szokásokat is átalakította, ami a majorsági gazdálkodás terjeszkedését is ösztönözte.",
     "A felfedezések utáni évtizedekben a kereskedelmi társaságok és a részvénytársaságok előzményei is megjelentek, mert a hosszú tengeri utak nagy tőkét igényeltek. A kockázat megosztása a befektetőket vonzotta, a gyarmati kereskedelem haszna pedig a kikötővárosok polgárságát erősítette. A tőke mozgósításának új formái a későbbi kapitalizmus alapjait rakták le, és a kereskedelmi mérleg szemlélete a gazdaságpolitikát is formálta."
    ]
   },
   {
    "cim": "Árforradalom, munkamegosztás és Kelet-Európa helye",
    "perc": 3,
    "pontok": [
     "A 16. században az amerikai ezüst beáramlása, különösen Potosí 1545-ben feltárt bányáinak termelése tartós áremelkedést, árforradalmat okozott. A pénzmennyiség növekedése mellett a népesség növekedése és a pénzrontás is hozzájárult az árak emelkedéséhez. A fix jövedelmű rétegek, köztük sok földesúr és bérből élő veszített, a kereskedők és a piacra termelő gazdák viszont nyerhettek. A nemesfém mennyisége a pénzverést is bővítette, ami a forgalmat élénkítette, ahol a közös munkák rendje a faluközösség összetartását is erősítette.",
     "A világgazdaság kialakulásával centrum és periféria viszonya is megszilárdult. A nyugati centrum feldolgozott termékeket, posztót és fémárukat szállított, a periféria nyersanyagot és élelmiszert adott cserébe. Ez a munkamegosztás a periféria számára jövedelmet is hozhatott, de hosszú távon a feldolgozóipar fejlődését nehezítette, mert a haszon jelentős része a kereskedelmi központokban csapódott le. A periféria országai a feldolgozóipar fejlesztésében is hátrányba kerültek, miközben a városi rendeletek a mindennapi élet szabályait is rögzítették.",
     "Magyarország ebben a rendszerben gabona és szarvasmarha kivitelével vett részt, a nyugati városok élelmiszerigénye a földesúri majorságok erősödését ösztönözte. A kivitel lehetősége azonban a jobbágyi terhek növekedésével járt, mert a földesurak a robot növelésével igyekeztek többet termelni. A kora újkori kereskedelem bővülése tehát nyugaton és keleten eltérő társadalmi következményekkel járt. A marhakivitel a magyar mezőgazdaság nyugati kapcsolatait erősítette, ami a kereskedők utazásainak költségét és kockázatát is meghatározta.",
     "A merkantilizmus előzményei is ebben a korban jelentek meg, amikor az államok a nemesfém felhalmozásában és a kereskedelmi többletben látták a gazdagság forrását. A gyarmati monopóliumok és a védővámok ezt a szemléletet szolgálták. A középkori helyi önellátástól így hosszú út vezetett a világméretű, államok által irányított kereskedelmi versenyig. A monopóliumok a kereskedelmi verseny korlátozását szolgálták, és a befektetők érdekeltsége a tengeri vállalkozások számát is növelte.",
     "Az árforradalom a bérek és a földjáradék viszonyát is átalakította, a pénzjáradékban fizető jobbágyok terhe reálértéken csökkenhetett, a terményjáradék viszont értékét őrizte. A földesurak ezért sok helyen a járadék formáját igyekeztek a számukra kedvezőbb módon rögzíteni. A gazdasági változás így a társadalmi alkuk újabb körét indította el, ahogyan a járadékformák körüli viták a társadalmi viszonyokat is tükrözték."
    ]
   }
  ],
  "kovetkeztetes": "A középkori gazdaság az uradalomra épülő mezőgazdaságból, a városi kézművességből és a korlátozott távolsági kereskedelemből állt, és a technikai újítások emelték ki a puszta önellátás szintjéről. A kora újkorban a felfedezések és a gyarmatosítás ezt a rendszert világméretűvé tették, az árforradalom és a centrum periféria viszony pedig új egyenlőtlenségeket hozott létre. A fejlődés tehát nem egyenletes felemelkedés volt, hanem átrendeződés, amelynek nyertesei és vesztesei egyaránt voltak. Ezért a korszak gazdasági története egyszerre szól a termelés bővüléséről és a kizsákmányolás új formáiról. A zárógondolatban hangsúlyozom, hogy a gazdasági fejlődés megítélésekor a termelés növekedése mellett a társadalmi árat is figyelembe kell venni.",
  "fogalmak": [
   {
    "fogalom": "uradalom",
    "magyarazat": "Földesúri birtok, amely majorságból és jobbágytelkekből állt."
   },
   {
    "fogalom": "jobbágy",
    "magyarazat": "Földhöz kötött paraszt, aki szolgáltatásokkal tartozott földesurának."
   },
   {
    "fogalom": "robot",
    "magyarazat": "A jobbágy ingyenes munkája a földesúr majorságában."
   },
   {
    "fogalom": "háromnyomásos gazdálkodás",
    "magyarazat": "Őszi és tavaszi vetés valamint ugar váltakozása a szántóföldön."
   },
   {
    "fogalom": "céh",
    "magyarazat": "Egy szakma mestereinek érdekvédő és szabályozó szervezete a városban."
   },
   {
    "fogalom": "városi szabadság",
    "magyarazat": "Önkormányzat, saját jog és a földesúri terhek megváltása a város számára."
   },
   {
    "fogalom": "árforradalom",
    "magyarazat": "A 16. század tartós áremelkedése, főként az amerikai nemesfém beáramlása miatt."
   },
   {
    "fogalom": "encomienda",
    "magyarazat": "Spanyol gyarmati rendszer, amelyben a hódító őslakos közösség munkáját és adóját kapta."
   },
   {
    "fogalom": "kolumbuszi csere",
    "magyarazat": "Növények, állatok, emberek és kórokozók áramlása Amerika és Európa között 1492 után."
   },
   {
    "fogalom": "centrum és periféria",
    "magyarazat": "Világgazdasági viszony, amelyben a központ feldolgozott terméket, a periféria nyersanyagot szállít."
   }
  ],
  "evszamok": [
   {
    "ev": "529 körül",
    "esemeny": "Szent Benedek regulájának keletkezése"
   },
   {
    "ev": "800",
    "esemeny": "Nagy Károly császárrá koronázása"
   },
   {
    "ev": "910",
    "esemeny": "A clunyi apátság alapítása"
   },
   {
    "ev": "1054",
    "esemeny": "A nagy egyházszakadás Róma és Bizánc között"
   },
   {
    "ev": "1488",
    "esemeny": "Dias megkerüli Afrika déli csúcsát"
   },
   {
    "ev": "1492",
    "esemeny": "Kolumbusz eléri Amerikát"
   },
   {
    "ev": "1494",
    "esemeny": "A tordesillasi szerződés a világ felosztásáról"
   },
   {
    "ev": "1498",
    "esemeny": "Vasco da Gama tengeri úton Indiába érkezik"
   },
   {
    "ev": "1519-1522",
    "esemeny": "Magellán expedíciója körülhajózza a Földet"
   },
   {
    "ev": "1545",
    "esemeny": "A potosíi ezüstbányák feltárása"
   }
  ],
  "szemelyek": [
   {
    "nev": "Nagy Károly",
    "szerep": "Frank uralkodó, királyi birtokainak rendje a Capitulare de villis szövegéből ismerhető meg."
   },
   {
    "nev": "Szent Benedek",
    "szerep": "A nyugati szerzetesség regulájának alkotója, kolostorai mezőgazdasági minták is voltak."
   },
   {
    "nev": "Kolumbusz Kristóf",
    "szerep": "Genovai hajós spanyol szolgálatban, 1492-ben Amerikába jutott."
   },
   {
    "nev": "Vasco da Gama",
    "szerep": "Portugál hajós, 1498-ban Afrika megkerülésével elérte Indiát."
   },
   {
    "nev": "Bartolomé de Las Casas",
    "szerep": "Dominikánus szerzetes, aki a gyarmatosítók kegyetlenségét bírálta."
   },
   {
    "nev": "Hernán Cortés",
    "szerep": "Spanyol hódító, aki őslakos szövetségesekkel 1521-ben megdöntötte az azték birodalmat."
   }
  ],
  "forrasok": [
   {
    "id": "0f6f39dc-90b5-5658-9443-582fd062cddc",
    "cim": "A királyi uradalmak rendje (Capitulare de villis) és a városi szabadság",
    "kerdesek": [
     "Ki adta ki a Capitulare de villis rendelkezéseit, milyen céllal, és mennyiben tükrözi a szöveg a tényleges uradalmi gyakorlatot?",
     "Miben különbözik egy királyi birtok rendje egy átlagos földesúri uradalomtól és egy városi szabadságlevéltől?",
     "Hogyan ellenőrizné a forrás állításait régészeti leletekkel, számadásokkal és más oklevelekkel?"
    ]
   },
   {
    "id": "a29c7920-0132-5d55-ac03-5534dc2dfa1e",
    "cim": "Kolumbusz levele, az árforradalom és Magyarország a munkamegosztásban",
    "kerdesek": [
     "Kolumbusz uralkodóknak írt és támogatást keresett, hogyan befolyásolja ez az őslakosokról és a gazdagságról adott képét?",
     "Milyen adatok támasztják alá az árforradalmat, és milyen más okok, például a népességnövekedés vagy a pénzrontás játszottak szerepet?",
     "Hogyan különíthető el a nyugati kereslet hatása a hazai földesúri törekvésektől a jobbágyterhek növekedésében?"
    ]
   }
  ],
  "ervek": [
   "A mezőgazdasági technika fejlődése volt a középkori fellendülés alapja, mert nélküle nem keletkezett volna eltartható többlet a városok számára.",
   "A céhek egyszerre védték a minőséget és korlátozták a versenyt, ezért megítélésük nem lehet egyoldalúan pozitív vagy negatív.",
   "A felfedezések Európát világgazdasági központtá tették, de ez a felemelkedés gyarmatosításra és rabszolgaságra is épült.",
   "A centrum és periféria viszony Magyarország számára kiviteli lehetőséget és társadalmi terheket egyszerre jelentett.",
   "Az árforradalom nem egyetlen okra vezethető vissza, az ezüstbeáramlás mellett demográfiai és pénzpolitikai tényezők is hatottak."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért nevezhető az uradalom egyszerre gazdasági és hatalmi egységnek?",
    "valaszvazlat": "Az uradalom a termelést szervezte a majorság és a jobbágytelkek rendszerével, ugyanakkor a földesúr bíráskodása és szolgáltatások behajtása révén hatalmat is gyakorolt. A gazdasági és a jogi függés ezért elválaszthatatlan volt."
   },
   {
    "kerdes": "Hogyan hatott a háromnyomásos gazdálkodás a városfejlődésre?",
    "valaszvazlat": "A nagyobb hozam élelmiszerfelesleget teremtett, amely kézművesek és kereskedők eltartását tette lehetővé. A városok így a mezőgazdasági fejlődés közvetlen következményeként erősödhettek meg."
   },
   {
    "kerdes": "Miben különbözött a portugál és a spanyol gyarmatosítási modell?",
    "valaszvazlat": "A portugál modell kereskedelmi telepekre és tengeri monopóliumra épült, a spanyol területi birodalmat és encomiendát szervezett. Mindkettő erőszakra épült, de a terület feletti ellenőrzés mértéke eltért."
   },
   {
    "kerdes": "Miért vesztettek a fix jövedelmű rétegek az árforradalom idején?",
    "valaszvazlat": "Jövedelmük névleg változatlan maradt, miközben az árak tartósan emelkedtek, ezért vásárlóerejük csökkent. A kereskedők és a piacra termelők áremelkedést érvényesíthettek, így ők nyerhettek."
   },
   {
    "kerdes": "Hogyan kapcsolódott Magyarország a kora újkori világgazdaságba?",
    "valaszvazlat": "Gabona és szarvasmarha kivitelével, ami a nyugati városok élelmiszerigényét szolgálta. A kivitel a majorságok erősödésével és a jobbágyi terhek növekedésével járt együtt."
   }
  ],
  "hibak": [
   "Az uradalmat kizárólag gazdasági egységként bemutatni és a földesúri hatalmat kihagyni.",
   "A céheket csak fejlődést gátló szervezetként vagy csak minőségvédőként ábrázolni, a kettős szerep bemutatása nélkül.",
   "A felfedezéseket hőstörténetként elmesélni a gyarmatosítás erőszakának és demográfiai következményeinek említése nélkül.",
   "Az árforradalmat kizárólag az amerikai ezüsttel magyarázni, a népességnövekedés és a pénzrontás figyelmen kívül hagyásával.",
   "A középkori kereskedelmet túlbecsülni és megfeledkezni arról, hogy a lakosság többsége helyi önellátásra termelt."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a kulcsfogalmak tisztázása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "Az uradalom és a mezőgazdasági technika, a városi ipar és a céhek, a kereskedelmi hálózatok, a felfedezések és a világgazdaság, végül az árforradalom és a munkamegosztás kifejtése."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A Capitulare de villis és a Kolumbusz-levél értelmezése szerző, cél és hitelesség szerint."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő következtetés összefoglalása és a tétel megválaszolása egy rövid zárógondolattal."
   }
  ]
 },
 {
  "id": "emelt-2027-02",
  "sorszam": 2,
  "egyseg": "I. Gazdaság, gazdaságpolitika, anyagi kultúra",
  "temakor": "I. Gazdaság, gazdaságpolitika, anyagi kultúra",
  "temakorKod": 1,
  "cim": "Magyarország gazdasága a 14–15. században (Anjou-kor, Hunyadi Mátyás)",
  "bontas": [
   "Anjou-kor",
   "Hunyadi Mátyás"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be, hogyan állította helyre Károly Róbert a királyi hatalom pénzügyi alapjait a tartományurak legyőzése után.",
   "Értékelje az urbura, az aranyforint és a kapuadó szerepét az Anjou-kor gazdasági rendjében.",
   "Vizsgálja meg, hogyan hatott az 1351. évi törvények rendszere a nemességre, a jobbágyságra és a földesúri jövedelmekre.",
   "Magyarázza meg, miből finanszírozta Mátyás a Fekete Sereget, az udvart és a hadjáratokat, és miért volt ez a rendszer sérülékeny.",
   "Hasonlítsa össze az Anjou-kor és Mátyás korának gazdasági szerkezetét a királyi bevételek és a társadalmi terhek szempontjából."
  ],
  "reqs": [
   "2.6",
   "2.2"
  ],
  "leckek": [
   "2.6.1 Károly Róbert gazdasági reformjai",
   "2.6.3 Mátyás király uralkodói portréja, intézkedései",
   "2.6.2 Hunyadi János harcai a török ellen",
   "2.2.6 A magyar városfejlődés korai szakasza"
  ],
  "bevezetes": "A 14. és 15. század a magyar királyság európai súlyának csúcspontja volt, és ennek a súlynak gazdasági alapjai voltak. A tétel azt kérdezi, miből élt a királyság, hogyan teremtett Károly Róbert tartós királyi bevételeket, és miért igényelt Mátyás központosítása rendkívüli eszközöket. Feleletemben először az Anjou-kor pénzügyi reformjait és az 1351. évi törvények társadalmi hatását mutatom be. Ezután a Hunyadiak korának védelmi költségeit vizsgálom, végül Mátyás gazdaságpolitikáját és annak korlátait értékelem. A zárógondolat a fénykor és a későbbi válság kapcsolatára tér ki. A feleletben a királyi bevételek szerkezetét állítom középpontba, mert ez köti össze a politikai hatalmat a gazdasági alapokkal. Külön kitérek a városok, a bányászat és a jobbágyi terhek szerepére is.",
  "targyalas": [
   {
    "cim": "Károly Róbert hatalomépítése és a királyi bevételek helyreállítása",
    "perc": 3,
    "pontok": [
     "Az Árpád-ház kihalása után tartományurak, köztük Csák Máté uralták az ország jelentős részét, a királyi birtokok és jövedelmek nagy része kicsúszott a korona kezéből. Károly Róbert évtizedes küzdelemben törte meg a tartományurakat, és visszaszerezte a királyi várakat, birtokokat és jövedelemforrásokat. A politikai hatalom helyreállítása ezért egyben pénzügyi helyreállítás is volt, mert birtok nélkül a király sem udvart, sem hadsereget nem tarthatott fenn. A várak visszavétele a királyi birtokállomány helyreállítását is jelentette, ahogyan azt a királyi birtokok visszavételének üteme is mutatja.",
     "A reformok középpontjában a regálék, vagyis a királyt illető jövedelmek álltak. A bányamonopólium és az urbura, a kibányászott nemesfém után fizetett királyi részesedés Magyarország aranytermelését a korona bevételévé tette. Az ország ekkor Európa egyik legjelentősebb aranytermelője volt, ezért a bányajövedelem a királyi gazdaságpolitika egyik legerősebb pillére lett. Az aranytermelés a királyi pénzverés alapanyagát biztosította, miközben a bányavárosok termelése a kincstár mozgásterét is bővítette.",
     "A kapuadó a jobbágytelkek után szedett királyi adó volt, amely a földesúri jövedelmek mellett a koronának is rendszeres bevételt biztosított. A kamarák és a pénzverés királyi ellenőrzése szintén a bevételek kiszámíthatóságát növelte. A rendszer lényege az volt, hogy a király nem alkalmi zsákmányból, hanem rendszeres, nyilvántartott jövedelmekből finanszírozta hatalmát. A kapuadó beszedése a megyei szervezet munkáját is igényelte, ami a királyi adminisztráció írásbeliségét is erősítette.",
     "Az 1335. évi visegrádi királytalálkozó a gazdasági rend külső oldalát is megmutatta. A magyar, cseh és lengyel király megállapodása a kereskedelmi utak biztonságát és Bécs kikerülését szolgálta, ami a magyar kivitel és a vámbevételek számára volt fontos. A találkozó azt jelzi, hogy Károly Róbert gazdaságpolitikája regionális kereskedelmi érdekekkel is számolt. A kereskedelmi utak védelme a vámbevételek növekedését szolgálta, és a kereskedelmi megállapodások a regionális kapcsolatokat is rendezték.",
     "A királyi udvar Visegrádon, majd Budán a bevételek felhasználásának központja volt, az udvartartás, a kancellária és a hadszervezet költségei innen származtak. Az udvar fogyasztása a városi kézművességet és kereskedelmet is élénkítette, mert a luxuscikkek és élelmiszerek beszerzése piacot teremtett. A királyi gazdaságpolitika hatása ezért az udvar környezetén is lemérhető, ahol a pénz értékállósága a szerződések biztonságát is növelte."
    ]
   },
   {
    "cim": "Aranyforint, kereskedelem és városok az Anjou-korban",
    "perc": 2,
    "pontok": [
     "Károly Róbert 1325-ben firenzei mintára aranyforintot veretett, amely értékálló és európai színvonalú pénz lett. A stabil aranypénz a távolsági kereskedelemben és a királyi kifizetésekben egyaránt bizalmat teremtett. A pénzrendszer rendezése azért volt döntő, mert a korábbi gyakori pénzrontás a kereskedőket és a királyi bevételeket is bizonytalanná tette. Az aranyforint a külföldi kereskedők bizalmát is elnyerte, miközben a kiviteli cikkek köre az ország gazdasági szerkezetét is kirajzolta.",
     "A kereskedelem fő tételei a nemesfém mellett a szarvasmarha, a bor, a só és a réz voltak, a behozatalban a posztó és a fűszerek játszottak szerepet. A harmincadvám a külkereskedelem után szedett királyi jövedelem volt, amely a határmenti kereskedelemből származott. Magyarország így már a 14. században bekapcsolódott a közép-európai kereskedelmi hálózatba, bár feldolgozott termékekben behozatalra szorult. A sókereskedelem a királyi monopóliumok közé tartozott, ami a városi polgárság politikai súlyának növekedését is előkészítette.",
     "A városok fejlődése a királyi gazdaságpolitikát is szolgálta, mert a szabad királyi városok adót fizettek és piacot biztosítottak. Buda, Visegrád, Kassa és a bányavárosok növekedése a pénzforgalom és a kézművesség erősödését mutatta. A városi polgárság súlya azonban elmaradt a nyugat-európai városokétól, mert a nemesség és az egyház birtokai a gazdasági élet nagy részét továbbra is meghatározták. A városi adók a királyi kincstár rendszeres bevételét alkották, és a bányaművelés technikai színvonala a termelés hatékonyságát is meghatározta.",
     "A bányavárosok különleges helyzete a nemesfémtermelés jelentőségét tükrözte. Körmöcbánya és a felvidéki bányavidék termelése a királyi kamarák bevételét gyarapította, a bányászok kiváltságai pedig a szakmunka megtartását szolgálták. A bányászat így egyszerre volt ipari termelés és a királyi pénzügyek alapja. A bányászok kiváltságai a termelés folytonosságát védték, ahogyan a birtoköröklés rendje a családok vagyoni helyzetét is rögzítette.",
     "A pénzforgalom bővülését a vásárok és a harmincadhelyek hálózata is segítette, a vámbevételek nyilvántartása a királyi kamarák munkáját igényelte. A kereskedők védelme és az utak biztonsága a királyi hatalom érdeke volt, mert a forgalom növekedése a bevételeket is növelte. A gazdaságpolitika így a rend fenntartásával kapcsolódott össze, miközben a terményadó a földesúri háztartások ellátását is szolgálta."
    ]
   },
   {
    "cim": "Az 1351. évi törvények és a társadalmi rend gazdasági következményei",
    "perc": 3,
    "pontok": [
     "I. Lajos 1351. évi törvényei az ősiség elvével rögzítették, hogy a nemesi birtok csak a nemzetség örököseire szállhat és nem idegeníthető el szabadon. Ez a nemesi birtokállomány védelmét szolgálta, ugyanakkor nehezítette a birtokok forgalmát és a hitelrendszer fejlődését. A törvény tehát a nemesi rend gazdasági biztonságát erősítette, de a gazdasági mozgékonyságot korlátozta. Az ősiség a nemesi családok birtokállományát nemzedékeken át őrizte, ami a király és a nemesség közötti együttműködés alapját is adta.",
     "A kilenced egységesítése a jobbágy földesúrnak fizetett terményadóját a termés egykilencedében rögzítette. A rendelkezés a földesúri jövedelmek egységességét növelte, és megakadályozta, hogy egyes urak alacsonyabb terhekkel csábítsák át mások jobbágyait. A jobbágyság számára ez kiszámíthatóságot jelentett, de a teher mértéke nem csökkent, és a tizeddel együtt jelentős elvonást alkotott. A kilenced beszedése a földesúri adminisztrációt is erősítette, és a hadjáratok zsákmánya a kiadásokat csak részben fedezte.",
     "Az egy és ugyanazon nemesi szabadság elve a nemesség jogi egységét mondta ki, a köznemesség és a főnemesség közötti különbségek azonban gazdasági téren megmaradtak. A király és a nemesség alkuja így működött, a nemesség adómentességet és birtokbiztonságot kapott, a király pedig a nemesi hadkötelezettségre és politikai támogatásra számíthatott. Ez az alku a királyi bevételeket is korlátozta, mert a nemesi birtokok adómentesek maradtak. A nemesi adómentesség a királyi bevételek szerkezetét is meghatározta, ahol a várak ellátása a környező térségek termelésére is támaszkodott.",
     "I. Lajos nápolyi hadjáratjai és 1370-től a lengyel korona megszerzése a királyság nagyhatalmi súlyát mutatták, de jelentős költségekkel jártak. A hadjáratok finanszírozása a rendes királyi bevételeket terhelte, és a nemesség szolgálataira is épült. A fénykor tehát már ekkor is megmutatta azt a feszültséget, amely a nagyhatalmi szerep és a finanszírozás között fennállt. A hadjáratok költségei a rendkívüli bevételek igényét is felvetették, miközben a győzelem emléke a Hunyadi család tekintélyét is növelte.",
     "A nemesi birtokok gazdálkodása a jobbágyi szolgáltatásokra épült, a majorságok aránya a 14. században még mérsékelt maradt. A földesúri jövedelmek jelentős része pénz és terményjáradékból származott, ami a királyi adókkal együtt a paraszti többlet elvonását jelentette. A terhek mértéke a termelés bővítésének is határt szabott, ami a hadviselés költségeinek növekedését is jelezte."
    ]
   },
   {
    "cim": "A török veszély költségei Hunyadi János korában",
    "perc": 2,
    "pontok": [
     "A 14. század végétől az oszmán terjeszkedés a déli határok állandó védelmét követelte meg. Az 1396. évi nikápolyi vereség megmutatta, hogy az alkalmi lovagi hadviselés nem elegendő a török ellen, ezért Zsigmond korától déli végvárrendszer épült ki. A várak fenntartása, a katonák zsoldja és a fegyverzet állandó kiadást jelentett, amely a királyi bevételeket tartósan terhelte. A végvárak fenntartása a déli megyék terheit növelte, és a pusztítások a határmenti települések életét is megnehezítették.",
     "Hunyadi János kormányzóként és hadvezérként a végvárakra, mozgékony seregre és helyi segédcsapatokra építette a védelmet. Az 1456. évi nándorfehérvári győzelem európai visszhangot keltett, és a déli határ védelmét megerősítette. A győzelem azonban nem oldotta meg a finanszírozás kérdését, mert a védelem költségei évről évre visszatértek, miközben a királyi jövedelmek nem növekedtek arányosan. A nándorfehérvári győzelem a keresztény Európa figyelmét is Magyarországra irányította, ahogyan a zsoldosok fegyelme a hadjáratok sikerét is befolyásolta.",
     "A védelem társadalmi alapja is átalakult, mert a nemesi bandériumok mellett zsoldosok és végvári katonák váltak szükségessé. A bandérium a főúr vagy egyházi méltóság saját zászló alatt kiállított csapata volt, fenntartása a birtok jövedelmeire épült. A hadviselés költségeinek növekedése ezért a birtokosok és a király közötti terhek megosztásáról szóló vitákat is kiélezte. A zsoldosok alkalmazása a hadszervezet átalakulását jelezte, miközben az adók pénzbeli formája a piacok forgalmát is élénkítette.",
     "A déli térségek gazdasága a háborús veszély miatt károkat szenvedett, a betörések a falvak pusztulását és a kereskedelmi utak bizonytalanságát okozták. A határvédelem így nemcsak kiadás volt, hanem a bevételi alap védelmét is szolgálta. A Hunyadiak kora gazdasági szempontból a védelem finanszírozásának kényszerét hozta a magyar politika középpontjába. A határmenti pusztítás a népesség elvándorlását is okozta, ami a királyi udvar európai kapcsolatait is erősítette.",
     "A végvárak ellátása élelmiszert, fegyvert és zsoldot igényelt, amelynek előteremtése a környező birtokok és városok feladata volt. A határvédelem költségei ezért a déli térségek gazdaságát közvetlenül terhelték. A védelem és a gazdaság kapcsolata a Hunyadiak korában különösen szoros volt, és a bevételek összeomlása a védelem válságát is előidézte."
    ]
   },
   {
    "cim": "Mátyás központosítása, bevételei és a rendszer korlátai",
    "perc": 3,
    "pontok": [
     "Hunyadi Mátyás 1458 és 1490 közötti uralkodása a királyi hatalom központosítására épült. A Fekete Sereg állandó zsoldoshadsereg volt, amelynek fenntartása rendszeres és jelentős pénzbevételeket igényelt. Mátyás ezért hatékonyabban szedte be a regálékat, és rendkívüli adókat is kivetett, amelyek a nemesség ellenállását váltották ki. A zsoldoshadsereg fegyverzete a kor színvonalát képviselte, ahol az udvar fogyasztása a kézművesek megélhetését is biztosította.",
     "A királyi bevételek szerkezete Mátyás alatt a pénzben fizetett adók felé tolódott el. A kapuadó mellett a rendkívüli hadiadó és a városok adói növelték a korona mozgásterét, a bányajövedelmek továbbra is fontosak maradtak. A pénzben történő adózás a jobbágyokat a piacra kényszerítette, mert terményüket el kellett adniuk az adó előteremtéséhez. A pénzadók a jobbágyi gazdálkodás piaci kapcsolatait erősítették, miközben a vámhelyek hálózata a kereskedelem útjait is kijelölte.",
     "Mátyás udvara és építkezései a gazdasági erő reprezentációját is szolgálták. A budai és visegrádi palota, a Corvina könyvtár és a humanista udvar európai rangot adott a királyságnak, de mindez a rendkívüli bevételekből volt finanszírozható. Az 1486. évi törvénykönyv a jogrend egységesítésével a királyi bíróságokat és a közigazgatást erősítette, ami a bevételek beszedését is hatékonyabbá tette. A könyvtár és az udvar a királyi reprezentáció eszköze volt, ami a paraszti gazdaságok terhelhetőségének határát is jelezte.",
     "A rendszer sérülékenysége abban állt, hogy a központosítás Mátyás személyéhez és rendkívüli eszközeihez kötődött. A cseh és osztrák háborúk a török elleni védelemtől vontak el erőforrásokat, a rendkívüli adók pedig a nemesség és a jobbágyság terheit növelték. Mátyás halála után a nemesség felszámolta a rendkívüli adókat és a zsoldoshadsereget, így a Jagelló-korban a királyi bevételek összeomlottak, és a védelem finanszírozása megoldatlanná vált. A Jagelló-kor bevételeinek csökkenése a védelem összeomlásához vezetett, és a várak élelmiszerkészlete a hadműveletek ütemét is meghatározta.",
     "Mátyás adópolitikájának társadalmi fogadtatása vegyes volt, a városok a védelemért cserébe vállalták a terheket, a nemesség viszont kiváltságait féltette. A rendkívüli adók ismételt kivetése a király és a rendek közötti feszültséget növelte. A központosítás gazdasági sikere ezért politikai ellenállással párosult, ahogyan a rendi ellenállás a központosítás korlátait is megmutatta."
    ]
   }
  ],
  "kovetkeztetes": "Az Anjou-kor a királyi bevételek rendszeres rendjét teremtette meg az urbura, az aranyforint és a kapuadó révén, az 1351. évi törvények pedig a nemesi rend gazdasági biztonságát rögzítették. Mátyás erre az alapra építette központosítását, de a Fekete Sereg és a nagyhatalmi politika csak rendkívüli adókkal volt fenntartható. A fénykor és a válság ezért ugyanannak a folyamatnak két oldala, a királyság ereje és finanszírozási korlátai együtt jelentek meg. A tétel tanulsága, hogy a politikai hatalom tartósan csak kiszámítható gazdasági alapokon nyugodhat. A zárógondolatban azt emelem ki, hogy a tartós hatalomhoz rendszeres bevételek és a társadalmi terhek vállalható mértéke egyaránt szükséges.",
  "fogalmak": [
   {
    "fogalom": "urbura",
    "magyarazat": "A kibányászott nemesfém után a királynak fizetett bányajövedelem."
   },
   {
    "fogalom": "aranyforint",
    "magyarazat": "1325-ben bevezetett, firenzei mintára vert értékálló aranypénz."
   },
   {
    "fogalom": "regále",
    "magyarazat": "A királyt illető jövedelem, például a bányamonopólium vagy a vám."
   },
   {
    "fogalom": "kapuadó",
    "magyarazat": "A jobbágytelkek után szedett királyi adó."
   },
   {
    "fogalom": "ősiség",
    "magyarazat": "1351. évi elv, amely szerint a nemesi birtok csak nemzetségi örökösökre szállhatott."
   },
   {
    "fogalom": "kilenced",
    "magyarazat": "A jobbágy földesúrnak fizetett terményadója, a termés egykilencede."
   },
   {
    "fogalom": "harmincadvám",
    "magyarazat": "A külkereskedelem után szedett királyi vámjövedelem."
   },
   {
    "fogalom": "bandérium",
    "magyarazat": "Főúr vagy egyházi méltóság saját zászló alatt kiállított katonai egysége."
   },
   {
    "fogalom": "Fekete Sereg",
    "magyarazat": "Mátyás állandó zsoldoshadserege, amelyet rendkívüli adókból tartott fenn."
   },
   {
    "fogalom": "végvárrendszer",
    "magyarazat": "A déli határ várlánca a török betörések feltartóztatására."
   }
  ],
  "evszamok": [
   {
    "ev": "1325",
    "esemeny": "Az aranyforint bevezetése"
   },
   {
    "ev": "1335",
    "esemeny": "A visegrádi királytalálkozó"
   },
   {
    "ev": "1351",
    "esemeny": "Az ősiség, a kilenced és az egységes nemesi szabadság törvényei"
   },
   {
    "ev": "1370",
    "esemeny": "I. Lajos lengyel király lesz"
   },
   {
    "ev": "1396",
    "esemeny": "A nikápolyi vereség a törököktől"
   },
   {
    "ev": "1444",
    "esemeny": "A várnai csata és I. Ulászló halála"
   },
   {
    "ev": "1456",
    "esemeny": "A nándorfehérvári győzelem"
   },
   {
    "ev": "1458-1490",
    "esemeny": "Hunyadi Mátyás uralkodása"
   },
   {
    "ev": "1486",
    "esemeny": "Mátyás törvénykönyve"
   },
   {
    "ev": "1490",
    "esemeny": "Mátyás halála és a központosítás összeomlása"
   }
  ],
  "szemelyek": [
   {
    "nev": "Károly Róbert",
    "szerep": "Anjou király, aki a tartományurak legyőzésével és pénzügyi reformokkal állította helyre a királyi hatalmat."
   },
   {
    "nev": "I. Nagy Lajos",
    "szerep": "Az 1351. évi törvényekkel megszilárdította a nemesi rendet, lengyel királyként nagyhatalmi tényező lett."
   },
   {
    "nev": "Hunyadi János",
    "szerep": "Kormányzó és hadvezér, a török elleni védelem szervezője, a nándorfehérvári győzelem vezére."
   },
   {
    "nev": "Hunyadi Mátyás",
    "szerep": "Központosító király, a Fekete Sereg és a humanista udvar megteremtője."
   },
   {
    "nev": "Zsigmond király",
    "szerep": "Uralkodása alatt épült ki a déli végvárrendszer, a nikápolyi vereség a török veszély tartósságát mutatta."
   },
   {
    "nev": "Csák Máté",
    "szerep": "Tartományúr, akinek legyőzése Károly Róbert hatalomépítésének fontos lépése volt."
   }
  ],
  "forrasok": [
   {
    "id": "676fdc60-e3b8-5db1-a12f-9f1b20ce5bcc",
    "cim": "A visegrádi királytalálkozó, az 1351-es törvények, Nándorfehérvár és Mátyás törvényei",
    "kerdesek": [
     "A visegrádi források udvari nézőpontúak, milyen érdekek befolyásolják a találkozó jelentőségének megítélését?",
     "Az 1351. évi törvények alapján kinek kedvezett az ősiség és a kilenced, a királynak, a nemességnek vagy a jobbágyságnak?",
     "Mátyás törvénykönyve a központosítás bizonyítéka vagy a szokásjog összefoglalása, és milyen adóforrásokkal vetné össze?"
    ]
   },
   {
    "id": "70eacf8c-00a2-54e1-b11b-3c90eebcff81",
    "cim": "Rogerius Siralmas éneke és III. Béla jövedelemjegyzéke",
    "kerdesek": [
     "III. Béla jövedelemjegyzéke milyen bevételi szerkezetet mutat, és hogyan vethető össze az Anjou-kor regáléira épülő rendszerrel?",
     "Milyen forráskritikai szempontokkal kell kezelni egy királyi jövedelemjegyzéket, amely a korona saját nyilvántartása?",
     "Rogerius beszámolója hogyan használható a tatárjárás gazdasági következményeinek vizsgálatára a későbbi újjáépítés szempontjából?"
    ]
   }
  ],
  "ervek": [
   "Károly Róbert reformjai azért voltak tartósak, mert rendszeres bevételekre, nem alkalmi zsákmányra építették a királyi hatalmat.",
   "Az 1351. évi törvények a nemesség biztonságát növelték, de a birtokforgalom korlátozásával a gazdasági mozgékonyságot is fékezték.",
   "Mátyás központosítása hatékony volt, de rendkívüli eszközökre épült, ezért halála után gyorsan összeomlott.",
   "A török elleni védelem költségei önmagukban is magyarázzák a királyi bevételek növelésének kényszerét.",
   "Az Anjou-kor és Mátyás kora között folytonosság és különbség is van, a regálék szerepe közös, a rendkívüli adózás mértéke eltér."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért volt az urbura a királyi bevételek egyik legfontosabb forrása?",
    "valaszvazlat": "Magyarország jelentős aranytermelő volt, és a bányamonopólium révén a nemesfém egy része a koronát illette. Ez a bevétel a pénzverést és a királyi kiadásokat egyaránt támogatta."
   },
   {
    "kerdes": "Hogyan hatott a kilenced egységesítése a jobbágyok helyzetére?",
    "valaszvazlat": "A teher mértéke kiszámíthatóvá vált, és a földesurak nem csábíthatták át egymás jobbágyait alacsonyabb terhekkel. A teher azonban nem csökkent, a tizeddel együtt jelentős elvonást jelentett."
   },
   {
    "kerdes": "Miből finanszírozta Mátyás a Fekete Sereget?",
    "valaszvazlat": "A regálék hatékony beszedéséből, a kapuadóból, a városok adóiból és rendkívüli hadiadókból. A rendszer a király személyéhez kötődött, ezért halála után nem maradt fenn."
   },
   {
    "kerdes": "Miért tekinthető a visegrádi találkozó gazdasági jelentőségűnek?",
    "valaszvazlat": "A kereskedelmi utak biztonságáról és Bécs kikerüléséről szóló megállapodás a magyar kivitelt és a vámbevételeket szolgálta. A dinasztikus egyeztetés mellett tehát kereskedelmi érdek is mozgatta."
   },
   {
    "kerdes": "Miben különbözött az Anjou-kor és Mátyás korának finanszírozása?",
    "valaszvazlat": "Az Anjou-kor a regálék rendszeres rendjére épült, Mátyás ezt rendkívüli adókkal és erősebb központi beszedéssel egészítette ki. Az utóbbi nagyobb mozgásteret adott, de sérülékenyebb volt."
   }
  ],
  "hibak": [
   "Károly Róbert reformjait csak a tartományurak legyőzésével magyarázni és a pénzügyi intézkedéseket kihagyni.",
   "Az 1351. évi törvényeket a jobbágyok terheinek csökkentéseként bemutatni, holott a kilenced egységesítése a terhet rögzítette.",
   "Mátyás gazdaságpolitikáját csak az udvar fényével jellemezni és a finanszírozás forrásait nem megnevezni.",
   "A Fekete Sereget nemzeti hadseregként bemutatni, holott zsoldoshadsereg volt, amely a király személyéhez kötődött.",
   "A fénykor lezárását kizárólag Mátyás halálával magyarázni és a finanszírozási korlátokat nem vizsgálni."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a kulcsfogalmak tisztázása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "Károly Róbert reformjai, az aranyforint és a kereskedelem, az 1351. évi törvények, a védelem költségei, végül Mátyás központosítása és korlátai."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A visegrádi és az 1351. évi források valamint a jövedelemjegyzék értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő következtetés összefoglalása és a tétel megválaszolása egy rövid zárógondolattal."
   }
  ]
 },
 {
  "id": "emelt-2027-03",
  "sorszam": 3,
  "egyseg": "I. Gazdaság, gazdaságpolitika, anyagi kultúra",
  "temakor": "I. Gazdaság, gazdaságpolitika, anyagi kultúra",
  "temakorKod": 1,
  "cim": "A világgazdasági válság és kezelése (USA, Németország)",
  "bontas": [
   "USA",
   "Németország"
  ],
  "feldolgozasiSzempontok": [
   "Magyarázza meg a világgazdasági válság okait az Egyesült Államokban, a túltermelés, a hitel és a tőzsdei spekuláció összefüggésével.",
   "Mutassa be a válság átterjedésének útját Európára és Németországra a hitelek visszahívásán keresztül.",
   "Értékelje Roosevelt New Dealjének eszközeit és eredményeit a munkanélküliség és a bankrendszer szempontjából.",
   "Vizsgálja meg, hogyan kezelte a válságot Németország a Brüning-kormány takarékossági politikájától a nemzetiszocialista hatalomátvételig.",
   "Hasonlítsa össze az amerikai és a német válságkezelést a demokratikus intézmények sorsa és a gazdaság helyreállítása szempontjából."
  ],
  "reqs": [
   "5.4",
   "4.7"
  ],
  "leckek": [
   "5.4.2 A világválság jelenségei, gazdasági és társadalmi következményei",
   "5.4.3 A náci Németország legfőbb jellemzői",
   "4.7.1 Az USA kialakulása és nagyhatalommá válása",
   "4.7.2 Németország nagyhatalommá válása"
  ],
  "bevezetes": "Az 1929-ben kirobbant világgazdasági válság a két világháború közötti időszak legnagyobb gazdasági és politikai megrázkódtatása volt. A tétel két eltérő választ állít egymás mellé, az Egyesült Államok demokratikus keretek között maradó New Dealjét és Németország útját a válságtól a nemzetiszocialista diktatúráig. Feleletemben először a válság okait és átterjedésének mechanizmusát mutatom be. Ezután az amerikai és a német kezelést vizsgálom külön, végül összehasonlítom a két ország eredményeit. A következtetés arra tér ki, miért nem a válság önmagában, hanem a politikai válasz döntötte el a demokrácia sorsát. A feleletben a gazdasági folyamatokat a politikai döntésekkel együtt vizsgálom, mert a válság következményei csak így érthetők meg. Külön figyelmet fordítok a munkanélküliség társadalmi hatásaira és a bankrendszer szerepére.",
  "targyalas": [
   {
    "cim": "A válság okai az Egyesült Államokban és a tőzsdekrach",
    "perc": 3,
    "pontok": [
     "Az 1920-as évek amerikai fellendülése a tömegtermelésre, az autóiparra és az elektromos háztartási cikkek terjedésére épült. A termelés azonban gyorsabban nőtt, mint a vásárlóképes kereslet, mert a bérek emelkedése elmaradt a termelékenység növekedésétől. A túltermelés készletek felhalmozódásához vezetett, különösen a mezőgazdaságban, ahol az árak már a válság előtt estek. A fogyasztási cikkek piaca a jövedelmek egyenlőtlensége miatt szűk maradt, ahogyan azt a készletek felhalmozódása és az árak esése is mutatta. A folyamat megértése a későbbi összehasonlítás alapját adja, mert a válság okai és a politikai válaszok együtt magyarázzák a két ország eltérő útját.",
     "A fellendülést hitel tartotta fenn, a részletvásárlás és a banki kölcsönök a fogyasztást és a beruházást egyaránt fűtötték. A tőzsdén sokan hitelre vásároltak részvényt, abban bízva, hogy az árfolyamok emelkedése fedezi a kölcsönt. Ez a spekuláció a részvényárakat a vállalatok tényleges értékétől elszakította, és a rendszer egészét sebezhetővé tette. A részvénypiaci buborék a bankok mérlegét is terhelte, miközben a bankok hitelezése a tőzsdei forgalmat is táplálta.",
     "1929 októberében a tőzsdei árfolyamok összeomlottak, a hitelre vásárlók vagyonukat vesztették, a bankok pedig követeléseiket nem tudták behajtani. A bankcsődök láncreakciót indítottak, a betétesek rohama a még működő bankokat is megrendítette. A hitelrendszer összeomlása a termelést is leállította, mert a vállalatok forgótőke nélkül maradtak. A bankrohamok a készpénz iránti bizalmat is megrendítették, ami a fizetési rendszer működését is veszélyeztette.",
     "A válság társadalmi mérete példátlan volt, a munkanélküliség az Egyesült Államokban a dolgozók mintegy negyedét érintette a mélyponton. A farmerek jövedelme összeomlott, sokan elvesztették földjüket, a városokban hajléktalanok tömegei jelentek meg. A Hoover-kormány kezdetben a szabadpiaci önkorrekcióban bízott, a segélyezést főként helyi és magánkezdeményezésekre bízta, ami a helyzet súlyához képest kevésnek bizonyult. A segélykonyhák és a magánjótékonyság a nyomorúságot csak részben enyhítették, és a társadalmi segélyezés elégtelensége a politikai feszültséget is növelte.",
     "A válság a mezőgazdaságban a termelői árak zuhanásával kezdődött, a farmerek adósságai a földárak esésével együtt növekedtek. A bankok a farmkölcsönök bedőlése miatt kerültek bajba, ami a vidéki hitelrendszert is megrendítette. A mezőgazdasági válság így a pénzügyi összeomlás előzménye és része volt egyszerre, ahol a hitelkapcsolatok a két kontinens gazdaságát szorosan összekötötték."
    ]
   },
   {
    "cim": "A válság átterjedése Európára és Németország sebezhetősége",
    "perc": 2,
    "pontok": [
     "Az amerikai válság a hitelek visszahívásán keresztül terjedt át Európára. Az amerikai bankok európai kölcsöneiket felmondták, mert saját likviditásukat igyekeztek menteni, a német bankok és vállalatok pedig rövid lejáratú hitelekre támaszkodtak. A hitelcsap elzárása ezért Németországban bankválságot és termeléscsökkenést okozott. A hitelvisszahívás a közép-európai bankrendszert különösen súlyosan érintette, miközben a jóvátétel kérdése a német politika állandó vitatémája maradt.",
     "Németország sebezhetőségét a versailles-i béke jóvátételi kötelezettsége és a háborús adósságok is növelték. Az 1920-as évek stabilizációja amerikai hitelekre épült, a Dawes-terv a jóvátétel fizetését is kölcsönökből tette lehetővé. Amikor a hitelek megszűntek, a német gazdaság egyszerre került fizetési és termelési válságba. A jóvátétel fizetése a német költségvetést évről évre terhelte, ami a köztársaság intézményeinek tekintélyét is aláásta.",
     "A német munkanélküliség 1932-re hatmillió fölé emelkedett, a regisztrált munkanélküliek mellett sokan alkalmi munkából éltek. A fiatalok és a középosztály egy része a weimari köztársaság intézményeiben csalódott, mert a parlament működését a kormányzati válságok és a rendeleti kormányzás gyengítették. A gazdasági nyomorúság így politikai radikalizálódással párosult. A fiatal munkanélküliek a radikális mozgalmak számára könnyen mozgósíthatók voltak, és a kereskedelmi korlátozások a nemzetközi együttműködést is gyengítették.",
     "A válság nemzetközi kezelése is csődöt mondott, mert az államok védővámokkal és valutaleértékeléssel igyekeztek saját gazdaságukat védeni. A világkereskedelem összezsugorodott, ami minden ország kivitelét csökkentette. A protekcionizmus tehát a válságot mélyítette, és megmutatta a nemzetközi gazdasági együttműködés hiányának következményeit. A vámháború a mezőgazdasági kivitelt is visszavetette, ahogyan a bankok újranyitása a gazdasági élet újraindulását is jelezte.",
     "A német bankválság 1931-ben a legnagyobb pénzintézetek fizetésképtelenségével vált nyilvánvalóvá, a kormány bankszünnapot rendelt el. A betétesek bizalmának elvesztése a hitelezést tovább szűkítette, a vállalatok fizetési nehézségei tömegessé váltak. A bankrendszer összeomlása a termelés visszaesését gyorsította, miközben a közmunkák a térségi fejlődést is szolgálták."
    ]
   },
   {
    "cim": "A New Deal az Egyesült Államokban",
    "perc": 2,
    "pontok": [
     "Franklin D. Roosevelt 1933-ban lépett hivatalba, és a New Deal programjával az állam aktív szerepvállalását hirdette meg. Első lépése a bankok átmeneti bezárása és ellenőrzése volt, az egészséges bankok újranyitása és a betétbiztosítás bevezetése a bizalmat állította helyre. A bankrendszer rendezése azért volt előfeltétel, mert hitel nélkül a termelés sem indulhatott újra. A betétbiztosítás a kisbetétesek védelmét szolgálta, ami a munkavállalók alkupozícióját is erősítette.",
     "A New Deal második pillére a közmunkák és a segélyezés rendszere volt. Állami programok utakat, gátakat és közintézményeket építettek, munkát adva a munkanélkülieknek, a Tennessee-völgy fejlesztése pedig egy egész térség energiaellátását alakította át. A közmunkák egyszerre enyhítették a nyomort és növelték a keresletet, ami a magánvállalkozásokat is élénkítette. A közmunkák az infrastruktúra fejlesztését is elősegítették, és a program politikai támogatottsága a választási eredményekben is megmutatkozott.",
     "A harmadik pillér a szabályozás és a reform volt. A mezőgazdasági termelés korlátozása az árak emelését szolgálta, a szakszervezetek jogainak elismerése és a társadalombiztosítás bevezetése a munkavállalók helyzetét erősítette. A tőzsde felügyelete a spekuláció korlátozását célozta, hogy a válság okai ne ismétlődhessenek meg. A társadalombiztosítás az időskori ellátás alapjait teremtette meg, ahol a költségvetési egyensúly a társadalmi áldozatokkal került szembe.",
     "A New Deal eredményei vitatottak, de a munkanélküliség csökkent és a bankrendszer stabilizálódott, a teljes foglalkoztatást azonban csak a második világháború haditermelése hozta meg. A program politikai jelentősége abban állt, hogy a demokratikus intézmények keretei között tartotta a válságkezelést. Roosevelt politikája így a kapitalizmus reformját jelentette, nem annak felszámolását. A New Deal a szövetségi kormány szerepét tartósan átalakította, miközben a propaganda a gazdasági ígéreteket a nemzeti érzéssel kapcsolta össze.",
     "A New Deal társadalmi programjai a fiatalok munkatáboraitól a művészek támogatásáig terjedtek, mert a kormány a munkanélküliség mellett a társadalmi szétesést is kezelni akarta. A programok a szövetségi állam szerepét tartósan megnövelték, ami az amerikai politikai rendszer átalakulását jelentette. A válságkezelés így intézményi változást is hozott, ami a demokratikus ellenőrzés megszűnését is jelentette."
    ]
   },
   {
    "cim": "Németország útja a válságtól a diktatúráig",
    "perc": 3,
    "pontok": [
     "A Brüning-kormány 1930-tól takarékossági politikával, bérek és kiadások csökkentésével igyekezett a költségvetést egyensúlyba hozni és a jóvátétel fizetőképességét bizonyítani. Ez a politika a keresletet tovább csökkentette, a munkanélküliséget növelte, és a köztársaság támogatottságát aláásta. A rendeleti kormányzás a parlament szerepét is gyengítette, ami a demokratikus intézmények tekintélyét rombolta. A takarékossági politika a középosztály elégedetlenségét is növelte, és a haditermelés a gazdaság szerkezetét is átalakította.",
     "A nemzetiszocialisták a válságot politikai tőkévé fordították. Propagandájuk a munkanélkülieknek munkát, a középosztálynak rendet, a nemzeti sérelmekre pedig a versailles-i béke felülvizsgálatát ígérte. A párt szavazataránya 1932-re a legnagyobbá nőtt, bár abszolút többséget szabad választáson nem szerzett. A náci párt a gazdasági ígéreteket nemzeti jelszavakkal kapcsolta össze, ahogyan a két ország intézményi múltja a válaszokat is formálta.",
     "Hitler 1933. január 30-án kancellári kinevezést kapott, a konzervatív elit abban bízott, hogy a mozgalmat kormányzati keretek között fékezni tudja. A hatalomátvétel után a rezsim a politikai ellenfeleket elnyomta, a szakszervezeteket felszámolta és a gazdaságot haditermelésre állította át. A munkanélküliség csökkenése ezért részben a fegyverkezésből és a kötelező munkaszolgálatból származott, nem szabadpiaci fellendülésből. A szakszervezetek felszámolása a munkavállalói érdekvédelmet szüntette meg, miközben a háborús teher a német társadalmat is megosztotta.",
     "A náci gazdaságpolitika az autarkiára, az önellátásra és a háborús felkészülésre épült. Az állam megrendelései a nehézipart és az építőipart élénkítették, az árak és bérek ellenőrzése a fogyasztást korlátozta. A gazdasági helyreállás így a diktatúra eszköze lett, és közvetlenül a második világháború előkészítését szolgálta. A fegyverkezés a nehézipar megrendeléseit növelte, ami a két rendszer társadalmi jellegének különbségét is mutatta.",
     "A náci propaganda a munkanélküliséget a versailles-i béke és a belső ellenségek számlájára írta, ami a gazdasági problémákat politikai bűnbakképzéssel kapcsolta össze. A tömeggyűlések és a sajtó irányítása a társadalmi elégedetlenséget a mozgalom szolgálatába állította. A válság politikai kihasználása ezért a hatalomátvétel előfeltétele volt, és a válság tanulságai a későbbi gazdaságpolitikát is befolyásolták."
    ]
   },
   {
    "cim": "Összehasonlítás, két válasz ugyanarra a válságra",
    "perc": 3,
    "pontok": [
     "Mindkét országban az állam szerepe nőtt a válság idején, de a cél és a keret alapvetően különbözött. Az Egyesült Államokban az állami beavatkozás a demokrácia megőrzését és a piaci rendszer reformját szolgálta, Németországban a beavatkozás a diktatúra kiépítéséhez és a háborús felkészüléshez kapcsolódott. Az állami szerepvállalás mértéke önmagában tehát nem dönti el a rendszer jellegét. Az állami beavatkozás célja a két országban alapvetően eltért, ahol a farmerek eladósodása a vidéki társadalmat is megrendítette.",
     "A két ország kiinduló helyzete is eltért, az Egyesült Államok győztes nagyhatalom volt jóvátételi teher nélkül, Németország vereség, jóvátétel és politikai instabilitás terhével küzdött. A weimari köztársaság intézményei fiatalok és vitatottak voltak, az amerikai alkotmányos rend viszont folytonos maradt. A válság politikai következményeit ezért a gazdasági mellett intézményi és történelmi tényezők is magyarázzák. Az intézményi folytonosság az amerikai válságkezelést segítette, miközben a bankválság a vállalatok fizetőképességét is tönkretette.",
     "A munkanélküliség kezelésében is eltérő volt a két út. A New Deal közmunkái és segélyei a társadalmi biztonságot növelték, a náci rendszer a munkát a haditermeléshez és a politikai engedelmességhez kötötte. Az egyik esetben a munkavállaló jogai erősödtek, a másikban a szakszervezetek felszámolásával megszűntek. A munkavállalói jogok alakulása a két rendszer különbségét mutatta, ami a szövetségi állam szerepének növekedését is jelentette.",
     "A válság tanulsága, hogy a gazdasági összeomlás önmagában nem vezet diktatúrához. A döntő tényező a politikai válasz volt, az Egyesült Államokban a reform, Németországban a takarékossági politika kudarca és a radikális mozgalom felemelkedése. A két eset összehasonlítása ezért a gazdaság és a politika kölcsönhatásának klasszikus példája. A politikai válasz minősége a demokrácia sorsát döntötte el, és a bűnbakképzés a politikai erőszak előkészítését is szolgálta.",
     "A két ország összehasonlításában a sajtó és a nyilvánosság szerepe is eltért, az Egyesült Államokban a kritika szabad maradt, Németországban a diktatúra a nyilvánosságot felszámolta. A gazdasági döntések ellenőrzése ezért az egyik esetben demokratikus, a másik esetben önkényes volt. Ez a különbség a válságkezelés hosszú távú következményeit is meghatározta, ahogyan a nyilvánosság szabadsága a döntések ellenőrzését is lehetővé tette. A két ország tapasztalata a későbbi válságkezelések számára is tanulságot adott, mert a bankrendszer védelme, a munkanélküliség enyhítése és a demokratikus ellenőrzés együttese bizonyult tartós megoldásnak. A gazdasági és politikai szempontok együttes vizsgálata ezért a tétel legfontosabb követelménye."
    ]
   }
  ],
  "kovetkeztetes": "A világgazdasági válság a túltermelés, a hitelrendszer sebezhetősége és a tőzsdei spekuláció együtteséből született, és a hitelek visszahívásával terjedt át Németországra. Az Egyesült Államok a New Deallel a demokrácia keretei között reformálta a gazdaságot, Németországban a takarékossági politika kudarca és a radikalizálódás a nemzetiszocialista diktatúrához vezetett. A két válasz különbsége megmutatja, hogy a válság politikai következményeit nem a gazdasági mutatók, hanem az intézmények ereje és a vezetők döntései határozták meg. Ez a tétel ezért a gazdaságtörténet és a politikatörténet összekapcsolásának példája. A zárógondolatban hangsúlyozom, hogy a demokratikus intézmények ereje a válság idején mutatkozott meg leginkább.",
  "fogalmak": [
   {
    "fogalom": "túltermelés",
    "magyarazat": "Olyan helyzet, amelyben a termelés meghaladja a vásárlóképes keresletet."
   },
   {
    "fogalom": "tőzsdekrach",
    "magyarazat": "A részvényárfolyamok hirtelen és tömeges összeomlása 1929 októberében."
   },
   {
    "fogalom": "bankcsőd",
    "magyarazat": "A bank fizetésképtelensége, amikor kötelezettségeit nem tudja teljesíteni."
   },
   {
    "fogalom": "New Deal",
    "magyarazat": "Roosevelt reformprogramja, amely állami beavatkozással kezelte a válságot."
   },
   {
    "fogalom": "közmunka",
    "magyarazat": "Állami szervezésű munka, amely munkanélkülieknek ad keresetet és közhasznú építkezést végez."
   },
   {
    "fogalom": "protekcionizmus",
    "magyarazat": "A hazai termelés védelme vámokkal és kereskedelmi korlátozásokkal."
   },
   {
    "fogalom": "jóvátétel",
    "magyarazat": "A vesztes állam által a győzteseknek fizetett háborús kártalanítás."
   },
   {
    "fogalom": "autarkia",
    "magyarazat": "Önellátásra törekvő gazdaságpolitika, amely a behozatalt igyekszik kiküszöbölni."
   },
   {
    "fogalom": "betétbiztosítás",
    "magyarazat": "Állami garancia a bankbetétekre, amely a betétesek bizalmát védi."
   },
   {
    "fogalom": "rendeleti kormányzás",
    "magyarazat": "Kormányzás elnöki rendeletekkel a parlament megkerülésével."
   }
  ],
  "evszamok": [
   {
    "ev": "1919",
    "esemeny": "A versailles-i béke és a jóvátételi kötelezettség"
   },
   {
    "ev": "1924",
    "esemeny": "A Dawes-terv a német jóvátétel és hitelezés rendezésére"
   },
   {
    "ev": "1929. október",
    "esemeny": "A tőzsdekrach az Egyesült Államokban"
   },
   {
    "ev": "1930",
    "esemeny": "A Brüning-kormány takarékossági politikájának kezdete"
   },
   {
    "ev": "1932",
    "esemeny": "A német munkanélküliség hatmillió fölé emelkedik"
   },
   {
    "ev": "1933",
    "esemeny": "Roosevelt hivatalba lépése és a New Deal kezdete"
   },
   {
    "ev": "1933. január 30.",
    "esemeny": "Hitler kancellári kinevezése"
   },
   {
    "ev": "1935",
    "esemeny": "A nürnbergi törvények elfogadása"
   },
   {
    "ev": "1933-1936",
    "esemeny": "A New Deal fő reformjainak időszaka"
   },
   {
    "ev": "1939",
    "esemeny": "A második világháború kitörése"
   }
  ],
  "szemelyek": [
   {
    "nev": "Franklin D. Roosevelt",
    "szerep": "Az Egyesült Államok elnöke, a New Deal reformprogramjának megvalósítója."
   },
   {
    "nev": "Herbert Hoover",
    "szerep": "Az Egyesült Államok elnöke a válság kitörésekor, a szabadpiaci önkorrekcióban bízott."
   },
   {
    "nev": "Heinrich Brüning",
    "szerep": "Német kancellár, aki takarékossági politikával és rendeleti kormányzással kezelte a válságot."
   },
   {
    "nev": "Adolf Hitler",
    "szerep": "A nemzetiszocialista mozgalom vezetője, 1933-tól kancellár, a diktatúra kiépítője."
   },
   {
    "nev": "Hjalmar Schacht",
    "szerep": "Német pénzügyi szakember, a fegyverkezést finanszírozó gazdasági intézkedések egyik irányítója."
   },
   {
    "nev": "Paul von Hindenburg",
    "szerep": "Német birodalmi elnök, aki Hitlert kancellárrá nevezte ki."
   }
  ],
  "forrasok": [
   {
    "id": "5ee963e4-39eb-5385-92cd-d1f8e6b4cdcc",
    "cim": "Roosevelt New Dealje és a magyar válságkezelés az 1930-as években",
    "kerdesek": [
     "Milyen szerzői szándék és politikai helyzet áll a New Deal forrásai mögött, és hogyan befolyásolja ez az eredmények bemutatását?",
     "A források alapján mely eszközök szolgálták a bankrendszer, a munkanélküliség és a mezőgazdaság rendezését?",
     "Hogyan vetné össze a New Deal értékelését a munkanélküliségi és termelési adatokkal, és mit mutat az összevetés?"
    ]
   },
   {
    "id": "c2f04d09-6636-54f8-bbef-084a829c52ab",
    "cim": "A nürnbergi törvények (1935) és a fasizmus doktrínája (1932)",
    "kerdesek": [
     "A nürnbergi törvények szövege hogyan mutatja meg a nemzetiszocialista rendszer jogfosztó jellegét a válságkezelés ígéretei mellett?",
     "Milyen nézőpontból készült a forrás, és hogyan ellenőrizné állításait a korabeli társadalmi tapasztalatokkal?",
     "Hogyan kapcsolódik a jogfosztás a rezsim gazdasági és háborús céljaihoz a források alapján?"
    ]
   }
  ],
  "ervek": [
   "A válság nem egyetlen okra vezethető vissza, a túltermelés, a hitel és a spekuláció együttese tette a rendszert sebezhetővé.",
   "A New Deal a kapitalizmus reformja volt, nem felszámolása, ezért a demokrácia keretei között maradt.",
   "A német takarékossági politika a válságot mélyítette, mert a kereslet csökkentése a munkanélküliséget növelte.",
   "A náci munkanélküliség-csökkenés a fegyverkezésre épült, ezért nem hasonlítható össze a békés közmunkák eredményeivel.",
   "A két ország eltérő politikai válasza bizonyítja, hogy a válság önmagában nem vezet szükségszerűen diktatúrához."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Hogyan terjedt át a válság az Egyesült Államokból Németországra?",
    "valaszvazlat": "Az amerikai bankok visszahívták európai hiteleiket, a rövid lejáratú kölcsönökre épülő német gazdaság pedig bankválságba került. A kereskedelem összezsugorodása és a protekcionizmus a folyamatot tovább mélyítette."
   },
   {
    "kerdes": "Miért volt a bankrendszer rendezése a New Deal első lépése?",
    "valaszvazlat": "Hitel nélkül a vállalatok termelni sem tudtak, a betétesek bizalma nélkül pedig a bankok nem működhettek. A bankok ellenőrzése és a betétbiztosítás ezért a helyreállítás előfeltétele volt."
   },
   {
    "kerdes": "Miben különbözött a Brüning-kormány és Roosevelt válságkezelése?",
    "valaszvazlat": "Brüning a kiadások és bérek csökkentésével a költségvetési egyensúlyt kereste, Roosevelt állami költekezéssel és közmunkákkal növelte a keresletet. Az egyik politika mélyítette, a másik enyhítette a válság társadalmi következményeit."
   },
   {
    "kerdes": "Miért nem szerzett a nemzetiszocialista párt abszolút többséget szabad választáson?",
    "valaszvazlat": "1932-ben a legnagyobb párt lett, de a szavazatok többségét nem kapta meg. Hitler kancellári kinevezéssel, az elnöki és konzervatív elit döntésével került hatalomra."
   },
   {
    "kerdes": "Hogyan értékelhető a New Deal eredményessége?",
    "valaszvazlat": "A bankrendszer stabilizálódott és a munkanélküliség csökkent, a teljes foglalkoztatást azonban csak a haditermelés hozta meg. Politikai eredménye a demokrácia megőrzése és a társadalombiztosítás megteremtése volt."
   }
  ],
  "hibak": [
   "A válság okát kizárólag a tőzsdekrachhal magyarázni és a túltermelést meg a hitelrendszer szerepét kihagyni.",
   "A New Dealt szocialista programként bemutatni, holott a piaci rendszer reformját jelentette.",
   "A náci hatalomátvételt kizárólag választási győzelemként bemutatni és a kancellári kinevezés szerepét kihagyni.",
   "A német munkanélküliség csökkenését szabadpiaci fellendülésként értelmezni a fegyverkezés említése nélkül.",
   "Az amerikai és a német válságkezelést csak a munkanélküliségi adatok alapján összehasonlítani, a politikai keretek vizsgálata nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a kulcsfogalmak tisztázása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A válság okai, az átterjedés mechanizmusa, a New Deal, a német út a diktatúráig, végül az összehasonlítás."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A New Deal forrásainak és a nürnbergi törvényeknek az értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő következtetés összefoglalása és a tétel megválaszolása egy rövid zárógondolattal."
   }
  ]
 },
 {
  "id": "emelt-2027-04",
  "sorszam": 4,
  "egyseg": "I. Gazdaság, gazdaságpolitika, anyagi kultúra",
  "temakor": "I. Gazdaság, gazdaságpolitika, anyagi kultúra",
  "temakorKod": 1,
  "cim": "Magyarország gazdasága 1867-től a 20. század végéig (gazdasági változások a dualizmus korában, a trianoni béke gazdasági hatásai, gazdasági konszolidáció az 1920-as években és a gazdasági válság, a Rákosi- és a Kádár-korszak gazdasága, gazdasági rendszerváltoztatás)",
  "bontas": [
   "gazdasági változások a dualizmus korában",
   "a trianoni béke gazdasági hatásai",
   "gazdasági konszolidáció az 1920-as években és a gazdasági válság",
   "a Rákosi- és a Kádár-korszak gazdasága",
   "gazdasági rendszerváltoztatás"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be, hogyan tette lehetővé a kiegyezés és a közös vámterület a dualizmus kori gazdasági fejlődést.",
   "Értékelje a trianoni béke gazdasági hatásait a nyersanyagforrásokra, a közlekedésre és a piacokra.",
   "Vizsgálja meg a Bethlen-konszolidáció pénzügyi lépéseit és a világgazdasági válság magyar következményeit.",
   "Hasonlítsa össze a Rákosi-korszak tervgazdaságát és a Kádár-korszak gazdaságpolitikáját a hiány és az életszínvonal szempontjából.",
   "Magyarázza meg a gazdasági rendszerváltoztatás folyamatát, a privatizációt és az átmenet társadalmi költségeit."
  ],
  "reqs": [
   "4.8",
   "5.3",
   "5.5",
   "6.3",
   "6.5",
   "6.6"
  ],
  "leckek": [
   "4.8.3 Az átalakuló társadalom sajátosságai. Az életmód változásai a századfordulón",
   "5.3.2 Trianon gazdasági, társadalmi és etnikai következményei",
   "6.5.1 A rendszer jellemzői a Kádár-korszakban. Életmód és mindennapok",
   "6.6.1 A rendszerváltás tartalma és következményei"
  ],
  "bevezetes": "Magyarország gazdasága 1867 és a 20. század vége között több egymástól gyökeresen eltérő rendszert élt át, a dualizmus piacgazdaságát, a két világháború közötti konszolidációt és válságot, a tervgazdaságot, majd a piacgazdasághoz való visszatérést. A tétel ezért a folytonosság és a törések vizsgálata, hogyan hatott a politikai keret a termelésre, a kereskedelemre és az életszínvonalra. Feleletemben a hivatalos bontás sorrendjét követem a dualizmustól a rendszerváltoztatásig. Minden korszaknál a gazdasági szerkezetet, a külső kapcsolatokat és a társadalmi következményeket együtt értékelem. A feleletben minden korszaknál megnevezem a tulajdonviszonyokat, az állam szerepét és a külső gazdasági kapcsolatokat. A forrásértelmezésben a kiegyezés, Trianon és a kádári alku dokumentumait vetem össze.",
  "targyalas": [
   {
    "cim": "Gazdasági változások a dualizmus korában",
    "perc": 3,
    "pontok": [
     "Az 1867. évi XII. törvénycikk a külügyet, a hadügyet és az ezekre vonatkozó pénzügyet közös ügyként rögzítette, Magyarország belső önállóságot, parlamentet és saját költségvetést kapott. A közös vámterület és a közös pénz a Monarchia egész piacát nyitotta meg a magyar termékek előtt. A mezőgazdasági kivitel az osztrák és cseh iparvidékek élelmiszerigényére épülhetett, ami a termelés bővülését ösztönözte. A közös pénz a kereskedelmi elszámolást is megkönnyítette, ahogyan azt a törvénycikk közös ügyekről szóló rendelkezései is rögzítették.",
     "A vasútépítés a korszak gazdasági átalakulásának motorja volt, a hálózat a mezőgazdasági térségeket a piacokkal és Budapesttel kötötte össze. A hitelrendszer és a bankok fejlődése a beruházásokat finanszírozta, a malomipar és az élelmiszer-feldolgozás a fővárost gazdasági központtá tette. Budapest 1873-ban Pest, Buda és Óbuda egyesítésével jött létre, és a századfordulóra világvárossá fejlődött. A vasúti tarifák a mezőgazdasági kivitel versenyképességét befolyásolták, miközben a vasúti hálózat a belső piac egységét is megteremtette.",
     "Az iparosodás a második ipari forradalom eredményeire épült, a Ganz-gyár transzformátora és a villamosítás a magyar ipar műszaki színvonalát mutatta. A zsidó emancipáció 1867-ben a polgári egyenlőség lépése volt, és a kereskedelmi valamint pénzügyi életben is hatott. A fejlődés azonban egyenlőtlen maradt, a nagybirtok és a szegényparasztság közötti különbség, valamint a kivándorlás társadalmi feszültséget jelzett. A villamosítás a városi életet és az ipart egyaránt átalakította, ami a magyar ipar európai versenyképességét is jelezte.",
     "A dualizmus gazdasága a Monarchia munkamegosztásába illeszkedett, Magyarország főként élelmiszert és nyersanyagot szállított, iparcikkeket pedig részben behozott. Ez a szerkezet növekedést hozott, de a magyar ipar fejlődését a közös vámterületen belül az erősebb osztrák és cseh ipar is korlátozta. A korszak mérlege ezért kettős, modernizáció és függőség egyszerre jellemezte. A közös vámterület a magyar ipar védelmét is korlátozta, és a mezőgazdasági kivitel a nagybirtokok jövedelmét is növelte.",
     "A dualizmus kori társadalmi átalakulást a városiasodás és a foglalkozási szerkezet változása is mutatta, a hivatalnokok, kereskedők és ipari munkások száma növekedett. Az oktatás bővülése a munkaerő képzettségét emelte, ami a gazdasági fejlődés emberi alapját adta. A modernizáció így a társadalom szerkezetét is átalakította, ahol a területi veszteség a gazdasági tér egészét átrendezte."
    ]
   },
   {
    "cim": "A trianoni béke gazdasági hatásai",
    "perc": 3,
    "pontok": [
     "Az 1920. június 4-én aláírt trianoni békeszerződés Magyarország területét Horvátország nélkül számítva mintegy 283 ezer négyzetkilométerről 93 ezer négyzetkilométerre csökkentette, a lakosság 18,2 millióról 7,6 millióra apadt. Mintegy 3,3 millió magyar került kisebbségi sorba a szomszédos államokban, százezrek menekültek a megmaradt országba. A területi veszteség gazdasági következményei a nyersanyagforrások és piacok elvesztésében jelentkeztek. A menekültek ellátása az állami költségvetést terhelte, miközben az új vámhatárok a hagyományos piacokat is elvágták.",
     "Az ország elveszítette faanyagának, érceinek és sójának jelentős részét, a vasúthálózat a határok mentén szétszakadt, Budapest központi szerepe csonka hálózatra korlátozódott. A tengeri kijárat megszűnt, a folyami és vasúti kapcsolatok az új államok vámhatáraiba ütköztek. A Monarchia egységes piaca helyett kis, egymással versengő nemzetgazdaságok jöttek létre, amelyek vámokkal védték saját termelésüket. A vámhatárok a hagyományos kereskedelmi kapcsolatokat szakították meg, ami az ipar nyersanyagellátását is megnehezítette.",
     "A gazdasági szerkezet is torzult, az ipar jelentős része Budapesten és környékén maradt, a nyersanyaglelőhelyek viszont határon kívülre kerültek. A mezőgazdasági területek aránya megnőtt, az ország agrárjellege erősödött, miközben az ipari kapacitás kihasználtsága csökkent. A menekültek elhelyezése, a jóvátétel és a hadsereg korlátozása további terhet jelentett a költségvetésre. Az agrárjelleg erősödése a kivitel szerkezetét is meghatározta, és a revízió célja a külpolitikai mozgásteret is szűkítette.",
     "A béke gazdasági hatása társadalmi és lelki következményekkel párosult, a trianoni trauma a nemzeti identitás központi elemévé vált. A revízió igénye a két világháború közötti politika meghatározó célja lett, ami a gazdaságpolitikai döntéseket is befolyásolta. A gazdasági alkalmazkodás ezért nem választható el a külpolitikai mozgástér szűkülésétől. A revízió célja a gazdasági döntéseket is befolyásolta, ahogyan a kölcsön feltételei a költségvetési fegyelmet is előírták.",
     "A trianoni béke után az ország energiaellátása is nehézségekbe ütközött, a szénbányák egy része határon kívülre került, a behozatal költsége növekedett. Az ipar nyersanyagellátásának bizonytalansága a termelést drágította. A gazdasági alkalmazkodás ezért az energia és a nyersanyag kérdését is érintette, miközben a pénzügyi rendezés a gazdasági bizalmat is helyreállította."
    ]
   },
   {
    "cim": "Gazdasági konszolidáció az 1920-as években és a gazdasági válság",
    "perc": 2,
    "pontok": [
     "Bethlen István miniszterelnöksége 1921 és 1931 között a politikai és gazdasági stabilizációt szolgálta. A pénzügyi rendezés 1924-ben népszövetségi kölcsönnel indult, amely a korona értékének stabilizálását és a költségvetés egyensúlyát tette lehetővé. A kölcsön feltételei a pénzügyek nemzetközi ellenőrzésével jártak, ami a szuverenitás korlátozását is jelentette. A kölcsön feltételei a pénzügyi fegyelmet is előírták, ami a paraszti gazdaságok eladósodását is tömegessé tette.",
     "1927-ben bevezették a pengőt, amely a pénzügyi stabilizáció jelképe lett. A mezőgazdasági kivitel és az ipar helyreállítása lassan haladt, a szerkezeti problémák, a nagybirtokrendszer és a szegényparasztság helyzete megmaradtak. Klebelsberg Kuno kultúrpolitikája az iskolahálózat fejlesztésével a nemzeti felemelkedést szolgálta, ami hosszú távon a munkaerő képzettségét is növelte. A pengő értékállósága a megtakarítások bizalmát erősítette, és a kereskedelmi függőség a politikai közeledést is erősítette.",
     "A világgazdasági válság 1929-től Magyarországot is súlyosan érintette, a mezőgazdasági árak összeomlása a parasztság jövedelmét és az állami bevételeket egyaránt csökkentette. A bankválság és a hitelek megszűnése az ipart is visszavetette, a munkanélküliség és a nyomorúság társadalmi feszültséget okozott. A konszolidáció eredményei így megrendültek, és a kormányzat a válságkezelés új eszközeit kereste. A válság a hitelrendszert is megrendítette, ahol a központi tervezés a termelés céljait is megszabta.",
     "Az 1930-as években a gazdaságpolitika az állam szerepének növelése és a tengelyhatalmakkal való kereskedelem felé fordult. A német piac a magyar mezőgazdasági kivitel fontos felvevője lett, ami a gazdasági függőséget is növelte. A revízió részleges megvalósulása a bécsi döntésekkel területgyarapodást hozott, de Magyarországot a háborús részvétel felé sodorta, amelynek gazdasági pusztítása a következő korszak kiindulópontja lett. A német kereskedelmi kapcsolat a politikai közeledést is erősítette, miközben a kollektivizálás a falusi társadalmat is átalakította.",
     "A válság éveiben a mezőgazdasági termékek ára a termelési költségek alá esett, a paraszti gazdaságok eladósodása tömegessé vált. Az állam beavatkozása a termények felvásárlásával és adósságrendezéssel igyekezett a helyzetet enyhíteni. A válságkezelés a gazdaságpolitika állami szerepét tartósan megnövelte, ami a fogyasztási cikkek hiányát is tartóssá tette."
    ]
   },
   {
    "cim": "A Rákosi-korszak gazdasága, a tervgazdaság kiépítése",
    "perc": 2,
    "pontok": [
     "1948 után a szovjet modell átvételével tervgazdaság épült ki, az államosítás a gyárakat, bankokat és a kereskedelem nagy részét állami tulajdonba vonta. A központi tervezés a nehézipar fejlesztését helyezte előtérbe, az ötéves tervek feszített célokat tűztek ki a szén, az acél és a gépipar termelésére. A fogyasztási cikkek termelése háttérbe szorult, ami tartós hiányt okozott a mindennapi életben. Az államosítás a magántulajdon felszámolását jelentette a gazdaság nagy részében, és a korszak öröksége a következő évtizedeket is meghatározta.",
     "A mezőgazdaság kollektivizálása a parasztságot termelőszövetkezetekbe kényszerítette, a beszolgáltatás és a kuláküldözés a termelést és a falusi társadalmat egyaránt megrendítette. Az életszínvonal csökkent, a jegyrendszer és az áruhiány a korszak mindennapjait meghatározta. A gazdasági torzulások és a terror együttese az 1956-os forradalom okai között szerepelt. A beszolgáltatás a paraszti termelés ösztönzését csökkentette, ahogyan a fogyasztás növelése a rendszer elfogadottságát is szolgálta.",
     "A Rákosi-korszak gazdasága a mennyiségi növekedést a minőség és a hatékonyság rovására hajszolta. A vállalatok a terv teljesítésében voltak érdekeltek, nem a fogyasztói igények kielégítésében, ezért a hiány és a pazarlás egyszerre volt jellemző. A külkereskedelem a szovjet blokk piacaira épült, a nyugati technológiától való elzárkózás a fejlődést korlátozta. A tervteljesítés kényszere a minőséget rontotta, miközben az eladósodás a reformok sürgősségét is jelezte.",
     "A korszak mérlege a politikai diktatúra és a gazdasági kényszer összefonódását mutatja. Az iparosítás munkahelyeket teremtett és a társadalmi mobilitás lehetőségeit is megnyitotta, de az árat az életszínvonal és a szabadság korlátozása jelentette. Az 1956-os forradalom leverése után a következő korszaknak ezzel az örökséggel kellett szembenéznie. Az iparosítás a városiasodást is gyorsította, ami a piacgazdaság intézményeinek kiépítését is jelentette.",
     "A tervgazdaság kiépítésével a magánkisipar és a kereskedelem visszaszorult, a szolgáltatások színvonala csökkent. A hiány a sorban állást és a kapcsolatok szerepét erősítette, ami a társadalmi viszonyokat is formálta. A gazdasági rendszer így a mindennapi élet rendjét is meghatározta, és az átmenet tapasztalatai a későbbi gazdaságpolitikát is befolyásolták."
    ]
   },
   {
    "cim": "A Kádár-korszak gazdasága, alku és kimerülés",
    "perc": 1,
    "pontok": [
     "1956 leverése után a Kádár-rendszer a politikai engedelmességért cserébe viszonylagos életszínvonal-növekedést és magánéleti szabadságot kínált. Az 1960-as években a mezőgazdaság engedményei, a háztáji gazdaságok és a fogyasztás növelése a rendszer mindennapi legitimációját szolgálták. Az 1968-as új gazdasági mechanizmus a tervgazdaság keretein belül piaci elemeket és vállalati önállóságot vezetett be, ami a hatékonyságot növelte, de a pártállami kereteket nem lépte túl. Az új gazdasági mechanizmus a vállalati érdekeltséget erősítette, ahol a városiasodás a foglalkozási szerkezetet is átalakította.",
     "A rendszer kimerülése a hetvenes és nyolcvanas években vált nyilvánvalóvá. Az olajválságok, a technológiai lemaradás és az alacsony termelékenység növekvő külföldi eladósodáshoz vezettek, a hiánygazdaság és a második gazdaság a hivatalos rendszer működésképtelenségét jelezte. A kádári alku gazdasági alapja így megingott, és a reformok kényszere a politikai átmenet előkészítője lett. Az eladósodás a reformok kényszerét is növelte, miközben az energiaellátás nehézségei a termelést is drágították.",
     "A Kádár-korszakban a második gazdaság, a háztáji termelés és a fusimunka a hivatalos jövedelmeket egészítette ki. Ez a jelenség az életszínvonal fenntartását segítette, ugyanakkor a rendszer működésképtelenségét is jelezte. A magánkezdeményezés tűrése a korszak gazdasági ellentmondásait mutatta, ami az állami beavatkozás szerepét is megnövelte."
    ]
   },
   {
    "cim": "Gazdasági rendszerváltoztatás és az átmenet költségei",
    "perc": 2,
    "pontok": [
     "1989-ben tárgyalásos átmenettel született meg a demokratikus jogállam, 1990-ben szabad választásokkal alakult meg az első demokratikusan választott kormány. A gazdasági rendszerváltoztatás a tervgazdaságot piacgazdasággal váltotta fel, a privatizáció az állami vállalatok magántulajdonba adását jelentette. Az árak felszabadítása és a külkereskedelem átrendeződése a szovjet piac összeomlásával egyszerre következett be. A privatizáció a tulajdonviszonyokat gyökeresen átalakította, és a hiány a társadalmi kapcsolatok szerepét is erősítette.",
     "Az átmenet súlyos társadalmi költségekkel járt, a munkanélküliség megjelenése, a termelés visszaesése és a vagyonvesztés sokakat érintett. A szerkezetváltás nyertesei és vesztesei közötti különbség a demokratikus rend támogatottságát is befolyásolta. A NATO és az Európai Unió csatlakozása a nyugati integrációt rögzítette, a gazdasági felzárkózás azonban hosszú folyamat maradt, amelynek értékelése ma is viták tárgya. Az átmenet veszteseinek helyzete a társadalmi viták középpontjába került, ahogyan a háztáji gazdaságok a jövedelmeket is kiegészítették.",
     "A rendszerváltoztatás után a külföldi tőke beáramlása és az export szerkezetének átalakulása a növekedés új alapjait teremtette meg. Az Európai Unióhoz való csatlakozás 2004-ben a piacok bővülését hozta, a felzárkózás üteme azonban térségenként eltért. A gazdasági átmenet értékelése ezért ma is a közbeszéd része, miközben az uniós csatlakozás a piaci lehetőségeket is bővítette."
    ]
   }
  ],
  "kovetkeztetes": "Magyarország gazdasága 1867 és a 20. század vége között a politikai rendszerek változásával együtt alakult át, a dualizmus növekedésétől a trianoni törésen és a konszolidáción át a tervgazdaságig, majd a piacgazdaság visszatéréséig. Minden korszakban a külső kapcsolatok, a tulajdonviszonyok és az állam szerepe döntötte el a fejlődés irányát és társadalmi árát. A folytonosságot a nyersanyag és piacfüggőség, valamint a felzárkózás igénye jelentette. A tétel tanulsága, hogy a gazdasági rendszerek értékelése csak a társadalmi következményekkel együtt ad teljes képet. A zárógondolatban azt emelem ki, hogy a gazdasági rendszerek cseréje minden esetben új nyerteseket és veszteseket teremtett.",
  "fogalmak": [
   {
    "fogalom": "kiegyezés",
    "magyarazat": "1867. évi megegyezés, amely Magyarország belső önállóságát és a közös ügyek rendjét rögzítette."
   },
   {
    "fogalom": "közös vámterület",
    "magyarazat": "Ausztria és Magyarország egységes vámterülete a dualizmus korában."
   },
   {
    "fogalom": "konszolidáció",
    "magyarazat": "A politikai és gazdasági viszonyok megszilárdítása a válság után, Bethlen István kormányzásához kötődően."
   },
   {
    "fogalom": "népszövetségi kölcsön",
    "magyarazat": "1924-ben a Népszövetség közreműködésével felvett külföldi kölcsön a pénzügyi stabilizációra."
   },
   {
    "fogalom": "pengő",
    "magyarazat": "1927-ben bevezetett magyar pénznem, a pénzügyi stabilizáció jelképe."
   },
   {
    "fogalom": "tervgazdaság",
    "magyarazat": "Központi tervezésre épülő gazdasági rendszer, amelyben az állam szabja meg a termelési célokat."
   },
   {
    "fogalom": "államosítás",
    "magyarazat": "Magántulajdonban lévő vállalatok állami tulajdonba vétele."
   },
   {
    "fogalom": "új gazdasági mechanizmus",
    "magyarazat": "1968-as reform, amely piaci elemeket és vállalati önállóságot vezetett be a tervgazdaság keretein belül."
   },
   {
    "fogalom": "hiánygazdaság",
    "magyarazat": "Olyan rendszer, amelyben a javak és szolgáltatások tartós hiánya a működés jellemzője."
   },
   {
    "fogalom": "privatizáció",
    "magyarazat": "Állami tulajdonban lévő vállalatok magántulajdonba adása."
   }
  ],
  "evszamok": [
   {
    "ev": "1867",
    "esemeny": "A kiegyezés, az 1867. évi XII. törvénycikk"
   },
   {
    "ev": "1873",
    "esemeny": "Budapest létrejötte Pest, Buda és Óbuda egyesítésével"
   },
   {
    "ev": "1896",
    "esemeny": "A millenniumi ünnepségek"
   },
   {
    "ev": "1920. június 4.",
    "esemeny": "A trianoni békeszerződés aláírása"
   },
   {
    "ev": "1924",
    "esemeny": "A népszövetségi kölcsön és a pénzügyi stabilizáció kezdete"
   },
   {
    "ev": "1927",
    "esemeny": "A pengő bevezetése"
   },
   {
    "ev": "1929",
    "esemeny": "A világgazdasági válság kezdete"
   },
   {
    "ev": "1948",
    "esemeny": "A tervgazdaság és az államosítások kezdete"
   },
   {
    "ev": "1968",
    "esemeny": "Az új gazdasági mechanizmus bevezetése"
   },
   {
    "ev": "1989. október 23.",
    "esemeny": "A Magyar Köztársaság kikiáltása"
   },
   {
    "ev": "1990",
    "esemeny": "Az első szabad választások Magyarországon"
   }
  ],
  "szemelyek": [
   {
    "nev": "Deák Ferenc",
    "szerep": "Politikus, a kiegyezés jogi és politikai előkészítője."
   },
   {
    "nev": "Andrássy Gyula",
    "szerep": "Az első dualizmus kori magyar miniszterelnök, később közös külügyminiszter."
   },
   {
    "nev": "Bethlen István",
    "szerep": "Miniszterelnök 1921 és 1931 között, a politikai és gazdasági konszolidáció irányítója."
   },
   {
    "nev": "Klebelsberg Kuno",
    "szerep": "Kultuszminiszter, az iskolafejlesztés és a kultúrpolitika meghatározó alakja."
   },
   {
    "nev": "Rákosi Mátyás",
    "szerep": "A pártállam vezetője, a tervgazdaság és a terror rendszerének megtestesítője."
   },
   {
    "nev": "Kádár János",
    "szerep": "Az MSZMP vezetője, a kádári alku politikájának megtestesítője."
   },
   {
    "nev": "Antall József",
    "szerep": "Az első szabadon választott kormány miniszterelnöke 1990-től."
   }
  ],
  "forrasok": [
   {
    "id": "037e0cd6-8054-500f-b191-76b7a65a7411",
    "cim": "Az 1867. évi XII. törvénycikk és a dualizmus pártrendszere",
    "kerdesek": [
     "A törvénycikk szerzői milyen politikai helyzetben rögzítették a közös ügyeket, és hogyan tükröződik ez a szöveg kompromisszumos jellegében?",
     "A törvény mennyiben biztosít magyar önállóságot és mennyiben korlátozza azt, mely szakaszok mutatják a kettősséget?",
     "Hogyan kapcsolódik a közös vámterület és pénz a gazdasági fejlődés lehetőségeihez a forrás alapján?"
    ]
   },
   {
    "id": "ea451f67-9d64-5aed-b321-333bb7b1967f",
    "cim": "Trianoni békeszerződés (1921. évi XXXIII. törvénycikk)",
    "kerdesek": [
     "Ki és milyen körülmények között alkotta meg a szerződés szövegét, és hogyan befolyásolja ez a forrás értelmezését?",
     "Mely rendelkezések érintették közvetlenül a gazdaságot, a határok, a jóvátétel és a közlekedési kapcsolatok szempontjából?",
     "Hogyan vetné össze a szerződés szövegét a gazdasági következményekről szóló statisztikai adatokkal?"
    ]
   },
   {
    "id": "6da0412a-dcf2-56a1-ae69-dac9e8766bed",
    "cim": "A kádári alku, a lakiteleki nyilatkozat (1987) és az 1989-es alkotmánymódosítás",
    "kerdesek": [
     "Milyen szerzői szándék és társadalmi helyzet áll a lakiteleki nyilatkozat mögött, és hogyan kapcsolódik a gazdasági válsághoz?",
     "Hogyan tükrözi az 1989-es alkotmánymódosítás a tárgyalásos átmenet kompromisszumait a piacgazdaságra való áttérés szempontjából?",
     "Mennyire hitelesen írják le a források a kádári alku mindennapi működését, és milyen társadalomtörténeti adatokkal érdemes összevetni őket?"
    ]
   }
  ],
  "ervek": [
   "A dualizmus gazdasági fejlődését a közös piac tette lehetővé, de ugyanez a szerkezet függőséget is teremtett.",
   "A trianoni béke gazdasági hatása a területvesztésen túl a piacok és a közlekedési hálózat szétszakadásában jelentkezett.",
   "A Bethlen-konszolidáció pénzügyileg sikeres volt, de a szerkezeti problémákat nem oldotta meg, ezért a válság mélyen érintette az országot.",
   "A Rákosi-korszak iparosítása és a Kádár-korszak életszínvonal-politikája eltérő válasz volt ugyanarra a legitimációs kérdésre.",
   "A rendszerváltoztatás gazdasági átmenete politikai felszabadulást és súlyos társadalmi költségeket egyszerre hozott."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Hogyan segítette a közös vámterület a magyar mezőgazdaságot?",
    "valaszvazlat": "A Monarchia egész piaca vám nélkül nyílt meg a magyar élelmiszer-kivitel előtt, az osztrák és cseh iparvidékek kereslete a termelést ösztönözte. A függőség ára az iparcikk-behozatal és az erősebb versenytársak jelenléte volt."
   },
   {
    "kerdes": "Melyek voltak a trianoni béke legfontosabb gazdasági hatásai?",
    "valaszvazlat": "A nyersanyagforrások és piacok elvesztése, a vasúthálózat szétszakadása és a tengeri kijárat megszűnése. Az ipar és a nyersanyaglelőhelyek elszakadása a szerkezetet is torzította."
   },
   {
    "kerdes": "Milyen lépésekből állt a Bethlen-konszolidáció pénzügyi rendezése?",
    "valaszvazlat": "A népszövetségi kölcsön 1924-ben a stabilizáció alapját adta, a költségvetési egyensúly és a pengő bevezetése 1927-ben a pénzügyi rendet rögzítette. A kölcsön nemzetközi ellenőrzéssel járt, ami a mozgásteret korlátozta."
   },
   {
    "kerdes": "Miben különbözött a Rákosi-korszak és a Kádár-korszak gazdaságpolitikája?",
    "valaszvazlat": "A Rákosi-korszak a nehézipar feszített fejlesztését és a kollektivizálást erőltette az életszínvonal rovására, a Kádár-korszak a fogyasztást és az 1968-as reform piaci elemeit helyezte előtérbe. Mindkettő tervgazdaság maradt, de a társadalmi alku jellege eltért."
   },
   {
    "kerdes": "Miért járt a gazdasági rendszerváltoztatás társadalmi költségekkel?",
    "valaszvazlat": "A privatizáció, az árfelszabadítás és a szovjet piac összeomlása egyszerre következett be, a termelés visszaesett és a munkanélküliség megjelent. A szerkezetváltás nyertesei és vesztesei közötti különbség hosszú távon is érezhető maradt."
   }
  ],
  "hibak": [
   "A dualizmus gazdaságát csak a fejlődés oldaláról bemutatni és a függőséget valamint az egyenlőtlenségeket kihagyni.",
   "A trianoni béke hatásait csak területi adatokkal jellemezni és a piacok meg a közlekedés szétszakadását nem vizsgálni.",
   "A Bethlen-konszolidációt teljes sikerként bemutatni és a szerkezeti problémák megmaradását elhallgatni.",
   "A Rákosi-korszakot és a Kádár-korszakot azonos tervgazdaságként kezelni a gazdaságpolitikai különbségek bemutatása nélkül.",
   "A rendszerváltoztatást csak politikai eseményként bemutatni és a privatizáció társadalmi költségeit kihagyni."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a kulcsfogalmak tisztázása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A dualizmus, a trianoni hatások, a konszolidáció és válság, a Rákosi és Kádár-korszak, végül a rendszerváltoztatás kifejtése a bontás sorrendjében."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Az 1867. évi törvénycikk, a trianoni szerződés és a kádári alku forrásainak értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő következtetés összefoglalása és a tétel megválaszolása egy rövid zárógondolattal."
   }
  ]
 },
 {
  "id": "emelt-2027-05",
  "sorszam": 5,
  "egyseg": "II. Népesség, település, életmód",
  "temakor": "II. Népesség, település, életmód",
  "temakorKod": 2,
  "cim": "Az Erdélyi Fejedelemség a 16–17. században",
  "bontas": [
   "etnikai és vallási helyzet",
   "államszervezet"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be, hogyan alakult ki az Erdélyi Fejedelemség a három részre szakadt országban.",
   "Jellemezd Erdély etnikai összetételét és a rendi nemzetek rendszerét.",
   "Értelmezd a vallási türelem erdélyi gyakorlatát és annak határait.",
   "Mutasd be a fejedelemség államszervezetét, a fejedelem és a rendek viszonyát.",
   "Értékeld Erdély szerepét a magyar államiság és a kultúra fenntartásában."
  ],
  "reqs": [
   "3.3",
   "3.4",
   "3.2"
  ],
  "leckek": [
   "3.4.1 Erdély sajátos etnikai és vallási helyzete",
   "3.3.3 A mohácsi vész és az ország részekre szakadása",
   "3.2.4 A hazai reformáció és a barokk kulturális hatásai"
  ],
  "bevezetes": "Az Erdélyi Fejedelemség a mohácsi vereség utáni országfelbomlás egyik legfontosabb következménye volt, és másfél évszázadon át önálló magyar államiságot őrzött a Kárpát-medence keleti felében. A tétel azt vizsgálja, hogyan tudott egy oszmán befolyás alatt álló, etnikailag és vallásilag sokszínű terület működő államot fenntartani. A felelet íve a kialakulástól indul, az etnikai és vallási viszonyokon át az államszervezet bemutatásáig halad, majd Erdély történelmi szerepének értékelésével zárul. A téma középpontjában az a kérdés áll, hogyan biztosította a fejedelemség belső rendjét a sokszínűség közepette. A források közül a tordai határozat és a mohácsi beszámoló értelmezése segíti a kifejtést. A felelet során a politikai események mellett a társadalmi és vallási viszonyok bemutatása is hangsúlyt kap, mert a tétel az etnikai és vallási helyzetet, valamint az államszervezetet jelöli ki fő szempontként.",
  "targyalas": [
   {
    "cim": "A fejedelemség kialakulása a három részre szakadt országban",
    "perc": 3,
    "pontok": [
     "Az 1526-os mohácsi vereség és II. Lajos halála után kettős királyválasztás következett, Szapolyai János és Habsburg Ferdinánd egyaránt igényt tartott a magyar koronára. A belső megosztottság megkönnyítette az oszmán előrenyomulást, Buda 1541-es elfoglalásával pedig az ország három részre szakadása véglegessé vált. A keleti országrész Szapolyai fia, János Zsigmond uralma alatt külön útra lépett, és ebből alakult ki fokozatosan az Erdélyi Fejedelemség. A három országrész eltérő fejlődése ezért nem pusztán politikai, hanem társadalmi és vallási szempontból is hosszú távú következményekkel járt, és a fejedelemség története a magyar történelem folytonosságának fontos láncszeme, amely a megosztottság korában is állami keretet biztosított.",
     "A fejedelemség jogi helyzetét az 1570-es speyeri szerződés rendezte, amelyben János Zsigmond lemondott a királyi címről, és Erdély fejedelmeként ismerte el a Habsburg uralkodó felsőbbségét. Erdély ugyanakkor az Oszmán Birodalom vazallusává is vált, éves adót fizetett a Portának, és külpolitikáját erősen korlátozta a szultáni befolyás. Ez a kettős függés sajátos mozgásteret adott, mert a fejedelem a két nagyhatalom ellentétét kihasználva őrizhette meg belső önállóságát. A fejedelemség fennmaradása azt bizonyította, hogy a két birodalom közötti térben is lehetséges volt működő magyar állam fenntartása, és az etnikai és vallási viszonyok ismerete nélkül a fejedelemség politikai működése sem érthető meg.",
     "Erdély területe a középkori Erdély mellett a Partiumot, vagyis Bihar, Szatmár és több szomszédos vármegye részét is magában foglalta, lakossága mintegy hatszázezer és egymillió fő között mozgott. A fejedelemség földrajzilag védhető hegyvidéki térség volt, amelynek hágóit és várai védték a keleti határt. A viszonylagos biztonság lehetővé tette a népesség és a gazdaság fejlődését akkor is, amikor a hódoltság és a végvári övezet súlyos pusztulást szenvedett. A terület védhetősége és a sóbányák jövedelme a fejedelemség gazdasági alapjait is erősítette, és a rendi nemzetek együttműködése a fejedelemség fennmaradásának társadalmi alapja volt.",
     "A 17. században Báthory Gábor, Bethlen Gábor és I. Rákóczi György idején Erdély a magyar politika egyik legaktívabb szereplőjévé vált, és többször indított hadjáratot a Habsburgok ellen. A fejedelemség ekkor nemcsak menedék, hanem a rendi szabadságok és a protestáns vallásgyakorlat védelmezője is volt. A század második felében azonban a török háborúk és a Habsburg előretörés meggyengítették, az 1691-es Diploma Leopoldinum pedig Erdélyt a Habsburg Birodalom külön tartományává tette. A Diploma Leopoldinum után Erdély különállása közigazgatási formában tovább élt, önálló fejedelem nélkül, és a vallási türelem gyakorlata a társadalmi béke fenntartásának eszközeként is működött."
    ]
   },
   {
    "cim": "Etnikai helyzet és a rendi nemzetek rendszere",
    "perc": 3,
    "pontok": [
     "Erdély népessége etnikailag rendkívül sokszínű volt, magyarok, székelyek, szászok, románok és kisebb számban más népcsoportok éltek egymás mellett. A magyarság elsősorban a vármegyékben és a városokban, a székelység a keleti határvidéken, a szászság a dél-erdélyi királyföldön alkotott összefüggő tömböket. A román lakosság főként a hegyvidéki területeken és a déli térségekben élt, aránya a korszakban folyamatosan növekedett. A népesség számának ingadozását a járványok és a háborús pusztítások is befolyásolták, a békés évtizedekben viszont növekedés indult, és az államszervezet működése a rendi szabadság és a fejedelmi hatalom egyensúlyára épült.",
     "A politikai jogokat nem az etnikai hovatartozás önmagában, hanem a rendi státusz határozta meg, ezért alakult ki a három rendi nemzet rendszere. A magyar nemesség, a székelyek és a szászok alkották a három politikai nemzetet, amelyek az 1437-es kápolnai unió óta együtt vettek részt az országgyűlésen. A románság ezzel szemben nem rendelkezett rendi képviselettel, közösségei főként jobbágyi és pásztorkodó rétegekből álltak, ami tartós társadalmi feszültség forrása lett. A rendi nemzetek együttműködése a törvényhozásban és az adózásban is megmutatkozott, a közös országgyűlés a fejedelemség egységét tartotta fenn, és Erdély kulturális teljesítménye a politikai önállóság társadalmi hátterét is erősítette.",
     "A székelyek katonai szolgálat fejében kollektív szabadságot élveztek, saját székekben éltek, és jelentős részük nem fizetett adót, ami különleges helyzetet teremtett számukra. A szászok városi polgársága önkormányzattal, saját jogrenddel és fejlett kézművességgel rendelkezett, Nagyszeben, Brassó és Beszterce a kereskedelem fontos központjai voltak. A magyar nemesség vármegyei szervezete a fejedelemség politikai életének gerincét adta, a főnemesi családok közül kerültek ki a fejedelmek és a főméltóságok. A székely szabadság védelme a fejedelmek számára katonai érdek is volt, mert a határvédelem a székely közösségekre épült, és a fejedelemség gazdasági alapjai a só- és érckereskedelemre, valamint a mezőgazdaságra épültek.",
     "Az etnikai sokszínűség a mindennapi együttélést is meghatározta, a vásárokon, a városokban és a határvidékeken több nyelv volt használatban, a magyar mellett a német és a román is elterjedt volt. A fejedelmek tudatosan törekedtek arra, hogy a rendi nemzetek egyensúlyát fenntartsák, mert a belső béke a fejedelemség fennmaradásának feltétele volt. Ugyanakkor a románok politikai jogfosztottsága és a görögkeleti vallás háttérbe szorítása hosszú távon olyan ellentétet hozott létre, amely a későbbi századokban is éreztette hatását. A nyelvi sokszínűség a hivatalos ügyintézésben a magyar nyelv előtérbe kerülésével járt együtt, a latin szerepe fokozatosan csökkent, és a diplomáciai mozgástér kihasználása a fejedelmek politikai ügyességét bizonyította."
    ]
   },
   {
    "cim": "Vallási helyzet és a tordai türelem",
    "perc": 2,
    "pontok": [
     "A reformáció Erdélyben gyorsan és több irányban terjedt, a lutheri tanok elsősorban a szászok körében, a kálvini irányzat a magyarok és székelyek között hódított, az unitárius eszmék pedig Kolozsvár környékén erősödtek meg. A katolikus egyház birtokainak jelentős részét elveszítette, hívei kisebbségbe kerültek, de vallásgyakorlatuk nem szűnt meg teljesen. A román lakosság többsége görögkeleti vallású maradt, egyháza azonban nem kapott a bevett felekezetekkel azonos jogokat. A felekezetek iskolái és nyomdái a műveltség terjedését szolgálták, a magyar nyelvű oktatás a nemzeti kultúra alapjává vált, és a társadalmi rétegek viszonya a rendi szerkezet keretei között alakult, a jobbágyság helyzete Erdélyben is terhes volt.",
     "Az 1568-as tordai országgyűlés határozata európai viszonylatban is kiemelkedő vallási türelmet hirdetett, kimondta, hogy mindenki szabadon gyakorolhatja hitét, és a prédikátorokat nem szabad vallási meggyőződésük miatt üldözni. A határozat négy bevett felekezetet ismert el, a katolikust, a lutheránust, a reformátust és az unitáriust, amelyek szabadon tarthattak istentartást és fenntarthatták egyházi szervezeteiket. Ez a rendezés azért volt lehetséges, mert egyetlen felekezet sem rendelkezett olyan erővel, hogy a többit elnyomja. A tordai határozat szövege a lelkiismereti szabadság elvét is megfogalmazta, ezért a vallási türelem európai történetében kiemelt helyet kap, és a fejedelemség vége a térség erőviszonyainak átrendeződését jelezte.",
     "A vallási türelem nem jelentett modern értelemben vett vallásszabadságot, a bevett felekezeteken kívüliek, így a görögkeletiek és a zsidók, korlátozásokkal éltek, az 1572-es törvény pedig megtiltotta újabb vallási irányzatok terjesztését. A fejedelmek maguk is beavatkoztak az egyházi ügyekbe, Báthory István a katolikus megújulást, Bethlen Gábor és a Rákócziak a református egyházat támogatták. A vallási egyensúly fenntartása tehát politikai érdek is volt, mert a felekezeti béke a rendi együttműködés alapját képezte. A fejedelmi beavatkozások ellenére a felekezeti béke fennmaradt, mert a rendek többsége a türelem fenntartásában volt érdekelt.",
     "A reformáció kulturális hatásai Erdélyben különösen erősek voltak, magyar nyelvű bibliafordítások, zsoltároskönyvek és iskolák terjesztették az anyanyelvi műveltséget. Kolozsváron Heltai Gáspár nyomdája, Gyulafehérváron a fejedelmi nyomda és a kollégium vált a könyvkultúra központjává, Bethlen Gábor pedig külföldi tudósokat hívott az országba. A vallási sokszínűség így nemcsak teológiai kérdés volt, hanem az oktatás, az irodalom és a magyar nyelv fejlődésének is motorja lett. A könyvkultúra fejlődése a reformáció és a fejedelemség politikai önállóságának közös eredménye volt."
    ]
   },
   {
    "cim": "Államszervezet, a fejedelem és a rendek viszonya",
    "perc": 2,
    "pontok": [
     "Az Erdélyi Fejedelemség élén a fejedelem állt, akit az országgyűlés választott, a gyakorlatban azonban a választás gyakran öröklődő jellegűvé vált a Báthory, Bethlen és Rákóczi családok esetében. A fejedelem volt a hadsereg főparancsnoka, ő irányította a külpolitikát, nevezte ki a főméltóságokat, és jelentős fejedelmi birtokok jövedelmére támaszkodott. Hatalmát ugyanakkor korlátozta az országgyűlés, amely az adót megszavazta, törvényeket alkotott, és a fejedelem megválasztásakor feltételeket szabott. Az országgyűlés évente ülésezett, határozatai a fejedelemség törvényhozásának folytonosságát biztosították.",
     "A kormányzásban a fejedelmi tanács és a kancellária játszott központi szerepet, a főméltóságok között a főkapitány, a kincstartó és a vajdai tisztség utódai voltak a legfontosabbak. A közigazgatás a vármegyékre, a székely és szász székekre, valamint a szabad királyi városokra épült, ezek saját önkormányzattal és bíráskodással rendelkeztek. A törvénykezést az 1653-ban kiadott Approbatae Constitutiones és az 1669-es Compilatae Constitutiones gyűjtötte össze, amelyek a szokásjogot és az országgyűlési határozatokat rögzítették. A vármegyék és székek önkormányzata a helyi ügyek intézését a közösségek kezében tartotta, ami a rendi szabadság gyakorlati tartalmát adta.",
     "A fejedelemség pénzügyei a fejedelmi birtokok, a só- és ércbányászat, valamint a rendek által megszavazott adó bevételeire épültek, Erdély a sókereskedelemből és a marhakivitelből jelentős jövedelemhez jutott. A hadsereg gerincét a székely katonák, a vármegyei nemesi felkelés és a fizetett zsoldosok adták, a határvédelemben a várak és a hajdúk is fontos szerepet kaptak. Bethlen Gábor idején a fejedelemség hadereje és diplomáciája európai szinten is számottevő volt, amit a harmincéves háborúba való bekapcsolódása is mutatott. A kereskedelem a havasalföldi és moldvai kapcsolatok révén is élénk volt, a vámbevételek a kincstárt erősítették.",
     "A fejedelem és a rendek viszonya nem volt feszültségmentes, az erőskezű fejedelmek központosításra törekedtek, a rendek viszont szabadságaik megőrzését követelték. Az 1606-os bécsi béke Bocskai István felkelésének eredményeként rögzítette a magyar rendi jogokat és a protestáns vallásgyakorlat szabadságát, ami Erdély és a királyi Magyarország viszonyát is rendezte. A rendi ellenállás és a fejedelmi hatalom egyensúlya olyan politikai kultúrát hozott létre, amely a törvényességre és a tárgyalásra épített, szemben a Habsburg abszolutizmus törekvéseivel. A rendi ellenállás hagyománya a későbbi magyar politikai gondolkodásban is tovább élt."
    ]
   },
   {
    "cim": "Erdély szerepe és a fejedelemség vége",
    "perc": 2,
    "pontok": [
     "Erdély történelmi jelentősége abban állt, hogy a három részre szakadt országban megőrizte a magyar államiság folytonosságát, saját uralkodóval, országgyűléssel, törvényhozással és diplomáciával rendelkezett. A fejedelemség menedéket adott a Habsburg területekről menekülő protestánsoknak és a nemzeti ellenállás szervezőinek, Bocskai és Bethlen hadjáratai a rendi szabadságok védelmét szolgálták. A magyar kultúra szempontjából Erdély a könyvnyomtatás, az iskoláztatás és a magyar nyelvű irodalom egyik legfontosabb központjává vált. A fejedelemség emlékezete a magyar nemzeti történetírásban a szabadság és a türelem példájaként maradt fenn.",
     "A fejedelemség hanyatlása a 17. század közepén gyorsult fel, II. Rákóczi György szerencsétlen lengyelországi hadjárata 1657-ben súlyos vereséggel és török megtorlással járt, Várad 1660-as eleste pedig megnyitotta az utat a további oszmán nyomás előtt. A Habsburgok a török háborúk során fokozatosan terjesztették ki befolyásukat, az 1691-es Diploma Leopoldinum Erdélyt külön tartományként csatolta a birodalomhoz. A fejedelemség megszűnése után Erdély rendi és vallási sajátosságai tovább éltek, de önálló államisága nem állt helyre. A megszűnés után Erdély társadalmi szerkezete lassan változott, a rendi és vallási viszonyok még évtizedekig meghatározók maradtak.",
     "Erdély öröksége a magyar történelemben a szabadság és a sokszínűség példájaként maradt fenn, a fejedelemség emlékezete a későbbi korok politikai gondolkodását is befolyásolta. A rendi szabadságok és a vallási türelem hagyománya a reformkor és a modern magyar államiság előzményei között is helyet kapott. A fejedelemség története ezért nemcsak Erdély, hanem az egész magyar történelem szempontjából tanulságos fejezet."
    ]
   }
  ],
  "kovetkeztetes": "Az Erdélyi Fejedelemség példája azt mutatja, hogy a sokszínűség és a politikai önállóság együtt is fenntartható volt, ha a rendek és a felekezetek közötti egyensúlyt törvények és tárgyalások biztosították. Erdély egyszerre volt oszmán vazallus és a magyar államiság hordozója, vallási türelme pedig európai mércével is kiemelkedett. A fejedelemség öröksége a magyar politikai kultúrában, a vallásszabadság gondolatában és Erdély későbbi sajátos státuszában élt tovább. A fejedelemség története ezért a magyar államiság és a vallási türelem történetének egyaránt fontos fejezete. Erdély példája a sokszínű társadalom működésének lehetőségét is megmutatja.",
  "fogalmak": [
   {
    "fogalom": "Erdélyi Fejedelemség",
    "magyarazat": "A három részre szakadt ország keleti felén 1570 és 1691 között fennálló, oszmán vazallusi helyzetű magyar állam."
   },
   {
    "fogalom": "rendi nemzet",
    "magyarazat": "Politikai jogokkal rendelkező rendi közösség, Erdélyben a magyar nemesség, a székelység és a szászság alkotta."
   },
   {
    "fogalom": "bevett felekezet",
    "magyarazat": "Államilag elismert és szabad vallásgyakorlattal rendelkező egyház, Erdélyben négy ilyen felekezet volt."
   },
   {
    "fogalom": "Partium",
    "magyarazat": "Az Erdélyhez csatolt, Erdélyen kívüli vármegyék összefoglaló neve a fejedelemség területén."
   },
   {
    "fogalom": "vazallus",
    "magyarazat": "Nagyhatalomnak adót fizető és külpolitikájában korlátozott, de belső önállósággal rendelkező állam."
   },
   {
    "fogalom": "országgyűlés",
    "magyarazat": "A rendek törvényhozó és adó megszavazására jogosult gyűlése, amely a fejedelmet is megválasztotta."
   },
   {
    "fogalom": "Diploma Leopoldinum",
    "magyarazat": "Az 1691-es oklevél, amely Erdélyt a Habsburg Birodalom külön tartományává tette, jogait részben megőrizve."
   },
   {
    "fogalom": "Approbatae Constitutiones",
    "magyarazat": "Az 1653-ban kiadott erdélyi törvénygyűjtemény, amely a szokásjogot és az országgyűlési határozatokat rögzítette."
   }
  ],
  "evszamok": [
   {
    "ev": "1526",
    "esemeny": "A mohácsi csata és II. Lajos halála, a kettős királyválasztás kezdete."
   },
   {
    "ev": "1541",
    "esemeny": "Buda török kézre kerülése, az ország három részre szakadásának véglegessé válása."
   },
   {
    "ev": "1568",
    "esemeny": "A tordai országgyűlés határozata a vallási türelemről."
   },
   {
    "ev": "1570",
    "esemeny": "A speyeri szerződés, János Zsigmond Erdély fejedelmeként ismerik el."
   },
   {
    "ev": "1606",
    "esemeny": "A bécsi béke Bocskai felkelésének zárásaként rögzíti a rendi és vallási jogokat."
   },
   {
    "ev": "1613–1629",
    "esemeny": "Bethlen Gábor fejedelemsége, Erdély fénykora és európai diplomáciai szerepe."
   },
   {
    "ev": "1653",
    "esemeny": "Az Approbatae Constitutiones kiadása, az erdélyi törvények gyűjteménye."
   },
   {
    "ev": "1657",
    "esemeny": "II. Rákóczi György lengyelországi hadjáratának kudarca és a török megtorlás."
   },
   {
    "ev": "1660",
    "esemeny": "Várad eleste, Erdély meggyengülése."
   },
   {
    "ev": "1691",
    "esemeny": "A Diploma Leopoldinum, Erdély Habsburg tartománnyá válása."
   }
  ],
  "szemelyek": [
   {
    "nev": "Szapolyai János",
    "szerep": "Magyar királyként az Erdélyi Fejedelemség kialakulásának előkészítője."
   },
   {
    "nev": "János Zsigmond",
    "szerep": "Az első erdélyi fejedelem a speyeri szerződés után, a tordai türelem korszakának uralkodója."
   },
   {
    "nev": "Báthory István",
    "szerep": "Erdélyi fejedelem és lengyel király, a fejedelemség megerősítője."
   },
   {
    "nev": "Bocskai István",
    "szerep": "A Habsburgok elleni felkelés vezetője, a bécsi béke kivívója."
   },
   {
    "nev": "Bethlen Gábor",
    "szerep": "Erdély fénykorának fejedelme, a kultúra és a diplomácia kiemelkedő szervezője."
   },
   {
    "nev": "I. Rákóczi György",
    "szerep": "Fejedelem, a református egyház és az oktatás támogatója."
   }
  ],
  "forrasok": [
   {
    "id": "55d98c16-4d6c-5b4f-ab39-8c7a0a71909e",
    "cim": "Az 1568-as tordai határozat és az 1606-os bécsi béke",
    "kerdesek": [
     "Mit jelentett a tordai határozat a prédikátorok és a hívek számára, és mely felekezetekre vonatkozott a türelem?",
     "Hogyan kapcsolódik össze a tordai türelem és az 1606-os bécsi béke a rendi szabadságok védelmében?",
     "Mely csoportok maradtak ki a bevett felekezetek köréből, és mit árul el ez a korabeli vallásszabadság határairól?"
    ]
   },
   {
    "id": "f77ae7d1-e8fa-5ad0-9841-b136cf012986",
    "cim": "Brodarics beszámolója Mohácsról és Tinódi éneke Eger viadaláról",
    "kerdesek": [
     "Hogyan mutatja be a forrás a mohácsi vereség okait, és milyen szerepet tulajdonít a belső megosztottságnak?",
     "Mit árul el Tinódi éneke a végvári küzdelmek társadalmi hátteréről és a korabeli közvéleményről?",
     "Hogyan segítette elő Mohács és a várháborúk kora Erdély különválását a királyi Magyarországtól?"
    ]
   }
  ],
  "ervek": [
   "Erdély vazallusi helyzete ellenére valódi államiságot őrzött, mert saját törvényhozása, hadserege és diplomáciája volt.",
   "A tordai türelem nem modern vallásszabadság volt, hanem a rendi egyensúlyra épülő, törvényben rögzített felekezeti béke.",
   "A három rendi nemzet rendszere egyszerre biztosította a belső stabilitást és zárta ki a románságot a politikai jogokból.",
   "Erdély kulturális szerepe a magyar nyelvű könyvnyomtatásban és iskoláztatásban a politikai önállósággal együtt értelmezhető.",
   "A fejedelemség bukását nem belső szétesés, hanem a két nagyhatalom erőviszonyainak megváltozása okozta."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért nevezhető Erdély a magyar államiság hordozójának, ha oszmán vazallus volt?",
    "valaszvazlat": "Erdély saját fejedelmet választott, országgyűlést tartott, törvényeket alkotott és diplomáciai kapcsolatokat tartott fenn, vagyis működő állami intézményei voltak. A vazallusi adó és a Porta befolyása a külpolitikát korlátozta, a belső kormányzás azonban a fejedelem és a rendek kezében maradt."
   },
   {
    "kerdes": "Miben különbözött a tordai türelem a modern vallásszabadságtól?",
    "valaszvazlat": "A tordai határozat négy bevett felekezet szabad vallásgyakorlatát biztosította, de a görögkeletiek és más csoportok nem kaptak azonos jogokat, és új irányzatok terjesztését később megtiltották. A türelem tehát rendi és felekezeti egyensúlyra épült, nem minden egyén jogára."
   },
   {
    "kerdes": "Hogyan működött a három rendi nemzet rendszere?",
    "valaszvazlat": "A magyar nemesség, a székelyek és a szászok küldöttei együtt alkották az országgyűlést, és együtt döntöttek az adóról és a törvényekről. A rendszer a kápolnai unióra épült, a románság azonban rendi képviselet nélkül maradt."
   },
   {
    "kerdes": "Miért volt Bethlen Gábor kora Erdély fénykora?",
    "valaszvazlat": "Bethlen megerősítette a fejedelemség pénzügyeit és hadseregét, európai diplomáciai kapcsolatokat épített, és támogatta a kollégiumokat, a nyomdákat és a tudósokat. Erdély ekkor a harmincéves háborúban is számottevő politikai szereplővé vált."
   },
   {
    "kerdes": "Milyen okok vezettek a fejedelemség megszűnéséhez?",
    "valaszvazlat": "II. Rákóczi György 1657-es hadjárata és Várad eleste meggyengítette Erdélyt, a török háborúk során pedig a Habsburgok fokozatosan átvették az ellenőrzést. Az 1691-es Diploma Leopoldinum Erdélyt külön tartományként csatolta a birodalomhoz."
   }
  ],
  "hibak": [
   "A tordai türelmet korlátlan vallásszabadságként bemutatni, holott csak a bevett felekezetekre vonatkozott.",
   "A románságot rendi nemzetként említeni, pedig politikai képviselettel nem rendelkezett.",
   "Erdélyt független államnak nevezni a vazallusi helyzet és a Habsburg igények említése nélkül.",
   "A fejedelmet korlátlan uralkodóként ábrázolni, holott az országgyűlés adót szavazott és feltételeket szabott.",
   "A fejedelemség végét egyetlen csatához kötni a hosszabb erőviszony-változás bemutatása helyett."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés és a felelet ívének bejelentése a bontás szempontjai alapján."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 12,
    "leiras": "A bontás minden szempontjának kifejtése adatokkal, okokkal és következményekkel, a szakaszok sorrendjében haladva."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 4,
    "leiras": "A kiválasztott forráskártyák rövid értelmezése és összekapcsolása a kifejtett szempontokkal."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "Összegzés, a fő kérdés megválaszolása és a hosszabb távú következmények megnevezése."
   }
  ]
 },
 {
  "id": "emelt-2027-06",
  "sorszam": 6,
  "egyseg": "II. Népesség, település, életmód",
  "temakor": "II. Népesség, település, életmód",
  "temakorKod": 2,
  "cim": "Demográfiai és etnikai változások Magyarországon a 18. századtól az 1920-as évekig",
  "bontas": [
   "az ország újjáépülése a 18. században",
   "dualizmus kora",
   "trianoni béke"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be a török hódoltság utáni népességpusztulást és az újranépesítés folyamatát.",
   "Jellemezd a 18. századi betelepítéseket és a nemzetiségi arányok átalakulását.",
   "Mutasd be a dualizmus korának népességnövekedését, városiasodását és kivándorlását.",
   "Értelmezd a nemzetiségi kérdés demográfiai hátterét a dualizmus idején.",
   "Mutasd be a trianoni béke etnikai és demográfiai következményeit."
  ],
  "reqs": [
   "3.5",
   "4.5",
   "4.8",
   "4.9",
   "5.3"
  ],
  "leckek": [
   "3.5.2 Demográfiai változások, a nemzetiségi arányok alakulása",
   "4.9.1 Nemzetiségek a dualizmus korában",
   "4.5.4 Budapest világvárossá fejlődése",
   "5.3.2 Trianon gazdasági, társadalmi és etnikai következményei"
  ],
  "bevezetes": "A 18. század elején Magyarország népessége a másfél évszázados háborúk következtében súlyosan megfogyatkozott, a következő kétszáz évben pedig újranépesítés, gyors növekedés, majd a trianoni határváltozás alakította át az ország etnikai térképét. A tétel azt vizsgálja, hogyan változott a népesség száma és összetétele az újjáépüléstől a dualizmuson át az 1920-as évekig. A felelet íve a 18. századi betelepítésektől a dualizmus kori modernizáción át Trianon demográfiai következményeiig halad. A téma középpontjában a népesség számának és összetételének változása áll, a betelepítésektől Trianonig. A népszámlálási adatok és a törvények értelmezése a kifejtés gerincét adja. A felelet során a számadatok mellett a folyamatok okainak és következményeinek bemutatása is hangsúlyt kap, mert a demográfiai változások csak társadalmi összefüggéseikben értelmezhetők.",
  "targyalas": [
   {
    "cim": "Népességpusztulás és újjáépülés a 18. században",
    "perc": 3,
    "pontok": [
     "A török hódoltság és a felszabadító háborúk idején Magyarország népessége jelentősen visszaesett, a 16. század eleji mintegy három és fél milliós lakosság a 18. század elejére alig haladta meg a két és fél milliót, Erdéllyel együtt is csak körülbelül négy millió főt tett ki. A pusztulás különösen a középső és déli területeket sújtotta, az Alföld nagy része elnéptelenedett, falvak százai tűntek el, a megművelt föld aránya drámaian csökkent. A népességhiány a gazdaság helyreállításának legnagyobb akadályává vált, mert munkaerő nélkül a birtokok nem termeltek jövedelmet. A népességhiány a hadsereg utánpótlását és az adóbevételeket is érintette, ezért az újranépesítés állami érdek volt.",
     "Az újranépesítés két formában zajlott, a belső vándorlás során a sűrűbben lakott északi és nyugati területekről költöztek családok az üres alföldi térségekbe, a külső betelepítés pedig külföldről hozott új lakosokat. A földesurak és a kincstár adókedvezményekkel, ingyen földdel és házépítési támogatással csábították a telepeseket, mert minden új jobbágycsalád adót és munkát jelentett. A Rákóczi-szabadságharcot lezáró 1711-es szatmári béke után a viszonylagos béke lehetővé tette, hogy a telepítések évtizedeken át folyamatosan zajljanak. A telepítések sikere a föld minősége és a piacok közelsége szerint eltért, egyes falvak gyorsan megerősödtek, mások elnéptelenedtek.",
     "A betelepítések legfontosabb csoportját a német telepesek alkották, akiket a Duna mentén, a Bánátban és Tolna, Baranya térségében telepítettek le, ők hozták magukkal a fejlettebb gazdálkodási módszereket és a szőlőművelés ismereteit. A szerbek a déli határvidéken és a Bánátban, a románok Erdélyben és a keleti vármegyékben, a szlovákok az Alföld északi peremén és Békés környékén erősítették meg jelenlétüket. A betelepítés tehát nemcsak a népességet pótolta, hanem az ország etnikai összetételét is tartósan átalakította. A német telepesek falvai a gazdálkodás és az építkezés terén is mintát adtak a környezetük számára.",
     "A 18. század végére Magyarország lakossága Erdéllyel együtt megközelítette a kilenc milliót, vagyis a század elejéhez képest több mint kétszeresére nőtt, ami a békés évtizedek, a járványok ritkulása és a betelepítések együttes eredménye volt. A növekedést a mezőgazdaság helyreállása, az új falvak alapítása és a városok fejlődése kísérte, a piacok újra megteltek, a kézművesség és a kereskedelem feléledt. Ugyanakkor a magyarság aránya az összlakosságon belül csökkent, a század végén már alig érte el a negyven százalékot, ami a következő század nemzetiségi kérdésének demográfiai alapjává vált. A népesség növekedése a belső piac bővülését is lehetővé tette, a kereskedelem és a kézművesség fellendült."
    ]
   },
   {
    "cim": "A nemzetiségi arányok alakulása a 19. század első felében",
    "perc": 2,
    "pontok": [
     "A 19. század első felében a népesség tovább növekedett, az 1840-es években Magyarország és Erdély együttes lakossága meghaladta a tizenhárom milliót, a növekedés üteme azonban a járványok és az éhínségek miatt egyenetlen volt. A magyarság aránya lassan emelkedni kezdett, elsősorban a természetes szaporodás és a városi asszimiláció hatására, de az ország továbbra is soknemzetiségű maradt. A szlovákok, románok, németek, szerbek, horvátok és ruszinok együtt a lakosság több mint felét alkották. A nyelvkérdés a demográfiai viszonyokkal együtt a nemzetiségi mozgalmak kialakulásának hátterét adta.",
     "A reformkorban a nyelvkérdés a demográfiai viszonyokkal is összefonódott, a magyar nyelv államnyelvvé válása a nemzetiségek körében ellenállást váltott ki, mert saját nyelvük és kultúrájuk fennmaradását féltették. Az 1844-es törvény a magyart tette hivatalos nyelvvé, ami a nem magyar anyanyelvű lakosság számára hátrányt jelentett a közigazgatásban és az oktatásban. Az 1848–49-es szabadságharc idején a nemzetiségi ellentétek fegyveres konfliktusokká fajultak, a szerb, román és szlovák mozgalmak a Habsburg udvarral kerestek szövetséget. Az 1848-as törvények a jobbágyfelszabadítással a társadalmi mobilitás feltételeit teremtették meg.",
     "A szabadságharc leverése után a neoabszolutizmus évei alatt a népesség növekedése lelassult, a háborús veszteségek és a járványok, köztük az 1850-es évek kolerajárványai, súlyos demográfiai terhet jelentettek. A jobbágyfelszabadítás ugyanakkor hosszú távon a társadalmi mobilitást növelte, a szabad költözés lehetővé tette, hogy a családok a jobb megélhetést ígérő területekre vándoroljanak. A vasútépítés kezdetei már jelezték azt a belső vándorlást, amely a dualizmus korában teljesedett ki. A szabad költözés a munkaerőpiac kialakulásának előfeltétele volt, hatása a dualizmus korában teljesedett ki.",
     "A demográfiai változások a településszerkezetet is átalakították, az Alföldön a tanyásodás erősödött, a mezővárosok népessége nőtt, a hegyvidéki területeken viszont a túlnépesedés és a földhiány vált jellemzővé. A zsidóság létszáma a 18. század végi betelepülések után gyorsan emelkedett, közösségeik elsősorban a kereskedelmi központokban és a városokban erősödtek meg. Ezek a folyamatok készítették elő azt a helyzetet, amelyben a dualizmus korának gazdasági modernizációja már egy soknemzetiségű, de magyar többség felé mozduló társadalmat talált. A tanyásodás az Alföld településszerkezetének sajátos formájává vált, a tanyák a mezővárosok körül szerveződtek."
    ]
   },
   {
    "cim": "Népességnövekedés és városiasodás a dualizmus korában",
    "perc": 3,
    "pontok": [
     "A dualizmus fél évszázada alatt Magyarország népessége látványosan növekedett, az 1869-es népszámláláskor mintegy tizenöt és fél millió, az 1910-es népszámláláskor már több mint húsz millió fő élt a Magyar Királyság területén Horvátország nélkül. A növekedés oka a halálozás csökkenése volt, a közegészségügy fejlődése, a járványok visszaszorítása és az élelmezés javulása miatt egyre több gyermek érte meg a felnőttkort. A születési arány eközben lassan csökkenni kezdett, de a természetes szaporodás még évtizedekig magas maradt. A közegészségügy fejlődése, a védőoltások és a kórházak bővülése a halálozás csökkenésének fontos tényezője volt.",
     "A népességnövekedés legfontosabb társadalmi következménye a városiasodás volt, a gyáripar és a közlekedés fejlődése tömegeket vonzott a városokba, különösen Budapestre, amely 1873-as egyesítése után Európa egyik leggyorsabban növekvő fővárosává vált. Budapest lakossága 1910-re meghaladta az egymillió főt, a városi lakosság aránya országosan is jelentősen emelkedett. A városba költözés belső vándorlást indított el, a falusi fiatalok a gyárakban, az építőiparban és a szolgáltatásokban kerestek munkát, ami a hagyományos közösségek felbomlásával járt. A városba költözés a családok szerkezetét is átalakította, a többgenerációs háztartások helyét a kisebb családok vették át.",
     "A növekedés másik oldala a kivándorlás volt, a 19. század végétől különösen a hegyvidéki és a keleti vármegyékből indultak tömegek Amerikába, elsősorban az Egyesült Államokba, a jobb megélhetés reményében. A kivándorlók száma a dualizmus utolsó évtizedeiben elérte az évi százezer főt is, összesen mintegy másfél millió ember hagyta el az országot, egy részük később visszatért. A kivándorlás oka a földhiány, a túlnépesedés és az alacsony munkabérek voltak, hatása pedig a hazai munkaerőpiacot és a nemzetiségi arányokat egyaránt érintette. A kivándorlók hazautalásai a hazai családok megélhetését segítették, a falvakban a pénzforgalom élénkült.",
     "A dualizmus kori demográfiai folyamatok a társadalmi szerkezetet is átalakították, a polgárság és a munkásság létszáma nőtt, a parasztság aránya lassan csökkent, az értelmiség és a hivatalnoki réteg megerősödött. A nők munkavállalása a városokban terjedni kezdett, a családok mérete a városi környezetben fokozatosan csökkent, ami a modern demográfiai átmenet kezdetét jelezte. A népességnövekedés tehát egyszerre jelentett gazdasági erőt és társadalmi feszültséget, mert a fejlődés hasznai egyenlőtlenül oszlottak meg az ország különböző vidékei között. A társadalmi átalakulás a politikai életet is érintette, a polgárság és a munkásság politikai súlya növekedett."
    ]
   },
   {
    "cim": "Etnikai viszonyok és a nemzetiségi kérdés",
    "perc": 3,
    "pontok": [
     "Az 1910-es népszámlálás szerint a Magyar Királyság lakosságának mintegy ötvennégy százaléka vallotta magát magyar anyanyelvűnek, a többi nemzetiség közül a románok aránya közel tizenhat, a szlovákoké tíz, a németeké tíz százalékot tett ki, a szerbek, ruszinok és horvátok kisebb arányban voltak jelen. A magyarság arányának növekedése a természetes szaporodás mellett az asszimilációval is magyarázható, a városi környezetben, az iskolákban és a hivatalokban sok német, szlovák és zsidó származású lakos vált magyarrá. Az asszimiláció azonban nem volt egyirányú folyamat, a nemzetiségi vidékeken a magyar kisebbség helyenként beolvadt a többségi közösségekbe. A népszámlálások adatai a korabeli állam számára a tervezés alapjává váltak, a statisztika a kormányzás eszközévé lett.",
     "Az 1868-as nemzetiségi törvény a nemzetiségek számára nyelvhasználati jogokat biztosított a közigazgatásban, az oktatásban és a bíróságok előtt, a gyakorlatban azonban ezeket a jogokat gyakran korlátozták. A magyar kormányok a nemzeti egység erősítésére törekedtek, az oktatáspolitikában a magyar nyelv terjesztése került előtérbe, amit a nemzetiségek a magyarosítás eszközeként éltek meg. A nemzetiségi politikusok, így a román, szlovák és szerb vezetők, egyre határozottabban követelték a kulturális és politikai jogok bővítését, sőt egyesek területi autonómiát is felvetettek. A nemzetiségi törvény végrehajtásának hiányosságai a nemzetiségi politikusok bizalmatlanságát erősítették.",
     "A zsidóság helyzete sajátos volt, az 1867-es emancipációs törvény egyenlő jogokat adott a zsidó lakosságnak, közösségeik a gazdasági és kulturális életben jelentős szerepet vállaltak, és nagy részük magyarnak vallotta magát. A cigányság, vagyis a romák helyzete ezzel szemben a társadalom peremén maradt, létszámukat a népszámlálások pontatlanul rögzítették, közösségeik főként vándorló vagy letelepedett, szegény rétegekből álltak. A nemzetiségi kérdés tehát nemcsak a nagy nemzetiségek és a magyarság viszonyát jelentette, hanem a társadalmi beilleszkedés eltérő útjait is. A zsidóság asszimilációja a magyar kultúrában való részvétellel járt együtt, a felekezet és a nemzeti hovatartozás kérdése eltérően alakult.",
     "A nemzetiségi feszültségek az első világháború idején kiéleződtek, a nemzetiségi mozgalmak a Monarchia gyengülésével egyre nyíltabban fogalmazták meg elszakadási céljaikat, a csehszlovák, román és délszláv törekvések nemzetközi támogatást kaptak. A háborús vereség és a Monarchia felbomlása után a nemzetiségi területek elszakadása elkerülhetetlenné vált, a demográfiai térkép és a politikai határok újrarajzolása együtt zajlott. A dualizmus nemzetiségpolitikájának kudarca így nemcsak belső kérdés maradt, hanem a trianoni béke egyik legfontosabb előzményévé vált. A nemzetiségi mozgalmak külföldi kapcsolatai a Monarchia külpolitikáját is befolyásolták."
    ]
   },
   {
    "cim": "A trianoni béke demográfiai következményei",
    "perc": 2,
    "pontok": [
     "Az 1920-as trianoni békeszerződés Magyarország területét a háború előtti harmadára csökkentette, a Magyar Királyság mintegy kétharmada a szomszédos államokhoz került, Csehszlovákia, Románia, Jugoszlávia és Ausztria osztozott a leválasztott területeken. Az ország lakossága húsz millió főről mintegy hét és fél millióra csökkent, vagyis a népesség több mint fele az új határokon kívülre került. A veszteség nemcsak területi és gazdasági volt, hanem demográfiai is, mert a leválasztott térségek népessége nélkül az ország társadalmi szerkezete alapjaiban változott meg. A menekültek befogadása a társadalmi szolidaritás és az állami gondoskodás próbája is volt.",
     "A határon túlra került magyarság létszáma mintegy három és fél millió főt tett ki, a legnagyobb magyar közösségek Erdélyben, a Felvidéken és a Délvidéken éltek, ahol a magyarság helyenként többséget alkotott, máshol kisebbségi helyzetbe került. Az új államokban a magyar kisebbségek jogait a kisebbségvédelmi szerződések elvben biztosították, a gyakorlatban azonban nyelvhasználati és oktatási korlátozásokkal kellett szembenézniük. A határon túli magyarság sorsa a két világháború közötti magyar politika központi kérdésévé vált, a revízió gondolata a közvélemény széles rétegeit mozgósította. A határon túli magyarság kulturális intézményeinek fenntartása a kisebbségi lét egyik központi feladatává vált.",
     "A trianoni határváltozás Magyarországon belül is népmozgást indított el, a leválasztott területekről menekültek és áttelepülők érkeztek, különösen a köztisztviselők, tanárok és katonatisztek családjai, akiket az új államokban elbocsátottak vagy ellehetetlenítettek. A menekültek száma több százezer főt tett ki, elhelyezésük és munkához juttatásuk súlyos társadalmi terhet jelentett a háború utáni, gazdasági válsággal küzdő ország számára. A főváros és a vidéki városok lakossága ennek következtében átmenetileg felduzzadt, a lakáshiány és a munkanélküliség súlyosbodott. A trianoni trauma emlékezete a magyar közgondolkodásban a 20. század egészében meghatározó maradt.",
     "Az új határokon belül Magyarország etnikailag sokkal egységesebbé vált, az 1920-as népszámlálás szerint a lakosság közel kilencven százaléka magyar anyanyelvű volt, a német kisebbség alkotta a legnagyobb nemzetiségi csoportot. A népesség szerkezetének megváltozása a nemzetiségi kérdést nem szüntette meg, hanem áthelyezte, a kérdés súlypontja a határon túli magyar kisebbségek védelmére került. A demográfiai veszteség emléke és a határon túli közösségek sorsa a 20. századi magyar történelmi tudat egyik meghatározó elemévé vált, hatása napjainkig érezhető."
    ]
   }
  ],
  "kovetkeztetes": "A 18. századtól az 1920-as évekig tartó időszak demográfiai története az újjáépülés, a növekedés és a drámai veszteség ívét rajzolja ki, a betelepítések soknemzetiségű országot hoztak létre, a dualizmus modernizációja pedig a magyarság arányát és a városiasodást egyaránt növelte. A trianoni béke ezt a folyamatot szakította meg, a határok átrendezése milliókat helyezett új állami keretekbe. A népesség és az etnikai viszonyok változása ezért nem pusztán számok története, hanem a magyar társadalom szerkezetének és önképének alakulása is. A demográfiai folyamatok megértése nélkül a nemzetiségi kérdés és Trianon következményei sem értelmezhetők. A népesség története a magyar társadalom szerkezetének alakulását is feltárja.",
  "fogalmak": [
   {
    "fogalom": "újranépesítés",
    "magyarazat": "Az elnéptelenedett területek benépesítése belső vándorlással és külföldi telepesek betelepítésével a 18. században."
   },
   {
    "fogalom": "betelepítés",
    "magyarazat": "Az állam vagy a földesúr által szervezett, kedvezményekkel támogatott telepítés külföldi vagy távoli lakosokból."
   },
   {
    "fogalom": "urbanizáció",
    "magyarazat": "A városi lakosság arányának növekedése és a városi életforma terjedése a gazdasági fejlődés következtében."
   },
   {
    "fogalom": "kivándorlás",
    "magyarazat": "A lakosság tartós távozása az országból a jobb megélhetés reményében, a dualizmus korában főként Amerikába."
   },
   {
    "fogalom": "asszimiláció",
    "magyarazat": "Egy népcsoport tagjainak beolvadása egy másik közösségbe nyelvben és kultúrában, gyakran a városi környezet hatására."
   },
   {
    "fogalom": "nemzetiségi törvény",
    "magyarazat": "Az 1868-as törvény, amely a nemzetiségek nyelvhasználati jogait rögzítette a közigazgatásban és az oktatásban."
   },
   {
    "fogalom": "emancipáció",
    "magyarazat": "Jogegyenlőség biztosítása egy korábban korlátozott jogokkal rendelkező csoport számára, a zsidóság esetében 1867-ben."
   },
   {
    "fogalom": "trianoni békeszerződés",
    "magyarazat": "Az 1920-as béke, amely Magyarország területét és lakosságát drasztikusan csökkentette."
   },
   {
    "fogalom": "kisebbségvédelem",
    "magyarazat": "Nemzetközi szerződésekben rögzített jogok a nemzeti kisebbségek nyelvének és kultúrájának védelmére."
   }
  ],
  "evszamok": [
   {
    "ev": "1711",
    "esemeny": "A szatmári béke, a békés újjáépülés és a betelepítések kezdete."
   },
   {
    "ev": "1723",
    "esemeny": "A Pragmatica Sanctio törvénybe iktatása, a Habsburg öröklés rendezése."
   },
   {
    "ev": "1767",
    "esemeny": "Mária Terézia úrbéri rendelete a jobbágyterhek szabályozásáról."
   },
   {
    "ev": "1844",
    "esemeny": "A magyar nyelv hivatalos nyelvvé válása."
   },
   {
    "ev": "1867",
    "esemeny": "A kiegyezés és a zsidó emancipáció törvénye."
   },
   {
    "ev": "1868",
    "esemeny": "A nemzetiségi törvény elfogadása."
   },
   {
    "ev": "1873",
    "esemeny": "Pest, Buda és Óbuda egyesítése, Budapest létrejötte."
   },
   {
    "ev": "1910",
    "esemeny": "Népszámlálás, a Magyar Királyság lakossága meghaladja a húsz millió főt."
   },
   {
    "ev": "1920",
    "esemeny": "A trianoni békeszerződés aláírása és hatálybalépése."
   }
  ],
  "szemelyek": [
   {
    "nev": "Mária Terézia",
    "szerep": "Uralkodó, a betelepítések és az úrbéri rendezés támogatója."
   },
   {
    "nev": "II. József",
    "szerep": "Uralkodó, a népszámlálás elrendelője és a jobbágyrendelet kibocsátója."
   },
   {
    "nev": "Eötvös József",
    "szerep": "Kultuszminiszter, a nemzetiségi törvény előkészítője."
   },
   {
    "nev": "Deák Ferenc",
    "szerep": "A kiegyezés előkészítője, a dualizmus rendszerének megalapozója."
   },
   {
    "nev": "Tisza Kálmán",
    "szerep": "Miniszterelnök, a dualizmus kori kormányzás meghatározó alakja."
   },
   {
    "nev": "Bethlen István",
    "szerep": "Miniszterelnök a trianoni béke utáni konszolidáció idején."
   }
  ],
  "forrasok": [
   {
    "id": "30f1ce33-3872-5b31-bbcd-d56773e9b7f2",
    "cim": "A Pragmatica Sanctio (1723), az úrbéri rendelet (1767) és a Ratio Educationis (1777)",
    "kerdesek": [
     "Hogyan segítette az úrbéri rendelet a jobbágycsaládok helyzetének rendezését és a népesség megtartását?",
     "Milyen kapcsolat mutatható ki a Habsburg államépítés és az újranépesítés folyamata között?",
     "Miért volt fontos a Ratio Educationis a népesség műveltségi viszonyainak alakulásában?"
    ]
   },
   {
    "id": "3e04c5bf-439e-5fc8-b39f-c14ed3fd91e5",
    "cim": "Az 1867. évi XVII. és az 1868. évi XLIV. törvénycikk",
    "kerdesek": [
     "Milyen jogokat biztosított a nemzetiségi törvény a nemzetiségek nyelvhasználatára nézve?",
     "Hogyan viszonyult egymáshoz a zsidó emancipáció és a nemzetiségi kérdés rendezése?",
     "Mely pontokon maradt el a törvények gyakorlati megvalósítása a jogszabályi ígéretektől?"
    ]
   },
   {
    "id": "ea451f67-9d64-5aed-b321-333bb7b1967f",
    "cim": "Trianoni békeszerződés (1921. évi XXXIII. törvénycikk)",
    "kerdesek": [
     "Mely területek kerültek a szomszédos államokhoz, és hogyan változott ezzel Magyarország lakossága?",
     "Hogyan kezeli a szerződés a kisebbségek védelmének kérdését?",
     "Milyen demográfiai következményekkel járt a határon túli magyarság kisebbségi helyzetbe kerülése?"
    ]
   }
  ],
  "ervek": [
   "A 18. századi betelepítések egyszerre pótolták a népességhiányt és alakították ki az ország soknemzetiségű szerkezetét.",
   "A dualizmus kori népességnövekedés fő oka a halálozás csökkenése volt, nem a születések emelkedése.",
   "Az asszimiláció elsősorban városi jelenség volt, a nemzetiségi vidékeken a közösségek megőrizték nyelvüket.",
   "A trianoni veszteség demográfiai súlya abban állt, hogy a magyarság közel harmada került az új határokon kívülre.",
   "A nemzetiségi kérdés rendezése a törvényi jogok és a gyakorlati megvalósítás közötti ellentét miatt maradt sikertelen."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért csökkent a magyarság aránya a 18. században, ha a népesség nőtt?",
    "valaszvazlat": "A népességnövekedés jelentős része a betelepítésekből származott, német, szerb, román és szlovák telepesek érkeztek nagy számban. A magyarság létszáma is nőtt, de aránya az összlakosságon belül a nem magyar telepesek miatt csökkent."
   },
   {
    "kerdes": "Mely tényezők okozták a dualizmus kori kivándorlást?",
    "valaszvazlat": "A hegyvidéki és keleti térségekben a földhiány és a túlnépesedés, valamint az alacsony munkabérek késztették a családokat távozásra. Az amerikai munkaerőpiac magasabb béreket kínált, a hajójegyek és az ügynökök hálózata pedig megkönnyítette az utat."
   },
   {
    "kerdes": "Hogyan változott a magyarság aránya 1910 és 1920 között?",
    "valaszvazlat": "1910-ben a Magyar Királyság lakosságának mintegy ötvennégy százaléka volt magyar anyanyelvű, a trianoni határok után viszont az ország lakosságának közel kilencven százaléka lett magyar. A változás oka a nemzetiségi területek leválasztása volt, miközben mintegy három és fél millió magyar került határon túlra."
   },
   {
    "kerdes": "Miért volt fontos Budapest növekedése demográfiai szempontból?",
    "valaszvazlat": "Budapest a belső vándorlás fő célpontjává vált, lakossága 1910-re meghaladta az egymillió főt, és a városi asszimiláció, a polgárosodás központja lett. A főváros növekedése a gyáripar és a közlekedés fejlődését tükrözte."
   },
   {
    "kerdes": "Milyen következményekkel járt a menekültek érkezése Trianon után?",
    "valaszvazlat": "Több százezer áttelepülő, főként köztisztviselők és tanárok családjai érkeztek a leválasztott területekről, elhelyezésük lakáshiányt és munkanélküliséget súlyosbított. A menekültkérdés a konszolidáció egyik legnehezebb társadalmi feladata lett."
   }
  ],
  "hibak": [
   "A betelepítéseket kizárólag német telepítésekként bemutatni, holott szerb, román és szlovák betelepülések is zajlottak.",
   "Az 1910-es népszámlálás adatait a mai Magyarország területére vonatkoztatni a történeti királyság helyett.",
   "A trianoni veszteséget csak területi veszteségként tárgyalni a lakosság és a határon túli magyarság említése nélkül.",
   "Az asszimilációt erőszakos magyarosítással azonosítani, holott jelentős része önkéntes városi beolvadás volt.",
   "A kivándorlást csak magyar jelenségként bemutatni, pedig a nemzetiségi vidékeket is erősen érintette."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés és a felelet ívének bejelentése a bontás szempontjai alapján."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A bontás minden szempontjának kifejtése adatokkal, okokkal és következményekkel, a szakaszok sorrendjében haladva."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A kiválasztott forráskártyák rövid értelmezése és összekapcsolása a kifejtett szempontokkal."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "Összegzés, a fő kérdés megválaszolása és a hosszabb távú következmények megnevezése."
   }
  ]
 },
 {
  "id": "emelt-2027-07",
  "sorszam": 7,
  "egyseg": "II. Népesség, település, életmód",
  "temakor": "II. Népesség, település, életmód",
  "temakorKod": 2,
  "cim": "Az ipari forradalmak társadalmi háttere és hatásai",
  "bontas": [
   "az ipari forradalmak társadalmi előfeltételei",
   "a gyári rendszer és a városiasodás",
   "a társadalmi rétegződés átalakulása",
   "a munkásmozgalom és a szociális reformok"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be az ipari forradalom társadalmi és gazdasági előfeltételeit Angliában.",
   "Jellemezd a gyári rendszer kialakulását és a városiasodás folyamatát.",
   "Mutasd be a második ipari forradalom társadalmi hatásait és Magyarország bekapcsolódását.",
   "Értelmezd a munkásosztály helyzetét és a szociális reformok kialakulását.",
   "Értékeld az ipari forradalmak hosszú távú társadalmi következményeit."
  ],
  "reqs": [
   "4.2",
   "4.5",
   "4.1"
  ],
  "leckek": [
   "4.2.1 Az ipari forradalom legjelentősebb területei (könnyűipar, nehézipar, közlekedés) és néhány találmánya",
   "4.2.2 Az ipari fordalom teremtette ellentmondások",
   "4.5.1 A második ipari forradalom alapvető vonásai",
   "4.5.2 A technikai fejlődés hatása a környezetre és az életmódra"
  ],
  "bevezetes": "Az ipari forradalom a történelem egyik legmélyebb társadalmi átalakulása volt, amely a termelés módját, a települések szerkezetét és az emberek mindennapi életét egyaránt megváltoztatta. A tétel azt vizsgálja, milyen társadalmi feltételek tették lehetővé az iparosodást, és milyen következményekkel járt a gyári rendszer elterjedése. A felelet íve az angol előzményektől a két ipari hullám bemutatásán át a társadalmi rétegződés és a szociális reformok tárgyalásáig halad. A téma középpontjában a technikai változás és a társadalmi átalakulás összefüggése áll. A gyári törvény és a társadalmi programok forrásai a hatások értelmezését segítik. A felelet során a találmányok felsorolása helyett a társadalmi hatások bemutatása kap hangsúlyt, mert a tétel az ipari forradalmak hátterét és következményeit vizsgálja.",
  "targyalas": [
   {
    "cim": "Társadalmi előfeltételek és az első hullám Angliában",
    "perc": 3,
    "pontok": [
     "Az ipari forradalom Angliában azért indulhatott el a 18. század második felében, mert ott alakultak ki először a szükséges társadalmi és gazdasági feltételek, a tőkefelhalmozás, a szabad munkaerő és a piac bővülése. A mezőgazdaság átalakulása, a bekerítések és a termelékenység növekedése felszabadította a falusi munkaerő egy részét, amely a városokban keresett megélhetést. A gyarmati kereskedelem és a tengeri szállítás nyeresége tőkét biztosított a vállalkozásokhoz, a parlamentáris rendszer pedig a magántulajdon biztonságát garantálta. A tőkefelhalmozás és a piac bővülése nélkül a technikai újítások elterjedése sem lett volna lehetséges, és az ipari forradalom társadalmi háttere a polgári átalakulás folyamatával fonódott össze.",
     "A technikai újítások a textiliparban kezdődtek, a fonó- és szövőgépek megsokszorozták a termelékenységet, James Watt 1769-ben szabadalmaztatott gőzgépe pedig függetlenítette a termelést a vízfolyásoktól és az állati erőtől. A gőzgép a bányászatban, a gyárakban és a közlekedésben egyaránt alkalmazhatóvá vált, a vasút megjelenése, az 1825-ben megnyílt Stockton és Darlington közötti vonal, új korszakot nyitott a szállításban. A találmányok egymást erősítették, a vasút keresletet teremtett a szén és az acél iránt, a gőzhajó pedig a világkereskedelmet gyorsította fel. A gőzgép alkalmazása a termelést a városokba összpontosította, a szénbányák közelsége az ipari központok helyét is meghatározta, és a gyári rendszer elterjedése a munka és a szabadidő viszonyát is átalakította.",
     "A gyári rendszer kialakulása a munka szervezését is átalakította, a kézműves műhelyek helyét a nagyüzemek vették át, ahol a munkások meghatározott munkaidőben, gépek mellett, munkamegosztásban dolgoztak. A gyár a termelést egy helyre összpontosította, a tulajdonos tőkét fektetett be, a munkás pedig bérért adta el munkaerejét, ez a viszony a tőkés termelés alapjává vált. A termelés mennyisége ugrásszerűen nőtt, a gyári áruk olcsóbbá váltak, a kézműves termékek piaca összeszűkült, ami sok kisiparos tönkremeneteléhez vezetett. A gyári fegyelem és a munkaidő szabályozása a munkások életformáját alapjaiban változtatta meg, és a városiasodás a társadalmi kapcsolatok új formáit hozta létre.",
     "Az iparosodás terjedése egyenlőtlen volt, Belgium, Franciaország és a német államok a 19. század első felében követték Angliát, Kelet-Európában és Magyarországon a folyamat később és lassabban indult el. Ahol a feudális viszonyok erősek maradtak, a jobbágyrendszer és a céhek korlátozták a munkaerő mozgását és a vállalkozást, ezért az iparosodás előfeltétele a polgári átalakulás volt. A társadalmi háttér tehát nem kísérője, hanem feltétele volt a technikai változásnak, a találmányok csak ott terjedtek el gyorsan, ahol a társadalom befogadta őket. A polgári átalakulás, a jogegyenlőség és a szabad vállalkozás az iparosodás társadalmi feltétele volt, és a második hullám a fogyasztói társadalom kialakulásának feltételeit teremtette meg."
    ]
   },
   {
    "cim": "Városiasodás és a mindennapi élet átalakulása",
    "perc": 2,
    "pontok": [
     "Az ipari forradalom legszembetűnőbb társadalmi következménye a városiasodás volt, a gyárak köré ipari városok nőttek, Manchester, Birmingham és a Ruhr-vidék lakossága néhány évtized alatt többszörösére emelkedett. A falvakból érkező családok a városi bérházakban és munkásnegyedekben telepedtek le, ahol a lakások zsúfoltak, a vízellátás és a csatornázás kezdetleges volt. A városi élet újfajta közösségeket hozott létre, a rokonsági és falusi kötelékek helyét a munkahelyi és lakóhelyi kapcsolatok vették át. A városi infrastruktúra kiépítése a modern önkormányzatok kialakulásával is együtt járt, és a munkásmozgalom a demokratizálódás folyamatának is része volt.",
     "A városi környezet egészségügyi következményei súlyosak voltak, a levegő és a víz szennyezése, a zsúfoltság miatt a járványok, különösen a kolera és a tífusz, gyorsan terjedtek, a csecsemőhalandóság a munkásnegyedekben rendkívül magas volt. A 19. század közepétől a városok közegészségügyi reformokba kezdtek, vízvezetékeket, csatornákat és kórházakat építettek, ami a halálozás fokozatos csökkenéséhez vezetett. A városiasodás tehát egyszerre jelentett nyomorúságot és a modern közszolgáltatások kialakulásának kezdetét. A közegészségügyi reformok a társadalmi nyomás és a tudományos ismeretek bővülésének közös eredményei voltak, és a szociális reformok a modern állam társadalmi szerepét alapozták meg.",
     "A mindennapi élet ritmusa is megváltozott, a gyári munkaidő a természeti ritmus helyett az óra és a gyári szabályzat rendjét követte, a munkanap gyakran tizenkét, sőt tizennégy órás volt. A családok életében a nők és a gyermekek munkavállalása általánossá vált, mert a férfi keresete önmagában nem fedezte a megélhetést, a gyermekmunka a bányákban és a gyárakban különösen elterjedt volt. A szabadidő kevés volt, a szórakozás formái, a kocsmák, a vásárok és később a sport, a városi tömegek életének részévé váltak. A gyermekmunka visszaszorítása az oktatás bővülésével is összefüggött, a kötelező iskoláztatás a gyermekek életét alakította át, és az oktatás bővülése a társadalmi mobilitás csatornájává vált.",
     "A fogyasztás szerkezete is átalakult, a gyári áruk, a készruhák, a gyári élelmiszerek és a háztartási eszközök egyre szélesebb rétegek számára váltak elérhetővé, a kereskedelem új formái, az áruházak és a hirdetések megjelentek. Az életszínvonal hosszú távon emelkedett, de az emelkedés egyenetlen volt, a szakképzett munkások helyzete javult, a szakképzetleneké és a munkanélkülieké továbbra is bizonytalan maradt. A városiasodás és a fogyasztás bővülése a modern tömegtársadalom kialakulásának alapjait rakta le. A fogyasztási szokások változása a reklám és a kereskedelem új formáit hozta létre, és a környezeti hatások felismerése a társadalmi felelősség kérdését vetette fel."
    ]
   },
   {
    "cim": "A második ipari forradalom és Magyarország",
    "perc": 3,
    "pontok": [
     "A 19. század utolsó harmadában kibontakozó második ipari forradalom új technikai alapokra helyezte a termelést, az elektromosság, a belső égésű motor, a vegyipar és az acélgyártás fejlődése új iparágakat hozott létre. Edison 1879-es izzólámpája és a villamosenergia elosztása a világítást és a hajtást is átalakította, a távíró és a telefon a kommunikációt gyorsította fel. A tudományos kutatás és az ipar kapcsolata szorosabbá vált, a nagyvállalatok laboratóriumokat tartottak fenn, a találmányok egyre inkább tervezett fejlesztés eredményei lettek. A villamosenergia elterjedése a háztartások életét is átalakította, a világítás és a közlekedés új lehetőségeket nyitott, és Magyarország példája a felzárkózás lehetőségeit és korlátait egyaránt mutatja.",
     "A második hullám társadalmi hatása a nagyüzemi termelés és a tőkekoncentráció erősödése volt, a kartellek és trösztök a piacok ellenőrzésére törekedtek, a bankok és az ipar összefonódása a pénzügyi tőke szerepét növelte. A közlekedés fejlődése, a vasúthálózat kiépülése és a gőzhajózás a világpiacot egységessé tette, az olcsó szállítás a mezőgazdasági termékek árait is befolyásolta. Az ipari államok a nyersanyagok és a piacok megszerzéséért gyarmati terjeszkedésbe kezdtek, az 1884 és 1885 közötti berlini konferencia Afrika felosztását rögzítette, ami az imperializmus korszakának kezdetét jelezte. A világpiac egységesülése a mezőgazdasági termelők helyzetét is befolyásolta, az olcsó import versenye új kihívásokat jelentett, és az iparosodás értékelése a jólét és a társadalmi igazságosság együttes mérlegelését igényli.",
     "Magyarország a második ipari forradalom idején kapcsolódott be erőteljesebben az iparosodásba, a dualizmus korában a vasútépítés, a malomipar, a gépgyártás és az elektrotechnika fejlődött látványosan. A Ganz-gyár transzformátora és a budapesti villamosközlekedés a magyar műszaki teljesítmény nemzetközi elismerését is jelentette, Budapest világvárossá fejlődése az iparosodás társadalmi következményeit sűrítette magába. A magyar iparosodás azonban egyenlőtlen maradt, a főváros és néhány ipari központ fejlődése mellett az ország nagy része agrárjellegű maradt. A magyar ipar fejlődése a vasúthálózat kiépülésével együtt haladt, a közlekedés a belső piacot egységesítette.",
     "A második hullám a munka világát is tovább alakította, a szakképzett munkások és a műszaki értelmiség szerepe nőtt, a hivatalnoki és kereskedelmi alkalmazottak rétege, az új középosztály megerősödött. A nők foglalkoztatása az irodákban és a szolgáltatásokban terjedni kezdett, az oktatás bővülése a társadalmi felemelkedés új útjait nyitotta meg. Ugyanakkor a gazdasági válságok, a munkanélküliség és a munkabérek ingadozása továbbra is bizonytalanságot jelentett, a társadalmi kérdés a 19. század végére a politika központi ügyévé vált. A műszaki értelmiség kialakulása az oktatás bővülésének következménye volt, a mérnökök szerepe felértékelődött."
    ]
   },
   {
    "cim": "Társadalmi rétegződés, munkásmozgalom és reformok",
    "perc": 2,
    "pontok": [
     "Az ipari forradalom a társadalom rétegződését alapjaiban rendezte át, a rendi társadalom helyét a polgári társadalom vette át, amelynek fő csoportjai a tőkével rendelkező polgárság, a középrétegek és a bérmunkából élő munkásság voltak. A proletariátus, a termelőeszközökkel nem rendelkező munkások rétege, a gyárakban és a bányákban dolgozott, helyzetét az alacsony bérek, a hosszú munkaidő és a munkabiztonság hiánya jellemezte. A társadalmi felemelkedés lehetősége létezett, de a vagyoni különbségek növekedtek, a szegénység a városi tömegek jelentős részét érintette. A társadalmi mobilitás lehetőségei bővültek, a képzettség a felemelkedés útjává vált.",
     "A munkások helyzetük javítására szervezkedni kezdtek, a szakszervezetek a bérek emeléséért és a munkaidő csökkentéséért küzdöttek, a sztrájkok a munkásmozgalom fontos eszközévé váltak. A szocialista eszmék, Karl Marx és Friedrich Engels 1848-as Kommunista kiáltványa, a tőkés rendszer meghaladását hirdették, a szociáldemokrata pártok pedig a parlamenti úton elérhető reformokat tűzték ki célul. A munkásmozgalom politikai súlya a választójog kiterjesztésével nőtt, a 19. század végére több európai országban a munkáspártok a parlament meghatározó erőivé váltak. A szakszervezetek és a pártok a munkásság politikai integrációjának intézményeivé váltak.",
     "Az állam és az egyházak is reagáltak a társadalmi kérdésre, Angliában az 1833-as gyári törvény a gyermekmunka korlátozását írta elő, a későbbi törvények a munkaidőt, a munkabiztonságot és a női munkát szabályozták. Németországban Bismarck kancellár a nyolcvanas években betegségi, baleseti és nyugdíjbiztosítást vezetett be, ezzel a modern szociális állam alapjait rakta le. A katolikus egyház XIII. Leó pápa 1891-es Rerum Novarum enciklikájában a munkások méltóságát és a méltányos bért hangsúlyozta, a keresztényszocialista mozgalmak a szociális reformot a vallási értékekkel kapcsolták össze. A társadalombiztosítás bevezetése a szociális állam kialakulásának kezdetét jelentette Európában.",
     "A reformok eredményeként a 20. század elejére a munkanap több országban tíz, majd nyolc órára csökkent, a gyermekmunka visszaszorult, a kötelező oktatás és a közegészségügy fejlődése a munkáscsaládok életkörülményeit javította. A társadalmi reformok nem szüntették meg az egyenlőtlenségeket, de a tőkés rendszer működését szabályozottabbá tették, és a munkásság politikai integrációját segítették elő. Az ipari forradalom társadalmi hatásai tehát nemcsak a nyomorúság történetét jelentik, hanem a modern szociális jogok kialakulásának folyamatát is. A reformok üteme országonként eltért, a politikai rendszerek nyitottsága meghatározta a változás sebességét."
    ]
   },
   {
    "cim": "Hosszú távú következmények és értékelés",
    "perc": 2,
    "pontok": [
     "Az ipari forradalmak hosszú távú hatása a modern társadalom minden területére kiterjedt, a termelékenység növekedése az életszínvonal emelkedését, a népesség növekedését és a várható élettartam meghosszabbodását tette lehetővé. A városiasodás, az oktatás bővülése és a tömegkommunikáció a társadalmi mobilitást növelte, a születési előjogok helyét egyre inkább a képzettség és a teljesítmény vette át. Ugyanakkor a környezetszennyezés, a természeti erőforrások kimerítése és a társadalmi egyenlőtlenségek új formái is az iparosodás örökségéhez tartoznak. A környezeti terhelés felismerése csak a 20. század második felében vált társadalmi üggyé.",
     "Az ipari forradalmak értékelésében fontos különbséget tenni a folyamat két oldala között, a technikai fejlődés önmagában nem jelentett társadalmi haladást, a javulást a politikai küzdelmek és a reformok hozták el. A gyári rendszer termelékenysége és a munkások szervezkedése együtt alakította ki azt a modern társadalmat, amelyben a szociális jogok és a demokratikus részvétel fokozatosan bővültek. Magyarország példája azt mutatja, hogy az iparosodás üteme és társadalmi következményei az ország politikai és gazdasági helyzetétől függtek, a felzárkózás részleges maradt. Az iparosodás öröksége a mai társadalmak szerkezetében, a városokban és a munka világában is tovább él.",
     "Az ipari forradalmak társadalmi hatásai a 20. században is folytatódtak, a tömegtermelés és a fogyasztói társadalom a második hullám örökségét vitte tovább. A szociális jogok bővülése és a demokratikus részvétel növekedése a munkásmozgalom küzdelmeinek eredménye volt. A folyamat tanulsága, hogy a technikai fejlődés társadalmi következményei politikai döntésektől is függnek."
    ]
   }
  ],
  "kovetkeztetes": "Az ipari forradalmak társadalmi története azt mutatja, hogy a technikai változás és a társadalmi átalakulás egymást feltételezte, a gyári rendszer új rétegeket, városokat és életformákat hozott létre. A munkásmozgalom és a szociális reformok a rendszer belső ellentmondásaira adott válaszok voltak, amelyek a modern szociális állam felé vezettek. Az iparosodás öröksége ezért egyszerre jelent termelékenységet és jólétet, valamint olyan társadalmi és környezeti kérdéseket, amelyek napjainkig meghatározzák a világot. Az ipari forradalmak társadalmi öröksége a modern munka, a város és a szociális jogok rendszerében él tovább. A folyamat értékelése a technikai fejlődés és a társadalmi igazságosság viszonyának kérdését is felveti.",
  "fogalmak": [
   {
    "fogalom": "ipari forradalom",
    "magyarazat": "A termelés gépesítésével és a gyári rendszerrel járó mély gazdasági és társadalmi átalakulás a 18. és 19. században."
   },
   {
    "fogalom": "gyári rendszer",
    "magyarazat": "A termelés nagyüzemi szervezése, amelyben a munkások bérért, gépek mellett, munkamegosztásban dolgoznak."
   },
   {
    "fogalom": "proletariátus",
    "magyarazat": "A termelőeszközökkel nem rendelkező, bérmunkából élő munkások társadalmi rétege."
   },
   {
    "fogalom": "urbanizáció",
    "magyarazat": "A városi népesség arányának növekedése és a városi életforma terjedése az iparosodás következtében."
   },
   {
    "fogalom": "második ipari forradalom",
    "magyarazat": "Az elektromosságra, a vegyiparra és a tudományos kutatás ipari alkalmazására épülő hullám a 19. század végén."
   },
   {
    "fogalom": "tőkekoncentráció",
    "magyarazat": "A tőke és a termelés összpontosulása nagyvállalatok kezében, kartellek és trösztök formájában."
   },
   {
    "fogalom": "szakszervezet",
    "magyarazat": "A munkások érdekvédelmi szervezete, amely a bérekért és a munkafeltételekért tárgyal és sztrájkot szervez."
   },
   {
    "fogalom": "szociális állam",
    "magyarazat": "Az állam olyan működése, amely biztosításokkal és szociális szolgáltatásokkal csökkenti a társadalmi kockázatokat."
   },
   {
    "fogalom": "imperializmus",
    "magyarazat": "Az ipari nagyhatalmak gyarmati terjeszkedése a nyersanyagok és a piacok megszerzéséért."
   }
  ],
  "evszamok": [
   {
    "ev": "1769",
    "esemeny": "James Watt gőzgépének szabadalma."
   },
   {
    "ev": "1825",
    "esemeny": "A Stockton és Darlington közötti vasútvonal megnyitása."
   },
   {
    "ev": "1833",
    "esemeny": "Az angol gyári törvény a gyermekmunka korlátozásáról."
   },
   {
    "ev": "1848",
    "esemeny": "A Kommunista kiáltvány megjelenése."
   },
   {
    "ev": "1856",
    "esemeny": "A Bessemer-eljárás az acélgyártásban."
   },
   {
    "ev": "1879",
    "esemeny": "Edison izzólámpája, az elektromos világítás terjedésének kezdete."
   },
   {
    "ev": "1884–1885",
    "esemeny": "A berlini konferencia Afrika felosztásáról."
   },
   {
    "ev": "1885",
    "esemeny": "Benz első automobilja."
   },
   {
    "ev": "1891",
    "esemeny": "A Rerum Novarum enciklika a munkáskérdésről."
   },
   {
    "ev": "1896",
    "esemeny": "Budapest millenniumi fejlődése, a földalatti vasút megnyitása."
   }
  ],
  "szemelyek": [
   {
    "nev": "James Watt",
    "szerep": "A gőzgép továbbfejlesztője, az első ipari hullám kulcsfigurája."
   },
   {
    "nev": "George Stephenson",
    "szerep": "A gőzmozdony és a vasútépítés úttörője."
   },
   {
    "nev": "Thomas Edison",
    "szerep": "Az izzólámpa és az elektromos rendszerek feltalálója és vállalkozója."
   },
   {
    "nev": "Karl Marx",
    "szerep": "A szocialista elmélet kidolgozója, a Kommunista kiáltvány társszerzője."
   },
   {
    "nev": "Ganz Ábrahám",
    "szerep": "A magyar gépipar megalapítója, a Ganz-gyár létrehozója."
   },
   {
    "nev": "Otto von Bismarck",
    "szerep": "Német kancellár, a társadalombiztosítás rendszerének bevezetője."
   }
  ],
  "forrasok": [
   {
    "id": "25108c81-4cdb-52d5-92f8-b0628636a8c0",
    "cim": "Watt gőzgépe és az 1833-as gyári törvény",
    "kerdesek": [
     "Hogyan változtatta meg a gőzgép a termelés helyét és szervezését a korábbi energiaforrásokhoz képest?",
     "Milyen visszaélésekre reagált az 1833-as gyári törvény, és kiket védett elsősorban?",
     "Mit árul el a két forrás együtt az iparosodás technikai és társadalmi oldalának összefüggéséről?"
    ]
   },
   {
    "id": "9a6cab7b-80d8-5451-974f-8ba66ae74887",
    "cim": "A Kommunista kiáltvány (1848) és a Rerum Novarum (1891)",
    "kerdesek": [
     "Hogyan ítéli meg a Kommunista kiáltvány a polgárság és a proletariátus viszonyát?",
     "Miben különbözik a Rerum Novarum válasza a munkáskérdésre a szocialista megoldástól?",
     "Mit mutat a két forrás megjelenése közötti idő a társadalmi kérdés politikai súlyának növekedéséről?"
    ]
   },
   {
    "id": "fd1deccb-c06b-5600-a86d-1a25f8fcf437",
    "cim": "A Ganz-gyár transzformátora, Budapest növekedése és a berlini konferencia (1884–1885)",
    "kerdesek": [
     "Mit bizonyít a Ganz-gyár teljesítménye Magyarország bekapcsolódásáról a második ipari forradalomba?",
     "Hogyan kapcsolódik össze Budapest növekedése az iparosodás társadalmi hatásaival?",
     "Milyen összefüggés mutatható ki az ipari fejlődés és a berlini konferencián rögzített gyarmati felosztás között?"
    ]
   }
  ],
  "ervek": [
   "Az ipari forradalom előfeltétele társadalmi volt, a szabad munkaerő és a tőke nélkül a találmányok nem terjedtek volna el.",
   "A városiasodás egyszerre hozott nyomorúságot és közegészségügyi reformokat, ezért egyoldalú értékelése torzít.",
   "A munkásmozgalom és a szociális reformok nem a rendszer külső kritikái voltak csupán, hanem annak átalakítói is.",
   "Magyarország iparosodása a második hullámban gyorsult fel, de területileg és ágazatilag egyenlőtlen maradt.",
   "A második ipari forradalom a tudomány és a nagyvállalatok összekapcsolódásával különbözik az első hullámtól."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért Angliában indult el az ipari forradalom?",
    "valaszvazlat": "Angliában alakult ki először a tőkefelhalmozás, a szabad munkaerő és a bővülő piac együttese, a mezőgazdaság átalakulása pedig munkaerőt szabadított fel. A gyarmati kereskedelem nyeresége és a tulajdon biztonsága a vállalkozások feltételeit teremtette meg."
   },
   {
    "kerdes": "Hogyan változtatta meg a gyári rendszer a munka világát?",
    "valaszvazlat": "A munka a kézműves műhelyből a nagyüzembe költözött, ahol a munkások gépek mellett, munkamegosztásban, meghatározott munkaidőben dolgoztak bérért. A termelés mennyisége nőtt, a munkás önállósága viszont megszűnt, és a gyári fegyelem a mindennapi élet ritmusát is meghatározta."
   },
   {
    "kerdes": "Miben különbözött a második ipari forradalom az elsőtől?",
    "valaszvazlat": "A második hullám az elektromosságra, a vegyiparra és a tudományos kutatás ipari alkalmazására épült, és a nagyvállalatok, a tőkekoncentráció korát hozta el. Az első hullám a gőzgép és a textilipar körül szerveződött, a második a közlekedést, a kommunikációt és a világpiacot is átalakította."
   },
   {
    "kerdes": "Milyen válaszokat adtak a társadalmi kérdésre a 19. században?",
    "valaszvazlat": "A munkások szakszervezeteket és pártokat szerveztek, a szocialista mozgalmak a rendszer átalakítását követelték, az államok pedig gyári törvényekkel és társadalombiztosítással reagáltak. A katolikus egyház a Rerum Novarum enciklikában a méltányos bér és a munkások védelme mellett állt ki."
   },
   {
    "kerdes": "Hogyan kapcsolódott be Magyarország az iparosodásba?",
    "valaszvazlat": "A dualizmus korában a vasútépítés, a malomipar, a gépgyártás és az elektrotechnika fejlődött, Budapest világvárossá vált, a Ganz-gyár nemzetközi sikereket ért el. Az iparosodás azonban a fővárosra és néhány központra korlátozódott, az ország nagy része agrárjellegű maradt."
   }
  ],
  "hibak": [
   "Az ipari forradalmat egyetlen találmányhoz kötni a társadalmi előfeltételek bemutatása helyett.",
   "A városiasodást kizárólag nyomorúságként tárgyalni a közegészségügyi és oktatási reformok említése nélkül.",
   "A munkásságot egységes tömegként ábrázolni, holott a szakképzett és szakképzetlen rétegek helyzete eltért.",
   "A második hullámot az első folytatásaként bemutatni a tudomány és a tőkekoncentráció új szerepének kiemelése nélkül.",
   "Magyarország iparosodását a nyugat-európaival azonos üteműnek állítani a területi egyenlőtlenségek figyelmen kívül hagyásával."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés és a felelet ívének bejelentése a bontás szempontjai alapján."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 12,
    "leiras": "A bontás minden szempontjának kifejtése adatokkal, okokkal és következményekkel, a szakaszok sorrendjében haladva."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 4,
    "leiras": "A kiválasztott forráskártyák rövid értelmezése és összekapcsolása a kifejtett szempontokkal."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "Összegzés, a fő kérdés megválaszolása és a hosszabb távú következmények megnevezése."
   }
  ]
 },
 {
  "id": "emelt-2027-08",
  "sorszam": 8,
  "egyseg": "II. Népesség, település, életmód",
  "temakor": "II. Népesség, település, életmód",
  "temakorKod": 2,
  "cim": "Az életmód és a mindennapok a szocialista Magyarországon",
  "bontas": [
   "Rákosi-korszak",
   "Kádár-korszak"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be a Rákosi-korszak életmódját, a hiányt, a terrort és a társadalmi átalakulást.",
   "Jellemezd a munka, a lakás és a fogyasztás viszonyait az ötvenes években.",
   "Mutasd be a Kádár-korszak életmódját, a kádári alku társadalmi tartalmát.",
   "Értelmezd a második gazdaság, a fogyasztás és a magánélet szerepét a hetvenes években.",
   "Értékeld a két korszak életmódjának különbségeit és a rendszer kimerülésének jeleit."
  ],
  "reqs": [
   "6.3",
   "6.5",
   "6.4"
  ],
  "leckek": [
   "6.3.1 Az 50-es évek jellemzői, a rendszer működése a Rákosi-korszakban. Életmód és mindennapok",
   "6.5.1 A rendszer jellemzői a Kádár-korszakban. Életmód és mindennapok",
   "6.4.1 Az 1956-os forradalom kitörésének okai és főbb eseményei"
  ],
  "bevezetes": "A szocialista Magyarország négy évtizede alatt az életmód és a mindennapok gyökeresen átalakultak, a Rákosi-korszak terrorja és hiánya után a Kádár-korszak viszonylagos jólétet és magánéleti szabadságot kínált. A tétel azt vizsgálja, hogyan élték meg az emberek a pártállam mindennapjait, a munkát, a lakást, a fogyasztást és a szabadidőt. A felelet íve a két korszak összehasonlítására épül, az ötvenes évek kényszereitől a kádári alku működésén át a rendszer kimerüléséig halad. A téma középpontjában a két korszak életmódjának összevetése áll, a munka, a lakás és a fogyasztás tapasztalatain keresztül. A források a pártállam ígéreteinek és a társadalmi tapasztalatoknak az összevetését teszik lehetővé. A felelet során a politikai események mellett a mindennapi tapasztalatok bemutatása kap hangsúlyt, mert a tétel az életmód és a mindennapok történetét vizsgálja.",
  "targyalas": [
   {
    "cim": "A Rákosi-korszak keretei, terror és társadalmi átalakulás",
    "perc": 3,
    "pontok": [
     "1948 után, a fordulat évét követően Magyarországon a szovjet modell átvételével pártállam épült ki, a Magyar Dolgozók Pártja Rákosi Mátyás vezetésével a politikai hatalmat, a gazdaságot és a társadalmi életet egyaránt ellenőrzése alá vonta. Az 1949-es alkotmány a Magyar Népköztársaságot hirdette ki, a választások és a tömegszervezetek a hatalom díszleteivé váltak, a valódi döntések a pártvezetésben születtek. A rendszer a személyi kultuszra, a propaganda állandó jelenlétére és az ellenségkép folyamatos fenntartására épített. A pártállam intézményei a társadalom minden területén jelen voltak, a munkahelytől az iskoláig a politikai ellenőrzés érvényesült.",
     "A terror a mindennapok részévé vált, a koncepciós perek, köztük Rajk László 1949-es pere, az internálások, a kitelepítések és az Államvédelmi Hatóság megfigyelései félelmet keltettek a társadalom széles rétegeiben. Az egyházak üldözése, Mindszenty József bíboros elítélése és a szerzetesrendek feloszlatása a vallásos közösségeket sújtotta, a kuláknak nyilvánított parasztcsaládokat pedig gazdasági és adminisztratív eszközökkel tették tönkre. A félelem légköre a nyilvános beszédet öncenzúrára kényszerítette, a bizalom a munkahelyeken és a lakóközösségekben is megingott. A terror emléke a társadalom magatartását évtizedekre meghatározta, a nyílt véleménynyilvánítás kockázata tudatosult.",
     "A társadalmi átalakulás a régi elit felszámolásával és új rétegek felemelkedésével járt, az államosítás a gyárakat, a bankokat és a kereskedelmet állami tulajdonba vette, a földosztás után pedig megindult a mezőgazdaság kollektivizálása. A munkások és a szegényparasztok közül sokan kerültek vezető állásokba, a gyors társadalmi mobilitás azonban a szakképzettség hiányával és a politikai megbízhatóság elsődlegességével párosult. A nők munkavállalása tömegessé vált, a gyárakban és az irodákban dolgozó nők aránya jelentősen emelkedett, ami a családi élet szerkezetét is átalakította. A társadalmi mobilitás gyorsasága a képzés és a szakmai tapasztalat hiányával is együtt járt.",
     "Az 1953-ban, Sztálin halála után Nagy Imre kormánya reformkísérletet indított, a terror enyhítését és az életszínvonal emelését ígérte, Rákosi azonban visszaszerezte a befolyását, és a reformok megakadtak. A társadalmi elégedetlenség 1956-ban forradalomba torkollott, amelynek követelései között a nemzeti függetlenség, a szabad választások és az életkörülmények javítása egyaránt szerepelt. A forradalom leverése és a megtorlás után a hatalomnak új társadalmi szerződésre volt szüksége, ebből született meg a kádári konszolidáció. A forradalom követelései a mindennapok tapasztalataiból születtek, a szabadság és a megélhetés kérdései összekapcsolódtak."
    ]
   },
   {
    "cim": "Munka, lakás és fogyasztás az ötvenes években",
    "perc": 2,
    "pontok": [
     "A Rákosi-korszak gazdasága a tervgazdaságra és az erőltetett iparosításra épült, az ötéves tervek a nehézipar fejlesztését írták elő, a beruházások a fogyasztás rovására valósultak meg. A munkahelyeken a teljesítménybér, a munkaversenyek és a sztahanovista mozgalom a termelés növelését szolgálták, a dolgozókra nehezedő nyomás a balesetek és a kimerültség növekedésével járt. A munkahely egyben társadalmi intézmény is volt, az üzemi étkezde, az óvoda és a szakszervezeti üdülés a dolgozók életének keretét adta. A munkaversenyek és a teljesítménybér a dolgozók közötti feszültségeket is növelték.",
     "A lakásviszonyok az ötvenes években rendkívül szűkösek voltak, a háborús pusztítás és az iparosodás miatti városba költözés lakáshiányt okozott, a társbérletek és a munkásszállások általánossá váltak. Az állami lakásépítés lassan indult el, a családok gyakran egyetlen szobában éltek, a közös konyha és fürdőszoba a mindennapi konfliktusok forrásává vált. A falvakban a hagyományos parasztházak maradtak jellemzők, a közművesítés, a vízvezeték és a villany bevezetése csak fokozatosan haladt. A lakáshiány a családok életét, a gyermekvállalást és a házasságkötések időzítését is befolyásolta.",
     "A fogyasztást a hiány határozta meg, az alapvető élelmiszereket és ruházati cikkeket jegyrendszerrel osztották el, a sorban állás a mindennapok megszokott részévé vált. A reálbérek az ötvenes évek elején csökkentek, a családok a megélhetésért többletmunkát vállaltak, a háztáji gazdálkodás és a cserekereskedelem a hiányt enyhítette. A propaganda a bőség ígéretét hirdette, a tapasztalt szűkösség és a hivatalos kép közötti ellentét a rendszer hitelét rombolta. A hiánygazdaság a társadalmi kapcsolatok értékét is felértékelte, a kapcsolati tőke a beszerzés eszközévé vált.",
     "A szabadidő és a kultúra a párt ellenőrzése alatt állt, a tömegszervezetek, az úttörőmozgalom és a DISZ a fiatalok életét szervezték, a mozi, a színház és a könyvkiadás a szocialista realizmus elvárásaihoz igazodott. A vallásgyakorlat visszaszorult, a templomba járás politikai kockázatot jelenthetett, az ünnepek rendjét az állami ünnepek, május elseje és november hetedike határozták meg. A mindennapok szürkesége és a politikai nyomás együtt teremtették azt a feszültséget, amely 1956-ban nyílt formában tört felszínre. A kulturális élet ellenőrzése a művészi szabadságot korlátozta, az alkotók öncenzúrára kényszerültek."
    ]
   },
   {
    "cim": "A kádári alku és az életmód változása",
    "perc": 3,
    "pontok": [
     "1956 leverése után Kádár János kormánya a megtorlás évei után konszolidációra törekedett, a hatvanas évek elejére kialakult a kádári alku, amely a politikai engedelmességért cserébe viszonylagos életszínvonal-növekedést és magánéleti szabadságot kínált. A rendszer lemondott a mindennapok totális ellenőrzéséről, a vallásgyakorlat, a magánélet és a fogyasztás terén engedményeket tett, cserébe a nyilvános politizálás tilalma érvényben maradt. A jelszó szerint aki nincs ellenünk, az velünk van, ami a társadalom széles rétegei számára elfogadható keretet teremtett. A konszolidáció a társadalom számára kiszámíthatóságot jelentett, a mindennapok biztonsága a rendszer elfogadását segítette.",
     "Az életszínvonal a hatvanas és hetvenes években érezhetően emelkedett, a reálbérek nőttek, a fogyasztási cikkek kínálata bővült, a televízió, a hűtőszekrény és a mosógép a háztartások megszokott tartozékává vált. Az 1968-as új gazdasági mechanizmus a vállalatok önállóságát növelte és a piac szerepét részben visszaállította, ami a kínálat javulásához vezetett. A családok életcélja a lakás, az autó és a nyaraló megszerzése lett, a fogyasztás a társadalmi státusz kifejezőjévé vált. A fogyasztás bővülése a családok életcéljait is átrendezte, az anyagi javak megszerzése központi törekvéssé vált.",
     "A lakásépítés a Kádár-korszak egyik legnagyobb társadalmi programja volt, a panel lakótelepek százezreknek adtak önálló otthont, a fürdőszoba és a távfűtés a városi élet színvonalát emelte. A lakótelepek ugyanakkor egyhangú környezetben, szűk lakásokkal épültek, a közösségi terek hiánya és a szolgáltatások elmaradása új problémákat teremtett. A falvakban a családi házak építése terjedt el, a közművesítés előrehaladt, a vidéki életmód a városi mintákat követte. A lakótelepek közösségi élete új szokásokat alakított ki, a szomszédsági kapcsolatok a városi élet formáihoz igazodtak.",
     "A munka világa is átalakult, a teljes foglalkoztatás fennmaradt, a munkahely biztonságot és szociális juttatásokat adott, a dolgozók azonban egyre inkább a második gazdaságban keresték a többletjövedelmet. A háztáji gazdaságok, a magánkisipar és a fusizás a családok jövedelmének jelentős részét adták, a termelőszövetkezetek tagjai a háztájiban termelt árukkal egészítették ki keresetüket. A második gazdaság a rendszer működésének nélkülözhetetlen részévé vált, egyszerre enyhítette a hiányt és mutatta a tervgazdaság korlátait. A második gazdaság jövedelmei a családok életszínvonalának fenntartásában kulcsszerepet játszottak."
    ]
   },
   {
    "cim": "Fogyasztás, szabadidő és magánélet a hetvenes években",
    "perc": 2,
    "pontok": [
     "A hetvenes évek magyar társadalma fogyasztói társadalommá vált a szocialista keretek között, a boltok kínálata bővült, a nyugati áruk, a farmernadrág, a hanglemezek és a kozmetikumok a fiatalok életstílusának részévé váltak. A hiány azonban nem szűnt meg, a keresett árukért sorban kellett állni, a kapcsolati tőke, a pult alóli vásárlás a mindennapok bevett gyakorlatává vált. A fogyasztás bővülése és a hiány együttélése sajátos kettősséget teremtett, a rendszer a jólét ígéretével tartotta fenn társadalmi elfogadottságát. A fogyasztói vágyak és a hiány együttélése a társadalom kettős tudatát alakította ki.",
     "A szabadidő eltöltésének formái gazdagodtak, a televízió a családi esték központjává vált, a mozi, a színház és a könnyűzene széles közönséget vonzott, a Balaton és a vállalati üdülők a nyaralás lehetőségeit adták. A fiatalok kultúrája, a beat- és rockzene, az ifjúsági klubok és a divat a nyugati mintákat követte, a hatalom ezeket tűrte, amíg nem váltak nyílt politikai tiltakozássá. A sport, különösen a labdarúgás, a társadalmi élet fontos színtere maradt, a mérkőzések a közösségi élmény forrásai voltak. A szabadidő bővülése a családok életminőségét javította, a nyaralás a széles rétegek számára elérhetővé vált.",
     "A magánélet szabadsága a Kádár-korszakban jelentősen bővült a Rákosi-korszakhoz képest, a vallásgyakorlat a hatvanas évek közepétől szabadabbá vált, a templomok látogatottsága ugyan csökkent, de a zaklatás megszűnt. A családok életét a gyermekvállalás állami támogatása, a gyes bevezetése és a bölcsődei, óvodai ellátás bővülése segítette, a nők munkavállalása általánossá vált. Az utazás lehetőségei is bővültek, a szocialista országokba szabadon lehetett utazni, a nyugati utak engedélyhez kötötten, de elérhetővé váltak. A magánélet szabadságának bővülése a társadalom értékrendjét is átalakította, az egyéni boldogulás előtérbe került.",
     "A társadalmi egyenlőtlenségek a Kádár-korszakban sem tűntek el, a párt- és állami vezetők kiváltságai, a külön boltok és üdülők a rendszer belső hierarchiáját mutatták, a második gazdaságban ügyesebbek jövedelmi előnye nőtt. A romák helyzete különösen nehéz maradt, a foglalkoztatási és lakásviszonyok terén hátrányuk fennmaradt, a társadalmi beilleszkedésük a rendszer számára megoldatlan kérdés maradt. A hivatalos egyenlőségeszmény és a tapasztalt különbségek közötti feszültség a rendszer hitelét fokozatosan gyengítette. A társadalmi egyenlőtlenségek tapasztalata a rendszer igazságosságába vetett hitet gyengítette."
    ]
   },
   {
    "cim": "A rendszer kimerülése és a korszak mérlege",
    "perc": 3,
    "pontok": [
     "A hetvenes évek második felétől a gazdasági növekedés lelassult, az olajválság és a világgazdasági változások a magyar gazdaságot is elérték, az eladósodás növekedett, a fogyasztás bővülése megállt. A nyolcvanas években a reálbérek stagnáltak, az árak emelkedtek, a hiány és a sorban állás újra erősödött, a családok a második gazdaságban végzett többletmunkával pótolták a kieső jövedelmet. A kádári alku alapja, az életszínvonal folyamatos emelkedése, megrendült, ami a rendszer társadalmi elfogadottságát is aláásta. A gazdasági nehézségek a családok mindennapjaiban is megjelentek, a többletmunka a megélhetés feltételévé vált.",
     "A társadalmi közérzet változását a demográfiai folyamatok is jelezték, a születések száma csökkent, a válások aránya emelkedett, az öngyilkosságok és az alkoholizmus mutatói nemzetközi összehasonlításban is kedvezőtlenek voltak. A fiatalok körében a rendszer iránti közöny és a nyugati életmód iránti vonzódás erősödött, a szamizdat irodalom és az ellenzéki mozgalmak a nyilvánosság alternatív tereit teremtették meg. A lakiteleki nyilatkozat 1987-ben a társadalmi elégedetlenség nyílt megfogalmazásává vált. A társadalmi közérzet változása a politikai változások előjele volt, a rendszer elfogadottsága fokozatosan csökkent.",
     "A két korszak összehasonlítása világos különbséget mutat, a Rákosi-korszak a terrort, a hiányt és a társadalom kényszerű átalakítását jelentette, a Kádár-korszak a viszonylagos jólétet, a magánéleti szabadságot és a politikai passzivitást kínálta. Mindkét korszak közös vonása a pártállami keret, a szabad választások és a sajtószabadság hiánya volt, a mindennapok szabadsága tehát a politikai szabadság feladásának árán valósult meg. A korszak mérlege ezért kettős, a társadalmi modernizáció, az oktatás és az egészségügy fejlődése valós eredmény volt, a szabadságjogok korlátozása és a gazdasági kimerülés azonban a rendszer fenntarthatatlanságát mutatta. A korszak emlékezete a mai magyar társadalomban is jelen van, megítélése generációként eltérő.",
     "A rendszerváltoztatás 1989-ben békés átmenettel zárta le a szocialista korszakot, a társadalom számára a szabadság és a piacgazdaság új lehetőségeket és új bizonytalanságokat hozott. A Kádár-korszak életmódjának emléke, a lakótelepek, a második gazdaság szokásai és a fogyasztói vágyak, a rendszerváltoztatás utáni évtizedekben is hatottak a magyar társadalomra. A korszak megítélése ezért nem egyszerűsíthető egyetlen ítéletté, a mindennapok története a terror és a jólét, a kényszer és az alkalmazkodás együttes története."
    ]
   }
  ],
  "kovetkeztetes": "A szocialista Magyarország életmódjának története a Rákosi-korszak kényszerétől a kádári alku viszonylagos jólétéig ível, a mindennapok változása a rendszer politikai természetét tükrözte. A fogyasztás, a lakás és a magánélet bővülő lehetőségei valós társadalmi tapasztalatot jelentettek, de a politikai szabadság hiánya és a gazdasági kimerülés a korszak határait is megmutatta. A két korszak összevetése ezért a diktatúra és az alkalmazkodás, a modernizáció és a szabadsághiány együttes mérlegét adja. A korszak megítélésében a mindennapok tapasztalata és a politikai rendszer természete együtt mérlegelendő. Az életmód története a diktatúra társadalmi működésének megértéséhez is kulcsot ad.",
  "fogalmak": [
   {
    "fogalom": "pártállam",
    "magyarazat": "Olyan politikai rendszer, amelyben egyetlen párt gyakorolja a hatalmat és ellenőrzi az állami intézményeket."
   },
   {
    "fogalom": "tervgazdaság",
    "magyarazat": "A gazdaság központi tervek alapján történő irányítása, amelyben az állam szabja meg a termelési célokat."
   },
   {
    "fogalom": "kollektivizálás",
    "magyarazat": "A magángazdaságok termelőszövetkezetekbe kényszerítése a mezőgazdaság állami átszervezése során."
   },
   {
    "fogalom": "koncepciós per",
    "magyarazat": "Politikai célból, hamis vádak alapján megrendezett bírósági eljárás a hatalom ellenfelei ellen."
   },
   {
    "fogalom": "kádári alku",
    "magyarazat": "A politikai engedelmességért cserébe kínált életszínvonal-növekedés és magánéleti szabadság rendszere."
   },
   {
    "fogalom": "új gazdasági mechanizmus",
    "magyarazat": "Az 1968-as gazdasági reform, amely a vállalatok önállóságát és a piac szerepét növelte."
   },
   {
    "fogalom": "második gazdaság",
    "magyarazat": "Az állami gazdaság mellett működő magántevékenységek összessége, köztük a háztáji és a magánkisipar."
   },
   {
    "fogalom": "hiánygazdaság",
    "magyarazat": "Olyan gazdaság, amelyben az áruk és szolgáltatások tartós hiánya és a sorban állás jellemző."
   },
   {
    "fogalom": "személyi kultusz",
    "magyarazat": "A vezető körüli túlzott dicsőítés és engedelmesség rendszere a diktatúrákban."
   }
  ],
  "evszamok": [
   {
    "ev": "1948",
    "esemeny": "A fordulat éve, a kommunista hatalomátvétel megszilárdulása."
   },
   {
    "ev": "1949",
    "esemeny": "Az új alkotmány elfogadása és Rajk László koncepciós pere."
   },
   {
    "ev": "1953",
    "esemeny": "Sztálin halála, Nagy Imre reformkísérlete."
   },
   {
    "ev": "1956",
    "esemeny": "A forradalom kitörése és leverése, a megtorlás kezdete."
   },
   {
    "ev": "1968",
    "esemeny": "Az új gazdasági mechanizmus bevezetése."
   },
   {
    "ev": "1967",
    "esemeny": "A gyermekgondozási segély, a gyes bevezetése."
   },
   {
    "ev": "1987",
    "esemeny": "A lakiteleki nyilatkozat, az ellenzéki szervezkedés nyílt formája."
   },
   {
    "ev": "1989",
    "esemeny": "A rendszerváltoztatás, a Magyar Köztársaság kikiáltása."
   }
  ],
  "szemelyek": [
   {
    "nev": "Rákosi Mátyás",
    "szerep": "A Magyar Dolgozók Pártja vezetője, a diktatúra kiépítője."
   },
   {
    "nev": "Nagy Imre",
    "szerep": "Miniszterelnök, az 1953-as reformkísérlet és az 1956-os kormány vezetője."
   },
   {
    "nev": "Kádár János",
    "szerep": "Az MSZMP vezetője, a kádári konszolidáció és alku megteremtője."
   },
   {
    "nev": "Rajk László",
    "szerep": "Külügyminiszter, az 1949-es koncepciós per áldozata."
   },
   {
    "nev": "Mindszenty József",
    "szerep": "Bíboros, az egyházüldözés kiemelkedő áldozata."
   },
   {
    "nev": "Fock Jenő",
    "szerep": "Miniszterelnök az új gazdasági mechanizmus bevezetése idején."
   }
  ],
  "forrasok": [
   {
    "id": "8797d645-eb01-5a2a-9763-dc66046133e0",
    "cim": "Az 1949-es alkotmány és az 1956-os 16 pont",
    "kerdesek": [
     "Hogyan rögzítette az 1949-es alkotmány a pártállam szerkezetét, és milyen jogokat ígért a polgároknak?",
     "Mely követelések fogalmazódtak meg az 1956-os 16 pontban a mindennapi életre és a politikai szabadságra vonatkozóan?",
     "Mit árul el a két forrás közötti ellentét a Rákosi-korszak társadalmi feszültségeiről?"
    ]
   },
   {
    "id": "6da0412a-dcf2-56a1-ae69-dac9e8766bed",
    "cim": "A kádári alku, a lakiteleki nyilatkozat (1987) és az 1989-es alkotmánymódosítás",
    "kerdesek": [
     "Mi volt a kádári alku társadalmi tartalma, és milyen feltételek mellett működött évtizedekig?",
     "Hogyan fogalmazta meg a lakiteleki nyilatkozat a rendszer válságának társadalmi okait?",
     "Milyen változásokat hozott az 1989-es alkotmánymódosítás a mindennapok szabadságára nézve?"
    ]
   }
  ],
  "ervek": [
   "A Rákosi-korszak életmódját a terror és a hiány együtt határozta meg, a kettő szétválasztása torz képet ad.",
   "A kádári alku nem szabadságot, hanem a politikai passzivitásért cserébe kínált magánéleti mozgásteret jelentett.",
   "A második gazdaság a rendszer működésének feltétele volt, nem pusztán a hiány mellékterméke.",
   "A fogyasztás bővülése valós életszínvonal-emelkedést jelentett, de az eladósodás árán valósult meg.",
   "A két korszak mérlege csak a modernizáció eredményeinek és a szabadsághiánynak együttes figyelembevételével vonható meg."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miben különbözött a Rákosi- és a Kádár-korszak életmódja?",
    "valaszvazlat": "A Rákosi-korszakot a terror, a jegyrendszer és a csökkenő életszínvonal jellemezte, a mindennapokat a félelem és a hiány határozta meg. A Kádár-korszakban az életszínvonal emelkedett, a fogyasztás és a magánélet szabadsága bővült, cserébe a politikai engedelmesség volt az elvárás."
   },
   {
    "kerdes": "Mi volt a második gazdaság szerepe?",
    "valaszvazlat": "A háztáji gazdaságok, a magánkisipar és a fusizás a családok jövedelmét egészítették ki és a hiányt enyhítették. A második gazdaság a tervgazdaság korlátait mutatta, ugyanakkor a rendszer társadalmi elfogadottságát is segítette."
   },
   {
    "kerdes": "Hogyan változott a lakáshelyzet a két korszakban?",
    "valaszvazlat": "Az ötvenes években a társbérletek és a munkásszállások voltak jellemzők, a lakáshiány súlyos volt. A Kádár-korszak panelépítkezései százezreknek adtak önálló otthont, a lakótelepek azonban új közösségi és minőségi problémákat is hoztak."
   },
   {
    "kerdes": "Miért merült ki a kádári alku a nyolcvanas évekre?",
    "valaszvazlat": "A gazdasági növekedés lelassult, az eladósodás nőtt, a reálbérek stagnáltak, így a rendszer már nem tudta biztosítani az életszínvonal emelkedését. Az alku alapja megrendült, a társadalmi elégedetlenség és az ellenzék erősödése a rendszerváltoztatáshoz vezetett."
   },
   {
    "kerdes": "Hogyan alakult a nők helyzete a szocialista korszakban?",
    "valaszvazlat": "A nők munkavállalása tömegessé vált, a gyes és a gyermekintézmények bővülése a családi életet segítette, a keresetek és a vezető állások terén azonban a különbségek fennmaradtak. A kettős teher, a munka és a háztartás együttese, a nők mindennapjainak meghatározó tapasztalata lett."
   }
  ],
  "hibak": [
   "A Kádár-korszakot kizárólag jólétként bemutatni a politikai szabadság hiányának említése nélkül.",
   "A Rákosi-korszakot csak a terror történeteként tárgyalni a társadalmi átalakulás és a mobilitás bemutatása nélkül.",
   "A második gazdaságot feketegazdaságként minősíteni, holott jelentős része törvényes magántevékenység volt.",
   "A panel lakótelepeket egyértelmű kudarcként értékelni a lakáshiány enyhítésének elismerése nélkül.",
   "A korszak végét kizárólag politikai okokkal magyarázni a gazdasági kimerülés és a társadalmi közérzet bemutatása helyett."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés és a felelet ívének bejelentése a bontás szempontjai alapján."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A bontás minden szempontjának kifejtése adatokkal, okokkal és következményekkel, a szakaszok sorrendjében haladva."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A kiválasztott forráskártyák rövid értelmezése és összekapcsolása a kifejtett szempontokkal."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "Összegzés, a fő kérdés megválaszolása és a hosszabb távú következmények megnevezése."
   }
  ]
 },
 {
  "id": "emelt-2027-09",
  "sorszam": 9,
  "egyseg": "II. Népesség, település, életmód",
  "temakor": "II. Népesség, település, életmód",
  "temakorKod": 2,
  "cim": "Demográfiai változások, a népmozgások irányai a világban és Magyarországon 1945-től napjainkig",
  "bontas": [
   "a világ népességének növekedése és elöregedése",
   "a nemzetközi vándorlás irányai",
   "Magyarország népességének alakulása 1945 után",
   "a belső vándorlás és a településszerkezet változása"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be a világ népességének növekedését és a demográfiai átmenet szakaszait 1945 után.",
   "Jellemezd a nemzetközi vándorlás fő irányait és okait a 20. század második felében és napjainkban.",
   "Mutasd be Magyarország népességének alakulását, a születések és a halálozások változását 1945 után.",
   "Értelmezd a belső vándorlás, a városiasodás és a szuburbanizáció folyamatait Magyarországon.",
   "Értékeld a demográfiai változások társadalmi és gazdasági következményeit."
  ],
  "reqs": [
   "7.1",
   "7.3",
   "6.1"
  ],
  "leckek": [
   "7.1.6 Demográfiai változások Magyarországon az elmúlt fél évszázadban",
   "7.3.1 A magyarság helyzetének főbb jellemzői a szomszédos országokban",
   "7.1.3 A fejlődő országok főbb problémái",
   "7.3.2 Nemzetiségek a mai magyar társadalomban"
  ],
  "bevezetes": "1945 óta a világ népessége több mint háromszorosára nőtt, miközben a születések csökkenése és az elöregedés a fejlett országokban új demográfiai korszakot nyitott. Magyarország népessége a hetvenes években érte el csúcspontját, azóta folyamatosan csökken, a vándorlás iránya pedig többször megfordult. A tétel azt vizsgálja, hogyan alakultak a demográfiai folyamatok és a népmozgások a világban és Magyarországon napjainkig, a felelet íve a globális folyamatoktól a magyar sajátosságokig halad. A téma középpontjában a növekedés, az elöregedés és a vándorlás együttes vizsgálata áll. A globális és a magyar folyamatok összevetése a felelet szerkezetét adja. A felelet során a számadatok mellett a folyamatok okainak és következményeinek bemutatása kap hangsúlyt, mert a demográfiai változások társadalmi összefüggéseikben értelmezhetők.",
  "targyalas": [
   {
    "cim": "A világ népességének növekedése és a demográfiai átmenet",
    "perc": 3,
    "pontok": [
     "1945-ben a Föld lakossága mintegy két és fél milliárd fő volt, a 20. század végére meghaladta a hat milliárdot, napjainkban pedig a nyolc milliárdot is túllépte, vagyis a népesség kevesebb mint nyolcvan év alatt több mint háromszorosára nőtt. A növekedés fő oka a halálozás gyors csökkenése volt, az orvostudomány fejlődése, az antibiotikumok, az oltások és a közegészségügy javulása különösen a fejlődő országokban csökkentette a csecsemőhalandóságot. A születések száma eközben még magas maradt, ezért a természetes szaporodás üteme felgyorsult, ezt a jelenséget nevezzük népességrobbanásnak. A népességrobbanás a fejlődő országokban az oktatás és az egészségügy bővítését tette sürgető feladattá, és a demográfiai folyamatok a társadalmak alkalmazkodóképességét teszik próbára.",
     "A demográfiai átmenet elmélete szerint a társadalmak a magas születési és halálozási arányok korszakából a halálozás csökkenésén át jutnak el az alacsony születési és halálozási arányok egyensúlyáig. Európában ez a folyamat a 19. és 20. században zajlott le, a fejlődő országokban a 20. század második felében indult el, ezért a népességnövekedés súlypontja Ázsiába és Afrikába helyeződött át. Napjainkban a világ népességnövekedésének üteme lassul, a születési arány a legtöbb országban csökken, a növekedés azonban a fiatal korösszetétel miatt még évtizedekig folytatódik. A demográfiai átmenet üteme a társadalmi fejlődés szintjétől függ, a nők oktatása a születések csökkenésének fontos tényezője, és a vándorlás iránya a gazdasági és politikai viszonyok változását követi.",
     "A népességnövekedés földrajzi eloszlása rendkívül egyenlőtlen, Európa és Kelet-Ázsia egyes országaiban a népesség már csökken, miközben Afrika lakossága a leggyorsabban nő, a becslések szerint a század közepére a világ népességének negyede afrikai lesz. A növekedés a városokban összpontosul, a világ lakosságának több mint fele már városokban él, a megavárosok, köztük Tokió, Delhi és Lagos, tízmilliós nagyságrendű népességet tömörítenek. A városiasodás a munkalehetőségek és a szolgáltatások vonzerejét tükrözi, ugyanakkor a lakáshiány, a környezetszennyezés és a szegénység koncentrálódását is jelenti. A városiasodás a világ népességének többségét érinti, a városi életforma a modern társadalmak jellemzőjévé vált, és a népesség korösszetételének változása a társadalmi intézmények működését is átalakítja.",
     "A demográfiai folyamatok másik meghatározó iránya az elöregedés, a várható élettartam növekedése és a születések csökkenése miatt az idősek aránya a fejlett országokban folyamatosan emelkedik. Japánban, Olaszországban és Németországban a hatvanöt év felettiek aránya meghaladja a népesség ötödét, ami a nyugdíjrendszerek és az egészségügy fenntarthatóságát teszi próbára. A világ demográfiai képe tehát kettős, a növekedés és az elöregedés egyszerre van jelen, a két folyamat eltérő társadalmi kihívásokat jelent az egyes régiók számára. Az elöregedés a családok életét is átalakítja, a gondozási feladatok és a többgenerációs kapcsolatok új formákat öltenek, és a családok életformájának változása a demográfiai folyamatok hátterében áll."
    ]
   },
   {
    "cim": "A nemzetközi vándorlás irányai és okai",
    "perc": 3,
    "pontok": [
     "A nemzetközi vándorlás 1945 után új lendületet kapott, a háború utáni újjáépítés Európában munkaerőt igényelt, ezért vendégmunkások érkeztek Törökországból, Jugoszláviából és Észak-Afrikából a német, francia és holland iparba. A gyarmati birodalmak felbomlása szintén népmozgást indított el, a volt gyarmatok lakói az anyaországokba, különösen Nagy-Britanniába és Franciaországba vándoroltak. A vándorlás fő iránya ekkor a szegényebb térségekből a gazdagabb ipari országok felé mutatott, a gazdasági okok mellett a családegyesítés is egyre fontosabbá vált. A vendégmunkások jelenléte a befogadó társadalmak kultúráját is gazdagította, a multikulturális városok kialakulásához vezetett, és a településszerkezet változása a gazdasági térszerkezet átalakulását tükrözi.",
     "A hidegháború idején a politikai okokból történő menekülés is jelentős volt, a szovjet blokk országaiból, köztük Magyarországról 1956-ban, emberek százezrei távoztak nyugatra, a menekültek befogadása a nyugati országok számára politikai és humanitárius kérdés volt. A hetvenes és nyolcvanas években a közel-keleti és ázsiai konfliktusok, az afganisztáni háború és az iráni forradalom új menekülthullámokat indítottak el. A vándorlás tehát gazdasági és politikai okok együtteséből táplálkozott, a két ok a gyakorlatban gyakran összefonódott. A menekültügy nemzetközi együttműködést igényel, az ENSZ és a humanitárius szervezetek szerepe felértékelődött, és a demográfiai adatok értelmezése a történelmi gondolkodás része.",
     "A globalizáció korában, a kilencvenes évektől a nemzetközi vándorlás mértéke tovább nőtt, a becslések szerint napjainkban mintegy kétszáznyolcvan millió ember él születési országán kívül, ami a világ népességének mintegy három és fél százalékát jelenti. A fő vándorlási útvonalak Latin-Amerikából az Egyesült Államokba, Afrikából és a Közel-Keletről Európába, Dél-Ázsiából a Perzsa-öböl államaiba vezetnek, a célországok a munkaerőhiányt és a népességcsökkenést igyekeznek pótolni. A 2015-ös európai menekültválság, amikor több mint egymillió menedékkérő érkezett Európába, a vándorlás politikai kérdéseit a közvélemény középpontjába helyezte. A vándorlás szabályozása a befogadó országok belpolitikai vitáinak központi kérdésévé vált, és a népességfogyás kezelése összetett társadalmi feladat.",
     "A vándorlás következményei összetettek, a befogadó országokban a munkaerőpiac és a demográfiai egyensúly javulhat, a bevándorlók adót fizetnek és vállalkozásokat indítanak, ugyanakkor a beilleszkedés, a nyelv és a kulturális különbségek feszültségeket kelthetnek. A kibocsátó országokban a hazautalások a családok megélhetését segítik, a szakképzett munkaerő távozása azonban, az agyelszívás jelensége, a fejlődést hátráltathatja. Az Európai Unióban a szabad mozgás joga a tagállamok közötti vándorlást intézményesítette, Magyarország az uniós csatlakozás után egyszerre vált kibocsátó és befogadó országgá. A hazautalások a kibocsátó országok gazdaságában jelentős tételt jelentenek, a családok megélhetését segítik, és a határon túli közösségek sorsa a magyar demográfiai kérdések része."
    ]
   },
   {
    "cim": "Magyarország népességének alakulása 1945 után",
    "perc": 3,
    "pontok": [
     "Magyarország népessége a második világháború után mintegy kilenc millió fő volt, a háborús veszteségek, a holokauszt áldozatai, a Szovjetunióba deportáltak és a kitelepítések, köztük a német lakosság kitelepítése, súlyos demográfiai terhet jelentettek. A hatvanas évekre a népesség meghaladta a tíz milliót, a születések száma az ötvenes évek elején, a Ratkó-korszak gyermekvállalást ösztönző intézkedései idején különösen magas volt. A népességnövekedés üteme azonban már ekkor lassult, a családok mérete fokozatosan csökkent. A háború utáni népességveszteségek emlékezete a magyar társadalom demográfiai tudatában is nyomot hagyott, és a jövő demográfiai folyamatai a mai társadalmi döntésektől is függenek.",
     "Magyarország népessége 1980 körül érte el csúcspontját, mintegy tíz millió hétszázezer fővel, azóta folyamatosan csökken, napjainkban mintegy kilenc és fél millió főt tesz ki. A csökkenés fő oka a születések számának visszaesése, az évenkénti születések száma a hetvenes években még meghaladta a százötvenezer főt, napjainkban kilencvenezer körül mozog, a teljes termékenységi arányszám a reprodukcióhoz szükséges szint alatt maradt. A halálozások száma évtizedek óta meghaladja a születésekét, a természetes fogyást a bevándorlás csak részben ellensúlyozza. A születések csökkenése a családok életformájának változásával, a nők munkavállalásával és az urbanizációval függött össze, és a demográfiai átmenet ismerete a világ folyamatainak megértését segíti.",
     "A népesség korösszetétele is átalakult, az idősek aránya nő, a gyermekeké csökken, a társadalom elöregedése a nyugdíjrendszer és az egészségügy fenntarthatóságát teszi próbára. A várható élettartam a rendszerváltoztatás után emelkedett, napjainkban a férfiaknál mintegy hetvenhárom, a nőknél mintegy nyolcvan év körül mozog, a mutatók azonban továbbra is elmaradnak a nyugat-európai átlagtól. A családok szerkezete is változott, a házasságkötések száma csökkent, az élettársi kapcsolatok és az egyszülős családok aránya nőtt, a gyermekvállalás életkora kitolódott. Az elöregedés a munkaerőpiac szerkezetét is átalakítja, az idősebb munkavállalók szerepe felértékelődik.",
     "A vándorlás Magyarország esetében többször fordult meg, 1956-ban mintegy kétszázezer ember hagyta el az országot, a szocialista korszakban a kivándorlás korlátozott volt, a rendszerváltoztatás után pedig Magyarország befogadó országgá vált, különösen a határon túli magyarok érkeztek nagyobb számban. Az Európai Unióhoz való csatlakozás után, különösen a kétezres évek második felétől, a kivándorlás erősödött, fiatalok és szakképzett munkavállalók távoztak Németországba, Ausztriába és Nagy-Britanniába. Az ukrajnai háború 2022-es kitörése után menekültek érkeztek az országba, a vándorlási egyenleg napjainkban is a demográfiai folyamatok fontos, de bizonytalan eleme. A vándorlás iránya a gazdasági lehetőségek változását követi, a családok döntéseit a megélhetés és a biztonság alakítja."
    ]
   },
   {
    "cim": "Belső vándorlás és településszerkezet",
    "perc": 2,
    "pontok": [
     "A belső vándorlás Magyarországon 1945 után a városiasodás irányába mutatott, az iparosodás a falusi lakosságot a városokba vonzotta, Budapest és a megyeszékhelyek népessége gyorsan növekedett. A városi lakosság aránya a hatvanas évekre meghaladta a falusiét, a panel lakótelepek építése a városba költözés intézményes keretét adta. A falvak népessége eközben csökkent, a fiatalok távozása miatt sok kistelepülés elöregedett, a mezőgazdasági munkaerő létszáma drasztikusan visszaesett. A városiasodás a közszolgáltatások koncentrálódásával járt, a falusi ellátás fenntartása egyre nehezebbé vált.",
     "A rendszerváltoztatás után a belső vándorlás iránya részben megfordult, a nagyvárosok körül szuburbanizáció indult el, a tehetősebb családok a városkörnyéki településekre költöztek, Budapest népessége a kilencvenes években csökkent, az agglomerációé viszont nőtt. A gazdasági átalakulás a vidéki térségeket eltérően érintette, a nyugati és a főváros környéki területek fejlődtek, az északkeleti és déli térségek népességvesztése felgyorsult. A belső vándorlás tehát a gazdasági lehetőségek térbeli eloszlását követte, a regionális különbségek a demográfiai folyamatokban is megjelentek. A regionális különbségek a demográfiai folyamatokban is megjelentek, a fejlődő térségek népességmegtartó ereje erősebb maradt.",
     "A településszerkezet változását az oktatási és munkaerőpiaci folyamatok is alakították, a fiatalok a felsőoktatási központokba költöznek, és tanulmányaik után gyakran ott maradnak, ami a vidéki városok népességmegtartó erejét gyengíti. A kistelepülések elöregedése az iskolák, az orvosi ellátás és a közlekedés fenntartását nehezíti, a szolgáltatások koncentrálódása a nagyobb települések felé mutat. A roma népesség aránya egyes térségekben, különösen Észak-Magyarországon, jelentősen magasabb, helyzetük a települési szegregáció és a foglalkoztatás kérdéseivel fonódik össze. A kistelepülések jövője a közszolgáltatások és a munkahelyek elérhetőségétől függ.",
     "Napjainkban a belső vándorlást a lakáspiac is alakítja, a budapesti lakásárak emelkedése a fiatal családokat az agglomeráció felé tereli, a távmunka terjedése pedig egyes vidéki térségek vonzerejét növelte. A népesség területi eloszlása így folyamatosan változik, a főváros és térsége a lakosság mintegy harmadát tömöríti, miközben a kistelepülések egy része a fennmaradásért küzd. A településszerkezet demográfiai folyamatai a gazdasági és társadalmi változások tükrei, kezelésük a területfejlesztés és a közszolgáltatások tervezésének alapja. A településszerkezet változása a területfejlesztés számára is kihívást jelent, a tervezés a demográfiai folyamatokra épül."
    ]
   },
   {
    "cim": "Következmények és a jövő kérdései",
    "perc": 1,
    "pontok": [
     "A demográfiai változások következményei a gazdaságot és a társadalmat egyaránt érintik, a népességcsökkenés és az elöregedés a munkaerőhiányt, a nyugdíjrendszer terheit és az egészségügyi ellátás igényét növeli. A világban a népességnövekedés a fejlődő országokban az oktatás, a munkahelyteremtés és a környezet terhelésének kérdéseit veti fel, a vándorlás pedig a befogadó társadalmak beilleszkedési képességét teszi próbára. A demográfiai folyamatok kezelése hosszú távú tervezést igényel, a családpolitika, az oktatás és a vándorláspolitika együtt határozza meg a kimenetelt. A demográfiai kérdések kezelése hosszú távú szemléletet igényel, a gyors eredmények ígérete félrevezető lehet.",
     "Magyarország számára a fő kérdés a népességfogyás ütemének mérséklése és a társadalom alkalmazkodása az elöregedéshez, a gyermekvállalás támogatása, a munkaerőpiaci részvétel növelése és a bevándorlás szabályozása egyaránt a válasz eszközei közé tartozik. A határon túli magyar közösségek népessége is csökken, a magyar nemzet demográfiai kérdései ezért nem korlátozódnak az országhatárokra. A demográfiai folyamatok ismerete a történelmi gondolkodás része, a népesség alakulása a társadalom múltjának és jövőjének összekötő eleme. A népesség alakulásának ismerete a társadalom önismeretének része, a múlt folyamatai a jövő döntéseit is megalapozzák.",
     "A demográfiai folyamatok jövője a társadalmak alkalmazkodóképességétől függ, a születések alakulása, a vándorlás szabályozása és az idősek ellátása együtt határozza meg a kimenetelt. A világ népességének növekedése lassul, az elöregedés viszont gyorsul, ezért a demográfiai kérdések a következő évtizedek politikájának középpontjában maradnak. Magyarország számára a népességfogyás mérséklése és a társadalmi alkalmazkodás együtt jelent feladatot."
    ]
   }
  ],
  "kovetkeztetes": "1945 óta a világ demográfiai térképe alapjaiban változott meg, a népességrobbanást a születések csökkenése és az elöregedés követte, a vándorlás pedig a globalizáció egyik meghatározó folyamatává vált. Magyarország népessége a növekedés után tartós csökkenésbe fordult, a belső vándorlás és a településszerkezet változása a gazdasági átalakulást tükrözte. A demográfiai változások ezért nem pusztán számok, hanem a társadalmak alkalmazkodóképességének és jövőbeli lehetőségeinek mércéi. A demográfiai folyamatok ismerete a társadalom jövőjének tervezéséhez nélkülözhetetlen. A népesség alakulása a gazdasági, társadalmi és politikai változások közös nevezője.",
  "fogalmak": [
   {
    "fogalom": "demográfiai átmenet",
    "magyarazat": "A magas születési és halálozási arányoktól az alacsony arányok egyensúlyáig vezető társadalmi folyamat."
   },
   {
    "fogalom": "népességrobbanás",
    "magyarazat": "A népesség gyors növekedése a halálozás csökkenése és a magas születési arány együttes hatására."
   },
   {
    "fogalom": "természetes szaporodás",
    "magyarazat": "A születések és halálozások számának különbsége egy adott időszakban."
   },
   {
    "fogalom": "teljes termékenységi arányszám",
    "magyarazat": "Az egy nőre jutó átlagos gyermekszám, amelynek reprodukciós szintje körülbelül kettő egész egy tized."
   },
   {
    "fogalom": "elöregedés",
    "magyarazat": "Az idősek arányának növekedése a népességen belül a születések csökkenése és az élettartam növekedése miatt."
   },
   {
    "fogalom": "vándorlási egyenleg",
    "magyarazat": "A bevándorlók és a kivándorlók számának különbsége egy adott időszakban."
   },
   {
    "fogalom": "szuburbanizáció",
    "magyarazat": "A városi lakosság kiköltözése a városkörnyéki településekre, az agglomeráció népességének növekedése."
   },
   {
    "fogalom": "agyelszívás",
    "magyarazat": "A szakképzett munkaerő távozása a kibocsátó országból a jobb lehetőségeket kínáló célországokba."
   },
   {
    "fogalom": "vendégmunkás",
    "magyarazat": "Ideiglenesen külföldön munkát vállaló munkavállaló, akinek családja gyakran a származási országban marad."
   }
  ],
  "evszamok": [
   {
    "ev": "1945",
    "esemeny": "A Föld népessége mintegy két és fél milliárd fő, Magyarország népessége körülbelül kilenc millió fő."
   },
   {
    "ev": "1956",
    "esemeny": "Mintegy kétszázezer magyar hagyja el az országot a forradalom leverése után."
   },
   {
    "ev": "1960",
    "esemeny": "Magyarország népessége meghaladja a tíz millió főt."
   },
   {
    "ev": "1980",
    "esemeny": "Magyarország népessége eléri csúcspontját, mintegy tíz millió hétszázezer főt."
   },
   {
    "ev": "1989",
    "esemeny": "A rendszerváltoztatás, a szabad vándorlás lehetőségének megnyílása."
   },
   {
    "ev": "2004",
    "esemeny": "Magyarország csatlakozása az Európai Unióhoz, a szabad mozgás jogának kiterjedése."
   },
   {
    "ev": "2015",
    "esemeny": "Az európai menekültválság, több mint egymillió menedékkérő érkezése Európába."
   },
   {
    "ev": "2022",
    "esemeny": "Az ukrajnai háború kitörése, menekültek érkezése Magyarországra."
   },
   {
    "ev": "2022",
    "esemeny": "A Föld népessége meghaladja a nyolc milliárd főt."
   }
  ],
  "szemelyek": [
   {
    "nev": "Ratkó Anna",
    "szerep": "Egészségügyi miniszter, a gyermekvállalást ösztönző ötvenes évekbeli intézkedések névadója."
   },
   {
    "nev": "Kádár János",
    "szerep": "Az MSZMP vezetője, a gyermekgondozási segély bevezetésének korszakában."
   },
   {
    "nev": "Antall József",
    "szerep": "Miniszterelnök, a rendszerváltoztatás utáni demográfiai és vándorlási folyamatok kezdetén."
   },
   {
    "nev": "Angela Merkel",
    "szerep": "Német kancellár, a 2015-ös menekültválság európai kezelésének meghatározó alakja."
   },
   {
    "nev": "António Guterres",
    "szerep": "Az ENSZ főtitkára, a globális vándorlási és menekültügyi együttműködés képviselője."
   }
  ],
  "forrasok": [
   {
    "id": "b4856cc2-fac7-547f-81f3-a974d9331bd2",
    "cim": "Határon túli magyarok és magyarországi nemzetiségek a 21. században",
    "kerdesek": [
     "Hogyan alakul a határon túli magyar közösségek létszáma, és milyen demográfiai folyamatok hatnak rájuk?",
     "Milyen szerepet játszik a vándorlás a magyarországi nemzetiségek és a határon túli magyarság viszonyában?",
     "Mit árul el a forrás a magyar nemzet demográfiai kérdéseinek határokon átnyúló jellegéről?"
    ]
   },
   {
    "id": "9913bef8-a71f-5188-b02b-01afcc2ed6ae",
    "cim": "A berlini fal megnyitása (1989) és a daytoni megállapodás (1995)",
    "kerdesek": [
     "Hogyan nyitotta meg a berlini fal leomlása a kelet-európai vándorlás új irányait?",
     "Milyen népmozgásokat indított el a délszláv háború és a daytoni megállapodás a térségben?",
     "Mit mutat a két esemény a politikai változások és a népmozgások összefüggéséről?"
    ]
   },
   {
    "id": "63e8fc44-7b15-543d-acae-02bb96a7d795",
    "cim": "Az ENSZ Alapokmánya (1945, részletek)",
    "kerdesek": [
     "Milyen elveket rögzít az ENSZ Alapokmánya a menekültek és az emberi jogok védelmére vonatkozóan?",
     "Hogyan kapcsolódik az ENSZ működése a nemzetközi vándorlás és a menekültügy kezeléséhez?",
     "Mit árul el a forrás a második világháború utáni nemzetközi együttműködés demográfiai hátteréről?"
    ]
   }
  ],
  "ervek": [
   "A világ népességnövekedése és az elöregedés egyszerre van jelen, ezért a demográfiai helyzet régiónként eltérő válaszokat igényel.",
   "Magyarország népességcsökkenésének fő oka a születések visszaesése, a vándorlás ezt csak részben ellensúlyozza.",
   "A nemzetközi vándorlás gazdasági és politikai okai a gyakorlatban összefonódnak, szétválasztásuk torzít.",
   "A belső vándorlás a gazdasági lehetőségeket követi, ezért a regionális különbségek demográfiai következményekkel járnak.",
   "A demográfiai folyamatok hosszú távúak, a mai döntések hatása évtizedek múlva jelentkezik a korösszetételben."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Mi a demográfiai átmenet lényege?",
    "valaszvazlat": "A demográfiai átmenet során a társadalom a magas születési és halálozási arányoktól a halálozás csökkenésén át jut el az alacsony arányok egyensúlyáig. A folyamat közben a népesség gyorsan nő, Európában a 19. és 20. században, a fejlődő országokban később zajlott le."
   },
   {
    "kerdes": "Miért csökken Magyarország népessége 1980 óta?",
    "valaszvazlat": "A születések száma tartósan a halálozások száma alatt maradt, a termékenységi arányszám a reprodukciós szint alá csökkent. A bevándorlás a természetes fogyást csak részben ellensúlyozza, a kivándorlás pedig tovább csökkenti a népességet."
   },
   {
    "kerdes": "Melyek a nemzetközi vándorlás fő irányai napjainkban?",
    "valaszvazlat": "A fő útvonalak Latin-Amerikából az Egyesült Államokba, Afrikából és a Közel-Keletről Európába, Dél-Ázsiából a Perzsa-öböl államaiba vezetnek. Az Európai Unión belül a szabad mozgás a tagállamok közötti vándorlást teszi lehetővé."
   },
   {
    "kerdes": "Mi a szuburbanizáció, és hogyan jelent meg Magyarországon?",
    "valaszvazlat": "A szuburbanizáció a városi lakosság kiköltözése a városkörnyéki településekre, Magyarországon a kilencvenes évektől Budapest agglomerációjának népessége nőtt, miközben a fővárosé átmenetileg csökkent. A folyamat a jobb lakáskörülmények és a lakáspiac hatására indult el."
   },
   {
    "kerdes": "Milyen következményekkel jár az elöregedés?",
    "valaszvazlat": "Az idősek arányának növekedése a nyugdíjrendszer és az egészségügy terheit növeli, a munkaerő kínálata csökken, a gondozási igények nőnek. A válasz a munkaerőpiaci részvétel növelésében, az egészségmegőrzésben és a családpolitikában kereshető."
   }
  ],
  "hibak": [
   "A világ népességnövekedését egységes folyamatként bemutatni a régiók eltérő helyzete nélkül.",
   "Magyarország népességcsökkenését kizárólag a kivándorlással magyarázni a születések visszaesésének említése nélkül.",
   "A vándorlást csak menekültkérdésként tárgyalni a munkavállalási és családegyesítési okok figyelmen kívül hagyásával.",
   "A szuburbanizációt a városiasodás ellentéteként bemutatni, holott a városi térség átrendeződéséről van szó.",
   "Pontos jövőbeli népességszámokat tényként közölni a becslések bizonytalanságának jelzése nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés és a felelet ívének bejelentése a bontás szempontjai alapján."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 12,
    "leiras": "A bontás minden szempontjának kifejtése adatokkal, okokkal és következményekkel, a szakaszok sorrendjében haladva."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 4,
    "leiras": "A kiválasztott forráskártyák rövid értelmezése és összekapcsolása a kifejtett szempontokkal."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "Összegzés, a fő kérdés megválaszolása és a hosszabb távú következmények megnevezése."
   }
  ]
 },
 {
  "id": "emelt-2027-10",
  "sorszam": 10,
  "egyseg": "III. Egyén, közösség, társadalom",
  "temakor": "III. Egyén, közösség, társadalom",
  "temakorKod": 3,
  "cim": "A középkori társadalom és állam Nyugat-Európában",
  "bontas": [
   "jobbágyság",
   "nemesség",
   "polgárság",
   "hűbériség",
   "rendiség",
   "rendi monarchia"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be, hogyan szervezte meg a hűbériség a hatalmat és a földbirtoklást a középkori Nyugat-Európában.",
   "Jellemezze a jobbágyság, a nemesség és a polgárság jogi helyzetét, kötelességeit és életformáját, és vesse össze őket egymással.",
   "Értelmezze, milyen okok vezettek a rendiség kialakulásához, és hogyan működött a rendi monarchia a király és a rendek együttműködésében.",
   "Források alapján mutassa be az uradalmi rendet és a városi szabadság különbségét."
  ],
  "reqs": [
   "2.2",
   "2.3"
  ],
  "leckek": [
   "2.2.2 A középkori uradalom jellemző vonásai",
   "2.2.4 Egy középkori város jellemzői",
   "2.2.5 A középkori kereskedelem sajátosságai",
   "2.3.1 Az egyház politikai szerepe a nyugati kereszténységben"
  ],
  "bevezetes": "A tétel a középkori Nyugat-Európa társadalmi és állami rendjét vizsgálja, vagyis azt, hogyan kapcsolódott össze a földbirtok, a személyes függés és a politikai hatalom. A zárójelben megadott szempontok egyetlen folyamat egymásra épülő állomásai, a hűbériség személyes kötelékeitől a rendek szervezett politikai fellépéséig. Feleletemben először a hűbéri rend kialakulását és működését mutatom be, majd a jobbágyság, a nemesség és a polgárság helyzetét jellemzem. Ezután azt elemzem, hogyan váltak ezek a csoportok rendekké, és hogyan jött létre a rendi monarchia. Végül források segítségével hasonlítom össze az uradalom és a város világát. A források közül a királyi uradalmak rendjét és a Magna Cartát használom fel, mert ezek az uradalmi függést és a rendi jogrögzítést egyaránt megmutatják.",
  "targyalas": [
   {
    "cim": "A hűbériség kialakulása és működése",
    "perc": 3,
    "pontok": [
     "A Nyugatrómai Birodalom 476-os bukása után a központi hatalom szétesett, a közbiztonság megszűnt, a pénzforgalom és a kereskedelem visszaesett. Az emberek védelmet kerestek, ezért a földbirtokos előkelők köré szerveződtek, akik fegyveres kíséretet tartottak fenn. Ebből a szükséghelyzetből nőtt ki a hűbériség, amelyben a védelem és a szolgálat személyes kapcsolaton alapult, nem pedig modern értelemben vett állami intézményeken. A folyamatot a Frank Birodalomban a 8. századtól figyelhetjük meg intézményes formában.",
     "A hűbéri kapcsolat lényege a hűbérúr és a hűbéres közötti kölcsönös kötelezettség volt. A hűbéres hűségesküt tett, katonai szolgálatot és tanácsot vállalt, a hűbérúr cserébe földbirtokot, vagyis hűbérbirtokot adományozott neki használatra. A birtok eredetileg csak a szolgálat idejére szólt, később azonban örökölhetővé vált, és ezzel a hűbéres családok tartós hatalmat szereztek. A 9. és 10. századra a hűbérbirtokok öröklődése a királyi hatalom szétaprózódásához vezetett.",
     "A hűbéri láncolat többszintes volt, a királytól a főurakon és lovagokon át a kisebb birtokosokig vezetett. Ugyanaz a személy egyszerre lehetett valakinek a hűbérese és másnak a hűbérura, ezért a rendszer bonyolult és gyakran ellentmondásos volt. A hűbérúr bírói és katonai hatalmat gyakorolt a birtokán, így a közhatalom magánkezekbe került. Ennek következménye a feudális széttagoltság lett, amelyben a király gyakran csak első volt az egyenlők között.",
     "A hűbériség mellett az egyház egyetemes szervezete tartotta össze a nyugati kereszténységet. A pápa, a püspökök és a szerzetesrendek átnyúltak a politikai határokon, és közös jogi és műveltségi keretet adtak. Az invesztitúraharc a 11. és 12. században éppen arról szólt, hogy ki nevezheti ki a püspököket, vagyis a világi és az egyházi hatalom határai körül folyt a küzdelem. A wormsi konkordátum 1122-ben kompromisszummal zárta a vitát, és megerősítette az egyház önállóságát.",
     "A hűbéri kapcsolatot ünnepélyes szertartások erősítették meg, a hűbéres térdre ereszkedve tette le hűségesküjét, kezét a hűbérúr kezébe helyezve. A lovaggá ütés szertartása a fegyveres szolgálatba lépést jelképezte, és egyházi áldással is összekapcsolódott. A hűbéri jogokat oklevelek rögzítették, amelyek a birtok határait és a szolgálat feltételeit is tartalmazták. Ezek a szertartások és iratok a személyes kapcsolatot jogi intézménnyé alakították, amely a középkori állam működésének alapja lett."
    ]
   },
   {
    "cim": "A jobbágyság és az uradalmi gazdálkodás",
    "perc": 3,
    "pontok": [
     "A középkori társadalom legnagyobb csoportját a parasztság alkotta, amelynek tagjai jobbágyként a földesúr földjén éltek és dolgoztak. A jobbágy személyében függött a földesúrtól, nem költözhetett szabadon, házasságához és örökléséhez gyakran engedély kellett. Cserébe a földesúr védelmet és földhasználatot biztosított neki, a jobbágytelken gazdálkodhatott a családjával. A függés mértéke vidékenként eltért, a nyugati területeken a 12. századtól sok helyen enyhült a pénzjáradék terjedésével.",
     "Az uradalom a földesúri majorgazdaságból és a jobbágytelkekből állt, a kettőt a szolgáltatások rendszere kapcsolta össze. A jobbágy robottal dolgozott a földesúr földjén, terményjáradékot adott a termésből, és pénzjáradékot is fizetett, emellett ajándékokkal és rendkívüli szolgáltatásokkal tartozott. A földesúr malmot, kemencét és italmérést tartott fenn kötelező használattal, ami további bevételt jelentett. A földesúri bíráskodás révén a jobbágy peres ügyei is az úr udvarába kerültek.",
     "A mezőgazdasági technika fejlődése a 10. és 11. századtól enyhítette a megélhetési bizonytalanságot. A háromnyomásos gazdálkodás, a nehézeke, a lóvontatás és a vízimalmok terjedése növelte a terméshozamot, és több élelmiszert biztosított. A népesség növekedése belső gyarmatosítást indított el, erdőket irtottak, új falvak és települések keletkeztek. A termelés bővülése teremtette meg a városfejlődés és a kereskedelem fellendülésének alapját is.",
     "A jobbágyi terhek növekedése időnként ellenállást váltott ki, a parasztfelkelések azonban rendszerint szervezetlenek maradtak. A 14. századi pestisjárvány, a fekete halál 1347 és 1352 között a lakosság jelentős részét elpusztította, ezért a munkaerő felértékelődött. A földesurak kénytelenek voltak enyhíteni a terheken, Nyugat-Európa nagy részén a jobbágyi függés fokozatosan felbomlott. Kelet-Európában ezzel szemben a jobbágyrendszer megszilárdult, ami hosszú távú társadalmi különbséget eredményezett.",
     "A paraszti közösségek a falu határában nyomásrendszerben gazdálkodtak, a szántókat közösen osztották fel, a legelőt és az erdőt együtt használták. A faluközösség a földesúri terhek elosztásában is szerepet vállalt, és a szokásjog őrzője volt. A jobbágyok ellenállása gyakran csendes formákat öltött, a szolgáltatások halogatásában, a faluból való elköltözésben vagy a földesúri erdők tiltott használatában. A nyílt felkelések ritkák voltak, de a mindennapi ellenállás a terhek mértékét is befolyásolta."
    ]
   },
   {
    "cim": "A nemesség és a lovagi világ",
    "perc": 2,
    "pontok": [
     "A nemesség a hűbérbirtokosok rétegéből alakult ki, tagjai katonai szolgálatért földet és kiváltságokat kaptak. A nemesek adómentességet élveztek, saját bíróságuk volt, és a fegyverviselés joga is őket illette meg. A nemesség nem volt egységes, a főurak, vagyis a bárók és a köznemesek között nagy vagyoni és hatalmi különbség állt fenn. A nemesi státusz öröklődött, de a király szolgálatban szerzett érdemért új nemeseket is emelhetett a rendbe.",
     "A lovagság a nemesség fegyveres életformáját és értékrendjét jelentette. A lovag nevelése apródként és fegyverhordozóként kezdődött, majd ünnepélyes lovaggá ütéssel vált teljes jogú harcosává a kereszténységnek. A lovagi eszmény a hűséget, a bátorságot, a gyengék védelmét és az egyház szolgálatát hangsúlyozta. A keresztes hadjáratok a 11. és 13. század között ezt az eszményt kapcsolták össze a szentföldi harcokkal és a zsákmányszerzéssel.",
     "A nemesség gazdasági ereje a földbirtokon nyugodott, bevételeit a jobbágyi szolgáltatások és a bíráskodási jogok adták. A várak a nemesi hatalom központjai voltak, körülöttük udvar, műhelyek és piacok szerveződtek. A nemesek egymás közötti magánháborúi gyakran pusztították a vidéket, ezért az egyház és a királyok is igyekeztek korlátozni őket. A 14. és 15. században a zsoldos hadseregek és a tüzérség terjedése csökkentette a lovagi hadviselés jelentőségét.",
     "A nemesség politikai súlya abban mutatkozott meg, hogy a király tanácsában és később a rendi gyűléseken is képviseltette magát. A főurak a királyi tanács tagjaiként befolyásolták a döntéseket, a köznemesek a megyei és tartományi gyűléseken léptek fel közösen. A nemesi szabadságjogok írásba foglalása, például az angol Magna Carta 1215-ben, a nemesség érdekérvényesítésének eszköze volt. Ezek a dokumentumok eredetileg rendi kiváltságokat védtek, később azonban a jogállami gondolkodás hivatkozási alapjává váltak.",
     "A nemesi udvar a lovagi kultúra központja volt, a lovagi tornákon a harcosok ügyességüket mutatták be, az udvari költők a lovagi eszményt dicsőítették. A nemesi birtok öröklését sok helyen az elsőszülöttségi elv szabályozta, hogy a birtok ne aprózódjon szét a gyermekek között. A fiatalabb fiúk gyakran egyházi pályára léptek vagy zsoldos szolgálatot vállaltak. A nemesi életforma költségei, a fegyverzet és a kíséret fenntartása, a birtok jövedelmeit is felemésztették."
    ]
   },
   {
    "cim": "A polgárság és a középkori városok",
    "perc": 2,
    "pontok": [
     "A városok a 11. és 12. századtól indultak gyors fejlődésnek a kereskedelem és a kézművesség fellendülésével. A piacok, vásárok és kereskedelmi útvonalak mentén kézművesek és kereskedők telepedtek meg, akik függetlenedni igyekeztek a földesúri hatalomtól. A városlakók közös fellépéssel, esküvel megalapított közösségként, kommunaként harcoltak ki maguknak szabadságjogokat. A városi levegő szabaddá tesz mondás arra utalt, hogy egy év és egy nap városi tartózkodás után a jobbágy szabad emberré válhatott.",
     "A városi szabadság önkormányzatot, saját jogot és bíróságot, valamint az adók egy összegben történő megváltását jelentette. A városok élén választott tanács és polgármester állt, a polgárok maguk hoztak rendeleteket a piacról, az árakról és a közrendről. A polgárjog megszerzése vagyonhoz és letelepedéshez kötődött, a városi társadalom ezért rétegzett maradt. A patrícius kereskedőcsaládok, a kézműves mesterek és a szegény napszámosok között éles különbségek voltak.",
     "A kézművesek céhekbe szerveződtek, amelyek szabályozták a mesterré válást, az árakat és a termékek minőségét. A céh védte tagjait a külső versenytől, segítette az özvegyeket és árvákat, és a városi közösség vallási életében is szerepet vállalt. A kereskedők társaságai távolsági kereskedelmet folytattak, a Hanza-városok szövetsége például a Balti-tenger térségében szerzett jelentős hatalmat. A pénzforgalom, a hitel és a bankügyletek fejlődése a városokhoz kötődött.",
     "A polgárság politikai jelentősége akkor nőtt meg, amikor a királyok a városokat szövetségesként használták a főurak ellen. A városok pénzben fizették adóikat, ezért a királyi kincstár számára különösen értékesek voltak. Cserébe a királyok kiváltságlevelekkel erősítették meg a városi jogokat, és a polgárságot a rendi gyűlésekbe is meghívták. A polgárság ezzel a harmadik rend részeként lépett be a politika színterére, bár befolyása sokáig elmaradt a nemességétől.",
     "A városok jogkönyvei a piac rendjét, az árakat és a büntetéseket szabályozták, a vásárjog a város gazdasági jelentőségét biztosította. A városi milícia a polgárok fegyveres védelmét látta el, a városfalak építése közös költségen történt. A polgári öntudat a városi ünnepeken és a céhek felvonulásain is megmutatkozott. Az egyetemek városokban működtek, hallgatóik és tanáraik a polgári kultúra részét alkották, bár gyakran összeütközésbe kerültek a városlakókkal."
    ]
   },
   {
    "cim": "A rendiség és a rendi monarchia",
    "perc": 3,
    "pontok": [
     "A rendiség akkor alakult ki, amikor az azonos jogállású csoportok szervezett közösségként léptek fel érdekeik védelmében. A rendek rendszerint a papságot, a nemességet és a polgárságot foglalták magukba, a parasztság kimaradt a politikai képviseletből. A rendek közös ismertetője a kiváltság volt, amelyet írásos oklevelek rögzítettek. A rendi szerveződés a királyi hatalom központosítási törekvéseire adott válasz volt, mert a király adói és törvényei minden csoportot érintettek.",
     "A rendi gyűlések a 13. századtól terjedtek el Nyugat-Európában, Angliában a parlament, Franciaországban a rendi gyűlés, Spanyolországban a cortes formájában. A király a rendek beleegyezését kérte az új adókhoz és a rendkívüli kiadásokhoz, cserébe a rendek sérelmeiket terjesztették elő. A gyűléseken a rendek külön üléseztek, és csak az elfogadott döntések váltak kötelezővé. Ez a gyakorlat korlátozta a király önkényes adóztatását, és a kormányzás együttműködésre kényszerítette a feleket.",
     "A rendi monarchiában a király és a rendek közösen gyakorolták a hatalmat, a király azonban fokozatosan erősítette központi intézményeit. A királyi hivatalok, a kancellária és a kincstár szakértő tisztségviselőkre épültek, akik gyakran polgári származású jogászok voltak. A királyi bíróságok a szokásjog fölé emelkedtek, és egységesebb jogrendet teremtettek. Angliában a rendi monarchia az alkotmányos fejlődés alapja lett, Franciaországban viszont a király a 15. század végére háttérbe szorította a rendi gyűlést.",
     "A rendi monarchia válsága a 15. és 16. században a hadviselés és az állam költségeinek növekedésével mélyült el. Az állandó hadseregek és a tüzérség fenntartása olyan bevételeket igényelt, amelyeket a rendekkel való alkudozás nehezen biztosított. A királyok ezért új adónemekkel, hivataleladással és kölcsönökkel igyekeztek függetlenedni a rendektől. A folyamat végül az abszolutizmus felé vezetett, de a rendi intézmények emléke és jogi hagyománya a modern parlamentarizmus előzménye maradt.",
     "A rendi gyűlések formája országonként eltért, Angliában a parlament két házban ülésezett, a lordok és a közrendűek külön tanácskoztak. Franciaországban az első rendi gyűlést 1302-ben hívták össze, a papság, a nemesség és a polgárság rendjei külön üléseztek. Spanyolországban a cortes a városok küldötteinek korai részvételéről volt ismert. A német területeken a tartományi gyűlések a helyi rendek hatalmát erősítették, ami a birodalom széttagoltságát is fenntartotta."
    ]
   }
  ],
  "kovetkeztetes": "A középkori Nyugat-Európa rendje a személyes függésen alapuló hűbériségtől a szervezett rendi képviseletig fejlődött. A jobbágyság a termelés alapját adta, a nemesség a katonai és politikai hatalmat birtokolta, a polgárság pedig a pénz és a kereskedelem révén szerzett befolyást. A rendi monarchia a király és a rendek együttműködésére épült, amely korlátozta az önkényt, de állandó alkudozást is jelentett. Ez a fejlődés teremtette meg azokat az intézményeket, amelyekre később a modern állam és a parlamentarizmus épülhetett. A rendi intézmények emléke a modern parlamentarizmus előzményeként is tovább élt, ezért a tétel a későbbi korok megértéséhez is alapot ad.",
  "fogalmak": [
   {
    "fogalom": "hűbériség",
    "magyarazat": "A hűbérúr és hűbéres közötti kölcsönös kötelezettségeken alapuló személyes kapcsolat, amelyben a szolgálatért földbirtok járt."
   },
   {
    "fogalom": "hűbérbirtok",
    "magyarazat": "A hűbéresnek szolgálataiért használatra adott földbirtok, amely később örökölhetővé vált."
   },
   {
    "fogalom": "uradalom",
    "magyarazat": "A földesúri majorgazdaságból és a jobbágytelkekből álló birtokegység, amelyet a jobbágyi szolgáltatások tartottak fenn."
   },
   {
    "fogalom": "jobbágy",
    "magyarazat": "A földesúrtól személyében függő paraszt, aki földhasználatért robottal, termény- és pénzjáradékkal tartozott."
   },
   {
    "fogalom": "robot",
    "magyarazat": "A jobbágy kötelező ingyenmunkája a földesúr majorgazdaságában."
   },
   {
    "fogalom": "kommuna",
    "magyarazat": "A városlakók esküvel megalapított közössége, amely önkormányzati jogokat harcolt ki magának."
   },
   {
    "fogalom": "céh",
    "magyarazat": "Az azonos szakmájú kézművesek szervezete, amely szabályozta a mesterré válást, az árakat és a minőséget."
   },
   {
    "fogalom": "rend",
    "magyarazat": "Az azonos jogállású és kiváltságú társadalmi csoport szervezett közössége, amely politikailag is fellépett."
   },
   {
    "fogalom": "rendi monarchia",
    "magyarazat": "Az a kormányzati forma, amelyben a király a rendek gyűlésének beleegyezésével adóztat és törvénykezik."
   },
   {
    "fogalom": "invesztitúra",
    "magyarazat": "A püspökök beiktatásának joga, amely körül a pápa és a császár között a 11. és 12. században harc folyt."
   }
  ],
  "evszamok": [
   {
    "ev": "476",
    "esemeny": "A Nyugatrómai Birodalom bukása, a központi hatalom szétesésének kezdete."
   },
   {
    "ev": "800",
    "esemeny": "Nagy Károly császárrá koronázása, a császárság és a pápaság együttműködése."
   },
   {
    "ev": "910",
    "esemeny": "A clunyi apátság alapítása, a szerzetesi reform mozgalmának kiindulópontja."
   },
   {
    "ev": "1054",
    "esemeny": "A nagy egyházszakadás a nyugati és a keleti kereszténység között."
   },
   {
    "ev": "1077",
    "esemeny": "IV. Henrik canossai vezeklése VII. Gergely pápa előtt az invesztitúraharcban."
   },
   {
    "ev": "1095",
    "esemeny": "A clermonti zsinaton meghirdetik az első keresztes hadjáratot."
   },
   {
    "ev": "1122",
    "esemeny": "A wormsi konkordátum lezárja az invesztitúraharcot."
   },
   {
    "ev": "1215",
    "esemeny": "A Magna Carta kiadása Angliában a nemesi jogok védelmében."
   },
   {
    "ev": "1265",
    "esemeny": "Az első angol parlament összehívása, amelyen városi küldöttek is részt vettek."
   },
   {
    "ev": "1347–1352",
    "esemeny": "A fekete halál pusztítása Európában, a munkaerőhiány a jobbágyi terhek enyhülését hozta Nyugaton."
   }
  ],
  "szemelyek": [
   {
    "nev": "Nagy Károly",
    "szerep": "Frank uralkodó, 800-ban császárrá koronázták, birodalmában a hűbéri kapcsolatok intézményesültek."
   },
   {
    "nev": "VII. Gergely",
    "szerep": "Pápa, az egyházi reform és az invesztitúraharc vezető alakja."
   },
   {
    "nev": "IV. Henrik",
    "szerep": "Német-római császár, 1077-ben Canossában vezekelt a pápa előtt."
   },
   {
    "nev": "Szent Benedek",
    "szerep": "A nyugati szerzetesség regulájának alkotója, a kolostori élet rendjének megteremtője."
   },
   {
    "nev": "Földnélküli János",
    "szerep": "Angol király, akit bárói 1215-ben a Magna Carta kiadására kényszerítettek."
   },
   {
    "nev": "XI. Lajos",
    "szerep": "Francia király, a 15. században a rendek háttérbe szorításával erősítette a központi hatalmat."
   }
  ],
  "forrasok": [
   {
    "id": "0f6f39dc-90b5-5658-9443-582fd062cddc",
    "cim": "A királyi uradalmak rendje (Capitulare de villis) és a városi szabadság",
    "kerdesek": [
     "Ki adta ki a Capitulare de villis rendelkezéseit, milyen céllal, és mennyire tükrözi ez a tényleges uradalmi gyakorlatot?",
     "Miben különbözik egy királyi birtok rendje egy átlagos földesúri uradalomtól és egy városi szabadságlevéltől?",
     "Hogyan ellenőriznéd a forrás állításait régészeti leletekkel, számadásokkal és más oklevelekkel?"
    ]
   },
   {
    "id": "5f08ea29-7000-5f19-af05-fd7466b4ad2d",
    "cim": "Magna Carta (1215)",
    "kerdesek": [
     "Kik kényszerítették ki a Magna Cartát, és eredetileg mely csoportok érdekeit védte az oklevél?",
     "Mely rendelkezései korlátozták a király adóztatási és bíráskodási önkényét, és milyen rendi logika áll mögöttük?",
     "Miért kell óvatosan kezelni azt az állítást, hogy a Magna Carta a modern demokrácia alapja?"
    ]
   },
   {
    "id": "55ab7856-30d3-5522-87a0-79a3e71b6945",
    "cim": "Szent Benedek regulája, egyetemalapítások, építészeti stílusok, az 1054-es szakadás",
    "kerdesek": [
     "Milyen közösségi életet ír elő Benedek regulája, és milyen szerzői szándék áll a szabályok mögött?",
     "Hogyan mutatják az egyetemalapítások és az építészeti stílusok az egyház társadalmi szerepének változását?",
     "Milyen forráskritikai szempontokkal kell kezelni az 1054-es szakadásról szóló későbbi beszámolókat?"
    ]
   }
  ],
  "ervek": [
   "A hűbériség egyszerre volt a védelem eszköze és a politikai széttagoltság oka, mert a közhatalmat személyes kapcsolatokba ágyazta.",
   "A jobbágyság helyzete nem volt változatlan, a pénzjáradék terjedése és a pestis utáni munkaerőhiány Nyugaton a függés enyhülését hozta.",
   "A polgárság felemelkedése mutatja, hogy a gazdasági erő politikai képviseletet követel, még ha a rendi gyűléseken kisebbségben maradt is.",
   "A rendi monarchia korlátozta a király önkényét, de az állandó alkudozás az adóról a kormányzás hatékonyságát is csökkentette.",
   "A Magna Carta eredetileg rendi kiváltságokat védett, ezért modern demokratikus értelmezése csak az utóélet felől indokolható."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért vált örökölhetővé a hűbérbirtok, és milyen következménye lett ennek?",
    "valaszvazlat": "A hűbéresek családjai a birtok megtartásáért küzdöttek, a királyok pedig a hűség biztosítására engedtek a nyomásnak. Az öröklődés a hűbérbirtokot magánvagyonná változtatta, ezért a királyi hatalom szétaprózódott, és a főurak önálló politikai tényezővé váltak."
   },
   {
    "kerdes": "Miben különbözött a városi polgár jogállása a jobbágyétól?",
    "valaszvazlat": "A polgár szabad ember volt, saját bírósága és önkormányzata működött, adóját közössége egy összegben váltotta meg. A jobbágy személyében függött a földesúrtól, robottal és járadékokkal tartozott, ügyeiben a földesúri bíróság döntött."
   },
   {
    "kerdes": "Hogyan korlátozta a rendi gyűlés a király hatalmát?",
    "valaszvazlat": "A király új adót csak a rendek beleegyezésével vethetett ki, ezért a gyűléseken alkudoznia kellett. A rendek a hozzájárulásért cserébe sérelmeik orvoslását és kiváltságaik megerősítését követelték, így a törvényhozás együttműködéssé vált."
   },
   {
    "kerdes": "Miért éppen a 11. és 12. században indult meg a városfejlődés?",
    "valaszvazlat": "A mezőgazdasági technika fejlődése élelmiszerfelesleget teremtett, a népesség nőtt, a kereskedelem újjáéledt. A piacok és útvonalak mentén kézművesek és kereskedők telepedtek meg, akik közösségként harcoltak ki szabadságjogokat a földesuraktól."
   },
   {
    "kerdes": "Mi a különbség a rendiség és a hűbériség között?",
    "valaszvazlat": "A hűbériség személyes kapcsolatokra épült, a rendiség viszont azonos jogállású csoportok szervezett politikai fellépését jelentette. A hűbériség a hatalom szétaprózódását hozta, a rendiség a királyi központosításra adott kollektív válasz volt."
   }
  ],
  "hibak": [
   "A hűbériséget modern állami hivatali rendszerként leírni, holott személyes kapcsolatokon alapult.",
   "A jobbágyságot rabszolgasággal azonosítani, pedig a jobbágy jogokkal és földhasználattal rendelkezett.",
   "A Magna Cartát a modern demokrácia közvetlen alapjaként bemutatni, holott eredetileg rendi kiváltságokat védett.",
   "A polgárságot egységes és gazdag csoportként kezelni, figyelmen kívül hagyva a városi társadalom rétegzettségét.",
   "A rendi monarchiát gyenge királysággal azonosítani, pedig a királyok éppen ebben a keretben építették ki központi hivatalaikat."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a bontás szempontjainak felsorolása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A hűbériség, a jobbágyság, a nemesség, a polgárság, a rendiség és a rendi monarchia kifejtése adatokkal és ok-okozati kapcsolatokkal."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A Capitulare de villis és a Magna Carta értelmezése, szerző, cél és hitelesség vizsgálatával."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fejlődés ívének összegzése a hűbériségtől a rendi monarchiáig, a modern állam előzményeinek kiemelésével."
   }
  ]
 },
 {
  "id": "emelt-2027-11",
  "sorszam": 11,
  "egyseg": "III. Egyén, közösség, társadalom",
  "temakor": "III. Egyén, közösség, társadalom",
  "temakorKod": 3,
  "cim": "A magyarság és Magyarország története a 14. század elejéig",
  "bontas": [
   "magyar őstörténet",
   "honfoglalás",
   "államalapítás",
   "Árpád-kor"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be a magyar őstörténet forrásait és a vándorlás fő állomásait, különválasztva a bizonyított tényeket a bizonytalan hagyományoktól.",
   "Értelmezze a honfoglalás okait és menetét, valamint a letelepedés és a kalandozások kapcsolatát.",
   "Jellemezze Géza és Szent István államszervező munkáját, és mutassa be, hogyan illeszkedett Magyarország a keresztény Európába.",
   "Értékelje az Árpád-kor fejlődését a 11. századi megszilárdulástól a 13. századi válságig és az Árpád-ház kihalásáig."
  ],
  "reqs": [
   "2.4",
   "2.5"
  ],
  "leckek": [
   "2.4.1 A magyar nép vándorlása",
   "2.4.2 A honfoglalás",
   "2.5.1 Géza fejedelemsége és Szent István államszervező tevékenysége",
   "2.5.3 A tatárjárás és az ország újjáépítése IV. Béla idején"
  ],
  "bevezetes": "A tétel a magyarság történetét követi nyomon az őstörténettől a 14. század elejéig, vagyis attól az időszaktól, amikor a magyar törzsek még a sztyeppe világában vándoroltak, egészen az Árpád-ház kihalásáig. A bontás négy szakasza egyetlen nagy ívet rajzol ki, a vándorló népből keresztény királyság lesz, amely a 13. században válságba kerül, mégis fennmarad. Feleletemben először az őstörténet forrásait és a vándorlást mutatom be, majd a honfoglalást elemzem. Ezután Géza és Szent István államalapítását tárgyalom, végül az Árpád-kor fénykorát és válságát értékelem. A feleletben a forráskritikára is kitérek, mert az őstörténet és a honfoglalás ismerete töredékes forrásokra épül, és a bizonytalan elemeket el kell különíteni a bizonyított tényektől.",
  "targyalas": [
   {
    "cim": "Őstörténet és vándorlás",
    "perc": 3,
    "pontok": [
     "A magyar nyelv az uráli nyelvcsalád finnugor ágához tartozik, rokonságát a nyelvtudomány a szókincs és a nyelvtani szerkezet összehasonlításával bizonyítja. Az őshaza helyét a kutatás Nyugat-Szibéria és az Urál térségére teszi, ahol az előmagyarok halászattal, vadászattal és kezdetleges állattartással foglalkoztak. A nyelvrokonság nem jelent egyben népességi azonosságot is, ezért az őstörténet kérdéseit a nyelvészet, a régészet és a történeti források együttesével kell vizsgálni. A bizonytalan részleteket a feleletben is érdemes annak nevezni.",
     "Az előmagyarok az időszámításunk előtti első évezred végétől fokozatosan délnyugat felé vándoroltak, és a sztyeppe nomád népeivel kerültek kapcsolatba. A bolgár-török és más török népekkel való együttélés során a magyarság lovas nomád életmódot vett fel, és számos török eredetű szót vett át, például az állattartás és a földművelés köréből. A 9. században a magyar törzsek Levédiában, majd Etelközben éltek, a Kazár Birodalom és a Kijevi Rusz szomszédságában. A törzsek szövetségét a vérszerződés hagyománya őrizte meg, amelyet Anonymus jegyzett le évszázadokkal később.",
     "Az őstörténet forrásai szegényesek és töredékesek, ezért a forráskritika különösen fontos. A bizánci császár, Bíborbanszületett Konstantin a 10. század közepén írt művében a magyar törzsekről és vezetőikről is beszámolt, de adatait a bizánci diplomácia nézőpontja színezi. A magyar krónikák, Anonymus és Kézai Simon művei a 12. és 13. században keletkeztek, ezért a honfoglalás koráról szóló részeikben a hagyomány és a kitalált elemek keverednek. A régészeti leletek, például a temetők és a honfoglalás kori ötvösművészet tárgyai, a történeti kép kiegészítésére szolgálnak.",
     "A vándorlás végén a magyar törzsszövetség élén Álmos, majd fia, Árpád állt, a főhatalmat a kende és a gyula kettős rendszere jellemezte a kazár mintára. A törzsek száma a hagyomány szerint hét volt, hozzájuk csatlakozott a kabarok csoportja is. A sztyeppei életmód válsága, a besenyő támadások és a Kárpát-medence természeti vonzása együtt készítette elő a honfoglalást. A magyarság ekkor már állattenyésztő és részben földművelő nép volt, amely a letelepedéshez szükséges ismeretekkel rendelkezett.",
     "A magyar nyelv török eredetű jövevényszavai a sztyeppei együttélés emlékét őrzik, az állattartás, a földművelés és a hadviselés szavai közül sok ebből a korszakból származik. A régészeti leletek közül a honfoglalás kori tarsolylemezek és ötvöstárgyak a nomád művészet magas színvonalát mutatják. A tudományos kutatás a finnugor nyelvrokonságot bizonyítottnak tekinti, az alternatív elméletek a nyelvészeti bizonyítékokkal nem egyeztethetők össze. Az őstörténet kérdéseiben ezért a bizonyított tények és a hagyományok szétválasztása a felelet hitelességét is erősíti."
    ]
   },
   {
    "cim": "A honfoglalás és a letelepedés",
    "perc": 3,
    "pontok": [
     "A honfoglalás közvetlen kiváltó oka a besenyők támadása volt, amely Etelközben érte a magyarokat, miközben a fősereg hadjáraton tartózkodott. A besenyő nyomás és a bolgár-bizánci konfliktusba való beavatkozás kudarca arra kényszerítette a törzseket, hogy nyugat felé vonuljanak. A Kárpát-medence ekkor politikailag megosztott volt, a Frank Birodalom, a Morva Fejedelemség és a bolgárok osztoztak rajta, ezért a terület elfoglalható volt. A honfoglalás 895 és 896 körül több hullámban ment végbe, a Vereckei-hágón és a déli szorosokon át.",
     "A letelepedés során a magyarok a folyók mentén, a síkságokon és a dombvidékeken szállták meg a területet, a törzsek szállásterületei később a vármegyék előzményeivé váltak. A Kárpát-medence lakossága szláv, avar maradék és frank telepes elemekből állt, akiket a magyarok nem irtottak ki, hanem részben beolvasztottak. A honfoglaló társadalom élén a fejedelem és a törzsfők álltak, alattuk a szabad harcosok és a szolgáló népesség helyezkedett el. Az életmód továbbra is a lovas állattartásra épült, de a földművelés szerepe fokozatosan nőtt.",
     "A honfoglalást követő évtizedekben a magyarok kalandozó hadjáratokat vezettek Nyugat-Európa és Bizánc felé. A hadjáratok zsákmányt és adót hoztak, és a törzsfők hatalmát erősítették, ugyanakkor a keresztény szomszédok ellenszenvét is kiváltották. A 933-as merseburgi és az 955-ös augsburgi vereség megmutatta, hogy a kalandozás folytatása a magyarság fennmaradását veszélyezteti. A vereségek után a törzsi vezetőknek választaniuk kellett a sztyeppei életmód folytatása és a keresztény Európához való csatlakozás között.",
     "A 10. század közepétől a letelepedés és a földművelés térnyerése a társadalmat is átalakította. A szabad harcosok egy része a fejedelem és a törzsfők szolgálatába állt, mások önálló gazdálkodóként éltek tovább. A törzsi szállásterületek határai egyre inkább közigazgatási egységekké szilárdultak, amelyekből később a vármegyék szerveződtek. A kereszténység első missziói, a bizánci és a nyugati térítők munkája, ebben az időszakban kezdődtek meg, és előkészítették Géza és István fordulatát.",
     "A honfoglalás kori temetők vizsgálata a társadalom rétegződését is megmutatja, a gazdag mellékletekkel eltemetett harcosok mellett egyszerűbb sírok is találhatók. A Kárpát-medence korábbi lakosságának beolvasztását a helynevek is bizonyítják, számos folyó- és településnév szláv eredetű. A magyarok a meghódított népeket nem irtották ki, hanem részben szolgálatukba állították, részben a települések folytonosságát is megőrizték. A letelepedés tehát nem üres térbe történt, hanem meglévő népességgel való együttélésként zajlott le."
    ]
   },
   {
    "cim": "Az államalapítás Géza és Szent István korában",
    "perc": 2,
    "pontok": [
     "Géza fejedelem 972 körül vette át a hatalmat, és felismerte, hogy a magyarság csak a keresztény Európa részeként maradhat fenn. Nyugati nyitást hirdetett, hittérítőket hívott az országba, és maga is megkeresztelkedett, bár a hagyomány szerint a régi hitet sem hagyta el teljesen. Diplomáciájával békét kötött a Német-római Birodalommal, fiát, Istvánt pedig a bajor hercegnővel, Gizellával házasította össze. A törzsfők egy része ellenezte a fordulatot, ezért Géza hatalmát erővel is meg kellett szilárdítania.",
     "István 997-ben lépett trónra, és először a belső ellenállást törte le, Koppány vezér lázadását 998-ban győzte le. 1000 és 1001 fordulóján pápai koronával koronázták királlyá, amivel Magyarország szuverén keresztény királysággá vált, császári hűbér nélkül. A koronázás azt jelentette, hogy az ország a nyugati kereszténység rendjébe illeszkedett, saját egyházszervezettel és törvényekkel. István uralkodása alatt a törzsi rend helyébe az egységes királyi hatalom lépett.",
     "Az államszervezés alapja a vármegyerendszer volt, amelynek élén a király által kinevezett ispánok álltak. A vármegyék a királyi várak köré szerveződtek, és a közigazgatást, az igazságszolgáltatást és a hadszervezetet szolgálták. István püspökségeket és érsekségeket alapított, Esztergom lett az egyház központja, és minden tíz falunak templomot kellett építenie. Törvényei a keresztény rendet védték, a magántulajdont és a templomi vagyont is oltalom alá helyezték, Intelmei pedig fiának, Imre hercegnek adtak uralkodói útmutatást.",
     "A királyi hatalom gazdasági alapját a királyi birtokok és a regálék, vagyis a királyt megillető jövedelmek adták, köztük a vámok, a pénzverés és a sókereskedelem. A tized az egyház fenntartását szolgálta, a király pedig a püspökök kinevezésében is szerepet kapott. István halála után trónviszályok következtek, a pogány lázadások, például Vata felkelése 1046-ban, a keresztény rend törékenységét mutatták. A királyság mégis fennmaradt, mert intézményei a törzsi kötődéseknél erősebbnek bizonyultak.",
     "István külpolitikája a királyság függetlenségét védte, a német hódítási kísérleteket 1030-ban sikeresen visszaverte. Gizella királyné bajor kapcsolatai a nyugati szövetséget erősítették, a királyi udvar a keresztény Európa szokásait vette át. A Szent Korona a királyi hatalom jelképévé vált, amely a későbbi századokban az államiság folytonosságát is kifejezte. István törvényei a templomok védelmét és a keresztény ünnepek megtartását is előírták, a pogány szokásokat büntetéssel sújtották."
    ]
   },
   {
    "cim": "Az Árpád-kor fénykora és a 13. századi válság",
    "perc": 3,
    "pontok": [
     "Szent László és Könyves Kálmán uralkodása a 11. század végén és a 12. század elején megszilárdította a királyságot. László törvényei a tulajdon védelmét és a közrendet szolgálták, Horvátország elfoglalásával pedig a királyság területe is bővült. Kálmán törvényei már enyhébb büntetéseket alkalmaztak, és a boszorkányüldözést is korlátozták, ami a társadalom békésebb állapotát jelzi. 1083-ban Istvánt, Imrét és Gellértet szentté avatták, amivel az Árpád-ház keresztény legitimációja teljessé vált.",
     "III. Béla uralkodása alatt a 12. század végén a királyi jövedelmek jegyzéke a rendezett pénzügyeket bizonyítja. A királyi kancellária írásbelisége fejlődött, a bizánci udvarral való kapcsolatok a műveltséget is gazdagították. A 12. században a királyi birtokok mellett a magánbirtokok súlya növekedni kezdett, a várjobbágyok és serviensek rétege pedig nemesi szabadságjogokat követelt. Ez a folyamat a 13. századra a királyi hatalom meggyengüléséhez vezetett.",
     "II. András uralkodása alatt a királyi birtokok nagyarányú eladományozása a királyi jövedelmeket csökkentette, a főurak hatalmát viszont növelte. A serviensek és a várjobbágyok 1222-ben kikényszerítették az Aranybullát, amely adómentességet, birtokvédelmet és törvényes eljárást biztosított számukra. Az ellenállási záradék kimondta, hogy a király törvényszegése esetén a nemesek büntetlenül ellenszegülhetnek. Az Aranybulla 1231-es megújítása az egyház jogait is erősítette, és a királyi hatalom korlátozásának hagyományát teremtette meg.",
     "A tatárjárás 1241-ben a muhi vereséggel a királyság katonai gyengeségét mutatta meg, a kunok elvonulása és a bárók megosztottsága a vereséget súlyosbította. A pusztítás elsősorban az Alföldet érintette, Rogerius Siralmas éneke szemtanúként számolt be róla, bár retorikai túlzásokkal is élt. IV. Béla az újjáépítés során várépítést rendelt el, telepeseket hívott az országba, és a városoknak kiváltságokat adott. A második honalapítónak nevezett király munkája a királyság fennmaradását biztosította, de a bárói hatalom tovább erősödött.",
     "III. Béla uralkodása alatt a királyi kancellária írásbelisége fejlődött, az oklevelek kiadása rendszeressé vált, ami a kormányzás színvonalát is emelte. A bizánci udvarral való kapcsolatok a műveltséget és a diplomáciát egyaránt gazdagították. A tatárjárás tanulsága az volt, hogy a könnyűlovas hadviselés a tatár seregekkel szemben elégtelen, ezért IV. Béla a nehézfegyverzetű lovagok és a várak szerepét erősítette. A hadszervezet átalakítása a királyság katonai erejének helyreállítását szolgálta."
    ]
   },
   {
    "cim": "Az Árpád-ház kihalása és a korszak mérlege",
    "perc": 2,
    "pontok": [
     "A 13. század második felében a királyi hatalom tovább gyengült, a bárók tartományurakká váltak, és saját fegyveres kíséretet tartottak. IV. László uralkodása alatt a kun kérdés és a bárói küzdelmek az országot a szétesés szélére sodorták. III. András, az utolsó Árpád-házi király, törvényekkel igyekezett a köznemességre támaszkodva rendet teremteni. Halálával 1301-ben kihalt az Árpád-ház, és a trónért több jelölt is versenybe szállt.",
     "Az Árpád-kor mérlege kettős, mert a királyság európai állammá vált, ugyanakkor belső hatalmi szerkezete válságba került. A kereszténység felvétele, a vármegyerendszer és az írásbeliség tartós intézményeket teremtett, amelyek a későbbi századokban is fennmaradtak. A társadalomban kialakult a nemesség és a jobbágyság rendje, a városok fejlődése pedig a 13. századtól gyorsult fel. A királyi hatalom gyengülése nem az állam összeomlását jelentette, hanem a rendi fejlődés előkészítője volt.",
     "A 14. század elején a tartományurak, köztük Csák Máté, az ország jelentős részét uralták, a királyi jövedelmek pedig elapadtak. Az Anjou-házból származó Károly Róbert csak évtizedes küzdelem után tudta helyreállítani a királyi hatalmat. Az Árpád-kor hagyatéka, a korona eszméje és a Szent Istvánra való hivatkozás, a későbbi uralkodók legitimációját is szolgálta. A tétel íve így a vándorló törzsszövetségtől a rendi válságba került, de fennmaradó keresztény királyságig vezet.",
     "A korszak forrásainak értékelésénél a krónikák és az oklevelek eltérő nézőpontját kell figyelembe venni. Anonymus gestája a honfoglalásról szóló hagyományt őrizte meg, de elbeszéléseit a 12. századi viszonyok is formálták. Az oklevelek, például az Aranybulla és a királyi jövedelemjegyzék, a hatalmi viszonyokról adnak megbízhatóbb képet, bár ezek is érdekeket tükröznek. A régészet a települések és temetők vizsgálatával egészíti ki az írott forrásokat, és a letelepedés menetét teszi kézzelfoghatóvá.",
     "A Szent Korona eszméje az Árpád-kor végén alakult ki, a korona a király személyétől függetlenül az ország egységét jelképezte. Az eszme a későbbi századokban a rendi jogok védelmében is szerepet kapott, mert a király hatalmát a korona nevében korlátozták. Az Árpád-kor öröksége a nemzeti emlékezetben is tovább élt, Szent István alakja a magyar államiság jelképévé vált. A korszak intézményei, a vármegyék és a püspökségek, a modern korig fennmaradtak."
    ]
   }
  ],
  "kovetkeztetes": "A magyarság története a 14. század elejéig a vándorló törzsszövetségtől a keresztény királyságig ívelt. A honfoglalás és a letelepedés megteremtette az államalapítás területi alapját, Géza és Szent István pedig a nyugati kereszténység rendjébe illesztette az országot. Az Árpád-korban a királyság megszilárdult, majd a birtokadományok és a bárói hatalom növekedése válsághoz vezetett. Az Aranybulla és a tatárjárás utáni újjáépítés megmutatta, hogy az állam intézményei a válságot is átvészelték, és alapot adtak a későbbi rendi fejlődésnek. Az Árpád-kor öröksége, a korona eszméje és Szent István emléke, a magyar államiság folytonosságának jelképévé vált a későbbi századokban is.",
  "fogalmak": [
   {
    "fogalom": "őstörténet",
    "magyarazat": "A magyarság honfoglalás előtti története, amelyet nyelvészeti, régészeti és töredékes írott forrásokból ismerünk."
   },
   {
    "fogalom": "vérszerződés",
    "magyarazat": "A hagyomány szerint a hét magyar törzs vezetőinek szövetsége, amelyet Anonymus jegyzett le."
   },
   {
    "fogalom": "kalandozás",
    "magyarazat": "A 10. századi magyar hadjáratok Nyugat-Európa és Bizánc ellen, amelyek zsákmányt hoztak, de végül vereséggel zárultak."
   },
   {
    "fogalom": "vármegye",
    "magyarazat": "A királyi várak köré szervezett közigazgatási egység, amelynek élén a király által kinevezett ispán állt."
   },
   {
    "fogalom": "regálé",
    "magyarazat": "A királyt megillető jövedelem, például a vám, a pénzverés és a sókereskedelem haszna."
   },
   {
    "fogalom": "tized",
    "magyarazat": "A termény tizedrésze, amelyet az egyház fenntartására kellett fizetni."
   },
   {
    "fogalom": "serviens",
    "magyarazat": "A király szolgálatában álló fegyveres réteg tagja, aki a 13. században nemesi szabadságjogokat követelt."
   },
   {
    "fogalom": "Aranybulla",
    "magyarazat": "II. András 1222-ben kiadott oklevele, amely a serviensek és nemesek jogait rögzítette."
   },
   {
    "fogalom": "ellenállási záradék",
    "magyarazat": "Az Aranybulla rendelkezése, amely a király törvényszegése esetén büntetlen ellenszegülést engedett a nemeseknek."
   },
   {
    "fogalom": "hospes",
    "magyarazat": "Külföldről érkezett telepes, aki kiváltságokért cserébe segítette az ország újjáépítését és a városfejlődést."
   }
  ],
  "evszamok": [
   {
    "ev": "895–896",
    "esemeny": "A honfoglalás, a magyar törzsek letelepedése a Kárpát-medencében."
   },
   {
    "ev": "955",
    "esemeny": "Az augsburgi vereség, a kalandozások korszakának vége."
   },
   {
    "ev": "972 körül",
    "esemeny": "Géza fejedelem trónra lépése és nyugati nyitása."
   },
   {
    "ev": "998",
    "esemeny": "Koppány lázadásának leverése, István hatalmának megszilárdítása."
   },
   {
    "ev": "1000–1001",
    "esemeny": "Szent István koronázása, a keresztény királyság megalapítása."
   },
   {
    "ev": "1083",
    "esemeny": "István, Imre és Gellért szentté avatása."
   },
   {
    "ev": "1222",
    "esemeny": "Az Aranybulla kiadása II. András által."
   },
   {
    "ev": "1241",
    "esemeny": "A muhi vereség és a tatárjárás pusztítása."
   },
   {
    "ev": "1242",
    "esemeny": "A tatárok kivonulása, IV. Béla újjáépítésének kezdete."
   },
   {
    "ev": "1301",
    "esemeny": "III. András halála, az Árpád-ház kihalása."
   }
  ],
  "szemelyek": [
   {
    "nev": "Árpád",
    "szerep": "A honfoglaló magyarok fejedelme, a törzsszövetség vezetője a letelepedés idején."
   },
   {
    "nev": "Géza fejedelem",
    "szerep": "Nyugati nyitással és a kereszténység felvételével teremtette meg az államalapítás előfeltételeit."
   },
   {
    "nev": "Szent István",
    "szerep": "Az első magyar király, vármegyékkel, püspökségekkel és törvényekkel szervezte meg a keresztény államot."
   },
   {
    "nev": "Szent László",
    "szerep": "Király, aki törvényeivel és hódításaival megszilárdította a királyságot a 11. század végén."
   },
   {
    "nev": "II. András",
    "szerep": "Király, akinek birtokadományai miatt 1222-ben az Aranybulla kiadására került sor."
   },
   {
    "nev": "IV. Béla",
    "szerep": "A tatárjárás után várépítéssel, telepítésekkel és városi kiváltságokkal építette újjá az országot."
   },
   {
    "nev": "Anonymus",
    "szerep": "A Gesta Hungarorum szerzője, a honfoglalás hagyományának legfontosabb krónikása."
   }
  ],
  "forrasok": [
   {
    "id": "cd3d2f47-e5eb-552b-b6e5-72479534dcdc",
    "cim": "Anonymus: Gesta Hungarorum (részletek – saját összefoglalóval)",
    "kerdesek": [
     "Ki volt Anonymus, mikor írta művét, és hogyan befolyásolja a keletkezés ideje a honfoglalásról szóló elbeszélés hitelességét?",
     "Mely elemei támaszthatók alá más forrásokkal vagy régészeti leletekkel, és melyek tekinthetők kitalált hagyománynak?",
     "Milyen képet fest a mű a honfoglaló magyarokról, és kinek az érdekeit szolgálja ez a kép?"
    ]
   },
   {
    "id": "6b3ad9e1-22f8-564e-8b12-858deb8e170f",
    "cim": "Az Aranybulla (1222)",
    "kerdesek": [
     "Milyen társadalmi folyamatok vezettek az Aranybulla kiadásához, és kik kényszerítették ki az oklevelet?",
     "Az oklevél rendelkezései hogyan mutatják a királyi hatalom meggyengülését az Árpád-kor végén?",
     "Az Aranybulla a királyi hatalom összeomlását vagy a rendi fejlődés kezdetét jelenti, és milyen érvek szólnak az egyes értelmezések mellett?"
    ]
   },
   {
    "id": "70eacf8c-00a2-54e1-b11b-3c90eebcff81",
    "cim": "Rogerius Siralmas éneke és III. Béla jövedelemjegyzéke",
    "kerdesek": [
     "Rogerius szemtanú, de siraloméneket ír, hol számolj retorikai túlzással, és hol támasztják alá beszámolóját más források?",
     "Mit mutat III. Béla jövedelemjegyzéke a királyi bevételek szerkezetéről a 13. századi helyzettel összevetve?",
     "Milyen torzítást okoz, hogy mindkét forrás udvari és egyházi környezetből származik?"
    ]
   }
  ],
  "ervek": [
   "Az őstörténet bizonytalanságai nem gyengítik a feleletet, ha a diák a nyelvészeti, régészeti és írott források eltérő bizonyító erejét is bemutatja.",
   "A honfoglalás nem egyetlen hadjárat volt, hanem több hullámban zajló letelepedés, amelyet a besenyő nyomás és a Kárpát-medence megosztottsága együtt tett lehetővé.",
   "Szent István államalapítása azért volt tartós, mert intézményeket teremtett, vármegyéket, püspökségeket és törvényeket, nem csupán személyes hatalmat.",
   "Az Aranybulla nem a királyi hatalom összeomlását jelentette, hanem a rendi fejlődés kezdetét, amely a királyság keretein belül korlátozta az uralkodót.",
   "A tatárjárás utáni újjáépítés bizonyítja, hogy a királyság intézményei válságállóak voltak, bár a bárói hatalom növekedése újabb válságot készített elő."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Milyen forrásokból ismerjük a magyar őstörténetet, és melyik mennyire megbízható?",
    "valaszvazlat": "A nyelvészet a rokonságot és az őshaza térségét mutatja meg, a régészet az életmód tárgyi emlékeit adja. Az írott források, Bíborbanszületett Konstantin és a magyar krónikák, értékesek, de későbbi keletkezésük és nézőpontjuk miatt forráskritikával kell kezelni őket."
   },
   {
    "kerdes": "Miért éppen a Kárpát-medencébe telepedtek le a magyarok?",
    "valaszvazlat": "A besenyő támadás Etelköz elhagyására kényszerítette a törzseket, a Kárpát-medence pedig védhető, vízben és legelőben gazdag terület volt. Politikailag megosztott térségként nem állt egységes hatalom a honfoglalók útjában."
   },
   {
    "kerdes": "Miben különbözött Géza és István államszervező munkája?",
    "valaszvazlat": "Géza a nyugati nyitást és a kereszténység felvételét indította el, diplomáciával és erővel szilárdította meg hatalmát. István a koronázással szuverén királyságot teremtett, és vármegyékkel, püspökségekkel, törvényekkel intézményesítette az államot."
   },
   {
    "kerdes": "Miért adta ki II. András az Aranybullát 1222-ben?",
    "valaszvazlat": "A királyi birtokok eladományozása a serviensek és várjobbágyok helyzetét rontotta, akik fegyveresen követelték jogaik rögzítését. Az oklevél adómentességet, birtokvédelmet és törvényes eljárást biztosított, ellenállási záradéka pedig a királyi törvényszegés esetére adott jogot."
   },
   {
    "kerdes": "Hogyan építette újjá IV. Béla az országot a tatárjárás után?",
    "valaszvazlat": "Várépítést rendelt el a védelem erősítésére, telepeseket hívott az elnéptelenedett területekre, és városi kiváltságokkal ösztönözte a gazdaság újjáéledését. Munkája miatt nevezi az utókor második honalapítónak."
   }
  ],
  "hibak": [
   "Anonymus elbeszélését szó szerinti tényként kezelni, holott műve évszázadokkal a honfoglalás után keletkezett.",
   "A honfoglalást egyetlen év egyetlen hadjárataként leírni, figyelmen kívül hagyva a több hullámot és a letelepedés folyamatát.",
   "A kalandozásokat puszta rablóhadjáratként bemutatni, pedig zsákmányszerzésük a törzsi társadalom fenntartását is szolgálta.",
   "Szent István koronázását a császár adományaként feltüntetni, holott pápai koronával szuverén királysággá vált az ország.",
   "Az Árpád-ház kihalását az állam megszűnésével azonosítani, pedig az intézmények és a korona eszméje fennmaradtak."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel ívének bemutatása az őstörténettől az Árpád-ház kihalásáig, a bontás négy szempontjának bejelentésével."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "Az őstörténet és vándorlás, a honfoglalás, az államalapítás és az Árpád-kor kifejtése forráskritikai megjegyzésekkel."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Anonymus és az Intelmek értelmezése, a keletkezési idő és a szerzői szándék vizsgálatával."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A korszak mérlegének összegzése, az intézmények tartósságának és a rendi fejlődés előkészítésének kiemelésével."
   }
  ]
 },
 {
  "id": "emelt-2027-12",
  "sorszam": 12,
  "egyseg": "III. Egyén, közösség, társadalom",
  "temakor": "III. Egyén, közösség, társadalom",
  "temakorKod": 3,
  "cim": "Rendi fejlődés Magyarországon",
  "bontas": [
   "Aranybulla",
   "az 1351. évi törvények",
   "Hunyadi Mátyás központosított rendi állama"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be az Aranybulla keletkezésének okait, legfontosabb rendelkezéseit és hatását a nemesség jogállására.",
   "Értelmezze az 1351. évi törvényeket, különös tekintettel az ősiségre, a kilencedre és az egységes nemesi szabadságra.",
   "Jellemezze Hunyadi Mátyás központosított rendi államát, bemutatva a királyi hatalom eszközeit és korlátait.",
   "Vesse össze a magyar rendi fejlődést a nyugat-európai mintákkal, például a Magna Cartával."
  ],
  "reqs": [
   "2.5",
   "2.6"
  ],
  "leckek": [
   "2.5.2 Az Aranybulla",
   "2.6.1 Károly Róbert gazdasági reformjai",
   "2.6.2 Hunyadi János harcai a török ellen",
   "2.6.3 Mátyás király uralkodói portréja, intézkedései"
  ],
  "bevezetes": "A tétel a magyar rendi fejlődés három fordulópontját vizsgálja, az Aranybullát, az 1351. évi törvényeket és Mátyás központosított rendi államát. A közös kérdés az, hogyan viszonyult egymáshoz a királyi hatalom és a nemesség szervezett fellépése a 13. és 15. század között. Feleletemben először az Aranybulla születésének körülményeit és tartalmát mutatom be, majd az Anjou-kor törvényhozását elemzem. Ezután a 15. századi rendi államot tárgyalom, végül Mátyás központosítását értékelem, amely a rendekkel való együttműködés és a királyi erőfölény egyensúlyán nyugodott. A vizsgálatban a nyugat-európai összehasonlításra is sor kerül, mert a magyar rendi fejlődés az európai folyamat része volt, sajátos vonásokkal. A felelet végén a rendi állam működésének tanulságait is összegzem, különös tekintettel a királyi hatalom és a rendi jogok egyensúlyára.",
  "targyalas": [
   {
    "cim": "Az Aranybulla születése és előzményei",
    "perc": 3,
    "pontok": [
     "A 13. század elejére a királyi birtokok aránya jelentősen csökkent, mert a királyok szolgálataikért egyre több földet adományoztak el a főuraknak. A királyi jövedelmek visszaesése a várispánságok szervezetét is meggyengítette, a várjobbágyok helyzete bizonytalanná vált. A serviensek, a király fegyveres szolgálatában álló réteg tagjai, a főurak magánhatalmától tartottak, ezért jogaik írásos rögzítését követelték. A feszültség II. András uralkodása alatt vált nyílt mozgalommá.",
     "II. András hadjáratai és udvartartásának költségei a kincstárat kiürítették, ezért a király újabb birtokadományokkal és a regálék bérbeadásával igyekezett bevételhez jutni. A zsidó és szaracén pénzemberek szerepe a pénzügyekben a keresztény nemesség és az egyház ellenérzését is kiváltotta. A serviensek 1222-ben fegyveresen vonultak a király elé, és kiváltságaik megerősítését kényszerítették ki. Az Aranybulla tehát nem királyi reform volt, hanem a nemesség érdekérvényesítésének eredménye.",
     "Az oklevél neve a rajta függő aranypecsétről származik, kiadása a királyi hatalom korlátozásának európai folyamatába illeszkedett. Angliában 1215-ben a Magna Carta rögzítette a bárók jogait, Magyarországon hét évvel később hasonló logika érvényesült, bár a társadalmi háttér eltért. Mindkét dokumentum a király önkényes adóztatását és bíráskodását igyekezett korlátozni. A magyar Aranybulla azonban a serviensek szélesebb rétegét védte, ezért a köznemesség kialakulásának alapja lett.",
     "Az Aranybulla kiadását követően a király megpróbálta visszavonni egyes rendelkezéseit, ezért 1231-ben megújított változat született. A megújítás az egyház jogait erősítette, az ellenállási záradék helyébe pedig az esztergomi érsek kiközösítési joga lépett. A változások az erőviszonyok módosulását mutatják, a király a főpapsággal szövetkezett a nemesi mozgalom ellen. A dokumentum mégis a nemesi szabadságjogok hivatkozási alapja maradt évszázadokon át.",
     "A serviensek mozgalma 1222-ben Székesfehérvárott csúcsosodott ki, ahol a király évenként törvényt látott, és a fegyveres nemesek követeléseiket előterjesztették. A mozgalom vezetői a királyi szolgálatban álló fegyveresek voltak, akik a főurak magánhatalmától tartottak. A király a fegyveres nyomásnak engedve adta ki az oklevelet, amelyet aranypecséttel erősített meg. A kiadás körülményei mutatják, hogy a rendi jogrögzítés a nemesség szervezett fellépésének eredménye volt."
    ]
   },
   {
    "cim": "Az Aranybulla tartalma és hatása",
    "perc": 2,
    "pontok": [
     "Az Aranybulla legfontosabb rendelkezései a nemesek adómentességét, birtokaik védelmét és a törvényes eljárás jogát rögzítették. A király nem foghatta el a nemest ítélet nélkül, birtokát nem vehette el önkényesen, és az ország határain kívüli hadjáratra csak fizetésért kötelezhette. A nemesek évenkénti gyűlésének ígérete a rendi országgyűlés előzményének tekinthető. Ezek a jogok a királyi hatalommal szemben biztosították a nemesség személyi és vagyoni biztonságát.",
     "Az ellenállási záradék kimondta, hogy ha a király megszegné az oklevél rendelkezéseit, a nemesek büntetlenül ellenszegülhetnek neki. Ez a jog a középkori jogfelfogásban a király és az ország közötti megállapodás megszegésére adott választ jelentette. A záradék nem modern ellenállási jog volt, hanem rendi kiváltság, amely a nemesség önvédelmét szolgálta. Hatása mégis jelentős volt, mert a királyi hatalom korlátozásának elvét fogalmazta meg írásban.",
     "Az Aranybulla a jobbágyok helyzetét is érintette, mert korlátozta a királyi tisztségviselők visszaéléseit és a rendkívüli adókat. A dokumentum a várjobbágyok és a hospesek jogait is védte, ezért hatása a nemességen túl is érvényesült. A királyi birtokok védelmére tett ígéretek a kincstár helyzetét is javítani igyekeztek. A gyakorlatban azonban a rendelkezések betartása az erőviszonyoktól függött, a bárók hatalma a század második felében tovább nőtt.",
     "Az Aranybulla hosszú távú hatása a nemesi rend öntudatának és jogi hagyományának kialakulása volt. A nemesek a későbbi országgyűléseken rendszeresen az Aranybullára hivatkoztak kiváltságaik védelmében. A dokumentum a magyar alkotmányos gondolkodás egyik alapkövévé vált, amelyet a 19. századi reformkor is hivatkozási alapként használt. Forráskritikai szempontból az oklevél a nemesség nézőpontját tükrözi, ezért a királyi politika megítélésénél más forrásokkal is össze kell vetni.",
     "Az Aranybulla további rendelkezései a királyi tisztségviselők visszaéléseit korlátozták, az ispánok törvénytelen adószedését tiltották. A sókereskedelem királyi monopóliumát az oklevél megerősítette, a zsidó és szaracén pénzemberek tisztségviselését viszont korlátozta. A tized fizetésének rendjét is szabályozta, a terményben való fizetést pénzben valóra cserélve az egyház érdekeit is érintette. Ezek a pontok mutatják, hogy az oklevél a társadalom több csoportjának sérelmeit igyekezett rendezni."
    ]
   },
   {
    "cim": "Az Anjou-kor és az 1351. évi törvények",
    "perc": 3,
    "pontok": [
     "Az Árpád-ház kihalása után a tartományurak az ország nagy részét uralták, Károly Róbert csak hosszú küzdelem után állította helyre a királyi hatalmat. Reformjai a regálékra épültek, a bányamonopólium, az urbura és a kapuadó rendszeres bevételt biztosított a kincstárnak. 1325-ben bevezette az aranyforintot, amely a kereskedelemben is elfogadott fizetőeszközzé vált. A király a bárók helyett saját híveire, a királyi tisztségviselőkre támaszkodott, és a nemességgel is kiegyezett.",
     "I. Lajos uralkodása alatt a királyság európai nagyhatalommá vált, Lengyelország trónját is megszerezte. A nemességgel való együttműködést az 1351. évi törvények rögzítették, amelyek az Aranybulla megerősítésével kezdődtek. A törvények az ősiséget vezették be, amely szerint a nemesi birtok nem volt eladható, hanem a család tulajdonában maradt, magszakadás esetén a koronára szállt. Az ősiség a nemesi családok birtokait védte, ugyanakkor a birtokforgalmat is korlátozta évszázadokon át.",
     "A kilenced törvénye a földesuraknak járó terményjáradékot egységesítette, a jobbágyoknak a termés kilencedik részét kellett beszolgáltatniuk. A rendelkezés a földesúri jövedelmeket növelte, a jobbágyi terheket viszont egységesítette, ami a visszaélések ellen is védelmet adott. A törvény kimondta az egy és ugyanazon nemesi szabadság elvét, amely a főurak és a köznemesek jogállását egyenlővé tette. Ez az elv a nemesi rend egységét erősítette, bár a vagyoni különbségek megmaradtak.",
     "Az 1351. évi törvények a király és a nemesség szövetségét pecsételték meg, a király a nemesség jogait garantálta, a nemesség pedig a király hadjáratait támogatta. A visegrádi királytalálkozó 1335-ben a közép-európai együttműködés példája volt, a kereskedelmi megállapodások a városok fejlődését is segítették. A rendi állam ebben a korszakban a királyi hatalom és a nemesi kiváltságok egyensúlyára épült. A jobbágyság terhei azonban nőttek, ami a későbbi társadalmi feszültségek egyik forrása lett.",
     "A kilenced és a tized együttes terhe a jobbágyi termés jelentős részét vitte el, a két járadék együtt a termés mintegy ötödét jelentette. A jobbágyok szabad költözésének jogát a törvények elismerték, bár a földesurak gyakran akadályozták. A mezővárosok fejlődése a parasztság egy részének felemelkedését tette lehetővé, a mezővárosi polgárok pénzben váltották meg terheiket. A jobbágyság tehát nem volt egységes, a mezővárosi és a falusi jobbágyok helyzete eltért egymástól."
    ]
   },
   {
    "cim": "A rendi állam a 15. században",
    "perc": 2,
    "pontok": [
     "Zsigmond uralkodása alatt a török veszély tartóssá vált, az 1396-os nikápolyi vereség a lovagi hadviselés korlátait mutatta meg. A déli végvárrendszer kiépítése a védelem új szervezését igényelte, a várak fenntartása jelentős költségekkel járt. A király a rendek támogatására szorult, ezért az országgyűlések szerepe növekedett. A városok küldötteinek meghívása a rendi képviselet bővülését jelentette, bár a polgárság súlya továbbra is kisebb maradt.",
     "Hunyadi János kormányzóként és hadvezérként a török elleni védelem szervezője volt, 1456-ban Nándorfehérvárnál győzelmet aratott. A Hunyadiak felemelkedése a köznemesség politikai súlyát is növelte, mert Hunyadi támogatói között sok köznemes volt. A bárók és a köznemesség közötti ellentét a királyválasztásokon is megmutatkozott. Mátyás 1458-as trónra lépése a köznemesség támogatásával történt, ami a rendi viszonyok átrendeződését jelezte.",
     "A 15. századi rendi állam működése az országgyűléseken keresztül valósult meg, ahol a rendek az adókról és a hadügyekről döntöttek. A megyei nemesség a vármegyék gyűlésein szerveződött, követei az országgyűlésen képviselték érdekeit. A király a rendek beleegyezése nélkül rendkívüli adót nem vethetett ki, ezért a kormányzás állandó alkudozást jelentett. Ez az egyensúly a királyi hatalom erejétől függött, erős király alatt a központosítás, gyenge király alatt a bárói hatalom erősödött.",
     "A jobbágyság helyzete a 15. században romlott, a kilenced és a rendkívüli adók terhe növekedett, a szabad költözés jogát is korlátozták. A mezővárosok fejlődése a parasztság egy részének felemelkedését tette lehetővé, a többség azonban földesúri függésben maradt. A társadalmi feszültség 1514-ben a Dózsa-féle parasztháborúban robbant ki, amelynek leverése után a jobbágyokat röghöz kötötték. A rendi állam tehát a nemesség szabadságára és a jobbágyság függésére épült egyszerre.",
     "Az országgyűlések gyakorlata a 15. században rendszeressé vált, a király a rendeket a fontos döntések előtt összehívta. A vármegyék követei a megyei nemesség érdekeit képviselték, utasításaikhoz kötötten szavaztak. A királyi tanács a főurak és főpapok részvételével működött, a köznemesség az országgyűlésen érvényesítette akaratát. A rendi állam működése tehát több szinten zajlott, a megyei és az országos fórumok egymást kiegészítették."
    ]
   },
   {
    "cim": "Mátyás központosított rendi állama",
    "perc": 3,
    "pontok": [
     "Hunyadi Mátyás 1458 és 1490 között uralkodott, és a királyi hatalmat a rendekkel való együttműködés mellett a központi intézmények erősítésével építette ki. A Fekete Sereg állandó zsoldoshadseregként a király közvetlen rendelkezésére állt, fenntartását rendkívüli adók és a regálék hatékony beszedése biztosította. A királyi kancellária és a kincstár szakértő tisztségviselőkre épült, akik gyakran polgári vagy köznemesi származásúak voltak. Mátyás a bárók hatalmát korlátozta, de a köznemességgel és a városokkal szövetséget kötött.",
     "Az 1486. évi törvénykönyv a jogrend egységesítését szolgálta, a királyi bíróságok szerepét erősítette, és a megyei bíráskodást is rendezte. A törvénykönyv a rendek közreműködésével született, ezért nem tekinthető a rendiség felszámolásának. Mátyás az országgyűléseket rendszeresen összehívta, és az adók megszavazását a rendekkel alkudta ki. A központosítás tehát a rendi kereteken belül valósult meg, a király a rendeket nem kikapcsolta, hanem a kormányzásba bevonta.",
     "Mátyás külpolitikája a török elleni védelem mellett a nyugati terjeszkedésre is irányult, Csehország és Ausztria felé is hadjáratokat vezetett. Bécs elfoglalása 1485-ben a királyság hatalmának csúcsát jelezte, a hódítások fenntartása azonban hatalmas költségekkel járt. A rendkívüli adók ismételt kivetése a nemesség és a jobbágyság ellenállását is kiváltotta. A király halála után a központosítás eredményei gyorsan szétestek, mert a rendszer Mátyás személyes képességeire épült.",
     "Mátyás udvara a reneszánsz kultúra központja volt, a Corvina könyvtár és a humanista tudósok köre európai hírnevet szerzett. A kulturális központosítás a királyi hatalom reprezentációját szolgálta, és a rendek előtt is a királyság nagyságát mutatta. A központosított rendi állam mérlege kettős, mert hatékony kormányzást teremtett, de a rendek jogait nem szüntette meg. Halála után a Jagelló-korban a bárói hatalom erősödött meg újra, ami a rendi egyensúly törékenységét bizonyítja.",
     "Mátyás adópolitikája a rendkívüli hadiadó évenkénti kivetésére épült, amelyet az országgyűlés szavazott meg, a király azonban gyakran a megszavazottnál többet szedett be. A királyi kincstartó, Ernust János, a pénzügyek szakértő irányítója volt, a kincstár bevételei a korábbinál rendszeresebbek lettek. A Fekete Sereg zsoldosai cseh, német és magyar harcosokból álltak, fegyelmük és tüzérségük a kor színvonalát képviselte. Az adóterhek növekedése a jobbágyságot is sújtotta, ami a király halála után társadalmi feszültségként jelentkezett."
    ]
   }
  ],
  "kovetkeztetes": "A magyar rendi fejlődés az Aranybullától Mátyás központosításáig a királyi hatalom és a nemesség viszonyának alakulását mutatja. Az Aranybulla a nemesi jogok írásos rögzítését hozta, az 1351. évi törvények a nemesi rend egységét és a földesúri jövedelmeket szilárdították meg. Mátyás a rendi kereteken belül építette ki a központosított kormányzást, amely a király személyéhez kötődött. A rendi állam tehát nem a királyi hatalom ellentéte volt, hanem az a keret, amelyben a hatalomgyakorlás évszázadokon át zajlott Magyarországon. A rendi jogok hagyománya a 19. századi reformkorban is hivatkozási alap maradt, ezért a tétel a modern magyar alkotmányos fejlődés előzményeit is bemutatja.",
  "fogalmak": [
   {
    "fogalom": "Aranybulla",
    "magyarazat": "II. András 1222-ben kiadott oklevele, amely a nemesek adómentességét, birtokvédelmét és törvényes eljárását rögzítette."
   },
   {
    "fogalom": "ellenállási záradék",
    "magyarazat": "Az Aranybulla rendelkezése, amely a király törvényszegése esetén büntetlen ellenszegülést engedett a nemeseknek."
   },
   {
    "fogalom": "ősiség",
    "magyarazat": "Az 1351-ben bevezetett elv, amely szerint a nemesi birtok nem volt eladható, hanem a család tulajdonában maradt."
   },
   {
    "fogalom": "kilenced",
    "magyarazat": "A jobbágyok által a földesúrnak fizetett terményjáradék, a termés kilencedik része."
   },
   {
    "fogalom": "egy és ugyanazon nemesi szabadság",
    "magyarazat": "Az 1351. évi törvények elve, amely a főurak és a köznemesek jogállását egyenlővé tette."
   },
   {
    "fogalom": "urbura",
    "magyarazat": "A bányászat után a királynak fizetett jövedelem, Károly Róbert pénzügyi reformjainak alapja."
   },
   {
    "fogalom": "aranyforint",
    "magyarazat": "Károly Róbert által 1325-ben bevezetett aranypénz, amely a kereskedelemben is elfogadott volt."
   },
   {
    "fogalom": "Fekete Sereg",
    "magyarazat": "Mátyás állandó zsoldoshadserege, amelyet rendkívüli adókból tartott fenn."
   },
   {
    "fogalom": "bandérium",
    "magyarazat": "A főurak által kiállított fegyveres csapat, amely saját zászló alatt vonult hadba."
   },
   {
    "fogalom": "rendi országgyűlés",
    "magyarazat": "A rendek gyűlése, amelyen a király az adókról és törvényekről a rendek beleegyezésével döntött."
   }
  ],
  "evszamok": [
   {
    "ev": "1215",
    "esemeny": "A Magna Carta kiadása Angliában, a rendi jogrögzítés európai példája."
   },
   {
    "ev": "1222",
    "esemeny": "Az Aranybulla kiadása II. András által."
   },
   {
    "ev": "1231",
    "esemeny": "Az Aranybulla megújítása, az egyház jogainak erősítésével."
   },
   {
    "ev": "1325",
    "esemeny": "Az aranyforint bevezetése Károly Róbert által."
   },
   {
    "ev": "1335",
    "esemeny": "A visegrádi királytalálkozó, közép-európai kereskedelmi megállapodások."
   },
   {
    "ev": "1351",
    "esemeny": "Az ősiség, a kilenced és az egységes nemesi szabadság törvényei."
   },
   {
    "ev": "1396",
    "esemeny": "A nikápolyi vereség a törököktől, a végvárrendszer kiépítésének kezdete."
   },
   {
    "ev": "1456",
    "esemeny": "A nándorfehérvári győzelem Hunyadi János vezetésével."
   },
   {
    "ev": "1485",
    "esemeny": "Bécs elfoglalása Mátyás által, a királyság hatalmának csúcsa."
   },
   {
    "ev": "1486",
    "esemeny": "Mátyás törvénykönyve, a jogrend egységesítése."
   },
   {
    "ev": "1514",
    "esemeny": "A Dózsa-féle parasztháború, a jobbágyok röghöz kötése."
   }
  ],
  "szemelyek": [
   {
    "nev": "II. András",
    "szerep": "Király, akinek birtokadományai miatt 1222-ben az Aranybulla kiadására került sor."
   },
   {
    "nev": "Károly Róbert",
    "szerep": "Anjou király, gazdasági reformokkal és a tartományurak legyőzésével állította helyre a királyi hatalmat."
   },
   {
    "nev": "I. Lajos",
    "szerep": "Király, akinek 1351. évi törvényei megszilárdították a nemesi rendet és a földesúri jövedelmeket."
   },
   {
    "nev": "Hunyadi János",
    "szerep": "Kormányzó és hadvezér, a török elleni védelem szervezője, a nándorfehérvári győzelem vezére."
   },
   {
    "nev": "Hunyadi Mátyás",
    "szerep": "Központosító király 1458 és 1490 között, a Fekete Sereg és a reneszánsz udvar megteremtője."
   },
   {
    "nev": "Zsigmond király",
    "szerep": "Uralkodása alatt épült ki a déli végvárrendszer, a nikápolyi vereség a török veszély tartósságát mutatta."
   }
  ],
  "forrasok": [
   {
    "id": "6b3ad9e1-22f8-564e-8b12-858deb8e170f",
    "cim": "Az Aranybulla (1222)",
    "kerdesek": [
     "Királyi reform vagy kikényszerített serviensek kiváltsága az oklevél, és mely megfogalmazások utalnak az utóbbira?",
     "Hogyan értelmezhető az ellenállási záradék a középkori jogfelfogásban, és miben tér el a modern ellenállási jogtól?",
     "Vesd össze 1222-t 1231-gyel, milyen változások mutatják az erőviszonyok módosulását?"
    ]
   },
   {
    "id": "676fdc60-e3b8-5db1-a12f-9f1b20ce5bcc",
    "cim": "A visegrádi királytalálkozó, az 1351-es törvények, Nándorfehérvár és Mátyás törvényei",
    "kerdesek": [
     "A visegrádi források udvari nézőpontúak, milyen érdekek befolyásolják a találkozó jelentőségének megítélését?",
     "Az 1351-es törvények alapján kinek kedvezett az ősiség és a kilenced, a királynak, a nemességnek vagy a jobbágyságnak?",
     "Mátyás törvénykönyve a központosítás bizonyítéka vagy a szokásjog összefoglalása, és milyen adóforrásokkal vetnéd össze?"
    ]
   },
   {
    "id": "5f08ea29-7000-5f19-af05-fd7466b4ad2d",
    "cim": "Magna Carta (1215)",
    "kerdesek": [
     "Ki kényszerítette ki a Magna Cartát, és eredetileg milyen csoportok érdekeit védte?",
     "Vesd össze rendelkezéseit az Aranybullával és az 1351-es törvényekkel, hol hasonló és hol eltér a rendi logika?",
     "Miért óvatosan kezelendő az állítás, hogy a Magna Carta a modern demokrácia alapja?"
    ]
   }
  ],
  "ervek": [
   "Az Aranybulla a nemesség érdekérvényesítésének eredménye volt, nem királyi reform, ezért a rendi fejlődés alulról szerveződő oldalát mutatja.",
   "Az 1351. évi törvények a király és a nemesség szövetségét rögzítették, miközben a kilenced a jobbágyság terheit növelte.",
   "Mátyás központosítása a rendi kereteken belül valósult meg, mert az országgyűléseket rendszeresen összehívta és az adókat a rendekkel szavaztatta meg.",
   "A rendi állam működése a király erejétől függött, erős uralkodó alatt a központosítás, gyenge uralkodó alatt a bárói hatalom erősödött.",
   "A magyar rendi fejlődés európai folyamat része volt, a Magna Carta és az Aranybulla összevetése a közös jogi logikát és a társadalmi különbségeket is megmutatja."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért kényszerült II. András az Aranybulla kiadására?",
    "valaszvazlat": "A királyi birtokok eladományozása a serviensek és várjobbágyok helyzetét rontotta, akik fegyveresen követelték jogaik rögzítését. Az oklevél adómentességet, birtokvédelmet és törvényes eljárást biztosított számukra."
   },
   {
    "kerdes": "Kinek kedvezett az ősiség bevezetése 1351-ben?",
    "valaszvazlat": "Az ősiség a nemesi családok birtokait védte az eladástól és a széttöredezéstől, magszakadás esetén a birtok a koronára szállt. A nemességnek kedvezett, bár a birtokforgalom korlátozásával a gazdaság fejlődését is fékezte."
   },
   {
    "kerdes": "Hogyan finanszírozta Mátyás a Fekete Sereget?",
    "valaszvazlat": "A király rendkívüli adókat vetett ki, és a regálékat, köztük a bányajövedelmeket és vámokat, hatékonyan szedte be. A zsoldoshadsereg fenntartása a rendekkel való alkudozást is igényelte, mert az adókat az országgyűlés szavazta meg."
   },
   {
    "kerdes": "Mi a különbség az Aranybulla és a Magna Carta között?",
    "valaszvazlat": "Mindkét oklevél a király önkényét korlátozta, a Magna Carta elsősorban a bárók jogait védte, az Aranybulla a serviensek szélesebb rétegét is. Az Aranybulla ellenállási záradéka a nemesi önvédelem elvét fogalmazta meg."
   },
   {
    "kerdes": "Miért esett szét Mátyás központosítása a halála után?",
    "valaszvazlat": "A rendszer a király személyes képességeire és a rendkívüli adók rendszeres beszedésére épült, intézményei nem váltak függetlenné az uralkodótól. A Jagelló-korban a bárók visszaszerezték befolyásukat, és a központi hatalom meggyengült."
   }
  ],
  "hibak": [
   "Az Aranybullát királyi reformként bemutatni, holott a serviensek fegyveres mozgalma kényszerítette ki.",
   "Az ellenállási záradékot modern demokratikus jogként értelmezni, pedig rendi kiváltság volt.",
   "Az 1351. évi törvényeket a jobbágyság helyzetének javulásaként leírni, miközben a kilenced a terheket növelte.",
   "Mátyást abszolút uralkodóként bemutatni, figyelmen kívül hagyva az országgyűlések és a rendi jogok fennmaradását.",
   "A rendi államot a királyi hatalom hiányával azonosítani, pedig erős királyok éppen a rendi keretek között központosítottak."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel három fordulópontjának bemutatása és a királyi hatalom és a nemesség viszonyának kérdésként való felvetése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "Az Aranybulla, az 1351. évi törvények, a 15. századi rendi állam és Mátyás központosításának kifejtése adatokkal."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Az Aranybulla és a Magna Carta összevetése, a kikényszerítés körülményeinek és a rendi logikának az elemzésével."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A rendi fejlődés ívének összegzése, a rendi állam mint a hatalomgyakorlás keretének kiemelésével."
   }
  ]
 },
 {
  "id": "emelt-2027-13",
  "sorszam": 13,
  "egyseg": "III. Egyén, közösség, társadalom",
  "temakor": "III. Egyén, közösség, társadalom",
  "temakorKod": 3,
  "cim": "A középkor és a kora újkor kultúrája Európában és Magyarországon",
  "bontas": [
   "román építészet",
   "gótikus építészet",
   "reneszánsz építészet",
   "barokk"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be a román, a gótikus és a reneszánsz építészet legfontosabb stílusjegyeit, európai és magyar példákkal.",
   "Értelmezze, hogyan tükrözik az építészeti stílusok a kor társadalmi, vallási és gazdasági viszonyait.",
   "Jellemezze a barokk kultúrát és kapcsolatát a katolikus megújulással, valamint a protestáns művelődéssel.",
   "Mutassa be a középkori és kora újkori művelődés intézményeit, a kolostoroktól az egyetemekig és a nyomdákig."
  ],
  "reqs": [
   "2.3",
   "3.2"
  ],
  "leckek": [
   "2.3.3 A romanika és a gótika főbb stílusjegyei",
   "2.3.5 A humanizmus és a reneszánsz főbb jellemzői",
   "2.3.6 Jelentős Árpád- és Anjou-kori művészeti emlékek felismerése",
   "3.2.3 A barokk stílus jellemzői"
  ],
  "bevezetes": "A tétel a középkor és a kora újkor kultúráját vizsgálja Európában és Magyarországon, különös tekintettel az építészeti stílusokra és a barokkra. Az építészet azért alkalmas a kor bemutatására, mert a templomok, várak és paloták a hatalom, a hit és a gazdaság viszonyait is tükrözik. Feleletemben először a művelődés intézményi kereteit mutatom be, majd a román és a gótikus stílus jegyeit tárgyalom. Ezután a reneszánsz és a humanizmus újításait elemzem, végül a barokk kultúrát értékelem, amely a vallási megújulás és a fejedelmi reprezentáció eszköze volt. A stílusok bemutatásánál minden esetben a társadalmi háttérre is kitérek, mert az építészet a hatalom és a hit viszonyait is tükrözi.",
  "targyalas": [
   {
    "cim": "A középkori művelődés keretei",
    "perc": 3,
    "pontok": [
     "A középkori művelődés legfontosabb intézménye az egyház volt, amely az írásbeliséget, az oktatást és a könyvmásolást fenntartotta. A kolostorokban Szent Benedek regulája szerint ima és munka váltotta egymást, a szerzetesek kódexeket másoltak és a mezőgazdasági ismereteket is megőrizték. A püspöki székhelyeken káptalani iskolák működtek, ahol a latin nyelv és a teológia oktatása folyt. A műveltség nyelve a latin volt, a népnyelvek irodalma csak a 12. századtól erősödött meg.",
     "A 12. és 13. században egyetemek alakultak, Bolognában a jog, Párizsban a teológia, Oxfordban a természettudományok oktatása vált híressé. Az egyetemek a városi fejlődéssel és az értelmiség felemelkedésével függtek össze, hallgatóik Európa minden részéről érkeztek. A skolasztika módszere a hit és az ész összeegyeztetésére törekedett, Aquinói Szent Tamás munkássága ennek csúcspontja volt. Magyarországon az első egyetemalapítási kísérletek a 14. és 15. században történtek, a magyar diákok főként külföldi egyetemeket látogattak.",
     "A lovagi kultúra a nemesség értékrendjét fejezte ki, a lovagi tornák, az udvari költészet és a hősi énekek a bátorságot és a hűséget dicsőítették. A trubadúrköltészet és a lovagregények a világi művelődés megerősödését jelzik a 12. századtól. A városokban a polgári kultúra is fejlődött, a céhek és a városi iskolák a gyakorlati ismereteket terjesztették. A művelődés tehát nem csupán egyházi volt, a társadalom minden rétege saját kulturális formákat alakított ki.",
     "Magyarországon a kereszténység felvétele után a nyugati műveltség intézményei honosodtak meg, a bencés kolostorok, például Pannonhalma, a könyvkultúra központjai lettek. A krónikaírás Anonymus és Kézai Simon műveivel a magyar történeti tudat alapjait teremtette meg. A Halotti beszéd a 12. század végéről a magyar nyelvű írásbeliség korai emléke. A magyar művelődés a nyugati mintákat követte, de a helyi viszonyokhoz is alkalmazkodott.",
     "A kolostori scriptoriumokban a szerzetesek kódexeket másoltak, a másolás hónapokig tartott, a díszes kezdőbetűk és miniatúrák a könyvek értékét növelték. A kolostori könyvtárak a középkori műveltség kincsestárai voltak, katalógusaik a kor olvasmányait is megmutatják. A Halotti beszéd és az Ómagyar Mária-siralom a magyar nyelvű irodalom korai emlékei, a 12. és 13. századból származnak. A magyar írásbeliség tehát a latin mellett a népnyelven is fejlődött."
    ]
   },
   {
    "cim": "A román stílus Európában és Magyarországon",
    "perc": 2,
    "pontok": [
     "A román stílus a 11. és 12. században terjedt el Európában, nevét a római építészethez való hasonlóságáról kapta. Jellemzői a vastag falak, a félköríves boltívek, a kis ablakok és a tömör, várszerű megjelenés voltak. A templomok alaprajza a bazilika formáját követte, a hajókat oszlopok választották el, a kapuzatokat faragott díszítés ékesítette. A stílus a szerzetesrendek, különösen a bencések és a clunyi reform mozgalma révén terjedt.",
     "A román templomok belső tere sötét és ünnepélyes volt, a freskók a bibliai történeteket mutatták be az írástudatlan hívőknek. A kolostorok épületegyüttesei a templom mellett kerengőt, káptalantermet és gazdasági épületeket foglaltak magukba. A román szobrászat a kapuzatokon és az oszlopfőkön jelent meg, növényi és állati motívumokkal. Az építkezés a kor technikai színvonalához igazodott, a vastag falak a kőboltozat terhét viselték.",
     "Magyarországon a román stílus legszebb emlékei az Árpád-korból származnak, a jáki templom a hazai román építészet kiemelkedő alkotása. A pécsi székesegyház altemploma és a tihanyi apátság maradványai a 11. századi építkezéseket idézik. Az esztergomi királyi kápolna és a székesfehérvári bazilika a királyi reprezentációt szolgálták. A magyar román építészet a nyugati mintákat követte, de a helyi kőfaragó műhelyek sajátos formákat is kialakítottak.",
     "A román stílus társadalmi háttere a feudális rend és az egyház hatalma volt, a templomok a közösség vallási és társadalmi központjaként működtek. A kolostorok alapítása a földesúri és királyi adományokból történt, ezért az építkezés a hatalom reprezentációját is szolgálta. A 12. század második felétől a román formák fokozatosan a gótika felé fejlődtek, a csúcsív és a bordás boltozat megjelenésével. Az átmenet a technikai fejlődés és a városi építkezések megerősödésének eredménye volt.",
     "A román szobrászat a kapuzatokon és oszlopfőkön jelent meg, a jáki templom kapuzatának faragásai a hazai román művészet csúcspontját jelentik. Az Árpád-kori kőfaragó műhelyek a királyi és püspöki építkezéseken dolgoztak, mestereik a nyugati mintákat ismerték. A román templomok freskói a bibliai jeleneteket mutatták be, a képek az írástudatlan hívők oktatását is szolgálták. A román művészet tehát a hit terjesztésének eszköze volt, nem csupán díszítés."
    ]
   },
   {
    "cim": "A gótikus stílus és a városi kultúra",
    "perc": 2,
    "pontok": [
     "A gótikus stílus a 12. század közepén Franciaországban alakult ki, és a 13. és 14. században egész Európában elterjedt. Legfontosabb újításai a csúcsív, a bordás boltozat és a támpillérek voltak, amelyek a falak terhét csökkentették. Ennek köszönhetően magasabb és világosabb templomok épülhettek, nagy színes üvegablakokkal. A gótikus katedrálisok a városi polgárság és a püspökök közös alkotásai voltak, építésük évtizedekig tartott.",
     "A gótikus építészet a fény teológiáját fejezte ki, az üvegablakokon átszűrődő fény az isteni jelenlétet jelképezte. A szobrászat a kapuzatokon bibliai jeleneteket ábrázolt, a vízköpők és a díszítések a középkori képzelet világát mutatták. A gótika a világi építészetben is megjelent, a városházák, várak és polgárházak is ebben a stílusban épültek. A stílus a városfejlődéssel és a céhek megerősödésével függött össze, az építőmesterek műhelyei Európa-szerte dolgoztak.",
     "Magyarországon a gótika emlékei a 13. és 15. századból származnak, a budai Nagyboldogasszony-templom, a Mátyás-templom, a gótikus építészet jelentős alkotása. A kassai Szent Erzsébet-székesegyház és a pozsonyi Szent Márton-dóm a felvidéki városok gazdagságát mutatják. A visegrádi királyi palota és a vajdahunyadi vár a világi gótika példái. A magyar gótika a német és francia hatásokat ötvözte a helyi építőhagyománnyal.",
     "A gótikus kultúra a skolasztika és az egyetemek virágkorával esett egybe, a katedrálisok építése a közösségi összefogás példája volt. A 14. századi pestisjárvány és a háborúk az építkezéseket lassították, a késő gótika formái egyre díszesebbé váltak. A stílus a 15. század végén Itáliában a reneszánsznak adta át a helyét, Észak-Európában azonban tovább élt. A gótika öröksége a modern építészetben is felismerhető, a szerkezeti újításai a későbbi korokat is befolyásolták.",
     "A gótikus üvegfestészet a katedrálisok ablakain bibliai történeteket és szentek életét ábrázolta, a színes üveg a fényt isteni jelképpé alakította. A katedrálisok építőszervezete mesterek, kőfaragók és üvegfestők műhelyeire épült, az építkezés évtizedekig tartott. A párizsi Notre-Dame a gótika korai példája, a chartres-i székesegyház üvegablakai a kor csúcspontját jelentik. A gótikus építkezés a városi közösség összefogását igényelte, a polgárok adományai is segítették a munkát."
    ]
   },
   {
    "cim": "A reneszánsz és a humanizmus",
    "perc": 3,
    "pontok": [
     "A reneszánsz a 14. században Itáliában alakult ki, és az antik kultúra újjászületését hirdette. A humanizmus az ember méltóságát és a klasszikus műveltséget állította középpontba, Petrarca és a firenzei humanisták az ókori szövegek tanulmányozását szorgalmazták. A reneszánsz építészet a szimmetriát, az arányokat és az antik formákat, az oszloprendeket és a kupolát alkalmazta. Filippo Brunelleschi firenzei kupolája a kor mérnöki tudásának csúcspontja volt.",
     "A reneszánsz művészet a természet megfigyelésére és a perspektíva törvényeire épült, Leonardo da Vinci és Michelangelo munkássága a korszak csúcsát jelentette. A könyvnyomtatás feltalálása Gutenberg által a 15. század közepén a könyvek olcsóbbá válását és a műveltség terjedését hozta. A nyomtatás a reformáció eszméinek terjedését is segítette, mert a vitairatok és a Biblia fordításai gyorsan eljutottak az olvasókhoz. A reneszánsz kultúra a városi polgárság és a fejedelmi udvarok támogatásával fejlődött.",
     "Magyarországon a reneszánsz Mátyás király udvarában honosodott meg a 15. század második felében. A budai és visegrádi paloták olasz mesterek munkájával épültek, a Corvina könyvtár Európa egyik legjelentősebb gyűjteménye volt. Janus Pannonius humanista költészete a magyar reneszánsz irodalom csúcspontja, Vitéz János esztergomi érsek a humanista művelődés támogatója volt. A magyar reneszánsz az itáliai mintákat követte, de a királyi reprezentáció szolgálatában állt.",
     "A reneszánsz társadalmi háttere a városi polgárság felemelkedése és a fejedelmi udvarok versengése volt. A humanisták a latin és görög szövegek kritikai kiadásával a középkori hagyományt kérdőjelezték meg, Erasmus munkássága ennek példája. A reneszánsz a reformáció előkészítője is volt, mert a Biblia eredeti szövegeihez való visszatérés igényét erősítette. A stílus a 16. században egész Európában elterjedt, és a barokk előzményévé vált.",
     "A reneszánsz művészet a perspektíva törvényeit és az emberi anatómia ismeretét alkalmazta, a festmények térhatása a természet megfigyelésére épült. A humanista könyvkiadás, például Aldus Manutius velencei nyomdája, a klasszikus szövegek pontos kiadásait terjesztette. Erasmus munkássága a Biblia eredeti szövegeihez való visszatérést szorgalmazta, ami a reformációt is előkészítette. A reneszánsz kultúra tehát a tudományos gondolkodás fejlődését is segítette."
    ]
   },
   {
    "cim": "A barokk kultúra és a vallási megújulás",
    "perc": 3,
    "pontok": [
     "A barokk a 17. században alakult ki, és a katolikus megújulás, az ellenreformáció művészeti eszközévé vált. Jellemzői a mozgalmasság, a gazdag díszítés, a fény és árnyék ellentéte és a tér illúziója voltak. A barokk templomok a hívők érzelmeire hatottak, a festmények és szobrok a szentek életét drámai jelenetekben mutatták be. A jezsuita rend iskolái és templomai a barokk kultúra terjesztésének központjai voltak Európában és a missziókban is.",
     "A barokk a fejedelmi abszolutizmus reprezentációját is szolgálta, XIV. Lajos versailles-i palotája a királyi hatalom dicsőítésének példája. A barokk zene, Bach és Händel munkássága, az udvari és egyházi kultúra csúcspontját jelentette. Az irodalomban a barokk a mulandóság és a földi dicsőség hiábavalóságának témáit dolgozta fel. A stílus a 18. században a rokokó felé fejlődött, de hatása a későbbi korokban is érezhető maradt.",
     "Magyarországon a barokk a török kiűzése után, a 17. század végétől terjedt el, a katolikus megújulás és az újjáépítés korszakában. Pázmány Péter érsek jezsuita iskolákat alapított, a nagyszombati egyetem 1635-ben nyílt meg. A barokk templomok, például a budai Szent Anna-templom és az egri bazilika, a katolikus egyház újjászerveződését mutatják. A főúri kastélyok, például a fertődi Esterházy-kastély, a világi barokk reprezentáció példái.",
     "A protestáns kultúra a barokk korban sajátos formákat alakított ki, a református kollégiumok, Debrecenben és Sárospatakon, a magyar nyelvű művelődés központjai voltak. A bibliafordítások, Károli Gáspár vizsolyi Bibliája 1590-ből, a magyar irodalmi nyelv fejlődését segítették. A barokk kor művelődése tehát felekezeti megosztottságot is tükrözött, a katolikus és protestáns kultúra egymással versengve fejlődött. A 18. század végén a felvilágosodás eszméi a barokk világképet is átalakították, a Ratio Educationis 1777-ben az oktatás állami rendezését hozta.",
     "A barokk zene és színház az udvari és egyházi kultúra része volt, a jezsuita iskoladrámák Magyarországon a diákok előadásában a hit terjesztését szolgálták. A főúri mecenatúra, például az Esterházy család támogatása, a barokk építészet és zene fejlődését segítette. A barokk kastélyok kertjei és belső terei a reprezentációt szolgálták, a vendégek fogadása a hatalom bemutatásának eszköze volt. A barokk kultúra tehát a társadalmi rang és a vallási megújulás együttes kifejeződése volt."
    ]
   }
  ],
  "kovetkeztetes": "A középkor és a kora újkor kultúrája a román stílus tömör templomaitól a gótikus katedrálisok fényén át a reneszánsz antik újjászületéséig és a barokk mozgalmas díszítéséig fejlődött. Minden stílus a kor társadalmi és vallási viszonyait tükrözte, az egyház hatalmától a városi polgárság felemelkedésén át a fejedelmi reprezentációig. Magyarországon ezek a stílusok európai mintákat követtek, de helyi műhelyek és sajátos emlékek is születtek. A kultúra története így a társadalom átalakulásának is hű tükre, az épületek és könyvek a múlt megértésének forrásai. A korszak emlékei, a templomok, paloták és könyvtárak, ma is a magyar és európai kulturális örökség részei,.",
  "fogalmak": [
   {
    "fogalom": "román stílus",
    "magyarazat": "A 11. és 12. századi építészeti stílus, amelyet vastag falak, félköríves boltívek és kis ablakok jellemeznek."
   },
   {
    "fogalom": "gótikus stílus",
    "magyarazat": "A 12. században kialakult stílus, amelynek újításai a csúcsív, a bordás boltozat és a támpillérek voltak."
   },
   {
    "fogalom": "reneszánsz",
    "magyarazat": "A 14. századi Itáliában kialakult kulturális mozgalom, amely az antik kultúra újjászületését hirdette."
   },
   {
    "fogalom": "humanizmus",
    "magyarazat": "A reneszánsz szellemi irányzata, amely az ember méltóságát és a klasszikus műveltséget állította középpontba."
   },
   {
    "fogalom": "barokk",
    "magyarazat": "A 17. századi stílus, amelyet mozgalmasság, gazdag díszítés és a fény és árnyék ellentéte jellemez."
   },
   {
    "fogalom": "skolasztika",
    "magyarazat": "A középkori egyetemek módszere, amely a hit és az ész összeegyeztetésére törekedett."
   },
   {
    "fogalom": "kódex",
    "magyarazat": "Kézzel írott könyv, amelyet a kolostorokban másoltak a könyvnyomtatás feltalálása előtt."
   },
   {
    "fogalom": "Corvina",
    "magyarazat": "Mátyás király budai könyvtára, amely Európa egyik legjelentősebb reneszánsz gyűjteménye volt."
   },
   {
    "fogalom": "ellenreformáció",
    "magyarazat": "A katolikus egyház megújulási mozgalma a 16. és 17. században, amely a protestantizmus visszaszorítására törekedett."
   },
   {
    "fogalom": "Ratio Educationis",
    "magyarazat": "Mária Terézia 1777-ben kiadott rendelete, amely az oktatás állami rendezését valósította meg."
   }
  ],
  "evszamok": [
   {
    "ev": "529 körül",
    "esemeny": "Szent Benedek regulájának keletkezése, a nyugati szerzetesség rendjének alapja."
   },
   {
    "ev": "1088 körül",
    "esemeny": "A bolognai egyetem alapítása, az európai egyetemi oktatás kezdete."
   },
   {
    "ev": "1144",
    "esemeny": "A saint-denis-i apátság újjáépítése, a gótikus építészet kezdete."
   },
   {
    "ev": "1436",
    "esemeny": "Brunelleschi firenzei kupolájának befejezése, a reneszánsz mérnöki tudás csúcsa."
   },
   {
    "ev": "1455 körül",
    "esemeny": "Gutenberg Bibliájának nyomtatása, a könyvnyomtatás elterjedésének kezdete."
   },
   {
    "ev": "1517",
    "esemeny": "Luther 95 tétele, a reformáció kezdete, amely a kultúrát is átalakította."
   },
   {
    "ev": "1590",
    "esemeny": "Károli Gáspár vizsolyi Bibliájának megjelenése."
   },
   {
    "ev": "1635",
    "esemeny": "A nagyszombati egyetem alapítása Pázmány Péter által."
   },
   {
    "ev": "1682",
    "esemeny": "XIV. Lajos versailles-i palotája udvarának áthelyezése, a barokk reprezentáció csúcsa."
   },
   {
    "ev": "1777",
    "esemeny": "A Ratio Educationis kiadása, az oktatás állami rendezése."
   }
  ],
  "szemelyek": [
   {
    "nev": "Szent Benedek",
    "szerep": "A nyugati szerzetesség regulájának alkotója, a kolostori művelődés megteremtője."
   },
   {
    "nev": "Aquinói Szent Tamás",
    "szerep": "A skolasztika legnagyobb alakja, aki a hit és az ész összeegyeztetésére törekedett."
   },
   {
    "nev": "Filippo Brunelleschi",
    "szerep": "Firenzei építész, a reneszánsz kupola és a perspektíva mestere."
   },
   {
    "nev": "Leonardo da Vinci",
    "szerep": "Reneszánsz művész és tudós, a természet megfigyelésének és a művészetnek az egyesítője."
   },
   {
    "nev": "Hunyadi Mátyás",
    "szerep": "Király, akinek budai udvara és Corvina könyvtára a magyar reneszánsz központja volt."
   },
   {
    "nev": "Janus Pannonius",
    "szerep": "Humanista költő, a magyar reneszánsz irodalom kiemelkedő alakja."
   },
   {
    "nev": "Pázmány Péter",
    "szerep": "Esztergomi érsek, a magyar katolikus megújulás vezetője, a nagyszombati egyetem alapítója."
   }
  ],
  "forrasok": [
   {
    "id": "55ab7856-30d3-5522-87a0-79a3e71b6945",
    "cim": "Szent Benedek regulája, egyetemalapítások, építészeti stílusok, az 1054-es szakadás",
    "kerdesek": [
     "Milyen közösségi életet ír elő Benedek regulája, és hogyan hatott ez a kolostori művelődésre?",
     "Hogyan mutatják az egyetemalapítások és az építészeti stílusok az egyház kulturális szerepének változását?",
     "Milyen forráskritikai szempontokkal kell kezelni az 1054-es szakadásról szóló későbbi beszámolókat?"
    ]
   },
   {
    "id": "fbe470ec-0787-54bb-ad00-ff3df3de0213",
    "cim": "Luther Márton 95 tétele (1517)",
    "kerdesek": [
     "A tételek latin teológiai vitairatnak készültek, hogyan változtatta a nyomtatás és a német fordítás a hatásukat és közönségüket?",
     "A szöveg alapján Luther a búcsú mely elemeit bírálta, a teológiai alapot, a pénzügyi gyakorlatot vagy a pápai hatalmat?",
     "A 95 tétel a reformáció programja volt, vagy a későbbi értelmezés vetíti vissza a teljes szakítás szándékát?"
    ]
   },
   {
    "id": "30f1ce33-3872-5b31-bbcd-d56773e9b7f2",
    "cim": "A Pragmatica Sanctio (1723), az úrbéri rendelet (1767) és a Ratio Educationis (1777)",
    "kerdesek": [
     "Ki a Ratio Educationis kibocsátója, és milyen politikai érdek indokolja az oktatás állami rendezését?",
     "A rendelet mennyiben szolgálja az állam hatalmát, és mennyiben a tanulók művelődését, hol látszik a kettősség?",
     "Hogyan viszonyul a Ratio Educationis a barokk kori egyházi oktatáshoz, és milyen változást hozott a művelődésben?"
    ]
   }
  ],
  "ervek": [
   "Az építészeti stílusok nem csupán esztétikai kérdések, hanem a hatalom, a hit és a gazdaság viszonyainak is tükrei.",
   "A gótikus katedrálisok építése a városi polgárság és az egyház együttműködését mutatja, ezért a stílus társadalmi háttere is fontos.",
   "A reneszánsz humanizmus a reformáció előkészítője volt, mert a Biblia eredeti szövegeihez való visszatérést szorgalmazta.",
   "A barokk egyszerre szolgált vallási és politikai célokat, a katolikus megújulás és a fejedelmi reprezentáció eszközeként.",
   "A magyar kultúra az európai mintákat követte, de a helyi emlékek, például a jáki templom és a Corvina, önálló értékeket is képviselnek."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miben különbözik a román és a gótikus templom szerkezete?",
    "valaszvazlat": "A román templom vastag falai és félköríves boltívei kis ablakokat engedtek, ezért a belső tér sötét volt. A gótika csúcsíve, bordás boltozata és támpillérei a fal terhét csökkentették, így magasabb és világosabb tér épülhetett nagy üvegablakokkal."
   },
   {
    "kerdes": "Miért tekinthető a könyvnyomtatás kulturális fordulópontnak?",
    "valaszvazlat": "Gutenberg eljárása a könyveket olcsóbbá és gyorsabban terjeszthetővé tette, a műveltség az egyházi és udvari körökön túl is elérhetővé vált. A nyomtatás a reformáció és a tudományos ismeretek terjedését is felgyorsította."
   },
   {
    "kerdes": "Hogyan kapcsolódott a barokk a katolikus megújuláshoz?",
    "valaszvazlat": "A barokk templomok és művészet a hívők érzelmeire hatottak, a szentek életét drámai jelenetekben mutatták be. A jezsuiták iskolái és templomai a katolikus hit terjesztésének eszközei voltak a protestantizmussal szemben."
   },
   {
    "kerdes": "Milyen magyar reneszánsz emlékeket ismer?",
    "valaszvazlat": "Mátyás budai és visegrádi palotái olasz mesterek munkái voltak, a Corvina könyvtár Európa-szerte híres volt. Janus Pannonius költészete és Vitéz János humanista köre a magyar reneszánsz szellemi életét képviselte."
   },
   {
    "kerdes": "Miben különbözött a protestáns és a katolikus művelődés a barokk korban?",
    "valaszvazlat": "A katolikus megújulás jezsuita iskolákra és barokk templomokra épült, a latin nyelvű oktatást erősítette. A protestáns kollégiumok a magyar nyelvű művelődést és a bibliaolvasást szorgalmazták, Károli Bibliája a magyar irodalmi nyelv alapja lett."
   }
  ],
  "hibak": [
   "A stílusjegyeket felsorolni a társadalmi és vallási háttér bemutatása nélkül.",
   "A reneszánszot csupán művészeti stílusként kezelni, figyelmen kívül hagyva a humanizmus szellemi mozgalmát.",
   "A barokkot kizárólag díszítésként leírni, pedig a katolikus megújulás és a fejedelmi reprezentáció eszköze is volt.",
   "A magyar emlékeket az európai példáktól elszigetelten bemutatni, a minták és a helyi sajátosságok összevetése nélkül.",
   "A középkori művelődést kizárólag egyházi jelenségként tárgyalni, a lovagi és polgári kultúra említése nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, az építészet mint történelmi forrás bemutatása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A művelődés kereteinek, a román, gótikus, reneszánsz és barokk stílusnak a kifejtése európai és magyar példákkal."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Benedek regulájának és Luther tételeinek értelmezése, a művelődésre gyakorolt hatásuk vizsgálatával."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A stílusok fejlődésének összegzése, a kultúra és a társadalom kapcsolatának kiemelésével."
   }
  ]
 },
 {
  "id": "emelt-2027-14",
  "sorszam": 14,
  "egyseg": "III. Egyén, közösség, társadalom",
  "temakor": "III. Egyén, közösség, társadalom",
  "temakorKod": 3,
  "cim": "Rendi és abszolutista törekvések Magyarországon, a magyar rendek és a Habsburg udvar konfliktusai és együttműködése a 17–18. században",
  "bontas": [
   "rendi törekvések Magyarországon",
   "abszolutista törekvések Magyarországon",
   "a magyar rendek és a Habsburg udvar konfliktusai",
   "a magyar rendek és a Habsburg udvar együttműködése"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be a magyar rendek és a Habsburg udvar konfliktusainak okait és fő állomásait a 17. században, Bocskaitól Thökölyig.",
   "Értelmezze a Rákóczi-szabadságharc céljait és a szatmári béke jelentőségét a rendi alkotmányosság szempontjából.",
   "Jellemezze a 18. századi együttműködést, a Pragmatica Sanctio és az országgyűlések szerepét a Habsburg Monarchiában.",
   "Értékelje Mária Terézia és II. József felvilágosult abszolutizmusát, bemutatva a rendi ellenállás okait és az 1790-es fordulatot."
  ],
  "reqs": [
   "3.4",
   "3.5",
   "3.6"
  ],
  "leckek": [
   "3.4.1 Erdély sajátos etnikai és vallási helyzete",
   "3.5.1 A Rákóczi-szabadságharc fordulópontjai és a szatmári béke",
   "3.6.1 A francia abszolutizmus XIV. Lajos korában",
   "3.6.4 Mária Terézia és II. József reformjai"
  ],
  "bevezetes": "A tétel a magyar rendek és a Habsburg udvar viszonyát vizsgálja a 17. és 18. században, a konfliktusok és az együttműködés váltakozásában. A központi kérdés az, hogyan ütközött a rendi alkotmányosság a Habsburgok központosító és abszolutista törekvéseivel, és hogyan születtek mégis kompromisszumok. Feleletemben először a 17. századi rendi küzdelmeket mutatom be Bocskaitól Thökölyig, majd a Rákóczi-szabadságharcot és a szatmári békét elemzem. Ezután a 18. századi együttműködést tárgyalom, végül a felvilágosult abszolutizmus reformjait és a rendi ellenállást értékelem. A források közül a bécsi béke és a Pragmatica Sanctio szövegeit használom, mert ezek a konfliktus és az együttműködés jogi rögzítését mutatják meg.",
  "targyalas": [
   {
    "cim": "Rendi küzdelmek a 17. század elején, Bocskai és a bécsi béke",
    "perc": 2,
    "pontok": [
     "A 17. század elején Magyarország három részre szakadt állapotban élt, a királyi Magyarország Habsburg uralom alatt állt, Erdély külön fejedelemség volt, a hódoltságot a törökök tartották megszállva. A Habsburg udvar a királyi Magyarországon központosításra törekedett, a rendek kiváltságait korlátozni igyekezett, és a katolikus megújulást is támogatta. A protestáns rendek vallásszabadságukat féltették, a nemesség pedig az adóztatás és a német zsoldosok jelenléte ellen tiltakozott. A feszültség 1604-ben Bocskai István felkelésében robbant ki.",
     "Bocskai erdélyi fejedelemként a hajdúk támogatásával sikeres hadjáratot vezetett a Habsburgok ellen, és a királyi Magyarország nagy részét elfoglalta. A hajdúk katonai szolgálatukért letelepedési jogot és kiváltságokat kaptak, Bocskai 1605-ben a hajdúvárosokat alapította meg. A felkelés célja a rendi jogok és a vallásszabadság védelme volt, nem a Habsburgoktól való teljes elszakadás. A török támogatás Bocskai helyzetét erősítette, de a Porta céljai a magyar rendekétől eltértek.",
     "Az 1606-os bécsi béke a rendek győzelmét rögzítette, a vallásszabadságot a nemesek és a városok számára biztosította, a nádori tisztség betöltését is előírta. A béke a rendi alkotmányosság megerősítését jelentette, a Habsburg udvar kénytelen volt elismerni a magyar rendek jogait. Ugyanebben az évben a zsitvatoroki béke a törökökkel is rendezte a viszonyt, a tizenöt éves háború lezárult. A bécsi béke a 17. századi rendi küzdelmek mintájává vált, amelyre a későbbi felkelések is hivatkoztak.",
     "A bécsi béke utáni évtizedekben a Habsburg udvar a katolikus megújulást támogatta, Pázmány Péter érsek jezsuita iskolákkal erősítette a katolikus egyházat. Erdély fejedelmei, Bethlen Gábor és I. Rákóczi György, a protestáns rendek védelmében hadjáratokat vezettek a Habsburgok ellen. A linzi béke 1645-ben a vallásszabadságot a jobbágyokra is kiterjesztette, ami a rendi küzdelmek eredménye volt. A konfliktusok tehát nem csupán politikaiak voltak, a vallási megosztottság is mélyítette őket.",
     "A hajdúvárosok Bocskai adományából keletkeztek, lakóik katonai szolgálatért cserébe kollektív nemesi kiváltságokat kaptak. A korponai országgyűlés 1605-ben Bocskait Magyarország fejedelmévé választotta, ami a rendek egységét mutatta. Bocskai végrendelete Erdély önállóságának védelmét hagyta utódaira, a fejedelemség szerepét a magyar államiság megőrzésében látta. A hajdúk letelepítése a társadalom szerkezetét is átalakította, a katonai réteg a rendi társadalom részévé vált."
    ]
   },
   {
    "cim": "Abszolutista kísérletek és rendi ellenállás a 17. század második felében",
    "perc": 3,
    "pontok": [
     "A vasvári béke 1664-ben a törökökkel kötött megállapodásként a magyar rendek csalódását váltotta ki, mert a Habsburgok a győzelmek ellenére is békét kötöttek. A rendek úgy érezték, Bécs a törökkel való egyezkedést fontosabbnak tartja Magyarország felszabadításánál. A Wesselényi-féle összeesküvés 1666 és 1671 között a főurak szervezkedése volt a Habsburg uralom ellen, amelyben Zrínyi Péter és Frangepán Ferenc is részt vett. Az összeesküvés leleplezése után az udvar kivégzésekkel és birtokelkobzásokkal válaszolt.",
     "Az 1670-es években a Habsburg udvar abszolutista kormányzást vezetett be Magyarországon, az országgyűlést nem hívták össze, a nádori tisztséget nem töltötték be. A protestáns lelkészek üldözése és a gályarabok sorsa a vallási elnyomás jelképévé vált, a rendek ellenállása bujdosó mozgalommá alakult. Thököly Imre a bujdosók élén 1678-tól sikeres hadjáratokat vezetett, és Felső-Magyarország nagy részét elfoglalta. A török szövetség Thökölyt fejedelemmé tette, de a Porta céljai a magyar függetlenséggel szemben álltak.",
     "Bécs ostroma 1683-ban a törökök vereségével zárult, a felszabadító háború a Habsburgok és szövetségeseik győzelmét hozta. Buda 1686-os visszafoglalása és a karlócai béke 1699-ben Magyarország nagy részét felszabadította a török uralom alól. A felszabadulás azonban újabb konfliktust hozott, mert az udvar Magyarországot meghódított tartományként kezelte, és az Újszerzeményi Bizottság a birtokviszonyokat is felülvizsgálta. A rendek a felszabadításért cserébe jogaik elismerését várták, az udvar viszont központosításra törekedett.",
     "A 17. századi konfliktusok közös vonása volt, hogy a rendek a rendi alkotmányosság és a vallásszabadság védelmében léptek fel, az udvar pedig a Monarchia egységesítésére törekedett. A török veszély mindkét felet együttműködésre kényszerítette volna, a bizalmatlanság azonban ezt megnehezítette. Erdély szerepe kulcsfontosságú volt, mert a fejedelemség a rendi ellenállás hátországát adta. A század végére a török kiűzése megváltoztatta a helyzetet, Erdély Habsburg uralom alá került, és a rendi küzdelmek új szakasza kezdődött.",
     "A pozsonyi vésztörvényszék 1674-ben protestáns lelkészeket ítélt el, a gályarabok sorsa az európai protestáns közvéleményt is felháborította. A lelkészeket nápolyi gályákra hurcolták, kiszabadításuk holland közbenjárásra történt meg. Thököly udvara a bujdosó nemesség központja volt, a fejedelem a török szövetség ellenére a magyar rendi jogok védelmét hirdette. A vallási üldözés emléke a protestáns rendek Habsburgokkal szembeni bizalmatlanságát évszázadokra megalapozta."
    ]
   },
   {
    "cim": "A Rákóczi-szabadságharc és a szatmári béke",
    "perc": 3,
    "pontok": [
     "A Rákóczi-szabadságharc 1703-ban tört ki, okai között a Habsburg abszolutista kormányzás, a súlyos adók és a jobbágyság terhei szerepeltek. II. Rákóczi Ferenc erdélyi fejedelemként a rendi jogok helyreállítását és Magyarország függetlenségét tűzte ki célul. A felkelés társadalmi bázisa széles volt, a nemesség, a hajdúk, a városok és a jobbágyok is támogatták, a kuruc seregek az ország nagy részét elfoglalták. Az 1705-ös szécsényi országgyűlés a konföderációt hozta létre, Rákóczit vezérlő fejedelemmé választották.",
     "Az 1707-es ónodi országgyűlés kimondta a Habsburg-ház trónfosztását, ami a szabadságharc legmerészebb politikai lépése volt. A döntés a rendek egységét mutatta, ugyanakkor a nemzetközi támogatás megszerzését is nehezítette, mert a európai hatalmak a Habsburgok ellen nem akartak végleges szakítást. A kuruc állam pénzügyi és katonai nehézségekkel küzdött, a rézpénz értékvesztése és a pestisjárvány a hadsereget is gyengítette. A trencséni vereség 1708-ban a szabadságharc fordulópontja volt, a császári csapatok fokozatosan visszaszorították a kurucokat.",
     "A szatmári béke 1711-ben Károlyi Sándor és Pálffy János megállapodásával zárta le a szabadságharcot. A béke a rendeknek amnesztiát és birtokaik megtartását biztosította, a vallásszabadságot is elismerte, Rákóczi azonban száműzetésbe kényszerült. A béke a rendi alkotmányosság fennmaradását jelentette, Magyarország nem vált a Monarchia tartományává, hanem különálló királyság maradt. A kompromisszum mindkét fél számára elfogadható volt, az udvar a rendek hűségét, a rendek jogaik védelmét kapták meg.",
     "A szatmári béke utáni évtizedekben a rendek és az udvar együttműködése új alapokra helyeződött. Az országgyűlések rendszeresen üléseztek, a nádori tisztséget betöltötték, a rendi jogokat törvények rögzítették. Az 1723-as Pragmatica Sanctio a nőági öröklést biztosította, Magyarország különállását és rendi alkotmányát is megerősítette. A béke tehát nem a rendi küzdelmek végét jelentette, hanem azt a keretet teremtette meg, amelyben a konfliktusok tárgyalásos úton rendeződhettek.",
     "A kuruc állam gazdasága a rézpénz kibocsátására épült, a pénz értékvesztése azonban a hadsereg ellátását is nehezítette. Az 1708-as törvény a katonáskodó jobbágyoknak szabadságot ígért, ami a jobbágyság támogatását igyekezett biztosítani. A szabadságharc társadalmi ígéretei a nemesség egy részét elidegenítették, mert a jobbágyi terhek enyhítése az ő jövedelmeiket érintette. A kuruc állam belső ellentétei a katonai vereségekkel együtt a szabadságharc kudarcához vezettek."
    ]
   },
   {
    "cim": "Együttműködés a 18. században",
    "perc": 2,
    "pontok": [
     "A 18. század első felében Magyarország újjáépítése zajlott, a török háborúk pusztításai után a népesség betelepítésekkel növekedett. A Habsburg udvar a Monarchia megerősítésére törekedett, Magyarország katonai és gazdasági erőforrásaira is számított. A rendek a Pragmatica Sanctio elfogadásával a Habsburgok öröklését biztosították, cserébe alkotmányos jogaikat erősítették meg. Az 1741-es országgyűlésen a rendek Mária Teréziának katonai segítséget ajánlottak fel az örökösödési háborúban, a vitam et sanguinem jelenet a rendi hűség jelképévé vált.",
     "Az országgyűlések a 18. században az adók megszavazásának és a sérelmek előterjesztésének fórumai voltak. A rendek a nemesi adómentességet védték, az udvar viszont a hadsereg fenntartásához rendszeres bevételt igényelt. A vármegyék a nemesség önkormányzatának központjai voltak, a megyei gyűlések a rendi politika színterét adták. Az együttműködés tehát nem jelentett konfliktusmentességet, hanem a rendi keretek közötti alkudozást, amelyben mindkét fél érdekei érvényesültek.",
     "A katolikus egyház helyzete a 18. században megerősödött, a barokk templomok és iskolák az újjáépítést mutatták. A protestánsok jogait az 1731-es Carolina Resolutio korlátozta, vallásszabadságuk a magánéletre szorult. A rendek vallási megosztottsága a politikát is befolyásolta, a katolikus főurak az udvarral, a protestáns köznemesek gyakran az ellenzékkel tartottak. A felekezeti kérdés a felvilágosult abszolutizmus türelmi rendeletével került új megvilágításba.",
     "Magyarország helyzete a Habsburg Monarchiában különleges volt, mert saját országgyűléssel, törvényekkel és közigazgatással rendelkezett. A királyi helytartótanács és a magyar kancellária a kormányzás intézményei voltak, de a legfontosabb döntések Bécsben születtek. A rendek a különállást védték, az udvar a Monarchia egységesítésére törekedett, ezért a feszültség állandó maradt. Az együttműködés alapja a kölcsönös érdek volt, az udvarnak a magyar katonákra és adókra, a rendeknek a jogaik védelmére volt szükségük.",
     "A betelepítések során német, szlovák és szerb telepesek érkeztek az elnéptelenedett területekre, a mezőgazdaság újjáépítése a földesúri és állami telepítéseken alapult. A nemesi adómentesség kérdése az országgyűlések állandó vitatémája volt, az udvar a nemesség megadóztatására törekedett. A rendek a kiváltságot a katonai szolgálattal indokolták, bár a nemesség tényleges hadviselése a 18. században már korlátozott volt. Az adómentesség vitája a reformkor egyik központi kérdésévé vált."
    ]
   },
   {
    "cim": "Felvilágosult abszolutizmus és rendi ellenállás",
    "perc": 3,
    "pontok": [
     "Mária Terézia uralkodása alatt a Monarchia modernizálása a rendi keretek között valósult meg, a pénzügyi és katonai reformok a Poroszországgal való verseny miatt váltak szükségessé. Az 1767-es úrbéri rendelet a jobbágyok terheit szabályozta, a földesúri visszaéléseket korlátozta, és a jobbágytelkek nagyságát is rögzítette. A rendelet az állam bevételét is szolgálta, mert a jobbágy adóalapját védte a földesúri túlkapásoktól. A Ratio Educationis 1777-ben az oktatás állami rendezését hozta, az iskolák fenntartását is szabályozta.",
     "II. József 1780-tól rendeletekkel kormányzott, az országgyűlést nem hívta össze, és a Monarchia egységesítésére törekedett. A türelmi rendelet 1781-ben a protestánsoknak és ortodoxoknak polgári jogokat adott, a jobbágyrendelet a költözési tilalmat enyhítette. A német hivatali nyelv bevezetése és az adóösszeírás a nemesi kiváltságokat sértette, a vármegyei önkormányzat korlátozása a rendi ellenállást váltotta ki. A reformok felvilágosult célokat szolgáltak, de módszereik a rendi alkotmányosságot megkerülték.",
     "A rendi ellenállás 1789 és 1790 fordulóján nyílt formát öltött, a vármegyék megtagadták a rendeletek végrehajtását, és az országgyűlés összehívását követelték. II. József halála előtt rendeletei nagy részét visszavonta, II. Lipót pedig az országgyűlésen a rendi alkotmányt erősítette meg. Az 1790 és 1791-es országgyűlés törvényei a rendi jogokat rögzítették, és a magyar nyelvet is a közigazgatásban erősítették. A fordulat a rendek győzelmét jelentette, de a reformok egy része, például a türelmi rendelet eredményei, fennmaradt.",
     "A felvilágosult abszolutizmus mérlege kettős, mert modernizációs reformokat hozott, ugyanakkor a rendi alkotmányossággal való ütközése a reformok elfogadottságát csökkentette. A magyar rendek ellenállása nem csupán a kiváltságok védelme volt, hanem az alkotmányos kormányzás igényét is kifejezte. A 18. század végére a rendi politika új eszmékkel, a felvilágosodás gondolataival is találkozott, ami a reformkor előkészítője lett. A konfliktus és együttműködés váltakozása tehát a magyar politikai fejlődés állandó vonása maradt.",
     "II. József egyházi reformjai a szerzetesrendek egy részének feloszlatását és a papképzés állami ellenőrzését hozták, ami a katolikus egyház ellenállását is kiváltotta. Az 1784 és 1787 közötti népszámlálás a Monarchia népességének felmérését szolgálta, a nemesség az összeírást az adóztatás előkészítéseként értelmezte. A jozefinizmus öröksége kettős volt, reformjai egy része fennmaradt, módszerei azonban a rendi alkotmányosság megerősödését eredményezték. A felvilágosult abszolutizmus tanulsága a reformkor nemzedékét is befolyásolta."
    ]
   }
  ],
  "kovetkeztetes": "A magyar rendek és a Habsburg udvar viszonya a 17. és 18. században a konfliktus és az együttműködés váltakozásában alakult. A rendi felkelések a jogok és a vallásszabadság védelmében születtek, a békék pedig kompromisszumokat rögzítettek. A szatmári béke és a Pragmatica Sanctio a rendi alkotmányosság fennmaradását biztosította a Monarchia keretein belül. A felvilágosult abszolutizmus reformjai a modernizációt szolgálták, de a rendi ellenállás megmutatta, hogy tartós változás csak az alkotmányos keretek tiszteletével lehetséges. A rendi alkotmányosság és a reformtörekvések ütközése a 19. századi reformkorban folytatódott, ezért a tétel a modern magyar politika előzményeit is megmutatja.",
  "fogalmak": [
   {
    "fogalom": "rendi alkotmányosság",
    "magyarazat": "A kormányzás rendje, amelyben a király a rendek országgyűlésének beleegyezésével adóztat és törvénykezik."
   },
   {
    "fogalom": "abszolutizmus",
    "magyarazat": "Az uralkodó korlátlan hatalmára épülő kormányzás, amely a rendi képviseletet háttérbe szorítja."
   },
   {
    "fogalom": "felvilágosult abszolutizmus",
    "magyarazat": "A 18. századi uralkodók kormányzása, amely felvilágosult reformokat valósított meg rendeleti úton."
   },
   {
    "fogalom": "hajdú",
    "magyarazat": "Katonai szolgálatért kiváltságokat és letelepedési jogot kapott fegyveres réteg tagja."
   },
   {
    "fogalom": "konföderáció",
    "magyarazat": "A rendek szövetsége a Rákóczi-szabadságharc idején, amely a közös kormányzást szervezte."
   },
   {
    "fogalom": "Pragmatica Sanctio",
    "magyarazat": "Az 1723-ban törvénybe iktatott rendelkezés, amely a Habsburgok nőági öröklését és Magyarország különállását rögzítette."
   },
   {
    "fogalom": "úrbéri rendelet",
    "magyarazat": "Mária Terézia 1767-es rendelete, amely a jobbágyok terheit és telkeik nagyságát szabályozta."
   },
   {
    "fogalom": "türelmi rendelet",
    "magyarazat": "II. József 1781-es rendelete, amely a protestánsoknak és ortodoxoknak polgári jogokat adott."
   },
   {
    "fogalom": "Ratio Educationis",
    "magyarazat": "Az 1777-ben kiadott rendelet, amely az oktatás állami rendezését valósította meg."
   },
   {
    "fogalom": "vármegye",
    "magyarazat": "A nemesség önkormányzatának egysége, amelynek gyűlésein a rendi politika szerveződött."
   }
  ],
  "evszamok": [
   {
    "ev": "1606",
    "esemeny": "A bécsi béke Bocskai és a Habsburgok között, a vallásszabadság és a rendi jogok rögzítése."
   },
   {
    "ev": "1645",
    "esemeny": "A linzi béke, a vallásszabadság kiterjesztése a jobbágyokra is."
   },
   {
    "ev": "1664",
    "esemeny": "A vasvári béke a törökökkel, a rendi elégedetlenség fokozódása."
   },
   {
    "ev": "1686",
    "esemeny": "Buda visszafoglalása, a felszabadító háború fordulópontja."
   },
   {
    "ev": "1699",
    "esemeny": "A karlócai béke, Magyarország nagy részének felszabadulása a török uralom alól."
   },
   {
    "ev": "1703",
    "esemeny": "A Rákóczi-szabadságharc kitörése."
   },
   {
    "ev": "1707",
    "esemeny": "Az ónodi országgyűlés kimondja a Habsburg-ház trónfosztását."
   },
   {
    "ev": "1711",
    "esemeny": "A szatmári béke, a szabadságharc lezárása kompromisszummal."
   },
   {
    "ev": "1723",
    "esemeny": "A Pragmatica Sanctio törvénybe iktatása."
   },
   {
    "ev": "1767",
    "esemeny": "Mária Terézia úrbéri rendelete a jobbágyok terheiről."
   },
   {
    "ev": "1781",
    "esemeny": "II. József türelmi rendelete a protestánsok és ortodoxok jogairól."
   },
   {
    "ev": "1790–1791",
    "esemeny": "Az országgyűlés megerősíti a rendi alkotmányt II. József rendeletei után."
   }
  ],
  "szemelyek": [
   {
    "nev": "Bocskai István",
    "szerep": "Erdélyi fejedelem, felkelése az 1606-os bécsi békével és a hajdúk letelepítésével zárult."
   },
   {
    "nev": "Bethlen Gábor",
    "szerep": "Erdélyi fejedelem, a protestáns rendek védelmében hadjáratokat vezetett a Habsburgok ellen."
   },
   {
    "nev": "Thököly Imre",
    "szerep": "A bujdosók vezére, Felső-Magyarország fejedelme a török szövetségben."
   },
   {
    "nev": "II. Rákóczi Ferenc",
    "szerep": "Erdélyi fejedelem, a szabadságharc vezérlő fejedelme 1703 és 1711 között."
   },
   {
    "nev": "Mária Terézia",
    "szerep": "Habsburg uralkodó, pénzügyi, katonai, úrbéri és oktatási reformokkal modernizálta a Monarchiát."
   },
   {
    "nev": "II. József",
    "szerep": "Császár, aki rendeletekkel próbálta egységesíteni és felvilágosult szellemben átalakítani a birodalmat."
   },
   {
    "nev": "Pázmány Péter",
    "szerep": "Esztergomi érsek, a magyar katolikus megújulás vezetője, jezsuita iskolák alapítója."
   }
  ],
  "forrasok": [
   {
    "id": "55d98c16-4d6c-5b4f-ab39-8c7a0a71909e",
    "cim": "Az 1568-as tordai határozat és az 1606-os bécsi béke",
    "kerdesek": [
     "A tordai szöveg alapján kikre vonatkozott a vallásszabadság, és mely felekezetek maradtak ki belőle?",
     "Miben különbözik a bécsi béke vallási rendelkezése a tordaitól, és ki, milyen politikai helyzetben kényszerítette ki?",
     "A két forrás együtt hogyan mutatja Erdély és a királyi Magyarország eltérő felekezeti fejlődését?"
    ]
   },
   {
    "id": "f77ae7d1-e8fa-5ad0-9841-b136cf012986",
    "cim": "Brodarics beszámolója Mohácsról és Tinódi éneke Eger viadaláról",
    "kerdesek": [
     "Brodarics kancellárként és szemtanúként írt, hogyan befolyásolja udvari szerepe a mohácsi vereség okainak bemutatását?",
     "Tinódi éneke irodalom és tudósítás egyszerre, hol számolj hősi túlzással, és hol támasztják alá katonai források?",
     "A két forrás együtt milyen képet ad arról a helyzetről, amelyből a 17. századi rendi küzdelmek kiindultak?"
    ]
   },
   {
    "id": "30f1ce33-3872-5b31-bbcd-d56773e9b7f2",
    "cim": "A Pragmatica Sanctio (1723), az úrbéri rendelet (1767) és a Ratio Educationis (1777)",
    "kerdesek": [
     "Ki a kibocsátója a három dokumentumnak, és milyen politikai érdek indokolja megszületésüket?",
     "A szövegek mennyiben szolgálják az állam bevételét és hatalmát, és mennyiben a jobbágy vagy a tanuló védelmét?",
     "Vesd össze az úrbéri rendelet szándékát a későbbi jobbágykövetelésekkel, miért nem szüntette meg a rendelet a társadalmi feszültséget?"
    ]
   }
  ],
  "ervek": [
   "A rendi felkelések nem a Habsburgok elleni nemzeti háborúk voltak csupán, hanem a rendi jogok és a vallásszabadság védelmében indult mozgalmak.",
   "A szatmári béke kompromisszuma azért volt tartós, mert mindkét fél érdekeit szolgálta, az udvar a hűséget, a rendek jogaik védelmét kapták meg.",
   "A Pragmatica Sanctio egyszerre biztosította a Habsburgok öröklését és Magyarország különállását, ezért az együttműködés alapja lett.",
   "II. József reformjai tartalmukban felvilágosultak voltak, módszereik azonban a rendi alkotmányosságot megkerülték, ezért ellenállást váltottak ki.",
   "A rendi ellenállás nem csupán kiváltságvédelem volt, hanem az alkotmányos kormányzás igényét is kifejezte, amely a reformkor előzménye lett."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért tört ki Bocskai felkelése 1604-ben?",
    "valaszvazlat": "A Habsburg udvar központosító törekvései és a protestánsok vallásszabadságának korlátozása a rendeket ellenállásra késztette. Bocskai a hajdúk támogatásával a rendi jogok védelmében indított hadjáratot, amely az 1606-os bécsi békével zárult."
   },
   {
    "kerdes": "Miben különbözött a szatmári béke a korábbi rendi békéktől?",
    "valaszvazlat": "A szatmári béke nem csupán vallási és rendi jogokat rögzített, hanem a szabadságharc utáni rendezés alapja lett. Amnesztiát és birtokvédelmet biztosított, és a rendi alkotmányosság fennmaradását garantálta a Monarchia keretein belül."
   },
   {
    "kerdes": "Hogyan szolgálta a Pragmatica Sanctio a rendek érdekeit?",
    "valaszvazlat": "A rendek a nőági öröklés elfogadásával a Habsburgok folytonosságát biztosították, cserébe Magyarország különállását és rendi alkotmányát erősítették meg. A megállapodás az együttműködés jogi alapja lett a 18. században."
   },
   {
    "kerdes": "Miért váltott ki ellenállást II. József német nyelvrendelete?",
    "valaszvazlat": "A német hivatali nyelv a magyar rendi önkormányzatot és a vármegyék működését sértette, a nemesség a rendeletet a különállás elleni támadásként értelmezte. A nyelv kérdése az alkotmányos jogok védelmével kapcsolódott össze."
   },
   {
    "kerdes": "Miben különbözött Mária Terézia és II. József kormányzása?",
    "valaszvazlat": "Mária Terézia a rendi keretek között reformált, az országgyűléseket összehívta, és a rendekkel alkudozott. II. József rendeletekkel kormányzott országgyűlés nélkül, ezért reformjai a rendi ellenállásba ütköztek."
   }
  ],
  "hibak": [
   "A rendi felkeléseket modern nemzeti függetlenségi háborúként bemutatni, figyelmen kívül hagyva a rendi jogok és a vallásszabadság szerepét.",
   "A szatmári békét vereségként leírni, pedig a rendi alkotmányosság fennmaradását biztosító kompromisszum volt.",
   "A Pragmatica Sanctiót az udvar egyoldalú döntésének tekinteni, holott a rendek tárgyalásos elfogadásával született.",
   "II. Józsefet zsarnokként bemutatni a reformok felvilágosult tartalmának említése nélkül.",
   "A rendi ellenállást kizárólag önző kiváltságvédelemnek tekinteni, az alkotmányos kormányzás igényének bemutatása nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a konfliktus és együttműködés kettősségének bemutatása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A 17. századi rendi küzdelmek, a Rákóczi-szabadságharc, a 18. századi együttműködés és a felvilágosult abszolutizmus kifejtése."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A bécsi és a szatmári béke, valamint a Pragmatica Sanctio értelmezése, a kompromisszumok logikájának elemzésével."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A korszak mérlegének összegzése, a rendi alkotmányosság fennmaradásának és a reformok tanulságának kiemelésével."
   }
  ]
 },
 {
  "id": "emelt-2027-15",
  "sorszam": 15,
  "egyseg": "IV. Politikai berendezkedések a modern korban",
  "temakor": "IV. Politikai berendezkedések a modern korban",
  "temakorKod": 4,
  "cim": "A modern demokráciák 17–18. századi gyökerei (angol alkotmányos monarchia, az Egyesült Államok alkotmánya)",
  "bontas": [
   "angol alkotmányos monarchia",
   "az Egyesült Államok alkotmánya"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be, hogyan korlátozta Angliában a parlament fokozatosan a királyi hatalmat a 17. század során.",
   "Értelmezze az amerikai alkotmány hatalommegosztási és föderatív megoldásait az angol tapasztalatok fényében.",
   "Vizsgálja meg, kiket zártak ki a korai alkotmányos rendszerek a politikai jogokból, és ez hogyan módosítja a demokrácia fogalmát.",
   "Hasonlítsa össze az íratlan angol alkotmányos szokásrendet és az írott amerikai alkotmányt a jogbiztonság szempontjából."
  ],
  "reqs": [
   "3.6",
   "4.1",
   "4.7"
  ],
  "leckek": [
   "3.6.2 Az angol alkotmányos monarchia működése",
   "3.6.3 A felvilágosodás jelentősebb gondolatai és főbb képviselői",
   "3.6.5 Az Emberi és Polgári Jogok Nyilatkozatának alapkérdései",
   "4.7.1 Az USA kialakulása és nagyhatalommá válása"
  ],
  "bevezetes": "A modern demokrácia nem egyetlen forradalmi pillanatban született meg, hanem hosszú intézményi és eszmei érés eredménye. A 17. és 18. században két egymással összefüggő modell alakult ki, Angliában a királyt korlátozó alkotmányos monarchia, Amerikában pedig az írott alkotmányra épülő köztársaság. Mindkettő abból indult ki, hogy a hatalom nem korlátlan, hanem törvényekhez és a közösség beleegyezéséhez kötött. Feleletemben először az angol parlament hatalmának megerősödését követem nyomon, ezután az amerikai alkotmányozás lépéseit mutatom be, végül azt mérlegelem, mennyiben nevezhetők ezek a rendszerek demokratikusnak, ha a nők, a rabszolgák és a vagyontalanok többsége kimaradt a döntésekből. A tétel feldolgozásánál a források összevetése is segíti a megértést, mert a Magna Carta, az athéni beszéd és a francia jognyilatkozat együtt mutatja meg, hogyan változott a szabadság fogalma a középkortól a felvilágosodásig.",
  "targyalas": [
   {
    "cim": "Az angol út kezdete, a királyi hatalom korlátai",
    "perc": 3,
    "pontok": [
     "Angliában a hatalom korlátozásának hagyománya a középkorra nyúlt vissza, a Magna Carta 1215-ben a bárók jogait rögzítette, később pedig a parlament adó megszavazási joga vált a legfontosabb fegyverré. A király csak a parlament beleegyezésével vethetett ki rendkívüli adókat, ezért minden pénzügyi igény tárgyalásra kényszerítette az udvart. Ez a gyakorlat tette a parlamentet a politikai élet megkerülhetetlen szereplőjévé, szemben a kontinens több államával, ahol a rendi gyűlések hosszú időre háttérbe szorultak.",
     "A Stuart uralkodók, I. Jakab és I. Károly az isteni jogra hivatkozva próbálták növelni hatalmukat, a parlament viszont a Petition of Right 1628-as benyújtásával a törvénytelen adók és letartóztatások ellen tiltakozott. A konfliktus polgárháborúhoz vezetett 1642 és 1649 között, amelynek végén I. Károlyt kivégezték, Anglia pedig köztársasággá vált Oliver Cromwell vezetésével. A háború azt bizonyította, hogy a királyi önkény fegyveres ellenállást szül, ugyanakkor a köztársasági kísérlet katonai diktatúrába torkollott, ezért a társadalom jelentős része a rendezett monarchiát kívánta vissza.",
     "A monarchia 1660-as visszaállítása után a vita a király és a parlament között új formában folytatódott, különösen a vallási türelem és a trónutódlás kérdésében. II. Jakab katolikusbarát politikája és fiának születése 1688-ban a dicsőséges forradalomhoz vezetett, a parlament Orániai Vilmost hívta meg a trónra. A változás vérontás nélkül zajlott, de politikai jelentősége óriási volt, mert a király hatalma ettől kezdve a parlament által rögzített feltételeken alapult, nem pusztán öröklési jogon.",
     "A Bill of Rights 1689-ben törvénybe foglalta a parlament jogait, kimondta, hogy a király a parlament engedélye nélkül nem függesztheti fel a törvényeket, nem vethet ki adót és békeidőben nem tarthat fenn állandó hadsereget. A dokumentum biztosította a szabad választásokat, a parlamenti szólásszabadságot és a rendszeres ülésezést, a trónutódlási törvény 1701-ben pedig a protestáns öröklést rögzítette. Anglia ezzel alkotmányos monarchiává vált, amelyben a király uralkodott, de a kormányzás súlypontja fokozatosan a parlament felé tolódott.",
     "A parlamenti jogok erősödése a pénzügyek ellenőrzésében mutatkozott meg legkézzelfoghatóbban, a parlament az adók megszavazását a sérelmek orvoslásához kötötte, így minden pénzügyi igény politikai tárgyalást eredményezett. A király kénytelen volt rendszeresen összehívni a parlamentet, mert a hadsereg fenntartása és az udvar költségei bevétel nélkül nem voltak fedezhetők. Ez a gyakorlat tette a parlamentet a hatalom tartós ellenőrzőjévé, nem csupán alkalmi tanácskozó testületté."
    ]
   },
   {
    "cim": "A parlamenti kormányzás kialakulása a 18. században",
    "perc": 2,
    "pontok": [
     "A 18. században a király személyes kormányzását a kabinet és a miniszterelnök intézménye váltotta fel, amelynek kialakulásában Robert Walpole szerepe volt meghatározó az 1720-as évektől. A miniszterek a parlament többségére támaszkodtak, és fokozatosan felelősséggel tartoztak az alsóháznak, a király pedig egyre inkább a pártok felett álló államfői szerepbe szorult. Ez a fejlődés nem egyetlen törvény műve volt, hanem szokások és politikai gyakorlatok sorozata, ezért nevezzük az angol alkotmányt íratlan alkotmánynak.",
     "A whig és tory pártok versengése a parlamenti politika állandó elemévé vált, a választások és a sajtó nyilvánossága pedig a közvéleményt is bevonta a hatalom ellenőrzésébe. A választójog azonban szűk maradt, a választókerületek beosztása elavult volt, egyes szinte lakatlan körzetek képviselőt küldtek, miközben Manchesterhez hasonló nagy iparvárosok képviselet nélkül maradtak. Az angol rendszer tehát a hatalom megosztásában modern, a részvétel körében viszont rendi és vagyoni korlátokkal terhelt maradt egészen az 1832-es reformig.",
     "John Locke 1689-ben megjelent művei a természetes jogokról és a kormányzottak beleegyezéséről az angol változások elméleti igazolását adták, Montesquieu pedig 1748-ban az angol példából vezette le a hatalmi ágak elválasztásának tanát. A felvilágosodás gondolkodói szerint a törvényhozó, a végrehajtó és a bírói hatalom szétválasztása akadályozza meg a zsarnokságot, mert az egyik hatalom a másikat ellenőrzi. Ezek az eszmék Amerikában és Franciaországban is termékeny talajra találtak, és a modern alkotmányosság közös nyelvévé váltak.",
     "Az angol alkotmányos monarchia ereje a rugalmasságában rejlett, a szokásjog és a parlamenti gyakorlat lépésről lépésre alkalmazkodott az új helyzetekhez. Gyengesége ugyanebből fakadt, mert a jogok védelme nem egyetlen ünnepélyes okmányon, hanem a politikai erőviszonyokon múlt. A gyarmatokon élő angol telepesek éppen erre hivatkoztak, amikor azt állították, hogy az angol jog őket is megilleti, és képviselet nélkül adót kivetni rájuk alkotmányellenes.",
     "A sajtó szabadságának kialakulása a parlamenti nyilvánosságot erősítette, az újságok a vitákról tudósítottak, a közvélemény pedig a választásokon számon kérhette képviselőit. A politikai klubok és kávéházak a vélemények cseréjének színtereivé váltak, a választási kampányok pedig a helyi közösségeket is bevonták az országos politikába. Az angol rendszer ezzel a hatalom ellenőrzésének társadalmi alapjait is megteremtette, bár a választójog szűkössége ezt az ellenőrzést korlátozta."
    ]
   },
   {
    "cim": "Az amerikai függetlenség és az alkotmányozás",
    "perc": 3,
    "pontok": [
     "Az észak amerikai gyarmatok lakói magukat angol alattvalónak tekintették, saját gyűléseik adót szavaztak meg, és a közös jog hagyományára hivatkoztak a londoni kormányzat intézkedéseivel szemben. A bélyegtörvény 1765-ben és a bostoni teadélután 1773-ban a képviselet nélküli adóztatás elleni tiltakozás jelképévé vált, a vitát pedig nem pusztán gazdasági, hanem alkotmányos kérdésként értelmezték. Amikor London fegyverrel próbálta érvényesíteni akaratát, a gyarmatok 1776. július 4-én a Függetlenségi Nyilatkozatban mondták ki elszakadásukat, Thomas Jefferson megfogalmazásában az emberek egyenlőségére és elidegeníthetetlen jogaira hivatkozva.",
     "A függetlenségi háború után az új államok laza konföderációban egyesültek, a központi kongresszus azonban nem szedhetett adót, nem szabályozhatta hatékonyan a kereskedelmet, és a tagállamok egymással is vitatkoztak. A gyenge központ veszélyeztette a függetlenség vívmányait, ezért 1787-ben Philadelphiában alkotmányozó gyűlés ült össze George Washington elnökletével. James Madison és Alexander Hamilton a Föderalista írásokban érveltek amellett, hogy az erős, de megosztott hatalom védi meg egyszerre a rendet és a szabadságot.",
     "Az 1787-ben elfogadott alkotmány föderatív köztársaságot hozott létre, amelyben a szövetségi kormány és a tagállamok között oszlott meg a hatalom. A törvényhozást a kétkamarás kongresszus gyakorolta, a szenátusban minden állam egyenlő képviseletet kapott, a képviselőházban a lakosságszám döntött, a végrehajtó hatalom élén pedig a négy évre választott elnök állt. A bírói hatalom csúcsán a Legfelsőbb Bíróság állt, amely később, a Marbury ügyben 1803-ban, az alkotmányellenes törvények megsemmisítésének jogát is magához vonta.",
     "Az alkotmány ratifikálása során a tagállamok az egyéni jogok védelmét hiányolták, ezért 1791-ben tíz módosítás, a Bill of Rights lépett hatályba. Ezek garantálták többek között a szólás és vallásszabadságot, a sajtó szabadságát, a fegyverviselés jogát és a tisztességes eljáráshoz való jogot, a szövetségi kormány hatalmát pedig kifejezetten korlátozták. A módosítások azt mutatják, hogy az amerikai alkotmányozás a hatalom létrehozása mellett annak megfékezésére is gondot fordított, és a jogvédelem írott formát kapott.",
     "Az alkotmány ratifikálásának vitája a sajtóban zajlott, a föderalisták és ellenfeleik érvei a közvélemény előtt ütköztek, a tagállami gyűlések döntése pedig a népfelség elvét gyakorlattá tette. A vita tanulsága, hogy az alkotmány nem felülről kapott ajándék volt, hanem nyilvános érvelés és kompromisszum eredménye. A ratifikálás feltételeként elfogadott jognyilatkozat azt is megmutatta, hogy a hatalom korlátozása a polgárok követelésére került a szövegbe."
    ]
   },
   {
    "cim": "Hatalommegosztás, fékek és a rendszer működése",
    "perc": 2,
    "pontok": [
     "Az amerikai rendszer a fékek és ellensúlyok elvére épült, az elnök vétót emelhetett a kongresszus törvénye ellen, a kongresszus kétharmaddal felülbírálhatta a vétót, a szenátus pedig jóváhagyta az elnök kinevezéseit és a szerződéseket. A bíróságok függetlenségét az élethosszig tartó kinevezés védte, a választások eltérő ciklusai pedig megakadályozták, hogy egyetlen politikai hullám minden intézményt egyszerre elfoglaljon. Ez a szerkezet szándékosan lassította a döntéshozatalt, mert a tervezők a többség zsarnokságától legalább annyira tartottak, mint az egyszemélyi önkénytől.",
     "A föderalizmus a helyi önkormányzat és az országos egység egyensúlyát kereste, a tagállamok saját alkotmánnyal, kormányzóval és törvényhozással rendelkeztek, a szövetségi jog azonban elsőbbséget élvezett az alkotmányban felsorolt ügyekben. A rendszer működése a pártok kialakulását is magával hozta, a föderalisták és a republikánusok vitája a központi hatalom mértékéről a demokratikus verseny állandó témájává vált. Washington elnöksége a békés hatalomátadás hagyományát teremtette meg, amely a köztársaság stabilitásának egyik legfontosabb bizonyítéka lett.",
     "A francia Emberi és Polgári Jogok Nyilatkozata 1789-ben ugyanabból a felvilágosult eszmekörből táplálkozott, mint az amerikai alkotmány, a jogegyenlőséget és a népszuverenitást azonban forradalmi helyzetben kellett érvényesítenie. A francia út radikalizálódása és a jakobinus terror azt mutatta, hogy az elvek kimondása önmagában nem elég, intézmények és politikai kultúra is szükséges a szabadság megőrzéséhez. Az angol és amerikai példa éppen a fokozatosság és az intézményi korlátok szerepével emelkedik ki a 18. század átalakulásai közül.",
     "A két modell közös vonása a hatalom törvényhez kötése és a képviselet elve, különbségük a forrásukban áll. Angliában az alkotmányos rend történeti szokásokból és törvényekből állt össze, Amerikában egyetlen írott okmány rögzítette a szerkezetet és a jogokat. Az írott forma előnye az egyértelműség és a bírói kikényszeríthetőség, hátránya a merevség, amelyet a módosítások rendszere enyhített, az angol rugalmasság viszont a politikai többség jóindulatára bízta a kisebbség védelmét.",
     "A bírói felülvizsgálat elve a jogállamiság amerikai változatát erősítette, a bíróságok az alkotmányt a törvényhozás fölé helyezték, a polgárok pedig bíróság előtt hivatkozhattak jogaikra. Ez a megoldás a kisebbségek védelmét is szolgálta, mert a többség törvényeit alkotmányos mércével lehetett vizsgálni. Ugyanakkor a bírói hatalom maga is politikai viták tárgyává vált, különösen akkor, amikor társadalmi kérdésekben döntött a választott testületek helyett."
    ]
   },
   {
    "cim": "A demokrácia határai és történelmi mérleg",
    "perc": 2,
    "pontok": [
     "Mindkét rendszer a politikai jogokat a felnőtt férfiak szűkebb körére korlátozta, Angliában a vagyoni cenzus és a körzeti beosztás, Amerikában a rabszolgaság és az állami választójogi korlátok szűkítették a részvételt. Az amerikai alkotmány a rabszolgák számát a képviselet szempontjából háromötöd arányban számította be, ezzel a déli államoknak kedvezett, a nők pedig mindkét országban ki voltak zárva a szavazásból. A modern demokrácia gyökerei tehát egyenlőtlen társadalmakban eredtek, és a jogkiterjesztés csak a 19. és 20. században vált általánossá.",
     "Az athéni demokrácia ókori példája a közvetlen részvétel erejét mutatta meg, a 17. és 18. századi rendszerek viszont a képviseletet és a jogi korlátokat helyezték előtérbe, mert nagy területű államokban a közvetlen népgyűlés nem működhetett. A haladás abban állt, hogy a hatalom elszámoltathatóvá vált, a törvény előtti egyenlőség elve pedig hivatkozási alapot adott azoknak is, akiket a gyakorlat még kizárt. A rabszolgaság eltörlése Amerikában 1865-ben, a nők választójoga 1920-ban éppen az alkotmányos elvekre hivatkozva vált lehetségessé.",
     "A mérleg ezért kettős, az angol alkotmányos monarchia és az amerikai alkotmány a hatalommegosztás, a képviselet és az alapjogok intézményeit teremtette meg, amelyek nélkül a mai demokráciák elképzelhetetlenek. Ugyanakkor mindkettő bizonyítja, hogy az intézmények önmagukban nem garantálják az egyenlőséget, a jogkiterjesztésért minden nemzedéknek újra meg kellett küzdenie. A gyökerek ismerete éppen ezért nem puszta múltidézés, hanem a demokrácia működésének és törékenységének megértését segíti.",
     "A két rendszer öröksége a 19. századi Európa alkotmányos mozgalmaiban folytatódott, a belga alkotmány 1831-ben, a magyar áprilisi törvények 1848-ban és a német alkotmányos törekvések egyaránt az angol és amerikai példákra hivatkoztak. A hatalommegosztás, a felelős kormány és az alapjogok védelme közös európai nyelvé vált. A gyökerek vizsgálata ezért a magyar történelem megértéséhez is szükséges, mert a reformkor követelései ugyanebből a szellemi forrásból táplálkoztak."
    ]
   }
  ],
  "kovetkeztetes": "Az angol alkotmányos monarchia és az Egyesült Államok alkotmánya két különböző úton jutott el ugyanahhoz a felismeréshez, a hatalmat törvényekkel és intézményekkel kell korlátozni. Anglia a parlamenti ellenőrzés fokozatos kiépítésével, Amerika az írott alkotmány fék és ellensúly rendszerével adott mintát a modern demokráciáknak. Mindkét rendszer hiányos volt a részvétel és az egyenlőség terén, elveik mégis olyan hivatkozási alapot teremtettek, amelyre a későbbi jogkiterjesztések épülhettek. A demokrácia gyökerei ezért egyszerre intézményi vívmányok és nyitott ígéretek. A felelet tanulsága, hogy a demokrácia intézményei hosszú fejlődés eredményei, megőrzésük pedig minden korban tudatos állampolgári részvételt igényel.",
  "fogalmak": [
   {
    "fogalom": "alkotmányos monarchia",
    "magyarazat": "Olyan államforma, amelyben az uralkodó hatalmát alkotmányos törvények és a parlament jogai korlátozzák."
   },
   {
    "fogalom": "Bill of Rights",
    "magyarazat": "Angliában 1689-ben, Amerikában 1791-ben elfogadott jognyilatkozat, amely a parlament jogait, illetve az egyéni szabadságjogokat rögzítette."
   },
   {
    "fogalom": "hatalommegosztás",
    "magyarazat": "A törvényhozó, végrehajtó és bírói hatalom elválasztása annak érdekében, hogy egyik ág se váljon korlátlanná."
   },
   {
    "fogalom": "fékek és ellensúlyok",
    "magyarazat": "Az intézmények egymást ellenőrző jogköreinek rendszere, például a vétó, a jóváhagyási jog és a bírói felülvizsgálat."
   },
   {
    "fogalom": "föderalizmus",
    "magyarazat": "A hatalom megosztása a szövetségi kormány és a tagállamok között egyetlen államszövetségen belül."
   },
   {
    "fogalom": "népszuverenitás",
    "magyarazat": "Az elv, amely szerint a hatalom forrása a nép, a kormányzás a kormányzottak beleegyezésén alapul."
   },
   {
    "fogalom": "természetes jogok",
    "magyarazat": "Az embert születésétől fogva megillető jogok, például az élethez, a szabadsághoz és a tulajdonhoz való jog."
   },
   {
    "fogalom": "ratifikálás",
    "magyarazat": "Egy alkotmány vagy szerződés hivatalos jóváhagyása az arra jogosult testületek által."
   },
   {
    "fogalom": "cenzus",
    "magyarazat": "A választójog vagy a választhatóság vagyoni, jövedelmi vagy műveltségi feltételhez kötése."
   },
   {
    "fogalom": "íratlan alkotmány",
    "magyarazat": "Olyan alkotmányos rend, amely nem egyetlen okmányban, hanem törvényekben és szokásokban rögzül."
   }
  ],
  "evszamok": [
   {
    "ev": "1215",
    "esemeny": "A Magna Carta kiadása Angliában."
   },
   {
    "ev": "1628",
    "esemeny": "A Petition of Right benyújtása a parlament részéről."
   },
   {
    "ev": "1649",
    "esemeny": "I. Károly kivégzése, Anglia köztársasággá válik."
   },
   {
    "ev": "1688",
    "esemeny": "A dicsőséges forradalom, Orániai Vilmos trónra lépése."
   },
   {
    "ev": "1689",
    "esemeny": "A Bill of Rights törvénybe foglalása Angliában."
   },
   {
    "ev": "1776",
    "esemeny": "Az amerikai Függetlenségi Nyilatkozat elfogadása."
   },
   {
    "ev": "1787",
    "esemeny": "Az Egyesült Államok alkotmányának elfogadása Philadelphiában."
   },
   {
    "ev": "1789",
    "esemeny": "Az Emberi és Polgári Jogok Nyilatkozata Franciaországban."
   },
   {
    "ev": "1791",
    "esemeny": "Az amerikai Bill of Rights, a tíz alkotmánymódosítás hatálybalépése."
   },
   {
    "ev": "1803",
    "esemeny": "A Marbury ügy, a bírói felülvizsgálat elvének kimondása."
   }
  ],
  "szemelyek": [
   {
    "nev": "I. Károly",
    "szerep": "Angol király, akinek kivégzése 1649-ben a királyi önkény vereségét jelentette."
   },
   {
    "nev": "Oliver Cromwell",
    "szerep": "A köztársasági Anglia vezetője, akinek katonai uralma a rendezett monarchia visszaállítását készítette elő."
   },
   {
    "nev": "John Locke",
    "szerep": "Angol gondolkodó, a természetes jogok és a beleegyezésen alapuló kormányzás elméletének megfogalmazója."
   },
   {
    "nev": "Montesquieu",
    "szerep": "Francia gondolkodó, aki az angol példából vezette le a hatalmi ágak elválasztását."
   },
   {
    "nev": "Thomas Jefferson",
    "szerep": "A Függetlenségi Nyilatkozat fő szerzője, később az Egyesült Államok elnöke."
   },
   {
    "nev": "James Madison",
    "szerep": "Az amerikai alkotmány egyik tervezője, a föderatív és fékeken alapuló rendszer elméleti megalapozója."
   },
   {
    "nev": "George Washington",
    "szerep": "Az alkotmányozó gyűlés elnöke és az Egyesült Államok első elnöke."
   }
  ],
  "forrasok": [
   {
    "id": "5f08ea29-7000-5f19-af05-fd7466b4ad2d",
    "cim": "Magna Carta (1215)",
    "kerdesek": [
     "Kik kényszerítették ki a Magna Carta kiadását, és kinek a jogait védte elsősorban a dokumentum?",
     "Hogyan kapcsolódik a törvénytelen letartóztatás és az adóztatás korlátozása a későbbi parlamenti jogokhoz?",
     "Mennyiben tekinthető a Magna Carta a modern jogállamiság előzményének, és hol húzódnak ennek az értelmezésnek a határai?"
    ]
   },
   {
    "id": "87c25a5c-9e0f-50bc-a30a-f499d4b0fcb3",
    "cim": "Periklész gyászbeszéde (Thuküdidész: A peloponnészoszi háború II. 37)",
    "kerdesek": [
     "Milyen demokratikus értékeket emel ki Periklész beszéde, és hogyan viszonyulnak ezek a képviseleti rendszer elveihez?",
     "Mit hallgat el a beszéd a nők, a metoikoszok és a rabszolgák helyzetéről, és ez hogyan befolyásolja a forrás hitelességét?",
     "Miben különbözik az athéni közvetlen részvétel a 17. és 18. századi képviseleti megoldásoktól?"
    ]
   },
   {
    "id": "d0682e93-1bae-5934-b9a7-d810c35aca63",
    "cim": "Az Emberi és Polgári Jogok Nyilatkozata (1789)",
    "kerdesek": [
     "Milyen helyzetben született a Nyilatkozat, és hogyan magyarázza ez egyetemes hangnemét?",
     "A Nyilatkozat mely elvei egyeznek az amerikai alkotmányos elvekkel, és melyekben tér el a francia megvalósítás útja?",
     "Hogyan szűkítette a korabeli gyakorlat a Nyilatkozatban kimondott jogegyenlőséget, például a nők és a szegények esetében?"
    ]
   }
  ],
  "ervek": [
   "Az angol példa azt mutatja, hogy a hatalom korlátozása szokások és törvények fokozatos felhalmozódásával is létrejöhet, nem feltétlenül egyetlen alkotmányozó pillanattal.",
   "Az amerikai alkotmány írott formája erősebb jogi védelmet adott az alapjogoknak, mert a bíróságok kikényszeríthették azokat a törvényhozással szemben is.",
   "A fékek és ellensúlyok rendszere lassítja a döntéshozatalt, ez azonban tudatos választás volt a többségi önkény és az egyszemélyi uralom elkerülésére.",
   "A korai alkotmányos rendszerek demokratikus jellegét a kizárt csoportok szempontjából kell mérlegelni, az elvek és a gyakorlat közötti távolság maga is történelmi tanulság.",
   "A jogkiterjesztések története azt bizonyítja, hogy az alkotmányos elvek hivatkozási alapként szolgáltak a kizártak számára is, ezért a gyökerek nem csupán a kiváltságosok történetei."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért nevezik az 1688-as angliai fordulatot dicsőséges forradalomnak?",
    "valaszvazlat": "Azért, mert a királyváltás lényegében vérontás nélkül ment végbe, a parlament meghívására Orániai Vilmos lépett trónra. A fordulat mégis forradalmi volt, mert a király hatalma a Bill of Rights feltételeihez kötődött, így az alkotmányos monarchia alapjai megszülettek."
   },
   {
    "kerdes": "Hogyan érvényesül a hatalommegosztás az Egyesült Államok alkotmányában?",
    "valaszvazlat": "A törvényhozást a kongresszus, a végrehajtást az elnök, az igazságszolgáltatást a bíróságok gyakorolják, és mindegyik ág ellenőrzi a másikat. Az elnöki vétó, a szenátusi jóváhagyás és a bírói felülvizsgálat a fékek és ellensúlyok legismertebb eszközei."
   },
   {
    "kerdes": "Miben különbözik az angol íratlan alkotmány az amerikai írott alkotmánytól?",
    "valaszvazlat": "Az angol alkotmányos rend törvényekből, szokásokból és bírói gyakorlatból áll, egyetlen ünnepélyes okmány nélkül. Az amerikai alkotmány egyetlen írott szövegben rögzíti a szerkezetet és a jogokat, amelyet csak különleges eljárással lehet módosítani, és amelyet a bíróságok kikényszeríthetnek."
   },
   {
    "kerdes": "Miért volt szükség Amerikában a Bill of Rights elfogadására?",
    "valaszvazlat": "A tagállamok tartottak az erős szövetségi kormánytól, és az egyéni jogok kifejezett védelmét követelték a ratifikálás feltételeként. Az 1791-ben hatályba lépő tíz módosítás a szólás, a vallás és a sajtó szabadságát, valamint a tisztességes eljárás jogát rögzítette."
   },
   {
    "kerdes": "Mennyiben voltak demokratikusak a 17. és 18. századi alkotmányos rendszerek?",
    "valaszvazlat": "Intézményeikben demokratikus elemeket hordoztak, a képviseletet, a hatalommegosztást és a jogi korlátokat, a részvétel köre azonban szűk maradt. A nők, a rabszolgák és a vagyontalanok kizárása miatt a rendszerek inkább a demokrácia előzményeinek, mint beteljesülésének tekinthetők."
   }
  ],
  "hibak": [
   "Az angol alkotmányt egyetlen írott okmányként bemutatni, holott törvényekből és szokásokból épült fel.",
   "A Magna Cartát a modern demokrácia közvetlen alapító okmányaként kezelni, figyelmen kívül hagyva bárói jellegét.",
   "Az amerikai alkotmányt 1776-ra datálni, holott a Függetlenségi Nyilatkozat 1776-os, az alkotmány 1787-es.",
   "A hatalommegosztást puszta elválasztásként értelmezni, a fékek és ellensúlyok kölcsönös ellenőrzése nélkül.",
   "Elhallgatni a rabszolgaság és a nők kizárásának tényét, így a korai rendszereket mai értelemben demokratikusnak állítani."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a két modell és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 12,
    "leiras": "Az angol alkotmányos fejlődés, a parlamenti kormányzás, az amerikai alkotmányozás, a fékek rendszere és a demokrácia határai."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 4,
    "leiras": "A Magna Carta és a jognyilatkozatok összevetése, a szerzői szándék és a hitelesség vizsgálata."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A két modell közös tanulságának és nyitott ígéreteinek összefoglalása."
   }
  ]
 },
 {
  "id": "emelt-2027-16",
  "sorszam": 16,
  "egyseg": "IV. Politikai berendezkedések a modern korban",
  "temakor": "IV. Politikai berendezkedések a modern korban",
  "temakorKod": 4,
  "cim": "A reformkor, az 1848–49-es forradalom és szabadságharc (a reformkor fő kérdései, Széchenyi és Kossuth programja és vitája, a rendi országgyűlés és a megyerendszer, a pesti forradalom és az áprilisi törvények, a szabadságharc politikai eseményei)",
  "bontas": [
   "a reformkor fő kérdései",
   "Széchenyi és Kossuth programja és vitája",
   "a rendi országgyűlés és a megyerendszer",
   "a pesti forradalom és az áprilisi törvények",
   "a szabadságharc politikai eseményei"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be a reformkor fő kérdéseit és azt, hogyan kapcsolódott össze a társadalmi, gazdasági és nemzeti átalakulás igénye.",
   "Hasonlítsa össze Széchenyi és Kossuth programját a célok, az eszközök és a társadalmi bázis szempontjából.",
   "Értelmezze a rendi országgyűlés és a vármegyei rendszer kettős szerepét a reformok akadályozásában és előmozdításában.",
   "Kövesse nyomon, hogyan váltak a reformkövetelések 1848 márciusában és áprilisában törvényekké, és milyen politikai fordulatokat hozott a szabadságharc."
  ],
  "reqs": [
   "4.3",
   "4.4",
   "4.1"
  ],
  "leckek": [
   "4.3.1 A reformkor fő kérdései",
   "4.3.2 Széchenyi és Kossuth reformprogramja",
   "4.4.1 A pesti forradalom eseményei",
   "4.4.2 Az áprilisi törvények"
  ],
  "bevezetes": "A reformkor Magyarország polgári átalakulásának előkészítő időszaka volt, amelyben a rendi társadalom belső feszültségei és a nemzeti önállóság igénye egyszerre sürgettek változást. A követelések nem kívülről érkeztek, hanem a vármegyékben, az országgyűlésen és a sajtóban formálódtak évtizedeken át, ezért 1848 tavaszán kész program állt rendelkezésre. Feleletemben először a reformkor fő kérdéseit és intézményi kereteit mutatom be, ezután Széchenyi és Kossuth eltérő útjait hasonlítom össze, végül a pesti forradalomtól az áprilisi törvényeken át a szabadságharc politikai fordulataiig követem az eseményeket. A tétel megértéséhez a politikai események mellett a társadalmi folyamatok ismerete is szükséges, mert a jobbágyfelszabadítás és a közteherviselés a mindennapi élet rendjét változtatta meg.",
  "targyalas": [
   {
    "cim": "A reformkor fő kérdései és társadalmi háttere",
    "perc": 2,
    "pontok": [
     "A 19. század eleji Magyarország rendi társadalom volt, a lakosság túlnyomó többségét a jobbágyság alkotta, amely földesúri terheket viselt, adót fizetett és nem rendelkezett politikai jogokkal. A nemesség adómentességet élvezett, az ősiség intézménye pedig akadályozta a föld szabad forgalmát és a hitelfelvételt, ezért a mezőgazdaság és a kereskedelem fejlődése egyaránt elakadt. A reformkor fő kérdése az volt, hogyan lehet a kiváltságok rendszerét megszüntetni anélkül, hogy az ország társadalmi rendje összeomlana.",
     "A gazdasági kérdések közül a közteherviselés, a hitelrendszer kiépítése, a közlekedés fejlesztése és a belső vámok eltörlése állt előtérben, mert a termények értékesítését a rossz utak és a pénzhiány egyaránt gátolta. A társadalmi kérdések a jobbágyterhek megváltását, a nem nemesek hivatalviselési jogát és a törvény előtti egyenlőséget érintették. A nemzeti kérdések a magyar nyelv hivatalossá tételét, az Erdéllyel való uniót és a Habsburg Birodalmon belüli önállóság erősítését jelentették, a három kérdéskör pedig egymást erősítette.",
     "Az 1825 és 1827 közötti országgyűlés a reformkor nyitányának tekinthető, Széchenyi István ekkor ajánlotta fel birtokai egyévi jövedelmét a Magyar Tudós Társaság megalapítására. Az 1830-as évek országgyűlésein a jobbágykérdés, a magyar nyelv ügye és a szólásszabadság került napirendre, a kormányzat azonban az ellenzéki vezetőket, köztük Wesselényi Miklóst és Kossuth Lajost, perbe fogta és bebörtönözte. A megtorlás nem törte meg a reformmozgalmat, ellenkezőleg, a közvélemény számára a kormányzat önkényét bizonyította, és a reformerek táborát növelte.",
     "A reformkor kulturális élete a politikai átalakulást készítette elő, a magyar nyelvű irodalom, a színház és a sajtó a nemzeti közösség tudatát erősítette. Kölcsey Ferenc és Vörösmarty Mihály művei, a Pesti Magyar Színház megnyitása 1837-ben és a folyóiratok terjedése mind azt szolgálták, hogy a reform kérdései a megyegyűléseken túl a szélesebb olvasóközönséghez is eljussanak. A nemzeti kultúra így nem díszlet volt a politika mellett, hanem a polgári átalakulás társadalmi bázisát teremtette meg.",
     "A jobbágykérdés megoldásának módja a reformkor központi vitája volt, a kötelező örökváltság hívei az állami kárpótlással történő megváltást támogatták, mások az önkéntes megállapodást tartották járható útnak. A kérdés tétje az volt, ki viseli az átalakulás költségeit, a földesúr, a jobbágy vagy az állam. Az áprilisi törvények végül az állami kárpótlás mellett döntöttek, ezzel a jobbágyfelszabadítás társadalmi költségeit a közösség vállalta."
    ]
   },
   {
    "cim": "A rendi országgyűlés és a megyerendszer működése",
    "perc": 2,
    "pontok": [
     "A rendi országgyűlés Pozsonyban ülésezett, két táblára oszlott, a főrendi táblán a főpapok és főurak személyesen, az alsótáblán a vármegyék követei, a szabad királyi városok és a káptalanok küldöttei vettek részt. A törvények elfogadásához mindkét tábla egyetértése és a király szentesítése kellett, az alsótábla javaslatait a főrendek és az udvar gyakran elvetették vagy évekig halogatták. A rendszer a rendi kiváltságok védelmére épült, ugyanakkor a nyilvános viták és a követjelentések a reformeszmék országos fórumává tették.",
     "A vármegye a nemesi önkormányzat intézménye volt, közgyűlése választotta a tisztviselőket és az országgyűlési követeket, akiket kötelező utasítással, követutasítással látott el. A követek az utasítástól nem térhettek el, ezért a reformok sorsa gyakran a megyegyűlések hangulatán múlt, a kormányzat pedig főispánok kinevezésével és a gyűlések befolyásolásával próbálta ellenőrizni a megyéket. A megyerendszer egyszerre volt a rendi ellenállás bástyája a bécsi központosítással szemben és a reformok lassításának eszköze, amikor a nemesség többsége a saját kiváltságait féltette.",
     "A reformellenzék a megyéket tudatosan használta politikai szerveződésre, a megyei közgyűlések határozatai országos közvéleményt formáltak, a követválasztások pedig a reformerek erejét mérték. Az 1840-es években a liberális ellenzék egyre több vármegyében szerzett többséget, és az 1847-es Ellenzéki Nyilatkozatban Deák Ferenc megfogalmazásában egységes programot hirdetett. A program a közteherviselést, a felelős kormányt, a sajtószabadságot és a jobbágyfelszabadítást követelte, ezzel a reformkor követelései kormányképes alternatívává álltak össze.",
     "A rendi intézmények kettőssége magyarázza a reformkor lassúságát és 1848 gyorsaságát egyaránt. Amíg a változás a rendi kereteken belül mozgott, minden lépés alkudozások sorozata volt, amikor azonban a pesti forradalom nyomása és a bécsi udvar gyengesége találkozott, az országgyűlés napok alatt fogadta el azokat a törvényeket, amelyekről évtizedekig vitatkozott. A vármegyék ekkor a végrehajtás és a nemzetőrség szervezésének alapjává váltak, így a régi intézmények az új rend szolgálatába álltak.",
     "A vármegyei közgyűlések nyilvánossága a politikai nevelés iskolájává vált, a fiatal nemesek itt tanulták meg a szónoklat és az érvelés mesterségét, a követjelentések pedig a megye és az országgyűlés kapcsolatát biztosították. A megyei tisztújítások gyakran szenvedélyes küzdelmekké váltak, a kormányzat beavatkozása ellen pedig a megyék tiltakozással védekeztek. A megyerendszer így a politikai kultúra formálásában is szerepet játszott, nem csupán közigazgatási feladatokat látott el."
    ]
   },
   {
    "cim": "Széchenyi és Kossuth programja és vitája",
    "perc": 3,
    "pontok": [
     "Széchenyi István a Hitel című művében 1830-ban azt bizonyította, hogy a nemesség saját érdeke is a reform, mert hitel és modern gazdálkodás nélkül birtokai versenyképtelenné válnak. Programja a gazdasági modernizációt helyezte előtérbe, a Lánchíd, a gőzhajózás, a folyószabályozás és a hitelintézetek ügyét, a társadalmi átalakulást pedig fokozatosnak képzelte, a nemesség vezetésével. Széchenyi a Habsburg Birodalom keretei között gondolkodott, a forradalmi szakítást veszélyesnek tartotta, és a műveltség emelését a politikai jogkiterjesztés feltételének tekintette.",
     "Kossuth Lajos a Pesti Hírlap 1841-es indulásától a politikai átalakulást állította középpontba, a felelős kormányt, a sajtószabadságot, a közteherviselést és a jobbágyfelszabadítást követelte. Az érdekegyesítés eszméje szerint a nemesség és a jobbágyság érdekei a reformban találkoznak, a nemességnek önként kell lemondania kiváltságairól, hogy a nemzet egysége létrejöjjön. Kossuth a nyilvánosságra és a tömegek mozgósítására épített, újságírói stílusa és szónoklatai a reformmozgalmat országos politikai erővé tették, 1844-ben a Védegylettel a hazai ipar támogatását is megszervezte.",
     "Kettejük vitája a Kelet népe című Széchenyi mű 1841-es megjelenésével éleződött ki, Széchenyi Kossuthot azzal vádolta, hogy a nemzetiségi kérdésben és a bécsi udvarral szemben túlzottan radikális, és forradalom felé sodorja az országot. Kossuth válaszában a reformok halogatását nevezte veszélyesnek, szerinte a jogos követelések elutasítása szüli az elégedetlenséget. A vita nem pusztán személyes ellentét volt, hanem két modernizációs stratégia ütközése, a felülről vezetett fokozatosság és a politikai jogkiterjesztésre építő átalakulás között.",
     "A két program céljaiban sok közös vonás volt, mindketten a jobbágyterhek megszüntetését, a közteherviselést és a nemzeti fejlődést kívánták, eltérésük az ütemben, a társadalmi bázisban és a birodalomhoz való viszonyban állt. Széchenyi a vagyonos nemességet és a főurakat kívánta megnyerni, Kossuth a köznemességre, az értelmiségre és a városi polgárságra támaszkodott, üzenete pedig a jobbágyság felé is szólt. 1848 eseményei végül Kossuth útját igazolták a politikai átalakulás gyorsaságában, Széchenyi gazdasági programjának elemei azonban az áprilisi törvények után is a modernizáció alapjai maradtak.",
     "Széchenyi gyakorlati alkotásai a reformeszmék megvalósíthatóságát bizonyították, a Lánchíd építése, a dunai gőzhajózás és a lóversenyek szervezése a gazdasági modernizáció kézzelfogható eredményei voltak. Kossuth szervező munkája a Védegyletben és a kereskedelmi társaságokban a gazdasági önállóság társadalmi bázisát teremtette meg. A két politikus munkássága együtt azt mutatja, hogy a reformkor nem csupán elvek vitája volt, hanem intézmények és vállalkozások építésének időszaka is."
    ]
   },
   {
    "cim": "A pesti forradalom és az áprilisi törvények",
    "perc": 3,
    "pontok": [
     "1848 februárjában Párizsban forradalom döntötte meg a királyságot, a hír Magyarországon is felgyorsította az eseményeket, Kossuth március 3-án az országgyűlésen felelős kormányt és alkotmányt követelt az egész birodalom számára. Március 13-án Bécsben is kitört a forradalom, Metternich lemondott, március 15-én pedig Pesten a Pilvax kávéház fiataljai, Petőfi Sándor és társai, a 12 pontban foglalták össze követeléseiket. A sajtószabadságot, a felelős kormányt, a közteherviselést és a jobbágyfelszabadítást követelő pontokat a tömeg elfogadta, Táncsics Mihályt kiszabadították a börtönből, a cenzúra pedig ténylegesen megszűnt.",
     "A pesti események és a bécsi forradalom hatására V. Ferdinánd Batthyány Lajost nevezte ki miniszterelnöknek, az országgyűlés pedig április 11-én szentesített törvényekben rögzítette az átalakulást. Az áprilisi törvények eltörölték a jobbágyterheket állami kárpótlás mellett, kimondták a közteherviselést, a törvény előtti egyenlőséget és a népképviseleti országgyűlést. Létrejött a felelős magyar kormány, Erdély uniója törvénybe került, a nemzetőrség szervezése pedig az ország védelmét szolgálta, Magyarország ezzel polgári állammá vált a birodalom keretei között.",
     "Az áprilisi törvények a reformkor programjának megvalósulását jelentették, a választójog azonban vagyoni és műveltségi cenzushoz kötődött, így a lakosságnak csak kisebb része szavazhatott, a nők pedig nem kaptak politikai jogokat. A jobbágyfelszabadítás a telkes jobbágyokat érintette kedvezően, a zsellérek helyzete rendezetlen maradt, a nemzetiségek kollektív jogait pedig a törvények nem ismerték el. Ezek a hiányosságok a következő hónapokban feszültséget szültek, különösen a nemzetiségek körében, akik Bécs felé fordultak, amikor követeléseiket a magyar kormány elutasította.",
     "A törvények sorsát a birodalmi hatalmi viszonyok döntötték el, az udvar a forradalmi hullám elültével az áprilisi vívmányok visszavonására készült, és a horvát bánt, Jelačićot támogatta a magyar kormány ellen. Batthyány kormánya tárgyalással próbálta rendezni a viszonyt, a király azonban szeptemberben feloszlatta az országgyűlést, Batthyány lemondott. A politikai válság fegyveres konfliktusba torkollott, a reformok védelme ettől kezdve a szabadságharc tétjévé vált, a polgári átalakulás ügye a nemzeti önvédelemmel fonódott össze.",
     "Az áprilisi törvények végrehajtása az új állam működésének próbája volt, a felelős kormány a közigazgatást, a pénzügyeket és a hadügyet egyaránt új alapokra helyezte. A népképviseleti választások 1848 nyarán az első országos választási tapasztalatot adták, a képviselők között a reformkor vezetői mellett új társadalmi rétegek is megjelentek. A törvények szellemét a gyakorlatban a nemzetiségi igények és a birodalmi ellenállás próbálta meg, a belső építkezés és a külső védelem feladatai egyszerre jelentkeztek."
    ]
   },
   {
    "cim": "A szabadságharc politikai eseményei és mérlege",
    "perc": 3,
    "pontok": [
     "Jelačić horvát serege 1848 szeptemberében átlépte a Drávát, a magyar honvédsereg azonban szeptember 29-én Pákozdnál megállította a támadást, az országgyűlés pedig Kossuth vezetésével az Országos Honvédelmi Bizottmányt állította a kormányzás élére. A honvédség megszervezése, a hadianyag gyártása és a pénzügyek rendezése azt mutatta, hogy az ország állami apparátusa háborús körülmények között is működőképes maradt. A politikai vezetés egysége azonban törékeny volt, a békepárt és a radikálisok vitája a háború céljáról végigkísérte a szabadságharcot.",
     "1848 decemberében az osztrák főerők elfoglalták Pestet, a kormány Debrecenbe költözött, a tavaszi hadjárat 1849-ben azonban Görgei Artúr vezetésével sorra aratta győzelmeit, és felszabadította az ország nagy részét. A katonai sikerek politikai döntéshez vezettek, április 14-én Debrecenben az országgyűlés elfogadta a Függetlenségi Nyilatkozatot, amely a Habsburg házat trónfosztottnak nyilvánította, Kossuthot pedig kormányzó elnökké választotta. A nyilatkozat a teljes függetlenséget hirdette meg, de elidegenítette a tárgyalásra kész erőket, és a külföldi elismerés elmaradása miatt az ország elszigetelt maradt.",
     "A szabadságharc sorsát az orosz intervenció döntötte el, I. Miklós cár 1849 nyarán hatalmas sereggel avatkozott be Ausztria oldalán, a magyar erők a túlerővel szemben fokozatosan visszaszorultak. Görgei augusztus 13-án Világosnál letette a fegyvert, Kossuth emigrációba kényszerült, a megtorlás során október 6-án Aradon tizenhárom honvéd tábornokot végeztek ki, Batthyányt Pesten lőtték agyon. A vereség okai között a katonai túlerő mellett a nemzetiségi konfliktusok, az ellátási nehézségek és a politikai megosztottság is szerepet játszottak.",
     "A katonai vereség ellenére az áprilisi törvények társadalmi vívmányai visszafordíthatatlanok maradtak, a jobbágyfelszabadítást és a közteherviselést az abszolutista kormányzat sem vonta vissza, mert azok a birodalom modernizációját is szolgálták. A reformkor és 1848 öröksége a nemzeti önállóság programjaként élt tovább, és 1867-ben a kiegyezés alapjává vált. A tétel tanulsága, hogy a polgári átalakulás Magyarországon békés reformmozgalomból nőtt ki, törvényi formát öltött, és veresége után is meghatározta az ország fejlődését.",
     "A szabadságharc emlékezete a magyar nemzeti tudat meghatározó eleme maradt, március 15-e nemzeti ünneppé vált, a honvédhagyomány pedig a katonai és polgári értékeket kapcsolta össze. A történeti értékelés vitái a Függetlenségi Nyilatkozat időszerűségéről és Görgei döntéseiről máig folytatódnak. A tétel feldolgozásánál a politikai események mellett az emlékezet szerepét is érdemes megemlíteni, mert 1848 öröksége a későbbi korok politikáját is formálta."
    ]
   }
  ],
  "kovetkeztetes": "A reformkor és az 1848–49-es forradalom Magyarország polgári átalakulásának döntő fordulata volt. A rendi országgyűlés és a vármegyék keretei között érlelődtek meg azok a követelések, amelyeket Széchenyi és Kossuth eltérő stratégiával képviselt, és amelyek 1848 áprilisában törvényekké váltak. A szabadságharc politikai eseményei a függetlenség kimondásáig vezettek, a katonai vereség azonban nem semmisítette meg a társadalmi vívmányokat. A jogegyenlőség és a nemzeti önállóság igénye ettől kezdve a magyar politika tartós alapja maradt. Ezért a reformkor és 1848 öröksége a mai magyar alkotmányos gondolkodásban is hivatkozási alap maradt.",
  "fogalmak": [
   {
    "fogalom": "reformkor",
    "magyarazat": "Az 1825 és 1848 közötti időszak, amelyben a polgári átalakulás követelései megfogalmazódtak és politikai mozgalommá szerveződtek."
   },
   {
    "fogalom": "közteherviselés",
    "magyarazat": "Az elv, amely szerint az állam terheit mindenki viseli, a nemesi adómentesség megszűnik."
   },
   {
    "fogalom": "érdekegyesítés",
    "magyarazat": "Kossuth eszméje, amely szerint a nemesség és a jobbágyság érdekei a reformok megvalósításában találkoznak."
   },
   {
    "fogalom": "ősiség",
    "magyarazat": "A nemesi birtok elidegeníthetetlenségét védő intézmény, amely a földforgalmat és a hitelfelvételt akadályozta."
   },
   {
    "fogalom": "követutasítás",
    "magyarazat": "A vármegye kötelező utasítása országgyűlési követei számára, amelytől a követek nem térhettek el."
   },
   {
    "fogalom": "felelős kormány",
    "magyarazat": "Olyan kormány, amely a parlamentnek tartozik felelősséggel, és a király csak miniszteri ellenjegyzéssel cselekedhet."
   },
   {
    "fogalom": "áprilisi törvények",
    "magyarazat": "Az 1848. április 11-én szentesített törvények, amelyek a jobbágyfelszabadítást, a közteherviselést és a felelős kormányt rögzítették."
   },
   {
    "fogalom": "jobbágyfelszabadítás",
    "magyarazat": "A jobbágyi terhek és a földesúri hatalom megszüntetése, Magyarországon állami kárpótlás mellett."
   },
   {
    "fogalom": "Függetlenségi Nyilatkozat",
    "magyarazat": "Az 1849. április 14-én elfogadott okmány, amely a Habsburg házat trónfosztottnak nyilvánította."
   },
   {
    "fogalom": "honvédség",
    "magyarazat": "Az 1848-ban szervezett magyar nemzeti hadsereg, amely a szabadságharc katonai erejét adta."
   }
  ],
  "evszamok": [
   {
    "ev": "1825",
    "esemeny": "Széchenyi felajánlása a Magyar Tudós Társaság megalapítására, a reformkor kezdete."
   },
   {
    "ev": "1830",
    "esemeny": "Széchenyi Hitel című művének megjelenése."
   },
   {
    "ev": "1841",
    "esemeny": "Kossuth Pesti Hírlapjának indulása, a Széchenyi és Kossuth közötti vita kiéleződése."
   },
   {
    "ev": "1844",
    "esemeny": "A magyar nyelv hivatalossá tétele, a Védegylet megalapítása."
   },
   {
    "ev": "1847",
    "esemeny": "Az Ellenzéki Nyilatkozat elfogadása."
   },
   {
    "ev": "1848. március 15.",
    "esemeny": "A pesti forradalom, a 12 pont elfogadása."
   },
   {
    "ev": "1848. április 11.",
    "esemeny": "Az áprilisi törvények szentesítése."
   },
   {
    "ev": "1848. szeptember 29.",
    "esemeny": "A pákozdi csata, Jelačić támadásának megállítása."
   },
   {
    "ev": "1849. április 14.",
    "esemeny": "A Függetlenségi Nyilatkozat elfogadása Debrecenben."
   },
   {
    "ev": "1849. augusztus 13.",
    "esemeny": "A világosi fegyverletétel."
   },
   {
    "ev": "1849. október 6.",
    "esemeny": "Az aradi vértanúk kivégzése, Batthyány Lajos kivégzése Pesten."
   }
  ],
  "szemelyek": [
   {
    "nev": "Széchenyi István",
    "szerep": "Reformkori politikus és író, aki gazdasági modernizációval és fokozatos átalakulással kívánta Magyarországot felemelni."
   },
   {
    "nev": "Kossuth Lajos",
    "szerep": "A reformellenzék vezetője, 1848-ban a Honvédelmi Bizottmány, 1849-ben a kormányzó elnökség feje."
   },
   {
    "nev": "Deák Ferenc",
    "szerep": "Reformkori politikus, az Ellenzéki Nyilatkozat megfogalmazója, később a kiegyezés előkészítője."
   },
   {
    "nev": "Batthyány Lajos",
    "szerep": "Az első felelős magyar kormány miniszterelnöke 1848-ban."
   },
   {
    "nev": "Petőfi Sándor",
    "szerep": "Költő, a márciusi ifjak vezető alakja, a pesti forradalom jelképes szereplője."
   },
   {
    "nev": "Görgei Artúr",
    "szerep": "Honvéd tábornok, a tavaszi hadjárat vezetője, aki Világosnál letette a fegyvert."
   },
   {
    "nev": "Wesselényi Miklós",
    "szerep": "Reformkori főúr, a jobbágykérdés és a szólásszabadság ügyének képviselője."
   }
  ],
  "forrasok": [
   {
    "id": "3b3b12f5-d2f5-52d6-982a-727e7e2cd779",
    "cim": "Széchenyi István: Hitel (1830, részletek)",
    "kerdesek": [
     "Milyen társadalmi helyzetből ír Széchenyi, és hogyan befolyásolja ez érvelését a nemességhez szólva?",
     "A Hitel gazdasági érvei mennyiben szolgálnak társadalmi reformot, és mennyiben a birtokos nemesség versenyképességét?",
     "Hogyan különbözik Széchenyi hangneme és közönsége Kossuth újságírói megszólalásától, és mit árul el ez a két reformútról?"
    ]
   },
   {
    "id": "694a25c1-3979-5b04-a69d-62483c225fa7",
    "cim": "Függetlenségi nyilatkozat (1849. évi II. törvénycikk)",
    "kerdesek": [
     "Milyen katonai és politikai helyzetben született a Nyilatkozat, és hogyan befolyásolja ez jogi érvelését?",
     "A szöveg mennyiben jogi dokumentum, és mennyiben mozgósító irat a hazai és külföldi közönség számára?",
     "Hogyan kell értékelni a Nyilatkozat hitelességét, ha szerzői a Habsburgok lépéseit bírálják, saját döntéseiket azonban nem?"
    ]
   },
   {
    "id": "9a6cab7b-80d8-5451-974f-8ba66ae74887",
    "cim": "A Kommunista kiáltvány (1848) és a Rerum Novarum (1891)",
    "kerdesek": [
     "Milyen európai társadalmi feszültségekre válaszolt a Kommunista kiáltvány 1848-ban, és hogyan viszonyultak ezek a magyar reformkor kérdéseihez?",
     "Miben különbözött a magyar polgári átalakulás társadalmi bázisa a nyugat európai munkásmozgalom bázisától?",
     "Hogyan mutatja a két forrás együtt a 19. századi társadalmi kérdés eltérő politikai válaszait?"
    ]
   }
  ],
  "ervek": [
   "A reformkor követelései azért válhattak 1848-ban gyorsan törvénnyé, mert évtizedes megyei és országgyűlési vita készítette elő őket, nem a forradalom pillanata szülte a programot.",
   "Széchenyi és Kossuth vitája nem a célokról, hanem az ütemről és a társadalmi bázisról szólt, ezért mindkét program elemei beépültek az áprilisi törvényekbe.",
   "A megyerendszer kettős szerepe magyarázza, hogy ugyanazok az intézmények fékezték és hordozták a reformot, a rendi ellenállás hagyománya a nemzeti önvédelem alapjává vált.",
   "Az áprilisi törvények hiányosságai, a cenzusos választójog és a nemzetiségi kérdés rendezése, a szabadságharc belső feszültségeinek forrásai voltak.",
   "A vereség ellenére a társadalmi vívmányok fennmaradása azt bizonyítja, hogy a polgári átalakulás jogi alapjai erősebbek voltak a katonai erőviszonyoknál."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Mi volt az érdekegyesítés eszméjének lényege?",
    "valaszvazlat": "Kossuth szerint a nemesség és a jobbágyság érdekei a reformban találkoznak, a nemességnek önként kell lemondania kiváltságairól. Így a társadalmi átalakulás nem forradalmi erőszakkal, hanem a nemzet egységének megteremtésével valósulhat meg."
   },
   {
    "kerdes": "Hogyan működött a követutasítás rendszere?",
    "valaszvazlat": "A vármegye közgyűlése kötelező utasítást adott országgyűlési követeinek, akik attól nem térhettek el. Ezért a reformok sorsa a megyegyűlések döntésein múlt, a kormányzat pedig a főispánokon keresztül próbálta befolyásolni a megyéket."
   },
   {
    "kerdes": "Melyek voltak az áprilisi törvények legfontosabb rendelkezései?",
    "valaszvazlat": "A törvények eltörölték a jobbágyterheket állami kárpótlással, kimondták a közteherviselést és a törvény előtti egyenlőséget. Létrehozták a felelős magyar kormányt és a népképviseleti országgyűlést, Erdély unióját pedig törvénybe iktatták."
   },
   {
    "kerdes": "Miért jelentett fordulópontot a Függetlenségi Nyilatkozat?",
    "valaszvazlat": "A Nyilatkozat 1849. április 14-én kimondta a Habsburg ház trónfosztását és Magyarország teljes függetlenségét. Ezzel a szabadságharc célja a birodalmon belüli alkotmányos rendezésről a teljes elszakadásra változott, ami a tárgyalásos megoldást lehetetlenné tette."
   },
   {
    "kerdes": "Miért maradtak fenn az áprilisi törvények vívmányai a vereség után is?",
    "valaszvazlat": "A jobbágyfelszabadítás és a közteherviselés a birodalom modernizációját is szolgálták, visszaállításuk társadalmi ellenállást szült volna. Az abszolutista kormányzat ezért a politikai önállóságot felszámolta, a társadalmi átalakulás alapjait azonban megtartotta."
   }
  ],
  "hibak": [
   "Széchenyit és Kossuthot egymás ellenségeként bemutatni, holott céljaik nagyrészt közösek voltak, az ütemben és a bázisban különböztek.",
   "A reformkort 1848-cal kezdeni, figyelmen kívül hagyva az 1825-től zajló országgyűlési és megyei előkészítést.",
   "Az áprilisi törvényeket általános választójoggal társítani, holott a választójog cenzushoz kötődött és a nők kimaradtak belőle.",
   "A szabadságharc vereségét egyedül a világosi fegyverletétellel magyarázni, az orosz intervenció és a belső feszültségek említése nélkül.",
   "A Függetlenségi Nyilatkozatot 1848-ra datálni, holott 1849. április 14-én fogadták el Debrecenben."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a reformkor és 1848 kapcsolatának és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A reformkor kérdései, az intézmények, Széchenyi és Kossuth vitája, a pesti forradalom és a szabadságharc politikai eseményei."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A Hitel és a Függetlenségi Nyilatkozat összevetése, a szerzői szándék és a hitelesség vizsgálata."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A polgári átalakulás és a nemzeti önállóság összefüggésének összefoglalása."
   }
  ]
 },
 {
  "id": "emelt-2027-17",
  "sorszam": 17,
  "egyseg": "IV. Politikai berendezkedések a modern korban",
  "temakor": "IV. Politikai berendezkedések a modern korban",
  "temakorKod": 4,
  "cim": "A polgári nemzetállam jellemzői, alkotmányosság és jogegyenlőség (Németország, az Egyesült Államok, Magyarország)",
  "bontas": [
   "Németország",
   "az Egyesült Államok",
   "Magyarország"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be a polgári nemzetállam általános jellemzőit, a szuverenitás, az alkotmányosság és a jogegyenlőség összefüggését.",
   "Vizsgálja meg a német egység megvalósulásának sajátosságait és az alkotmányos rend korlátainak okait.",
   "Értelmezze az Egyesült Államok jogkiterjesztésének lépéseit a polgárháborútól a nők választójogáig.",
   "Hasonlítsa össze a magyar polgári állam kiépülését a német és amerikai példával a jogegyenlőség gyakorlata szempontjából."
  ],
  "reqs": [
   "4.7",
   "4.8",
   "4.9",
   "4.1"
  ],
  "leckek": [
   "4.7.2 Németország nagyhatalommá válása",
   "4.7.1 Az USA kialakulása és nagyhatalommá válása",
   "4.8.2 A kiegyezés tartalma és értékelése",
   "4.9.1 Nemzetiségek a dualizmus korában"
  ],
  "bevezetes": "A polgári nemzetállam a 19. század meghatározó államformája volt, amely a rendi kiváltságok helyébe az állampolgárok jogegyenlőségét, a személyes uralom helyébe pedig az alkotmányt és a képviseletet állította. Három eltérő út vezetett hozzá, Németországban felülről irányított egyesítés, Amerikában polgárháborúval kikényszerített jogkiterjesztés, Magyarországon pedig a kiegyezéssel rendezett belső önállóság. Feleletemben először a nemzetállam közös jellemzőit foglalom össze, ezután a három ország példáját vizsgálom, végül azt mérlegelem, hol maradt el a jogegyenlőség gyakorlata a kimondott elvektől. A három példa összevetése arra is rávilágít, hogy a nemzetállam nem egyetlen minta másolása volt, hanem minden ország saját történeti örökségéhez igazította a polgári elveket. A feleletben a források, a kiegyezési és a nemzetiségi törvények értelmezése is szerepet kap.",
  "targyalas": [
   {
    "cim": "A polgári nemzetállam jellemzői",
    "perc": 2,
    "pontok": [
     "A nemzetállam alapja a szuverenitás, az állam a saját területén kizárólagos hatalmat gyakorol, törvényeket alkot, adót szed és hadsereget tart fenn, a hatalom forrása pedig nem az uralkodó személye, hanem a nemzet közössége. A rendi állammal szemben a nemzetállam polgárai elvben egyenlők a törvény előtt, jogaikat alkotmány rögzíti, kötelességeik pedig mindenkit egyformán terhelnek. A közös nyelv, a közoktatás és a nemzeti kultúra az állam összetartozását erősítette, a vasút és a posta pedig a területi egységet tette kézzelfoghatóvá.",
     "Az alkotmányosság a hatalom gyakorlásának szabályozását jelentette, a törvényhozás, a kormány és a bíróságok hatáskörét írott szabályok rögzítették, az állampolgárok jogait pedig bíróság előtt lehetett érvényesíteni. A népképviseleti parlament, a rendszeres választások és a sajtó nyilvánossága a hatalom ellenőrzését szolgálták, a polgári törvénykönyvek pedig egységes jogot teremtettek az egész országban. A jogegyenlőség elve a személyi szabadságot, a tulajdon védelmét és a hivatali pályák megnyitását foglalta magában, a rendi születési előjogok helyébe a képesség és a vagyon lépett.",
     "A nemzetállam gazdasági alapja az egységes belső piac volt, a belső vámok eltörlése, a közös pénz és a mértékegységek egységesítése a kereskedelmet és az iparosodást segítette. Az állam a közoktatás, a közegészségügy és a közlekedés fejlesztésével egyre több feladatot vállalt, a hadkötelezettség pedig a polgárok és az állam kapcsolatát szorosabbra fűzte. A nacionalizmus eszméje az államot a nemzeti közösség kifejeződéseként értelmezte, ami a többségi nemzet nyelvét és kultúráját részesítette előnyben, a kisebbségek számára pedig gyakran asszimilációs nyomást jelentett.",
     "A polgári nemzetállam ellentmondása abban állt, hogy az egyenlőséget hirdette, miközben a politikai jogokat sokáig csak a férfiak szűkebb köre gyakorolhatta, a gyarmatok lakói pedig jogok nélkül álltak az európai államok uralma alatt. A nemzeti egység igénye a többnemzetiségű térségekben konfliktusokat szült, mert a határok ritkán követték a nyelvi határokat. A három vizsgált ország példája azt mutatja meg, hogyan jelentek meg ezek az általános vonások és ellentmondások eltérő történeti helyzetekben.",
     "A nemzetállam közigazgatása a szakképzett hivatalnoki karra épült, a közszolgálat pályái vizsgákhoz és képzettséghez kötődtek, a születési előjogok helyébe a szakmai alkalmasság lépett. Az egységes jogszabályok és a nyilvános költségvetés az állam működésének átláthatóságát szolgálták. A polgári állam ezzel a mindennapi élet szervezőjévé vált, az anyakönyvezéstől a közegészségügyig terjedő feladatokkal, amelyek a rendi államban ismeretlenek voltak."
    ]
   },
   {
    "cim": "Németország, az egyesítés felülről",
    "perc": 3,
    "pontok": [
     "A német egység nem forradalmi úton, hanem Poroszország vezetésével, három háború eredményeként valósult meg, 1864-ben Dánia, 1866-ban Ausztria, 1870 és 1871 között Franciaország legyőzésével. Otto von Bismarck kancellár a diplomáciát és a hadsereget egyaránt az egyesítés szolgálatába állította, a német államok szövetsége pedig 1871 januárjában Versailles-ban császársággá alakult I. Vilmos császárral az élén. A felülről irányított egyesítés következménye az volt, hogy a porosz katonai és hivatalnoki hagyományok az új állam szerkezetét is meghatározták.",
     "Az 1871-es alkotmány szövetségi államot hozott létre, a tagállamok megtartották saját kormányukat, a birodalmi gyűlés, a Reichstag képviselőit pedig általános és egyenlő férfi választójog alapján választották, ami Európában ekkor haladó megoldásnak számított. A végrehajtó hatalom azonban nem a parlamentnek felelt, a kancellárt a császár nevezte ki és csak neki tartozott felelősséggel, a hadsereg pedig a császár személyes irányítása alatt állt. A német alkotmányosság tehát a képviselet és a tekintélyuralmi végrehajtás keveréke volt, a parlament törvényeket alkothatott, de a kormányt nem buktathatta meg.",
     "A jogegyenlőség terén a császárság egységes polgári törvénykönyvet alkotott 1900-ban hatályba lépő formájában, a zsidók emancipációja 1871-ben törvénybe került, a belső vámok megszűntek és a közös pénz, a márka, az egységes piacot erősítette. Bismarck az 1880-as években betegségi, baleseti és nyugdíjbiztosítást vezetett be, ezzel a szociális állam európai előfutárává vált, célja azonban a munkásmozgalom leszerelése is volt. A katolikus egyház elleni kultúrharc és a lengyel kisebbség germanizálása azt mutatta, hogy az állam a nemzeti egységet a kisebbségek rovására is érvényesítette.",
     "A német nemzetállam ereje a gyors iparosodásban, a tudományos és technikai fejlődésben és a közoktatás színvonalában mutatkozott meg, az ország a századfordulóra Európa vezető ipari hatalmává vált. Gyengesége a demokratikus ellenőrzés hiánya volt, a császár és a katonai vezetés döntéseit a parlament nem korlátozhatta, a külpolitika pedig a gyarmati terjeszkedés és a fegyverkezési verseny felé sodródott. A német példa tanulsága, hogy a nemzeti egység és a gazdasági modernizáció megvalósulhatott a teljes demokratizálódás nélkül is, ez az egyoldalúság azonban a 20. század válságaihoz vezetett.",
     "A német szociális törvényhozás európai mintává vált, a kötelező biztosítások a munkások betegség, baleset és öregség elleni védelmét szolgálták. Bismarck célja kettős volt, a munkásság helyzetének javítása és a szociáldemokrácia visszaszorítása egyszerre szerepelt számításában. A szociális állam elemei így a nemzetállam keretei között jelentek meg, a jogegyenlőség gazdasági tartalommal is bővült, bár a politikai jogok korlátozása fennmaradt."
    ]
   },
   {
    "cim": "Az Egyesült Államok, jogkiterjesztés polgárháborúval",
    "perc": 2,
    "pontok": [
     "Az Egyesült Államok nemzetállammá válásának döntő kérdése a rabszolgaság volt, a déli államok ültetvényes gazdasága rabszolgamunkára épült, az északi államokban viszont a bérmunkára alapozott iparosodás vált meghatározóvá. Abraham Lincoln elnökké választása 1860-ban a déli államok elszakadásához vezetett, a polgárháború 1861 és 1865 között a szövetség egységéért és végül a rabszolgaság megszüntetéséért folyt. A háború több mint hatszázezer áldozatot követelt, a szövetségi kormány győzelme azonban végleg eldöntötte, hogy az államok nem szakadhatnak ki az unióból.",
     "A polgárháború után elfogadott alkotmánymódosítások a jogegyenlőség alkotmányos alapjait teremtették meg, a tizenharmadik módosítás 1865-ben eltörölte a rabszolgaságot, a tizennegyedik 1868-ban minden, az ország területén született személy állampolgárságát és a törvény előtti egyenlő védelmet rögzítette. A tizenötödik módosítás 1870-ben megtiltotta a választójog faji alapon történő megtagadását, a fekete férfiak szavazhattak és hivatalt viselhettek. A jogkiterjesztés ezzel az alkotmány szövegébe került, érvényesülése azonban a déli államok ellenállásába ütközött.",
     "A déli államok a századfordulóra vagyoni és műveltségi cenzusokkal, megfélemlítéssel és erőszakkal gyakorlatilag megfosztották a fekete lakosságot a szavazati jogtól, a faji elkülönítés törvényei pedig az egyenlő védelem elvét üresítették ki. Az őslakos indiánok földjeit a szövetségi kormány elvette, a bevándorlók milliói viszont a Homestead törvény 1862-es elfogadásával földhöz juthattak és állampolgárságot szerezhettek. Az amerikai példa azt mutatja, hogy az alkotmányos jogok kimondása és tényleges érvényesülése között hosszú küzdelem húzódott, a nők választójoga is csak 1920-ban, a tizenkilencedik módosítással vált általánossá.",
     "Az Egyesült Államok a 19. század végére gazdasági nagyhatalommá vált, a vasútépítés, a bevándorlás és a nyersanyagok bősége a belső piacot és az ipart egyaránt növelte. A föderatív szerkezet és a bírói jogvédelem a polgári nemzetállam működőképes modelljét adta, a Legfelsőbb Bíróság döntései azonban a faji elkülönítést évtizedekig védték. A jogegyenlőség amerikai története ezért nem egyenes vonalú haladás, hanem az alkotmányos elvek és a társadalmi gyakorlat közötti állandó feszültség története, amely a 20. századi polgárjogi mozgalmakban folytatódott.",
     "Az amerikai belső piac egysége a vasút és a távíró hálózatával vált teljessé, a kontinensnyi ország gazdasági egysége a polgárháború után gyorsult fel. A bevándorlás milliói a munkaerőt és a fogyasztók tömegét adták, az állampolgárság megszerzésének lehetősége pedig az integráció eszközévé vált. Az amerikai nemzetállam ereje ebben a befogadóképességben állt, gyengesége viszont a faji egyenlőtlenség tartós fennmaradásában mutatkozott meg."
    ]
   },
   {
    "cim": "Magyarország, polgári állam a dualizmus keretei között",
    "perc": 3,
    "pontok": [
     "Magyarország polgári átalakulásának jogi alapjait az 1848-as áprilisi törvények teremtették meg, a jobbágyfelszabadítás, a közteherviselés és a felelős kormány a nemzetállam intézményeit hozta létre. A szabadságharc veresége után az abszolutizmus időszaka következett, a kiegyezés 1867-ben, az 1867. évi XII. törvénycikkel rendezte Magyarország viszonyát Ausztriához. A közös uralkodó, a közös külügy, hadügy és pénzügy mellett Magyarország belső önállóságot kapott, saját parlamenttel és kormánnyal, a szuverenitás azonban a közös ügyek miatt korlátozott maradt.",
     "A dualizmus évtizedeiben a polgári állam intézményei kiépültek, az igazságszolgáltatás elvált a közigazgatástól, a bíróságok függetlenségét törvény rögzítette, Eötvös József népoktatási törvénye 1868-ban a tankötelezettséget vezette be. Az 1867. évi XVII. törvénycikk a zsidók emancipációját mondta ki, teljes polgári és politikai jogegyenlőséget adva, a kereskedelem és az ipar szabadsága pedig a gazdasági fejlődést segítette. Budapest 1873-as egyesítésével világvárossá fejlődött, a vasúthálózat és a hitelrendszer az egységes belső piacot erősítette, Magyarország a Monarchia élelmiszer és nyersanyag szállítójából egyre inkább iparosodó országgá vált.",
     "A jogegyenlőség korlátai a választójog szűkösségében és a nemzetiségi kérdésben mutatkoztak meg, a cenzusos választójog a lakosság kis részét engedte szavazni, a nők politikai jogok nélkül maradtak. Az 1868. évi XLIV. nemzetiségi törvény egyetlen politikai magyar nemzetet ismert el, a nemzetiségek nyelvhasználati jogait az oktatásban és a közigazgatásban részben biztosította, a gyakorlatban azonban a magyarosító törekvések, különösen az iskolákban, a törvény szellemét gyengítették. A román, szlovák, szerb és horvát közösségek politikai szerveződéseit a kormányzat korlátozta, a nemzeti egység eszméje így a többségi nemzet államává tette az országot.",
     "A magyar nemzetállam sajátossága a birodalmi keret volt, az ország a közös ügyek miatt nem rendelkezett önálló külpolitikával és hadsereggel, a gazdasági kiegyezés feltételei pedig tízévente újratárgyalandók voltak. A politikai rendszer stabilitását a Szabadelvű Párt hosszú kormányzása adta, az ellenzék a közös ügyek és a választójog kérdésében szerveződött. A dualizmus mérlege kettős, a polgári jogrend, a gazdasági fejlődés és a kulturális felvirágzás mellett a nemzetiségi kérdés rendezetlensége és a szűk választójog a rendszer legitimációját gyengítette, és a Monarchia felbomlásának egyik okává vált.",
     "A dualizmus kori Magyarország kulturális felvirágzása a polgári állam keretei között zajlott, a millenniumi ünnepségek 1896-ban az ország ezeréves államiságát hirdették, a tudomány és a művészet intézményei európai színvonalat értek el. A közoktatás terjedése az írástudást növelte, a sajtó és a könyvkiadás a polgári nyilvánosságot erősítette. A kulturális fejlődés és a nemzetiségi feszültségek együttélése a korszak kettősségét mutatja, a modernizáció eredményei és a rendezetlen kérdések egyszerre voltak jelen."
    ]
   },
   {
    "cim": "Összehasonlítás és mérleg",
    "perc": 2,
    "pontok": [
     "A három ország közös vonása a polgári jogrend kiépülése volt, alkotmány, népképviseleti parlament, egységes jog és belső piac jellemezte mindegyiket, a rendi kiváltságok mindenhol megszűntek. Különbségük a hatalom ellenőrzésében állt, Amerikában a bíróságok és a föderatív szerkezet erősen korlátozták a kormányt, Németországban a végrehajtó hatalom a parlament felett állt, Magyarországon pedig a közös ügyek korlátozták a szuverenitást. A választójog Amerikában és Németországban a férfiak számára általánossá vált, Magyarországon a cenzus miatt szűk maradt, a nők jogai mindenhol csak a 20. században rendeződtek.",
     "A jogegyenlőség gyakorlata mindhárom országban elmaradt az elvektől, Amerikában a faji elkülönítés, Németországban a kisebbségek germanizálása és az antiszemitizmus, Magyarországon a nemzetiségek jogainak korlátozása mutatta a nemzetállam árnyoldalát. A nemzeti egység eszméje összetartó erő volt, de a többség államává tette az országokat, a kisebbségek védelme csak a 20. században vált nemzetközi normává. A polgári nemzetállam történeti jelentősége mégis abban áll, hogy a jogegyenlőség elvét kimondta és intézményesítette, így a kizárt csoportok később erre az elvre hivatkozva követelhették jogaikat.",
     "A mérleg szerint a nemzetállam a modern állam alapformáját teremtette meg, amelyben a polgárok jogai alkotmányban rögzülnek és bíróság előtt érvényesíthetők. A három példa azt is megmutatja, hogy az alkotmányosság minősége nem a szövegen, hanem a hatalom tényleges ellenőrzésén és a jogok gyakorlati érvényesülésén múlik. A német felülről irányított, az amerikai polgárháborús és a magyar kiegyezéses út egyaránt azt bizonyítja, hogy a jogegyenlőség nem egyszeri vívmány, hanem folyamatos politikai küzdelem eredménye.",
     "A nemzetállam eszméje a 20. században válságba került, a két világháború és a kisebbségi konfliktusok az elv határait mutatták meg. A második világháború után az európai integráció és az emberi jogok nemzetközi védelme a nemzetállam korlátainak meghaladására tett kísérletet jelentett. A 19. századi nemzetállam öröksége mégis tartós, az alkotmányosság és a jogegyenlőség elvei a mai államok alapjai maradtak."
    ]
   }
  ],
  "kovetkeztetes": "A polgári nemzetállam a szuverenitás, az alkotmányosság és a jogegyenlőség összekapcsolásával teremtette meg a modern állam alapjait. Németország felülről irányított egyesítése, az Egyesült Államok polgárháborúval kikényszerített jogkiterjesztése és Magyarország kiegyezéses önállósága három eltérő utat mutat, közös bennük a polgári jogrend kiépülése. Mindhárom országban elmaradt azonban a gyakorlat a kimondott elvektől, a kisebbségek és a nők jogai csak később rendeződtek. A nemzetállam öröksége ezért egyszerre intézményi vívmány és a jogegyenlőség befejezetlen ígérete. A három út összevetése a mai Európa államainak megértéséhez is kulcsot ad, mert a nemzeti és az alkotmányos hagyományok máig hatnak.",
  "fogalmak": [
   {
    "fogalom": "nemzetállam",
    "magyarazat": "Olyan állam, amely a nemzeti közösség politikai szervezeteként értelmezi magát, polgárai elvben egyenlők a törvény előtt."
   },
   {
    "fogalom": "szuverenitás",
    "magyarazat": "Az állam kizárólagos hatalma saját területén, törvényalkotás, adóztatás és hadsereg fenntartása formájában."
   },
   {
    "fogalom": "alkotmányosság",
    "magyarazat": "A hatalom gyakorlásának alkotmányos szabályokhoz kötése, az intézmények hatáskörének és az állampolgári jogoknak a rögzítése."
   },
   {
    "fogalom": "jogegyenlőség",
    "magyarazat": "Az elv, amely szerint minden állampolgár egyenlő a törvény előtt, születési kiváltságok nélkül."
   },
   {
    "fogalom": "emancipáció",
    "magyarazat": "Egy társadalmi csoport, például a zsidóság, polgári és politikai jogegyenlőségének törvényi kimondása."
   },
   {
    "fogalom": "nacionalizmus",
    "magyarazat": "Eszme, amely a nemzetet tekinti a politikai közösség alapjának, és a nemzeti egységet és önállóságot hirdeti."
   },
   {
    "fogalom": "asszimiláció",
    "magyarazat": "A kisebbségek beolvadása a többségi nemzet nyelvébe és kultúrájába, gyakran állami nyomás hatására."
   },
   {
    "fogalom": "föderáció",
    "magyarazat": "Szövetségi állam, amelyben a hatalom a központi kormány és a tagállamok között oszlik meg."
   },
   {
    "fogalom": "kiegyezés",
    "magyarazat": "Az 1867-es megállapodás Ausztria és Magyarország között, amely a közös ügyek mellett magyar belső önállóságot adott."
   },
   {
    "fogalom": "közös ügyek",
    "magyarazat": "A dualizmusban közösen intézett külügy, hadügy és az ezeket fedező pénzügy."
   }
  ],
  "evszamok": [
   {
    "ev": "1848",
    "esemeny": "Az áprilisi törvények Magyarországon, a polgári átalakulás jogi alapjai."
   },
   {
    "ev": "1861–1865",
    "esemeny": "Az amerikai polgárháború."
   },
   {
    "ev": "1865",
    "esemeny": "A tizenharmadik alkotmánymódosítás, a rabszolgaság eltörlése az Egyesült Államokban."
   },
   {
    "ev": "1866",
    "esemeny": "A königgrätzi csata, Poroszország győzelme Ausztria felett."
   },
   {
    "ev": "1867",
    "esemeny": "A kiegyezés, az 1867. évi XII. törvénycikk és a zsidó emancipáció."
   },
   {
    "ev": "1868",
    "esemeny": "A magyar nemzetiségi törvény és népoktatási törvény, az amerikai tizennegyedik módosítás."
   },
   {
    "ev": "1871",
    "esemeny": "A Német Császárság megalakulása, az egységes német alkotmány."
   },
   {
    "ev": "1873",
    "esemeny": "Budapest létrejötte Pest, Buda és Óbuda egyesítésével."
   },
   {
    "ev": "1900",
    "esemeny": "Az egységes német polgári törvénykönyv hatálybalépése."
   },
   {
    "ev": "1920",
    "esemeny": "A tizenkilencedik módosítás, a nők választójoga az Egyesült Államokban."
   }
  ],
  "szemelyek": [
   {
    "nev": "Otto von Bismarck",
    "szerep": "Porosz, majd német kancellár, a német egység felülről irányított megvalósítója."
   },
   {
    "nev": "I. Vilmos",
    "szerep": "Porosz király, 1871-től német császár, a császárság államfője."
   },
   {
    "nev": "Abraham Lincoln",
    "szerep": "Az Egyesült Államok elnöke, a polgárháború idején a szövetség egységének és a rabszolgaság eltörlésének vezetője."
   },
   {
    "nev": "Deák Ferenc",
    "szerep": "Magyar politikus, a kiegyezés jogi és politikai előkészítője."
   },
   {
    "nev": "Eötvös József",
    "szerep": "Kultuszminiszter, a népoktatási és a nemzetiségi törvény liberális szellemű előkészítője."
   },
   {
    "nev": "Andrássy Gyula",
    "szerep": "Az első dualizmuskori magyar miniszterelnök, később közös külügyminiszter."
   },
   {
    "nev": "Ferenc József",
    "szerep": "Osztrák császár és magyar király, a dualista rendszer uralkodója."
   }
  ],
  "forrasok": [
   {
    "id": "037e0cd6-8054-500f-b191-76b7a65a7411",
    "cim": "Az 1867. évi XII. törvénycikk és a dualizmus pártrendszere",
    "kerdesek": [
     "Milyen politikai helyzetben rögzítették a közös ügyeket, és hogyan tükröződik ez a törvény kompromisszumos jellegében?",
     "A törvény mennyiben biztosít magyar önállóságot, és mely rendelkezései korlátozzák a szuverenitást?",
     "Hogyan befolyásolta a szűk választójog a dualizmus pártrendszerének hitelességét és a rendszer legitimációját?"
    ]
   },
   {
    "id": "3e04c5bf-439e-5fc8-b39f-c14ed3fd91e5",
    "cim": "Az 1867. évi XVII. és az 1868. évi XLIV. törvénycikk",
    "kerdesek": [
     "Az emancipációs törvény szándéka mennyiben liberális elvi, és mennyiben a társadalmi integráció érdeke?",
     "Hogyan viszonyul a nemzetiségi törvény egy politikai nemzet fogalma a nemzetiségek tényleges nyelvhasználati jogaihoz?",
     "Miért vált az egyik törvény a polgári egyenlőség lépésévé, a másik pedig tartós viták forrásává?"
    ]
   },
   {
    "id": "bf60cad8-f92b-5f0b-80a5-1a4a6313cb45",
    "cim": "Wilson elnök 14 pontja (1918)",
    "kerdesek": [
     "Milyen helyzetben hirdette meg Wilson a nemzeti önrendelkezés elvét, és kiket szólított meg elsősorban?",
     "Hogyan viszonyul a nemzetállam 19. századi eszméje Wilson 1918-as programjához?",
     "Milyen feszültségek keletkeztek abból, hogy a nemzeti határok és a nyelvi határok Közép Európában nem estek egybe?"
    ]
   }
  ],
  "ervek": [
   "A nemzetállam közös jellemzői mindenhol megjelentek, az eltérések a hatalom ellenőrzésének mértékében és a jogkiterjesztés ütemében álltak.",
   "A német egyesítés felülről irányított jellege magyarázza, hogy a gazdasági modernizáció és a demokratizálódás üteme elvált egymástól.",
   "Az amerikai jogkiterjesztés azt mutatja, hogy az alkotmányos elvek kimondása és érvényesülése között évtizedes küzdelem húzódhat.",
   "A magyar példa sajátossága a birodalmi keret, a polgári jogrend kiépült, a szuverenitás azonban a közös ügyek miatt korlátozott maradt.",
   "A jogegyenlőség mérlegét nem a törvények szövege, hanem a kisebbségek, a nők és a szegények tényleges helyzete alapján kell megvonni."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Melyek a polgári nemzetállam legfontosabb jellemzői?",
    "valaszvazlat": "A nemzetállam szuverén, polgárai elvben egyenlők a törvény előtt, hatalmát alkotmány szabályozza és népképviseleti parlament ellenőrzi. Egységes jog, belső piac, közoktatás és nemzeti hadsereg jellemzi, a rendi kiváltságok helyébe az állampolgári jogok lépnek."
   },
   {
    "kerdes": "Miben állt a német alkotmányosság korlátja?",
    "valaszvazlat": "A Reichstagot általános férfi választójoggal választották, a kancellár azonban csak a császárnak felelt, a parlament nem buktathatta meg a kormányt. A hadsereg a császár irányítása alatt állt, így a képviselet és a tekintélyuralmi végrehajtás keveredett."
   },
   {
    "kerdes": "Hogyan terjesztette ki az Egyesült Államok a jogegyenlőséget a polgárháború után?",
    "valaszvazlat": "A tizenharmadik módosítás eltörölte a rabszolgaságot, a tizennegyedik az állampolgárságot és az egyenlő védelmet, a tizenötödik a faji alapú választójogi tilalmat rögzítette. A déli államok gyakorlata azonban évtizedekig kiüresítette ezeket a jogokat, a nők választójoga 1920-ban vált általánossá."
   },
   {
    "kerdes": "Hogyan rendezte az 1868-as magyar nemzetiségi törvény a nemzetiségek helyzetét?",
    "valaszvazlat": "A törvény egyetlen politikai magyar nemzetet ismert el, a nemzetiségek nyelvhasználatát az oktatásban és a közigazgatásban részben biztosította. A gyakorlatban a magyarosító törekvések gyengítették a törvény szellemét, ezért a nemzetiségek a rendezést elégtelennek tartották."
   },
   {
    "kerdes": "Miért tekinthető a kiegyezés korlátozott szuverenitásnak?",
    "valaszvazlat": "Magyarország belső önállóságot, saját parlamentet és kormányt kapott, a külügy, a hadügy és az ezeket fedező pénzügy azonban közös maradt. Az ország így nem rendelkezett önálló külpolitikával és hadsereggel, a gazdasági feltételeket pedig időszakonként újra kellett tárgyalni."
   }
  ],
  "hibak": [
   "A nemzetállamot és a demokráciát azonosítani, holott a nemzetállam tekintélyuralmi végrehajtással is működhetett, ahogyan Németországban.",
   "A német egységet forradalmi vívmányként bemutatni, figyelmen kívül hagyva Bismarck felülről irányított, háborúkra épülő útját.",
   "Az amerikai rabszolgaság eltörlését a polgárháború egyetlen okaként megnevezni, a szövetség egységének kérdése nélkül.",
   "A magyar nemzetiségi törvényt a nemzetiségek teljes egyenlőségeként értelmezni, az egy politikai nemzet fogalma és a gyakorlat említése nélkül.",
   "A kiegyezést teljes függetlenségként bemutatni, a közös ügyek szuverenitást korlátozó szerepe nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a nemzetállam fogalmának és a három példa ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 12,
    "leiras": "A nemzetállam jellemzői, a német, az amerikai és a magyar út, végül az összehasonlító mérleg."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 4,
    "leiras": "A kiegyezési és a nemzetiségi törvények összevetése, a szerzői szándék és a gyakorlat vizsgálata."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A jogegyenlőség vívmányainak és befejezetlen ígéreteinek összefoglalása."
   }
  ]
 },
 {
  "id": "emelt-2027-18",
  "sorszam": 18,
  "egyseg": "IV. Politikai berendezkedések a modern korban",
  "temakor": "IV. Politikai berendezkedések a modern korban",
  "temakorKod": 4,
  "cim": "Az Európai Unió (kialakulása és működése) és Magyarország az Európai Unióban",
  "bontas": [
   "Az Európai Unió kialakulása",
   "Az Európai Unió működése",
   "Magyarország az Európai Unióban"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be az európai integráció kialakulásának lépéseit a szén és acélközösségtől az Európai Unióig.",
   "Értelmezze az Európai Unió intézményeinek és döntéshozatalának működését, a szupranacionális és kormányközi elemek viszonyát.",
   "Vizsgálja meg Magyarország csatlakozásának útját, a tagság előnyeit és kötelezettségeit.",
   "Mérlegelje az integráció vitáit a szuverenitás, a szolidaritás és a közös értékek szempontjából."
  ],
  "reqs": [
   "7.1",
   "6.2"
  ],
  "leckek": [
   "7.1.2 Az Európai Unió legfontosabb intézményei",
   "7.1.1 A közép-európai régió sajátos problémái",
   "6.2.1 Rendszerváltás Közép-Kelet-Európában"
  ],
  "bevezetes": "Az Európai Unió a második világháború utáni Európa legfontosabb politikai vállalkozása, amely a háborúk megelőzését és a gazdasági együttműködést intézményes formába öntötte. Kialakulása nem egyetlen szerződés műve, hanem évtizedes lépések sorozata, amelyben a tagállamok szuverenitásuk egy részét közösen gyakorolják. Magyarország számára a csatlakozás a rendszerváltoztatás utáni nyugati integráció beteljesülését jelentette, egyben folyamatos alkalmazkodást is követel. Feleletemben először az integráció kialakulását követem nyomon, ezután az Unió működését mutatom be, végül Magyarország tagságának tapasztalatait és az integráció vitáit mérlegelem. Az Unió történetének vizsgálata a jelenlegi viták megértéséhez is szükséges, mert a szuverenitásról és a szolidaritásról szóló érvek gyökerei az alapítás évtizedeire nyúlnak vissza.",
  "targyalas": [
   {
    "cim": "Az integráció kezdetei, a Schuman tervtől a római szerződésekig",
    "perc": 2,
    "pontok": [
     "A második világháború után Európa romokban állt, a hidegháború kialakulása pedig a kontinens kettéosztásával fenyegetett, a nyugati államok számára a béke megőrzése és az újjáépítés egyaránt sürgető feladattá vált. Az Egyesült Államok Marshall terve 1947-től gazdasági segítséget nyújtott, cserébe az európai államok együttműködését várta el, az Európa Tanács 1949-ben az emberi jogok védelmét tűzte zászlajára. A francia és német megbékélés kérdése állt a középpontban, mert a két ország ellenségeskedése három háborúhoz vezetett három emberöltő alatt.",
     "Robert Schuman francia külügyminiszter 1950. május 9-én javasolta a francia és német szén és acéltermelés közös ellenőrzés alá helyezését, Jean Monnet gyakorlati terve alapján. A szén és az acél a hadiipar alapanyaga volt, közös ellenőrzésük a háborút anyagilag lehetetlenné kívánta tenni, a javaslatot Németország, Olaszország és a Benelux államok elfogadták. Az Európai Szén és Acélközösség 1951-ben, a párizsi szerződéssel jött létre, és először hozott létre nemzetek feletti, szupranacionális intézményt, amelynek döntései a tagállamokra nézve kötelezők voltak.",
     "A szén és acélközösség sikere után a hat alapító állam 1957-ben Rómában két szerződést írt alá, az Európai Gazdasági Közösség és az Európai Atomenergia Közösség létrehozásáról. A gazdasági közösség célja a közös piac volt, a belső vámok fokozatos eltörlésével, a közös külső vámtarifával és a mezőgazdaság közös szabályozásával. A római szerződések a négy szabadság elvét rögzítették, az áruk, a szolgáltatások, a tőke és a munkaerő szabad mozgását, amely az integráció gazdasági magjává vált.",
     "Az integráció első évtizedei a vámunió megvalósulását hozták 1968-ra, a közös agrárpolitika pedig a mezőgazdasági termelők jövedelmét védte, jelentős költségvetési kiadások árán. Nagy Britannia, Írország és Dánia 1973-ban csatlakozott, a közösség ezzel kilenc tagúvá bővült, a döntéshozatal azonban sokáig az egyhangúság elvére épült, ami lassította a közös cselekvést. Az Európai Parlament képviselőit 1979-től közvetlenül választják, ezzel a demokratikus legitimáció erősödött, bár a Parlament hatásköre ekkor még korlátozott maradt.",
     "Az integráció gazdasági eredményei a kereskedelem növekedésében mutatkoztak meg, a tagállamok közötti forgalom a vámunió után gyorsan bővült, a közös agrárpolitika pedig az élelmiszer ellátás biztonságát szolgálta. A közös piac a vállalatok számára nagyobb piacot és élesebb versenyt jelentett, a fogyasztók számára alacsonyabb árakat és szélesebb választékot. A gazdasági előnyök mellett a közös szabályok a környezetvédelem és a fogyasztóvédelem terén is egységes színvonalat teremtettek."
    ]
   },
   {
    "cim": "Az egységes piactól az Európai Unióig",
    "perc": 3,
    "pontok": [
     "Az 1980-as években az integráció új lendületet kapott, az Egységes Európai Okmány 1986-ban az egységes belső piac megteremtését tűzte ki célul 1992-ig, Jacques Delors bizottsági elnöksége alatt. A belső piac a vámok eltörlésén túl a technikai akadályok, a közbeszerzési korlátok és a szolgáltatások korlátozásainak lebontását jelentette, a minősített többségű szavazás kiterjesztése pedig a döntéshozatalt gyorsította. Spanyolország és Portugália 1986-os csatlakozásával a közösség tizenkét tagúvá vált, a déli bővítés a demokratizálódást is támogatta.",
     "A hidegháború vége és Németország újraegyesítése 1990-ben új helyzetet teremtett, a maastrichti szerződés 1992-ben létrehozta az Európai Uniót, és a gazdasági együttműködés mellé a közös kül és biztonságpolitikát, valamint a bel és igazságügyi együttműködést állította. A szerződés bevezette az uniós polgárságot, amely a tagállami állampolgárságot egészíti ki szabad mozgási és választási jogokkal, és a gazdasági és pénzügyi unió menetrendjét is rögzítette. Az euró 1999-ben számlapénzként, 2002-ben készpénzként jelent meg, a közös pénz a belső piac betetőzését jelentette az azt vállaló tagállamok számára.",
     "Az Unió bővítése a közép és kelet európai országok felé a koppenhágai kritériumok alapján történt, amelyeket 1993-ban fogalmaztak meg, a demokrácia, a jogállamiság, az emberi jogok és a működő piacgazdaság feltételeivel. Ausztria, Finnország és Svédország 1995-ben csatlakozott, a keleti bővítés tárgyalásai 1998-ban kezdődtek meg az első jelöltekkel. A lisszaboni szerződés 2007-ben, 2009-es hatálybalépéssel egyszerűsítette a döntéshozatalt, megerősítette az Európai Parlament szerepét, és létrehozta az Európai Tanács állandó elnökének tisztségét, miközben az Unió jogi személyiséget kapott.",
     "A schengeni együttműködés a határellenőrzések eltörlésével a szabad mozgást tette kézzelfoghatóvá, a külső határok közös védelme és a vízumpolitika összehangolása árán. Az integráció mélyülése és bővülése egyszerre zajlott, a kettő közötti feszültség a döntéshozatal reformjait sürgette, mert a huszonhét tagú Unióban az egyhangúság egyre nehezebben működött. Az Egyesült Királyság kilépése 2020-ban azt mutatta, hogy az integráció nem visszafordíthatatlan folyamat, a tagság előnyeiről szóló vita a tagállamok belpolitikájának állandó elemévé vált.",
     "Az euró bevezetése a pénzügyi unió betetőzése volt, a közös pénz a váltási költségeket megszüntette és az árak összehasonlíthatóságát segítette. A közös monetáris politika azonban megfosztotta a tagállamokat az önálló kamat és árfolyam politika eszközeitől, a gazdasági válságok kezelése ezért közös szabályokat igényelt. Az euróövezet tapasztalata azt mutatja, hogy a gazdasági integráció mélyülése politikai együttműködést követel, a közös pénz közös felelősséget is jelent."
    ]
   },
   {
    "cim": "Az Európai Unió működése és intézményei",
    "perc": 2,
    "pontok": [
     "Az Unió működését az intézmények közötti egyensúly jellemzi, az Európai Bizottság a közös érdek képviselője, jogszabályokat kezdeményez és a szerződések őreként felügyeli a jog betartását. Az Európai Parlament a polgárok közvetlenül választott testülete, a Tanáccsal együtt fogadja el a jogszabályokat és a költségvetést, a Bizottság elnökét pedig megválasztja. Az Európai Tanács a tagállamok állam és kormányfőiből áll, az Unió általános politikai irányait határozza meg, az Európai Unió Tanácsa pedig a tagállami minisztereket tömöríti szakterületek szerint.",
     "A rendes jogalkotási eljárásban a Bizottság javaslatát a Parlament és a Tanács együtt tárgyalja, a Tanácsban a legtöbb területen minősített többség dönt, amely a tagállamok számát és lakosságát egyaránt figyelembe veszi. Az egyhangúság megmaradt a külpolitika, az adóügyek és a szerződések módosítása területén, ezeken a területeken minden tagállam vétójoga érvényesül. Az Európai Unió Bírósága az uniós jog egységes értelmezését biztosítja, ítéletei a tagállamokra kötelezők, a nemzeti bíróságok pedig az uniós jog elsőbbségét alkalmazzák a belső joggal szemben.",
     "Az Unió hatáskörei a szubszidiaritás elvén alapulnak, amely szerint a döntéseket a polgárokhoz legközelebbi szinten kell meghozni, uniós szinten csak akkor, ha a cél tagállami eszközökkel nem érhető el. Kizárólagos uniós hatáskör a vámunió és a közös kereskedelempolitika, megosztott hatáskör a belső piac, a mezőgazdaság és a környezetvédelem, a tagállamok hatáskörében marad többek között az oktatás szervezése és a nemzeti biztonság. Az Európai Központi Bank az euróövezet monetáris politikáját irányítja függetlenül, az Európai Számvevőszék pedig a költségvetés felhasználását ellenőrzi.",
     "Az uniós költségvetés a tagállamok befizetéseiből és a közös bevételekből áll, legnagyobb tételei a közös agrárpolitika és a kohéziós politika, amely a fejletlenebb régiók felzárkóztatását szolgálja. A döntéshozatal demokratikus hiányáról szóló vita azt kifogásolja, hogy a polgárok számára távoli intézmények döntenek, a nemzeti parlamentek ellenőrző szerepe és az európai polgári kezdeményezés ezt a hiányt enyhíti. Az Unió működésének lényege a közös érdek és a tagállami érdekek egyeztetése, amelyben a kompromisszum keresése a rendszer állandó jellemzője.",
     "Az uniós jog elsőbbsége a mindennapi életben is érvényesül, a nemzeti bíróságok az uniós szabályokat alkalmazzák, a polgárok pedig az uniós jogokra hivatkozhatnak a tagállami hatóságokkal szemben. Az előzetes döntéshozatali eljárásban a nemzeti bíróságok kérdést intézhetnek az Unió Bíróságához, ezzel az egységes jogértelmezés biztosított. A jogi integráció az Unió legsajátosabb vonása, amely a nemzetközi szervezetek közül kiemeli, mert szabályai közvetlenül hatnak a polgárok jogaira."
    ]
   },
   {
    "cim": "Magyarország az Európai Unióban",
    "perc": 3,
    "pontok": [
     "Magyarország a rendszerváltoztatás után az európai integrációt tekintette külpolitikai céljának, az Európai Megállapodást 1991-ben írta alá, tagsági kérelmét 1994-ben nyújtotta be, a csatlakozási tárgyalások 1998-ban kezdődtek. A tárgyalások a joganyag átvételét, a piacgazdaság működését és az intézményi reformokat vizsgálták, a koppenhágai kritériumok teljesítése a demokratikus intézmények stabilitását is megkövetelte. A csatlakozásról 2003. április 12-én népszavazás döntött, a résztvevők nagy többsége támogatta a tagságot, Magyarország 2004. május 1-jén kilenc másik országgal együtt az Európai Unió tagjává vált.",
     "A tagság gazdasági hatásai a piacnyitásban, a külföldi beruházások növekedésében és az uniós támogatásokban mutatkoztak meg, a kohéziós alapok az infrastruktúra, az oktatás és a környezetvédelem fejlesztését szolgálták. A közös agrárpolitika a magyar mezőgazdaság számára piaci lehetőségeket és támogatásokat adott, az ipari termelés pedig az európai értékláncokba kapcsolódott, különösen az autóiparban. A szabad munkavállalás lehetőséget teremtett a külföldi munkavállalásra, amely jövedelmeket hozott, ugyanakkor a képzett munkaerő elvándorlásának kérdését is felvetette.",
     "Magyarország 2007. december 21-én csatlakozott a schengeni övezethez, a belső határellenőrzések megszűntek, a külső határ védelme viszont megnövekedett felelősséget jelentett, különösen a 2015-ös migrációs válság idején. A tagság kötelezettségei az uniós jog betartását, a költségvetési szabályok követését és a közös politikák végrehajtását jelentik, az euró bevezetésére Magyarország kötelezettséget vállalt, időpontját azonban a gazdasági feltételek teljesítéséhez köti. A magyar képviselők az Európai Parlamentben, a magyar miniszterek a Tanácsban vesznek részt a döntéshozatalban, a soros elnökség 2011-ben és 2024-ben a magyar diplomácia számára is feladatot jelentett.",
     "A tagságról szóló viták Magyarországon a szuverenitás, a jogállamiság és a migráció kérdései körül összpontosulnak, az uniós intézmények a bírói függetlenség és a médiapluralizmus állapotát vizsgálják, a magyar kormány pedig a nemzeti hatáskörök védelmét hangsúlyozza. A gazdasági mérleg a támogatások és a piaci előnyök oldalán pozitív, a politikai mérleg megítélése a közvéleményben megosztott, a tagság támogatottsága azonban tartósan többségi. Magyarország uniós tagsága a közép európai régió felzárkózási kísérletének része, amelynek sikere a belső reformok és a közös szabályok egyensúlyán múlik.",
     "Magyarország uniós tagságának társadalmi hatásai a tanulmányi és munkavállalási lehetőségekben is megmutatkoznak, az Erasmus program a hallgatók külföldi tanulását támogatja, a szabad mozgás pedig a munkavállalók számára nyitott lehetőségeket. A fogyasztóvédelem, az élelmiszer biztonság és a környezetvédelmi szabályok az uniós normák átvételével erősödtek. A tagság mindennapi tapasztalata így a gazdasági adatokon túl a polgárok életminőségében is mérhető, a viták egy része éppen ezeknek a tapasztalatoknak az eltérő megítéléséből fakad."
    ]
   },
   {
    "cim": "Az integráció vitái és jövője",
    "perc": 2,
    "pontok": [
     "Az integráció történetét válságok kísérték, a 2008-as pénzügyi válság és az euróválság a közös pénz szabályainak hiányosságait mutatta meg, a mentőcsomagok és a bankunió lépései a szolidaritás és a felelősség egyensúlyát keresték. A 2015-ös migrációs válság a közös menekültpolitika hiányát tárta fel, a tagállamok eltérő válaszai a szuverenitás és a közös cselekvés feszültségét erősítették. A koronavírus járvány idején közös hitelfelvétellel finanszírozott helyreállítási alap született, amely az integráció mélyülésének új lépését jelentette, a klímavédelem pedig közös célként került a politika középpontjába.",
     "A bővítés kérdése a nyugat balkáni országok és Ukrajna kapcsán újra napirendre került, a csatlakozási feltételek teljesítése és az Unió befogadóképessége egyaránt vitatott. A külpolitikai egység hiánya, az energiapolitika eltérő érdekei és a jogállamisági eljárások azt mutatják, hogy az Unió működése a tagállamok egyetértésére épül, és ez az egyetértés nem magától értetődő. A jövő kérdése az, hogyan lehet a döntéshozatalt hatékonyabbá tenni a demokratikus legitimáció megőrzése mellett, és hogyan oszlanak meg a terhek a tagállamok között.",
     "A mérleg szerint az európai integráció a béke megőrzésében és a gazdasági együttműködésben történelmi eredményt ért el, a tagállamok közötti háború lehetősége gyakorlatilag megszűnt, a belső piac és a szabad mozgás a polgárok mindennapjait formálja. Az Unió gyengeségei, a lassú döntéshozatal és a közös értékek érvényesítésének nehézségei, a rendszer állandó reformját sürgetik. Magyarország számára a tagság a nyugati integráció keretét adja, amelynek előnyei és kötelezettségei folyamatos mérlegelést igényelnek, a döntés a közös szabályok és a nemzeti érdekek egyensúlyában születik.",
     "Az Unió jövőjéről szóló viták a hatáskörök megosztásáról, a bővítés üteméről és a közös külpolitika erősítéséről szólnak. A stratégiai autonómia eszméje a védelmi és gazdasági önállóság növelését jelenti a globális versenyben. A tétel mérlege szerint az integráció eredményei és vitái együtt értelmezhetők, az Unió nem kész állapot, hanem folyamatosan alakuló politikai közösség."
    ]
   }
  ],
  "kovetkeztetes": "Az Európai Unió a szén és acélközösségtől a politikai és gazdasági unióig vezető úton a béke és az együttműködés intézményes keretét teremtette meg. Működése a szupranacionális intézmények és a tagállamok egyeztetésén alapul, döntései a polgárok mindennapjait érintik a piactól a szabad mozgásig. Magyarország 2004-es csatlakozása a rendszerváltoztatás utáni integráció beteljesülése volt, a tagság előnyei és vitái egyaránt a közös szabályok és a nemzeti szuverenitás egyensúlyáról szólnak. Az Unió jövője ezen az egyensúlyon és a tagállamok szolidaritásán múlik. Magyarország tagságának mérlege ezért nem lezárt ítélet, hanem a közös európai jövő alakításának folyamatos feladata.",
  "fogalmak": [
   {
    "fogalom": "szupranacionális együttműködés",
    "magyarazat": "Nemzetek feletti együttműködés, amelyben a közös intézmények döntései a tagállamokra nézve kötelezők."
   },
   {
    "fogalom": "Schuman terv",
    "magyarazat": "Robert Schuman 1950-es javaslata a francia és német szén és acéltermelés közös ellenőrzésére."
   },
   {
    "fogalom": "közös piac",
    "magyarazat": "A belső vámok eltörlésén és a négy szabadság, az áruk, szolgáltatások, tőke és munkaerő szabad mozgásán alapuló gazdasági tér."
   },
   {
    "fogalom": "maastrichti szerződés",
    "magyarazat": "Az 1992-ben aláírt szerződés, amely létrehozta az Európai Uniót és bevezette az uniós polgárságot."
   },
   {
    "fogalom": "koppenhágai kritériumok",
    "magyarazat": "Az 1993-ban megfogalmazott csatlakozási feltételek, a demokrácia, a jogállamiság, az emberi jogok és a működő piacgazdaság követelményei."
   },
   {
    "fogalom": "szubszidiaritás",
    "magyarazat": "Elv, amely szerint a döntéseket a polgárokhoz legközelebbi szinten kell meghozni, uniós szinten csak szükség esetén."
   },
   {
    "fogalom": "minősített többség",
    "magyarazat": "A Tanács döntéshozatali szabálya, amely a tagállamok számát és lakosságát egyaránt figyelembe veszi."
   },
   {
    "fogalom": "schengeni övezet",
    "magyarazat": "A belső határellenőrzések eltörlésén alapuló térség, közös külső határvédelemmel."
   },
   {
    "fogalom": "uniós polgárság",
    "magyarazat": "A tagállami állampolgárságot kiegészítő jogállás, amely szabad mozgási és választási jogokat biztosít az Unióban."
   },
   {
    "fogalom": "kohéziós politika",
    "magyarazat": "Az Unió felzárkóztatási politikája, amely a fejletlenebb régiók fejlődését támogatja."
   }
  ],
  "evszamok": [
   {
    "ev": "1950. május 9.",
    "esemeny": "A Schuman nyilatkozat, az integráció kezdete."
   },
   {
    "ev": "1951",
    "esemeny": "Az Európai Szén és Acélközösség megalakulása."
   },
   {
    "ev": "1957",
    "esemeny": "A római szerződések aláírása, az Európai Gazdasági Közösség létrehozása."
   },
   {
    "ev": "1986",
    "esemeny": "Az Egységes Európai Okmány, az egységes belső piac programja."
   },
   {
    "ev": "1992",
    "esemeny": "A maastrichti szerződés aláírása, az Európai Unió létrehozása."
   },
   {
    "ev": "2002",
    "esemeny": "Az euró készpénz bevezetése."
   },
   {
    "ev": "2003. április 12.",
    "esemeny": "Népszavazás Magyarország uniós csatlakozásáról."
   },
   {
    "ev": "2004. május 1.",
    "esemeny": "Magyarország csatlakozása az Európai Unióhoz kilenc másik országgal együtt."
   },
   {
    "ev": "2007",
    "esemeny": "Magyarország schengeni csatlakozása, a lisszaboni szerződés aláírása."
   },
   {
    "ev": "2020",
    "esemeny": "Az Egyesült Királyság kilépése az Európai Unióból."
   }
  ],
  "szemelyek": [
   {
    "nev": "Robert Schuman",
    "szerep": "Francia külügyminiszter, a szén és acélközösség tervének meghirdetője."
   },
   {
    "nev": "Jean Monnet",
    "szerep": "Francia gazdasági szakértő, az európai integráció gyakorlati kezdeményezője."
   },
   {
    "nev": "Konrad Adenauer",
    "szerep": "Nyugatnémet kancellár, a francia és német megbékélés és a nyugati integráció elkötelezettje."
   },
   {
    "nev": "Jacques Delors",
    "szerep": "Az Európai Bizottság elnöke, az egységes belső piac programjának vezetője."
   },
   {
    "nev": "Antall József",
    "szerep": "Magyar miniszterelnök, aki a rendszerváltoztatás után az európai integráció célját hirdette meg."
   },
   {
    "nev": "Charles de Gaulle",
    "szerep": "Francia elnök, aki a nemzetek Európáját képviselte, és Nagy Britannia csatlakozását kétszer megvétózta."
   }
  ],
  "forrasok": [
   {
    "id": "63e8fc44-7b15-543d-acae-02bb96a7d795",
    "cim": "Az ENSZ Alapokmánya (1945, részletek)",
    "kerdesek": [
     "Milyen helyzetben született az ENSZ Alapokmánya, és hogyan tükröződik benne a második világháború tanulsága?",
     "Miben különbözik az ENSZ kormányközi együttműködése az európai integráció szupranacionális megoldásától?",
     "Hogyan kapcsolódik a nemzetközi együttműködés 1945-ös eszméje az európai integráció béke céljához?"
    ]
   },
   {
    "id": "9913bef8-a71f-5188-b02b-01afcc2ed6ae",
    "cim": "A berlini fal megnyitása (1989) és a daytoni megállapodás (1995)",
    "kerdesek": [
     "Hogyan változtatta meg a berlini fal megnyitása Európa politikai térképét és az integráció bővítési lehetőségeit?",
     "Milyen tanulságokat hordoz a daytoni megállapodás az európai együttműködés és a konfliktuskezelés szempontjából?",
     "Hogyan magyarázható, hogy a hidegháború vége egyszerre hozta el a bővítés esélyét és a balkáni háborúk tragédiáját?"
    ]
   },
   {
    "id": "93cecc75-c1ec-5c07-947b-69b71bf3a7d1",
    "cim": "Magyarország Alaptörvénye (2011, részletek)",
    "kerdesek": [
     "Hogyan rögzíti az Alaptörvény Magyarország uniós tagságát és a közös hatáskörgyakorlás alapját?",
     "Milyen viszonyban áll a nemzeti szuverenitás védelme és az uniós jog elsőbbsége a szöveg értelmezésében?",
     "Milyen forrásokkal érdemes kiegészíteni az Alaptörvényt Magyarország tagságának tényleges működése megítéléséhez?"
    ]
   }
  ],
  "ervek": [
   "Az integráció béke célja a szén és acél közös ellenőrzésével kezdődött, a gazdasági eszközök politikai célt szolgáltak, ez az alapítás logikája máig meghatározza az Uniót.",
   "A szupranacionális intézmények ereje abban áll, hogy döntéseik kötelezők, a tagállamok egyetértése nélkül azonban a rendszer nem működik, a kettősség az Unió lényege.",
   "Magyarország csatlakozása a koppenhágai kritériumok teljesítésével a demokratikus és piaci átmenet külső horgonyává vált, a tagság hatásai ezért túlmutatnak a gazdasági előnyökön.",
   "A válságok kezelése az integráció mélyülését hozta, a közös hitelfelvétel és a bankunió példája azt mutatja, hogy a közös cselekvés kényszere reformokat szül.",
   "A szuverenitásról szóló vita nem a tagság tényét, hanem a hatáskörök megosztásának arányát érinti, ezért a kérdés a közös szabályok tartalmáról szól."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért a szén és az acél közös ellenőrzésével indult az integráció?",
    "valaszvazlat": "A szén és az acél a hadiipar alapanyaga volt, közös ellenőrzésük a francia és német háborút anyagilag lehetetlenné kívánta tenni. A gazdasági együttműködés így politikai célt, a béke megőrzését szolgálta, és a szupranacionális intézmények első példáját adta."
   },
   {
    "kerdes": "Hogyan születnek az uniós jogszabályok a rendes eljárásban?",
    "valaszvazlat": "A Bizottság javaslatot tesz, amelyet az Európai Parlament és a Tanács együtt tárgyal és fogad el. A Tanácsban a legtöbb területen minősített többség dönt, a Bíróság pedig az uniós jog egységes értelmezését biztosítja."
   },
   {
    "kerdes": "Melyek voltak Magyarország csatlakozásának feltételei?",
    "valaszvazlat": "A koppenhágai kritériumok a demokrácia és a jogállamiság stabilitását, az emberi jogok védelmét és a működő piacgazdaságot követelték meg. Magyarország a joganyag átvételével és intézményi reformokkal teljesítette a feltételeket, a csatlakozást népszavazás hagyta jóvá 2003-ban."
   },
   {
    "kerdes": "Mit jelent a szubszidiaritás elve az Unió működésében?",
    "valaszvazlat": "A szubszidiaritás szerint a döntéseket a polgárokhoz legközelebbi szinten kell meghozni, uniós szinten csak akkor, ha a cél tagállami eszközökkel nem érhető el. Az elv a hatáskörök megosztását szabályozza a tagállamok és az Unió között."
   },
   {
    "kerdes": "Hogyan hatott a tagság Magyarország gazdaságára?",
    "valaszvazlat": "A piacnyitás és a külföldi beruházások növekedése, valamint a kohéziós támogatások az infrastruktúra és a termelés fejlődését segítették. A szabad munkavállalás és az európai értékláncokba kapcsolódás előnyei mellett a munkaerő elvándorlásának kérdése is felmerült."
   }
  ],
  "hibak": [
   "Az Európai Unió megalakulását 1951-re datálni, holott 1951-ben a szén és acélközösség, 1992-ben az Unió jött létre.",
   "Az Uniót szövetségi államként bemutatni, figyelmen kívül hagyva a tagállamok szuverenitását és az egyhangúság területeit.",
   "Magyarország csatlakozását 2004 helyett a népszavazás évéhez, 2003-hoz kötni a tagság kezdete nélkül.",
   "A schengeni övezetet és az euróövezetet azonosítani, holott Magyarország az előbbinek tagja, az utóbbinak nem.",
   "Az Európai Tanácsot és az Európai Unió Tanácsát összekeverni, holott az előbbi az állam és kormányfők, az utóbbi a miniszterek testülete."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a kialakulás, a működés és a magyar tagság ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 12,
    "leiras": "Az integráció lépései, az intézmények és döntéshozatal, Magyarország tagsága és az integráció vitái."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 4,
    "leiras": "A nemzetközi együttműködés és az Alaptörvény uniós rendelkezéseinek összevetése, a hitelesség vizsgálata."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A béke, az együttműködés és a szuverenitás egyensúlyának összefoglalása."
   }
  ]
 },
 {
  "id": "emelt-2027-19",
  "sorszam": 19,
  "egyseg": "IV. Politikai berendezkedések a modern korban",
  "temakor": "IV. Politikai berendezkedések a modern korban",
  "temakorKod": 4,
  "cim": "Az országgyűlési választási rendszer a mai Magyarországon",
  "bontas": [
   "A vegyes választási rendszer szerkezete és a mandátumelosztás",
   "Az egyéni választókerületek és az országos lista működése",
   "Töredékszavazatok, győzteskompenzáció és bejutási küszöb",
   "Nemzetiségi képviselet és a határon túli szavazás",
   "A rendszer értékelése, arányosság és kormányozhatóság"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be a mai magyar országgyűlési választási rendszer szerkezetét, a 106 egyéni és a 93 listás mandátum megoszlását.",
   "Értelmezze a két szavazat, a töredékszavazatok és a győzteskompenzáció működését a mandátumszámításban.",
   "Vizsgálja meg a bejutási küszöb, a listaállítás feltételei és a nemzetiségi képviselet szabályait.",
   "Mérlegelje a rendszer hatásait az arányosság, a kormányozhatóság és a képviselet szempontjából."
  ],
  "reqs": [
   "7.2",
   "7.3"
  ],
  "leckek": [
   "7.2.3 A választási rendszer",
   "7.2.1 Az emberi jogok ismerete és a jogegyenlőség elvének bemutatása",
   "7.2.2 Az állampolgári jogok és kötelességek",
   "7.3.2 Nemzetiségek a mai magyar társadalomban"
  ],
  "bevezetes": "A választási rendszer a demokratikus hatalomgyakorlás alapja, mert meghatározza, hogyan válnak a polgárok szavazatai parlamenti mandátumokká és kormányzati többséggé. Magyarországon 2014 óta új, vegyes rendszer működik, amely az egyéni választókerületi versenyt az országos listás arányos elosztással kapcsolja össze. A rendszer szabályait az Alaptörvény keretei között az országgyűlési képviselők választásáról szóló törvény rögzíti, működését pedig a választási szervek és a bírósági jogorvoslatok biztosítják. Feleletemben először a rendszer szerkezetét és a szavazás menetét mutatom be, ezután a mandátumszámítás sajátosságait, a küszöböt és a nemzetiségi képviseletet vizsgálom, végül a rendszer arányosságát és kormányozhatóságát mérlegelem. A szabályok ismerete önmagában nem elég, a rendszer hatásait a mandátumszámítás példáin keresztül lehet megérteni, ezért a feleletben a számok mögötti összefüggésekre is kitérek.",
  "targyalas": [
   {
    "cim": "A vegyes rendszer szerkezete és alkotmányos alapjai",
    "perc": 2,
    "pontok": [
     "Magyarország parlamentáris köztársaság, az Országgyűlés 199 képviselőből áll, akiket négyévente, általános és egyenlő választójog alapján, közvetlen és titkos szavazással választanak. A választójog minden nagykorú magyar állampolgárt megillet, a bíróság által kizárt személyek kivételével, a választás érvényességéhez nincs részvételi küszöb, a választás alacsony részvétel mellett is érvényes. Az Alaptörvény rögzíti a demokratikus jogállam és a népképviselet elvét, a részletes szabályokat a 2011-ben elfogadott választási törvény és a választási eljárásról szóló törvény tartalmazza.",
     "A rendszer vegyes, mert kétféle mandátumszerzési módot kapcsol össze, 106 képviselő egyéni választókerületben, 93 képviselő országos listán szerez mandátumot. Az egyéni ág a személyes képviseletet és a helyi kötődést erősíti, a listás ág a pártok országos támogatottságát fordítja le mandátumokra, a két ág összekapcsolását a töredékszavazatok rendszere biztosítja. A 199 fős parlament a korábbi 386 fős Országgyűléshez képest kisebb, a létszám csökkentését a döntéshozatal hatékonyságával és a költségek mérséklésével indokolták.",
     "A választópolgár két szavazattal rendelkezik, az egyiket az egyéni választókerület jelöltjére, a másikat országos listára adja le, a nemzetiségi választópolgár a pártlista helyett nemzetiségi listára szavazhat. Az egyéni verseny egyfordulós, a mandátumot a legtöbb szavazatot szerző jelölt nyeri el, abszolút többség nem szükséges, második forduló nincs. A korábbi kétfordulós rendszert az egyfordulóssal váltották fel, ami a versenyt átláthatóbbá tette, ugyanakkor a győztes mögötti szavazati arány kisebb is lehet, mint a korábbi rendszerben.",
     "A választás lebonyolítását a Nemzeti Választási Iroda szervezi, a döntéseket a Nemzeti Választási Bizottság és a helyi választási bizottságok hozzák, a jogorvoslatot a bíróságok biztosítják. A kampány szabályai a jelöltek és listák bemutatását, a média megjelenést és a kampányfinanszírozást rendezik, az állami kampánytámogatás a jelöltállításhoz kapcsolódik. A rendszer működésének átláthatóságát a szavazatszámlálás nyilvánossága, a delegált megfigyelők és az eredmények közzététele szolgálja, a viták középpontjában a választókerületek határai és a mandátumszámítás hatásai állnak.",
     "A választójog egyenlősége azt jelenti, hogy minden szavazat azonos súllyal számít, a választókerületek közel azonos létszáma ezt az elvet szolgálja. A körzetek kialakításánál a közigazgatási határok és a települések egysége is szempont, a túlzott eltérések a szavazatok súlyát torzítanák. A körzethatárok felülvizsgálata ezért alkotmányos jelentőségű kérdés, a politikai viták egy része a határok kialakításának szempontjai körül zajlik."
    ]
   },
   {
    "cim": "Az egyéni választókerületek és az országos lista",
    "perc": 2,
    "pontok": [
     "Az ország 106 egyéni választókerületre oszlik, a körzeteket úgy alakították ki, hogy a választópolgárok száma közel azonos legyen, a törvény az eltérés mértékét korlátozza, a határokat a népesség változásához igazodva felül kell vizsgálni. Minden körzetben egy képviselő szerez mandátumot, a jelöltek pártok jelöltjeiként vagy függetlenként indulhatnak. Egyéni jelölt az lehet, aki legalább 500 érvényes ajánlást gyűjt össze a körzet választópolgáraitól, az ajánlás a jelöltállítás komolyságát hivatott bizonyítani, a gyűjtés szabályait a választási eljárás rögzíti.",
     "Az egyéni verseny sajátossága a személyes kampány, a jelöltek a helyi ügyekben foglalnak állást, a választók a párt mellett a személyt is mérlegelik. A relatív többség elve szerint a legtöbb szavazat dönt, ezért a körzetekben gyakran szoros verseny alakul ki, a szavazatok megoszlása a listás eredményt is befolyásolja a töredékszavazatok révén. A független jelöltek esélye a pártok szervezettsége és a listás ág miatt korlátozott, a mandátumok túlnyomó többségét a pártok jelöltjei szerzik meg.",
     "Országos listát az a párt állíthat, amely legalább 27 egyéni választókerületben, legalább 9 megyében és a fővárosban jelöltet állított, a feltétel a párt országos szervezettségét bizonyítja. A listán a jelöltek sorrendjét a párt határozza meg, a választó a listára szavaz, nem egyes jelöltekre, a mandátumok a lista sorrendjében töltődnek fel. Több párt közös listát is állíthat, a közös lista a kisebb pártok számára az együttműködés eszköze, a bejutási küszöb azonban közös lista esetén magasabb, ezért az együttműködés kockázatot is hordoz.",
     "A 93 listás mandátum elosztása arányos elven történik, de nem önmagában a listás szavazatok alapján, hanem a listás szavazatok és a töredékszavazatok összegéből. A számítás a D’Hondt módszert alkalmazza, amely a szavazatszámokat osztósorral osztva osztja ki a mandátumokat a legnagyobb hányadosok sorrendjében. A listás ág így egyszerre arányosít és kompenzál, a vesztes egyéni szavazatok nem vesznek el, hanem a párt listás eredményét erősítik, a rendszer arányossága ezért a két ág együttes hatásából adódik.",
     "A jelöltállítás szabályai a verseny nyitottságát és komolyságát egyaránt szolgálják, az ajánlások gyűjtése a jelöltek társadalmi támogatottságát bizonyítja. Az ajánlás során a választópolgár adatainak kezelése adatvédelmi szabályokhoz kötött, a visszaélések megelőzését a választási szervek ellenőrzése biztosítja. A listaállítás országos feltétele a helyi szervezettséggel nem rendelkező pártokat szűri ki, ezzel a parlamentbe jutó pártok körét a szervezett politikai erők felé szűkíti."
    ]
   },
   {
    "cim": "Töredékszavazatok, győzteskompenzáció és bejutási küszöb",
    "perc": 3,
    "pontok": [
     "Töredékszavazatnak minősül minden olyan egyéni szavazat, amely nem eredményezett mandátumot, vagyis a vesztes jelöltekre leadott összes szavazat a jelölt pártjának listájához adódik. A vesztes kompenzáció célja, hogy az egyéni versenyben alulmaradt pártok szavazói se maradjanak képviselet nélkül, a listás mandátumok elosztásánál ezek a szavazatok a listás szavazatokkal azonos súllyal számítanak. A töredékszavazatok rendszere a vegyes rendszer arányosító eleme, nélkülük az egyéni ág torzító hatása jóval erősebb lenne.",
     "A győzteskompenzáció a rendszer sajátos eleme, a győztes jelölt szavazataiból a mandátum megszerzéséhez szükséges mennyiség feletti rész szintén töredékszavazattá válik. A számítás szerint a győztes szavazataiból levonják a második helyezett szavazatait és további egy szavazatot, a maradék a győztes párt listáját erősíti. A győzteskompenzációt azzal indokolják, hogy a győztes párt szavazóinak egy része is képviselet nélkül maradna a listás ágon, a bírálók szerint viszont a legerősebb párt előnyét növeli, mert a győztes körzetekben szerzett többlet a listás mandátumok számát is emeli.",
     "A listás mandátumszerzés feltétele a bejutási küszöb elérése, egyetlen párt listája esetén az országos listás szavazatok öt százalékát, két párt közös listája esetén tíz százalékát, három vagy több párt közös listája esetén tizenöt százalékát kell elérni. A küszöb alatti pártok listás mandátumot nem szereznek, töredékszavazataik sem hasznosulnak, egyéni jelöltjük azonban körzeti győzelemmel mandátumot szerezhet. A küszöb a parlament szétaprózódását akadályozza, a kormányozhatóságot szolgálja, ugyanakkor a kisebb pártok szavazóinak képviseletét korlátozza, a közös lista magasabb küszöbe pedig az ellenzéki együttműködést nehezíti.",
     "A mandátumszámítás eredménye a két ág együtteséből adódik, egy párt összes mandátuma az egyéni győzelmek és a listás mandátumok összege. A kormányalakításhoz legalább 100 mandátum, az abszolút többség szükséges, a kétharmados többség, 133 mandátum, a sarkalatos törvények elfogadásához és az Alaptörvény módosításához kell. A rendszer hatása a gyakorlatban a legnagyobb párt felülreprezentáltsága, mert az egyéni győzelmek és a győzteskompenzáció együtt a szavazataránynál nagyobb mandátumarányt eredményezhetnek, a kisebb pártok pedig a küszöb és a körzeti verseny miatt hátrányban vannak.",
     "A mandátumszámítás példája jól mutatja a rendszer hatásait, egy szoros körzetben a győztes többlete kicsi, ezért a győzteskompenzáció mértéke is kicsi, egy fölényes győzelem esetén viszont jelentős töredékszavazat keletkezik. A vesztes jelöltek szavazatai minden körzetben a listás eredményt erősítik, így a pártok országos teljesítménye a körzeti vereségek ellenére is mandátumot eredményezhet. A számítás átláthatósága a választási eredmények elfogadottságának feltétele, ezért a részletes adatok közzététele a rendszer hitelességét szolgálja."
    ]
   },
   {
    "cim": "Nemzetiségi képviselet és a határon túli szavazás",
    "perc": 3,
    "pontok": [
     "Magyarországon tizenhárom elismert nemzetiség él, a német, a roma, a szlovák, a horvát, a román, az ukrán, a szerb, a szlovén, a lengyel, a görög, a bolgár, az örmény és a ruszin közösség. A nemzetiségi választópolgár kérheti felvételét a nemzetiségi névjegyzékbe, ezután az országgyűlési választáson az egyéni jelölt mellett pártlista helyett nemzetiségi listára szavazhat. A nemzetiségi listát az országos nemzetiségi önkormányzat állítja, a listaállítás feltétele a nemzetiségi választópolgárok meghatározott arányának ajánlása, a rendszer célja a nemzetiségek parlamenti jelenlétének biztosítása.",
     "A nemzetiségi lista kedvezményes mandátumot szerezhet, ha szavazatainak száma eléri a kedvezményes kvótát, amely a rendes listás mandátumszerzéshez szükséges szavazatszám negyede alapján számítható. Ha a lista nem éri el a kvótát, a nemzetiség szószólót küldhet az Országgyűlésbe, a szószóló a nemzetiséget érintő ügyekben felszólalhat és javaslatot tehet, szavazati joga azonban nincs. A kedvezményes mandátum a 93 listás mandátum keretét csökkenti, a nemzetiségi képviselet így nem a pártok mandátumain felül, hanem azok rovására valósul meg.",
     "A nemzetiségi képviselet gyakorlatban a német nemzetiség szerzett először kedvezményes mandátumot 2018-ban, a többi nemzetiség szószólóval képviselteti magát. A rendszer bírálói szerint a szószólói intézmény gyenge képviseletet ad, mert a szavazati jog hiánya a döntések befolyásolását korlátozza, a nemzetiségi választópolgárnak pedig választania kell a pártlista és a nemzetiségi lista között. A támogatók szerint a kedvezményes mandátum lehetősége és a szószólói jelenlét a nemzetiségi ügyek parlamenti megjelenítését biztosítja, a nemzetiségi önkormányzatok rendszere pedig a kulturális autonómiát szolgálja.",
     "A határon túli magyar állampolgárok választójoga a könnyített honosítással vált tömegessé, a magyarországi lakóhellyel nem rendelkező állampolgárok levélben szavazhatnak, de csak országos listára, egyéni jelöltre nem. A levélszavazás feltétele a névjegyzékbe vétel, a szavazatot postai úton kell eljuttatni, a levélszavazatok a listás mandátumok elosztásánál számítanak. A határon túli szavazás a nemzeti összetartozás alkotmányos elvéhez kapcsolódik, vitája a képviselet és a lakóhelyhez kötődő érintettség kérdése körül zajlik, a rendszer az egyéni képviseletet a magyarországi lakóhellyel rendelkezőkhöz köti.",
     "A nemzetiségi önkormányzatok rendszere a parlamenti képviseletet egészíti ki, a helyi és országos önkormányzatok a kulturális és oktatási ügyekben rendelkeznek hatáskörrel. A nemzetiségi névjegyzékbe vétel önkéntes, a választópolgár döntése határozza meg, hogy pártlistára vagy nemzetiségi listára szavaz. A rendszer célja a nemzetiségek közösségi jogainak biztosítása, értékelése a tényleges befolyás és a kulturális autonómia megvalósulása alapján történhet."
    ]
   },
   {
    "cim": "A rendszer értékelése, arányosság és kormányozhatóság",
    "perc": 3,
    "pontok": [
     "A választási rendszerek értékelésének két fő szempontja az arányosság és a kormányozhatóság, az arányosság azt méri, mennyire felel meg a mandátumarány a szavazataránynak, a kormányozhatóság pedig azt, hogy a választás eredményeként stabil többség alakulhat e ki. A tisztán arányos rendszerek a szavazatarányt pontosan követik, de gyakran koalíciós kormányzást eredményeznek, a tisztán többségi rendszerek stabil kormányt adnak, de sok szavazat képviselet nélkül marad. A magyar vegyes rendszer a két szempont egyensúlyát keresi, a gyakorlatban azonban a többségi elem súlya erősebb, mert a 106 egyéni mandátum aránya meghaladja a listás mandátumokét.",
     "A rendszer támogatói a kormányozhatóságot, az egyfordulós verseny átláthatóságát és a személyes képviselet erősségét hangsúlyozzák, szerintük a győzteskompenzáció a győztes párt szavazóinak egyenlő kezelését szolgálja. A bírálók a felülreprezentáltságot, a közös listák magasabb küszöbét és a választókerületek határainak politikai kialakítását kifogásolják, szerintük a rendszer a legnagyobb pártnak kedvez. A vita lényege nem technikai, hanem politikai, arról szól, milyen mértékű torzítás fogadható el a stabil kormányzás érdekében, és hogyan biztosítható a kisebbségi vélemények képviselete.",
     "A választási rendszer a hatalommegosztás rendszerében működik, az Országgyűlés választja a miniszterelnököt, a kormány a parlamentnek felelős, a köztársasági elnököt az Országgyűlés választja, az Alkotmánybíróság pedig a törvények alkotmányosságát ellenőrzi. A kétharmados többség jelentősége abban áll, hogy a sarkalatos törvények, köztük a választási szabályok egy része, csak kétharmaddal módosíthatók, így a választási rendszer átalakítása széles egyetértést igényel. A helyi önkormányzati és az európai parlamenti választások eltérő szabályokkal működnek, az európai választás tisztán listás és arányos, a helyi választás a települések méretéhez igazodik.",
     "A mérleg szerint a mai magyar rendszer működőképes vegyes rendszer, amely a személyes és a listás képviseletet kapcsolja össze, a töredékszavazatokkal arányosít, a győzteskompenzációval és a küszöbbel pedig a kormányozhatóságot erősíti. Értékelése attól függ, a szemlélő az arányosságot vagy a stabilitást tekinti elsődlegesnek, a rendszer vitái ezért a demokrácia minőségéről szóló tágabb viták részei. A választási rendszer ismerete az állampolgári műveltség alapja, mert a szavazat súlyát és a képviselet lehetőségeit a szabályok ismeretében lehet tudatosan mérlegelni.",
     "A választási részvétel alakulása a rendszer legitimitásának fontos mutatója, a magas részvétel a képviselet társadalmi elfogadottságát erősíti. A kampány során a média szerepe, a jelöltek bemutatkozási lehetőségei és a kampányfinanszírozás átláthatósága a verseny tisztaságát befolyásolja. A választási rendszer értékeléséhez ezért a szabályok mellett a részvételi adatok és a kampány körülményei is hozzátartoznak, a demokrácia minősége ezek együtteséből áll össze."
    ]
   }
  ],
  "kovetkeztetes": "A mai magyar országgyűlési választási rendszer vegyes rendszer, amely 106 egyéni és 93 listás mandátummal kapcsolja össze a személyes képviseletet és az arányos elosztást. A töredékszavazatok a vesztes szavazatokat hasznosítják, a győzteskompenzáció a győztes többletét is beszámítja, a bejutási küszöb pedig a parlament szétaprózódását akadályozza. A nemzetiségi képviselet és a határon túli szavazás a nemzeti összetartozás és a kisebbségi jogok sajátos megoldásai. A rendszer mérlege az arányosság és a kormányozhatóság egyensúlyán múlik, vitái a demokrácia működésének lényegét érintik. A választási rendszer így nem pusztán technikai szabálygyűjtemény, hanem a képviselet minőségét meghatározó alkotmányos intézmény.",
  "fogalmak": [
   {
    "fogalom": "vegyes választási rendszer",
    "magyarazat": "Olyan rendszer, amely az egyéni választókerületi többségi versenyt és a listás arányos elosztást kapcsolja össze."
   },
   {
    "fogalom": "egyéni választókerület",
    "magyarazat": "Az ország területi egysége, amelyben egy képviselő szerez mandátumot a legtöbb szavazatot kapó jelölt győzelmével."
   },
   {
    "fogalom": "országos lista",
    "magyarazat": "Párt által állított jelöltsor, amelyre a választók szavaznak, a mandátumok a lista sorrendjében töltődnek fel."
   },
   {
    "fogalom": "töredékszavazat",
    "magyarazat": "Mandátumot nem eredményező egyéni szavazat, amely a jelölt pártjának listás eredményéhez adódik."
   },
   {
    "fogalom": "győzteskompenzáció",
    "magyarazat": "A győztes jelölt mandátumhoz szükséges szavazatokon felüli többletének töredékszavazatként történő beszámítása."
   },
   {
    "fogalom": "bejutási küszöb",
    "magyarazat": "A listás mandátumszerzéshez szükséges legkisebb szavazatarány, egy párt esetén öt százalék."
   },
   {
    "fogalom": "relatív többség",
    "magyarazat": "A mandátum megszerzéséhez elegendő legtöbb szavazat, abszolút többség nélkül."
   },
   {
    "fogalom": "nemzetiségi szószóló",
    "magyarazat": "A kedvezményes mandátumot el nem érő nemzetiség parlamenti képviselője szavazati jog nélkül."
   },
   {
    "fogalom": "kedvezményes kvóta",
    "magyarazat": "A nemzetiségi lista mandátumszerzéséhez szükséges csökkentett szavazatszám."
   },
   {
    "fogalom": "sarkalatos törvény",
    "magyarazat": "Olyan törvény, amelynek elfogadásához és módosításához kétharmados parlamenti többség szükséges."
   }
  ],
  "evszamok": [
   {
    "ev": "1989",
    "esemeny": "Az alkotmánymódosítás és a demokratikus átmenet kezdete."
   },
   {
    "ev": "1990",
    "esemeny": "Az első szabad országgyűlési választások."
   },
   {
    "ev": "1993",
    "esemeny": "A nemzetiségi törvény elfogadása."
   },
   {
    "ev": "2004",
    "esemeny": "Magyarország európai uniós csatlakozása, az európai parlamenti választások kezdete."
   },
   {
    "ev": "2010",
    "esemeny": "A könnyített honosítási törvény elfogadása."
   },
   {
    "ev": "2011",
    "esemeny": "Az Alaptörvény és az új választási törvény elfogadása."
   },
   {
    "ev": "2012. január 1.",
    "esemeny": "Az Alaptörvény hatálybalépése."
   },
   {
    "ev": "2014",
    "esemeny": "Az első országgyűlési választás az új, 199 fős rendszerben."
   },
   {
    "ev": "2018",
    "esemeny": "Az első kedvezményes nemzetiségi mandátum megszerzése."
   },
   {
    "ev": "2022",
    "esemeny": "Országgyűlési választás a határon túli levélszavazás széles körű részvételével."
   }
  ],
  "szemelyek": [
   {
    "nev": "Antall József",
    "szerep": "Az első szabadon választott kormány miniszterelnöke, a demokratikus intézményrendszer kiépítésének vezetője."
   },
   {
    "nev": "Göncz Árpád",
    "szerep": "A rendszerváltoztatás utáni első köztársasági elnök, a demokratikus átmenet jelképes alakja."
   },
   {
    "nev": "Sólyom László",
    "szerep": "Az Alkotmánybíróság első elnöke, később köztársasági elnök, a jogállami alkotmányvédelem meghatározó alakja."
   },
   {
    "nev": "Orbán Viktor",
    "szerep": "Miniszterelnök 2010 óta, akinek kormányai alatt az Alaptörvényt és az új választási rendszert elfogadták."
   },
   {
    "nev": "Ritter Imre",
    "szerep": "A német nemzetiség országgyűlési képviselője, az első kedvezményes nemzetiségi mandátum birtokosa."
   }
  ],
  "forrasok": [
   {
    "id": "93cecc75-c1ec-5c07-947b-69b71bf3a7d1",
    "cim": "Magyarország Alaptörvénye (2011, részletek)",
    "kerdesek": [
     "Hogyan rögzíti az Alaptörvény a népképviselet elvét és az Országgyűlés szerepét a hatalommegosztásban?",
     "Milyen viszonyban állnak az Alaptörvény alapjogi rendelkezései a választójog gyakorlásának szabályaival?",
     "Milyen forrásokkal érdemes kiegészíteni az Alaptörvényt a választási rendszer tényleges működésének megítéléséhez?"
    ]
   },
   {
    "id": "b4856cc2-fac7-547f-81f3-a974d9331bd2",
    "cim": "Határon túli magyarok és magyarországi nemzetiségek a 21. században",
    "kerdesek": [
     "Hogyan kapcsolódik a határon túli magyarok levélszavazása a nemzeti összetartozás elvéhez a forrás alapján?",
     "Milyen összevetés tehető a magyarországi nemzetiségek parlamenti képviselete és a határon túli magyarok választójoga között?",
     "Milyen statisztikai és jogi forrásokkal ellenőrizhető a nemzetiségi képviselet tényleges súlya?"
    ]
   },
   {
    "id": "8797d645-eb01-5a2a-9763-dc66046133e0",
    "cim": "Az 1949-es alkotmány és az 1956-os 16 pont",
    "kerdesek": [
     "Milyen választási követeléseket fogalmaztak meg az 1956-os 16 pont szerzői, és hogyan viszonyultak ezek az 1949-es alkotmány gyakorlatához?",
     "Hogyan mutatja a két forrás összevetése a szabad választások jelentőségét a demokratikus követelések között?",
     "Miben különbözik a mai vegyes rendszer a pártállami választások gyakorlatától a források tanulsága alapján?"
    ]
   }
  ],
  "ervek": [
   "A vegyes rendszer erőssége, hogy a személyes képviseletet és a pártok arányos képviseletét egyszerre biztosítja, a választó a személyről és a programról külön dönthet.",
   "A töredékszavazatok rendszere csökkenti a képviselet nélkül maradó szavazatok számát, a győzteskompenzáció viszont a legerősebb párt előnyét növeli, a két hatás együtt adja a rendszer arányosságát.",
   "A bejutási küszöb a kormányozhatóságot szolgálja, ára a kisebb pártok szavazóinak korlátozott képviselete, a közös listák magasabb küszöbe az együttműködést is terheli.",
   "A nemzetiségi képviselet kedvezményes mandátuma és szószólói intézménye a kisebbségek jelenlétét biztosítja, szavazati jog híján azonban a befolyás korlátozott marad.",
   "A rendszer értékelése nem pusztán technikai kérdés, az arányosság és a stabilitás közötti választás a demokrácia felfogásáról szóló politikai döntés."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Hány mandátum szerezhető egyéni körzetben és országos listán?",
    "valaszvazlat": "Az Országgyűlés 199 képviselőjéből 106 egyéni választókerületben, 93 országos listán szerez mandátumot. A választó két szavazatot ad le, egyet az egyéni jelöltre, egyet listára, az egyéni verseny egyfordulós és relatív többséggel dől el."
   },
   {
    "kerdes": "Mi a töredékszavazat és a győzteskompenzáció szerepe?",
    "valaszvazlat": "A vesztes egyéni jelöltek szavazatai töredékszavazatként a párt listás eredményéhez adódnak, így nem vesznek el. A győzteskompenzáció a győztes jelölt szükséges szavazatain felüli többletet is beszámítja, a második helyezett szavazataival és egy szavazattal csökkentve."
   },
   {
    "kerdes": "Mekkora a bejutási küszöb a listás mandátumszerzéshez?",
    "valaszvazlat": "Egy párt listája esetén öt százalék, két párt közös listája esetén tíz százalék, három vagy több párt közös listája esetén tizenöt százalék az országos listás szavazatokból. A küszöb alatti párt listás mandátumot nem szerez, egyéni győzelemmel azonban képviselője lehet."
   },
   {
    "kerdes": "Hogyan valósul meg a nemzetiségek parlamenti képviselete?",
    "valaszvazlat": "A nemzetiségi választópolgár nemzetiségi listára szavazhat pártlista helyett, a lista kedvezményes kvótával mandátumot szerezhet. Ha a kvótát nem éri el, a nemzetiség szószólót küld, aki felszólalhat, de szavazati joga nincs."
   },
   {
    "kerdes": "Hogyan szavazhatnak a határon túli magyar állampolgárok?",
    "valaszvazlat": "A magyarországi lakóhellyel nem rendelkező állampolgárok névjegyzékbe vétel után levélben szavazhatnak. Szavazatuk csak országos listára szól, egyéni jelöltre nem, a levélszavazatok a listás mandátumok elosztásánál számítanak."
   }
  ],
  "hibak": [
   "A 199 mandátum megoszlását felcserélni, holott 106 egyéni és 93 listás mandátum szerezhető.",
   "Az egyéni versenyt kétfordulósnak vagy abszolút többséget kívánónak bemutatni, holott egyfordulós és relatív többség dönt.",
   "A töredékszavazatot csak a vesztes szavazatokkal azonosítani, a győzteskompenzáció említése nélkül.",
   "A nemzetiségi szószólót teljes jogú képviselőnek nevezni, holott szavazati joga nincs.",
   "A határon túli szavazást egyéni jelöltre is kiterjeszteni, holott a levélszavazás csak listára szól."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a vegyes rendszer és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A rendszer szerkezete, a körzetek és a lista, a töredékszavazatok és a küszöb, a nemzetiségi képviselet és az értékelés."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Az Alaptörvény és a nemzetiségi forrás összevetése, a jogi szöveg és a gyakorlat vizsgálata."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "Az arányosság és a kormányozhatóság egyensúlyának összefoglalása."
   }
  ]
 },
 {
  "id": "emelt-2027-20",
  "sorszam": 20,
  "egyseg": "V. Politikai intézmények, eszmék, ideológiák",
  "temakor": "V. Politikai intézmények, eszmék, ideológiák",
  "temakorKod": 5,
  "cim": "Ókori államberendezkedések (Athén, Róma – Julius Caesar egyeduralmi kísérlete, Augustus principátusa)",
  "bontas": [
   "Athén",
   "Róma",
   "Julius Caesar egyeduralmi kísérlete",
   "Augustus principátusa"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be, milyen társadalmi feszültségek és reformok vezettek el Athénban a demokrácia kialakulásához és működéséhez.",
   "Értelmezd, miért került válságba a római köztársaság, és hogyan függött össze a hódításokkal a politikai rend felbomlása.",
   "Hasonlítsd össze Caesar nyílt egyeduralmi kísérletét Augustus principátusával a hatalomgyakorlás formái és a legitimitás szempontjából.",
   "Értékeld a két ókori berendezkedés örökségét és korlátait a polgári részvétel és a birodalmi kormányzás szempontjából."
  ],
  "reqs": [
   "1.1",
   "1.2"
  ],
  "leckek": [
   "1.1.1 Az athéni demokrácia intézményei és működése",
   "1.1.2 A hódító háborúk társadalmi és politikai következményei a köztársaság korában",
   "1.2.2 A római építészet jelentős alkotásai"
  ],
  "bevezetes": "A tétel két ellentétes ókori választ állít egymás mellé arra a kérdésre, hogyan lehet egy közösséget kormányozni. Athénban a polgárok közvetlen részvétele vált a rend alapjává, miközben Róma a városállami köztársaságtól egy hatalmas birodalom egyeduralmi irányításáig jutott el. A felelet íve ezért a reformok és intézmények bemutatásától a válságok okain át vezet ahhoz a kérdéshez, miért bukott el Caesar nyílt diktatúrája, és miért bizonyult tartósabbnak Augustus leplezett egyeduralma. Közben végig érdemes figyelni arra, ki számított polgárnak, és ki maradt kívül a döntéshozatalon. A két példa összevetése azért is tanulságos, mert Athén kis poliszban, Róma viszont kontinensnyi birodalomban próbálta megoldani a kormányzás kérdését. A méretkülönbség magyarázza, miért működhetett az egyik helyen a közvetlen részvétel, és miért vált a másikon elkerülhetetlenné a hatalom összpontosítása.",
  "targyalas": [
   {
    "cim": "Athén útja a demokráciáig",
    "perc": 2,
    "pontok": [
     "Athén a Kr. e. 7. században arisztokrata családok uralma alatt állt, miközben a földhiány és az eladósodás egyre több közembert sodort adósrabszolgaságba. A démosz elégedetlensége politikai válsággá nőtt, ezért a törvények írásba foglalása elkerülhetetlenné vált. Drakón Kr. e. 621-ben rögzítette a jogszokásokat, ám büntetései olyan szigorúak voltak, hogy a feszültséget inkább növelték, mint oldották. A polisz mérete lehetővé tette, hogy a polgárok személyesen ismerjék egymást és a közélet szereplőit, ezért a felelősség kérdése közvetlenül felvetődött.",
     "Szolón Kr. e. 594-ben átfogó reformmal próbálta megmenteni a poliszt. Eltörölte az adósrabszolgaságot, visszavásároltatta a külföldre eladott athéniakat, és a polgárokat vagyonuk szerint osztályokba sorolta. Ez a timokrácia a születés helyett a jövedelmet tette a politikai jogok alapjává, a népgyűlés szerepe pedig megnőtt. A reform nem szüntette meg a konfliktust, de megmutatta, hogy a rend törvényekkel alakítható.",
     "A nemesség és a démosz küzdelmében Peiszisztratosz türannisza paradox módon a demokráciát készítette elő. A türannosz a nép támogatására támaszkodva gyengítette az arisztokrata családokat, építkezésekkel és ünnepekkel erősítette Athén egységét. Bukása után azonban világossá vált, hogy egyetlen ember uralma akkor sem elfogadható tartósan, ha népszerű intézkedésekkel jár együtt. A türannisz emléke később is figyelmeztetésként élt Athénban, mert a közösség az egyeduralom minden formáját gyanakvással figyelte.",
     "Kleiszthenész Kr. e. 508/507-ben területi alapon szervezte újra a polgárságot. A régi nemzetségi kötelékek helyett tíz phülét hozott létre, amelyekben a város, a partvidék és a belső vidék lakói keveredtek. Így a helyi érdekcsoportok befolyása megtört, és a polgár elsősorban athéni polgárként vett részt a közéletben. Az ötszázak tanácsa, a bulé, sorsolással állt össze, és előkészítette a népgyűlés döntéseit.",
     "A reformok sorában az osztrakiszmosz bevezetése külön figyelmet érdemel. A cserépszavazás lehetővé tette, hogy a polgárok tíz évre száműzzék azt a politikust, akit a közösségre veszélyesnek tartottak. Az eljárás a türannisz visszatérését kívánta megelőzni, és azt fejezte ki, hogy a közösség maga védi rendjét. Ugyanakkor a népszerű ellenfelek eltávolítására is alkalmas volt, ezért a demokrácia önvédelmi eszköze és kockázata egyszerre jelent meg benne."
    ]
   },
   {
    "cim": "A periklészi demokrácia működése és korlátai",
    "perc": 3,
    "pontok": [
     "A demokrácia virágkorában az ekklészia, vagyis a polgárok népgyűlése döntött a háborúról, a törvényekről és a fontos tisztségekről. A gyűlésen minden polgár felszólalhatott és szavazhatott, a döntések tehát nem képviselőkre, hanem közvetlenül a jelenlévőkre épültek. Ez a közvetlenség erős közösségi felelősséget adott, ugyanakkor a szónokok meggyőző ereje könnyen befolyásolhatta a tömeget. A népgyűlés döntései a polgárok jelenlétén alapultak, ezért a részvétel szokása a demokratikus rend legfontosabb támaszává vált.",
     "A részvétel intézményeit a sorsolás tette általánossá. A bulé tagjait és a legtöbb tisztségviselőt sorsolással választották, a héliaia bíróságai pedig több száz polgárból álltak össze. A napidíj, a miszthosz, azt szolgálta, hogy a szegényebb polgár se maradjon ki a közéletből pusztán azért, mert nem engedheti meg magának a kiesett munkanapot. A sztratégoszokat ezzel szemben választották, mert a hadvezetés szakértelmet kívánt.",
     "Periklész befolyása nem egyetlen tisztségből, hanem tekintélyből, szónoki képességből és évről évre megújított sztratégoszi megbízatásból fakadt. Vezetése alatt Athén a Délioszi Szövetség élén tengeri birodalmat épített, amelynek bevételei az építkezéseket és a demokratikus intézmények működését is finanszírozták. A Parthenón ezért egyszerre vallási épület és politikai önreprezentáció, amely Athén gazdagságát és vezető szerepét hirdette. A szövetségesek befizetései nélkül a demokrácia intézményeinek finanszírozása nehezebb lett volna, ezért Athén hegemóniája a belső renddel is összefüggött.",
     "A demokrácia határai ugyanakkor szűkek voltak. A nők, a betelepült idegenek, a metoikoszok, és a rabszolgák nem rendelkeztek polgárjoggal, Periklész Kr. e. 451-es törvénye pedig tovább szűkítette a polgárságot. A peloponnészoszi háború terhei demagógokat emeltek fel, és Kr. e. 404-ben a harmincak oligarchiája átmenetileg megdöntötte a demokráciát. A helyreállítás után Athén mégis megőrizte intézményeit, amíg a makedón fölény Kr. e. 338-ban önállóságát meg nem törte.",
     "A demokrácia működését a tisztségviselők elszámoltatása is erősítette. A hivatalból távozókat vizsgálat alá vetették, és a polgárok panaszt tehettek ellenük a bíróság előtt. A héliaia nagy létszámú bírói testületei a megvesztegetést nehezítették, mert több száz embert kellett volna befolyásolni. Ez a rendszer azt mutatja, hogy Athén nemcsak a részvételt, hanem a hatalom ellenőrzését is intézményesítette, ami a modern jogállam elvének korai előképe."
    ]
   },
   {
    "cim": "Róma köztársasága és válsága",
    "perc": 3,
    "pontok": [
     "Róma Kr. e. 509-től köztársaságként működött, amelyben a szenátus, a választott konzulok és a néptribunusok egymást ellenőrizték. A rend nem egyetlen uralkodóra, hanem tisztségek és hagyományok egyensúlyára épült. A plebejusok hosszú küzdelemben harcolták ki politikai jogaikat, a Tizenkét táblás törvények pedig írásba foglalták a jogot. Ez a berendezkedés egy városállam méreteire szabva működött jól, és a római rend erejét az adta, hogy a tisztségek rövid időre szóltak, és a hatalom birtokosai egymást ellenőrizték.",
     "A pun háborúk és a keleti hódítások birodalommá tették Rómát, de a győzelmek társadalmi ára magas volt. A hadizsákmány és az olcsó rabszolgamunka a nagybirtokokat, a latifundiumokat erősítette, miközben a hadban szolgáló kisbirtokosok földjei tönkrementek. A földjét vesztett paraszt Rómába áramlott, és a városi tömeg politikai súlya megnőtt. A hódítás tehát éppen azt a polgári réteget ásta alá, amelyre a köztársaság hadserege és rendje épült.",
     "A Gracchus testvérek földosztási kísérletei erőszakba torkolltak, és megmutatták, hogy a szenátusi elit nem hajlandó önkéntes reformra. Marius hadseregreformja föld nélküli önkénteseket toborzott, akik zsoldjukat és leszerelés utáni földjüket már a hadvezértől várták. A katona lojalitása ezzel a köztársaságról a vezérre szállt át. Sulla proscriptiói és diktatúrája pedig azt jelezték, hogy a fegyveres erő nyíltan beavatkozik a politikába.",
     "A köztársaság válsága így nem egyetlen okra vezethető vissza. A birodalom kormányzása meghaladta a városállami intézmények erejét, a társadalmi egyenlőtlenség nőtt, a hadvezérek pedig magánhadseregekkel versengtek. A szenátus tekintélye megmaradt, de döntéseit egyre kevésbé tudta érvényesíteni. Ebben a helyzetben a rend helyreállítását ígérő erős ember gondolata egyre vonzóbbá vált a kimerült társadalom számára, és a válságot az is mélyítette, hogy a tartományok kormányzása a helytartók gazdagodását szolgálta, és a visszaélések a birodalom peremén is elégedetlenséget szültek.",
     "A köztársaság politikai küzdelmei a optimaták és a néppártiak táborai között zajlottak. Az optimaták a szenátus tekintélyét védték, a néppártiak pedig a népgyűlésre támaszkodva követeltek reformokat. A táborok küzdelme fokozatosan fegyveres összecsapásokba torkollott, mert egyik fél sem volt hajlandó engedni a másiknak. A politikai erőszak megszokottá válása önmagában is aláásta a köztársaság rendjét, és a katonai megoldások felé terelte a válságot."
    ]
   },
   {
    "cim": "Caesar egyeduralmi kísérlete",
    "perc": 2,
    "pontok": [
     "Julius Caesar galliai hódításai katonai dicsőséget és hűséges légiókat adtak neki. Kr. e. 49-ben átlépte a Rubicon folyót, és polgárháborút indított Pompeius és a szenátus ellen. Győzelmei után diktátorként kormányzott, előbb meghatározott időre, majd élete végéig. Hatalma tehát nem a köztársasági egyensúlyból, hanem hadseregéből és győzelmeiből származott.",
     "Caesar uralma nem volt puszta erőszak, mert átfogó reformokat is hozott. Naptárreformja, az adósságok rendezése, a tartományok igazgatásának javítása és veterántelepítései a birodalom működését szolgálták. A szenátust kibővítette, és tartományi előkelőket is beemelt soraiba, ezzel Róma politikai közösségét szélesítette. Intézkedései azt mutatják, hogy a válságra valódi kormányzati válaszokat keresett, és Caesar telepítései a veteránok helyzetét rendezték, és ezzel a katonák politikai elégedetlenségét is csökkentették.",
     "Kísérlete mégis elbukott, mert hatalmának formája sértette a római hagyományt. A királyság emlékét Róma zsarnokságként őrizte, Caesar pedig egyre nyíltabban viselkedett egyeduralkodóként. Isteni tiszteletre utaló jelek, saját képmása a pénzérméken és a szenátus megalázó kezelése azt üzente, hogy a köztársaság intézményei már csak díszletek. A hatalom összpontosítása így nem nyert tartós elfogadást.",
     "Kr. e. 44-ben összeesküvők meggyilkolták Caesart a szenátusban. A merénylet azonban nem állította vissza a köztársaságot, mert a társadalmi és katonai feltételek, amelyek az egyeduralmat szülték, változatlanul fennálltak. Újabb polgárháború következett, amelyből Caesar fogadott fia, Octavianus került ki győztesen. A tanulság az volt, hogy az egyeduralom csak akkor lehet tartós, ha formájában nem tagadja nyíltan a régi rendet.",
     "Caesar reformjai között a tartományok helyzetének javítása is szerepelt. A tartományi kormányzók visszaéléseit korlátozta, a polgárjogot pedig szélesebb körben adományozta, ezzel a birodalom peremvidékein is híveket szerzett. A naptárreform a birodalom egységes időszámítását szolgálta, és a mindennapi igazgatást is segítette. Ezek az intézkedések azt bizonyítják, hogy Caesar a birodalom kormányzásának valós problémáira válaszolt, bukását nem a reformok hiánya, hanem hatalmának formája okozta."
    ]
   },
   {
    "cim": "Augustus principátusa és öröksége",
    "perc": 3,
    "pontok": [
     "Octavianus Kr. e. 27-ben Augustus néven rendezte hatalmát, és princepsként, vagyis első polgárként állt az állam élére. A szenátus és a köztársasági tisztségek formálisan megmaradtak, miközben a hadsereg főparancsnoksága, a tartományok jelentős része és a törvénykezdeményezés ténylegesen nála összpontosult. Ez a principátus a köztársasági látszat és az egyeduralmi valóság összekapcsolására épült. A principátus elfogadását az is segítette, hogy Augustus a szenátorok méltóságát tiszteletben tartotta, és a hagyományos tisztségeket nem szüntette meg.",
     "Augustus legitimitását több forrásból merítette. A polgárháborúk lezárásával békét hozott, a Pax Romana évei alatt a határok védelme és a tartományi igazgatás kiszámíthatóbbá vált. Propagandája a hagyományok helyreállítójaként mutatta be, építkezései Rómát márványvárossá tették, a császárkultusz pedig a birodalom távoli részein is lojalitást teremtett. Önéletrajza, a Res Gestae, saját teljesítményét örökítette meg, ezért forrásként elfogult, mégis árulkodó.",
     "A principátus ereje abban állt, hogy a helyi eliteket érdekeltté tette a rend fenntartásában. A romanizáció jogot, városi életformát és karrierlehetőséget kínált, a római jog elvei pedig a birodalom népeire is alkalmazhatóvá váltak. A polgárjog fokozatos kiterjesztése hosszú távon egységesítette a birodalmat, amit Kr. u. 212-ben Caracalla rendelete tetőzött be. Aquincum példája mutatja, hogyan vált a római városi kultúra a határvidéken is otthonossá, és a római jog fejlődése a kereskedelem biztonságát is szolgálta, mert a szerződések rendje a birodalom egész területén kiszámíthatóvá vált.",
     "A rendszer gyengéje az utódlás rendezetlensége volt. A hatalom egy személyhez kötődött, ezért minden császárváltás bizonytalanságot hordozott, a 3. században pedig katonacsászárok sora és belső válság következett. Diocletianus erősebb bürokráciával és megosztott uralommal próbált válaszolni, Constantinus pedig új fővárost alapított. A nyugati rész Kr. u. 476-ban megszűnt, de a keleti birodalom tovább élt, és a római jog öröksége Európában később újraértelmezésre került, és a császárkor válságai azt mutatják, hogy az egyeduralom sem jelentett garanciát a stabilitásra, ha az utódlás kérdése rendezetlen maradt.",
     "Augustus rendszere a hadsereg átszervezésére is kiterjedt. Az állandó légiók a határok védelmét szolgálták, a veteránok földhöz juttatása pedig a katonák lojalitását biztosította. A praetorianus gárda a császár személyes védelmét látta el Rómában, és később a császárválasztásokba is beavatkozott. A hadsereg professzionalizálása a birodalom védelmét erősítette, de a katonai hatalom politikai súlya tartós kockázattá vált a császárkor egészében."
    ]
   }
  ],
  "kovetkeztetes": "Athén és Róma története azt mutatja, hogy a politikai rend formája mindig a közösség méretéhez és feszültségeihez igazodik. Athén közvetlen demokráciája a részvétel erejét bizonyította, de kirekesztésre és szövetségesi hegemóniára épült. Róma köztársasága a hódítás súlya alatt roppant meg, Caesar nyílt diktatúrája pedig elbukott, mert nem tudta elfogadtatni magát. Augustus principátusa azért bizonyult tartósnak, mert a régi formák mögé rejtette az új hatalmat, és békét, jogot és felemelkedési lehetőséget kínált. Mindkét örökség ma is minta és figyelmeztetés egyszerre, mert a részvétel és a működőképes intézmények együtt adják a tartós rend alapját.",
  "fogalmak": [
   {
    "fogalom": "polisz",
    "magyarazat": "Önálló görög városállam, amelynek polgárai közösen intézték a közösség ügyeit."
   },
   {
    "fogalom": "timokrácia",
    "magyarazat": "Olyan berendezkedés, amelyben a politikai jogok mértéke a vagyoni helyzettől függ."
   },
   {
    "fogalom": "ekklészia",
    "magyarazat": "Az athéni polgárok népgyűlése, amely a legfontosabb döntéseket hozta."
   },
   {
    "fogalom": "bulé",
    "magyarazat": "Az ötszázak sorsolt tanácsa Athénban, amely előkészítette a népgyűlés munkáját."
   },
   {
    "fogalom": "osztrakiszmosz",
    "magyarazat": "Cserépszavazás, amellyel a polgárok tíz évre száműzhették a veszélyesnek tartott politikust."
   },
   {
    "fogalom": "latifundium",
    "magyarazat": "Nagy kiterjedésű római birtok, amelyet jellemzően rabszolgamunkával műveltek."
   },
   {
    "fogalom": "principátus",
    "magyarazat": "Augustus rendszere, amelyben a császár első polgárként, köztársasági formák mögött gyakorolta az egyeduralmat."
   },
   {
    "fogalom": "romanizáció",
    "magyarazat": "A római jog, nyelv, városi életforma és intézmények elterjedése a birodalom népei között."
   },
   {
    "fogalom": "Pax Romana",
    "magyarazat": "A császárkor hosszú békés időszaka, amelyet a határvédelem és a belső rend fenntartása jellemzett."
   },
   {
    "fogalom": "demagóg",
    "magyarazat": "Olyan szónok, aki a tömeg érzelmeire hatva, felelőtlen ígéretekkel szerez befolyást."
   }
  ],
  "evszamok": [
   {
    "ev": "Kr. e. 621",
    "esemeny": "Drakón törvényeinek írásba foglalása Athénban."
   },
   {
    "ev": "Kr. e. 594",
    "esemeny": "Szolón reformjai és az adósrabszolgaság eltörlése."
   },
   {
    "ev": "Kr. e. 509",
    "esemeny": "A római köztársaság kezdete a királyság bukása után."
   },
   {
    "ev": "Kr. e. 508/507",
    "esemeny": "Kleiszthenész reformjai és a phülérendszer bevezetése."
   },
   {
    "ev": "Kr. e. 451",
    "esemeny": "Periklész polgárjogi törvénye Athénban."
   },
   {
    "ev": "Kr. e. 431–404",
    "esemeny": "A peloponnészoszi háború Athén és Spárta között."
   },
   {
    "ev": "Kr. e. 49",
    "esemeny": "Caesar átlépi a Rubicont és polgárháborút indít."
   },
   {
    "ev": "Kr. e. 44",
    "esemeny": "Caesar meggyilkolása a szenátusban."
   },
   {
    "ev": "Kr. e. 27",
    "esemeny": "Augustus principátusának kezdete."
   },
   {
    "ev": "Kr. u. 212",
    "esemeny": "Caracalla minden szabad lakosnak római polgárjogot ad."
   },
   {
    "ev": "Kr. u. 476",
    "esemeny": "A Nyugatrómai Birodalom megszűnése."
   }
  ],
  "szemelyek": [
   {
    "nev": "Szolón",
    "szerep": "Athéni államférfi, eltörölte az adósrabszolgaságot és vagyoni osztályokat vezetett be."
   },
   {
    "nev": "Kleiszthenész",
    "szerep": "A területi phülérendszer megalkotója, a demokrácia intézményi alapjainak lerakója."
   },
   {
    "nev": "Periklész",
    "szerep": "Athén vezető sztratégosza, a demokrácia virágkorának és a tengeri hegemóniának irányítója."
   },
   {
    "nev": "Julius Caesar",
    "szerep": "Hadvezér és diktátor, akinek nyílt egyeduralmi kísérlete merénylettel végződött."
   },
   {
    "nev": "Augustus",
    "szerep": "Az első római császár, a principátus megteremtője és a Pax Romana elindítója."
   },
   {
    "nev": "Marius",
    "szerep": "Hadseregreformer, aki föld nélküli önkéntesekre építette a légiókat."
   }
  ],
  "forrasok": [
   {
    "id": "87c25a5c-9e0f-50bc-a30a-f499d4b0fcb3",
    "cim": "Periklész gyászbeszéde (Thuküdidész: A peloponnészoszi háború II. 37)",
    "kerdesek": [
     "Milyen alkalomra és milyen közönségnek hangzott el a beszéd, és ki közvetítette ránk a szövegét?",
     "Milyen athéni értékeket emel ki Periklész, és mit hallgat el a polgárjogból kizárt csoportokról?",
     "Mennyire tekinthető hitelesnek Thuküdidész rekonstrukciója, és milyen más forrással vetnéd össze az állításait?"
    ]
   },
   {
    "id": "38f600a1-b26b-5326-8f9c-ff17ddfa3c05",
    "cim": "Augustus önéletrajza és Priszkosz Attila udvarában (részletek)",
    "kerdesek": [
     "Hogyan mutatja be Augustus saját hatalmának eredetét, és milyen köztársasági formákra hivatkozik?",
     "Milyen tetteket sorol fel legitimációja érdekében, és mi maradhat ki egy önreprezentáló szövegből?",
     "Miben különbözik egy uralkodói önéletrajz forrásértéke egy külső szemlélő beszámolójától?"
    ]
   }
  ],
  "ervek": [
   "Athén példája azt bizonyítja, hogy a széles körű részvétel erős közösségi felelősséget teremt, de a kirekesztés és a demagógia a rendszer belső gyengéje marad.",
   "A római köztársaság bukása nem egyetlen ember műve volt, mert a hódítás társadalmi következményei és a hadsereg átalakulása együtt ásták alá a régi rendet.",
   "Caesar és Augustus összevetése azt mutatja, hogy a hatalom tartóssága nemcsak az erőn múlik, hanem azon is, hogy a társadalom elfogadja-e annak formáját.",
   "A romanizáció ereje az integrációban rejlett, mert a helyi elitek érdekeltté váltak a birodalmi rend fenntartásában.",
   "Mindkét berendezkedés öröksége kettős, mert intézményi mintát és a hatalommal való visszaélés figyelmeztetését egyaránt ránk hagyta."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért nem tekinthető az athéni demokrácia minden lakos demokráciájának?",
    "valaszvazlat": "A polgárjog csak a szabad athéni férfiakat illette meg, miközben a nők, a metoikoszok és a rabszolgák kívül maradtak a döntéshozatalon. A részvétel a polgárok között volt széles, de a lakosság többségére nem terjedt ki."
   },
   {
    "kerdes": "Hogyan vezetett a hódítás a római köztársaság válságához?",
    "valaszvazlat": "A győzelmek rabszolgákat és nagybirtokokat hoztak, a kisbirtokos parasztok pedig tönkrementek és a városba áramlottak. A hadsereg föld nélküli önkéntesekre épült, akiknek hűsége a hadvezérhez kötődött, ezért a politikai küzdelem fegyveressé vált."
   },
   {
    "kerdes": "Miben különbözött Augustus hatalomgyakorlása Caesarétól?",
    "valaszvazlat": "Caesar nyíltan diktátorként uralkodott, Augustus viszont megtartotta a szenátust és a köztársasági tisztségeket. A hatalom nála összpontosult, de formája a régi rend helyreállításaként jelent meg, ezért elfogadhatóbbnak bizonyult."
   },
   {
    "kerdes": "Milyen szerepet játszott a sorsolás az athéni demokráciában?",
    "valaszvazlat": "A sorsolás a bulé és a legtöbb tisztség betöltésénél a polgárok egyenlőségét fejezte ki, és megakadályozta a tisztségek kisajátítását. A hadvezetést igénylő sztratégoszi tisztséget viszont választással töltötték be."
   },
   {
    "kerdes": "Miért volt fontos a polgárjog kiterjesztése a Római Birodalom egységéhez?",
    "valaszvazlat": "A polgárjog jogi védelmet és felemelkedési lehetőséget adott, ezért a tartományi lakosság érdekeltté vált a birodalom rendjében. Caracalla 212-es rendelete ezt a folyamatot zárta le minden szabad lakosra kiterjesztve a jogot."
   }
  ],
  "hibak": [
   "Augustust nyílt királyként vagy korlátlan zsarnokként leírni a principátus köztársasági formáinak említése nélkül.",
   "Az athéni demokráciát a mai képviseleti demokráciával azonosítani, és elfelejteni a nők, a metoikoszok és a rabszolgák kizárását.",
   "Caesar meggyilkolását a köztársaság helyreállításaként bemutatni, holott újabb polgárháború követte.",
   "A romanizációt pusztán kényszerként értelmezni, és kihagyni a jogi és karrierlehetőségek vonzerejét.",
   "476-ot az egész Római Birodalom bukásaként említeni, miközben a keleti rész tovább fennállt."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A két berendezkedés ellentétének felvetése és a felelet ívének bejelentése Athéntól Augustusig."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "Athén reformjai és működése, Róma válsága, Caesar kísérlete és Augustus principátusa öt szakaszban."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Periklész gyászbeszédének és Augustus önéletrajzának forráskritikai összevetése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A két örökség értékelése a részvétel és a birodalmi kormányzás szempontjából."
   }
  ]
 },
 {
  "id": "emelt-2027-21",
  "sorszam": 21,
  "egyseg": "V. Politikai intézmények, eszmék, ideológiák",
  "temakor": "V. Politikai intézmények, eszmék, ideológiák",
  "temakorKod": 5,
  "cim": "A monoteista vallások (a zsidó vallás, a kereszténység kialakulása, tanai, elterjedése, az iszlám vallás és az arab hódítás)",
  "bontas": [
   "A zsidó vallás",
   "A kereszténység kialakulása",
   "A kereszténység tanai",
   "A kereszténység elterjedése",
   "Az iszlám vallás és az arab hódítás"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be, hogyan alakult ki a zsidó monoteizmus, és milyen szerepet játszott benne a törvény, a szövetség és a próféták tanítása.",
   "Értelmezd Jézus tanítását és Pál apostol szerepét abban, hogy a kereszténység zsidó gyökereiből egyetemes vallássá vált.",
   "Kövesd nyomon, hogyan lett az üldözött kereszténységből a Római Birodalom államvallása, és milyen intézményi szerveződés kísérte ezt.",
   "Mutasd be az iszlám kialakulását, fő tanait és az arab hódítás menetét, majd hasonlítsd össze a három monoteista vallás közösségformáló erejét."
  ],
  "reqs": [
   "1.3",
   "2.1"
  ],
  "leckek": [
   "1.3.3 A kereszténység főbb tanításai",
   "2.1.1 Az iszlám vallás kialakulása és főbb tanításai",
   "2.1.2 A világvallások civilizációformáló szerepe",
   "1.3.1 Az egyes civilizációk vallási és kulturális jellemzői"
  ],
  "bevezetes": "A tétel három olyan vallást mutat be, amelyek egyetlen Isten tiszteletére épülnek, mégis eltérő közösségeket és civilizációkat formáltak. A zsidó vallás a szövetség és a törvény köré szervezte egy nép identitását, a kereszténység ebből nőtt ki, de üzenetét minden embernek szánta, az iszlám pedig a hitet egy gyorsan terjeszkedő állammal kapcsolta össze. A felelet íve a közös gyökerektől a tanítások különbségein át vezet az elterjedés társadalmi és politikai feltételeiig. Végig érdemes figyelni arra, hogyan segítette a vallás a közösség túlélését válságok idején. A három vallás története három különböző túlélési stratégiát is bemutat. A zsidó vallás a hagyomány őrzésével, a kereszténység a misszióval és a szervezett egyházzal, az iszlám pedig a közösség és az állam összekapcsolásával bizonyult tartósnak. Ezek a stratégiák a felelet összehasonlító részében külön figyelmet kapnak.",
  "targyalas": [
   {
    "cim": "A zsidó monoteizmus kialakulása",
    "perc": 2,
    "pontok": [
     "A zsidó hagyomány Ábrahám és Mózes alakjához köti az egyetlen Istennel kötött szövetséget. A Tóra törvényei nemcsak vallási előírásokat adtak, hanem a közösség életének rendjét is szabályozták, az étkezéstől az ünnepekig. A monoteizmus ezzel erkölcsi törvényt és közösségi identitást kapcsolt össze, ami a környező sokistenhívő kultúráktól élesen megkülönböztette a zsidóságot.",
     "A próféták tanítása a rituális áldozat mellé az igazságosság és az erkölcsi felelősség követelményét állította. Üzenetük szerint Isten nem a külsőségeket, hanem a szegények védelmét és a törvény megtartását várja el népétől. Ez az erkölcsi hangsúly később a kereszténységben is tovább élt. A prófétai hagyomány egyúttal azt is jelentette, hogy a vallás a királyi hatalmat is bírálhatta, és a prófétai bírálat a vallás erkölcsi igényét erősítette, és a későbbi zsidó és keresztény hagyományban egyaránt tovább élt.",
     "Kr. e. 586-ban a babiloni hódítás lerombolta a jeruzsálemi templomot, és a lakosság egy részét fogságba hurcolták. A fogság idején a monoteizmus és a törvény szerepe megerősödött, mert a közösség templom és állam nélkül is megőrizhette identitását az írott hagyomány által. Kr. e. 538 után a visszatérők újjáépítették a templomot, de a politikai önállóság tartósan bizonytalan maradt.",
     "A diaszpóra, vagyis a zsidó közösségek szétszóródása a Földközi-tenger térségében, a vallás túlélésének zálogává vált. A zsinagógai közösségek a törvény olvasására és tanítására épültek, ezért a vallás nem egyetlen szent helyhez kötődött. Kr. u. 70-ben a rómaiak lerombolták a Második Templomot, a zsidó vallás mégis fennmaradt. Ez a tapasztalat mutatja, hogy a szövegre és közösségre épülő vallás állam nélkül is életképes lehet, és a diaszpóraközösségek kapcsolatai a kereskedelem útvonalai mentén is szerveződtek, és ez a hálózat a kereszténység terjedésének is utat nyitott.",
     "A zsidó vallás ünnepei és emléknapjai a közösség történeti emlékezetét őrizték. A pészah az egyiptomi kivonulásra, a szukkot a pusztai vándorlásra emlékeztetett, és az ünnepek rendje a szétszórt közösségekben is egységes időszámítást teremtett. A vallás így nemcsak hitet, hanem közös történelmi tudatot is adott. Ez a tudat a diaszpóra évszázadaiban a közösség összetartásának egyik legerősebb köteléke maradt, mert a történet elbeszélése minden nemzedékben megújult."
    ]
   },
   {
    "cim": "A kereszténység kialakulása és tanai",
    "perc": 3,
    "pontok": [
     "Jézus a Római Birodalomhoz tartozó Júdeában hirdette tanítását, ahol a római uralom és a vallási feszültségek egyaránt terhelték a társadalmat. Prédikációjának középpontjában Isten országa, a szeretet, a bűnbocsánat és a szegények, betegek és kirekesztettek megszólítása állt. Tanítása a törvény betűje helyett annak szellemét, az embertárs iránti irgalmat hangsúlyozta, ezért sokakat vonzott, másokat viszont szembeállított vele. Jézus tanításának példázatai a mindennapi élet képeivel tették érthetővé az üzenetet a hallgatóság számára.",
     "Jézust Kr. u. 30 körül keresztre feszítették, tanítványai azonban feltámadását hirdették, és közösségeik gyorsan növekedtek. Az őskereszténység először a zsidó hagyományon belül maradt, a jeruzsálemi közösség tagjai a templomot is látogatták. A fordulatot Pál apostol missziója hozta, aki a nem zsidók, a pogányok felé nyitotta meg a kereszténységet. Érvelése szerint az üdvösség nem a törvény minden előírásának megtartásán, hanem a hiten múlik.",
     "A kereszténység fő tanai közé tartozik az egyetlen Isten tisztelete, Jézus megváltó szerepe, a feltámadás és az örök élet ígérete. Az erkölcsi tanítás a szeretet parancsát, a megbocsátást és a közösségi gondoskodást állítja középpontba. A szegények segítése és a betegek ápolása a közösségek mindennapi gyakorlatává vált. Ez a gondoskodás járványok idején is erősítette a keresztények összetartását, miközben a környező társadalom számára vonzó példát adott, és a feltámadásba vetett hit a közösségek számára a szenvedés értelmét is megadta, és a vértanúság vállalását is megkönnyítette.",
     "A közösségek szerveződése fokozatosan egyházi renddé alakult. A helyi közösségeket püspökök vezették, a levelek és evangéliumok pedig a tanítás egységét szolgálták. A kereszténység így nemcsak hitbeli üzenetet, hanem intézményi hálózatot is kínált, amely a birodalom városaiban gyorsan terjedhetett. A közös nyelv, a görög, és a római utak biztonsága szintén segítette a missziót, és a vallás terjedése ezért egyszerre magyarázható tanításával és szervezeti erejével.",
     "A kereszténység tanításának vonzerejét az is növelte, hogy a társadalom minden rétegét megszólította. A rabszolgák és a nők számára a közösségben való részvétel olyan méltóságot adott, amelyet a római társadalom nem biztosított számukra. A közösségi étkezések és a szegénygondozás a mindennapi összetartozást erősítették. A kereszténység ezért nemcsak a városi tömegek, hanem a társadalom peremén élők körében is gyorsan terjedt, és ez a nyitottság a későbbi misszió alapjává vált."
    ]
   },
   {
    "cim": "Üldözésből államvallás",
    "perc": 2,
    "pontok": [
     "A keresztények elutasították a császárkultuszt, ezért lojalitásukat a hatóságok kétségbe vonták. Az üldözések időszakosak voltak, Nero Kr. u. 64-ben a római tűzvész után a keresztényeket tette felelőssé, később Decius és Diocletianus alatt is fellángolt az erőszak. A vértanúk tisztelete azonban erősítette a közösségeket, mert a hitért vállalt szenvedés példaképeket adott. Az üldözés így nem törte meg, hanem inkább edzette a mozgalmat, és a keresztények közösségi gondoskodása a járványok idején is megmutatkozott, mert a betegek ápolása a hit gyakorlati részévé vált.",
     "A birodalom válsága és a hagyományos vallások meggyengülése kedvezett az új hitnek. A kereszténység személyes üdvösséget és közösségi támaszt ígért egy bizonytalan világban, ahol a városi tömegek és a katonák is fogékonyak voltak erre. Constantinus felismerte, hogy az egységes egyház a birodalom összetartását is szolgálhatja. A fordulat ezért vallási és politikai okok együtteséből született.",
     "Kr. u. 313-ban a milánói rendelet vallásszabadságot biztosított, és visszaadta a keresztények elkobzott javait. Kr. u. 325-ben a niceai zsinat a tanítás egységét próbálta rögzíteni, mert a császár számára a vallási megosztottság politikai kockázatot jelentett. Kr. u. 380-ban Theodosius alatt a kereszténység államvallássá vált, a pogány áldozatokat pedig betiltották. Az üldözött vallásból így a birodalom hivatalos vallása lett, és a niceai zsinat döntései a tanítás egységét kívánták biztosítani, de a viták a következő évszázadokban is folytatódtak.",
     "Az államvallássá válás új feszültségeket is hozott. Az egyház gazdagsága és hatalma nőtt, a tanítás körüli viták pedig zsinatok és császári beavatkozások tárgyává váltak. A kereszténység Európa későbbi történelmében az állam és az egyház viszonyának kérdését örökítette tovább. Ugyanakkor a püspökök városi vezetőkké váltak, és a birodalom bukása után is megőrizték a szervezett közösség kereteit.",
     "Az egyház szervezete a birodalom igazgatási rendjét követte, mert a püspökök a városokhoz, az érsekek pedig a tartományokhoz kapcsolódtak. Ez a párhuzamos szerkezet a birodalom gyengülése idején is működőképes maradt, és a püspökök a városok ellátásában és védelmében is szerepet vállaltak. A kereszténység intézményi ereje így a nyugatrómai állam megszűnése után is megmaradt. A kolostorok később az írásbeliség és a műveltség megőrzésének központjaivá váltak Európában."
    ]
   },
   {
    "cim": "Az iszlám kialakulása és az arab hódítás",
    "perc": 3,
    "pontok": [
     "Mohamed a 7. század elején, az Arab-félsziget kereskedővárosában, Mekkában kezdte hirdetni tanítását. Az iszlám egyetlen Isten, Allah tiszteletét tanítja, Mohamedet pedig prófétaként tiszteli, akinek kinyilatkoztatásait a Korán őrzi. A tanítás a törzsi megosztottság helyett a hívők közösségét, az ummát állította középpontba. A vallás öt pillére, köztük az ima, az adakozás és a böjt, a mindennapi élet rendjét is szabályozta, és a Korán rögzítése a közösség egységét szolgálta, mert a szóbeli hagyomány eltéréseit az írott szöveg rendezte.",
     "Mohamed 622-ben Medinába költözött, ez a hidzsra az iszlám időszámítás kezdete. Medinában vallási vezetőből politikai közösség szervezőjévé vált, és a hívők egysége a törzsi ellentéteket is felülírta. Halála után utódai, a kalifák vezették a közösséget. A vallás és a politikai hatalom összekapcsolódása az iszlám terjedésének egyik legfontosabb jellemzője maradt.",
     "Az arab hódítás rendkívüli gyorsasággal zajlott le. A 7. században az arab seregek elfoglalták Szíriát, Egyiptomot és a Perzsa Birodalmat, majd Észak-Afrikán át 711-ben Hispániába is eljutottak. A hódítást segítette a Bizánci és a Perzsa Birodalom egymást gyengítő háborúja, valamint a helyi lakosság elégedetlensége az adókkal. A meghódított területeken a keresztények és a zsidók védett státuszt kaptak, de különadót fizettek, és a hódítás során az arab közigazgatás a helyi hivatalnokokra is támaszkodott, ezért a birodalom kormányzása gyorsan megszerveződött.",
     "A hódítás nyomán egységes iszlám civilizáció alakult ki, amely a kereskedelmet, a tudományt és a városi kultúrát virágoztatta fel. Bagdad és Córdoba a tanulás központjaivá váltak, az arab tudósok pedig az ókori örökséget is közvetítették Európa felé. Európában a hódítást 732-ben Poitiers-nél sikerült feltartóztatni, Hispánia jelentős része azonban évszázadokig muszlim uralom alatt maradt. Az iszlám terjedése így egyszerre volt vallási, politikai és civilizációs folyamat, és a muszlim világ tudományos eredményei a csillagászatban, az orvoslásban és a matematikában is jelentősek voltak.",
     "Az iszlám terjedésének egyik sajátossága az volt, hogy a meghódított népek vallását nem számolta fel azonnal. A keresztények és a zsidók a könyv népeiként védelmet kaptak, különadó fejében gyakorolhatták vallásukat, és közösségeik belső ügyeiket maguk intézhették. Ez a rendezés a birodalom kormányzását megkönnyítette, és a helyi elitek együttműködését is biztosította. Az áttérések jelentős része ezért nem kényszerből, hanem a társadalmi előnyök és a közösségi vonzerő hatására történt."
    ]
   },
   {
    "cim": "A három vallás összehasonlítása",
    "perc": 3,
    "pontok": [
     "A három vallás közös gyökere Ábrahám hagyománya és az egyetlen Isten tisztelete, ezért Ábrahám-vallásoknak is nevezik őket. Mindhárom írott kinyilatkoztatásra hivatkozik, és erkölcsi törvényt kapcsol a hithez. A különbség a közösség határaiban mutatkozik meg, mert a zsidó vallás a szövetség népéhez kötődik, a kereszténység és az iszlám viszont minden embert megszólít. Ez a nyitottság magyarázza a két világvallás gyors terjedését, és a három vallás közös erkölcsi öröksége a tízparancsolat hagyományában is megmutatkozik, amely mindhárom közösség életét formálta.",
     "A terjedés útja is eltért, mert a kereszténység üldözésen és misszión át jutott államvallási rangra, az iszlám pedig hódító állammal együtt terjeszkedett. A zsidó vallás állam nélkül, diaszpóraközösségekben maradt fenn, ami a szöveg és a hagyomány erejét bizonyítja. Mindhárom vallás képes volt civilizációt formálni, mert intézményeket, jogot és mindennapi erkölcsöt adott közösségeinek. A monoteizmus történelmi hatása ezért messze túlmutat a hitéleten.",
     "A három vallás viszonya a történelemben együttműködést és konfliktust egyaránt hozott. A keresztény és muszlim világ közötti kereskedelem és tudományos érintkezés a középkorban folyamatos volt, miközben a keresztes hadjáratok és a hódítások fegyveres szembenállást is szültek. A zsidó közösségek mindkét világban a pénzügyek és a kereskedelem közvetítőiként működtek, de időszakos üldöztetéseknek is ki voltak téve. A vallások közötti viszony megítélése ezért nem egyszerűsíthető egyetlen mintára, mert a békés együttélés és az erőszak egyaránt jelen volt benne.",
     "A monoteizmus civilizációs hatása a jog, az oktatás és a jótékonyság intézményeiben is megmutatkozott. A zsidó és keresztény közösségek szegénygondozása, a muszlim világ kórházai és könyvtárai azt bizonyítják, hogy a hit közösségi kötelezettségeket is teremtett. A vallási törvények a mindennapi élet rendjét szabályozták, és ezzel a társadalmi fegyelmet is erősítették. A három vallás történelmi szerepe ezért nem érthető meg pusztán a tanításokból, mert intézményeik formálták a társadalmak működését.",
     "A vallások történelmi szerepének megítélése forráskritikai óvatosságot kíván. A szent szövegek a hit belső igazságát hirdetik, a történeti vizsgálat azonban a közösségek kialakulásának társadalmi és politikai feltételeit is kérdezi. A két megközelítés nem zárja ki egymást, mert a tanítások hatása csak a történelmi környezet ismeretében érthető meg. A feleletben ezért érdemes a vallási üzenetet és a történelmi körülményeket együtt bemutatni, és a források elfogultságára is utalni."
    ]
   }
  ],
  "kovetkeztetes": "A monoteista vallások története azt mutatja, hogy a hit akkor válik történelmi erővé, ha közösséget és intézményt is teremt. A zsidó monoteizmus a törvény és a szövetség által őrizte meg egy nép identitását állam nélkül is. A kereszténység egyetemes üzenetével és szervezett egyházával a Római Birodalom vallásává vált. Az iszlám a hit és az állam egységével hozott létre virágzó civilizációt. Közös tanulság, hogy a vallások terjedését a tanítás ereje mellett a társadalmi válságok, a szervezeti háttér és a politikai feltételek együtt magyarázzák.",
  "fogalmak": [
   {
    "fogalom": "monoteizmus",
    "magyarazat": "Egyetlen Isten tisztelete, amely kizárja más istenek imádását."
   },
   {
    "fogalom": "Tóra",
    "magyarazat": "A zsidó vallás törvénykönyve, amely a szövetség előírásait és a közösség rendjét tartalmazza."
   },
   {
    "fogalom": "diaszpóra",
    "magyarazat": "Egy nép vagy vallási közösség szétszóródása eredeti hazáján kívül."
   },
   {
    "fogalom": "megváltás",
    "magyarazat": "A keresztény tanítás szerint Jézus halála és feltámadása által elnyerhető üdvösség."
   },
   {
    "fogalom": "misszió",
    "magyarazat": "A vallás tanításának szervezett terjesztése új közösségek körében."
   },
   {
    "fogalom": "vértanú",
    "magyarazat": "Olyan hívő, aki hitéért szenvedést vagy halált vállal."
   },
   {
    "fogalom": "államvallás",
    "magyarazat": "Az állam által hivatalosan támogatott és előnyben részesített vallás."
   },
   {
    "fogalom": "hidzsra",
    "magyarazat": "Mohamed átköltözése Mekkából Medinába 622-ben, az iszlám időszámítás kezdete."
   },
   {
    "fogalom": "umma",
    "magyarazat": "A muszlim hívők közössége, amely a törzsi kötelékek fölé emelkedik."
   },
   {
    "fogalom": "kalifa",
    "magyarazat": "Mohamed utóda az iszlám közösség vallási és politikai vezetésében."
   }
  ],
  "evszamok": [
   {
    "ev": "Kr. e. 586",
    "esemeny": "A babiloni hódítás és a jeruzsálemi templom lerombolása."
   },
   {
    "ev": "Kr. e. 538",
    "esemeny": "A zsidók visszatérése a babiloni fogságból."
   },
   {
    "ev": "Kr. u. 30 körül",
    "esemeny": "Jézus kereszthalála Jeruzsálemben."
   },
   {
    "ev": "Kr. u. 64",
    "esemeny": "Nero keresztényüldözése a római tűzvész után."
   },
   {
    "ev": "Kr. u. 70",
    "esemeny": "A Második Templom lerombolása a rómaiak által."
   },
   {
    "ev": "Kr. u. 313",
    "esemeny": "A milánói rendelet vallásszabadságot biztosít."
   },
   {
    "ev": "Kr. u. 325",
    "esemeny": "A niceai zsinat a keresztény tanítás egységéről."
   },
   {
    "ev": "Kr. u. 380",
    "esemeny": "A kereszténység államvallássá válik a Római Birodalomban."
   },
   {
    "ev": "622",
    "esemeny": "A hidzsra, Mohamed Medinába költözése."
   },
   {
    "ev": "711",
    "esemeny": "Az arab hódítás eléri Hispániát."
   },
   {
    "ev": "732",
    "esemeny": "Poitiers-nél megállítják az arab előrenyomulást Európában."
   }
  ],
  "szemelyek": [
   {
    "nev": "Mózes",
    "szerep": "A zsidó hagyomány szerint a törvény átadója és a szövetség közvetítője."
   },
   {
    "nev": "Jézus",
    "szerep": "A kereszténység alapítója, tanításának középpontjában Isten országa és a szeretet állt."
   },
   {
    "nev": "Pál apostol",
    "szerep": "Missziójával megnyitotta a kereszténységet a nem zsidók előtt."
   },
   {
    "nev": "Constantinus",
    "szerep": "Római császár, a milánói rendelettel vallásszabadságot adott a keresztényeknek."
   },
   {
    "nev": "Theodosius",
    "szerep": "Császár, akinek uralkodása alatt a kereszténység államvallássá vált."
   },
   {
    "nev": "Mohamed",
    "szerep": "Az iszlám prófétája, a Korán kinyilatkoztatásának közvetítője."
   }
  ],
  "forrasok": [
   {
    "id": "23dd9068-16b7-5e41-a2a0-30350cde47f0",
    "cim": "Az apostolok cselekedetei (Károli-fordítás) és a milánói rendelet",
    "kerdesek": [
     "Mit árul el az apostolok cselekedeteinek szövege az őskeresztény közösségek szerveződéséről és terjedéséről?",
     "Hogyan változtatta meg a milánói rendelet a keresztények jogi helyzetét, és milyen érdekek állhattak a császári döntés mögött?",
     "Milyen forráskritikai kérdéseket vet fel egy vallási elbeszélés és egy császári rendelet együttes vizsgálata?"
    ]
   },
   {
    "id": "410ef29b-cb41-56c1-bf3d-ccfe7285549b",
    "cim": "A Korán (részletek – saját összefoglalóval)",
    "kerdesek": [
     "Milyen tanítások jelennek meg a Korán részleteiben az egyetlen Istenről és a hívők közösségéről?",
     "Hogyan kapcsolódik össze a vallási tanítás a mindennapi élet szabályozásával a szövegben?",
     "Miben hasonlít és miben különbözik a Korán közösségképe a keresztény forrásokéval?"
    ]
   }
  ],
  "ervek": [
   "A zsidó vallás fennmaradása azt bizonyítja, hogy egy írott hagyományra épülő közösség állam és templom nélkül is megőrizheti identitását.",
   "A kereszténység terjedése nem magyarázható pusztán a tanítás vonzerejével, mert a római utak, a görög nyelv és az egyházi szervezet is segítette.",
   "Az államvallássá válás a kereszténység győzelme és próbatétele egyszerre volt, mert a hatalom közelsége új vitákat és visszaéléseket hozott.",
   "Az arab hódítás gyorsaságát a szomszédos birodalmak kimerültsége és a helyi lakosság elégedetlensége is magyarázza, nem csupán a katonai erő.",
   "A három vallás összevetése azt mutatja, hogy a monoteizmus közösségformáló ereje a hit és az intézmény összekapcsolódásából fakad."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért maradt fenn a zsidó vallás a templom lerombolása után is?",
    "valaszvazlat": "A vallás a Tóra olvasására és a zsinagógai közösségekre épült, ezért nem egyetlen szent helyhez kötődött. A diaszpóraközösségek hálózata állam nélkül is továbbadta a hagyományt."
   },
   {
    "kerdes": "Miben állt Pál apostol döntő szerepe a kereszténység terjedésében?",
    "valaszvazlat": "Pál a nem zsidók felé nyitotta meg a kereszténységet, és azt tanította, hogy az üdvösség a hit által érhető el. Missziós útjai és levelei a birodalom városaiban alapozták meg a közösségeket."
   },
   {
    "kerdes": "Hogyan lett az üldözött kereszténységből államvallás?",
    "valaszvazlat": "A közösségek gondoskodása és szervezete válság idején is vonzó maradt, Constantinus pedig politikai egységet remélt az egyháztól. A milánói rendelet után a niceai zsinat és Theodosius döntése zárta le a folyamatot."
   },
   {
    "kerdes": "Miért terjedt olyan gyorsan az arab hódítás?",
    "valaszvazlat": "A Bizánci és a Perzsa Birodalom háborúi kimerítették a térséget, a helyi lakosság pedig elégedetlen volt az adókkal. Az arab seregek egysége és a vallási közösség összetartása tovább segítette az előrenyomulást."
   },
   {
    "kerdes": "Mi a közös a három monoteista vallásban?",
    "valaszvazlat": "Mindhárom Ábrahám hagyományára hivatkozik, egyetlen Istent tisztel, és írott kinyilatkoztatást kapcsol erkölcsi törvényhez. A különbség főként abban áll, hogy ki tartozhat a hívők közösségébe."
   }
  ],
  "hibak": [
   "A kereszténység elterjedését egyetlen okkal, például csak az üldözésekkel vagy csak a tanítás szépségével magyarázni.",
   "A milánói rendeletet államvallássá nyilvánításként bemutatni, holott vallásszabadságot biztosított.",
   "Az iszlám terjedését pusztán fegyveres hódításként leírni, és kihagyni a kereskedelmet és a helyi viszonyokat.",
   "A zsidó vallást a kereszténység előzményeként tárgyalni anélkül, hogy önálló fennmaradását és hagyományát bemutatnánk.",
   "Mohamedet az iszlám isteneként említeni, holott a vallás szerint próféta, és Allah az egyetlen Isten."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A három vallás közös gyökerének és eltérő közösségképének felvetése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A zsidó monoteizmus, a kereszténység kialakulása és államvallássá válása, az iszlám és az arab hódítás, végül az összehasonlítás."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Az apostolok cselekedetei, a milánói rendelet és a Korán részleteinek értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A vallások közösségformáló erejének és terjedési feltételeinek összegzése."
   }
  ]
 },
 {
  "id": "emelt-2027-22",
  "sorszam": 22,
  "egyseg": "V. Politikai intézmények, eszmék, ideológiák",
  "temakor": "V. Politikai intézmények, eszmék, ideológiák",
  "temakorKod": 5,
  "cim": "A reformáció és az ellenreformáció / katolikus megújulás Európában és Magyarországon",
  "bontas": [
   "A reformáció okai és irányzatai Európában",
   "A katolikus megújulás és az ellenreformáció",
   "A reformáció Magyarországon",
   "A katolikus megújulás Magyarországon és a felekezeti együttélés"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be a reformáció kiváltó okait, Luther fellépését és a főbb protestáns irányzatok tanításbeli különbségeit.",
   "Értelmezd, hogyan válaszolt a katolikus egyház a kihívásra a tridenti zsinattal, a jezsuita renddel és az ellenreformáció eszközeivel.",
   "Kövesd nyomon a reformáció magyarországi elterjedését a három részre szakadt ország eltérő viszonyai között.",
   "Értékeld a katolikus megújulás magyarországi eredményeit és a felekezeti együttélés jogi rendezését a tordai határozattól a bécsi békéig."
  ],
  "reqs": [
   "3.2",
   "3.4"
  ],
  "leckek": [
   "3.2.1 A reformáció főbb irányzatai",
   "3.2.2 A katolikus megújulás, az ellenreformáció kibontakozása",
   "3.2.4 A hazai reformáció és a barokk kulturális hatásai",
   "3.4.1 Erdély sajátos etnikai és vallási helyzete"
  ],
  "bevezetes": "A reformáció a nyugati kereszténység egységének felbomlását hozta, és évszázadokra meghatározta Európa vallási és politikai térképét. A tétel azt vizsgálja, hogyan vált egy teológiai vitából felekezetek küzdelme, és hogyan válaszolt a katolikus egyház belső megújulással és hatalmi eszközökkel egyszerre. Magyarországon a folyamat sajátos színezetet kapott, mert az ország három részre szakadása eltérő feltételeket teremtett a felekezeteknek. A felelet íve az európai okoktól a magyar sajátosságokig vezet, különös figyelemmel a vallási türelem korai kísérleteire. A magyarországi folyamatok azért különösen tanulságosak, mert az ország politikai megosztottsága a felekezeti sokszínűséget is konzerválta. Erdély példája azt mutatja, hogy a vallási együttélés jogi rendezése akkor született meg, amikor egyik felekezet sem tudta a másikat felszámolni. Ez a tapasztalat a felelet záró részének egyik fő tanulsága lesz.",
  "targyalas": [
   {
    "cim": "A reformáció okai és Luther fellépése",
    "perc": 3,
    "pontok": [
     "A 16. század elején a katolikus egyház tekintélyét több válságjelenség is aláásta. A búcsúcédulák árusítása, az egyházi hivatalok halmozása és a papság egy részének fényűző életmódja sokakban azt az érzést keltette, hogy az egyház eltávolodott eredeti küldetésétől. A humanizmus bibliai szövegkritikája és a könyvnyomtatás terjedése pedig lehetővé tette, hogy a hívek a tanítást közvetlenül is megismerjék. A kritika így már nem maradt a tudósok szűk körében.",
     "Luther Márton 1517-ben 95 tételében a búcsúkereskedelem teológiai alapjait támadta. Tanításának középpontjában az állt, hogy az ember üdvössége nem cselekedetekkel vagy vásárolt búcsúval, hanem egyedül hit által érhető el. A Biblia tekintélyét minden egyházi hagyomány fölé helyezte, ezért elutasította a pápa tévedhetetlenségét és több szentséget is. A wormsi birodalmi gyűlésen nem vonta vissza tanait, ezért birodalmi átok alá került, de a szász választófejedelem védelmet adott neki, és Luther tanainak terjedését a német nyelvű nyomtatványok gyorsasága segítette, mert az üzenet hetek alatt eljutott a városokba.",
     "Luther bibliafordítása a német nyelv és a nemzeti műveltség fejlődését is szolgálta. A nyomtatott röpiratok és énekek a reformáció üzenetét a városi polgárság és a parasztság körében is terjesztették. A fejedelmek egy része politikai okból is csatlakozott, mert a római befolyástól való függetlenedés és az egyházi vagyon megszerzése vonzó lehetőséget jelentett. A vallási mozgalom így gyorsan politikai szövetségesekre talált.",
     "A reformáció nem maradt egységes, mert a tanítás kérdéseiben hamar különbségek támadtak. Az evangélikus irányzat Luther tanait követte, és a fejedelmek irányítása alatt szervezte meg egyházát. Zwingli és Kálvin református tanítása az eleve elrendelést és a puritán egyházfegyelmet hangsúlyozta, közösségei a városi polgárság körében terjedtek. Az anabaptisták a felnőtt keresztséget hirdették, és mozgalmuk a társadalmi rendet is megkérdőjelezte, ezért üldözték őket, és az anabaptista mozgalom üldözése azt mutatja, hogy a reformáció táborán belül is határt szabtak a társadalmi rendet veszélyeztető tanoknak.",
     "Luther fellépésének hatását az is növelte, hogy a német fejedelmek egy része a császári hatalommal szemben is felhasználta a reformációt. A vallási kérdés így a birodalom belső hatalmi küzdelmeivel fonódott össze, és a protestáns fejedelmek szövetsége katonai védelmet is jelentett. A parasztháború 1525-ben megmutatta, hogy a reformáció üzenetét a társadalmi elégedetlenség is felhasználhatja. Luther a felkelést elítélte, és ezzel a fejedelmi rend támogatását őrizte meg mozgalma számára."
    ]
   },
   {
    "cim": "Felekezeti megosztottság és vallásháborúk Európában",
    "perc": 3,
    "pontok": [
     "A reformáció elterjedése Európa vallási térképét tartósan megosztotta. Észak-Európa és Németország jelentős része protestánssá vált, Franciaországban a hugenották kisebbségben maradtak, Angliában pedig VIII. Henrik egyházszakítása teremtett sajátos nemzeti egyházat. A felekezeti hovatartozás politikai lojalitássá is vált, ezért a vallási vita könnyen háborúba fordult. A 16. század második felét vallásháborúk sora kísérte, és a felekezeti térkép kialakulása a későbbi európai politika tartós adottságává vált, mert a vallási határok a politikai szövetségeket is befolyásolták.",
     "A német területeken az augsburgi vallásbéke 1555-ben rögzítette az elvet, hogy a fejedelem vallása határozza meg alattvalói vallását. Ez a rendezés békét hozott, de az egyéni vallásszabadságot nem ismerte el, és a református irányzatot sem foglalta magába. Franciaországban a nantes-i ediktum 1598-ban korlátozott jogokat adott a hugenottáknak. A felekezeti együttélés jogi rendezése tehát lépésről lépésre, kényszerű kompromisszumokkal haladt előre.",
     "A harmincéves háború 1618 és 1648 között mutatta meg a felekezeti megosztottság legsúlyosabb következményét. A háború vallási jelszavakkal indult, de hamar európai hatalmi küzdelemmé vált, amelyben a Habsburgok és ellenfeleik, köztük a protestáns fejedelmek és Franciaország, csaptak össze. A pusztítás egyes német területeken a lakosság jelentős részét elpusztította. A vesztfáliai béke 1648-ban a fejedelmek önállóságát erősítette meg, és a vallási kérdést az államok belügyévé tette, és a harmincéves háború pusztítása a lakosság életkörülményeit is megváltoztatta, és a háború emléke a német területeken nemzedékeken át élt.",
     "A felekezeti küzdelem a művelődésre is hatott. A protestáns iskolák és egyetemek a bibliaolvasást és a népnyelvű oktatást terjesztették, a katolikus válasz pedig saját iskolahálózatot épített. A könyvnyomtatás mindkét oldalt szolgálta, ezért a vita a közvélemény előtt zajlott. Európa vallási egysége végleg megszűnt, és a modern államnak meg kellett tanulnia több felekezet együttélését kezelni.",
     "Anglia példája a reformáció sajátos útját mutatja. VIII. Henrik elsősorban politikai okból szakított Rómával, amikor a pápa nem érvénytelenítette házasságát, és az anglikán egyház élére a király került. A tanítás katolikus elemei részben megmaradtak, a kolostorok vagyonát azonban a korona szerezte meg. Az angol példa azt bizonyítja, hogy a reformáció minden országban a helyi hatalmi viszonyokhoz igazodott, és nem egyetlen mintát követett."
    ]
   },
   {
    "cim": "A katolikus megújulás és az ellenreformáció",
    "perc": 2,
    "pontok": [
     "A katolikus egyház válasza kettős volt, mert belső megújulást és a protestáns térnyerés visszaszorítását egyszerre tűzte ki célul. A tridenti zsinat 1545 és 1563 között tisztázta a katolikus tanítást, megerősítette a szentségek és a hagyomány szerepét, és fegyelmi reformokat rendelt el. A püspököknek egyházmegyéjükben kellett tartózkodniuk, a papképzést pedig szemináriumok alapításával emelték színvonalasabbá. A megújulás így a visszaélések megszüntetését is szolgálta, és a tridenti zsinat határozatai a katolikus tanítás világos megfogalmazását adták, és ezzel a protestáns bírálatokra is választ adtak.",
     "A jezsuita rend a katolikus megújulás leghatékonyabb eszközévé vált. Loyolai Ignác rendje fegyelmezett szervezetével, iskoláival és misszióival a pápa szolgálatába állt. A jezsuiták a protestáns területek határán is térítettek, és az elit képzésén keresztül gyakoroltak tartós befolyást. Működésük azt mutatja, hogy az ellenreformáció nem pusztán tiltásokra, hanem oktatásra és meggyőzésre is épített.",
     "Az ellenreformáció hatalmi eszközei közé tartozott az inkvizíció megerősítése és a tiltott könyvek jegyzéke. Spanyolországban és Itáliában ezek az eszközök a protestantizmus visszaszorítását eredményezték, de a gondolatszabadságot is korlátozták. A katolikus uralkodók, köztük a Habsburgok, politikai céljaikkal kapcsolták össze a vallási egység helyreállítását. A felekezeti küzdelem ezért mindenütt a hatalom kérdésével fonódott össze, és a tiltott könyvek jegyzéke a gondolkodás ellenőrzését szolgálta, de a könyvek terjedését teljesen megakadályozni nem tudta.",
     "A barokk művészet a katolikus megújulás látható nyelvévé vált. A templomok gazdag díszítése, a szentek tisztelete és az ünnepélyes liturgia a hívek érzelmeire hatott, és a protestáns puritánsággal szemben a hit érzéki gazdagságát hirdette. A barokk így nem pusztán stílus volt, hanem a vallási meggyőzés eszköze is. A művészet és az oktatás együtt tette tartóssá a katolikus megújulás eredményeit.",
     "A katolikus megújulás a népoktatásban és a prédikációban is új eszközöket alkalmazott. A katekizmusok a hit alapjait a gyermekek számára is érthetővé tették, a missziós prédikátorok pedig a vidéki lakosságot szólították meg. A barokk templomok és körmenetek a vallási élet közösségi élményét erősítették. Ezek az eszközök azt mutatják, hogy a megújulás a hívek mindennapi vallásgyakorlatát kívánta elmélyíteni, és ebben a protestáns módszerekből is tanult."
    ]
   },
   {
    "cim": "A reformáció Magyarországon",
    "perc": 2,
    "pontok": [
     "Magyarországon a reformáció a mohácsi vész utáni bizonytalanságban terjedt el gyorsan. A királyi hatalom meggyengülése és az egyházi szervezet megrendülése teret adott az új tanoknak, amelyeket német városi polgárok, kereskedők és vándorprédikátorok közvetítettek. A 16. század közepére a lakosság jelentős része protestánssá vált. A főurak egy része birtokain támogatta az új egyházak szerveződését, és a reformáció magyarországi terjedését a török veszély is befolyásolta, mert a bizonytalanság a vallási megújulás igényét erősítette.",
     "A három részre szakadt ország eltérő feltételeket teremtett. A királyi Magyarországon a Habsburg uralkodók katolikusok maradtak, de a protestáns rendek ereje miatt a reformációt nem tudták felszámolni. Erdélyben a fejedelmek többnyire protestánsok voltak, és a fejedelemség a vallási sokszínűség színterévé vált. A török hódoltság területén az oszmán hatalom a keresztény felekezetek vitáiba kevésbé avatkozott be, ezért a protestáns közösségek ott is fennmaradhattak.",
     "A magyar reformáció jelentős kulturális teljesítményeket hozott. Károli Gáspár bibliafordítása 1590-ben a magyar nyelvű műveltség alapművévé vált, a protestáns iskolák és nyomdák pedig a népnyelvű oktatást terjesztették. A prédikátorok és iskolamesterek a magyar nyelvű irodalom korai alakítói voltak. A reformáció így Magyarországon a nemzeti művelődés fejlődésével is összekapcsolódott, és Károli Gáspár fordítása a magyar irodalmi nyelv fejlődésének is alapjává vált, és hatása a későbbi századokban is érvényesült.",
     "Az 1568-as tordai országgyűlés Európában korai példát adott a vallási türelemre. A határozat a bevett vallások szabad gyakorlását ismerte el, és a közösségekre bízta lelkészük megválasztását. A tordai döntés nem a mai értelemben vett teljes vallásszabadságot jelentette, mert a bevett felekezetek körére korlátozódott. Mégis azt bizonyítja, hogy a sokfelekezetű Erdélyben a békés együttélés jogi rendezést kívánt és kapott.",
     "A magyar reformáció terjedését a prédikátorok vándorlása és a nyomdák működése segítette. A debreceni, sárospataki és kolozsvári nyomdák magyar nyelvű könyveket adtak ki, és ezzel az olvasás szokását is terjesztették. A protestáns iskolák a latin mellett a magyar nyelvet is tanították, és a szegényebb diákok számára is nyitottak voltak. A reformáció így a magyar művelődés intézményi alapjait is megteremtette, és hatása a vallási életen messze túlmutatott."
    ]
   },
   {
    "cim": "Katolikus megújulás és felekezeti küzdelem Magyarországon",
    "perc": 3,
    "pontok": [
     "A katolikus megújulás magyarországi vezéralakja Pázmány Péter volt, aki esztergomi érsekként iskolákat alapított, vitairatokat írt, és a főnemesség egy részét visszanyerte a katolikus egyháznak. Nagyszombati egyeteme 1635-ben a katolikus értelmiség képzését szolgálta. Pázmány munkája azt mutatja, hogy a megújulás Magyarországon is oktatásra és meggyőzésre épített, nem csupán hatalmi eszközökre. A barokk építészet és művészet a katolikus térnyerést tette láthatóvá.",
     "A felekezeti küzdelem a 17. században politikai konfliktusokkal fonódott össze. A Habsburg udvar központosító törekvései és az erőszakos ellenreformáció kísérletei a protestáns rendek ellenállását váltották ki. Bocskai István felkelése után az 1606-os bécsi béke biztosította a protestánsok vallásszabadságát és a rendi jogokat. A béke azt bizonyítja, hogy a vallási kérdés Magyarországon a rendi alkotmányosság védelmével kapcsolódott össze, és a bécsi béke rendelkezései a rendi alkotmányosság védelmét is szolgálták, ezért a vallási kérdés a politikai szabadsággal kapcsolódott össze.",
     "A 17. század második felében a vallási elnyomás újra erősödött, és a protestáns prédikátorok üldözése a kuruc mozgalmak egyik okává vált. A Rákóczi-szabadságharc idején a vallási türelem ismét politikai programmá lett. A szatmári béke után a protestánsok helyzete korlátozott maradt, jogaik teljes rendezése csak a 18. század végén, II. József türelmi rendeletével kezdődött el. A felekezeti kérdés így hosszú időn át a magyar politikai élet része maradt.",
     "A reformáció és a katolikus megújulás együtt formálta Magyarország művelődését. A protestáns iskolák és a katolikus intézmények versengése az oktatás színvonalát emelte, a magyar nyelvű könyvkiadás pedig mindkét oldalon fejlődött. Az ország vallási térképe tartósan sokszínű maradt, ami a későbbi századokban is meghatározta a társadalom szerkezetét. A felekezeti együttélés tapasztalata ezért a magyar történelem egyik tartós öröksége, és a felekezeti sokszínűség a magyar társadalom tartós jellemzője maradt, és a későbbi századok vallási viszonyait is meghatározta.",
     "Pázmány Péter munkássága a magyar nyelvű próza fejlődését is szolgálta. Vitairatai és prédikációi a magyar irodalmi nyelv formálódásához járultak hozzá, és érvelésének ereje sok főurat győzött meg. A nagyszombati egyetem később a magyar katolikus értelmiség központjává vált, és könyvtára a művelődés országos jelentőségű intézménye lett. A katolikus megújulás magyarországi sikere ezért jelentős részben Pázmány szervező és írói munkájának köszönhető."
    ]
   }
  ],
  "kovetkeztetes": "A reformáció és a katolikus megújulás együtt alakította át Európa vallási és politikai rendjét. Luther fellépése a hitbeli megújulás igényéből indult, de felekezetek és államok küzdelmévé vált, amely vallásháborúkhoz vezetett. A katolikus egyház belső reformokkal, oktatással és hatalmi eszközökkel válaszolt, és jelentős területeket nyert vissza. Magyarországon a három részre szakadás sajátos feltételeket teremtett, a tordai határozat pedig a türelem korai példáját adta. A korszak legfontosabb öröksége, hogy a modern államnak több felekezet együttélését kellett megtanulnia kezelni. Ez a felismerés a felekezeti együttélés későbbi rendezését is megalapozta Európában.",
  "fogalmak": [
   {
    "fogalom": "reformáció",
    "magyarazat": "A 16. századi vallási mozgalom, amely a katolikus egyház megújítását követelte, és protestáns egyházak kialakulásához vezetett."
   },
   {
    "fogalom": "búcsú",
    "magyarazat": "Az egyház által adott feloldozás a bűnök büntetése alól, amelynek árusítása a reformáció egyik kiváltó oka volt."
   },
   {
    "fogalom": "ellenreformáció",
    "magyarazat": "A katolikus egyház törekvése a protestantizmus visszaszorítására és a katolikus egység helyreállítására."
   },
   {
    "fogalom": "katolikus megújulás",
    "magyarazat": "A katolikus egyház belső reformja, amely a papképzés, a fegyelem és az oktatás megújítására irányult."
   },
   {
    "fogalom": "eleve elrendelés",
    "magyarazat": "Kálvin tanítása szerint Isten előre eldönti az ember üdvösségét vagy kárhozatát."
   },
   {
    "fogalom": "jezsuita rend",
    "magyarazat": "Loyolai Ignác által alapított katolikus szerzetesrend, amely iskoláival és misszióival a megújulást szolgálta."
   },
   {
    "fogalom": "barokk",
    "magyarazat": "A katolikus megújulással összefonódó művészeti stílus, amely gazdag díszítéssel hatott a hívek érzelmeire."
   },
   {
    "fogalom": "bevett vallás",
    "magyarazat": "Olyan felekezet, amelynek gyakorlását a törvény elismeri és védi."
   },
   {
    "fogalom": "hugenotta",
    "magyarazat": "Francia protestáns, akinek jogait a nantes-i ediktum korlátozottan biztosította."
   }
  ],
  "evszamok": [
   {
    "ev": "1517",
    "esemeny": "Luther Márton közzéteszi 95 tételét a búcsúkereskedelem ellen."
   },
   {
    "ev": "1521",
    "esemeny": "A wormsi birodalmi gyűlés, Luther nem vonja vissza tanait."
   },
   {
    "ev": "1545–1563",
    "esemeny": "A tridenti zsinat a katolikus tanítás és fegyelem megújításáról."
   },
   {
    "ev": "1555",
    "esemeny": "Az augsburgi vallásbéke a német fejedelmek vallási önállóságáról."
   },
   {
    "ev": "1568",
    "esemeny": "A tordai országgyűlés határozata a bevett vallások szabad gyakorlásáról."
   },
   {
    "ev": "1590",
    "esemeny": "Károli Gáspár magyar bibliafordításának megjelenése."
   },
   {
    "ev": "1598",
    "esemeny": "A nantes-i ediktum a francia hugenották jogairól."
   },
   {
    "ev": "1606",
    "esemeny": "A bécsi béke biztosítja a magyar protestánsok vallásszabadságát."
   },
   {
    "ev": "1618–1648",
    "esemeny": "A harmincéves háború Európában."
   },
   {
    "ev": "1635",
    "esemeny": "Pázmány Péter megalapítja a nagyszombati egyetemet."
   },
   {
    "ev": "1648",
    "esemeny": "A vesztfáliai béke lezárja a harmincéves háborút."
   }
  ],
  "szemelyek": [
   {
    "nev": "Luther Márton",
    "szerep": "A reformáció elindítója, a hit általi üdvösség tanának hirdetője és bibliafordító."
   },
   {
    "nev": "Kálvin János",
    "szerep": "A református irányzat megalapítója, az eleve elrendelés tanának kidolgozója."
   },
   {
    "nev": "Loyolai Ignác",
    "szerep": "A jezsuita rend alapítója, a katolikus megújulás szervezője."
   },
   {
    "nev": "Károli Gáspár",
    "szerep": "A teljes magyar bibliafordítás készítője, a protestáns művelődés alakja."
   },
   {
    "nev": "Pázmány Péter",
    "szerep": "Esztergomi érsek, a magyar katolikus megújulás vezéralakja és egyetemalapító."
   },
   {
    "nev": "Bocskai István",
    "szerep": "Erdélyi fejedelem, felkelése után a bécsi béke biztosította a protestáns jogokat."
   }
  ],
  "forrasok": [
   {
    "id": "fbe470ec-0787-54bb-ad00-ff3df3de0213",
    "cim": "Luther Márton 95 tétele (1517)",
    "kerdesek": [
     "Milyen visszaélés ellen irányulnak Luther tételei, és milyen teológiai érvekre támaszkodik a bírálat?",
     "Hogyan kapcsolódik össze a búcsúkereskedelem bírálata a hit általi üdvösség tanával?",
     "Miért vált egy vitairat Európa-szerte ismertté, és milyen szerepe volt ebben a könyvnyomtatásnak?"
    ]
   },
   {
    "id": "55d98c16-4d6c-5b4f-ab39-8c7a0a71909e",
    "cim": "Az 1568-as tordai határozat és az 1606-os bécsi béke",
    "kerdesek": [
     "Milyen jogokat biztosított a tordai határozat, és kikre terjedt ki a hatálya?",
     "Hogyan kapcsolódik össze a bécsi béke vallási rendelkezése a rendi jogok védelmével?",
     "Miben különbözik a két forrás türelemfogalma a modern vallásszabadság értelmezésétől?"
    ]
   },
   {
    "id": "55ab7856-30d3-5522-87a0-79a3e71b6945",
    "cim": "Szent Benedek regulája, egyetemalapítások, építészeti stílusok, az 1054-es szakadás",
    "kerdesek": [
     "Milyen szervezeti és fegyelmi hagyományra építhetett a katolikus megújulás a szerzetesség történetéből?",
     "Hogyan szolgálták az egyetemalapítások a felekezeti küzdelemben az értelmiség képzését?",
     "Milyen párhuzam vonható az 1054-es szakadás és a 16. századi felekezeti megosztottság között?"
    ]
   }
  ],
  "ervek": [
   "A reformáció sikerét a teológiai bírálat ereje mellett a könyvnyomtatás és a fejedelmek politikai érdeke együtt magyarázza.",
   "A katolikus megújulás azért bizonyult hatékonynak, mert a hatalmi eszközök mellett oktatással és belső reformokkal is válaszolt.",
   "Magyarországon a három részre szakadás tette lehetővé, hogy a protestantizmus tartósan megmaradjon a katolikus Habsburg uralom ellenére.",
   "A tordai határozat korai türelempélda, de hatálya a bevett vallásokra korlátozódott, ezért nem azonosítható a modern vallásszabadsággal.",
   "A felekezeti küzdelem hosszú távon a modern állam felé vezetett, mert kikényszerítette a több felekezet együttélésének jogi rendezését."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Mi volt Luther tanításának középpontja?",
    "valaszvazlat": "Luther szerint az üdvösség egyedül hit által érhető el, nem cselekedetekkel vagy búcsúvásárlással. A Biblia tekintélyét minden egyházi hagyomány fölé helyezte, ezért támadta a búcsúkereskedelmet."
   },
   {
    "kerdes": "Miben különbözött az evangélikus és a református irányzat?",
    "valaszvazlat": "Az evangélikus egyház Luther tanait követte és fejedelmi irányítás alatt szerveződött. A református tanítás Kálvin nyomán az eleve elrendelést és a szigorú egyházfegyelmet hangsúlyozta, közösségei a városi polgárság körében terjedtek."
   },
   {
    "kerdes": "Hogyan válaszolt a katolikus egyház a reformációra?",
    "valaszvazlat": "A tridenti zsinat tisztázta a tanítást és fegyelmi reformokat rendelt el, a jezsuita rend pedig iskolákkal és missziókkal dolgozott. A válasz belső megújulást és a protestantizmus visszaszorítását egyszerre célozta."
   },
   {
    "kerdes": "Miért terjedhetett el a reformáció Magyarországon a katolikus uralkodók ellenére?",
    "valaszvazlat": "Az ország három részre szakadása meggyengítette a központi hatalmat, Erdélyben protestáns fejedelmek uralkodtak, a hódoltságban pedig az oszmán hatalom kevésbé avatkozott be. A rendek ereje is védte az új egyházakat."
   },
   {
    "kerdes": "Milyen jelentősége volt az 1568-as tordai határozatnak?",
    "valaszvazlat": "A határozat a bevett vallások szabad gyakorlását ismerte el, és a közösségekre bízta lelkészük megválasztását. Európában korai türelempélda volt, bár hatálya a bevett felekezetekre korlátozódott."
   }
  ],
  "hibak": [
   "A reformációt pusztán Luther személyes fellépéseként bemutatni, és kihagyni az egyházi válságot, a humanizmust és a könyvnyomtatást.",
   "Az ellenreformációt csak erőszakként leírni, és elfelejteni a tridenti zsinat belső reformjait és a jezsuita iskolákat.",
   "A tordai határozatot a modern, mindenkit megillető vallásszabadsággal azonosítani.",
   "Az evangélikus, a református és az anabaptista irányzatokat egyetlen protestáns táborba sorolni különbségeik nélkül.",
   "A magyar reformációt az európai folyamat puszta másolataként tárgyalni, és kihagyni a három részre szakadás sajátos feltételeit."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A nyugati kereszténység egységének felbomlása és a magyar sajátosságok bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "Az európai reformáció és vallásháborúk, a katolikus megújulás, majd a magyarországi folyamatok öt szakaszban."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Luther tételeinek, a tordai határozatnak és a bécsi békének értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A felekezeti megosztottság és a türelem jogi rendezésének értékelése."
   }
  ]
 },
 {
  "id": "emelt-2027-23",
  "sorszam": 23,
  "egyseg": "V. Politikai intézmények, eszmék, ideológiák",
  "temakor": "V. Politikai intézmények, eszmék, ideológiák",
  "temakorKod": 5,
  "cim": "A francia forradalom és következményei (Emberi és polgári jogok nyilatkozata, jakobinus diktatúra, napóleoni háborúk és a bécsi kongresszus)",
  "bontas": [
   "Emberi és polgári jogok nyilatkozata",
   "Jakobinus diktatúra",
   "Napóleoni háborúk",
   "A bécsi kongresszus"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be a francia forradalom okait és az Emberi és polgári jogok nyilatkozatának alapelveit, valamint azok hatását az alkotmányos rendre.",
   "Értelmezd, hogyan vezetett a forradalom radikalizálódása a jakobinus diktatúrához és a terror rendszeréhez.",
   "Kövesd nyomon Napóleon hatalomra jutását, reformjait és a napóleoni háborúk európai következményeit.",
   "Értékeld a bécsi kongresszus rendezését abból a szempontból, hogy mennyiben állította helyre a régi rendet, és mennyiben hagyta érvényesülni a forradalom örökségét."
  ],
  "reqs": [
   "3.6",
   "4.1"
  ],
  "leckek": [
   "3.6.5 Az Emberi és Polgári Jogok Nyilatkozatának alapkérdései",
   "3.6.6 Az alkotmányos monarchia válsága és bukása",
   "4.1.1 A napóleoni háborúk és a Szent Szövetség Európája",
   "3.6.3 A felvilágosodás jelentősebb gondolatai és főbb képviselői"
  ],
  "bevezetes": "A francia forradalom a modern politika születésének egyik legfontosabb eseménye, mert a rendi társadalom helyébe az állampolgári jogegyenlőség eszméjét állította. A tétel azt vizsgálja, hogyan jutott el Franciaország az emberi jogok ünnepélyes kinyilvánításától a forradalmi terrorig, majd Napóleon birodalmáig és a bécsi rendezésig. A felelet íve az okoktól és a nyilatkozat elveitől vezet a radikalizálódás magyarázatán át a forradalom európai örökségének értékeléséig. Közben érdemes figyelni arra, mikor fordult a szabadság ígérete a szabadság korlátozásába. A forradalom története azért is fontos, mert benne jelent meg először a modern politika több alapkérdése egyszerre. Kié a hatalom forrása, meddig terjed a szabadság, és milyen eszközökkel védhető meg a köztársaság. Ezek a kérdések a felelet minden szakaszában visszatérnek, és a következtetésben együtt kapnak választ.",
  "targyalas": [
   {
    "cim": "A forradalom okai és kitörése",
    "perc": 2,
    "pontok": [
     "Franciaország a 18. század végén súlyos pénzügyi válságban szenvedett, mert a háborúk és az udvar kiadásai meghaladták az állam bevételeit. A rendi társadalom kiváltságai közben igazságtalannak tűntek, hiszen a nemesség és a papság jelentős adókedvezményeket élvezett, miközben a harmadik rend viselte a terhek nagy részét. A polgárság gazdasági ereje nőtt, politikai befolyása azonban nem követte ezt a növekedést. A felvilágosodás eszméi ekkorra már megkérdőjelezték a királyi hatalom isteni eredetét, és a polgárság követelései a tehetség és az érdem elvét állították a születési előjogok helyébe, és ezzel a rendi társadalom alapjait kérdőjelezték meg.",
     "XVI. Lajos 1789-ben összehívta a rendi gyűlést, hogy az adóreformhoz támogatást szerezzen. A harmadik rend képviselői azonban nemzetgyűléssé nyilvánították magukat, és alkotmányt követeltek. A Bastille bevétele 1789. július 14-én a párizsi nép forradalmi fellépésének jelképévé vált. A vidéken a parasztok a feudális terhek eltörlését követelték, ezért a nemzetgyűlés augusztusban felszámolta a rendi kiváltságok rendszerét.",
     "A forradalom első szakasza alkotmányos monarchiát kívánt teremteni. A király hatalmát törvények korlátozták volna, a polgárok jogait pedig alkotmány rögzítette volna. A folyamatot azonban a király szökési kísérlete, a háborús fenyegetés és a társadalmi feszültségek egyre inkább radikalizálták. A monarchia bukása 1792-ben köztársaság kikiáltásához vezetett, és a forradalom új, erőszakosabb szakaszba lépett.",
     "A forradalom kitörését a pénzügyi válság közvetlen eseményei is elősegítették. A király pénzügyminiszterei sorra megbuktak az adóreform kísérleteivel, mert a kiváltságos rendek ellenálltak a terhek megosztásának. A rossz termés és a kenyérárak emelkedése a városi lakosság elégedetlenségét növelte. A rendi gyűlés összehívása ezért nem megoldást hozott, hanem a politikai rendszer egészét tette vita tárgyává, és a harmadik rend követelései gyorsan alkotmányos programmá váltak.",
     "A nemzetgyűlés első intézkedései a rendi társadalom felszámolását szolgálták. Az augusztusi határozatok eltörölték a feudális terheket és a rendi kiváltságokat, az egyházi javak államosítása pedig az állam adósságainak fedezését szolgálta. Az egyház polgári alkotmánya a papságot állami alkalmazottakká tette, és ezzel a forradalom jelentős ellenzéket szerzett magának. A vallási kérdés így a forradalom egyik tartós konfliktusforrásává vált, amely a vidéki ellenállást is táplálta."
    ]
   },
   {
    "cim": "Az Emberi és polgári jogok nyilatkozata",
    "perc": 3,
    "pontok": [
     "Az Emberi és polgári jogok nyilatkozatát a nemzetgyűlés 1789. augusztus 26-án fogadta el. A dokumentum kimondta, hogy az emberek szabadnak és jogokban egyenlőnek születnek, a hatalom forrása pedig a nemzet. A szabadság, a tulajdon, a biztonság és az elnyomással szembeni ellenállás joga a polgári rend alapelveivé vált. A nyilatkozat ezzel a rendi kiváltságok helyébe az egyéni jogok rendszerét állította, és a nyilatkozat nyelvezete az egyetemes emberi jogok igényét fejezte ki, ezért hatása a francia határokon messze túlmutatott.",
     "A nyilatkozat a hatalommegosztás elvét is rögzítette, mert a törvényhozás, a végrehajtás és a bíráskodás szétválasztását követelte. A törvény előtti egyenlőség és a hivatalviselés nyitottsága a tehetség és az érdem elvét emelte a születési előjogok helyébe. A szólás és a vallás szabadsága szintén helyet kapott az elvek között. Ezek az elvek a felvilágosodás gondolkodóinak, köztük Locke és Montesquieu hatását tükrözték, és a törvény előtti egyenlőség elve a rendi bíráskodás felszámolását is jelentette, és az egységes jogrend kialakulását segítette.",
     "A nyilatkozat jelentősége túlmutatott Franciaországon, mert az emberi jogok egyetemes igényét fogalmazta meg. Az 1791-es alkotmány a nyilatkozat elveire épült, de a választójogot vagyoni feltételhez kötötte, és a nők politikai jogait nem ismerte el. A jogegyenlőség ígérete tehát a gyakorlatban korlátozott maradt. Mégis ez a dokumentum vált a modern alkotmányosság egyik legfontosabb hivatkozási pontjává, amelynek elvei a későbbi emberi jogi nyilatkozatokban is tovább éltek.",
     "A nyilatkozat elveinek hatása az amerikai Függetlenségi nyilatkozattal való rokonságban is megmutatkozik. Mindkét dokumentum az emberi jogokat és a hatalom beleegyezésen alapuló eredetét hirdette, és mindkettő a felvilágosodás gondolkodására épült. A francia nyilatkozat azonban a társadalom egészének átalakítását célozta, mert a rendi kiváltságok rendszerét kívánta felszámolni. Egyetemes igénye miatt a dokumentum a későbbi emberi jogi gondolkodás egyik legfontosabb forrásává vált, és az 1948-as egyetemes nyilatkozat előzményeként is számon tartják.",
     "A nyilatkozat és a forradalmi gyakorlat közötti feszültség a nők helyzetében is megmutatkozott. A forradalom a férfi polgárok jogegyenlőségét hirdette, a nők politikai jogait azonban nem ismerte el, és Olympe de Gouges női jogokról szóló nyilatkozatát elutasították. A gyarmatokon a rabszolgaság eltörlése is csak a forradalom radikális szakaszában merült fel komolyan. Ezek a korlátok azt mutatják, hogy az egyetemes elvek érvényesülése a kor társadalmi viszonyaihoz kötődött, és a jogegyenlőség kiterjesztése hosszú folyamat maradt."
    ]
   },
   {
    "cim": "A jakobinus diktatúra és a terror",
    "perc": 3,
    "pontok": [
     "A köztársaság kikiáltása után Franciaország háborúba keveredett Európa monarchiáival, miközben a vidéken ellenforradalmi felkelések robbantak ki. A háborús veszély és a gazdasági nyomor a forradalom radikálisait erősítette. A jakobinusok Robespierre vezetésével a nép nevében követelték a hatalom összpontosítását. XVI. Lajos kivégzése 1793-ban végleg szakított a monarchiával, és a forradalom sorsát a háború kimeneteléhez kötötte, és a háborús veszély a forradalom védelmét nemzeti üggyé tette, és a hadsereg tömeges mozgósítását is lehetővé tette.",
     "A jakobinus diktatúra intézménye a Közjóléti Bizottság volt, amely rendkívüli hatalmat gyakorolt. A terror rendszere a forradalmi törvényszékeken és a gyanúsakról szóló törvényen alapult, amely alapján ezreket végeztek ki. A diktatúra ár- és bérszabályozással, valamint a hadsereg tömeges mozgósításával próbálta megmenteni a köztársaságot. A keresztény vallás visszaszorítása és az ész kultuszának bevezetése a forradalom ideológiai igényét mutatta, és a terror rendszere a forradalom ellenségeinek körét egyre szélesebben határozta meg, ezért az erőszak végül a forradalom saját híveit is elérte.",
     "A terror magyarázatában a körülmények és az eszmék egyaránt szerepet játszanak. A háború és a polgárháború valódi veszélyt jelentett, de a jakobinusok a társadalom teljes átalakítását is célul tűzték ki, és az ellenfeleket a nép ellenségeiként bélyegezték meg. A szabadság nevében gyakorolt erőszak így a forradalom saját elveit fordította ki. Robespierre bukása 1794-ben a terror végét jelentette, a köztársaság azonban tovább gyengült, és a hadsereg szerepe megnőtt.",
     "A jakobinus diktatúra társadalmi intézkedései a szegények támogatását is szolgálták. Az árak maximálása és a kenyér biztosítása a városi lakosság megnyerését célozta, a rabszolgaság eltörlése pedig a forradalom egyetemes igényét fejezte ki. A hadsereg tömeges mozgósítása a köztársaság védelmét szolgálta, és a katonai sikerek a diktatúra tekintélyét is erősítették. Ezek az intézkedések azt mutatják, hogy a terror rendszere nemcsak elnyomásra épült, hanem a háborús kormányzás eszközeit is alkalmazta.",
     "A terror végét Robespierre elszigetelődése hozta el. A diktatúra vezetői közötti viták és a háborús helyzet javulása a terror fenntartásának indokait gyengítették. A konvent 1794-ben letartóztatta Robespierre-t és társait, akiket kivégeztek. A thermidori fordulat után a köztársaság mérsékeltebb szakasza következett, de a politikai instabilitás megmaradt, és a hadsereg szerepe tovább nőtt, és a forradalom így a diktatúra után sem talált tartós alkotmányos rendet."
    ]
   },
   {
    "cim": "Napóleon hatalma és reformjai",
    "perc": 2,
    "pontok": [
     "Napóleon Bonaparte katonai sikereire támaszkodva 1799-ben államcsínnyel szerezte meg a hatalmat. Első konzulként, majd 1804-től császárként rendezett kormányzást ígért a forradalmi zűrzavar után. Hatékony közigazgatást épített ki, a prefektusok rendszerével a központi hatalmat a tartományokban is érvényesítette. A konkordátum a katolikus egyházzal rendezte a viszonyt, és ezzel a társadalom jelentős részét megnyerte, és Napóleon kormányzásának hatékonysága a forradalom utáni rend iránti igényt elégítette ki, és ezért a társadalom jelentős része elfogadta rendszerét.",
     "Napóleon legmaradandóbb alkotása a Code civil, az 1804-ben kiadott polgári törvénykönyv volt. A kódex a törvény előtti egyenlőséget, a tulajdon védelmét és a szerződés szabadságát rögzítette, és Európa számos országában mintává vált. A reformok a forradalom jogi vívmányait őrizték meg, miközben a politikai szabadságot korlátozták. Napóleon rendszere ezért a forradalom örökösének és felszámolójának egyszerre tekinthető.",
     "A császári hatalom legitimitását katonai győzelmek és a rend ígérete adta. A cenzúra és a rendőrség működése azonban a diktatórikus vonásokat erősítette. A társadalom mégis elfogadta a rendszert, mert a forradalom és a terror után a kiszámíthatóság vonzó volt. Ez a tapasztalat azt mutatja, hogy a szabadság és a rend közötti egyensúly a modern politika egyik tartós kérdése maradt, és a cenzúra és a rendőrségi ellenőrzés a politikai szabadságot korlátozta, de a társadalmi rend helyreállítása sokak számára fontosabbnak tűnt.",
     "Napóleon hatalmát a népszavazásokkal is igyekezett legitimálni. A konzulátus és a császárság kérdésében tartott szavazások a nép támogatását hirdették, bár a szavazás szabadsága korlátozott volt. A becsületrend alapítása a katonai és polgári érdemeket jutalmazta, és új elit kialakulását segítette. Napóleon rendszere így a forradalom érdemelvét őrizte meg, miközben a politikai döntéshozatalt egyetlen ember kezében összpontosította.",
     "A Code civil hatása Franciaország határain túl is érvényesült. A meghódított területeken bevezetett törvénykönyv a jogegyenlőséget és a tulajdon védelmét terjesztette, és sok ország jogrendszerének mintájává vált a háborúk után is. A kódex világos szerkezete és egyetemes igénye a modern kodifikáció példájává tette. Napóleon jogi öröksége ezért a katonai hódításainál tartósabbnak bizonyult, és a polgári jog fejlődését napjainkig meghatározza."
    ]
   },
   {
    "cim": "A napóleoni háborúk és a bécsi kongresszus",
    "perc": 3,
    "pontok": [
     "A napóleoni háborúk Európa térképét többször átrajzolták. Napóleon győzelmei nyomán Franciaország befolyása a kontinens nagy részére kiterjedt, a meghódított területeken pedig a Code civil és a jogegyenlőség eszméi terjedtek. A kontinentális zárlat Anglia gazdasági megtörését célozta, de a kereskedelmi korlátozások a szövetségeseket is sújtották. A hódítások ellenállást szültek, és a nemzeti érzés erősödése végül Napóleon ellen fordult, és a napóleoni háborúk a nemzeti érzés erősödését is elősegítették, mert a megszállás ellenállást szült a meghódított népek körében.",
     "A fordulatot az 1812-es oroszországi hadjárat kudarca hozta, amelyben a francia hadsereg jelentős része elpusztult. A lipcsei népek csatája 1813-ban a szövetségesek győzelmével végződött, Napóleon 1814-ben lemondott, majd a waterlooi vereség 1815-ben végleg lezárta uralmát. A háborúk tanulsága az volt, hogy a forradalmi eszméket hordozó birodalom sem tudta tartósan legyőzni a nemzeti ellenállást és a koalíciók erejét.",
     "A bécsi kongresszus 1814 és 1815 között Metternich vezetésével a régi rend helyreállítására törekedett. A legitimitás elve alapján a trónjukat vesztett uralkodókat visszahelyezték, a területi rendezést pedig a hatalmi egyensúly szempontja határozta meg. A Szent Szövetség a monarchiák együttműködését szolgálta a forradalmi mozgalmak ellen. A rendezés évtizedekre elkerülte az általános európai háborút, de a nemzeti és liberális törekvéseket elfojtotta, és a Szent Szövetség rendszere a forradalmi mozgalmak elfojtását szolgálta, de a nemzeti törekvéseket tartósan nem tudta felszámolni.",
     "A bécsi rendezés mégsem tudta eltörölni a forradalom örökségét. A jogegyenlőség, az alkotmányosság és a nemzeti önrendelkezés eszméi tovább éltek, és a 19. század forradalmainak hajtóerejévé váltak. A Code civil hatása a kongresszus után is megmaradt Európa jogrendszereiben. A francia forradalom következménye ezért kettős volt, mert a régi rend helyreállítása ellenére a modern politika alapelvei végleg megváltoztak, és a forradalom eszméinek továbbélése azt bizonyítja, hogy a politikai változások gondolati öröksége túléli a hatalmi restaurációkat.",
     "A bécsi kongresszus területi rendezése a hatalmi egyensúlyt szolgálta. Franciaországot határai közé szorították, de nem büntették túlzottan, mert a rendezés célja a tartós béke volt. Poroszország és Ausztria megerősödött, a német államok szövetsége pedig a francia terjeszkedés ellen védett. A kongresszus munkája a modern diplomácia egyik legfontosabb teljesítménye volt, mert évtizedekre elkerülte az általános háborút, bár a nemzeti törekvések elfojtása újabb válságokat készített elő."
    ]
   }
  ],
  "kovetkeztetes": "A francia forradalom a rendi társadalom helyébe az állampolgári jogegyenlőség eszméjét állította, és ezzel a modern politika alapjait rakta le. Az Emberi és polgári jogok nyilatkozata egyetemes elveket fogalmazott meg, a jakobinus terror azonban megmutatta, hogyan fordulhat a szabadság ígérete erőszakba. Napóleon a forradalom jogi vívmányait őrizte meg, miközben birodalmat épített, a bécsi kongresszus pedig a régi rendet állította helyre. A rendezés ellenére a forradalom eszméi tovább éltek, és a 19. század átalakulásainak meghatározó örökségévé váltak. A szabadság és a rend egyensúlyának kérdése ezért a modern politika tartós feladatává vált.",
  "fogalmak": [
   {
    "fogalom": "harmadik rend",
    "magyarazat": "A rendi társadalom polgárokból és parasztokból álló rétege, amely a terhek nagy részét viselte."
   },
   {
    "fogalom": "nemzetgyűlés",
    "magyarazat": "A harmadik rend képviselőiből alakult testület, amely alkotmányt követelt és a forradalom első döntéseit hozta."
   },
   {
    "fogalom": "hatalommegosztás",
    "magyarazat": "A törvényhozó, végrehajtó és bírói hatalom szétválasztásának elve a zsarnokság megakadályozására."
   },
   {
    "fogalom": "jakobinus",
    "magyarazat": "A forradalom radikális irányzata, amely a köztársaság védelmében diktatúrát és terrort alkalmazott."
   },
   {
    "fogalom": "Közjóléti Bizottság",
    "magyarazat": "A jakobinus diktatúra vezető testülete, amely rendkívüli hatalmat gyakorolt."
   },
   {
    "fogalom": "terror",
    "magyarazat": "A forradalmi kormány erőszakos eszköze az ellenfelek megfélemlítésére és felszámolására."
   },
   {
    "fogalom": "Code civil",
    "magyarazat": "Napóleon 1804-es polgári törvénykönyve, amely a jogegyenlőséget és a tulajdon védelmét rögzítette."
   },
   {
    "fogalom": "kontinentális zárlat",
    "magyarazat": "Napóleon gazdasági blokádja Anglia ellen, amely megtiltotta az angol áruk európai kereskedelmét."
   },
   {
    "fogalom": "legitimitás",
    "magyarazat": "A bécsi kongresszus elve, amely szerint a trónjukat vesztett uralkodókat vissza kell helyezni."
   },
   {
    "fogalom": "Szent Szövetség",
    "magyarazat": "Az európai monarchiák szövetsége a forradalmi mozgalmak elfojtására."
   }
  ],
  "evszamok": [
   {
    "ev": "1789. július 14.",
    "esemeny": "A Bastille bevétele Párizsban."
   },
   {
    "ev": "1789. augusztus 26.",
    "esemeny": "Az Emberi és polgári jogok nyilatkozatának elfogadása."
   },
   {
    "ev": "1791",
    "esemeny": "Franciaország első alkotmánya, az alkotmányos monarchia kísérlete."
   },
   {
    "ev": "1792",
    "esemeny": "A monarchia bukása és a köztársaság kikiáltása."
   },
   {
    "ev": "1793",
    "esemeny": "XVI. Lajos kivégzése és a jakobinus diktatúra kezdete."
   },
   {
    "ev": "1794",
    "esemeny": "Robespierre bukása és a terror vége."
   },
   {
    "ev": "1799",
    "esemeny": "Napóleon államcsínye és a konzulátus kezdete."
   },
   {
    "ev": "1804",
    "esemeny": "A Code civil kiadása és Napóleon császárrá koronázása."
   },
   {
    "ev": "1812",
    "esemeny": "Napóleon oroszországi hadjáratának kudarca."
   },
   {
    "ev": "1815",
    "esemeny": "A waterlooi csata és a bécsi kongresszus záróokmányának aláírása."
   }
  ],
  "szemelyek": [
   {
    "nev": "XVI. Lajos",
    "szerep": "Francia király, akinek szökési kísérlete és kivégzése a forradalom radikalizálódását jelezte."
   },
   {
    "nev": "Robespierre",
    "szerep": "A jakobinus diktatúra vezető alakja, a terror rendszerének irányítója."
   },
   {
    "nev": "Napóleon Bonaparte",
    "szerep": "Hadvezér és császár, a Code civil megalkotója és a napóleoni háborúk irányítója."
   },
   {
    "nev": "Metternich",
    "szerep": "Osztrák államférfi, a bécsi kongresszus rendezésének fő alakja."
   },
   {
    "nev": "Montesquieu",
    "szerep": "Felvilágosodáskori gondolkodó, a hatalommegosztás elvének kidolgozója."
   },
   {
    "nev": "Mirabeau",
    "szerep": "A nemzetgyűlés szónoka, az alkotmányos monarchia híve a forradalom első szakaszában."
   }
  ],
  "forrasok": [
   {
    "id": "d0682e93-1bae-5934-b9a7-d810c35aca63",
    "cim": "Az Emberi és Polgári Jogok Nyilatkozata (1789)",
    "kerdesek": [
     "Milyen jogokat nyilvánít ki a dokumentum, és hogyan határozza meg a hatalom forrását?",
     "Hogyan jelenik meg a nyilatkozatban a hatalommegosztás és a törvény előtti egyenlőség elve?",
     "Milyen korlátai voltak a nyilatkozat elveinek érvényesülésének az 1791-es alkotmány gyakorlatában?"
    ]
   },
   {
    "id": "b23888a2-7c86-5991-a5b3-e8ad8b75df5b",
    "cim": "A Code civil (1804) és a bécsi kongresszus záróokmánya (1815)",
    "kerdesek": [
     "Milyen forradalmi vívmányokat őrzött meg a Code civil, és milyen politikai szabadságokat korlátozott Napóleon rendszere?",
     "Milyen elvek alapján rendezte át Európa térképét a bécsi kongresszus záróokmánya?",
     "Hogyan viszonyul egymáshoz a két forrás a forradalom örökségének megítélésében?"
    ]
   }
  ],
  "ervek": [
   "A nyilatkozat elvei egyetemes igényt fogalmaztak meg, ezért hatásuk messze túlmutatott Franciaországon, még ha érvényesülésük korlátozott maradt is.",
   "A jakobinus terror a háborús veszélyből és a társadalom teljes átalakításának ideológiai igényéből egyaránt fakadt.",
   "Napóleon rendszere a forradalom örököse és felszámolója egyszerre volt, mert jogi vívmányait megőrizte, politikai szabadságát viszont korlátozta.",
   "A bécsi rendezés a hatalmi egyensúlyt évtizedekre biztosította, de a nemzeti és liberális törekvések elfojtása újabb konfliktusokat készített elő.",
   "A forradalom legfontosabb öröksége az állampolgári jogegyenlőség eszméje, amely a restauráció ellenére sem tűnt el Európából."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Milyen okok vezettek a francia forradalom kitöréséhez?",
    "valaszvazlat": "A pénzügyi válság, a rendi kiváltságok igazságtalansága és a polgárság politikai háttérbe szorítása együtt teremtett robbanásveszélyes helyzetet. A felvilágosodás eszméi ekkorra már aláásták a királyi hatalom tekintélyét."
   },
   {
    "kerdes": "Miben állt az Emberi és polgári jogok nyilatkozatának újdonsága?",
    "valaszvazlat": "A dokumentum a hatalom forrásává a nemzetet tette, és az emberek született jogegyenlőségét nyilvánította ki. A rendi kiváltságok helyébe az egyéni jogok és a hatalommegosztás rendszere lépett."
   },
   {
    "kerdes": "Hogyan magyarázható a jakobinus terror kialakulása?",
    "valaszvazlat": "A háború és az ellenforradalmi felkelések valódi veszélyt jelentettek, a jakobinusok azonban a társadalom teljes átalakítását is célul tűzték ki. Az ellenfelek népellenséggé nyilvánítása a terror ideológiai alapjává vált."
   },
   {
    "kerdes": "Miért tekinthető Napóleon a forradalom örökösének?",
    "valaszvazlat": "A Code civil megőrizte a törvény előtti egyenlőséget és a tulajdon védelmét, közigazgatási reformjai pedig a modern államot szolgálták. Politikai szabadságot azonban nem biztosított, ezért rendszere diktatórikus vonásokat is hordozott."
   },
   {
    "kerdes": "Mennyiben sikerült a bécsi kongresszusnak helyreállítania a régi rendet?",
    "valaszvazlat": "A kongresszus visszahelyezte az uralkodókat és a hatalmi egyensúlyt biztosította, a forradalmi eszméket azonban nem tudta eltörölni. A jogegyenlőség és a nemzeti önrendelkezés gondolata a 19. század mozgalmaiban élt tovább."
   }
  ],
  "hibak": [
   "A forradalmat egyetlen okkal, például csak a király személyével vagy csak a gazdasági válsággal magyarázni.",
   "Az Emberi és polgári jogok nyilatkozatát a mai teljes jogegyenlőség megvalósulásaként bemutatni, és elfelejteni a választójog korlátozását.",
   "A jakobinus terrort kizárólag Robespierre gonoszságával magyarázni a háborús és társadalmi körülmények említése nélkül.",
   "Napóleont pusztán hódítóként leírni, és kihagyni a Code civil és a közigazgatási reformok jelentőségét.",
   "A bécsi kongresszust a forradalom örökségének teljes eltörléseként bemutatni."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A modern politika születésének felvetése és a szabadság és rend kérdésének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "Az okok, a nyilatkozat, a jakobinus diktatúra, Napóleon rendszere és a bécsi rendezés öt szakaszban."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A nyilatkozat, a Code civil és a bécsi záróokmány összevetése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A forradalom kettős örökségének értékelése."
   }
  ]
 },
 {
  "id": "emelt-2027-24",
  "sorszam": 24,
  "egyseg": "V. Politikai intézmények, eszmék, ideológiák",
  "temakor": "V. Politikai intézmények, eszmék, ideológiák",
  "temakorKod": 5,
  "cim": "A felvilágosodás és a 19. század eszméi",
  "bontas": [
   "A felvilágosodás államelméletei",
   "Liberalizmus",
   "Nacionalizmus",
   "Konzervativizmus",
   "Szocializmus és a keresztény társadalmi válasz"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be a felvilágosodás fő gondolkodóinak államelméleteit és hatásukat az alkotmányos berendezkedésekre.",
   "Értelmezd a liberalizmus és a konzervativizmus ellentétét a szabadság, a hagyomány és a társadalmi változás kérdésében.",
   "Mutasd be a nacionalizmus kettős arcát a nemzeti önrendelkezés és a nemzetiségek elnyomásának példáján.",
   "Értékeld a szocializmus kialakulását az ipari forradalom társadalmi ellentmondásaival összefüggésben, és mutasd be a keresztény társadalmi tanítás válaszát."
  ],
  "reqs": [
   "3.6",
   "4.1",
   "4.2"
  ],
  "leckek": [
   "3.6.3 A felvilágosodás jelentősebb gondolatai és főbb képviselői",
   "4.1.2 A korszak főbb eszmeáramlatainak jellemzői",
   "4.1.3 A legfontosabb állam- és alkotmányjogi fogalmak",
   "4.2.2 Az ipari fordalom teremtette ellentmondások"
  ],
  "bevezetes": "A felvilágosodás és a 19. század eszméi a modern politika gondolkodási alapjait teremtették meg. A tétel azt vizsgálja, hogyan vált az észre és az emberi jogokra épülő gondolkodásból egymással versengő politikai programok sora. A liberalizmus a szabadságot, a nacionalizmus a nemzetet, a konzervativizmus a hagyományt, a szocializmus pedig a társadalmi egyenlőséget állította középpontba. A felelet íve a felvilágosodás államelméleteitől vezet az egyes eszmeáramlatok összevetéséig, különös figyelemmel arra, hogyan válaszoltak az ipari társadalom új kérdéseire. Az eszmék története azért különösen tanulságos, mert mindegyik áramlat a kor valós kérdéseire keresett választ. A szabadság, a nemzet, a hagyomány és az egyenlőség értékei nem egymást kizáró jelszavak voltak, hanem a modern társadalom tartós feszültségeit fejezték ki. A felelet ezért az eszméket nemcsak bemutatja, hanem egymáshoz is viszonyítja.",
  "targyalas": [
   {
    "cim": "A felvilágosodás államelméletei",
    "perc": 3,
    "pontok": [
     "A felvilágosodás gondolkodói az észt és a tapasztalatot állították a hagyomány és a tekintély helyébe. A világ megismerhetőnek és alakíthatónak tűnt, ezért a társadalom rendjét is ésszerű elvek alapján kívánták újjászervezni. A vallási türelem, a szólásszabadság és a törvény előtti egyenlőség követelése a rendi társadalom bírálatát jelentette. Az enciklopédisták munkája a tudás terjesztésével a közvélemény formálását is szolgálta.",
     "Locke elmélete szerint az emberek természetes jogokkal rendelkeznek, amelyek közé az élet, a szabadság és a tulajdon védelme tartozik. A hatalom a kormányzottak beleegyezéséből származik, ezért a zsarnoksággal szemben az ellenállás is igazolható. Montesquieu a hatalommegosztás elvét dolgozta ki, amely szerint a törvényhozó, a végrehajtó és a bírói hatalom szétválasztása akadályozza meg a hatalommal való visszaélést. Ezek az elméletek az angol alkotmányos monarchia és az amerikai alkotmány gyakorlatában is megjelentek, és Locke gondolatai az amerikai alkotmányozásra is hatottak, mert a természetes jogok elve a függetlenségi nyilatkozatban is megjelent.",
     "Rousseau a társadalmi szerződés gondolatával a népszuverenitás elvét fogalmazta meg. Érvelése szerint a törvényeknek a közösség általános akaratát kell kifejezniük, ezért a polgárok részvétele a döntéshozatalban alapvető követelmény. Gondolatai a francia forradalom ideológiájára is hatottak, bár az általános akarat értelmezése visszaélésekre is lehetőséget adott. A felvilágosodás így egyszerre teremtette meg az alkotmányosság és a forradalmi radikalizmus gondolati alapjait.",
     "A felvilágosodás eszméi a felvilágosult abszolutizmus gyakorlatában is megjelentek. Mária Terézia és II. József reformjai az oktatás, az igazságszolgáltatás és a vallási türelem terén modernizálták a birodalmat, de a hatalom megosztását nem vállalták. A reformok felülről érkeztek, ezért a társadalom ellenállásába ütköztek, II. József rendeleteinek jelentős részét vissza kellett vonni. A tapasztalat azt mutatta, hogy a modernizáció tartós sikeréhez a társadalom részvétele is szükséges, és iI, és józsef reformjainak kudarca azt mutatta, hogy a felülről érkező modernizáció társadalmi támogatás nélkül törékeny marad.",
     "A felvilágosodás gondolkodói a vallási türelmet is követelték, mert a vallásháborúk tapasztalata megmutatta a kényszerítés kudarcát. Voltaire a szólásszabadság és a vallási türelem híveként bírálta az egyházi visszaéléseket, és a természettudományos gondolkodást népszerűsítette. A felvilágosodás kritikai szelleme a tekintélyek megkérdőjelezését tette természetessé. Ez a szellem a sajtó és a közvélemény kialakulásával a modern politika egyik alapfeltételévé vált, mert a hatalom döntései nyilvánosan bírálhatóvá lettek."
    ]
   },
   {
    "cim": "A liberalizmus programja",
    "perc": 2,
    "pontok": [
     "A liberalizmus a felvilágosodás örökségére építve az egyéni szabadságot állította középpontba. Programja az alkotmányosságot, a törvény előtti egyenlőséget, a szólás és a vallás szabadságát, valamint a szabad gazdasági tevékenységet követelte. A liberálisok a rendi kiváltságok eltörlését és a hivatalviselés nyitottságát hirdették. A szabad verseny elve a gazdasági életben az állam beavatkozásának korlátozását jelentette, és a liberalizmus követelései a sajtószabadságot is magukba foglalták, mert a nyilvános vita a hatalom ellenőrzésének eszközévé vált.",
     "A liberalizmus a 19. század első felében a polgárság politikai programjává vált. Angliában a választójog kiterjesztése és a gabonavámok eltörlése a liberális reformok eredménye volt. Magyarországon a reformkor liberálisai, köztük Széchenyi és Kossuth, a jobbágyfelszabadítást, a közteherviselést és az alkotmányos átalakulást követelték. Széchenyi Hitel című műve a gazdasági modernizáció és a társadalmi reform összekapcsolását hirdette.",
     "A liberalizmus korlátai a század második felében váltak láthatóvá. A szabad verseny a munkások kiszolgáltatottságát növelte, a választójog pedig sokáig vagyoni feltételhez kötődött. A liberális állam az egyéni szabadságot védte, de a társadalmi egyenlőtlenségek kezelésére kevés eszköze volt. Ez a hiány teremtette meg a szocialista mozgalmak térnyerésének feltételeit, és a liberalizmust is önvizsgálatra kényszerítette.",
     "A liberalizmus gazdasági gondolkodását Adam Smith munkássága alapozta meg. A nemzetek gazdagsága című műve szerint a szabad verseny és a munkamegosztás a társadalom jólétét szolgálja, az állam beavatkozását pedig korlátozni kell. A gazdasági liberalizmus a céhek és a monopóliumok felszámolását követelte, és a kereskedelem szabadságát hirdette. Ez a program a polgárság érdekeivel találkozott, és a kapitalista gazdaság fejlődését segítette, miközben a munkások védelmének kérdését nyitva hagyta.",
     "A liberalizmus politikai intézményei a parlamentáris rendszerben valósultak meg. A választójog fokozatos kiterjesztése, a felelős kormány és a sajtószabadság a liberális alkotmányosság elemeivé váltak. Angliában a reformok békés úton, törvényhozással történtek, míg Európa más részein forradalmak kényszerítették ki az átalakulást. A liberalizmus öröksége ezért nemcsak eszme, hanem intézményi rend is, amely a modern demokráciák alapjává vált."
    ]
   },
   {
    "cim": "A nacionalizmus kettős arca",
    "perc": 3,
    "pontok": [
     "A nacionalizmus a nemzetet tekintette a politikai közösség alapjának, és a nemzeti önrendelkezést követelte. A közös nyelv, kultúra és történelem tudata a napóleoni háborúk ellenállásában erősödött meg Európa-szerte. A nacionalizmus a 19. században államalkotó erővé vált, mert Németország és Olaszország egyesülése a nemzeti egység eszméjére épült. A nemzeti érzés a tömegek politikai mozgósításának is eszközévé vált, és a nemzeti egység eszméje a széttagolt német és olasz területeken különösen erős vonzerőt gyakorolt, mert a politikai egység gazdasági előnyöket is ígért.",
     "A nacionalizmus felszabadító arcát a birodalmak elnyomása elleni küzdelmek mutatják. A magyar reformkor és az 1848-as forradalom a nemzeti önállóságot a polgári átalakulással kapcsolta össze. A balkáni népek függetlenségi mozgalmai szintén a nemzeti önrendelkezés igényéből táplálkoztak. Ezekben az esetekben a nacionalizmus a szabadság és az alkotmányosság szövetségese volt.",
     "A nacionalizmus elnyomó arca akkor jelent meg, amikor a nemzetállam a területén élő kisebbségek asszimilációját követelte. A magyarországi nemzetiségi politika feszültségei és a német egység utáni kulturális küzdelem ezt a veszélyt példázzák. A nemzeti felsőbbrendűség gondolata a gyarmatosítás igazolásaként is szolgált. A nacionalizmus történelmi megítélése ezért attól függ, hogy önrendelkezést vagy mások jogainak tagadását szolgálta-e, és a gyarmatosítás igazolása a nemzeti felsőbbrendűség gondolatára épült, és ezzel a nacionalizmus legsötétebb arcát mutatta meg.",
     "A nacionalizmus kulturális alapjait a nyelvújítás és a nemzeti történelem kutatása teremtette meg. A nemzeti nyelvek irodalmi rangra emelése és a néphagyomány gyűjtése a közösségi identitást erősítette. Herder gondolkodása szerint minden nemzet saját szellemmel rendelkezik, amelynek kibontakozása értékes. A kulturális nacionalizmus így megelőzte a politikai programokat, és a nemzetállamok kialakulásának szellemi alapjává vált, mert a közös nyelv és múlt tudata nélkül politikai egység sem születhetett volna.",
     "A nacionalizmus és a liberalizmus viszonya a század során megváltozott. A század első felében a nemzeti mozgalmak az alkotmányossággal és a szabadságjogokkal kapcsolódtak össze, mert a birodalmi elnyomás ellen küzdöttek. A nemzetállamok megalakulása után azonban a nacionalizmus egyre inkább a hatalom és a terjeszkedés igazolásává vált. Ez a fordulat azt mutatja, hogy ugyanaz az eszme eltérő történelmi helyzetekben ellentétes politikai szerepet tölthet be."
    ]
   },
   {
    "cim": "A konzervativizmus válasza",
    "perc": 2,
    "pontok": [
     "A konzervativizmus a francia forradalom tapasztalataira válaszul született. Burke érvelése szerint a társadalom nem tervezőasztalon születik, hanem nemzedékek tapasztalatából nő ki, ezért a hagyomány és a fokozatos változás értékesebb a gyökeres átalakításnál. A konzervatívok a rendet, a tekintélyt és az egyház szerepét védték, de a reformot nem vetették el teljesen. Számukra a változás akkor elfogadható, ha a közösség folytonosságát nem szakítja meg, és burke érvelése a francia forradalom erőszakának tapasztalatára épült, és a fokozatos reform híveinek alapművévé vált.",
     "A konzervativizmus a 19. században a monarchiák és az arisztokrácia politikai támaszává vált, de alkalmazkodni is tudott. Bismarck szociális törvényei azt mutatják, hogy a konzervatív állam a munkáskérdésre is választ keresett a rend fenntartása érdekében. A konzervatív gondolkodás tartós kérdése az maradt, hogyan őrizhető meg a társadalmi stabilitás a gyors változások korában. Ez a kérdés a liberalizmus szabadságigényével állandó feszültségben állt.",
     "A konzervativizmus a társadalmi rend védelmében az egyház és a család szerepét is hangsúlyozta. A konzervatív gondolkodók szerint ezek az intézmények a közösség erkölcsi alapjait őrzik, és nélkülük a társadalom széthullik. A 19. század második felében a konzervatív pártok a választójog kiterjesztésével is megbékéltek, és a tömegpolitika eszközeit is átvették. A konzervativizmus így nem maradt a régi rend merev védelme, hanem alkalmazkodó politikai áramlattá vált.",
     "A konzervativizmus és a liberalizmus vitája a társadalmi változás sebességéről szólt. A liberálisok a reformok gyorsaságát, a konzervatívok a folytonosság megőrzését hangsúlyozták, és mindkét oldal a közösség javára hivatkozott. A vitában a hagyomány és az ész viszonya állt a középpontban. A modern demokráciák működése jelentős részben e két igény egyensúlyán múlik, mert a stabilitás és a megújulás egyaránt szükséges a társadalom működéséhez.",
     "A konzervativizmus a 19. század végén a szociális kérdésre is választ keresett. A konzervatív kormányok társadalombiztosítási intézkedései azt mutatják, hogy a rend fenntartása érdekében a reform eszközeit is alkalmazták. Bismarck törvényei a betegség és az öregség kockázatára adtak állami választ, és ezzel a munkások egy részét is megnyerték. A konzervatív szociálpolitika példája azt bizonyítja, hogy az eszmék a gyakorlatban alkalmazkodtak egymáshoz, és a politikai verseny minden áramlatot tanulásra kényszerített."
    ]
   },
   {
    "cim": "A szocializmus és a keresztény társadalmi válasz",
    "perc": 3,
    "pontok": [
     "Az ipari forradalom új társadalmi ellentmondásokat teremtett. A gyári munkások hosszú munkaidővel, alacsony bérekkel és bizonytalan megélhetéssel küzdöttek, a városi nyomor pedig szembetűnővé vált. A liberalizmus szabad versenye ezekre a kérdésekre nem adott választ. A szocialista gondolkodók ezért a termelési eszközök közösségi tulajdonát és a társadalmi egyenlőséget követelték, és a városi nyomor látványa a közvéleményt is megérintette, és a szociális kérdés a politika napirendjére került.",
     "Marx és Engels Kommunista kiáltványa 1848-ban az osztályharc elméletére építette a történelem magyarázatát. Érvelésük szerint a kapitalizmus belső ellentmondásai szükségszerűen vezetnek a munkásosztály győzelméhez és az osztály nélküli társadalomhoz. A szocialista mozgalom pártokba és szakszervezetekbe szerveződött, és a választójog kiterjesztésével parlamenti befolyást is szerzett. A mozgalom irányzatai között a forradalmi és a reformista út hívei vitáztak egymással, és a Kommunista kiáltvány nyelvezete a munkásmozgalom mozgósítását szolgálta, és a szöveg a mozgalom jelképévé vált.",
     "A katolikus egyház válasza XIII. Leó pápa Rerum Novarum kezdetű körlevele volt 1891-ben. A dokumentum elítélte a munkások kizsákmányolását, védte a magántulajdont, és a munkások szervezkedési jogát is elismerte. A keresztény társadalmi tanítás a tőke és a munka együttműködését hirdette az osztályharc helyett. A körlevél a modern szociális kérdés egyházi megválaszolásának alapművévé vált, és a Rerum Novarum a keresztény munkásszervezetek kialakulását is segítette, és a katolikus társadalmi gondolkodást napjainkig meghatározza.",
     "A 19. század eszméi együtt formálták a modern politikát. A liberalizmus az alkotmányosságot és az egyéni jogokat, a nacionalizmus a nemzetállamot, a konzervativizmus a folytonosság igényét, a szocializmus pedig a társadalmi igazságosság követelését hagyta örökül. A század végére minden eszmeáramlatnak szembe kellett néznie a tömegpolitika és az ipari társadalom kihívásaival. A következő évszázad küzdelmei jelentős részben ezeknek az eszméknek a folytatásaként értelmezhetők, és az eszmék versengése a parlamenti pártok kialakulásában is megmutatkozott, mert minden áramlat szervezeti formát keresett magának.",
     "A szocialista mozgalom szervezeti erejét a szakszervezetek és a munkáspártok adták. A sztrájkok és a választási sikerek a munkások politikai súlyát növelték, és a szociális törvényhozás kikényszerítéséhez vezettek. A mozgalom belső vitája a forradalmi és a reformista út között a század végére kiéleződött. Bernstein revizionizmusa a fokozatos reformok útját hirdette, míg a radikálisok a kapitalizmus megdöntését követelték, és ez a vita a 20. századi munkásmozgalom megosztottságának előzményévé vált."
    ]
   }
  ],
  "kovetkeztetes": "A felvilágosodás az emberi jogok és a hatalommegosztás elvével megteremtette a modern alkotmányosság alapjait. A 19. század eszméi ebből az örökségből indultak ki, de eltérő válaszokat adtak a kor kérdéseire. A liberalizmus a szabadságot, a nacionalizmus a nemzetet, a konzervativizmus a hagyományt, a szocializmus pedig a társadalmi egyenlőséget helyezte előtérbe. Egyik eszme sem maradt változatlan, mert az ipari társadalom és a tömegpolitika minden áramlatot alkalmazkodásra kényszerített. Az eszmék versengése a modern politika egyik legfontosabb hajtóereje maradt. A szabadság, a nemzet, a hagyomány és az egyenlőség értékei ma is meghatározzák a politikai vitákat.",
  "fogalmak": [
   {
    "fogalom": "felvilágosodás",
    "magyarazat": "A 18. századi szellemi mozgalom, amely az észt és az emberi jogokat állította a hagyomány és a tekintély helyébe."
   },
   {
    "fogalom": "társadalmi szerződés",
    "magyarazat": "Az az elmélet, amely szerint a hatalom a kormányzottak beleegyezéséből származik."
   },
   {
    "fogalom": "népszuverenitás",
    "magyarazat": "Az az elv, amely szerint a hatalom forrása a nép, és a törvényeknek a közösség akaratát kell kifejezniük."
   },
   {
    "fogalom": "liberalizmus",
    "magyarazat": "Eszmeáramlat, amely az egyéni szabadságot, az alkotmányosságot és a szabad versenyt hirdeti."
   },
   {
    "fogalom": "nacionalizmus",
    "magyarazat": "Eszmeáramlat, amely a nemzetet tekinti a politikai közösség alapjának, és nemzeti önrendelkezést követel."
   },
   {
    "fogalom": "konzervativizmus",
    "magyarazat": "Eszmeáramlat, amely a hagyományt, a rendet és a fokozatos változást értékeli a gyökeres átalakítással szemben."
   },
   {
    "fogalom": "szocializmus",
    "magyarazat": "Eszmeáramlat, amely a társadalmi egyenlőséget és a termelési eszközök közösségi tulajdonát követeli."
   },
   {
    "fogalom": "osztályharc",
    "magyarazat": "Marx elmélete szerint a történelem mozgatója a termelési eszközök birtokosai és a munkások közötti küzdelem."
   },
   {
    "fogalom": "felvilágosult abszolutizmus",
    "magyarazat": "Olyan uralkodói gyakorlat, amely felvilágosodott reformokkal modernizálja az államot a hatalom megosztása nélkül."
   }
  ],
  "evszamok": [
   {
    "ev": "1689",
    "esemeny": "Az angol Jogok törvénye rögzíti a parlament jogait."
   },
   {
    "ev": "1748",
    "esemeny": "Montesquieu A törvények szelleméről című művének megjelenése."
   },
   {
    "ev": "1762",
    "esemeny": "Rousseau Társadalmi szerződésének megjelenése."
   },
   {
    "ev": "1776",
    "esemeny": "Az amerikai Függetlenségi nyilatkozat elfogadása."
   },
   {
    "ev": "1781",
    "esemeny": "II. József türelmi rendelete a vallási türelemről."
   },
   {
    "ev": "1789",
    "esemeny": "Az Emberi és polgári jogok nyilatkozatának elfogadása Franciaországban."
   },
   {
    "ev": "1830",
    "esemeny": "Széchenyi István Hitel című művének megjelenése."
   },
   {
    "ev": "1848",
    "esemeny": "A Kommunista kiáltvány megjelenése és az európai forradalmak éve."
   },
   {
    "ev": "1871",
    "esemeny": "A Német Császárság megalakulása a nemzeti egység jegyében."
   },
   {
    "ev": "1891",
    "esemeny": "XIII. Leó pápa Rerum Novarum kezdetű körlevele a munkáskérdésről."
   }
  ],
  "szemelyek": [
   {
    "nev": "John Locke",
    "szerep": "Angol gondolkodó, a természetes jogok és a beleegyezésen alapuló hatalom elméletének kidolgozója."
   },
   {
    "nev": "Montesquieu",
    "szerep": "Francia gondolkodó, a hatalommegosztás elvének megfogalmazója."
   },
   {
    "nev": "Jean-Jacques Rousseau",
    "szerep": "A társadalmi szerződés és a népszuverenitás elméletének szerzője."
   },
   {
    "nev": "Széchenyi István",
    "szerep": "A magyar reformkor liberális alakja, a Hitel szerzője és a gazdasági modernizáció híve."
   },
   {
    "nev": "Karl Marx",
    "szerep": "A Kommunista kiáltvány társszerzője, az osztályharc elméletének kidolgozója."
   },
   {
    "nev": "XIII. Leó pápa",
    "szerep": "A Rerum Novarum körlevél kibocsátója, a keresztény társadalmi tanítás megalapozója."
   }
  ],
  "forrasok": [
   {
    "id": "9a6cab7b-80d8-5451-974f-8ba66ae74887",
    "cim": "A Kommunista kiáltvány (1848) és a Rerum Novarum (1891)",
    "kerdesek": [
     "Hogyan magyarázza a Kommunista kiáltvány a kapitalizmus társadalmi ellentmondásait, és milyen megoldást javasol?",
     "Miben különbözik a Rerum Novarum válasza a munkáskérdésre a marxista megoldástól?",
     "Milyen közös felismerés kapcsolja össze a két forrást a munkások helyzetének megítélésében?"
    ]
   },
   {
    "id": "d0682e93-1bae-5934-b9a7-d810c35aca63",
    "cim": "Az Emberi és Polgári Jogok Nyilatkozata (1789)",
    "kerdesek": [
     "Milyen felvilágosodott elvek jelennek meg a nyilatkozat szövegében a hatalom forrásáról és az emberi jogokról?",
     "Hogyan kapcsolódik össze a dokumentum Locke és Montesquieu államelméletével?",
     "Milyen feszültség mutatkozik a nyilatkozat egyetemes igénye és korabeli érvényesülése között?"
    ]
   },
   {
    "id": "3b3b12f5-d2f5-52d6-982a-727e7e2cd779",
    "cim": "Széchenyi István: Hitel (1830, részletek)",
    "kerdesek": [
     "Milyen gazdasági és társadalmi reformokat javasol Széchenyi a Hitel részleteiben?",
     "Hogyan kapcsolódik össze Széchenyi programja a liberalizmus elveivel?",
     "Miben különbözik Széchenyi fokozatos reformgondolkodása a forradalmi átalakulás igényétől?"
    ]
   }
  ],
  "ervek": [
   "A felvilágosodás államelméletei azért váltak tartóssá, mert a hatalom korlátozását és az emberi jogokat intézményes formában rögzítették.",
   "A liberalizmus és a konzervativizmus vitája a szabadság és a stabilitás közötti egyensúlyról szól, ezért egyik oldal érvei sem intézhetők el egyszerűen.",
   "A nacionalizmus megítélése attól függ, hogy nemzeti önrendelkezést szolgál-e, vagy más közösségek jogait tagadja.",
   "A szocializmus térnyerése azt bizonyítja, hogy a politikai eszmék sorsa a társadalmi tapasztalatoktól függ, mert a munkások helyzete tette hitelessé a bírálatot.",
   "A Rerum Novarum azt mutatja, hogy a hagyományos intézmények is képesek voltak új válaszokat adni az ipari társadalom kérdéseire."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miben állt Montesquieu hatalommegosztási elvének lényege?",
    "valaszvazlat": "Montesquieu szerint a törvényhozó, a végrehajtó és a bírói hatalmat szét kell választani, hogy egyik ág se válhasson zsarnokivá. Az elv az alkotmányos berendezkedések alapjává vált."
   },
   {
    "kerdes": "Hogyan kapcsolódott össze a liberalizmus a magyar reformkorral?",
    "valaszvazlat": "A reformkor liberálisai a jobbágyfelszabadítást, a közteherviselést és az alkotmányos átalakulást követelték. Széchenyi gazdasági programja és Kossuth politikai fellépése egyaránt a liberális eszmékre épült."
   },
   {
    "kerdes": "Miért nevezhető a nacionalizmus kettős arcúnak?",
    "valaszvazlat": "A nacionalizmus a birodalmi elnyomás ellenében a nemzeti önrendelkezést szolgálta, és államalkotó erőként működött. Ugyanakkor a kisebbségek elnyomásának és a gyarmatosítás igazolásának eszközévé is válhatott."
   },
   {
    "kerdes": "Milyen társadalmi tapasztalat állt a szocializmus kialakulása mögött?",
    "valaszvazlat": "A gyári munkások alacsony bére, hosszú munkaideje és bizonytalan megélhetése tette láthatóvá az ipari társadalom ellentmondásait. A liberalizmus szabad versenye ezekre a kérdésekre nem adott választ."
   },
   {
    "kerdes": "Miben különbözött a Rerum Novarum válasza a marxista megoldástól?",
    "valaszvazlat": "A körlevél elítélte a kizsákmányolást, de védte a magántulajdont, és a tőke és a munka együttműködését hirdette. Az osztályharc helyett a keresztény társadalmi tanítás a kölcsönös kötelezettségekre épített."
   }
  ],
  "hibak": [
   "A felvilágosodást pusztán filozófiai mozgalomként bemutatni, és kihagyni az alkotmányos gyakorlatra gyakorolt hatását.",
   "A liberalizmust a korlátlan piacgazdasággal azonosítani, és elfelejteni az alkotmányosság és a jogegyenlőség követelését.",
   "A nacionalizmust egyoldalúan pozitív vagy egyoldalúan negatív jelenségként értékelni a kettős arca bemutatása nélkül.",
   "A konzervativizmust a változás teljes elutasításaként leírni, holott a fokozatos reformot elfogadta.",
   "A szocializmust a 20. századi diktatúrákkal azonosítani, és kihagyni a 19. századi munkásmozgalom sokszínűségét."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "Az eszmék versengésének felvetése és a négy fő áramlat bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A felvilágosodás államelméletei, majd a liberalizmus, a nacionalizmus, a konzervativizmus és a szocializmus öt szakaszban."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A Kommunista kiáltvány, a Rerum Novarum, a nyilatkozat és a Hitel értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "Az eszmék örökségének és egymáshoz való viszonyának értékelése."
   }
  ]
 },
 {
  "id": "emelt-2027-25",
  "sorszam": 25,
  "egyseg": "V. Politikai intézmények, eszmék, ideológiák",
  "temakor": "V. Politikai intézmények, eszmék, ideológiák",
  "temakorKod": 5,
  "cim": "A két világháború közötti diktatúrák és ideológiájuk (a kommunista Szovjetunió, az olasz fasizmus, a nemzetiszocialista Németország)",
  "bontas": [
   "A kommunista Szovjetunió",
   "Az olasz fasizmus",
   "A nemzetiszocialista Németország"
  ],
  "feldolgozasiSzempontok": [
   "Mutasd be a kommunista Szovjetunió kialakulását, ideológiáját és a sztálini diktatúra működésének jellemzőit.",
   "Értelmezd az olasz fasizmus hatalomra jutásának okait, ideológiáját és államépítő törekvéseit.",
   "Mutasd be a nemzetiszocialista Németország kialakulását, a náci ideológia elemeit és a diktatúra kiépítését.",
   "Hasonlítsd össze a három diktatúrát a hatalomgyakorlás, az ideológia és az erőszak szerepe szempontjából."
  ],
  "reqs": [
   "5.4"
  ],
  "leckek": [
   "5.4.1 Tekintélyuralmi rendszerek Közép-Európában és az olasz fasizmus",
   "5.4.3 A náci Németország legfőbb jellemzői",
   "5.4.5 A bolsevik hatalomátvétel körülményei",
   "5.4.6 A sztálini diktatúra legfőbb jellemzői"
  ],
  "bevezetes": "A két világháború közötti diktatúrák azt mutatják, hogyan omlott össze több európai országban a demokratikus rend válságok és háborús vereségek nyomán. A tétel három rendszert vizsgál, amelyek eltérő ideológiákra hivatkoztak, de a hatalom összpontosításában, a pártállam kiépítésében és az erőszak alkalmazásában hasonlítottak egymásra. A felelet íve az egyes diktatúrák kialakulásától és ideológiájától vezet az összehasonlításig. Közben érdemes figyelni arra, hogyan használták fel ezek a rendszerek a modern propaganda és a tömegszervezés eszközeit. A három rendszer összevetése azért is fontos, mert a diktatúrák nem egyetlen ország sajátosságai voltak, hanem az európai válság általános jelenségei. A gazdasági nyomor, a háborús vereség és a demokratikus intézmények gyengesége több országban is hasonló feltételeket teremtett. A felelet ezért a közös feltételeket és az eltérő ideológiákat egyaránt vizsgálja.",
  "targyalas": [
   {
    "cim": "A kommunista Szovjetunió kialakulása",
    "perc": 2,
    "pontok": [
     "Oroszországban az első világháború terhei és a cári rendszer tehetetlensége 1917-ben forradalomhoz vezettek. A februári forradalom megdöntötte a cárt, az ideiglenes kormány azonban a háborút folytatta, ezért támogatottsága gyorsan csökkent. Lenin bolsevikjai a béke, a föld és a kenyér ígéretével nyerték meg a katonák és a munkások jelentős részét. 1917 októberében a bolsevikok átvették a hatalmat, és béke- és földdekrétumot adtak ki, és a februári forradalom utáni kettős hatalom helyzete a bolsevikok számára kedvező feltételeket teremtett, mert az ideiglenes kormány tekintélye folyamatosan gyengült.",
     "A hatalomátvételt polgárháború követte, amelyben a vörösök a fehér seregek és a külföldi beavatkozók ellen harcoltak. A bolsevikok győzelme után 1922-ben megalakult a Szovjetunió, amely formálisan köztársaságok szövetsége volt, valójában a kommunista párt irányítása alatt állt. Lenin halála után Sztálin szerezte meg a vezetést, vetélytársát, Trockijt száműzte, majd meggyilkoltatta. A pártállam ezzel személyi diktatúrává alakult.",
     "A szovjet ideológia a marxizmus lenini értelmezésére épült, amely szerint a munkásosztály pártja vezeti a társadalmat az osztály nélküli kommunizmus felé. A magántulajdon felszámolása és a tervgazdaság bevezetése az állam kezébe adta a gazdasági élet irányítását. Az ideológia egyetemes igényt fogalmazott meg, és a világforradalom eszméjével más országok kommunista mozgalmait is befolyásolta. A gyakorlatban azonban az ideológia a hatalom igazolásának eszközévé is vált, és a szovjet ideológia egyetemes igénye a kommunista mozgalmak nemzetközi szerveződését is szolgálta, és Moszkva befolyását növelte.",
     "A bolsevik hatalomátvétel körülményei vitatottak maradtak a történettudományban. A bolsevikok a munkások és katonák tanácsaira hivatkoztak, de a hatalmat valójában a párt szűk vezetése szerezte meg. Az alkotmányozó gyűlést feloszlatták, amikor annak összetétele számukra kedvezőtlennek bizonyult. Ez a lépés azt mutatta, hogy a párt a demokratikus felhatalmazás helyett saját forradalmi igényét tekintette a hatalom forrásának, és ez a gyakorlat a szovjet rendszer egész történetét meghatározta.",
     "Lenin halála után a hatalmi harc Sztálin győzelmével zárult, mert a pártapparátus ellenőrzése a kezében összpontosult. A szocializmus egy országban elve a világforradalom helyett a Szovjetunió megerősítését tűzte ki célul. Ez a fordulat a külpolitika óvatosabbá válását is jelentette, miközben a belső átalakítás erőszakossága fokozódott. A vezetés kérdése így nem pusztán személyi ügy volt, hanem a rendszer irányának meghatározását jelentette."
    ]
   },
   {
    "cim": "A sztálini diktatúra működése",
    "perc": 3,
    "pontok": [
     "Sztálin az 1920-as évek végétől erőltetett iparosítást és kollektivizálást hajtott végre. Az ötéves tervek a nehézipar fejlesztését szolgálták, a parasztokat pedig erőszakkal termelőszövetkezetekbe kényszerítették. A kollektivizálás ellenállást és éhínséget okozott, különösen Ukrajnában, ahol milliók haltak éhen. A gazdasági átalakítás ára így emberi katasztrófa volt, miközben az ipari teljesítmény valóban növekedett, és a kollektivizálás erőszakossága a parasztság ellenállását váltotta ki, és a mezőgazdasági termelés visszaeséséhez vezetett.",
     "A terror a sztálini rendszer állandó eszközévé vált. A Gulag táborrendszere milliókat tartott fogva, a nagy terror éveiben pedig pártvezetőket, katonatiszteket és egyszerű állampolgárokat végeztek ki koncepciós perekben. Az 1936-os alkotmány széles jogokat hirdetett, a gyakorlat azonban ennek ellentéte volt, ezért a forráskritika a szöveg és a valóság közötti szakadékot mutatja. A személyi kultusz Sztálint tévedhetetlen vezetőként ünnepelte, és a társadalom minden területét áthatotta a propaganda, és a nagy terror a hadsereg vezetését is megtizedelte, és ezzel a Szovjetunió katonai erejét a világháború előtt gyengítette.",
     "A szovjet rendszer a második világháborúban súlyos áldozatok árán győzelmet aratott, és befolyását Kelet-Európára is kiterjesztette. A diktatúra öröksége kettős volt, mert az iparosítás és az oktatás kiterjesztése mellett a terror emléke és a szabadság hiánya határozta meg a társadalom életét. A rendszer belső ellentmondása, a tervgazdaság rugalmatlansága és a politikai szabadság hiánya hosszú távon a felbomlásához vezetett. A sztálini modell ezért a totalitárius hatalomgyakorlás egyik legtisztább példája.",
     "A sztálini iparosítás eredményei ellentmondásosak voltak. A nehézipar teljesítménye látványosan növekedett, és az ország a második világháborúra jelentős hadiipari kapacitással rendelkezett. A fogyasztási javak hiánya és a mezőgazdaság elhanyagolása azonban a lakosság életszínvonalát tartósan alacsony szinten tartotta. A tervgazdaság számai gyakran a jelentések torzításán alapultak, ezért a teljesítmény megítélése forráskritikai óvatosságot kíván, és az iparosítás ára és eredménye együtt adja a korszak mérlegét.",
     "A terror társadalmi hatása a félelem légkörében mutatkozott meg. A feljelentések és a koncepciós perek a közösségek bizalmát rombolták, és a társadalom atomizálódásához vezettek. A propaganda a külső és belső ellenség képével tartotta fenn a mozgósítást. A rendszer stabilitása jelentős részben ezen a félelmen alapult, ezért Sztálin halála után a terror mérséklése a társadalom számára megkönnyebbülést hozott, de a pártállam szerkezete megmaradt."
    ]
   },
   {
    "cim": "Az olasz fasizmus",
    "perc": 3,
    "pontok": [
     "Olaszország az első világháború után politikai és gazdasági válságba került. A győzelem ellenére az ország területi követelései részben teljesületlenek maradtak, a társadalmi feszültségek pedig sztrájkokban és földfoglalásokban nyilvánultak meg. A parlamenti rendszer gyenge kormányai nem tudták kezelni a válságot. Benito Mussolini fasiszta mozgalma a rend helyreállítását és a nemzeti nagyság ígéretét hirdette, és a középosztály, valamint a földbirtokosok támogatását is megszerezte, és a fasiszta mozgalom a szocialista szervezetek elleni erőszakkal szerezte meg a tulajdonosok támogatását, és ezzel társadalmi bázisát szélesítette.",
     "Mussolini 1922-ben a római meneteléssel kényszerítette ki miniszterelnöki kinevezését. A fasiszta diktatúra fokozatosan épült ki, a pártok betiltása és a sajtó ellenőrzése után 1929-ben a lateráni egyezmény a katolikus egyházzal is rendezte a viszonyt. A fasizmus ideológiája az államot állította mindenek fölé, a vezér, a duce kultusza pedig a társadalom egységét hirdette. A korporatív állam a munkaadókat és a munkavállalókat állami szervezetekbe fogta össze, de a gyakorlatban a hatalom érdekeit szolgálta.",
     "A fasiszta Olaszország külpolitikája a birodalmi terjeszkedést szolgálta. Etiópia meghódítása 1936-ban nemzetközi elítélést váltott ki, és Olaszországot Németország felé sodorta. A második világháborúban az olasz hadsereg kudarcai a rendszer bukásához vezettek, Mussolinit 1943-ban saját pártja is eltávolította. A fasizmus öröksége azt mutatja, hogy a nemzeti nagyság ígéretére épülő diktatúra háborús kalandokkal próbálta igazolni magát, és ez a stratégia a bukásához vezetett, és etiópia meghódítása a Népszövetség tekintélyét is aláásta, mert a nemzetközi közösség a támadást nem tudta megakadályozni.",
     "A fasiszta mozgalom társadalmi bázisa sokszínű volt. A veteránok, a középosztály és a földbirtokosok egyaránt a rend helyreállítását várták Mussolinitől, miközben a munkások egy része a szocialista mozgalmaktól fordult el. A fasiszta osztagok erőszakkal léptek fel a baloldali szervezetek ellen, és ezzel a tulajdonosok támogatását is megszerezték. A mozgalom sikere azt mutatja, hogy a diktatúra társadalmi támogatással is kialakulhat, ha a demokratikus rend válságban van.",
     "A fasiszta állam a kultúrát és a nevelést is a rendszer szolgálatába állította. Az ifjúsági szervezetek és a tömegünnepek a közösségi lojalitást erősítették, a film és a rádió pedig a propaganda eszközeivé váltak. A római birodalmi múlt felidézése a nemzeti nagyság tudatát szolgálta. Ezek az eszközök a modern tömegpolitika eszköztárát mutatják, amelyet a többi diktatúra is átvett, és amely a demokratikus államok számára is tanulságul szolgált."
    ]
   },
   {
    "cim": "A nemzetiszocialista Németország kialakulása",
    "perc": 2,
    "pontok": [
     "Németországban a weimari köztársaságot a háborús vereség, a jóvátétel és a gazdasági válságok terhelték. Az 1929-es világválság munkanélkülisége a demokratikus pártok támogatottságát aláásta, a szélsőséges mozgalmak pedig megerősödtek. Hitler nemzetiszocialista pártja a nemzeti megaláztatás felszámolását, a rendet és a zsidók elleni gyűlöletet hirdette, és a tömegpropaganda eszközeivel széles rétegeket nyert meg. 1933. január 30-án Hitlert kancellárrá nevezték ki, és a weimari köztársaság gyengeségét az alkotmányos rend támogatóinak hiánya is okozta, mert a régi elitek jelentős része a demokráciát nem fogadta el.",
     "A náci diktatúra kiépítése gyorsan zajlott. A Reichstag felgyújtása után a polgári szabadságjogokat felfüggesztették, a felhatalmazási törvény pedig a kormányt törvényhozói hatalommal ruházta fel. A pártokat betiltották, a szakszervezeteket felszámolták, Hindenburg halála után Hitler Führerként egyesítette az államfői és kormányfői hatalmat. A társadalmat tömegszervezetek, köztük a Hitlerjugend fogta össze, a propaganda irányítása Goebbels kezében összpontosult.",
     "A náci ideológia középpontjában a fajelmélet állt, amely szerint a német árja faj felsőbbrendű, a zsidók pedig a nemzet ellenségei. A nürnbergi törvények 1935-ben megfosztották a zsidókat állampolgárságuktól, és a házassági tilalmakkal a jogfosztás rendszerét építették ki. A kristályéjszaka 1938-ban országos pogrommal jelezte az erőszak fokozódását. Az ideológia a háborús terjeszkedést, az élettér megszerzését is igazolta, és ezzel a második világháborúhoz és a holokauszthoz vezetett, és a nürnbergi törvények a jog eszközeivel építették ki a kirekesztést, és ezzel a jogfosztás folyamatát intézményesítették.",
     "A náci párt hatalomra jutását a konzervatív elitek döntése is segítette. Hindenburg elnök és környezete azt remélte, hogy Hitlert a kormányban ellenőrizni lehet, és a náci tömegbázist a baloldal ellen használhatják fel. Ez a számítás tévesnek bizonyult, mert a nácik gyorsan felszámolták az alkotmányos korlátokat. A német példa azt mutatja, hogy a demokrácia bukásához a demokratikus intézmények védelmének feladása is hozzájárulhat.",
     "A náci gazdaságpolitika a fegyverkezést és a közmunkákat szolgálta, és a munkanélküliség csökkentésével a rendszer támogatottságát erősítette. A gazdasági fellendülés azonban a háborús készülődésen alapult, és az állami adósság növekedésével járt. A zsidó tulajdon elkobzása a rendszer pénzügyi eszközeinek részévé vált. A gazdasági eredmények ezért nem választhatók el a diktatúra céljaitól, mert a fellendülés a háború előkészítését szolgálta."
    ]
   },
   {
    "cim": "A diktatúrák összehasonlítása",
    "perc": 3,
    "pontok": [
     "A három diktatúra közös vonása a pártállam és a vezérkultusz volt. Mindhárom rendszer a társadalom minden területét ellenőrizni kívánta, a sajtót cenzúrázta, az ellenfeleket pedig üldözte. A propaganda és a tömegszervezetek a lojalitás megteremtését szolgálták. A terror mértéke és célpontjai eltértek, de az erőszak mindhárom rendszerben a hatalom fenntartásának eszköze volt, és ezek a közös vonások indokolják a totalitarizmus fogalmának használatát, és a propaganda mindhárom rendszerben a tömegbefolyásolás modern eszközeit alkalmazta, és a rádió, valamint a film szerepe különösen megnőtt.",
     "A különbségek az ideológiákban és a társadalom átalakításának igényében mutatkoztak meg. A szovjet rendszer a magántulajdon felszámolásával a társadalmi szerkezetet gyökeresen átalakította, a fasizmus és a nemzetiszocializmus viszont a magántulajdont megtartotta, és a meglévő elitekkel együttműködött. A náci ideológia faji alapú volt, ezért a megsemmisítés politikájához vezetett, a szovjet terror pedig elsősorban osztály- és politikai alapon válogatta áldozatait. Az olasz fasizmus kevésbé volt ideológiailag zárt, és a királyság intézményét is megtartotta.",
     "A diktatúrák kialakulásának feltételei is tanulságosak. Mindhárom országban háborús vereség vagy válság, gazdasági nyomor és a demokratikus intézmények gyengesége teremtette meg a szélsőséges mozgalmak térnyerését. A demokratikus rend védelme ezért nemcsak intézményi, hanem társadalmi kérdés is, mert a válságban élő társadalom a rend ígéretéért hajlamos feladni szabadságát. A két világháború közötti diktatúrák története a demokrácia sebezhetőségének legfontosabb figyelmeztetése maradt, és a diktatúrák tapasztalata a második világháború után az emberi jogok nemzetközi védelmének igényét erősítette meg.",
     "A diktatúrák külpolitikája is eltérő mintákat mutatott. A Szovjetunió a befolyási övezet kiépítésére és a biztonságra törekedett, a fasiszta Olaszország a Földközi-tenger térségében keresett birodalmi szerepet, a náci Németország pedig az élettér megszerzését tűzte ki célul. Mindhárom rendszer a nemzetközi rend felülvizsgálatát követelte, de céljaik és eszközeik különböztek. A második világháború kitörése elsősorban a náci terjeszkedés következménye volt, amelyhez a többi diktatúra viszonya is hozzájárult.",
     "A demokratikus államok válságkezelése ellenpéldát adott a diktatúrákkal szemben. Az Egyesült Államokban a New Deal a demokratikus intézmények fenntartásával kezelte a gazdasági válságot, és a társadalmi támogatást is megszerezte. Ez a példa azt bizonyítja, hogy a válság nem vezet szükségszerűen diktatúrához. A demokratikus rend fennmaradása a hatékony válságkezelésen és a társadalom bizalmán múlik, ezért a két világháború közötti időszak tanulsága a demokrácia önvédelmének fontosságát hangsúlyozza."
    ]
   }
  ],
  "kovetkeztetes": "A két világháború közötti diktatúrák eltérő ideológiákra hivatkoztak, de a hatalom összpontosításában és az erőszak alkalmazásában hasonlítottak egymásra. A szovjet rendszer a társadalom gyökeres átalakítását, a fasizmus a nemzeti nagyságot, a nemzetiszocializmus pedig a faji felsőbbrendűséget hirdette. Mindhárom rendszer válságok nyomán született, és a rend ígéretével nyerte meg a társadalom egy részét. Bukásuk a háborúhoz és belső ellentmondásaikhoz kötődött. Történetük legfontosabb tanulsága, hogy a demokratikus intézmények védelme társadalmi és gazdasági feltételeket is kíván. A szabadság intézményi védelme ezért minden demokratikus társadalom közös feladata maradt.",
  "fogalmak": [
   {
    "fogalom": "totalitarizmus",
    "magyarazat": "Olyan diktatúra, amely a társadalom minden területét ellenőrizni kívánja, és az egyéni szabadságot felszámolja."
   },
   {
    "fogalom": "pártállam",
    "magyarazat": "Olyan berendezkedés, amelyben egyetlen párt irányítja az államot és a társadalmat."
   },
   {
    "fogalom": "kollektivizálás",
    "magyarazat": "A parasztok erőszakos termelőszövetkezetekbe kényszerítése a Szovjetunióban."
   },
   {
    "fogalom": "tervgazdaság",
    "magyarazat": "Gazdasági rendszer, amelyben az állam központi tervekkel irányítja a termelést."
   },
   {
    "fogalom": "Gulag",
    "magyarazat": "A szovjet kényszermunkatáborok rendszere, amelyben milliókat tartottak fogva."
   },
   {
    "fogalom": "személyi kultusz",
    "magyarazat": "A vezető tévedhetetlenként való ünneplése a propaganda eszközeivel."
   },
   {
    "fogalom": "Führer-elv",
    "magyarazat": "A náci rendszer elve, amely szerint a vezér akarata minden törvény felett áll."
   },
   {
    "fogalom": "fajelmélet",
    "magyarazat": "A náci ideológia alapja, amely az emberi fajok felsőbbrendűségét és alacsonyabbrendűségét hirdette."
   },
   {
    "fogalom": "korporatív állam",
    "magyarazat": "A fasiszta állam szervezési elve, amely a munkaadókat és a munkavállalókat állami szervezetekbe fogta össze."
   },
   {
    "fogalom": "propaganda",
    "magyarazat": "A közvélemény tudatos befolyásolása a hatalom céljainak érdekében."
   }
  ],
  "evszamok": [
   {
    "ev": "1917",
    "esemeny": "A bolsevikok hatalomátvétele Oroszországban, béke- és földdekrétum."
   },
   {
    "ev": "1922",
    "esemeny": "Megalakul a Szovjetunió, Mussolini római menetelése és hatalomra jutása."
   },
   {
    "ev": "1929",
    "esemeny": "A gazdasági világválság kezdete, amely a szélsőséges mozgalmakat erősítette."
   },
   {
    "ev": "1933. január 30.",
    "esemeny": "Hitlert német kancellárrá nevezik ki."
   },
   {
    "ev": "1935",
    "esemeny": "A nürnbergi törvények, a zsidók jogfosztása Németországban."
   },
   {
    "ev": "1936",
    "esemeny": "Az új szovjet alkotmány elfogadása és a nagy terror kezdete, Etiópia olasz meghódítása."
   },
   {
    "ev": "1938",
    "esemeny": "A kristályéjszaka, országos pogrom a német zsidók ellen."
   },
   {
    "ev": "1939",
    "esemeny": "A német-szovjet megnemtámadási szerződés és a második világháború kitörése."
   },
   {
    "ev": "1943",
    "esemeny": "Mussolini eltávolítása és a fasiszta rendszer bukása Olaszországban."
   }
  ],
  "szemelyek": [
   {
    "nev": "Vlagyimir Lenin",
    "szerep": "A bolsevik párt vezetője, az 1917-es hatalomátvétel és a szovjet állam megalapításának irányítója."
   },
   {
    "nev": "Joszif Sztálin",
    "szerep": "A Szovjetunió diktátora, a kollektivizálás, az erőltetett iparosítás és a nagy terror felelőse."
   },
   {
    "nev": "Benito Mussolini",
    "szerep": "Az olasz fasiszta mozgalom vezetője, a duce, a fasiszta diktatúra megteremtője."
   },
   {
    "nev": "Adolf Hitler",
    "szerep": "A náci párt vezetője, 1933-tól német kancellár, majd Führer, a fajelméletre épülő diktatúra megteremtője."
   },
   {
    "nev": "Joseph Goebbels",
    "szerep": "Náci propagandaminiszter, a tömegbefolyásolás gépezetének irányítója."
   },
   {
    "nev": "Lev Trockij",
    "szerep": "Bolsevik vezető, Sztálin vetélytársa, akit száműztek, majd 1940-ben meggyilkoltak."
   }
  ],
  "forrasok": [
   {
    "id": "42231dce-e0cd-5e41-9a34-495d412123b1",
    "cim": "Az 1917-es béke- és földdekrétum és az 1936-os szovjet alkotmány",
    "kerdesek": [
     "Milyen ígéretekkel nyerték meg a bolsevikok a katonák és a parasztok támogatását 1917-ben?",
     "Milyen jogokat hirdetett az 1936-os alkotmány, és milyen forráskritikai eszközökkel mutatható ki a szöveg és a sztálini gyakorlat ellentmondása?",
     "Hogyan változott a szovjet rendszer önképe a hatalomátvételtől a sztálini diktatúra kiépítéséig?"
    ]
   },
   {
    "id": "c2f04d09-6636-54f8-bbef-084a829c52ab",
    "cim": "A nürnbergi törvények (1935) és a fasizmus doktrínája (1932)",
    "kerdesek": [
     "Hogyan építették ki a nürnbergi törvények a zsidók jogfosztásának rendszerét?",
     "Milyen államképet fogalmaz meg a fasizmus doktrínája, és milyen szerepet szán az egyénnek?",
     "Miben hasonlít és miben különbözik a jog szerepe a náci és a fasiszta rendszerben a szovjet gyakorlathoz képest?"
    ]
   },
   {
    "id": "5ee963e4-39eb-5385-92cd-d1f8e6b4cdcc",
    "cim": "Roosevelt New Dealje és a magyar válságkezelés az 1930-as években",
    "kerdesek": [
     "Hogyan kezelte az Egyesült Államok a világválságot a demokratikus intézmények fenntartásával?",
     "Miben különbözik a New Deal válságkezelése a diktatúrák megoldásaitól?",
     "Milyen tanulság vonható le a forrásból a demokrácia válságállóságáról?"
    ]
   }
  ],
  "ervek": [
   "A diktatúrák kialakulását a háborús vereség, a gazdasági válság és a demokratikus intézmények gyengesége együtt magyarázza, nem pusztán a vezetők személye.",
   "A három rendszer összevetése azt mutatja, hogy a totalitárius hatalomgyakorlás eltérő ideológiákkal is összekapcsolódhat.",
   "A náci ideológia faji alapja különböztette meg legélesebben a német diktatúrát, mert a megsemmisítés politikájához vezetett.",
   "A szovjet rendszer társadalomátalakító igénye mélyebb volt a fasiszta rendszerekénél, mert a magántulajdon felszámolására is kiterjedt.",
   "A diktatúrák története azt bizonyítja, hogy a rend ígérete válság idején a szabadság feladására csábíthatja a társadalmat."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Hogyan jutottak hatalomra a bolsevikok 1917-ben?",
    "valaszvazlat": "Az ideiglenes kormány folytatta a háborút, ezért támogatottsága csökkent, a bolsevikok pedig a béke és a föld ígéretével nyerték meg a katonákat és a parasztokat. Októberben átvették a hatalmat, és béke- és földdekrétumot adtak ki."
   },
   {
    "kerdes": "Milyen eszközökkel építette ki Sztálin a diktatúrát?",
    "valaszvazlat": "Az erőltetett iparosítás és a kollektivizálás az állam kezébe adta a gazdaságot, a Gulag és a koncepciós perek pedig a terrort intézményesítették. A személyi kultusz és a propaganda a társadalom egészét a rendszer szolgálatába állította."
   },
   {
    "kerdes": "Mi volt a fasizmus ideológiájának lényege?",
    "valaszvazlat": "A fasizmus az államot állította mindenek fölé, a vezér kultuszával és a nemzeti egység hirdetésével. A korporatív állam a társadalmi csoportokat állami szervezetekbe fogta, a külpolitika pedig a birodalmi terjeszkedést szolgálta."
   },
   {
    "kerdes": "Hogyan épült ki a náci diktatúra 1933 után?",
    "valaszvazlat": "A Reichstag felgyújtása után felfüggesztették a szabadságjogokat, a felhatalmazási törvény pedig a kormányt ruházta fel törvényhozói hatalommal. A pártok betiltása és a Führer-elv bevezetése a diktatúrát teljessé tette."
   },
   {
    "kerdes": "Miben hasonlított és miben különbözött a három diktatúra?",
    "valaszvazlat": "Mindhárom pártállam volt vezérkultusszal, propagandával és terrorral. A szovjet rendszer a magántulajdont is felszámolta, a náci ideológia faji alapon működött, az olasz fasizmus pedig a királyságot is megtartotta."
   }
  ],
  "hibak": [
   "A három diktatúrát teljesen azonosnak bemutatni, és elfelejteni ideológiáik és társadalomátalakító igényeik különbségeit.",
   "Hitler hatalomra jutását pusztán erőszakkal magyarázni, és kihagyni a világválságot és a demokratikus pártok gyengülését.",
   "Az 1936-os szovjet alkotmányt a tényleges jogállapot leírásaként kezelni a terror gyakorlatának említése nélkül.",
   "A fasizmust és a nemzetiszocializmust összemosni, és elfelejteni a náci fajelmélet központi szerepét.",
   "A diktatúrákat kizárólag a vezetők gonoszságával magyarázni a válságok és intézményi feltételek bemutatása nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A demokratikus rend összeomlásának felvetése és a három rendszer összehasonlításának bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A Szovjetunió kialakulása és sztálini működése, az olasz fasizmus, a náci Németország, végül az összehasonlítás öt szakaszban."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A szovjet források, a nürnbergi törvények és a fasizmus doktrínájának értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A diktatúrák közös vonásainak és a demokrácia sebezhetőségének értékelése."
   }
  ]
 },
 {
  "id": "emelt-2027-26",
  "sorszam": 26,
  "egyseg": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakor": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakorKod": 6,
  "cim": "Magyar–török küzdelmek a 15–17. században",
  "bontas": [
   "A török veszély kialakulása és a déli végvárrendszer kiépülése a 15. század elején",
   "Hunyadi János és Hunyadi Mátyás törökellenes politikája és annak korlátai",
   "A mohácsi vereség és az ország három részre szakadása",
   "Várháborúk, végvári élet és Erdély szerepe a 16. században",
   "A 17. századi fordulatok, a Szent Liga háborúja és a török kiűzése"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be, hogyan vált a Balkánon terjeszkedő Oszmán Birodalom Magyarország számára tartós katonai és pénzügyi kihívássá.",
   "Értékelje a Hunyadiak védekezését aszerint, hogy katonai sikereik mögött milyen pénzügyi és társadalmi alapok álltak.",
   "Magyarázza meg Mohácsot és a három részre szakadást szerkezeti okokkal, ne egyetlen hadvezéri hibával.",
   "Hasonlítsa össze a királyi Magyarország, a hódoltság és Erdély helyzetét a várháborúk korában.",
   "Mutassa be, miért csak a 17. század végén, európai szövetségben vált lehetővé a török kiűzése."
  ],
  "reqs": [
   "2.6",
   "3.3",
   "3.4"
  ],
  "leckek": [
   "2.6.2 Hunyadi János harcai a török ellen",
   "3.3.2 Az oszmán hódítás irányai, legfontosabb állomásai a XIV-XVI. században",
   "3.3.3 A mohácsi vész és az ország részekre szakadása",
   "3.3.4 Végvári küzdelmek"
  ],
  "bevezetes": "A magyar–török küzdelmek története nem egyetlen csata története, hanem három évszázadig tartó alkalmazkodás egy erősebb és jobban szervezett birodalom szomszédságához. A tétel központi kérdése az, hogy Magyarország mikor tudta feltartóztatni az oszmán terjeszkedést, és mikor omlott össze a védekezés pénzügyi és politikai alapja. A felelet íve ezért a déli végvárrendszer kialakulásától a Hunyadiak sikerein és Mohács katasztrófáján át a várháborúkig, majd a török kiűzéséig vezet. Közben végig azt vizsgáljuk, hogyan kapcsolódott össze a hadviselés, az adózás, a rendi politika és az európai hatalmi helyzet. A vizsgálat során fontos a pénzügyi háttér, mert a várak fenntartása, a zsoldosok fizetése és a hadjáratok ellátása minden korszakban meghatározta a katonai lehetőségeket. A források értelmezésekor azt is mérlegeljük, hogyan alakította a hősi emlékezet a nándorfehérvári, a mohácsi és az egri események későbbi képét.",
  "targyalas": [
   {
    "cim": "A török veszély kialakulása és a végvárrendszer",
    "perc": 2,
    "pontok": [
     "Az Oszmán Birodalom a 14. század második felében a Balkán nagy részét meghódította, így a magyar királyság déli határa egy terjeszkedő, központosított katonai hatalommal került szembe. A veszélyt nem egyszerű portyák jelentették, hanem a szultáni sereg, a janicsárok és a timárrendszerre épülő lovasság tartós nyomása. Magyarország ezért a Balkánon ütközőállamokra, délen pedig várakra támaszkodott, de ezek fenntartása állandó költséget igényelt. A határvidék lakossága a betörések miatt gyakran menekült, ezért a déli megyék népessége már a 15. században fogyni kezdett.",
     "Az 1396-os nikápolyi vereség megmutatta, hogy a nyugati lovagi hadviselés önmagában nem elég az oszmán sereg ellen. Zsigmond király ezután erősítette a déli végvárrendszert, várakat építtetett és a határvédelmet a királyi jövedelmekhez kötötte. A rendszer ereje abban állt, hogy a várak feltartóztatták a betöréseket, gyengéje viszont az volt, hogy békeidőben is zsoldot, élelmet és karbantartást követelt.",
     "A védekezés társadalmi alapja is átalakult, mert a nemesi bandériumok lassú mozgósítása helyett egyre nagyobb szerepet kaptak a végvári katonák, a helyi segédcsapatok és a zsoldosok. Ez hatékonyabb volt, de a királyi kincstárra és a nagybirtokosokra is nagyobb terhet rótt. A török elleni védelem így már a 15. század elején pénzügyi kérdéssé vált, nem csupán hősiesség kérdésévé.",
     "A déli határ védelmében a várak mellett a folyók, különösen a Duna és a Száva vonala is fontos szerepet játszott, mert a török hadjáratok ellátása nagyrészt vízi úton történt. Nándorfehérvár azért volt kulcsfontosságú, mert a Duna és a Száva találkozásánál őrizte az ország belseje felé vezető utat. A vár elvesztése ezért nemcsak egy erődítmény bukását jelentette volna, hanem a déli védelmi rendszer összeomlását is előkészíthette.",
     "A királyi jövedelmek szerkezete is átalakult ebben az időszakban, mert a vámok, a bányák és a regálék bevételei egyre inkább a határvédelem költségeit szolgálták. A rendek azonban a rendkívüli adókat gyakran ellenezték, mert saját birtokaik terhelését látták bennük. A védelem finanszírozása körüli vita ezért a király és a rendek viszonyának állandó kérdése maradt, és a török veszély súlyossága sem szüntette meg ezt az ellentétet."
    ]
   },
   {
    "cim": "Hunyadi János és Mátyás törökellenes politikája",
    "perc": 3,
    "pontok": [
     "Hunyadi János a végvárakra, a mozgékony seregre és a balkáni szövetségesekre építve érte el sikereit. Az 1443–1444-es hosszú hadjárat megmutatta, hogy az oszmán sereget hazai területen is meg lehet verni, az 1444-es várnai vereség viszont azt is jelezte, hogy a keresztes hadjárat nyugati támogatása bizonytalan. Hunyadi ereje a hadvezetés mellett abban rejlett, hogy kormányzóként királyi jövedelmekkel és saját birtokaival is rendelkezett. A hadjáratok ellátását a Duna menti raktárak és a várak élelmiszerkészlete biztosította, ezért a logisztika a hadvezetés része volt.",
     "Az 1456-os nándorfehérvári győzelem a magyar védekezés jelképévé vált, mert a vár felmentése évtizedekre megállította a szultán dunai előrenyomulását. A győzelemben Hunyadi serege és Kapisztrán János keresztes népfelkelése együtt játszott szerepet, ezért társadalmi mozgósítás is állt mögötte. A siker mégis átmeneti volt, mert Nándorfehérvár megtartása nem szüntette meg az oszmán túlerőt, csak időt nyert Magyarország számára.",
     "Mátyás király a Fekete Sereggel állandó zsoldoshadsereget tartott fenn, és a rendkívüli adók, valamint a regálék hatékony beszedése tette lehetővé a költséges hadviselést. 1463–1464-ben visszafoglalta Jajcát, 1479-ben Kenyérmezőnél győzelmet aratott, a törökkel pedig több fegyverszünetet kötött, miközben nyugat felé is hódított. Politikája egyszerre volt törökellenes védekezés és közép-európai nagyhatalmi törekvés, ezért a két irány terhei összeadódtak. A győzelem híre Európában is elterjedt, a déli harangszó hagyománya a nándorfehérvári diadal emlékezetéhez kapcsolódik.",
     "A Hunyadi-kor korlátja az volt, hogy a védelem finanszírozása rendkívüli eszközökre és erős uralkodóra épült. Mátyás halála után a rendek visszafogták a királyi adóztatást, a Fekete Sereg felbomlott, a végvárak ellátása pedig romlott. A fénykor tehát nem oldotta meg tartósan a kérdést, hogy ki fizesse a határvédelmet, és ez a megoldatlanság a Jagelló-korban válsággá mélyült.",
     "Hunyadi János politikájában a balkáni kapcsolatok is fontosak voltak, mert Szerbia, Bosznia és Havasalföld uralkodóival kötött szövetségek a török előrenyomulás lassítását szolgálták. Ezek az ütközőállamok azonban maguk is a Porta nyomása alatt álltak, ezért szövetségük bizonytalan volt. Hunyadi felismerte, hogy Magyarország egyedül nem tudja legyőzni az Oszmán Birodalmat, ezért a védekezést európai keretben is elhelyezte, a pápai és nyugati támogatás azonban rendszertelen maradt."
    ]
   },
   {
    "cim": "Mohács és az ország három részre szakadása",
    "perc": 2,
    "pontok": [
     "A 16. század elején a királyi hatalom meggyengült, a főnemesi pártküzdelmek és a pénzügyi válság a végvárak elhanyagolásához vezettek. Az 1514-es Dózsa-féle parasztháború és a jobbágyság röghöz kötése társadalmi feszültséget hagyott maga után, a paraszti katonai erőt pedig kizárta a védekezésből. Közben Szulejmán szultán 1521-ben elfoglalta Nándorfehérvárt, így megnyílt az út az ország belseje felé. A végvárak ellátásának romlása a katonák zsoldhátralékában is megjelent, ami a fegyelmet és a védőképességet egyaránt gyengítette.",
     "Az 1526. augusztus 29-i mohácsi csatában a magyar sereg tüzérségi és szervezeti hátrányban, megosztott vezetéssel ütközött meg a szultáni haddal. II. Lajos király, a főpapság és a főnemesség jelentős részének halála nem csupán katonai vereséget jelentett, hanem az állam vezetésének összeomlását is. Mohács ezért szerkezeti okok következménye volt, amelyben a pénzügyi gyengeség, a pártküzdelem és az oszmán fölény együtt hatott.",
     "A király halála után kettős királyválasztás történt, Szapolyai János és Habsburg Ferdinánd egyaránt uralkodónak tekintette magát. A polgárháborús helyzetben Szapolyai török támogatást kért Ferdinánd ellen, így a Porta befolyása intézményessé vált a magyar politikában. A két király versengése megakadályozta az egységes védekezést, és az ország sorsát egyre inkább Bécs és Isztambul erőviszonya határozta meg.",
     "Buda 1541-es török kézre kerülésével a három részre szakadás véglegessé vált. A nyugati és északi sáv királyi Magyarországként a Habsburgok kezén maradt Pozsony központtal, a középső terület hódoltságként oszmán közigazgatás alá került, Erdély pedig a Porta vazallusaként, de belügyeiben önálló fejedelemségként működött. A három országrész eltérő jogrenddel, adózással és vallási viszonyokkal fejlődött tovább, ezért a széttagoltság tartós szerkezetté vált.",
     "A mohácsi vereség következményei a társadalomban is súlyosak voltak, mert a déli területek lakossága menekülni kényszerült, a települések egy része elpusztult. A csatavesztés után Szulejmán Buda felé vonult, a főváros átmenetileg török kézre került, a királyi udvar pedig menekült. Az ország közigazgatása szétesett, a vármegyék egy része a két király között ingadozott, ezért a katonai vereség politikai válsággá mélyült."
    ]
   },
   {
    "cim": "Várháborúk, végvári élet és Erdély szerepe",
    "perc": 3,
    "pontok": [
     "Az 1541 és 1568 közötti várháborúkban a török sorra foglalta el a fontos várakat, de Eger 1552-es sikeres védelme Dobó István vezetésével megmutatta, hogy jól ellátott vár ellenállhat az ostromnak. Szigetvár 1566-ban Zrínyi Miklós hősi védelme ellenére elesett, Szulejmán halála azonban megállította a hadjáratot. Az 1568-as drinápolyi béke rögzítette az erőviszonyokat, a határvidék pedig a béke éveiben is portyák színtere maradt. A várháborúk idején a diplomácia sem szünetelt, a követjárások és a fegyverszünetek a hadműveletek ütemét is befolyásolták.",
     "A végvári vitézek élete a zsold, a zsákmány és a portyázás köré szerveződött, miközben a zsoldelmaradás gyakran rablásra kényszerítette őket. A határvidék társadalma nemesekből, hajdúkból és szegénylegényekből állt, akik a nemesség és a jobbágyság között helyezkedtek el. A végvárrendszer ezért katonai intézmény mellett sajátos életforma is volt, amely a háború állandósulására épült.",
     "A hódoltságban élő jobbágyság kettős adózás alatt állt, mert a török hatóságok mellett a magyar földesuraknak is fizetnie kellett. A mezővárosok önigazgatása és kereskedelme mégis némi mozgásteret adott, ezért a hódoltság nem írható le egységes pusztulásként. A pusztítás, a népességfogyás és az alkalmazkodás egyszerre volt jelen, a déli területeken különösen súlyos demográfiai veszteséggel. A hódoltság területén a magyar nyelv és a helyi szokások fennmaradása a társadalom alkalmazkodását mutatta.",
     "Erdély a Porta vazallusaként adót fizetett és külpolitikában igazodott Isztambulhoz, belügyeiben azonban országgyűléssel, saját jogrenddel és rendi alkotmányossággal rendelkezett. Fráter György, a Báthoryak és később Bocskai István, Bethlen Gábor és a Rákócziak alatt Erdély a magyar államiság folytonosságát hordozta. Ütközőállam és menedék volt egyszerre, mert a Habsburg-központosítás és az ellenreformáció elől menekülők számára is otthont adott.",
     "A várháborúk korában a tüzérség fejlődése is megváltoztatta a hadviselést, mert az ostromágyúk a középkori várak falait egyre könnyebben törték át. A várak megerősítése olasz típusú bástyákkal és földművekkel válaszolt erre a kihívásra, Eger és Szigetvár védelme is a korszerű erődítés és az ellátás együttesén múlt. Ahol az ellátás akadozott vagy a felmentő sereg elmaradt, ott a legbátrabb védelem is csak időt nyert."
    ]
   },
   {
    "cim": "A 17. századi fordulatok és a török kiűzése",
    "perc": 3,
    "pontok": [
     "Az 1593 és 1606 közötti hosszú háború megmutatta, hogy a Habsburgok sem tudják egyedül kiűzni a törököt, a háború pedig a magyar rendek ellenállását is kiváltotta. Bocskai István szabadságharca a Habsburg ellenreformáció és központosítás ellen indult, és az 1606-os bécsi béke a rendi jogok és a vallásszabadság megerősítésével zárult. A zsitvatoroki béke ugyanabban az évben a törökkel való erőegyensúlyt rögzítette. A hosszú háború költségeit a magyar rendek és a Habsburg tartományok egyaránt viselték, ezért a háború lezárása mindkét fél érdeke volt.",
     "A 17. század közepén Erdély ereje meggyengült, II. Rákóczi György 1657-es lengyel hadjárata katasztrófával végződött, Várad 1660-ban török kézre került. Zrínyi Miklós költő és hadvezér téli hadjárata 1664-ben katonai sikert hozott, a vasvári béke azonban a magyar rendek számára kedvezőtlennek tűnt. A csalódottság a Wesselényi-összeesküvéshez és a kuruc mozgalmakhoz vezetett, így a török kérdés a Habsburg-ellenes küzdelemmel fonódott össze.",
     "Az 1683-as bécsi ostrom kudarca fordulatot hozott, mert a Szent Liga szövetségében a Habsburgok, Lengyelország és Velence összehangolt támadást indított. Buda 1686-os visszafoglalása, az 1687-es nagyharsányi győzelem és Savoyai Jenő 1697-es zentai diadala megtörte az oszmán hatalmat Magyarországon. Az 1699-es karlócai béke a Temesköz kivételével felszabadította az országot, de a felszabadítás Habsburg uralmat hozott. A felszabadító háborúban magyar csapatok is részt vettek, a hajdúk és a végvári katonák tapasztalata a hadjáratokban hasznosult.",
     "A török kiűzésének ára hatalmas volt, mert a háborúk és a pusztítás az ország népességét és településhálózatát súlyosan megritkították. A felszabadult területeken a Habsburg udvar központosított, a magyar rendek sérelmei pedig a Rákóczi-szabadságharc előzményévé váltak. A magyar–török küzdelmek lezárása ezért egyszerre jelentett nemzeti felszabadulást és új politikai függőséget.",
     "A felszabadító háború alatt a magyar rendek és a Habsburg udvar viszonya tovább feszült, mert a császári hadsereg ellátása és a katonai beszállásolás a lakosságot terhelte. A felszabadult területeken a Neoacquistica Commissio a birtokviszonyokat vizsgálta, ami sok nemesi családot fosztott meg birtokától. A török kiűzése ezért a magyar társadalom számára felszabadulást és új sérelmeket egyaránt hozott, a kettő együtt magyarázza a Rákóczi-szabadságharc kitörését 1703-ban."
    ]
   }
  ],
  "kovetkeztetes": "A magyar–török küzdelmek három évszázada azt mutatja, hogy a védekezés sikere mindig a pénzügy, a hadszervezet és az európai szövetségi helyzet együttesén múlt. Hunyadi és Mátyás erős uralkodói eszközökkel időt nyert, Mohács után azonban a megosztottság és a három részre szakadás tartós szerkezetet hozott létre. A várháborúk és Erdély helytállása megőrizte a magyar államiság folytonosságát, a török kiűzése viszont csak európai szövetségben sikerült, és Habsburg központosítást hozott maga után. A határvédelem csak akkor működött, amikor a katonai vezetés, a pénzügyi alap és a szövetség egy irányba mutatott.",
  "fogalmak": [
   {
    "fogalom": "végvárrendszer",
    "magyarazat": "A déli határ mentén kiépített várak láncolata, amelynek feladata a török betörések feltartóztatása volt."
   },
   {
    "fogalom": "ütközőállam",
    "magyarazat": "Két nagyhatalom között elhelyezkedő kisebb állam, amelynek léte a határvédelmet is szolgálta."
   },
   {
    "fogalom": "Fekete Sereg",
    "magyarazat": "Mátyás király állandó zsoldoshadserege, amelyet rendkívüli adókból és királyi jövedelmekből tartott fenn."
   },
   {
    "fogalom": "janicsár",
    "magyarazat": "A szultán állandó gyalogsága, amelyet főként gyermekadóból toboroztak, és az oszmán haderő magját alkotta."
   },
   {
    "fogalom": "hódoltság",
    "magyarazat": "Az Oszmán Birodalom által megszállt magyar terület, amely török közigazgatás és adórendszer alá tartozott."
   },
   {
    "fogalom": "királyi Magyarország",
    "magyarazat": "A Habsburgok kezén maradt nyugati és északi országrész, amelynek fővárosa Pozsony volt."
   },
   {
    "fogalom": "Erdélyi Fejedelemség",
    "magyarazat": "A Porta vazallusaként működő, belügyeiben önálló magyar állam rendek által választott fejedelemmel."
   },
   {
    "fogalom": "kettős adózás",
    "magyarazat": "A hódoltsági jobbágy helyzete, amelyben a török hatóságoknak és a magyar földesuraknak is adózott."
   },
   {
    "fogalom": "hajdú",
    "magyarazat": "Fegyveres pásztor-katona réteg tagja, akiket Bocskai kiváltságokkal telepített le."
   },
   {
    "fogalom": "Szent Liga",
    "magyarazat": "Az 1684-ben alakult törökellenes szövetség, amelyben a Habsburgok, Lengyelország és Velence vett részt."
   }
  ],
  "evszamok": [
   {
    "ev": "1396",
    "esemeny": "Nikápolyi vereség, a déli végvárrendszer megerősítésének kezdete."
   },
   {
    "ev": "1444",
    "esemeny": "Várnai csata, I. Ulászló halála."
   },
   {
    "ev": "1456",
    "esemeny": "Nándorfehérvári győzelem Hunyadi János vezetésével."
   },
   {
    "ev": "1479",
    "esemeny": "Kenyérmezei győzelem Mátyás korában."
   },
   {
    "ev": "1521",
    "esemeny": "Nándorfehérvár török kézre kerülése."
   },
   {
    "ev": "1526. augusztus 29.",
    "esemeny": "Mohácsi csata, II. Lajos halála."
   },
   {
    "ev": "1541",
    "esemeny": "Buda török kézre kerülése, a három részre szakadás véglegessé válása."
   },
   {
    "ev": "1552",
    "esemeny": "Eger sikeres védelme Dobó Istvánnal."
   },
   {
    "ev": "1566",
    "esemeny": "Szigetvár eleste és Szulejmán halála."
   },
   {
    "ev": "1606",
    "esemeny": "A bécsi és a zsitvatoroki béke."
   },
   {
    "ev": "1686",
    "esemeny": "Buda visszafoglalása a Szent Liga hadjáratában."
   },
   {
    "ev": "1699",
    "esemeny": "Karlócai béke, a török kiűzése a Temesköz kivételével."
   }
  ],
  "szemelyek": [
   {
    "nev": "Luxemburgi Zsigmond",
    "szerep": "Magyar király, aki a nikápolyi vereség után megerősítette a déli végvárrendszert."
   },
   {
    "nev": "Hunyadi János",
    "szerep": "Kormányzó és hadvezér, a hosszú hadjárat és a nándorfehérvári győzelem vezetője."
   },
   {
    "nev": "Hunyadi Mátyás",
    "szerep": "Király, aki a Fekete Sereggel és rendkívüli adókkal tartotta fenn a török elleni védelmet."
   },
   {
    "nev": "I. Szulejmán",
    "szerep": "Oszmán szultán, aki elfoglalta Nándorfehérvárt, győzött Mohácsnál és elfoglalta Budát."
   },
   {
    "nev": "Dobó István",
    "szerep": "Eger várkapitánya, aki 1552-ben sikeresen védte a várat a török ostrom ellen."
   },
   {
    "nev": "Zrínyi Miklós",
    "szerep": "Szigetvár kapitánya, aki 1566-ban hősi halált halt a vár védelmében."
   },
   {
    "nev": "Savoyai Jenő",
    "szerep": "Habsburg hadvezér, aki 1697-ben Zentánál döntő győzelmet aratott a török felett."
   }
  ],
  "forrasok": [
   {
    "id": "676fdc60-e3b8-5db1-a12f-9f1b20ce5bcc",
    "cim": "A visegrádi királytalálkozó, az 1351-es törvények, Nándorfehérvár és Mátyás törvényei",
    "kerdesek": [
     "Milyen érdekek befolyásolhatják a nándorfehérvári győzelemről szóló beszámolók hősiességének megítélését, és milyen más forrással ellenőrizné a vár felmentésének körülményeit?",
     "Hogyan kapcsolódik Mátyás törvényhozása és adóztatása a török elleni védelem finanszírozásához a források alapján?",
     "Mely pontokon mutatják a források a királyi hatalom erősödését, és hol látszik a rendi ellenállás lehetősége?"
    ]
   },
   {
    "id": "f77ae7d1-e8fa-5ad0-9841-b136cf012986",
    "cim": "Brodarics beszámolója Mohácsról és Tinódi éneke Eger viadaláról",
    "kerdesek": [
     "Brodarics szemtanúként írt Mohácsról, milyen szempontok miatt kell mégis forráskritikával kezelni a beszámolóját?",
     "Tinódi éneke milyen közönségnek szólt, és hogyan alakítja ez az egri védelem bemutatását?",
     "Hogyan vethető össze a két forrás a vereség és a győzelem magyarázatában, és mit árul el ez a korabeli emlékezetről?"
    ]
   },
   {
    "id": "55d98c16-4d6c-5b4f-ab39-8c7a0a71909e",
    "cim": "Az 1568-as tordai határozat és az 1606-os bécsi béke",
    "kerdesek": [
     "Hogyan tükrözi a tordai határozat Erdély vallási sokszínűségét és rendi berendezkedését?",
     "Milyen rendi és vallási követeléseket rögzített az 1606-os bécsi béke Bocskai szabadságharca után?",
     "Miért tekinthető Erdély a források alapján önálló politikai tényezőnek a Porta és Bécs között?"
    ]
   }
  ],
  "ervek": [
   "Mohács magyarázatában a pénzügyi válságot, a pártküzdelmeket és az oszmán hadszervezeti fölényt együtt kell mérlegelni, nem egyetlen hibát keresni.",
   "A Hunyadiak sikere katonai tehetség mellett pénzügyi alapokon nyugodott, ezért a védelem összeomlása Mátyás halála után szerkezeti okkal magyarázható.",
   "Erdély megítélésében a vazallusi függés mellett a belpolitikai önállóságot és a magyar államiság folytonosságát is figyelembe kell venni.",
   "A hódoltság bemutatásában a pusztítás mellett a mezővárosi önigazgatás és a kettős adózás alkalmazkodása is helyet kap.",
   "A török kiűzése európai szövetség eredménye volt, ezért a felszabadulás és a Habsburg központosítás kettősségét együtt kell értékelni."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért nem egyesült újra az ország a 16. században a török kiűzésével?",
    "valaszvazlat": "A Habsburgok és a Porta erőegyensúlya, Erdély vazallusi helyzete és a belső vallási-politikai megosztottság együtt tartotta fenn a három részt. A hosszú háború sem hozott áttörést, ezért a széttagoltság tartós szerkezetté vált."
   },
   {
    "kerdes": "Miben különbözött Hunyadi János és Mátyás törökellenes politikája?",
    "valaszvazlat": "Hunyadi a végvárakra, a mozgékony seregre és a balkáni szövetségesekre épített, Mátyás pedig állandó zsoldoshadsereget tartott fenn rendkívüli adókból. Mátyás nyugat felé is hódított, ezért a török elleni védelem terhe a nagyhatalmi politikával adódott össze."
   },
   {
    "kerdes": "Hogyan értékelhető a végvári vitézek társadalmi helyzete?",
    "valaszvazlat": "A vitézek szolgálatukért zsoldot és zsákmányt vártak, a zsoldelmaradás azonban portyákra kényszerítette őket. A nemesség és a jobbágyság között helyezkedtek el, a hajdúk letelepítésével pedig részben kiváltságos közösséggé váltak."
   },
   {
    "kerdes": "Miért csak a 17. század végén sikerült a török kiűzése?",
    "valaszvazlat": "A Szent Liga szövetsége összehangolt európai támadást tett lehetővé, miközben az oszmán hatalom meggyengült. Buda visszafoglalása és a zentai győzelem után a karlócai béke rögzítette a felszabadulást."
   }
  ],
  "hibak": [
   "Mohácsot csak a nemesség önzésével vagy egyetlen hadvezéri hibával magyarázni a szerkezeti okok említése nélkül.",
   "Erdélyt egyszerűen török tartománynak nevezni a belpolitikai önállósága és rendi intézményei nélkül.",
   "A hódoltságot egységes pusztulásként bemutatni a mezővárosok és a kettős adózás alkalmazkodásának említése nélkül.",
   "Egert vagy Szigetvárt a török veszély végleges elhárításaként értelmezni.",
   "A török kiűzését magyar sikerként bemutatni az európai szövetség és a Habsburg központosítás következménye nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés megfogalmazása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A végvárrendszer kialakulása, a Hunyadiak politikája, Mohács és a három rész, a várháborúk és Erdély, majd a török kiűzése kifejtve."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A nándorfehérvári, mohácsi és egri források értelmezése, valamint Erdély helyzetének bemutatása a tordai és bécsi forrás alapján."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő okok és következmények összefoglalása, az értékelés lezárása."
   }
  ]
 },
 {
  "id": "emelt-2027-27",
  "sorszam": 27,
  "egyseg": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakor": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakorKod": 6,
  "cim": "Magyarország az első és a második világháborúban",
  "bontas": [
   "Magyarország az első világháborúban",
   "trianoni béke",
   "a területi revízió lépései",
   "az ország hadba lépésének folyamata",
   "Magyarország háborús részvétele 1944. márciusig",
   "német megszállás",
   "nyilas diktatúra",
   "a hadszíntérré vált ország",
   "deportálások a Szovjetunióba"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be Magyarország első világháborús részvételét a Monarchia keretében, a frontok és a hátország szempontjából.",
   "Értékelje a trianoni béke területi, népességi és gazdasági következményeit pontos adatokkal.",
   "Kövesse végig a revízió lépéseit, és mutassa meg, hogyan szűkítette a területgyarapodás a külpolitikai mozgásteret.",
   "Magyarázza meg a hadba lépés folyamatát Teleki fegyveres semlegességétől az 1941-es hadüzenetig.",
   "Értékelje az 1944-es fordulatot a német megszállástól a nyilas diktatúrán és a hadszíntérré váláson át a szovjet deportálásokig."
  ],
  "reqs": [
   "5.1",
   "5.3",
   "5.5",
   "5.8",
   "5.10"
  ],
  "leckek": [
   "5.1.1 Szövetségi rendszerek, frontok, az új típusú hadviselés jellemzői",
   "5.3.2 Trianon gazdasági, társadalmi és etnikai következményei",
   "5.8.1 Magyarország háborúba lépése és részvétele a Szovjetunió elleni harcokban",
   "5.10.1 Magyarország német megszállása és a nyilas hatalomátvétel"
  ],
  "bevezetes": "Magyarország két világháborús története egyetlen ívként is olvasható, amelyben az első háború veresége és a trianoni béke sérelme a második háborúba sodródás egyik fő okává vált. A tétel központi kérdése az, hogy a revízió célja hogyan vált egyre inkább a náci Németországhoz kötött politikává, és milyen árat fizetett ezért az ország 1944 és 1945 között. A felelet az első világháborús részvételtől Trianonon és a revízió lépésein át a hadba lépésig, majd a német megszállás, a nyilas diktatúra, a hadszíntérré válás és a szovjet deportálások bemutatásáig halad. A két háború közötti időszak ezért nem puszta átmenet a feleletben, hanem az a korszak, amelyben a revízió célja és eszközei eldöntötték az ország második világháborús sorsát. A források összevetése a jogi elvek és a hatalmi érdekek kapcsolatát is megmutatja.",
  "targyalas": [
   {
    "cim": "Magyarország az első világháborúban",
    "perc": 2,
    "pontok": [
     "Magyarország 1914-ben az Osztrák-Magyar Monarchia részeként lépett háborúba, ezért a magyar kormány önálló hadüzenetről nem döntött. Tisza István miniszterelnök kezdetben óvatosabb álláspontot képviselt Szerbia ügyében, a Monarchia 1914. július 28-i hadüzenete után azonban Magyarország is hadviselővé vált. A magyar katonák a szerb, a galíciai és az olasz fronton, valamint más hadszíntereken harcoltak, gyakran a Monarchia közös hadseregének és a honvédségnek a kötelékében.",
     "A háború új jellege a magyar katonákat is érintette, mert a géppuska, a tüzérség és a lövészárkos hadviselés óriási veszteségeket okozott. A történelmi Magyarország területéről származó katonák közül több százezren estek el, sebesültek meg vagy kerültek hadifogságba, a becslések pontos száma a források eltérése miatt óvatosan kezelendő. A hátországban élelmiszerhiány, drágulás és a hadigazdaság terhei erősítették a társadalmi elégedetlenséget.",
     "A Monarchia nemzetiségi feszültségei a háború alatt felerősödtek, mert a horvát, szlovák, román és szerb nemzeti mozgalmak egyre inkább saját államuk létrehozására törekedtek. 1918 őszén a Monarchia felbomlott, Magyarországon az őszirózsás forradalom és a Károlyi-kormány próbált kilépni a háborúból és megegyezni a nemzetiségekkel. A szomszédos államok hadseregei azonban megszállták a vitatott területeket, így az ország tárgyalási helyzete folyamatosan romlott.",
     "A Monarchia haderejében a magyar katonák aránya jelentős volt, a honvédség és a közös hadsereg magyar ezredei a legnehezebb frontszakaszokon is harcoltak. A hadifogságba esett katonák százezrei Oroszországban és Olaszországban töltöttek éveket, hazatérésük a háború után is elhúzódott. A katonai veszteség mellett a hátországban a nők munkába állása, az élelmiszerjegyek és a drágulás a társadalom mindennapjait alakította át, ezért a háború totális jellege Magyarországon is érvényesült."
    ]
   },
   {
    "cim": "A trianoni béke és következményei",
    "perc": 2,
    "pontok": [
     "A trianoni békeszerződést 1920. június 4-én írták alá, miután a magyar békedelegáció Apponyi Albert vezetésével érvelt a feltételek ellen, de azokat lényegében készen kapta. A háborús vereség, a Monarchia felbomlása, a nemzetiségi mozgalmak és az 1919-es belső válság együtt alakította ki a béke feltételeit. A Tanácsköztársaság bukása és a román megszállás tovább gyengítette Magyarország helyzetét a párizsi békekonferencián.",
     "A veszteségek mérlege súlyos volt, mert Horvátország nélkül számítva az ország területe mintegy 283 ezer négyzetkilométerről 93 ezer négyzetkilométerre, lakossága pedig 18,2 millióról 7,6 millióra csökkent. Mintegy 3,3 millió magyar került kisebbségi sorba Romániában, Csehszlovákiában és Jugoszláviában, százezrek pedig a megmaradt országba menekültek. A hadsereget 35 ezer főre korlátozták, az országot jóvátételre kötelezték, a nyersanyagforrások, a vasúthálózat és a piaci kapcsolatok pedig szétszakadtak.",
     "A trianoni béke társadalmi hatása évtizedekre meghatározta a magyar politikát, mert a területi veszteség nemzeti traumává és a revízió követelésének alapjává vált. Bethlen István konszolidációja az 1920-as években politikai és pénzügyi stabilizációt hozott, a revízió célját azonban békés eszközökkel, a nemzetközi helyzet megváltozására várva képviselte. A kisantant államainak szövetsége a trianoni határok védelmét szolgálta, ezért Magyarország elszigeteltsége csak fokozatosan oldódott.",
     "A trianoni béke gazdasági következményei azért voltak különösen súlyosak, mert az ország elveszítette nyersanyagforrásainak jelentős részét, miközben feldolgozóipara a főváros köré összpontosult. A vasúthálózat sugaras szerkezete a határok miatt széttöredezett, a piaci kapcsolatok pedig vámhatárok közé kerültek. A menekültek elhelyezése, a hadiözvegyek és árvák ellátása, valamint a jóvátétel terhe az államháztartást is nyomta, ezért a konszolidáció gazdasági alapja nehezen épült ki."
    ]
   },
   {
    "cim": "A területi revízió lépései és a hadba lépés folyamata",
    "perc": 2,
    "pontok": [
     "A gazdasági világválság megrendítette a konszolidáció eredményeit, Gömbös Gyula kormánya pedig a revíziót és a tengelyhatalmakhoz való közeledést erősítette. A müncheni egyezmény után az első bécsi döntés 1938 novemberében a Felvidék déli sávját csatolta vissza Magyarországhoz, 1939 márciusában pedig a magyar hadsereg megszállta Kárpátalját. Ezek a lépések már a náci Németország támogatásával történtek, ezért a revízió sikere a tengelyhez kötődéssel járt együtt.",
     "A második bécsi döntés 1940 augusztusában Észak-Erdélyt juttatta vissza Magyarországnak, 1941 áprilisában pedig a Délvidék egy része, Bácska, Baranya és a Muraköz került magyar kézre. A visszacsatolt területeken jelentős számú nem magyar lakosság is élt, ezért a határok etnikai igazságossága vitatott maradt. A területgyarapodás nemzeti sikerként jelent meg, ám az ára az volt, hogy Magyarország egyre kevésbé tudott távol maradni Németország háborújától.",
     "Teleki Pál miniszterelnök fegyveres semlegességgel próbálta megőrizni az ország mozgásterét, és 1940 decemberében örök barátsági szerződést kötött Jugoszláviával. Amikor Németország 1941 áprilisában megtámadta Jugoszláviát, és Magyarország részvételét követelte, Teleki 1941. április 3-án öngyilkosságot követett el. A magyar hadsereg ezután részt vett a délvidéki bevonulásban, ami a barátsági szerződés megszegését jelentette, és Nagy-Britannia megszakította a diplomáciai kapcsolatot Magyarországgal.",
     "Németország 1941. június 22-én megtámadta a Szovjetuniót, június 26-án pedig bombatámadás érte Kassát, amelynek körülményei máig vitatottak. Bárdossy László kormánya június 27-én hadat üzent a Szovjetuniónak, a döntést a német szövetség, a revízió megtartásának reménye és a kassai bombázás ürügye együtt magyarázza. Magyarország decemberben hadiállapotba került Nagy-Britanniával és az Egyesült Államokkal is, így a hadba lépés folyamata teljessé vált.",
     "A revízió lépéseinek értékelésénél fontos az etnikai és a stratégiai szempontok különválasztása, mert a visszacsatolt területek határai nem mindenütt követték a magyar lakosság településterületét. Az első bécsi döntés déli felvidéki sávja túlnyomórészt magyar lakosságú volt, Észak-Erdélyben azonban jelentős román népesség is magyar uralom alá került. A revízió igazságosságának kérdése ezért a magyar és a szomszédos népek emlékezetében eltérően jelenik meg, a feleletben ezt a több nézőpontú értékelést kell érvényesíteni."
    ]
   },
   {
    "cim": "Magyarország háborús részvétele 1944 márciusáig",
    "perc": 2,
    "pontok": [
     "A magyar gyorshadtest 1941-ben részt vett a szovjetunióbeli előrenyomulásban, a hadsereg fő erői azonban 1942-ben a Don térségébe kerültek. A 2. magyar hadsereg 1943 januárjában a szovjet áttörésben megsemmisült, vesztesége meghaladta a százezer főt, halottakkal, sebesültekkel, eltűntekkel és hadifoglyokkal együtt. A Don-katasztrófa a magyar hadtörténet egyik legnagyobb veresége volt, és a társadalom számára is nyilvánvalóvá tette a háború kilátástalanságát.",
     "Kállay Miklós kormánya 1942 és 1944 között hintapolitikával próbált kiutat keresni a háborúból, miközben a német szövetség kereteit formálisan fenntartotta. A magyar diplomácia titkos tárgyalásokat folytatott a nyugati szövetségesekkel, 1943 szeptemberében pedig előzetes fegyverszüneti megállapodás született Isztambulban. A kormány a német nyomás ellenére 1944 márciusáig nem hajtotta végre a zsidóság deportálását, miközben a zsidótörvények és a munkaszolgálat súlyos jogfosztást jelentettek.",
     "A hintapolitika Németország bizalmatlanságát váltotta ki, mert Berlin a magyar kiugrás lehetőségétől tartott, különösen Olaszország 1943-as kilépése után. Magyarország gazdasági kiszolgáltatottsága nőtt, a német hadiigényeket egyre inkább magyar erőforrásokból elégítették ki, 1944 tavaszán pedig a szövetséges légitámadások is elérték az országot. A kormány mozgástere így folyamatosan szűkült, a kiútkeresés pedig a német megszállást készítette elő.",
     "A hadba lépés után a magyar hadiipar és mezőgazdaság egyre inkább a német háborús igényeket szolgálta, a gabona és a nyersanyagok kivitele az ország ellátását is veszélyeztette. A megszálló erőként a Szovjetunió területén állomásozó magyar egységek partizánok elleni akciókban is részt vettek, amelyek polgári áldozatokat is követeltek. A háborús részvétel mérlegében ezért a fronton elszenvedett veszteségek mellett a megszállás alatt elkövetett bűnök is helyet kapnak."
    ]
   },
   {
    "cim": "Német megszállás, nyilas diktatúra és a hadszíntérré vált ország",
    "perc": 3,
    "pontok": [
     "Németország 1944. március 19-én a Margarethe hadművelet keretében megszállta Magyarországot, hogy megakadályozza a kiugrást és biztosítsa a hadi erőforrásokat. Horthy Miklós kormányzó a helyén maradt, de a Sztójay Döme vezette kormány a német követeléseknek engedelmeskedett, a Gestapo pedig letartóztatta az ellenzék vezetőit. A megszállás után a magyar közigazgatás és csendőrség közreműködésével 1944 májusa és júliusa között mintegy 437 ezer zsidót deportáltak, túlnyomó többségüket Auschwitz-Birkenauba.",
     "Horthy 1944 júliusában leállíttatta a deportálásokat, augusztus végén pedig Lakatos Géza kormányával próbálta visszaszerezni a mozgásteret. Október 15-én fegyverszüneti proklamációval kísérletezett a kiugrásra, a németek azonban puccsal megakadályozták, Horthyt lemondatták, és Szálasi Ferenc nyilas kormányát juttatták hatalomra. A nyilas diktatúra terrorja a zsidók és a politikai ellenfelek ellen újabb ezrek életét követelte, budapesti zsidók tízezreit hajtották halálmenetekben nyugat felé.",
     "1944 őszétől az ország hadszíntérré vált, mert a szovjet hadsereg Debrecen térségében áttörte a védelmet, Budapest ostroma pedig 1944 decemberétől 1945 februárjáig súlyos pusztítással és civil áldozatokkal járt. A harcok 1945 áprilisáig tartottak, az ország embervesztesége a becslések szerint mintegy 800 ezer és 1 millió fő között volt, az anyagi kár pedig az ország vagyonának jelentős részét tette ki. Az 1947-es párizsi béke a trianoni határokat lényegében visszaállította, a revízió eredményei elvesztek.",
     "A német megszállás utáni hónapokban a magyar ellenállás is szerveződött, a Magyar Front pártjai és a katonai ellenállás körei a kiugrás előkészítésén dolgoztak. Bajcsy-Zsilinszky Endre és társai letartóztatása megmutatta, hogy a németek és a velük együttműködő szervek az ellenállást is üldözték. Az ellenállás lehetőségeit a megszállás, a Gestapo jelenléte és a társadalom megosztottsága korlátozta, ezért a kiugrási kísérlet előkészítése hiányos maradt.",
     "A hadszíntérré válás az ország infrastruktúráját is tönkretette, mert a visszavonuló német csapatok hidakat és vasúti berendezéseket robbantottak fel, a szovjet előrenyomulás pedig újabb pusztítást hozott. Budapest ostroma alatt a civil lakosság pincékben élt, az élelmiszerhiány és a járványok ezrek halálát okozták. Az anyagi kár becslése szerint az ország nemzeti vagyonának mintegy negyven százaléka pusztult el, a helyreállítás évtizedeket vett igénybe."
    ]
   },
   {
    "cim": "Deportálások a Szovjetunióba és a háború mérlege",
    "perc": 2,
    "pontok": [
     "A szovjet hadsereg bevonulásával a náci megszállás véget ért, ugyanakkor szovjet megszállás és tömeges elhurcolások kezdődtek. Hadifoglyok százezrei kerültek szovjet táborokba, mellettük civileket is elvittek málenkij robotra, vagyis rövidnek mondott munkára, amely valójában éveken át tartó kényszermunkát jelentett. A német nemzetiségű lakosság egy részét 1944 decemberétől szintén a Szovjetunióba deportálták, a deportáltak pontos száma a források eltérése miatt vitatott.",
     "A deportáltak közül sokan a táborok körülményei, az éhezés és a betegségek miatt haltak meg, a túlélők hazatérése pedig évekig elhúzódott. A szovjet deportálások emlékezete évtizedekig elhallgatott téma maradt, mert a hivatalos emlékezet a felszabadulás fogalmát hangsúlyozta. A háború mérlegében ezért a náci megszállás vége és a szovjet megszállás kezdete egyszerre van jelen, a kettő együtt adja a korszak tapasztalatát.",
     "A szovjet deportálások mellett a német nemzetiségű lakosság egy részét 1946 és 1948 között kitelepítették Németországba, ami újabb népmozgást jelentett a háború után. A kitelepítés a kollektív bűnösség elvén alapult, és sok ártatlan családot érintett, miközben a helyükre felvidéki magyar menekülteket telepítettek. A háború utáni népmozgások ezért a trianoni határok visszaállításával együtt alakították át az ország etnikai térképét.",
     "A hadifoglyok hazatérése 1948-ig elhúzódott, sokan csak évekkel a háború vége után tértek vissza a szovjet táborokból. A hazatérők egészségi állapota gyakran megrendült, társadalmi beilleszkedésüket a hallgatás és a politikai gyanakvás nehezítette. A deportálások és a hadifogság emlékezete ezért a családi emlékezetben maradt fenn, a hivatalos emlékezet csak a rendszerváltoztatás után kezdte feldolgozni ezeket a történeteket.",
     "A háború utáni rendezésben Magyarország jóvátételt fizetett a Szovjetuniónak, Csehszlovákiának és Jugoszláviának, ami az újjáépítés terheit növelte. A szovjet csapatok az országban maradtak, jelenlétük a későbbi pártállami fordulat feltételeit is megteremtette. A két világháború közötti revízió eredményeinek elvesztése és a szovjet befolyás megerősödése együtt határozta meg Magyarország helyét a kialakuló kétpólusú rendben."
    ]
   }
  ],
  "kovetkeztetes": "Magyarország két világháborúja azt mutatja, hogy Trianon sérelme és a revízió célja önmagában nem tette elkerülhetetlenné a második háború katasztrófáját, de a tengelyhez kötődés fokozatosan megszüntette a mozgásteret. A területgyarapodás ára a hadba lépés, a Don-katasztrófa és az 1944-es megszállás lett, a háború vége pedig hadszíntérré válást, hatalmas emberveszteséget és szovjet deportálásokat hozott. A revízió részleges sikerét ezért a háború teljes mérlegével, az emberi veszteségekkel együtt kell értékelni. A felelet tanulsága az, hogy a politikai célok eszközeinek megválasztása a nemzeti mozgásteret és az emberi költségeket egyaránt meghatározza.",
  "fogalmak": [
   {
    "fogalom": "trianoni béke",
    "magyarazat": "Az 1920. június 4-én aláírt békeszerződés, amely Magyarország területét és lakosságát drasztikusan csökkentette."
   },
   {
    "fogalom": "revízió",
    "magyarazat": "A trianoni határok felülvizsgálatára és a magyarlakta területek visszaszerzésére irányuló politikai törekvés."
   },
   {
    "fogalom": "kisantant",
    "magyarazat": "Csehszlovákia, Románia és Jugoszlávia szövetsége a trianoni határok védelmére."
   },
   {
    "fogalom": "bécsi döntések",
    "magyarazat": "Az 1938-as és 1940-es német és olasz döntőbírósági határozatok, amelyek a Felvidék déli részét és Észak-Erdélyt csatolták vissza."
   },
   {
    "fogalom": "fegyveres semlegesség",
    "magyarazat": "Teleki Pál politikája, amely fegyveres erővel kívánta megőrizni Magyarország távolmaradását a háborútól."
   },
   {
    "fogalom": "hintapolitika",
    "magyarazat": "Kállay Miklós kormányának politikája, amely a német szövetség fenntartása mellett titokban kiutat keresett a háborúból."
   },
   {
    "fogalom": "Don-katasztrófa",
    "magyarazat": "A 2. magyar hadsereg 1943. januári megsemmisülése a Don térségében a szovjet áttörés során."
   },
   {
    "fogalom": "német megszállás",
    "magyarazat": "Magyarország 1944. március 19-i német megszállása a Margarethe hadművelet keretében."
   },
   {
    "fogalom": "nyilas diktatúra",
    "magyarazat": "Szálasi Ferenc hungarista kormánya, amely 1944 októberétől német támogatással terrort gyakorolt."
   },
   {
    "fogalom": "málenkij robot",
    "magyarazat": "Civilek elhurcolása szovjet kényszermunkára, amelyet rövid munkának mondtak, valójában évekig tartott."
   }
  ],
  "evszamok": [
   {
    "ev": "1914. július 28.",
    "esemeny": "A Monarchia hadüzenete Szerbiának, Magyarország hadviselővé válása."
   },
   {
    "ev": "1920. június 4.",
    "esemeny": "A trianoni békeszerződés aláírása."
   },
   {
    "ev": "1938. november 2.",
    "esemeny": "Az első bécsi döntés, a Felvidék déli sávjának visszacsatolása."
   },
   {
    "ev": "1939. március",
    "esemeny": "Kárpátalja megszállása és visszacsatolása."
   },
   {
    "ev": "1940. augusztus 30.",
    "esemeny": "A második bécsi döntés, Észak-Erdély visszacsatolása."
   },
   {
    "ev": "1941. április 3.",
    "esemeny": "Teleki Pál öngyilkossága a Jugoszlávia elleni támadás előestéjén."
   },
   {
    "ev": "1941. június 27.",
    "esemeny": "Magyarország hadüzenete a Szovjetuniónak."
   },
   {
    "ev": "1943. január",
    "esemeny": "A 2. magyar hadsereg katasztrófája a Donnál."
   },
   {
    "ev": "1944. március 19.",
    "esemeny": "Németország megszállja Magyarországot."
   },
   {
    "ev": "1944. október 15.",
    "esemeny": "Horthy sikertelen kiugrási kísérlete és a nyilas hatalomátvétel."
   },
   {
    "ev": "1945. április",
    "esemeny": "A harcok vége Magyarország területén."
   },
   {
    "ev": "1947",
    "esemeny": "Párizsi béke, a trianoni határok lényeges visszaállítása."
   }
  ],
  "szemelyek": [
   {
    "nev": "Tisza István",
    "szerep": "Miniszterelnök, aki 1914-ben kezdetben óvatos álláspontot képviselt a Szerbia elleni háború ügyében."
   },
   {
    "nev": "Apponyi Albert",
    "szerep": "A magyar békedelegáció vezetője Párizsban, aki a trianoni feltételek ellen érvelt."
   },
   {
    "nev": "Bethlen István",
    "szerep": "Miniszterelnök 1921 és 1931 között, a politikai és gazdasági konszolidáció irányítója."
   },
   {
    "nev": "Teleki Pál",
    "szerep": "Miniszterelnök, aki fegyveres semlegességgel próbálta távol tartani az országot a háborútól."
   },
   {
    "nev": "Kállay Miklós",
    "szerep": "Miniszterelnök 1942 és 1944 között, aki hintapolitikával keresett kiutat a háborúból."
   },
   {
    "nev": "Horthy Miklós",
    "szerep": "Kormányzó, aki 1944 júliusában leállíttatta a deportálásokat, októberben sikertelen kiugrási kísérletet tett."
   },
   {
    "nev": "Szálasi Ferenc",
    "szerep": "A nyilas mozgalom vezetője, 1944 októberétől a német támogatással működő kormány feje."
   }
  ],
  "forrasok": [
   {
    "id": "bf60cad8-f92b-5f0b-80a5-1a4a6313cb45",
    "cim": "Wilson elnök 14 pontja (1918)",
    "kerdesek": [
     "Mely pontokban fogalmazta meg Wilson a népek önrendelkezését, és hogyan viszonyult ez a Monarchia népeinek törekvéseihez?",
     "Miért érvényesültek a párizsi békekonferencián Wilson elvei mellett a győztesek biztonsági és jóvátételi igényei is?",
     "Hogyan segíti a forrás Trianon megértését, és hol tér el a békeszerződés a 14 pont szellemétől?"
    ]
   },
   {
    "id": "ea451f67-9d64-5aed-b321-333bb7b1967f",
    "cim": "Trianoni békeszerződés (1921. évi XXXIII. törvénycikk)",
    "kerdesek": [
     "Mely rendelkezések mutatják a területi, katonai és jóvátételi terheket, és hogyan ellenőrizhetők ezek térképekkel és statisztikákkal?",
     "Hogyan jelenik meg a szerződésben a kisebbségvédelem kérdése, és mennyire érvényesült ez a gyakorlatban?",
     "Milyen forráskritikai kérdéseket vet fel, hogy a szerződés szövege a győztesek szempontját tükrözi?"
    ]
   },
   {
    "id": "643c9478-7fbd-50d6-8cb8-0bb59284669f",
    "cim": "Az Atlanti Charta (1941) és a bécsi döntések (1938, 1940)",
    "kerdesek": [
     "Hogyan vethető össze az Atlanti Charta önrendelkezésre vonatkozó elve a bécsi döntések meghozatalának módjával?",
     "Mennyire hitelesek a bécsi döntések indoklásai a határok etnikai jellegéről, és milyen népszámlálási adatokkal ellenőrizhetők?",
     "Mit mutat a két forrás együtt a revízió sikerének és a hatalmi függésnek a kapcsolatáról?"
    ]
   }
  ],
  "ervek": [
   "Trianon nem egyetlen döntés következménye volt, a háborús vereség, a Monarchia felbomlása, a nemzetiségi mozgalmak és az 1919-es belső válság együtt alakította ki a feltételeket.",
   "A revízió részleges sikere nemzeti eredményként jelent meg, ám a tengelyhez kötődés a háborúba sodródás feltételévé vált, ezért a kettősséget együtt kell értékelni.",
   "A hadba lépést nem lehet kizárólag a kassai bombázással magyarázni, a revízió megtartásának reménye és a német szövetség is szerepet játszott.",
   "A Don-katasztrófa után a kiútkeresés logikus volt, de a hintapolitika Németország bizalmatlanságát váltotta ki, és a megszálláshoz vezetett.",
   "A háború vége kettős tapasztalat volt, a náci megszállás vége és a szovjet megszállás kezdete egyszerre jelent meg a társadalom életében."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért nem tudta Magyarország befolyásolni a trianoni béke feltételeit?",
    "valaszvazlat": "A háborús vereség, a Monarchia felbomlása, a szomszédos hadseregek megszállásai és az 1919-es belső válság meggyengítették a pozícióját. A békekonferencia a győztesek és az új nemzetállamok érdekeit érvényesítette, a magyar delegáció a feltételeket lényegében készen kapta."
   },
   {
    "kerdes": "Hogyan vezetett a revíziós politika a második világháborúba való belépéshez?",
    "valaszvazlat": "A területgyarapodást a náci Németország támogatásával lehetett elérni, ami Magyarországot a tengelyhez kötötte. A háború kitörése után ez a kötődés, a revízió megtartásának reménye és a kassai bombázás ürügye együtt vezetett az 1941-es hadüzenethez."
   },
   {
    "kerdes": "Miben különbözött Teleki és Kállay politikája?",
    "valaszvazlat": "Teleki 1941 előtt fegyveres semlegességgel próbálta megőrizni a mozgásteret, Kállay pedig már hadviselő országként keresett titokban kiutat a háborúból. Teleki politikája a belépés megakadályozására, Kállayé a kilépés előkészítésére irányult, mindkettő a német nyomás korlátai között."
   },
   {
    "kerdes": "Hogyan értékelhető az 1944-es kiugrási kísérlet kudarca?",
    "valaszvazlat": "A kísérlet előkészítése hiányos volt, a németek a tervről tudtak, a magyar hadsereg és a közigazgatás egy része pedig nem követte Horthy proklamációját. A kudarc után a nyilas hatalomátvétel és a hadszíntérré válás elkerülhetetlenné vált."
   },
   {
    "kerdes": "Mit jelent a deportálások a Szovjetunióba kifejezés ebben a tételben?",
    "valaszvazlat": "A szovjet bevonulás után hadifoglyokat és civileket hurcoltak el kényszermunkára, köztük málenkij robotra vitt polgári lakosokat és német nemzetiségűeket. A deportáltak egy része meghalt, a túlélők hazatérése évekig elhúzódott."
   }
  ],
  "hibak": [
   "A trianoni veszteségeket pontatlanul közölni, a terület és lakosság számánál nem megjelölni, hogy Horvátországgal vagy anélkül számolunk.",
   "Trianont kizárólag a győztesek önkényével magyarázni a Monarchia felbomlása és a nemzetiségi mozgalmak említése nélkül.",
   "A bécsi döntéseket magyar diplomáciai sikerként ábrázolni a német támogatás és annak ára említése nélkül.",
   "A hadba lépést kizárólag a kassai bombázással magyarázni a revízió és a szövetségi kötődés említése nélkül.",
   "A háború végét egyoldalúan felszabadulásként vagy megszállásként leírni, holott a náci megszállás vége és a szovjet megszállás kezdete egyszerre volt jelen."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés megfogalmazása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "Az első világháború, Trianon, a revízió és a hadba lépés, az 1944 márciusáig tartó részvétel, a megszállás és a nyilas diktatúra, végül a szovjet deportálások kifejtve."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "Wilson pontjainak, a trianoni szerződésnek és a bécsi döntéseknek az értelmezése a revízió és a hatalmi függés kapcsolatára összpontosítva."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő okok és következmények összefoglalása, az értékelés lezárása."
   }
  ]
 },
 {
  "id": "emelt-2027-28",
  "sorszam": 28,
  "egyseg": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakor": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakorKod": 6,
  "cim": "A zsidóság jogfosztásának folyamata és a holokauszt Európában és Magyarországon",
  "bontas": [
   "Az antiszemitizmus és a jogfosztás európai előzményei",
   "A náci népirtás rendszere Európában",
   "A magyarországi jogfosztás lépései 1920 és 1944 között",
   "A deportálások és a holokauszt Magyarországon 1944-ben",
   "Mentés, ellenállás, felelősség és emlékezet"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be, hogyan alakult át a társadalmi antiszemitizmus állami jogfosztássá és népirtássá Európában.",
   "Értékelje a náci népirtás rendszerét a gettósítás, a tömeggyilkosságok és a haláltáborok összefüggésében.",
   "Kövesse végig a magyarországi jogfosztás lépéseit a numerus clausustól a zsidótörvényeken át a munkaszolgálatig.",
   "Magyarázza meg az 1944-es deportálások gyorsaságát a német megszállás és a magyar közigazgatás közreműködésének együttesével.",
   "Értékelje a mentés és az ellenállás lehetőségeit, valamint a felelősség és az emlékezet kérdését forrásokra támaszkodva."
  ],
  "reqs": [
   "4.9",
   "5.4",
   "5.9"
  ],
  "leckek": [
   "4.9.1 Nemzetiségek a dualizmus korában",
   "5.4.4 A náci ideológia és propaganda",
   "5.9.1 A holocaust",
   "5.9.2 A holocaust Magyarországon"
  ],
  "bevezetes": "A holokauszt története a jogfosztás fokozatos kiépülésének története, amelyben a társadalmi előítéletből állami törvény, a törvényből kirekesztés, a kirekesztésből pedig népirtás lett. A tétel központi kérdése az, hogy ez a folyamat hogyan valósult meg Európában és Magyarországon, és milyen felelősség terheli a náci Németországot, valamint a vele együttműködő kormányzatokat és intézményeket. A felelet az antiszemitizmus európai előzményeitől a népirtás rendszerén át a magyarországi jogfosztás lépéseiig, az 1944-es deportálásokig és a mentés, felelősség és emlékezet értékeléséig vezet. A felelet során külön figyelmet kap a jogi forma és a bűncselekmény viszonya, mert a jogfosztás törvények és rendeletek útján épült ki, ami a végrehajtást látszólag szabályossá tette. A forrásértelmezésben a törvények szövege, a deportálási iratok és a túlélők tanúságtételei együtt bizonyítják a folyamat lépéseit.",
  "targyalas": [
   {
    "cim": "Az antiszemitizmus és a jogfosztás európai előzményei",
    "perc": 2,
    "pontok": [
     "A zsidóság helyzete Európában a 19. században a jogegyenlőség felé mozdult, Magyarországon az 1867-es emancipáció tette lehetővé a zsidó állampolgárok egyenjogúságát. Az asszimiláció és a gazdasági felemelkedés mellett azonban a század végén megerősödött a modern antiszemitizmus, amely a zsidóságot nem vallási, hanem faji és politikai ellenségként ábrázolta. A nacionalizmus, a gazdasági válságok és a bűnbakkeresés együtt teremtették meg azt a légkört, amelyben a jogfosztás elfogadhatóvá válhatott.",
     "A náci Németországban az antiszemitizmus állami ideológiává vált, amely a zsidókat a német nemzet testétől idegennek és veszélyesnek minősítette. Az 1935-ös nürnbergi törvények megfosztották a zsidókat a birodalmi állampolgárságtól, megtiltották a zsidók és nem zsidók házasságát, és faji alapon határozták meg, ki számít zsidónak. A jogfosztás így törvényi formát öltött, és a mindennapi élet minden területére kiterjedt, a foglalkozásoktól az iskoláztatásig. A nürnbergi törvények végrehajtásában a közigazgatás és a párt szervezetei együtt működtek, ezért a jogfosztás a társadalom egészét áthatotta.",
     "Az 1938-as Kristályéjszaka pogromja megmutatta, hogy az erőszak állami szervezéssel és a társadalom egy részének közönyével vagy támogatásával zajlik. A zsidó üzleteket és zsinagógákat lerombolták, a zsidókat megalázták, a kárt pedig velük fizettették meg. A jogfosztás folyamata tehát nem egyetlen döntés volt, hanem lépésről lépésre szűkítette a zsidó lakosság mozgásterét, miközben a külvilág tiltakozása korlátozott maradt.",
     "A modern antiszemitizmus Európában a fajelméletek terjedésével is összefüggött, amelyek a zsidóságot biológiai alapon minősítették idegennek és veszélyesnek. A sajtó, a pártok és a szélsőjobboldali mozgalmak ezt az ideológiát terjesztették, a gazdasági válság idején pedig a bűnbakkeresés felerősítette. A jogfosztás elfogadását megkönnyítette, hogy a társadalom egy része a zsidó versenytársak kiszorításától gazdasági előnyt remélt.",
     "A zsidóság társadalmi helyzete országonként eltérő volt, Nyugat-Európában az asszimiláció előrehaladottabb volt, Kelet-Európában nagyobb, hagyományosabb közösségek éltek. A náci politika azonban mindenütt ugyanazt a faji meghatározást alkalmazta, ezért az asszimiláció mértéke nem védte meg az áldozatokat. A jogfosztás folyamata megmutatta, hogy az állampolgári jogok visszavonása a társadalmi beilleszkedés eredményeit is megsemmisítheti."
    ]
   },
   {
    "cim": "A náci népirtás rendszere Európában",
    "perc": 3,
    "pontok": [
     "A második világháború kitörése után a megszállt Lengyelországban a zsidókat gettókba zárták, ahol éhezés, betegség és erőszak tizedelte őket. A gettósítás célja az elkülönítés és a későbbi elszállítás előkészítése volt, a varsói gettó felkelése 1943-ban a kétségbeesett ellenállás jelképévé vált. A gettók rendszere megmutatta, hogy a népirtás közigazgatási és logisztikai szervezést igényelt, nem csupán gyűlöletet. A gettókban a zsidó tanácsok kényszerűen közreműködtek az adminisztrációban, helyzetük a náci kényszer és a közösség védelme közötti feszültséget mutatta.",
     "A Szovjetunió elleni támadás után, 1941-től az Einsatzgruppen nevű különítmények a megszállt keleti területeken tömegesen gyilkolták meg a zsidó lakosságot, gyakran a helyi lakosság közreműködésével. Az 1942. januári wannseei konferencián a náci vezetés a zsidókérdés végső megoldásának, vagyis az európai zsidóság megsemmisítésének megszervezését egyeztette. A haláltáborok, köztük Auschwitz-Birkenau, Treblinka és Sobibór, ipari méretekben gyilkolták az áldozatokat, akiket vonatokkal szállítottak oda Európa minden részéből.",
     "A holokauszt során mintegy hatmillió zsidót gyilkoltak meg, mellettük romákat, fogyatékkal élőket, szláv civileket, hadifoglyokat, homoszexuálisokat és politikai ellenfeleket is tömegesen öltek meg. A népirtás felelőssége a náci Németországot terheli, de a végrehajtásban szövetséges kormányok, helyi közigazgatások és fegyveres szervek is közreműködtek számos országban. A tények bizonyítékai a náci iratokból, a táborok maradványaiból, a periratokból és a túlélők tanúságtételeiből együtt állnak össze. A deportálások logisztikáját a vasúti menetrendek és a táborok befogadóképessége is meghatározta, ezért a népirtás szervezése bürokratikus folyamat volt.",
     "A szövetségesek a népirtásról szóló híreket részben ismerték, a háború megnyerését azonban elsődleges célnak tekintették, ezért a mentés lehetőségei korlátozottak maradtak. A háború után a nürnbergi perek a népirtás vezetőit vonták felelősségre, és a népirtás fogalma a nemzetközi jogba is bekerült. Az európai folyamat megértése nélkül a magyarországi események sem érthetők, mert a deportálások rendszere német mintára és német irányítással működött.",
     "A haláltáborok rendszere a tömeggyilkosság ipari megszervezését jelentette, mert a deportáltakat vonatokkal szállították, érkezéskor szelektálták, a többséget gázkamrákban ölték meg. Auschwitz-Birkenau egyszerre volt koncentrációs és megsemmisítő tábor, ahol magyar zsidók százezreit gyilkolták meg 1944-ben. A táborok működését a náci adminisztráció iratai, a fényképek és a túlélők beszámolói együtt bizonyítják, ezért a tények tagadása a forrásokkal szemben tarthatatlan."
    ]
   },
   {
    "cim": "A magyarországi jogfosztás lépései 1920 és 1944 között",
    "perc": 2,
    "pontok": [
     "Magyarországon a jogfosztás korai lépése az 1920-as numerus clausus volt, amely a felsőoktatásba felvehetők arányát nemzetiségi arányokhoz kötötte. A törvény a gyakorlatban elsősorban a zsidó hallgatókat sújtotta, ezért a korszak jogkorlátozó intézkedéseinek példája, nem pusztán oktatáspolitikai szabály. A Bethlen-konszolidáció idején a törvényt később enyhítették, a zsidóság társadalmi helyzete azonban továbbra is bizonytalan maradt, különösen a gazdasági válság és a szélsőjobboldal erősödése idején. A numerus clausus elleni tiltakozások a törvény diszkriminatív jellegét hangsúlyozták, a kormány azonban a korlátozást fenntartotta.",
     "Az 1938-as első zsidótörvény a zsidók arányát a szabadfoglalkozásokban és a gazdasági életben húsz százalékban korlátozta, az 1939-es második zsidótörvény pedig már faji alapon határozta meg, ki számít zsidónak, és tovább szűkítette a jogokat. Az 1941-es harmadik zsidótörvény megtiltotta a zsidók és nem zsidók házasságát. A törvények fokozatosan vették el a megélhetést és a társadalmi részvételt, miközben a kormány a német nyomásra és a hazai szélsőjobboldal követeléseire is hivatkozott.",
     "A munkaszolgálat rendszere a zsidó férfiakat fegyvertelen katonai szolgálatra kötelezte, ahol megaláztatás, éhezés és bántalmazás várta őket. A keleti fronton a munkaszolgálatosok tízezrei haltak meg a körülmények és a keretlegények kegyetlensége miatt. A munkaszolgálat a jogfosztás része volt, mert az állampolgári jogok elvételét a testi megsemmisülés veszélyével kapcsolta össze.",
     "A jogfosztás gyilkosságba torkollott már 1944 előtt is, mert 1941 augusztusában Kamenyec-Podolszkijnál a német egységek kb. 23 600 embert öltek meg, köztük kb. 11 ezer Magyarországról kiutasított zsidót. Az 1942-es újvidéki razzia során a magyar fegyveres erők mintegy háromezer szerb és zsidó civilt öltek meg a Délvidéken. Ezek az események megmutatták, hogy a magyar állam egyes szervei már a német megszállás előtt is részt vettek a zsidóság elleni erőszakban.",
     "A zsidótörvények társadalmi hatása a megélhetés elvesztésén túl a mindennapi megaláztatásban is megjelent, mert a zsidó állampolgárokat foglalkozásokból zárták ki, vagyonukat korlátozták, és a közvélemény egy része elfogadta a kirekesztést. A törvények végrehajtásában a közigazgatás és a szakmai kamarák is közreműködtek, ezért a jogfosztás nem maradt papíron. A kirekesztés elfogadása megkönnyítette a későbbi deportálások végrehajtását, mert az áldozatok elkülönítése már megtörtént."
    ]
   },
   {
    "cim": "A deportálások és a holokauszt Magyarországon 1944-ben",
    "perc": 2,
    "pontok": [
     "Németország 1944. március 19-i megszállása után a Sztójay-kormány rendeletekkel kötelezte a zsidókat sárga csillag viselésére, elkobozta vagyonukat és korlátozta mozgásukat. Áprilisban és májusban a vidéki zsidóságot gettókba és gyűjtőtáborokba zárták, a gettósítást a magyar közigazgatás és csendőrség hajtotta végre a német Eichmann-különítmény irányításával. A folyamat gyorsasága annak köszönhető, hogy a jogfosztás korábbi lépései már nyilvántartották és elkülönítették az áldozatokat. A sárga csillag viselésének kötelezettsége a zsidó állampolgárokat nyilvánosan megbélyegezte, és a deportálás előkészítését szolgálta.",
     "1944. május 15. és július 9. között mintegy 437 ezer zsidót deportáltak Magyarországról, túlnyomó többségüket Auschwitz-Birkenauba, ahol a többséget megérkezésük után meggyilkolták. A deportálásokat marhavagonokban, embertelen körülmények között hajtották végre, a vasúti szállítás szervezésében magyar szervek is részt vettek. A vidéki zsidóság szinte teljesen megsemmisült, a deportáltak közül csak kevesen tértek vissza.",
     "Horthy Miklós kormányzó 1944 júliusában, a nemzetközi tiltakozás és a háborús helyzet változása nyomán leállíttatta a deportálásokat, így a budapesti zsidóság deportálása elmaradt. Október 15-e után a nyilas kormány alatt azonban újraindult a terror, budapesti zsidók tízezreit hajtották halálmenetekben nyugat felé, és a Dunába lövések is ezrek életét követelték. A magyar zsidóság összes vesztesége a visszacsatolt területekkel együtt mintegy 550–600 ezer fő volt, a számok alapja a népszámlálási és deportálási adatok összevetése.",
     "A deportálások előtt a zsidó lakosság vagyonát leltárba vették és elkobozták, a gettókba zárt embereket pedig megfosztották élelmüktől és értékeiktől. A csendőrség a deportálások során gyakran kegyetlenül bánt az áldozatokkal, a marhavagonokban pedig víz és élelem nélkül utaztak napokig. A deportálás embertelensége már az út során is áldozatokat követelt, különösen a gyermekek és az idősek között.",
     "A budapesti zsidóság helyzete 1944 nyarán és őszén is súlyos volt, mert a csillagos házakba költöztetés, a vagyonelkobzás és a nyilas terror a fővárosban is ezrek életét követelte. A nemzetközi gettó és a védett házak egy része menedéket adott, de a nyilas razziák és a Dunába lövések a védelmet is áttörték. Budapest ostroma alatt a gettó lakói éheztek és fagytak, felszabadulásuk 1945 januárjában sokak számára már későn érkezett."
    ]
   },
   {
    "cim": "Mentés, ellenállás, felelősség és emlékezet",
    "perc": 3,
    "pontok": [
     "A mentésben nemzetközi szereplők és magyar embermentők egyaránt részt vettek, Raoul Wallenberg svéd diplomata védőútlevelekkel és menedékházakkal ezreket mentett meg Budapesten. Carl Lutz svájci diplomata, Sztehlo Gábor evangélikus lelkész és számos egyházi, valamint magánszemély bújtatott és segített zsidókat, gyakran saját életét kockáztatva. A mentés lehetőségei korlátozottak voltak, mert a terror és a közöny a társadalom nagy részét megbénította, a segítő kezek mégis életeket mentettek. A mentők tevékenysége gyakran a diplomáciai mentesség és a hamis iratok felhasználásával történt, ezért a mentés szervezett formákat is öltött.",
     "A felelősség kérdésében a történeti kutatás egyértelmű, a népirtás a náci Németország bűne volt, a magyarországi végrehajtásban azonban a hazai kormányzat, a közigazgatás és a fegyveres szervek közreműködése is bizonyított tény. A holokauszt emlékezete a tények pontos ismeretét és az áldozatok méltóságának tiszteletét követeli meg, a tagadás pedig a források sokféleségével szemben tarthatatlan. Az emlékezet feladata az, hogy a jogfosztás lépéseinek felismerése a jelenben is a kirekesztés elleni védelem része legyen.",
     "Az ellenállás formái közé tartozott a fegyveres ellenállás is, a varsói gettó felkelése és a partizánmozgalmakban részt vevő zsidó harcosok példája ezt mutatja. Magyarországon a zsidó ellenállás elsősorban mentésre, hamis papírok készítésére és bújtatásra irányult, mert a fegyveres felkelés feltételei hiányoztak. Az ellenállás értékelésénél a lehetőségek szűkösségét is figyelembe kell venni, mert az áldozatok többsége fegyvertelen és kiszolgáltatott volt.",
     "A háború után a túlélők hazatérése gyakran újabb traumával járt, mert családtagjaikat elveszítették, vagyonukat nem kapták vissza, és a társadalom egy része közönnyel fogadta őket. A felelősségre vonás Magyarországon részleges volt, a deportálások szervezőinek egy részét perbe fogták, a közreműködők többsége azonban nem került bíróság elé. Az emlékezet feldolgozása ezért évtizedekig hiányos maradt, a holokauszt tanítása és a megemlékezések a rendszerváltoztatás után kaptak nagyobb teret.",
     "A holokauszt tanítása és a megemlékezések a jelenben is a tényekre támaszkodó emlékezetet szolgálják, a túlélők tanúságtételeinek rögzítése pedig a források megőrzését biztosítja. A népirtás megelőzése a nemzetközi jogban is rögzült, az 1948-as népirtás elleni egyezmény a bűncselekmény tilalmát fogalmazta meg. Az emlékezet feladata ezért a múlt feldolgozása mellett a jövőbeni kirekesztés felismerése is."
    ]
   }
  ],
  "kovetkeztetes": "A zsidóság jogfosztásának folyamata azt mutatja, hogy a népirtás nem hirtelen, hanem a kirekesztés törvényi és közigazgatási lépésein keresztül épült ki Európában és Magyarországon egyaránt. A magyarországi tragédia gyorsasága 1944-ben a német megszállás és a hazai közreműködés együtteséből fakadt, a mentők tevékenysége pedig azt bizonyítja, hogy az emberi helytállásnak is volt tere. A holokauszt emlékezete ezért a tények pontos ismeretét, a felelősség vállalását és az áldozatok méltóságának tiszteletét követeli meg. Az emlékezet feladata a múlt feldolgozása mellett a kirekesztés korai jeleinek felismerése is a jelenben.",
  "fogalmak": [
   {
    "fogalom": "antiszemitizmus",
    "magyarazat": "A zsidóság elleni előítélet és gyűlölet, amely a modern korban faji és politikai formát öltött."
   },
   {
    "fogalom": "emancipáció",
    "magyarazat": "A zsidó állampolgárok jogegyenlőségének biztosítása, Magyarországon az 1867-es törvény rögzítette."
   },
   {
    "fogalom": "numerus clausus",
    "magyarazat": "Az 1920-as törvény, amely a felsőoktatásba felvehetők arányát korlátozta, a gyakorlatban a zsidó hallgatókat sújtotta."
   },
   {
    "fogalom": "zsidótörvények",
    "magyarazat": "Az 1938 és 1941 között elfogadott magyar törvények, amelyek a zsidó állampolgárok jogait és megélhetését korlátozták."
   },
   {
    "fogalom": "gettó",
    "magyarazat": "A zsidó lakosság kényszerű elkülönítésére szolgáló zárt városrész vagy tábor a deportálás előkészítésére."
   },
   {
    "fogalom": "munkaszolgálat",
    "magyarazat": "Fegyvertelen katonai szolgálat, amelyre elsősorban zsidó férfiakat köteleztek, és amelyben tízezrek haltak meg."
   },
   {
    "fogalom": "deportálás",
    "magyarazat": "Emberek tömeges és erőszakos elszállítása lakóhelyükről, 1944-ben marhavagonokban Auschwitz-Birkenauba."
   },
   {
    "fogalom": "végső megoldás",
    "magyarazat": "A náci vezetés kifejezése az európai zsidóság megsemmisítésének tervére, amelyet a wannseei konferencián egyeztettek."
   },
   {
    "fogalom": "holokauszt",
    "magyarazat": "A náci Németország és szövetségesei által elkövetett államilag szervezett népirtás, amelynek során mintegy hatmillió zsidót gyilkoltak meg."
   },
   {
    "fogalom": "népirtás",
    "magyarazat": "Egy nemzeti, etnikai, faji vagy vallási csoport megsemmisítésére irányuló bűncselekmény, amely a nemzetközi jogban is rögzült."
   }
  ],
  "evszamok": [
   {
    "ev": "1867",
    "esemeny": "A zsidó emancipáció törvénybe iktatása Magyarországon."
   },
   {
    "ev": "1920",
    "esemeny": "A numerus clausus törvény elfogadása."
   },
   {
    "ev": "1935",
    "esemeny": "A nürnbergi törvények Németországban."
   },
   {
    "ev": "1938. november 9–10.",
    "esemeny": "Kristályéjszaka, a zsidók elleni pogrom Németországban."
   },
   {
    "ev": "1938",
    "esemeny": "Az első zsidótörvény Magyarországon."
   },
   {
    "ev": "1939",
    "esemeny": "A második zsidótörvény, a faji meghatározás bevezetése."
   },
   {
    "ev": "1941. augusztus",
    "esemeny": "Kamenyec-Podolszkij, a Magyarországról deportált zsidók meggyilkolása."
   },
   {
    "ev": "1942. január",
    "esemeny": "A wannseei konferencia a végső megoldás megszervezéséről."
   },
   {
    "ev": "1944. március 19.",
    "esemeny": "Németország megszállja Magyarországot."
   },
   {
    "ev": "1944. május–július",
    "esemeny": "Mintegy 437 ezer zsidó deportálása Magyarországról."
   },
   {
    "ev": "1944. július",
    "esemeny": "Horthy leállíttatja a deportálásokat."
   },
   {
    "ev": "1945–1946",
    "esemeny": "A nürnbergi perek a népirtás vezetői ellen."
   }
  ],
  "szemelyek": [
   {
    "nev": "Adolf Hitler",
    "szerep": "A náci Németország vezetője, akinek ideológiája és politikája a népirtáshoz vezetett."
   },
   {
    "nev": "Adolf Eichmann",
    "szerep": "Az SS tisztje, aki a deportálások szervezésében játszott központi szerepet, Magyarországon is."
   },
   {
    "nev": "Horthy Miklós",
    "szerep": "Kormányzó, aki 1944 júliusában leállíttatta a deportálásokat, így a budapesti zsidóság egy része megmenekült."
   },
   {
    "nev": "Sztójay Döme",
    "szerep": "Miniszterelnök a német megszállás után, akinek kormánya közreműködött a deportálásokban."
   },
   {
    "nev": "Raoul Wallenberg",
    "szerep": "Svéd diplomata, aki Budapesten védőútlevelekkel és menedékházakkal zsidók ezreit mentette meg."
   },
   {
    "nev": "Sztehlo Gábor",
    "szerep": "Evangélikus lelkész, aki gyermekotthonokban bújtatott és mentett zsidó gyermekeket."
   },
   {
    "nev": "Szálasi Ferenc",
    "szerep": "A nyilas kormány feje, akinek uralma alatt a zsidók elleni terror folytatódott."
   }
  ],
  "forrasok": [
   {
    "id": "73658ccb-3d1b-50fb-834e-931fedf7b65d",
    "cim": "Az 1938. évi XV. törvénycikk, a deportálások és az 1944–1946-os tragédiák",
    "kerdesek": [
     "Hogyan épült fel a jogfosztás folyamata az 1938-as törvénytől a deportálásokig, és milyen szerepet játszottak a jogszabályok a népirtás előkészítésében?",
     "Milyen forrástípusok alapján rekonstruálható a deportálások története, és hogyan erősítik egymást a rendeletek, a vasúti iratok és a túlélők tanúságtételei?",
     "Miért nem tekinthető egyetlen irat önmagában elegendőnek a tények bizonyítására, és hogyan működik a források egybevetése a tagadással szemben?"
    ]
   },
   {
    "id": "c2f04d09-6636-54f8-bbef-084a829c52ab",
    "cim": "A nürnbergi törvények (1935) és a fasizmus doktrínája (1932)",
    "kerdesek": [
     "Milyen faji meghatározást vezettek be a nürnbergi törvények, és hogyan fosztották meg a zsidókat az állampolgárságtól?",
     "Hogyan vethető össze a német jogfosztás a magyar zsidótörvényekkel az ütemezés és a tartalom szempontjából?",
     "Milyen forráskritikai kérdéseket vet fel, hogy a törvények szövege a kirekesztést jogi formába öntötte?"
    ]
   },
   {
    "id": "aaf91c6f-c973-51c9-8c01-31d53ea8e2d9",
    "cim": "Bethlen konszolidációja, a numerus clausus (1920) és Klebelsberg kultúrpolitikája",
    "kerdesek": [
     "Hogyan korlátozta a numerus clausus a zsidó hallgatók felsőoktatási részvételét, és miért tekinthető jogfosztó intézkedésnek?",
     "Milyen társadalmi és politikai körülmények között született a törvény 1920-ban, és hogyan viszonyult a konszolidáció céljaihoz?",
     "Hogyan illeszkedik a numerus clausus a későbbi zsidótörvények sorába a jogfosztás folyamatában?"
    ]
   }
  ],
  "ervek": [
   "A jogfosztás lépésről lépésre épült ki, ezért a törvények, a gettósítás és a deportálás összefüggését folyamatként kell bemutatni, nem elszigetelt eseményekként.",
   "A holokauszt magyarországi megvalósulása 1944-ben rendkívül gyors volt, mert a német megszállás és a magyar közigazgatás közreműködése együtt tette lehetővé a deportálások néhány hét alatti lebonyolítását.",
   "A felelősség kérdésében a náci Németország bűne mellett a hazai kormányzat és fegyveres szervek közreműködését is történeti tényként kell bemutatni.",
   "A számok közlésénél a becslések körét és alapját meg kell jelölni, mert a népszámlálási és deportálási adatok összevetése adja a veszteség mértékét.",
   "A mentés példái azt mutatják, hogy a terror körülményei között is volt lehetőség az emberi helytállásra, ezért az emlékezetben a segítők története is helyet kap."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Hogyan valósulhatott meg a deportálás 1944-ben ilyen gyorsan?",
    "valaszvazlat": "A német megszállás után a Sztójay-kormány és a magyar közigazgatás, valamint a csendőrség közreműködésével a gettósítást és a vasúti szállítást néhány hét alatt szervezték meg. A korábbi jogfosztás nyilvántartásai megkönnyítették az áldozatok azonosítását, Horthy júliusi leállítása pedig a budapesti deportálást akadályozta meg."
   },
   {
    "kerdes": "Miben különbözött a magyarországi jogfosztás a németországitól 1944 előtt?",
    "valaszvazlat": "Németországban a nürnbergi törvények 1935-ben teljes jogfosztást vezettek be, Magyarországon a korlátozások 1938 és 1941 között fokozatosan épültek ki. A magyar kormány 1944 márciusáig nem hajtotta végre a deportálást, a jogfosztás és a munkaszolgálat azonban súlyos megkülönböztetést jelentett."
   },
   {
    "kerdes": "Miért tekinthető a munkaszolgálat a jogfosztás részének?",
    "valaszvazlat": "A munkaszolgálat a zsidó férfiakat fegyvertelen szolgálatra kötelezte, megaláztatásnak és életveszélynek tette ki őket. A keleti fronton tízezrek haltak meg, ezért a rendszer az állampolgári jogok elvételét a testi megsemmisülés veszélyével kapcsolta össze."
   },
   {
    "kerdes": "Milyen forrásokkal bizonyítható a holokauszt története?",
    "valaszvazlat": "A náci és magyar rendeletek, a vasúti iratok, a táborok maradványai, a periratok és a túlélők tanúságtételei egymást erősítve bizonyítják a tényeket. A források sokfélesége miatt egyetlen irat hiányossága nem kérdőjelezi meg az összképet."
   },
   {
    "kerdes": "Hogyan értékelhető Horthy szerepe 1944-ben?",
    "valaszvazlat": "Horthy a német megszállás után a helyén maradt, kormánya közreműködött a deportálásokban, júliusban azonban leállíttatta azokat. A budapesti zsidóság egy része így megmenekült, a vidéki deportálások felelőssége azonban a kormányzatot is terheli."
   }
  ],
  "hibak": [
   "A holokausztot kizárólag német bűnként bemutatni a magyar közigazgatás és fegyveres szervek közreműködésének említése nélkül.",
   "A deportáltak és áldozatok számát pontatlanul vagy forrás nélkül közölni a becslések körének megjelölése nélkül.",
   "A numerus clausust pusztán oktatáspolitikai intézkedésként bemutatni a jogkorlátozó és diszkriminatív jellegének említése nélkül.",
   "A jogfosztást 1944-gyel kezdeni, holott a törvények és a munkaszolgálat már korábban kiépítették a kirekesztést.",
   "A mentés példáit a társadalom egészére jellemző magatartásként bemutatni a közöny és a terror körülményeinek említése nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés megfogalmazása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 12,
    "leiras": "Az európai előzmények, a népirtás rendszere, a magyarországi jogfosztás lépései, az 1944-es deportálások, végül a mentés és a felelősség kifejtve."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 4,
    "leiras": "Az 1938-as törvény, a nürnbergi törvények és a numerus clausus forrásainak értelmezése, a jogfosztás folyamatára és a bizonyítás forrásaira összpontosítva."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő okok és következmények összefoglalása, az értékelés lezárása."
   }
  ]
 },
 {
  "id": "emelt-2027-29",
  "sorszam": 29,
  "egyseg": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakor": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakorKod": 6,
  "cim": "A kétpólusú világrend",
  "bontas": [
   "kialakulása",
   "jellemzői",
   "a két blokk berendezkedése",
   "konfliktusok",
   "felbomlása"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be a kétpólusú világrend kialakulását a második világháború utáni rendezéstől a katonai tömbök megszilárdulásáig.",
   "Értékelje a világrend jellemzőit a nukleáris elrettentés, az ideológiai szembenállás és a szövetségi rendszerek szempontjából.",
   "Hasonlítsa össze a két blokk politikai, gazdasági és társadalmi berendezkedését.",
   "Értékelje a hidegháborús konfliktusokat aszerint, hogy hogyan kerülték el a felek a közvetlen világháborút.",
   "Magyarázza meg a világrend felbomlását a szovjet válság, Gorbacsov reformjai és a kelet-európai rendszerváltások összefüggésében."
  ],
  "reqs": [
   "6.1",
   "6.2"
  ],
  "leckek": [
   "6.1.1 Az ENSZ létrejötte és működése",
   "6.1.2 Nemzetközi konfliktusok a hidegháború idején",
   "6.1.3 A szovjet blokk kialakulása és jellemzői",
   "6.2.1 Rendszerváltás Közép-Kelet-Európában"
  ],
  "bevezetes": "A kétpólusú világrend a második világháború után kialakult nemzetközi szerkezet volt, amelyben az Egyesült Államok és a Szovjetunió köré szerveződött két tömb határozta meg a világpolitikát. A tétel központi kérdése az, hogy ez a rend hogyan jött létre, milyen jellemzői tartották fenn négy évtizeden át, és miért omlott össze 1989 és 1991 között. A felelet a kialakulástól a két blokk berendezkedésén és a hidegháborús konfliktusokon át a felbomlásig vezet, közben végig azt vizsgáljuk, hogyan kerülte el a világ a közvetlen nagyhatalmi háborút. A nemzetközi szerkezet és a társadalmi modellek kapcsolatát is vizsgáljuk, mert a két tömb versengése a gazdaságban, a kultúrában és a mindennapi életben is megjelent. A forrásértelmezésben a Truman-doktrína, az ENSZ Alapokmánya és a berlini fal megnyitásáról szóló forrás együtt mutatja meg a rend kialakulását és felbomlását.",
  "targyalas": [
   {
    "cim": "A kétpólusú világrend kialakulása",
    "perc": 3,
    "pontok": [
     "A második világháború végén a szövetségesek 1945-ben létrehozták az Egyesült Nemzetek Szervezetét a béke fenntartására és a konfliktusok tárgyalásos rendezésére. A Biztonsági Tanács öt állandó tagjának vétójoga egyszerre tükrözte a nagyhatalmak különleges felelősségét és korlátozta a szervezet cselekvőképességét. A jaltai és potsdami döntések Németország megszállási övezetekre osztását és Európa befolyási övezeteinek kialakulását készítették elő. Az ENSZ létrehozása a háború tapasztalataiból fakadt, a szervezet célja az újabb világháború megelőzése volt.",
     "A háborús együttműködés hamar felbomlott, mert a Szovjetunió biztonsági övezetet akart létrehozni Kelet-Európában, az Egyesült Államok pedig a kommunizmus terjedését kívánta megakadályozni. Az 1947-es Truman-doktrína bejelentette, hogy Amerika támogatja azokat az országokat, amelyeket külső nyomás vagy fegyveres kisebbségek fenyegetnek. A Marshall-terv gazdasági segéllyel erősítette Nyugat-Európa újjáépítését és politikai stabilitását, miközben Moszkva saját befolyási övezetében elutasította azt.",
     "Kelet-Európában szovjet támogatással kommunista vezetésű, egy pártrendszerre és tervgazdaságra épülő államok jöttek létre, Magyarországon az 1948-as fordulat éve és az 1949-es alkotmány rögzítette a pártállami rendet. 1949-ben megalakult a NATO és létrejött a Német Szövetségi Köztársaság, majd a Német Demokratikus Köztársaság, így Európa megosztottsága katonailag is rögzült. Churchill 1946-os fultoni beszédében a vasfüggöny képével írta le ezt a megosztottságot, amely a kontinens közepén húzódott. A blokkok kialakulása a társadalmi modellek választását is kikényszerítette, ezért a belpolitika a külpolitikai hovatartozással kapcsolódott össze.",
     "A háború utáni rendezésben a német kérdés megoldatlansága különösen fontos volt, mert Németország megosztottsága a két tömb határát Európa közepén rögzítette. A nyugati megszállási övezetekből alakult NSZK a nyugati táborhoz csatlakozott, a szovjet övezetből alakult NDK pedig a keleti blokk része lett. Berlin megosztottsága a világrend jelképévé vált, mert egyetlen városban jelent meg a két rendszer szembenállása.",
     "A szovjet blokk kialakulása nem egyszerre történt, hanem lépésről lépésre, a koalíciós kormányok felszámolásával és a kommunista pártok hatalomátvételével. A fordulat éve Magyarországon 1948-ban, Csehszlovákiában szintén 1948-ban következett be, a folyamatot a szovjet hadsereg jelenléte biztosította. A blokk kialakulása megmutatta, hogy a befolyási övezet nem csupán diplomáciai fogalom volt, hanem a társadalmi berendezkedés átalakítását is jelentette."
    ]
   },
   {
    "cim": "A világrend jellemzői",
    "perc": 2,
    "pontok": [
     "A kétpólusú rend legfontosabb jellemzője a hidegháború volt, vagyis a közvetlen világháború nélküli politikai, katonai, ideológiai és gazdasági vetélkedés. A felek szövetségi rendszerekbe szerveződtek, a NATO 1949-es és a Varsói Szerződés 1955-ös megalakulása a katonai szembenállást intézményesítette. A vetélkedés a propaganda, a fegyverkezési verseny és az űrverseny területén is zajlott, a Szputnyik 1957-es felbocsátása a szovjet technikai teljesítmény jelképévé vált. A szövetségi rendszerek a tagállamok katonai tervezését is összehangolták, ezért a szembenállás szervezeti formát öltött.",
     "A nukleáris fegyverek elterjedése kölcsönös elrettentést hozott létre, mert mindkét fél tudta, hogy egy közvetlen támadás saját pusztulását is okozhatja. Az elrettentés csökkentette a világháború valószínűségét, de a helyi háborúk és a válságok kockázatát nem szüntette meg. A kétpólusú rend ezért egyszerre volt stabil és veszélyes, mert a félelem tartotta fenn a békét a nagyhatalmak között. Az elrettentés fenntartása folyamatos fegyverkezést igényelt, ezért a béke ára a társadalmak számára is jelentős volt.",
     "A világrend ideológiai szembenállásra is épült, mert a nyugati tábor a piacgazdaság és a szabad választások eszméjét, a keleti tábor a szocializmus és a központi tervezés eszméjét képviselte. A harmadik világ országai részben a két tábor között manővereztek, az el nem kötelezettek mozgalma pedig saját utat keresett. A gyarmati rendszer felbomlása után az új államok gyakran a vetélkedés terepévé váltak, mert mindkét tömb befolyást akart szerezni felettük.",
     "A fegyverkezési verseny a rakétatechnika fejlődésével új szakaszba lépett, mert az interkontinentális rakéták a két szuperhatalom területét közvetlenül fenyegették. A fegyverzetkorlátozási tárgyalások a rakéták számát és a kísérleti robbantásokat kívánták korlátozni, de a bizalmatlanság miatt az eredmények részlegesek maradtak. A fegyverkezési verseny költségei mindkét társadalmat terhelték, a Szovjetunió számára azonban a gazdasági teher arányaiban súlyosabb volt.",
     "A hidegháború kulturális és társadalmi vetülete is jelentős volt, mert a propaganda, a sportversenyek és az űrverseny a rendszerek fölényét kívánták bizonyítani. A nyugati fogyasztói kultúra vonzereje a keleti blokk társadalmaiban is megjelent, a hiánygazdaság tapasztalata pedig a rendszer legitimációját gyengítette. A vetélkedés ezért nemcsak a hadseregek, hanem az életformák között is zajlott."
    ]
   },
   {
    "cim": "A két blokk berendezkedése",
    "perc": 3,
    "pontok": [
     "A nyugati blokk berendezkedése piacgazdaságra, többpárti demokráciára és jogállami intézményekre épült, bár az egyes országok politikai rendszere eltérő volt. A jóléti állam kiépülése és a gazdasági növekedés a háború utáni évtizedekben széles társadalmi rétegek életszínvonalát emelte. Nyugat-Európában megkezdődött az európai integráció folyamata, amely a gazdasági együttműködésen keresztül a béke fenntartását is szolgálta. A nyugati blokkban a szakszervezetek és a politikai pártok szabad működése a társadalmi érdekegyeztetést is lehetővé tette.",
     "A keleti blokk berendezkedése pártállami rendszerre épült, amelyben egyetlen párt uralta az államot, a gazdaságot és a társadalmi életet. A tervgazdaság központi előírások alapján működött, a KGST pedig a szovjet blokk gazdasági együttműködését szervezte, de a piac szerepét nem pótolta. A szabadságjogok korlátozása, a cenzúra és az állambiztonsági ellenőrzés a rendszer állandó jellemzője volt, az életszínvonal pedig elmaradt a nyugati országokétól. A keleti blokkban a párt a társadalmi szervezeteket is irányította, ezért az önálló érdekérvényesítés lehetőségei korlátozottak voltak.",
     "A két blokk összehasonlításánál a szabadságjogok, a gazdasági teljesítmény és a biztonsági kényszerek együttes mérlegelése ad árnyalt képet. A nyugati modell külpolitikájában gyakran hatalmi érdekek vezérelték az Egyesült Államokat, a keleti modell pedig a biztonsági övezet logikáját követte súlyos szabadságjog-korlátozások árán. A blokkok nem voltak egységesek, a nyugati táboron belül is voltak viták, a szovjet blokk belső feszültségei pedig 1956-ban és 1968-ban is megmutatkoztak.",
     "A nyugati blokk gazdasági ereje a piacgazdaság rugalmasságán és a technológiai fejlődésen alapult, a keleti blokk tervgazdasága viszont a nehéziparban ért el eredményeket, a fogyasztási cikkek területén lemaradt. A két rendszer közötti életszínvonal-különbség az 1970-es évekre nyilvánvalóvá vált, és a keleti társadalmak elégedetlenségét növelte. A gazdasági teljesítmény különbsége ezért a blokkok versengésének egyik döntő tényezőjévé vált.",
     "A keleti blokk belső viszonyai sem voltak egységesek, Jugoszlávia már 1948-ban szakított a Szovjetunióval, Albánia később Kínához közeledett, Románia pedig önállóbb külpolitikát folytatott. A szovjet blokk egysége tehát a Varsói Szerződés keretei között is feszültségekkel volt terhes. A nyugati blokkon belül Franciaország De Gaulle alatt önállóbb politikát képviselt, ezért a két tömb belső szerkezete is árnyalt képet mutat."
    ]
   },
   {
    "cim": "Konfliktusok a hidegháború idején",
    "perc": 3,
    "pontok": [
     "Az 1948–1949-es berlini blokád során a Szovjetunió lezárta a nyugati szövetségesek szárazföldi útvonalait Nyugat-Berlin felé, a nyugatiak légi híddal látták el a várost. A blokád kudarca megmutatta, hogy a megosztott város státusza erőpróba is volt, a közvetlen háborút azonban mindkét fél elkerülte. Az 1961-ben felépített berlini fal a megosztottságot fizikailag is rögzítette, és a keletnémet menekülés megakadályozását szolgálta. A berlini válságok kezelése a tárgyalás és az erődemonstráció együttesét mutatta a hidegháború gyakorlatában.",
     "Az 1950–1953-as koreai háborúban a két tábor közvetett módon ütközött, az északi kommunista és a déli, amerikai támogatással harcoló erők között. A fegyverszünet a félsziget megosztottságát rögzítette, a konfliktus pedig megmutatta a korlátozott háború logikáját. 1956-ban a szuezi válság a gyarmati hatalmak hanyatlását jelezte, a magyar forradalom leverése pedig a szovjet övezet határait mutatta meg, mert a nyugati hatalmak katonailag nem avatkoztak be. A koreai háború tapasztalata a korlátozott háború elméletét is alakította, mert a felek a konfliktus eszkalációját el kívánták kerülni.",
     "Az 1962-es kubai rakétaválság a hidegháború legveszélyesebb pillanata volt, mert a Szovjetunió atomrakétákat telepített Kubába, az Egyesült Államok partjainak közelébe. A válság tárgyalásos rendeződése után a felek közvetlen kapcsolatot építettek ki, és a fegyverzetkorlátozás kérdése előtérbe került. A vietnami háború, az 1968-as prágai tavasz leverése és az 1979-es afganisztáni szovjet beavatkozás azt mutatta, hogy a helyi konfliktusok továbbra is a nagyhatalmi vetélkedés terepei maradtak.",
     "Az enyhülés időszaka az 1970-es években a helsinki záróokmánnyal és a fegyverzetkorlátozási tárgyalásokkal csökkentette a feszültséget, de a szembenállást nem szüntette meg. Reagan elnök csillagháborús terve és a fegyverkezési verseny új szakasza a Szovjetunió gazdasági terheit növelte. A konfliktusok közös jellemzője az volt, hogy a felek a közvetlen amerikai és szovjet háborút mindvégig elkerülték, miközben a helyi társadalmak viselték a vetélkedés költségeit.",
     "A közel-keleti konfliktusok is a hidegháború összefüggésében zajlottak, mert Izrael és arab szomszédai mögött a két szuperhatalom támogatása állt. Az 1973-as háború után az olajválság a nyugati gazdaságokat is megrázta, és a világgazdaság szerkezetét megváltoztatta. A helyi konfliktusok globalizálódása megmutatta, hogy a kétpólusú rend a világ minden térségét érintette."
    ]
   },
   {
    "cim": "A kétpólusú világrend felbomlása",
    "perc": 2,
    "pontok": [
     "A szovjet blokk válsága a gazdasági stagnálásban, a technológiai lemaradásban és a tervgazdaság hatékonysági problémáiban gyökerezett. Mihail Gorbacsov 1985-től peresztrojkával és glasznoszttyal próbálta megreformálni a rendszert, a reformok azonban a pártállami szerkezetet is megingatták. A szovjet beavatkozás fenyegetése csökkent, így a kelet-európai ellenzéki mozgalmak mozgástere megnőtt. A reformok üteme a szovjet vezetésen belül is vitákat váltott ki a változás irányáról.",
     "1989-ben Közép-Kelet-Európában egymás után omlottak össze a kommunista rendszerek, Magyarországon a tárgyalásos átmenet, Lengyelországban a Szolidaritás győzelme, a Német Demokratikus Köztársaságban a berlini fal november 9-i megnyitása jelezte a változást. Romániában a fordulat erőszakkal zajlott, a többi országban nagyrészt békés átmenet történt. Németország 1990-es újraegyesítése a kétpólusú rend európai alapját szüntette meg. A kelet-európai átmenetekben az ellenzéki mozgalmak és a reformkommunisták szerepe egyaránt fontos volt, ezért a változás nem egyetlen tényező eredménye.",
     "A Varsói Szerződés 1991-ben feloszlott, a Szovjetunió pedig 1991 decemberében megszűnt, ezzel a kétpólusú világrend felbomlása teljessé vált. Az Egyesült Államok átmenetileg egyedüli szuperhatalomként maradt, a NATO és az Európai Unió keleti bővítése pedig új biztonsági szerkezetet hozott létre. A felbomlás következményei közé tartoztak a jugoszláv háborúk is, amelyek megmutatták, hogy a bipoláris rend megszűnése nem jelentette a konfliktusok végét.",
     "A felbomlás gazdasági következményei Kelet-Európában súlyosak voltak, mert a piacgazdaságra való áttérés munkanélküliséggel és a termelés visszaesésével járt. A politikai szabadság nyeresége és a gazdasági átmenet költségei együtt alakították a rendszerváltó társadalmak tapasztalatát. A kétpólusú rend felbomlása ezért nem csupán diplomáciai esemény volt, hanem társadalmi átalakulás is.",
     "A felbomlás utáni nemzetközi rend jellemzője az Egyesült Államok vezető szerepe és a globalizáció felgyorsulása lett, a regionális konfliktusok azonban nem szűntek meg. A jugoszláv háborúk és a daytoni megállapodás megmutatták, hogy a bipoláris rend fegyelme nélkül a helyi nacionalizmusok erőszakhoz vezethetnek. A korszak lezárása ezért új biztonsági kérdéseket nyitott meg, amelyek a jelenben is folytatódnak."
    ]
   }
  ],
  "kovetkeztetes": "A kétpólusú világrend négy évtizeden át a nukleáris elrettentés és a szövetségi rendszerek révén megakadályozta a közvetlen nagyhatalmi háborút, miközben a helyi konfliktusok és a szabadságjogok korlátozása súlyos költségekkel járt. A két blokk eltérő társadalmi modelleket képviselt, a gazdasági teljesítmény és a legitimáció különbsége pedig a keleti blokk válságához vezetett. A felbomlás 1989 és 1991 között békés átmeneteket és új konfliktusokat hozott, ezért a stabilitást és annak árát együtt kell mérlegelni. A korszak öröksége a NATO és az európai integráció szerkezetében a jelen nemzetközi viszonyait is befolyásolja.",
  "fogalmak": [
   {
    "fogalom": "hidegháború",
    "magyarazat": "Az Egyesült Államok és a Szovjetunió közötti, közvetlen világháború nélküli politikai, katonai, ideológiai és gazdasági vetélkedés."
   },
   {
    "fogalom": "feltartóztatás",
    "magyarazat": "Az amerikai külpolitika elve, amely a kommunizmus további terjedésének megakadályozására törekedett."
   },
   {
    "fogalom": "Marshall-terv",
    "magyarazat": "Az Egyesült Államok európai újjáépítési segélyprogramja, amely gazdasági és politikai stabilizációt szolgált."
   },
   {
    "fogalom": "vasfüggöny",
    "magyarazat": "A Nyugat- és Kelet-Európát elválasztó politikai, katonai és ideológiai határ képletes elnevezése."
   },
   {
    "fogalom": "vétójog",
    "magyarazat": "A Biztonsági Tanács állandó tagjainak joga, amellyel egy határozat elfogadását megakadályozhatják."
   },
   {
    "fogalom": "kölcsönös elrettentés",
    "magyarazat": "Az a helyzet, amikor a nukleáris pusztítás veszélye mindkét felet visszatartja a közvetlen támadástól."
   },
   {
    "fogalom": "NATO",
    "magyarazat": "Az 1949-ben alakult nyugati katonai szövetség, amelynek vezető hatalma az Egyesült Államok volt."
   },
   {
    "fogalom": "Varsói Szerződés",
    "magyarazat": "Az 1955-ben alakult keleti katonai szövetség, amelyet a Szovjetunió vezetett."
   },
   {
    "fogalom": "tervgazdaság",
    "magyarazat": "Központi tervek alapján irányított gazdaság, amelyben a piac szerepét állami előírások helyettesítik."
   },
   {
    "fogalom": "peresztrojka",
    "magyarazat": "Gorbacsov szovjet reformpolitikája, amely a gazdaság és a társadalom átalakítását célozta."
   }
  ],
  "evszamok": [
   {
    "ev": "1945",
    "esemeny": "Az ENSZ megalapítása és a háború utáni rendezés kezdete."
   },
   {
    "ev": "1947",
    "esemeny": "A Truman-doktrína és a Marshall-terv meghirdetése."
   },
   {
    "ev": "1948–1949",
    "esemeny": "A berlini blokád és a nyugati légi híd."
   },
   {
    "ev": "1949",
    "esemeny": "A NATO megalakulása, az NSZK és az NDK létrejötte."
   },
   {
    "ev": "1950–1953",
    "esemeny": "A koreai háború."
   },
   {
    "ev": "1955",
    "esemeny": "A Varsói Szerződés megkötése."
   },
   {
    "ev": "1956",
    "esemeny": "A szuezi válság és a magyar forradalom leverése."
   },
   {
    "ev": "1962",
    "esemeny": "A kubai rakétaválság."
   },
   {
    "ev": "1968",
    "esemeny": "A prágai tavasz és a Varsói Szerződés beavatkozása."
   },
   {
    "ev": "1975",
    "esemeny": "A helsinki záróokmány aláírása."
   },
   {
    "ev": "1989. november 9.",
    "esemeny": "A berlini fal megnyitása."
   },
   {
    "ev": "1991",
    "esemeny": "A Varsói Szerződés feloszlása és a Szovjetunió megszűnése."
   }
  ],
  "szemelyek": [
   {
    "nev": "Harry S. Truman",
    "szerep": "Amerikai elnök, akinek doktrínája a kommunizmus feltartóztatásának politikáját hirdette meg."
   },
   {
    "nev": "George C. Marshall",
    "szerep": "Amerikai külügyminiszter, az európai újjáépítési program kezdeményezője."
   },
   {
    "nev": "Joszif Visszarionovics Sztálin",
    "szerep": "Szovjet vezető, aki a kelet-európai biztonsági övezet és a szovjet blokk kialakítását irányította."
   },
   {
    "nev": "Winston Churchill",
    "szerep": "Brit politikus, aki 1946-os fultoni beszédében a vasfüggöny képével írta le Európa megosztottságát."
   },
   {
    "nev": "Nyikita Szergejevics Hruscsov",
    "szerep": "Sztálin utódja, aki a békés egymás mellett élés elvét hirdette, miközben fenntartotta a szovjet befolyást."
   },
   {
    "nev": "Mihail Szergejevics Gorbacsov",
    "szerep": "Szovjet vezető, akinek reformjai lehetővé tették a kelet-európai átmeneteket szovjet beavatkozás nélkül."
   }
  ],
  "forrasok": [
   {
    "id": "6864e8a0-9bcd-5d1e-ad18-bec950155e9c",
    "cim": "Truman-doktrína (1947)",
    "kerdesek": [
     "Milyen politikai helyzetben és milyen közönséghez szólva hangzott el a nyilatkozat, és hogyan befolyásolja ez a szándékát?",
     "Mely megfogalmazások mutatják a szabadság védelmének igényét, és melyek szolgálnak egyben amerikai hatalmi érdekeket?",
     "Hogyan vethető össze a doktrína a Marshall-terv gazdasági eszközeivel és a szovjet blokk kialakulásáról szóló forrásokkal?"
    ]
   },
   {
    "id": "63e8fc44-7b15-543d-acae-02bb96a7d795",
    "cim": "Az ENSZ Alapokmánya (1945, részletek)",
    "kerdesek": [
     "Milyen politikai szándék áll az Alapokmány céljai mögött, és hogyan tükrözi ez a második világháború tapasztalatait?",
     "Miért került be a vétójog az intézményrendszerbe, és milyen ellentmondást teremt a szuverén egyenlőség elvével?",
     "Mennyire írja le hitelesen az Alapokmány a tényleges nemzetközi rendet, ha összevetjük a hidegháborús válságok gyakorlatával?"
    ]
   },
   {
    "id": "9913bef8-a71f-5188-b02b-01afcc2ed6ae",
    "cim": "A berlini fal megnyitása (1989) és a daytoni megállapodás (1995)",
    "kerdesek": [
     "Milyen politikai szándékok és véletlen események vezettek a berlini fal megnyitásához, és hogyan befolyásolja ez a források értelmezését?",
     "Hogyan vethető össze a békés közép-európai átmenet a daytoni megállapodáshoz vezető jugoszláv háborúval az erőszak és a tárgyalás szempontjából?",
     "Milyen forráskritikai kérdéseket vet fel a fal megnyitásáról szóló korabeli tudósítások és a későbbi visszaemlékezések eltérése?"
    ]
   }
  ],
  "ervek": [
   "Az ENSZ létrehozása a szabályalapú nemzetközi rend igényét mutatta, de a vétójog a nagyhatalmi realitásokat is intézményesítette.",
   "A feltartóztatás egyszerre volt ideológiai önvédelem és hatalmi eszköz, ezért nem értelmezhető kizárólag erkölcsi vagy kizárólag önös indítékkal.",
   "A nukleáris elrettentés csökkentette a világháború esélyét, ám a helyi háborúk és a belső elnyomás költségeit nem szüntette meg.",
   "A két tábor összehasonlításánál a szabadságjogok, a gazdasági teljesítmény és a biztonsági kényszerek együttes mérlegelése ad árnyalt képet.",
   "A felbomlás oka nem egyetlen személy döntése volt, a szovjet gazdasági válság, Gorbacsov reformjai és a kelet-európai ellenzék tevékenysége együtt hatott."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miért nem működött a háború utáni együttműködés tartósan?",
    "valaszvazlat": "Az eltérő biztonsági igények és társadalmi modellek, a német kérdés megoldatlansága, a szovjet övezet kialakítása és az amerikai feltartóztatás kölcsönösen erősítették a bizalmatlanságot. Az ENSZ keretei sem tudták feloldani a nagyhatalmi ellentéteket."
   },
   {
    "kerdes": "Hogyan mutatja a koreai háború a hidegháború logikáját?",
    "valaszvazlat": "A helyi konfliktus nagyhatalmi erőpróbává vált, de a felek a közvetlen amerikai és szovjet háborút elkerülve korlátozott háborút vívtak. A fegyverszünet a megosztottságot rögzítette, ezért a konfliktus a kétpólusú rend működését is megmutatta."
   },
   {
    "kerdes": "Milyen szerepe volt az ENSZ-nek a kétpólusú rendben?",
    "valaszvazlat": "Az ENSZ fórumot és jogi keretet adott, békefenntartásban és válságkezelésben korlátozottan hatott. A vétójog miatt azonban a nagyhatalmi érdekeknek nem tudott fölébe kerekedni, ezért a szervezet ereje korlátozott maradt."
   },
   {
    "kerdes": "Miért tekinthető a kubai rakétaválság fordulópontnak?",
    "valaszvazlat": "A válság megmutatta, hogy a nukleáris szembenállás a közvetlen háború szélére sodorhatja a feleket. A tárgyalásos rendezés után a fegyverzetkorlátozás és a közvetlen kapcsolat kiépítése került előtérbe."
   },
   {
    "kerdes": "Hogyan omlott össze a kétpólusú világrend?",
    "valaszvazlat": "A szovjet gazdasági válság és Gorbacsov reformjai megingatták a pártállami rendszert, a kelet-európai ellenzék pedig 1989-ben békés átmeneteket ért el. A berlini fal megnyitása, a német újraegyesítés és a Szovjetunió 1991-es megszűnése zárta le a folyamatot."
   }
  ],
  "hibak": [
   "A hidegháborút háborúnak nevezni, holott éppen a közvetlen nagyhatalmi világháború elmaradása volt a sajátossága.",
   "Az ENSZ-t mindenható béketeremtőnek vagy teljesen hatástalannak beállítani a vétójog és a tényleges válságkezelő szerep említése nélkül.",
   "A Marshall-tervet tisztán önzetlen segélyként értelmezni a politikai és gazdasági érdekek említése nélkül.",
   "A szovjet blokkot egységes és konfliktusmentes tömbként leírni, holott belső feszültségei 1956-ban és 1968-ban is megmutatkoztak.",
   "A felbomlást kizárólag Gorbacsov személyével magyarázni a gazdasági válság és a kelet-európai ellenzék említése nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés megfogalmazása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 13,
    "leiras": "A kialakulás, a jellemzők, a két blokk berendezkedése, a konfliktusok és a felbomlás kifejtve, a bontás minden szempontjára kitérve."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 3,
    "leiras": "A Truman-doktrína, az ENSZ Alapokmánya és a berlini fal megnyitásáról szóló forrás értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő okok és következmények összefoglalása, az értékelés lezárása."
   }
  ]
 },
 {
  "id": "emelt-2027-30",
  "sorszam": 30,
  "egyseg": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakor": "VI. Nemzetközi konfliktusok és együttműködés",
  "temakorKod": 6,
  "cim": "Az 1956-os forradalom és szabadságharc",
  "bontas": [
   "A Rákosi-diktatúra válsága és a forradalom előzményei",
   "A forradalom kitörése és követelései",
   "A forradalom menete és a kormánypolitika változásai",
   "A szabadságharc és a szovjet beavatkozás",
   "A megtorlás és a forradalom emlékezete"
  ],
  "feldolgozasiSzempontok": [
   "Mutassa be a Rákosi-rendszer válságát a terror, a gazdasági torzulás és a nemzeti függetlenség hiányának összefüggésében.",
   "Értékelje a forradalom kitörését a reformkommunista viták, a diákság és a társadalmi elégedetlenség szerepével együtt.",
   "Kövesse végig a kormánypolitika változásait Nagy Imre első kormányától a többpártrendszer és a semlegesség bejelentéséig.",
   "Értékelje a szabadságharcot és a szovjet beavatkozást a nemzetközi helyzet, különösen a szuezi válság összefüggésében.",
   "Mutassa be a megtorlás mértékét és a forradalom emlékezetének változását a hivatalos és a társadalmi emlékezet különbségével."
  ],
  "reqs": [
   "6.3",
   "6.4"
  ],
  "leckek": [
   "6.3.1 Az 50-es évek jellemzői, a rendszer működése a Rákosi-korszakban. Életmód és mindennapok",
   "6.4.1 Az 1956-os forradalom kitörésének okai és főbb eseményei",
   "6.4.2 A megtorlás megnyilvánulási formái és áldozatai"
  ],
  "bevezetes": "Az 1956-os forradalom és szabadságharc a Rákosi-diktatúra válságából nőtt ki, és egyszerre volt demokratikus forradalom, valamint nemzeti szabadságharc. A tétel központi kérdése az, hogy a társadalom széles rétegei miért fordultak szembe a pártállammal, és a forradalom céljai hogyan változtak a fegyveres harc és a szovjet beavatkozás hatására. A felelet a diktatúra válságától a kitörésen és a kormánypolitika változásain át a szabadságharcig, majd a megtorlás és az emlékezet értékeléséig vezet. A felelet során a forradalom céljainak változását is követjük, mert a követelések október 23-a és november 1-je között a rendszeren belüli reformtól a semlegességig szélesedtek. A forrásértelmezésben a 16 pont és az 1949-es alkotmány összevetése mutatja meg legvilágosabban a forradalom és a pártállam ellentétét.",
  "targyalas": [
   {
    "cim": "A Rákosi-diktatúra válsága és a forradalom előzményei",
    "perc": 3,
    "pontok": [
     "Az 1948-as fordulat éve után a Magyar Dolgozók Pártja egyeduralma, az államosítás és az 1949-es alkotmány szovjet típusú pártállamot hozott létre. Az ÁVH, a koncepciós perek, az internálások és a kitelepítések a félelem eszközével tartották fenn a rendet, Rajk László 1949-es pere és kivégzése a rendszer belső terrorját mutatta. Az egyházüldözés és Mindszenty József bebörtönzése a társadalom jelentős részét fordította szembe a rendszerrel. A pártállam a társadalmi szervezeteket is irányította, ezért az önálló közösségi élet lehetőségei megszűntek.",
     "A tervgazdaság a nehézipar erőltetett fejlesztésére összpontosított, miközben a mezőgazdaság kollektivizálása és a beszolgáltatás súlyos ellátási gondokat okozott. A propaganda a szocialista jövő ígéretével igyekezett legitimálni a rendszert, a valóságban azonban hiány, alacsony életszínvonal és a szabadságjogok elnyomása jellemezte a mindennapokat. A nemzeti függetlenség hiánya, a szovjet csapatok jelenléte és a Rákosi személyi kultusza együtt mélyítette a válságot.",
     "Sztálin 1953-as halála után Nagy Imre kormánya enyhítési kísérletet tett, a reformok azonban Rákosi visszatérése után elakadtak. Az SZKP 1956-os XX. kongresszusán Hruscsov titkos beszéde bírálta a személyi kultuszt, és Magyarországon is megnyitotta a vitát a rendszer bűneiről. A Petőfi Kör vitái, az írók és az egyetemisták követelései, valamint Rajk László október 6-i újratemetése a társadalmi elégedetlenség nyilvános formáivá váltak. A Petőfi Kör vitái a sajtóban is megjelentek, ezért a reformgondolatok szélesebb közönséghez jutottak el.",
     "A Rákosi-rendszer társadalmi hatásai közé tartozott a vallásgyakorlás korlátozása és az egyházak állami ellenőrzése, ami a hívő társadalom jelentős részét érintette. Az iskolai nevelésben az ideológiai oktatás és a mozgalmi szervezetek a fiatalok életét is áthatották, ezért az elégedetlenség a diákság körében is erős volt. A rendszer a mindennapi élet minden területére kiterjesztette ellenőrzését, ezért a forradalom követelései a szabadság helyreállítására irányultak.",
     "A gazdasági torzulás a parasztságot különösen sújtotta, mert a beszolgáltatás és a kollektivizálás a gazdák megélhetését veszélyeztette. A kuláknak minősített gazdák üldözése és a téeszesítés erőltetése a falusi társadalom ellenállását váltotta ki. A forradalom alatt a téeszek egy része felbomlott, a parasztság pedig a magántulajdon visszaállítását követelte, ezért a társadalmi bázis a falvakra is kiterjedt."
    ]
   },
   {
    "cim": "A forradalom kitörése és követelései",
    "perc": 2,
    "pontok": [
     "A lengyelországi események, a poznańi felkelés és Gomułka hatalomra kerülése 1956 októberében bátorítást adott a magyar társadalomnak. Október 23-án a budapesti egyetemisták tüntetést szerveztek, követeléseiket a 16 pontban fogalmazták meg, amely a szovjet csapatok kivonását, a szabad választásokat, a sajtószabadságot és a politikai foglyok szabadon bocsátását tartalmazta. A tüntetés a Bem-szobortól a Parlamenthez vonult, a tömeg pedig százezresre nőtt, mert a követelések a társadalom széles rétegeinek igényét fejezték ki. A tüntetés békés jellege a fegyveres összecsapás előtt a követelések társadalmi támogatottságát mutatta.",
     "Gerő Ernő esti rádióbeszéde, amely a tüntetőket ellenséges elemeknek nevezte, tovább szította a feszültséget, a Magyar Rádió épületénél pedig fegyveres összecsapás alakult ki. A felkelők fegyvereket szereztek, a Sztálin-szobrot ledöntötték, a forradalom pedig fegyveres felkeléssé vált. A kitörés nem egyetlen szervezet terve volt, hanem a társadalmi elégedetlenség, a reformkommunista viták és az aznapi események együttes következménye.",
     "A követelések egyszerre fogalmazták meg a demokratikus átalakulás, a nemzeti függetlenség és a társadalmi igazságosság igényét. A diákság, a munkások, az értelmiség és a parasztság is csatlakozott, ezért a forradalom társadalmi bázisa széles volt. A program nem volt egységes, mert a szocialista demokrácia hívei és a többpárti polgári rendet követelők egyaránt jelen voltak, a közös nevezőt a diktatúra elutasítása és a szovjet függés megszüntetése jelentette.",
     "A forradalom kitörésében az egyetemi ifjúság szerepe kiemelkedő volt, mert a MEFESZ megalakulása és a 16 pont megfogalmazása a diákság szervezett fellépését mutatta. A műszaki egyetemisták gyűlése október 22-én fogalmazta meg követeléseit, a másnapi tüntetés pedig a város lakosságának csatlakozásával nőtt tömegmozgalommá. A diákság szerepe megmutatta, hogy a fiatal értelmiség a rendszer válságának felismerésében élen járt.",
     "A forradalom híre vidéken is gyorsan terjedt, Debrecenben, Miskolcon és más városokban is tüntetések és fegyveres összecsapások történtek. A vidéki forradalmi bizottságok a helyi hatalmat vették át, a rendőrség és a honvédség egy része a felkelőkhöz csatlakozott. A forradalom országos jellege megmutatta, hogy az elégedetlenség nem csupán budapesti jelenség volt, hanem a társadalom egészét érintette."
    ]
   },
   {
    "cim": "A forradalom menete és a kormánypolitika változásai",
    "perc": 3,
    "pontok": [
     "Nagy Imrét október 24-én miniszterelnöknek nevezték ki, első nyilatkozata azonban a felkelést még elítélte, és a szovjet csapatok bevonulását nem akadályozta meg. A kormánypolitika a forradalmi nyomás hatására változott, október 28-án Nagy Imre tűzszünetet hirdetett, a felkelést nemzeti demokratikus mozgalomnak ismerte el, és az ÁVH feloszlatását ígérte. Október 30-án bejelentette a többpártrendszer visszaállítását, a koalíciós kormány megalakulását és a politikai foglyok szabadon bocsátását, Mindszenty József is kiszabadult. A kormány változásai a rádióban elhangzott nyilatkozatokban is követhetők, ezért a források a döntések sorrendjét is rögzítik.",
     "A forradalmi tanácsok, a munkástanácsok és a nemzetőrség a helyi önigazgatás és a rend fenntartásának kísérletei voltak az ország egész területén. A munkástanácsok a gyárak irányítását követelték, a forradalmi bizottságok a helyi közigazgatást szervezték, a nemzetőrség pedig a fegyveres felkelők egy részét fogta össze. Ezek a szervezetek megmutatták, hogy a forradalom nem csupán utcai harc volt, hanem a társadalom önigazgatási kísérlete is. A munkástanácsok követelései között a bérek emelése és a gyárak önigazgatása is szerepelt, ezért a forradalom társadalmi programja is kirajzolódott.",
     "November 1-jén Nagy Imre bejelentette Magyarország semlegességét és a Varsói Szerződésből való kilépést, miután hírt kapott a szovjet csapatok újabb bevonulásáról. A döntés a forradalom nemzeti jellegét erősítette, és a nemzetközi jogra hivatkozva kérte az ENSZ segítségét. A szovjet vezetés azonban a befolyási övezet megtartását és a Varsói Szerződés egységét védte, ezért a tárgyalások látszata mellett a katonai beavatkozást készítette elő.",
     "A kormánypolitika változásában a rádió és a sajtó szerepe is fontos volt, mert a szabad sajtó megjelenése a forradalom vívmányai közé tartozott. Az újságok és a röplapok a követeléseket terjesztették, a Szabad Kossuth Rádió pedig a forradalom hangjává vált. A tájékoztatás szabadsága megmutatta, hogy a társadalom a pártállami cenzúra megszüntetését a demokratikus átalakulás feltételének tekintette.",
     "A forradalmi kormány külpolitikai lépései a semlegesség bejelentésével a nemzetközi jogra támaszkodtak, Nagy Imre az ENSZ főtitkárához fordult segítségért. A kormány a Varsói Szerződésből való kilépést a szovjet csapatok bevonulásával indokolta, és a nagyhatalmak garanciáját kérte. A lépés a forradalom nemzeti jellegét erősítette, a szovjet vezetés azonban a kilépést a blokk egysége elleni lépésnek tekintette."
    ]
   },
   {
    "cim": "A szabadságharc és a szovjet beavatkozás",
    "perc": 2,
    "pontok": [
     "November 4-én hajnalban a szovjet hadsereg a Forgószél hadművelet keretében nagyszabású támadást indított Budapest és az ország fontos pontjai ellen. A fegyveres ellenállás a Corvin közben, a Széna téren és más helyszíneken napokig tartott, a felkelők azonban a páncélos túlerővel szemben nem tudtak győzni. Nagy Imre a jugoszláv követségre menekült, Kádár János pedig szovjet támogatással alakított kormányt Szolnokon, amely a forradalmat ellenforradalomnak minősítette. A szovjet támadás híre a forradalmi kormány utolsó rádióüzenetében is megjelent, amely a világ segítségét kérte.",
     "A nemzetközi helyzet a beavatkozást kedvezően befolyásolta Moszkva számára, mert a szuezi válság lekötötte a nyugati hatalmak figyelmét, és a világháború veszélye miatt egyik nyugati ország sem avatkozott be katonailag. Az ENSZ közgyűlése elítélte a szovjet beavatkozást, de a határozatnak nem volt katonai következménye. A nyugati rádióadások biztatása és a tényleges segítség elmaradása a magyar társadalomban csalódást keltett, a menekültek hulláma pedig megindult Ausztria felé.",
     "A szabadságharc leverése után a munkástanácsok sztrájkkal próbálták folytatni az ellenállást, a Kádár-kormány azonban letartóztatásokkal és a tanácsok feloszlatásával törte meg a mozgalmat. Mintegy kétszázezer ember menekült el az országból, köztük sok fiatal és értelmiségi, a menekültek befogadása a nyugati országokban a forradalom nemzetközi visszhangját mutatta. A harcok áldozatainak száma több ezerre tehető, a pontos szám a források eltérése miatt óvatosan kezelendő.",
     "A szabadságharc fegyveres ellenállása a fővárosban a legerősebb volt, a Corvin köz és a Baross tér környéki csoportok a szovjet páncélosok ellen harcoltak. A felkelők között fiatalok, munkások és katonák egyaránt voltak, fegyverzetük azonban a szovjet hadseregéhez képest elégtelen volt. A harcok áldozatai között sok civil is volt, a város épületei súlyos károkat szenvedtek, a pusztítás a szabadságharc árát mutatta.",
     "A szovjet beavatkozás katonai előkészítése a tárgyalásokkal párhuzamosan zajlott, Maléter Pál honvédelmi minisztert a tárgyalások során tartóztatták le. A beavatkozás megmutatta, hogy Moszkva a diplomáciai látszat fenntartása mellett a katonai megoldást választotta. A magyar kormány tárgyalási készsége ezért nem tudta megakadályozni a támadást, a nemzetközi garanciák hiánya pedig a semlegesség védelmét is lehetetlenné tette."
    ]
   },
   {
    "cim": "A megtorlás és a forradalom emlékezete",
    "perc": 2,
    "pontok": [
     "A megtorlás során több száz embert végeztek ki, ezreket börtönöztek be, és tízezreket érintett a munkahelyi vagy tanulmányi hátrány. Nagy Imrét és társait 1958-ban titkos perben halálra ítélték és kivégezték, Maléter Pál honvédelmi miniszter is az áldozatok között volt. A perek és kivégzések évekig folytatódtak, ezért a megtorlás nem azonosítható a harcok lezárásával, a rendszer bosszúja hosszú ideig tartott. A kivégzettek között fiatal felkelők és a forradalmi kormány tagjai egyaránt voltak, ezért a megtorlás a társadalom széles rétegeit érintette.",
     "A hivatalos emlékezet évtizedekig ellenforradalomról beszélt, miközben a társadalmi emlékezet a forradalom és szabadságharc értelmezését őrizte a családokban és a közösségekben. 1956 tapasztalata a későbbi Kádár-rendszer óvatosabb, életszínvonalra építő politikáját is befolyásolta, mert a hatalom a társadalmi béke megvásárlásával próbálta elkerülni az újabb felkelést. Nagy Imre és társai 1989. június 16-i újratemetése a rendszerváltoztatás jelképévé vált, és a forradalom értékelése a demokratikus rend legitimációjának részévé vált.",
     "A megtorlás társadalmi hatásai közé tartozott a munkahelyi elbocsátások és a továbbtanulás megakadályozása, amelyek a résztvevők családjait is érintették. A forradalom résztvevői évtizedekig hátrányt szenvedtek, a hallgatás pedig a családi emlékezetre korlátozta a történetek megőrzését. A megtorlás hosszú távú hatása a társadalom politikai passzivitásában is megjelent, amit a Kádár-rendszer a fogyasztás növelésével próbált ellensúlyozni.",
     "Az emlékezet változásában a rendszerváltoztatás hozott fordulatot, mert Nagy Imre újratemetése 1989-ben a forradalom nyilvános rehabilitálását jelentette. Az 1956-os forradalom október 23-a nemzeti ünneppé vált, a történészek kutatásai pedig a forradalom céljait és áldozatait pontosabban tárták fel. Az emlékezet feldolgozása azonban továbbra is vitákat vált ki a forradalom jellegéről és a résztvevők szerepéről, ezért a tényekre támaszkodó értékelés ma is fontos feladat.",
     "Az 1956-os forradalom nemzetközi emlékezete is jelentős, mert a magyar események a hidegháború korszakában a szabadságért folytatott küzdelem jelképévé váltak. A menekültek befogadása és a nyugati sajtó tudósításai a forradalom ügyét a világ közvéleménye elé vitték. A forradalom emlékezete ezért a magyar nemzeti emlékezet mellett az európai szabadságküzdelmek történetében is helyet kap."
    ]
   }
  ],
  "kovetkeztetes": "Az 1956-os forradalom a Rákosi-diktatúra terrorja, gazdasági torzulása és a nemzeti függetlenség hiánya ellen irányult, ezért egyszerre volt demokratikus forradalom és nemzeti szabadságharc. A társadalom széles rétegeinek részvétele és az önigazgatási kísérletek a forradalom erejét mutatták, a szovjet beavatkozás azonban legyőzhetetlenné tette a fegyveres ellenállást. A megtorlás a rendszer legitimációját hosszú távon gyengítette, 1956 emlékezete pedig a rendszerváltoztatásban vált a demokratikus rend alapjává. A forradalom tanulsága az, hogy a szabadság és a nemzeti függetlenség igénye együtt adta az események erejét és emlékezetét.",
  "fogalmak": [
   {
    "fogalom": "pártállam",
    "magyarazat": "Olyan rendszer, amelyben egyetlen párt uralja az államot, a gazdaságot és a társadalmi életet."
   },
   {
    "fogalom": "koncepciós per",
    "magyarazat": "Előre megtervezett, koholt vádakra épülő politikai per, amelynek ítélete a hatalom szándékát szolgálja."
   },
   {
    "fogalom": "ÁVH",
    "magyarazat": "Az Államvédelmi Hatóság, a pártállam politikai rendőrsége, amely a terror és a megfigyelés eszköze volt."
   },
   {
    "fogalom": "tervgazdaság",
    "magyarazat": "Központi tervek alapján irányított gazdaság, amelyben a piac szerepét állami előírások helyettesítik."
   },
   {
    "fogalom": "kollektivizálás",
    "magyarazat": "A magántulajdonú földbirtokok kényszerű közös tulajdonba vétele termelőszövetkezetek létrehozásával."
   },
   {
    "fogalom": "személyi kultusz",
    "magyarazat": "A vezető tévedhetetlennek és mindenhatónak való beállítása, amely a kritika elfojtását szolgálja."
   },
   {
    "fogalom": "16 pont",
    "magyarazat": "A budapesti egyetemisták követelései 1956 októberében, amelyek a demokratikus átalakulást és a nemzeti függetlenséget fogalmazták meg."
   },
   {
    "fogalom": "munkástanács",
    "magyarazat": "A dolgozók által választott testület, amely 1956-ban a munkahelyi és helyi önigazgatás szerveként működött."
   },
   {
    "fogalom": "semlegesség",
    "magyarazat": "Az állam katonai tömböktől való távolmaradása, amelyet Nagy Imre 1956. november 1-jén jelentett be."
   },
   {
    "fogalom": "megtorlás",
    "magyarazat": "A forradalom leverése utáni állami erőszak, a perek, kivégzések és bebörtönzések rendszere."
   }
  ],
  "evszamok": [
   {
    "ev": "1948",
    "esemeny": "A fordulat éve, a kommunista hatalomátvétel megszilárdulása."
   },
   {
    "ev": "1949",
    "esemeny": "Az új alkotmány elfogadása és Rajk László koncepciós pere."
   },
   {
    "ev": "1953",
    "esemeny": "Sztálin halála és Nagy Imre első kormányának reformkísérlete."
   },
   {
    "ev": "1956. február",
    "esemeny": "Az SZKP XX. kongresszusa és a személyi kultusz bírálata."
   },
   {
    "ev": "1956. október 6.",
    "esemeny": "Rajk László és társai újratemetése."
   },
   {
    "ev": "1956. október 23.",
    "esemeny": "A forradalom kitörése Budapesten."
   },
   {
    "ev": "1956. október 30.",
    "esemeny": "A többpártrendszer visszaállításának bejelentése."
   },
   {
    "ev": "1956. november 1.",
    "esemeny": "A semlegesség és a Varsói Szerződésből való kilépés bejelentése."
   },
   {
    "ev": "1956. november 4.",
    "esemeny": "A szovjet támadás és a forradalom leverésének kezdete."
   },
   {
    "ev": "1958. június 16.",
    "esemeny": "Nagy Imre és társai kivégzése."
   },
   {
    "ev": "1989. június 16.",
    "esemeny": "Nagy Imre és társai újratemetése."
   }
  ],
  "szemelyek": [
   {
    "nev": "Rákosi Mátyás",
    "szerep": "A Magyar Dolgozók Pártja vezetője, a szovjet típusú diktatúra kiépítésének irányítója."
   },
   {
    "nev": "Nagy Imre",
    "szerep": "Reformkommunista miniszterelnök, aki 1956-ban a többpártrendszer és a semlegesség mellett állt ki, majd kivégezték."
   },
   {
    "nev": "Rajk László",
    "szerep": "Külügyminiszter, koncepciós per áldozata, akinek újratemetése 1956-ban a rendszer válságának jelképévé vált."
   },
   {
    "nev": "Kádár János",
    "szerep": "Szovjet támogatással hatalomra került vezető, aki a megtorlást irányította, majd a későbbi konszolidációt vezette."
   },
   {
    "nev": "Maléter Pál",
    "szerep": "Honvédelmi miniszter a forradalmi kormányban, akit Nagy Imrével együtt végeztek ki."
   },
   {
    "nev": "Mindszenty József",
    "szerep": "Bíboros hercegprímás, aki a forradalom alatt szabadult ki a börtönből, és a nemzeti ellenállás jelképe volt."
   },
   {
    "nev": "Gerő Ernő",
    "szerep": "Pártvezető, akinek október 23-i rádióbeszéde tovább szította a feszültséget."
   }
  ],
  "forrasok": [
   {
    "id": "8797d645-eb01-5a2a-9763-dc66046133e0",
    "cim": "Az 1949-es alkotmány és az 1956-os 16 pont",
    "kerdesek": [
     "Kik a szerzők és milyen politikai szándékkal született a két szöveg, és ez hogyan magyarázza a szabadságjogok eltérő kezelését?",
     "Mely pontokban ütközik a 16 pont követelése az 1949-es alkotmány rendjével, és mit árul el ez a forradalom céljairól?",
     "Mennyire hitelesek a szövegek a tényleges hatalomgyakorlás leírására, ha összevetjük őket a perek és a visszaemlékezések tanúságával?"
    ]
   },
   {
    "id": "63e8fc44-7b15-543d-acae-02bb96a7d795",
    "cim": "Az ENSZ Alapokmánya (1945, részletek)",
    "kerdesek": [
     "Milyen elvekre hivatkozhatott Magyarország semlegességének bejelentésekor az Alapokmány alapján?",
     "Miért nem tudta az ENSZ megakadályozni a szovjet beavatkozást a vétójog és a nagyhatalmi érdekek miatt?",
     "Hogyan vethető össze az Alapokmány önrendelkezési elve a magyar forradalom követeléseivel?"
    ]
   },
   {
    "id": "6da0412a-dcf2-56a1-ae69-dac9e8766bed",
    "cim": "A kádári alku, a lakiteleki nyilatkozat (1987) és az 1989-es alkotmánymódosítás",
    "kerdesek": [
     "Hogyan kapcsolódik a kádári alku politikája az 1956-os forradalom tapasztalatához?",
     "Milyen szerepet játszott 1956 emlékezete a lakiteleki nyilatkozat és a rendszerváltoztatás legitimációjában?",
     "Hogyan változott a forradalom hivatalos megítélése az 1989-es alkotmánymódosítás időszakában?"
    ]
   }
  ],
  "ervek": [
   "A Rákosi-rendszer válsága nem egyetlen okra vezethető vissza, a terror, a gazdasági torzulás, a nemzeti függetlenség hiánya és a szovjet politika változása együtt hatott.",
   "Az 1956-os események egyszerre voltak demokratikus forradalom és nemzeti szabadságharc, ezért egyik minősítés önmagában nem meríti ki a jelenséget.",
   "A forradalom társadalmi bázisa széles volt, de politikai programja nem volt egységes, ami a többpártrendszer és a semlegesség kérdésében is megmutatkozott.",
   "A szovjet beavatkozás nemzetközi összefüggésében a szuezi válság és a világháború veszélye is szerepet játszott a nyugati be nem avatkozásban.",
   "A megtorlás mértéke és Nagy Imre kivégzése a későbbi rendszer legitimációját hosszú távon gyengítette, még ha rövid távon rendet is teremtett."
  ],
  "vizsgaztatoiKerdesek": [
   {
    "kerdes": "Miben különbözött Nagy Imre 1953-as és 1956-os szerepe?",
    "valaszvazlat": "1953-ban a rendszeren belüli enyhítést kísérlet meg, 1956-ban a forradalmi nyomás hatására a többpártrendszer és a semlegesség irányába lépett. Szerepe a folyamat során változott, nem előre elkészített tervet hajtott végre."
   },
   {
    "kerdes": "Miért vált Rajk újratemetése politikai eseménnyé?",
    "valaszvazlat": "A koncepciós per áldozatának nyilvános rehabilitálása a rendszer bűneinek beismerését jelentette, és tömegdemonstrációvá vált. Az újratemetés a társadalmi elégedetlenség nyilvános formája lett, és a forradalom előzményei közé tartozott."
   },
   {
    "kerdes": "Hogyan értékelhető a szovjet beavatkozás nemzetközi összefüggésben?",
    "valaszvazlat": "Moszkva a befolyási övezet megtartását és a Varsói Szerződés egységét védte, miközben a nyugati hatalmak a szuezi válság és a világháború veszélye miatt nem avatkoztak be katonailag. Az ENSZ elítélte a beavatkozást, de katonai következménye nem lett."
   },
   {
    "kerdes": "Miért nevezhető 1956 forradalomnak és szabadságharcnak is?",
    "valaszvazlat": "A forradalom a diktatúra megdöntésére és demokratikus átalakulásra irányult, a szabadságharc pedig a szovjet beavatkozással szemben a nemzeti függetlenséget védte. A két jelleg együtt adja az események értelmezését, ezért a hivatalos cím is mindkettőt tartalmazza."
   },
   {
    "kerdes": "Hogyan befolyásolta 1956 emlékezete a Kádár-rendszert?",
    "valaszvazlat": "A Kádár-rendszer a megtorlás után az életszínvonal növelésével és a társadalmi béke megvásárlásával próbálta elkerülni az újabb felkelést. A hivatalos ellenforradalom-értelmezés és a társadalmi emlékezet különbsége azonban végig fennmaradt."
   }
  ],
  "hibak": [
   "Az 1956-os forradalmat kizárólag spontán tömeglázadásnak nevezni a reformkommunista viták és a szervezett tanácsok említése nélkül.",
   "A Rákosi-rendszert pusztán Rákosi személyével magyarázni, holott a szovjet modell és az intézményrendszer is meghatározó volt.",
   "Nagy Imrét a forradalom kitörése előtt készült terv szerzőjének beállítani, holott szerepe a folyamat során változott.",
   "A megtorlást a harcok lezárásával azonosítani, holott a perek és kivégzések évekig folytatódtak.",
   "A nyugati segítség elmaradását árulásként bemutatni a szuezi válság és a világháború veszélyének említése nélkül."
  ],
  "idobeosztas": [
   {
    "szakasz": "Bevezetés és tételértelmezés",
    "perc": 2,
    "leiras": "A tétel értelmezése, a fő kérdés megfogalmazása és a felelet ívének bejelentése."
   },
   {
    "szakasz": "Fő szempontok kifejtése",
    "perc": 12,
    "leiras": "A Rákosi-rendszer válsága, a kitörés és a követelések, a kormánypolitika változásai, a szabadságharc és a beavatkozás, végül a megtorlás és az emlékezet kifejtve."
   },
   {
    "szakasz": "Forrásértelmezés",
    "perc": 4,
    "leiras": "A 16 pont és az 1949-es alkotmány összevetése, valamint az ENSZ elveinek és a kádári alku forrásának értelmezése."
   },
   {
    "szakasz": "Következtetés",
    "perc": 2,
    "leiras": "A fő okok és következmények összefoglalása, az értékelés lezárása."
   }
  ]
 }
];
