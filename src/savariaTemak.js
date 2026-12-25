// Savaria országos történelemverseny (XXVIII., 2026/2027, 9–10. évfolyam): témakörök fordulónként és kategóriánként,
// a hivatalos kiírás szerint (ELTE SRPSZKK, srpszkk.hu, 2026. szeptember 3.). Minden témához a KorTér leckéi tartoznak
// a tankönyvi sorszámukkal (nums): ezekből jön a lecke, a Cornell-jegyzet és az atlasztérkép.
export const KIIRAS = 'https://www.srpszkk.hu/szakmai-szolgaltatasok/tanulmanyi-versenyek/orszagos-savaria-tortenelem-verseny/versenykiiras-a-2026-2027-tanev-savaria-orszagos-tortenelem-tanulmanyi-versenye-a-9-10-evfolyam-szamara';
const NKP9 = 'https://www.nkp.hu/tankonyv/tortenelem_9_nat2020/';
const NKP10 = 'https://www.nkp.hu/tankonyv/tortenelem_10_nat2020/';
const ATLASZ = ['Pálinkás Mihály (szerk.): Történelmi atlasz középiskolásoknak, OH, 2022 – a témakörökhöz kapcsolódó részek'];

export const UTEM = [
  ['December 26-28.', 'Kategória szerinti alaptémák és atlaszgyakorlás. Minden nap egy nagy téma, este fogalom és évszám felidézés.'],
  ['December 29-31.', 'Szakirodalmi szövegek forráselemzéssel. Hammu-rápi és Athén az I. kategóriában, Szulimán a II. kategóriában.'],
  ['Január 2-4.', 'Vegyes gyakorló feladatok feladattípusonként, időre, javítással és hibajegyzettel.'],
  ['Január 5.', '120 perces próbafeladatlap időre, versenyhelyzetben, atlasz nélkül a megoldás alatt.'],
  ['Január 6.', 'Javítás, hibák ismétlése, fogalom, évszám és topográfia áttekintése.'],
  ['Január 7.', 'Verseny 14:00-kor. Reggel csak vázlat és kulcsfogalmak, új anyag már nem.'],
];

const KAT1 = {
  '1': {
    cim: 'I. kategória, 9. évfolyam',
    alcim: 'Az ókor Kr.e. 3000-től Kr.u. 476-ig, Hammu-rápi törvényeivel és Németh György Athén írásával.',
    leckek: [
      { cim: 'Ókori Kelet és Hammu-rápi', nums: ['1.1.1'], szoveg: 'Mezopotámiában a folyók menti öntözéses földművelés városállamokat, majd birodalmakat hozott létre. Az írás, a törvény és az adózás az állam működését szolgálta. Hammu-rápi törvényei az óbabiloni társadalom rendjét mutatják, a büntetés a társadalmi helyzettől is függött, a megtorlás elve több cikkelyben megjelenik.', fogalom: ['városállam', 'öntözéses földművelés', 'törvénykönyv', 'társadalmi réteg'], evszam: ['Kr.e. 18. század, Hammu-rápi uralkodása'], topo: 'Atlaszfeladat: keresd meg a Tigris és az Eufrátesz folyót, Babilont és Mezopotámiát, majd mondd el, miért a folyók mellé települtek a városok.', forras: 'Forráskérdés: Hammu-rápi törvénycikkében ki védi a gyengébbet, és hol látszik a társadalmi különbség a büntetésben?', kerdes: 'Miért kellett írott törvény egy nagy birodalomban?', valasz: 'Az írott törvény egységes rendet adott, a király hatalmát is erősítette, és a viták eldöntését kiszámíthatóbbá tette.' },
      { cim: 'Hellász és Athén', nums: ['1.2.1', '1.4.1', '1.4.2'], szoveg: 'A görög polisz önálló városállam volt saját törvényekkel és hadsereggel. Athénban a demokrácia a polgárok részvételére épült, de a nők, a rabszolgák és a betelepültek nem voltak teljes jogú polgárok. A népgyűlés, a tanács és a bíróságok működése a közvetlen részvételt mutatta.', fogalom: ['polisz', 'demokrácia', 'népgyűlés', 'ostrakiszmosz'], evszam: ['Kr.e. 594, Szolón reformjai', 'Kr.e. 508, Kleiszthenész reformjai'], topo: 'Atlaszfeladat: keresd meg Athént, Spártát, az Égei-tengert és a Peloponnészoszt, majd hasonlítsd össze a két polisz fekvését.', forras: 'Forráskérdés: Periklész gyászbeszédében milyen értékeket emel ki Athénról, és kiket hagy ki a polgárok köréből?', kerdes: 'Miért nem nevezhető teljesnek az athéni demokrácia mai értelemben?', valasz: 'Mert csak a szabad férfi polgárok vehettek részt a döntésekben, a lakosság nagy része ki volt zárva.' },
      { cim: 'Szókratész városa', nums: ['1.2.1', '1.4.2'], szoveg: 'Németh György írása Athént a filozófia és a vita városaként mutatja be. Szókratész kérdezéssel vizsgálta a fogalmakat, tanítványai közül Platón és Xenophón őrizte meg alakját. A demokrácia és a gondolkodás szabadsága Athénban egyszerre volt erő és feszültség forrása, Szókratész pere ezt jól mutatja.', fogalom: ['filozófia', 'szofista', 'agora', 'polgárjog'], evszam: ['Kr.e. 399, Szókratész pere és halála'], topo: 'Atlaszfeladat: jelöld Athén helyét és az Akropoliszt a térképen, majd keresd meg Delphoit és Olümpiát is.', forras: 'Forráskérdés: miért volt veszélyes a hatalom számára Szókratész kérdező módszere?', kerdes: 'Miben különbözött Szókratész a szofistáktól?', valasz: 'Szókratész az igazság keresését tartotta célnak, a szofisták a meggyőzés és a beszédkészség tanításából éltek.' },
      { cim: 'Róma, köztársaság és császárság', nums: ['1.3.1', '1.4.3', '1.4.4', '1.6.1'], szoveg: 'Róma városállamból birodalommá nőtt. A köztársaságban a szenátus, a konzulok és a népgyűlések osztoztak a hatalmon, a hódítások azonban társadalmi válságot hoztak. Augustus principatusa új rendet teremtett, a császár hatalma erősödött, a birodalom egysége a hadseregen, az adózáson és a jogon alapult.', fogalom: ['köztársaság', 'szenátus', 'principatus', 'provincia'], evszam: ['Kr.e. 753, Róma alapítása a hagyomány szerint', 'Kr.e. 44, Caesar meggyilkolása', 'Kr.u. 476, a Nyugatrómai Birodalom bukása'], topo: 'Atlaszfeladat: keresd meg Rómát, a Rubicon folyót, Galliát és a Földközi-tenger medencéjét, majd kövesd a birodalom terjeszkedését.', forras: 'Forráskérdés: Augustus Res Gestae írásában hogyan mutatja be saját hatalmát köztársasági formában?', kerdes: 'Miért omlott össze a köztársaság rendje?', valasz: 'A hódítások gazdagsága és a hadsereg szerepe felborította az egyensúlyt, a politikai küzdelem polgárháborúkba torkollott.' },
      { cim: 'Vallások az ókorban', nums: ['1.1.1', '1.4.1', '1.5.1'], szoveg: 'Az ókori vallások a közösség életét rendezték. A görög és római istenvilág mellett a zsidó egyistenhit és a kereszténység új üzenetet hozott. A kereszténység terjedését a városi közösségek, a szeretet parancsa és a túlvilági remény segítette, a birodalom végül államvallássá tette.', fogalom: ['politeizmus', 'monoteizmus', 'kereszténység', 'államvallás'], evszam: ['Kr.u. 313, milánói ediktum', 'Kr.u. 380, a kereszténység államvallás'], topo: 'Atlaszfeladat: keresd meg Jeruzsálemet, Antiókhiát, Rómát és Konstantinápolyt, majd rajzold fel fejben a kereszténység terjedésének irányát.', forras: 'Forráskérdés: egy korai keresztény szövegben milyen közösségi értékek jelennek meg?', kerdes: 'Miért üldözte időnként Róma a keresztényeket?', valasz: 'Mert nem áldoztak a császárnak, és a birodalom vallási egységét veszélyeztetni látszottak.' },
      { cim: 'Ókori térkép és idővonal', nums: ['1.1.1', '1.2.1', '1.3.1', '1.6.1'], szoveg: 'A verseny térben és időben is kérdez. Idővonalon az ókori Kelet, Hellász, a hellenizmus és Róma sorrendje biztos alap. Térképen a folyók, tengerek és városok helye adja a tájékozódást, a vaktérkép gyakorlása ezért minden nap része legyen.', fogalom: ['kronológia', 'hellenizmus', 'vaktérkép', 'idővonal'], evszam: ['Kr.e. 490, marathóni csata', 'Kr.e. 323, Nagy Sándor halála'], topo: 'Atlaszfeladat: helyezd el sorrendben Babilont, Athént, Alexandriát és Rómát, majd írd melléjük a virágkorukat.', forras: 'Forráskérdés: egy térképen milyen jelek mutatják a kereskedelmi utakat és a birodalom határát?', kerdes: 'Melyik sorrend helyes: Hammu-rápi, Szolón, Augustus?', valasz: 'Hammu-rápi Kr.e. 18. század, Szolón Kr.e. 6. század, Augustus Kr.e. 1. század vége.' },
    ],
  },
  '2': {
    cim: 'II. kategória, 10. évfolyam',
    alcim: 'Hellász, Róma, vallások, iszlám, Frank Birodalom, magyar történelem 972-től 1568-ig, kora újkor, Oborni Teréz Szulimán írásával.',
    leckek: [
      { cim: 'Hellász és Róma öröksége', nums: ['1.2.1', '1.3.1', '1.4.2', '1.4.3'], szoveg: 'Hellász a polisz, a demokrácia és a filozófia örökségét adta, Róma a jog, az államszervezet és a birodalmi rend mintáját. A középkor és az újkor mindkettőre hivatkozott, a versenyben az összehasonlítás és a fogalmak pontos használata dönt.', fogalom: ['polisz', 'demokrácia', 'köztársaság', 'jog'], evszam: ['Kr.e. 508, athéni demokrácia kezdete', 'Kr.u. 476, Nyugatróma bukása'], topo: 'Atlaszfeladat: keresd meg Athént, Rómát és a Földközi-tengert, majd mondd el a két központ szerepét.', forras: 'Forráskérdés: egy római jogi szövegben hogyan jelenik meg a polgár joga?', kerdes: 'Mi a különbség a polisz és a birodalom között?', valasz: 'A polisz kis önálló városállam, a birodalom sok népet és területet fog össze egy hatalom alatt.' },
      { cim: 'Vallások és az iszlám', nums: ['1.4.1', '1.5.1', '2.3.1', '2.3.2'], szoveg: 'A világvallások közös kérdésekre adnak választ, a közösség, a törvény és a túlvilág szerepe eltér bennük. Az iszlám a 7. században született Arábiában, Mohamed tanítása és a Korán köré szerveződött, terjedését kereskedelem, hódítás és városi kultúra segítette.', fogalom: ['iszlám', 'Korán', 'kalifa', 'dzsihád'], evszam: ['622, a hidzsra éve', '732, poitiers-i csata'], topo: 'Atlaszfeladat: keresd meg Mekkát, Medinát, Bagdadot és Hispániát, majd kövesd az iszlám terjedését.', forras: 'Forráskérdés: egy útleírásban hogyan látszik az iszlám városok gazdagsága?', kerdes: 'Miért terjedt gyorsan az iszlám?', valasz: 'Egyszerű tanítása, a kereskedelmi utak és a hódítások együtt segítették, a meghódítottak egy része könnyebb adózást kapott.' },
      { cim: 'Frank Birodalom', nums: ['2.1.1', '2.2.1'], szoveg: 'A Frank Birodalom a Nyugatróma utáni Európában teremtett rendet. Nagy Károly koronázása a császári gondolat felújítását jelentette, a birodalom igazgatása grófságokra és egyházi szervezetre épült. A verduni szerződés három részre osztotta az örökséget.', fogalom: ['grófság', 'hűbér', 'koronázás', 'missus'], evszam: ['800, Nagy Károly császárrá koronázása', '843, verduni szerződés'], topo: 'Atlaszfeladat: keresd meg Aachent, a Rajnát és Verdunt, majd jelöld a három örökrész irányát.', forras: 'Forráskérdés: egy kapitularéban hogyan szabályozza a király a grófok munkáját?', kerdes: 'Miért bomlott fel a Frank Birodalom?', valasz: 'Az öröklési szokás és a nagy távolságok miatt a királyi hatalom nem tudta egyben tartani.' },
      { cim: 'Árpád-kor és késő középkor', nums: ['3.2.3', '3.3.1', '3.3.2', '3.4.1', '3.4.2'], szoveg: 'Géza és István államalapítása a keresztény királyságot teremtette meg. A vármegye, a püspökségek és a törvények az új rend alapjai voltak. A tatárjárás után IV. Béla újjáépítette az országot, az Anjou-korban a királyi hatalom és a városok erősödtek.', fogalom: ['vármegye', 'koronázás', 'Aranybulla', 'honor'], evszam: ['1000, István koronázása', '1222, Aranybulla', '1241, muhi csata'], topo: 'Atlaszfeladat: keresd meg Esztergomot, Székesfehérvárt, Muhit és Visegrádot, majd írd melléjük a szerepüket.', forras: 'Forráskérdés: az Aranybulla melyik pontja védi a nemeseket a királyi hatalommal szemben?', kerdes: 'Miért volt fordulópont István koronázása?', valasz: 'Magyarország keresztény királysággá vált, beilleszkedett Európa rendjébe, intézményei tartósak lettek.' },
      { cim: 'Hunyadiak és Mátyás', nums: ['3.5.1', '3.5.2'], szoveg: 'Hunyadi János a török elleni védelem szervezője volt, Nándorfehérvár 1456-os győzelme Európa figyelmét is felkeltette. Mátyás erős királyi hatalmat, zsoldoshadsereget és reneszánsz udvart teremtett, adópolitikája azonban terheket is jelentett.', fogalom: ['végvár', 'zsoldoshadsereg', 'reneszánsz', 'füstadó'], evszam: ['1456, nándorfehérvári diadal', '1458, Mátyás trónra lépése'], topo: 'Atlaszfeladat: keresd meg Nándorfehérvárt, Budát, Bécset és a Duna vonalát, majd mondd el a védelem logikáját.', forras: 'Forráskérdés: egy krónikában hogyan jelenik meg Hunyadi alakja hősként?', kerdes: 'Miben volt Mátyás állama erősebb elődeinél?', valasz: 'Rendszeres adó, állandó zsoldoshadsereg és központi hivatalok erősítették a királyi hatalmat.' },
      { cim: 'Mohács és az ország három része', nums: ['2.7.2', '5.1.1', '5.1.2', '5.2.1'], szoveg: 'Mohács után Magyarország három részre szakadt. A királyi Magyarország a Habsburgokhoz került, Erdély külön fejedelemség lett, a középső rész török hódoltság alá jutott. A végvárrendszer, az adózás és a vallási megosztottság a korszak mindennapjait határozta meg 1568-ig és azon túl.', fogalom: ['hódoltság', 'végvárrendszer', 'kettős királyválasztás', 'Erdélyi Fejedelemség'], evszam: ['1526, mohácsi csata', '1541, Buda török kézre kerül', '1568, drinápolyi béke'], topo: 'Atlaszfeladat: keresd meg Mohácsot, Budát, Egert, Szigetvárt és Gyulafehérvárt, majd jelöld a három országrészt.', forras: 'Forráskérdés: egy végvári jelentésben milyen gondok jelennek meg a katonák ellátásáról?', kerdes: 'Miért nem egyesült újra az ország 1568-ig?', valasz: 'A Habsburg és az oszmán hatalom egyensúlya, valamint Erdély külön érdeke fenntartotta a megosztottságot.' },
      { cim: 'Kora újkor', nums: ['4.1.1', '4.1.2', '4.2.1', '4.2.2'], szoveg: 'A földrajzi felfedezések új kereskedelmi utakat és gyarmatokat hoztak, a reformáció Európa vallási egységét bontotta meg. A könyvnyomtatás az eszmék gyors terjedését segítette, a modern állam és a piacgazdaság alapjai ekkor formálódtak.', fogalom: ['reformáció', 'gyarmat', 'könyvnyomtatás', 'árforradalom'], evszam: ['1492, Amerika elérése', '1517, Luther fellépése'], topo: 'Atlaszfeladat: keresd meg Lisszabont, Sevillát és az Atlanti-óceán útvonalait, majd mondd el a kereskedelem átrendeződését.', forras: 'Forráskérdés: egy utazó beszámolójában hogyan jelenik meg az új világ képe?', kerdes: 'Hogyan hatott a reformáció a magyar területekre?', valasz: 'A protestáns irányzatok gyorsan terjedtek, az iskolák és a könyvnyomtatás erősödött, a vallási megosztottság tartóssá vált.' },
      { cim: 'Oborni Teréz Szulimán írása', nums: ['2.7.1', '2.7.2', '5.1.1'], szoveg: 'Oborni Teréz írása Szulimán szultán alakját és a török hódítás magyarországi következményeit vizsgálja. A forrásközpontú feldolgozás lényege a nézőpont felismerése, a török és magyar források összevetése, a hódoltság mindennapi rendjének megértése.', fogalom: ['szultán', 'hódoltság', 'defter', 'timár'], evszam: ['1520, Szulimán trónra lépése', '1566, Szigetvár ostroma'], topo: 'Atlaszfeladat: keresd meg Isztambult, Belgrádot, Budát és Szigetvárt, majd kövesd a hadjáratok útját.', forras: 'Forráskérdés: Szulimánról szóló szövegben mi a dicsőítés és mi a tényszerű közlés?', kerdes: 'Miért fontos két nézőpontból olvasni a hódítás történetét?', valasz: 'Mert a győztes és a vesztes forrásai mást emelnek ki, együtt adnak teljesebb képet.' },
    ],
  },
};

export const FELADATOK = [
  ['Igaz hamis indoklással', 'Döntsd el az állításról, igaz vagy hamis, majd indokold egy mondatban. Példa: Athénban minden lakos szavazhatott. Megoldás: hamis, csak a szabad férfi polgárok vehettek részt a döntésekben.'],
  ['Kakukktojás', 'Keresd meg a sorba nem illő fogalmat, és indokold. Példa: polisz, agora, népgyűlés, vármegye. Megoldás: vármegye, mert a többi az ókori Hellászhoz tartozik.'],
  ['Közös jellemző', 'Nevezd meg a felsoroltak közös jellemzőjét. Példa: Hammu-rápi, Szolón, Augustus. Megoldás: mindhárman törvényhozó vagy rendteremtő uralkodók, illetve államférfiak.'],
  ['Kronológia', 'Tedd időrendbe az eseményeket. Példa: mohácsi csata, István koronázása, Aranybulla, nándorfehérvári diadal. Megoldás: 1000, 1222, 1456, 1526.'],
  ['Térkép', 'Vaktérképen jelöld a helyeket, és írd melléjük a szerepüket. Gyakorlás: Babilon, Athén, Róma, Buda, Eger, Mohács.'],
  ['Fogalompárosítás', 'Párosítsd a fogalmat a magyarázattal. Példa: honor, hódoltság, polisz, principatus. A megoldásban a fogalom pontos meghatározása és egy példa is szerepeljen.'],
  ['Forráselemzés', 'Olvasd el a forrást, állapítsd meg a szerző nézőpontját, keress benne fogalmat és évszámot, majd vesd össze a tanultakkal.'],
];

export const PROBA = [
  'Igaz vagy hamis, indoklással: a kereszténység Kr.u. 380-ban államvallás lett Rómában.',
  'Kakukktojás: kalifa, Korán, hidzsra, Aranybulla. Indokold a választást.',
  'Közös jellemző: Hammu-rápi törvényei, Szolón reformjai, Augustus rendje.',
  'Kronológia: verduni szerződés, Nagy Károly koronázása, poitiers-i csata, hidzsra.',
  'Térkép: jelöld vaktérképen Athént, Rómát, Bagdadot, Budát és Mohácsot.',
  'Fogalompárosítás: polisz, hódoltság, végvár, reformáció, honor.',
  'Forráselemzés: egy törvénycikk és egy krónikarészlet összevetése nézőpont szerint.',
  'Rövid kifejtés: miért szakadt három részre Magyarország Mohács után?',
];

export const KULCS = [
  'Igaz, Theodosius császár idején lett államvallás, 2 pont indoklással.',
  'Aranybulla a kakukktojás, mert magyar középkori oklevél, a többi az iszlámhoz tartozik, 2 pont.',
  'Mindhárom rendteremtés és törvényhozás példája, 2 pont.',
  '622 hidzsra, 732 poitiers-i csata, 800 koronázás, 843 verduni szerződés, 4 pont.',
  'Helyes jelölés helyenként 1 pont, összesen 5 pont.',
  'Fogalmonként 1 pont pontos meghatározással, összesen 5 pont.',
  'Nézőpont, fogalom és összevetés együtt 6 pont.',
  'Kettős királyválasztás, török hódítás, Habsburg és Erdély szerepe, összesen 6 pont.',
];

// a három forduló: [kulcs, cím, időpont (ha ismert)]
export const FORDULOK = [['1', '1. forduló, iskolai', '2027. január 7., 14:00, 120 perc'], ['2', '2. forduló, vármegyei', ''], ['3', '3. forduló, országos döntő', '']];

export const KAT = {
  '1': {
    cim: 'I. kategória, 9. évfolyam',
    alcim: 'Egyetemes történelem az ókortól 1492-ig, a magyarság története a kezdetektől 1490-ig.',
    fordulok: {
      '1': {
        idoszak: 'Az ókor (Kr. e. 3000-től Kr. u. 476-ig)',
        irodalom: [['Az érvényben lévő tankönyvek és történelmi atlaszok'], ['Hammu-rápi törvényei (Csabai Z. – Földes Zs. J. szerk.: Ókor, Kronosz, 2020, 81–90. o.)', 'https://www.srpszkk.hu/webimages/files/Hammu-r%C3%A1pi.pdf'], ['Németh György: Szókratész városa, Athén. Rubicon 2008/1, 22–25. o.']],
        temak: KAT1['1'].leckek,
      },
      '2': {
        idoszak: 'Ókor és középkor (a Kr. e. I. századtól a XIII. század végéig)',
        irodalom: [['Az érvényben lévő tankönyvek és történelmi atlaszok'], ['Hoffmann Zsuzsanna: Crassus, Caesar, Pompeius – Az első triumviratus. Rubicon 2008/1, 36–40. o.'], ['Havas László: A principatus születése. Rubicon 2008/1, 41–45. o.'], ['Katus László: A középkor története – Az iszlám születése, 160–162. o.'], ['Bertényi Iván: Szent István és öröksége – Szent István életműve, 11–22. o.']],
        temak: [
          { cim: 'Az első triumvirátus és a principátus', nums: ['1.3.1', '1.6.1'], szoveg: 'A köztársaság válsága, Crassus, Caesar és Pompeius szövetsége, majd Augustus principatusa.' },
          { cim: 'Az iszlám születése', nums: ['2.3.1', '2.3.2'], szoveg: 'Mohamed fellépése, a Korán tanításai és az iszlám terjedése.' },
          { cim: 'A középkori Európa: uradalom és egyház', nums: ['2.1.1', '2.1.2', '2.2.1', '2.5.1', '2.5.2', '2.5.3'], szoveg: 'Uradalom, hűbériség, az egyház szerepe, a romanika és a gótika.' },
          { cim: 'Magyar őstörténet és honfoglalás', nums: ['3.1.1', '3.2.1', '3.2.2'], szoveg: 'A magyar nép vándorlása, a honfoglalás és a honfoglalók életmódja.' },
          { cim: 'Szent István életműve', nums: ['3.2.3'], szoveg: 'Géza fejedelemsége és István államszervezése.' },
          { cim: 'Az Árpád-kor a XIII. században', nums: ['3.3.1', '3.3.2'], szoveg: 'Az Aranybulla, a tatárjárás és IV. Béla újjáépítése.' },
        ],
      },
      '3': {
        idoszak: 'Az I. századtól a XV. század végéig (egyetemes 1492-ig, magyar 1490-ig); a szóbeli a IX. századtól kérdezhet',
        irodalom: [['Az érvényben lévő tankönyvek és történelmi atlaszok'], ['A 2. forduló c), d), e) irodalma is'], ['Katus László: A középkor története, 230–243. o. (mezőgazdaság, középkori város)'], ['Bertényi Iván: Szent István és öröksége, 57–60., 62–63., 98. o. (az Aranybulla és előzményei)'], ['Szende László: A késő középkori nagyhatalom (1301–1526), 80–97. o. (A Hunyadiak fényes csillaga)'], ['Draskóczy István: A Magyar Királyság gazdasága és Mátyás. Mátyás király emlékkönyv, 2020, 53–60. o.']],
        temak: [
          { cim: 'Mezőgazdaság és középkori város', nums: ['2.1.2', '2.4.1', '2.4.2'], szoveg: 'A mezőgazdaság átalakulása, a város és a kereskedelem.' },
          { cim: 'Az Aranybulla és előzményei', nums: ['3.3.1'], szoveg: 'II. András kora és az Aranybulla pontjai.' },
          { cim: 'Az Anjou-kor', nums: ['3.4.1', '3.4.2', '3.6.1'], szoveg: 'Károly Róbert reformjai, a városfejlődés és a korszak művészeti emlékei.' },
          { cim: 'A Hunyadiak', nums: ['3.5.1', '3.5.2'], szoveg: 'Hunyadi János törökellenes harcai, Mátyás uralkodása és gazdaságpolitikája.' },
          { cim: 'Humanizmus, reneszánsz és az oszmán terjeszkedés', nums: ['2.6.1', '2.7.1', '2.7.2'], szoveg: 'A reneszánsz jellemzői és az Oszmán Birodalom hódításai a XIV–XV. században.' },
        ],
      },
    },
  },
  '2': {
    cim: 'II. kategória, 10. évfolyam',
    alcim: 'Egyetemes történelem a Kr. e. VIII. századtól 1848. március 13-ig, a magyarság története 972-től 1848. április 11-ig.',
    fordulok: {
      '1': {
        idoszak: 'Ókor (Hellász, Róma, vallások), középkor (iszlám, Frank Birodalom), magyar történelem 972–1568, kora újkor',
        irodalom: [...ATLASZ.map((x) => [x]), ['Pálinkás Mihály (szerk.): Történelem 9., OH, 2025 – 2–7., 9. és 15–20. lecke', NKP9], ['Pálinkás Mihály (szerk.): Történelem 10., OH, 2025 – 1–5. lecke', NKP10], ['Oborni Teréz: Szultán Szulimán találmánya. Rubicon 33. (11–12.), 83–97. o.', 'https://www.srpszkk.hu/webimages/files/Savaria_10__iskolai_Oborni_Szuliman_Rubicon_33_11-12_.pdf']],
        temak: KAT1['2'].leckek,
      },
      '2': {
        idoszak: 'Egyetemes történelem 476-tól a XVIII. század végéig, magyar történelem 972-től a XVIII. század végéig',
        irodalom: [['Az 1. forduló irodalmának ide tartozó részei (az ókor nélkül)'], ...ATLASZ.map((x) => [x]), ['Történelem 9. – A középkori Európa, 81–114. o.', NKP9], ['Történelem 10. – 6–13. lecke (török hódoltság, felvilágosodás, Magyarország a XVIII. században)', NKP10], ['Herber–Martos–Moss–Tisza: Történelem 4. – Magyarország története a 16. században, 99–114. o.'], ['Varga Szabolcs: esszé a mohácsi vereségről, Válasz Online, 2024', 'https://www.valaszonline.hu/2024/08/29/mohacs-mitosz-valosag-tortenelem-varga-szabolcs-essze/']],
        temak: [
          { cim: 'A középkori Európa', nums: ['2.1.1', '2.1.2', '2.2.1', '2.4.1', '2.4.2', '2.5.1', '2.5.2', '2.5.3', '2.6.1'], szoveg: 'Uradalom, egyház, város, kereskedelem, kultúra és a reneszánsz.' },
          { cim: 'Mohács és a török hódoltság', nums: ['2.7.1', '2.7.2', '5.1.1', '5.1.2', '5.2.1'], szoveg: 'A mohácsi csata, az ország részekre szakadása, a végvári küzdelmek és Erdély.' },
          { cim: 'Abszolutizmus és felvilágosodás', nums: ['4.3.1', '4.3.2', '4.4.1'], szoveg: 'XIV. Lajos Franciaországa, az angol alkotmányos monarchia és a felvilágosodás gondolkodói.' },
          { cim: 'Magyarország a XVIII. században', nums: ['5.3.1-2', '5.4.1', '5.4.2', '5.5.1'], szoveg: 'A Rákóczi-szabadságharc, a népesség változásai, Mária Terézia és II. József reformjai.' },
        ],
      },
      '3': {
        idoszak: 'Egyetemes történelem 1492-től 1848. március 13-ig, magyar történelem 1490-től 1848. április 11-ig',
        irodalom: [['Az 1. forduló c) és d), valamint a 2. forduló a) része'], ...ATLASZ.map((x) => [x]), ['Történelem 10. – 14–19. lecke (új eszmék és iparosodás, reformkor, 1848)', NKP10], ['Herber–Martos–Moss–Tisza: Történelem 4. – A Rákóczi-szabadságharc, 312–320. o.'], ['Magyarország története filmsorozat, 24. rész', 'https://nava.hu/id/948990/'], ['Magyarország története filmsorozat, 26. rész', 'https://nava.hu/id/956344/']],
        temak: [
          { cim: 'Földrajzi felfedezések és reformáció', nums: ['4.1.1', '4.1.2', '4.2.1', '4.2.2'], szoveg: 'Az új kereskedelmi utak, a gyarmatosítás, a reformáció és a katolikus megújulás.' },
          { cim: 'A Rákóczi-szabadságharc', nums: ['5.3.1-2'], szoveg: 'A szabadságharc fordulópontjai és a szatmári béke.' },
          { cim: 'Új eszmék és az ipari forradalom', nums: ['6.1.1', '6.2', '6.3.1', '6.3.2', '6.4.1', '6.4.2'], szoveg: 'Az emberi jogok, a napóleoni Európa, a korszak eszméi és az ipari forradalom.' },
          { cim: 'A reformkor', nums: ['7.1.1', '7.1.2', '7.2.1'], szoveg: 'A reformkor kérdései, Széchenyi és Kossuth programja, a kulturális élet.' },
          { cim: 'A forradalom 1848 tavaszán', nums: ['7.3.1', '7.3.2'], szoveg: 'A pesti forradalom és az áprilisi törvények.' },
        ],
      },
    },
  },
};
