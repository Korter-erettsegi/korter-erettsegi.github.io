import { Link, useParams } from 'react-router-dom';

const UTEM = [
  ['December 26-28.', 'Kategória szerinti alaptémák és atlaszgyakorlás. Minden nap egy nagy téma, este fogalom és évszám felidézés.'],
  ['December 29-31.', 'Szakirodalmi szövegek forráselemzéssel. Hammu-rápi és Athén az I. kategóriában, Szulimán a II. kategóriában.'],
  ['Január 2-4.', 'Vegyes gyakorló feladatok feladattípusonként, időre, javítással és hibajegyzettel.'],
  ['Január 5.', '120 perces próbafeladatlap időre, versenyhelyzetben, atlasz nélkül a megoldás alatt.'],
  ['Január 6.', 'Javítás, hibák ismétlése, fogalom, évszám és topográfia áttekintése.'],
  ['Január 7.', 'Verseny 14:00-kor. Reggel csak vázlat és kulcsfogalmak, új anyag már nem.'],
];

const KAT = {
  '1': {
    cim: 'I. kategória, 9. évfolyam',
    alcim: 'Az ókor Kr.e. 3000-től Kr.u. 476-ig, Hammu-rápi törvényeivel és Németh György Athén írásával.',
    leckek: [
      { cim: 'Ókori Kelet és Hammu-rápi', szoveg: 'Mezopotámiában a folyók menti öntözéses földművelés városállamokat, majd birodalmakat hozott létre. Az írás, a törvény és az adózás az állam működését szolgálta. Hammu-rápi törvényei az óbabiloni társadalom rendjét mutatják, a büntetés a társadalmi helyzettől is függött, a megtorlás elve több cikkelyben megjelenik.', fogalom: ['városállam', 'öntözéses földművelés', 'törvénykönyv', 'társadalmi réteg'], evszam: ['Kr.e. 18. század, Hammu-rápi uralkodása'], topo: 'Atlaszfeladat: keresd meg a Tigris és az Eufrátesz folyót, Babilont és Mezopotámiát, majd mondd el, miért a folyók mellé települtek a városok.', forras: 'Forráskérdés: Hammu-rápi törvénycikkében ki védi a gyengébbet, és hol látszik a társadalmi különbség a büntetésben?', kerdes: 'Miért kellett írott törvény egy nagy birodalomban?', valasz: 'Az írott törvény egységes rendet adott, a király hatalmát is erősítette, és a viták eldöntését kiszámíthatóbbá tette.' },
      { cim: 'Hellász és Athén', szoveg: 'A görög polisz önálló városállam volt saját törvényekkel és hadsereggel. Athénban a demokrácia a polgárok részvételére épült, de a nők, a rabszolgák és a betelepültek nem voltak teljes jogú polgárok. A népgyűlés, a tanács és a bíróságok működése a közvetlen részvételt mutatta.', fogalom: ['polisz', 'demokrácia', 'népgyűlés', 'ostrakiszmosz'], evszam: ['Kr.e. 594, Szolón reformjai', 'Kr.e. 508, Kleiszthenész reformjai'], topo: 'Atlaszfeladat: keresd meg Athént, Spártát, az Égei-tengert és a Peloponnészoszt, majd hasonlítsd össze a két polisz fekvését.', forras: 'Forráskérdés: Periklész gyászbeszédében milyen értékeket emel ki Athénról, és kiket hagy ki a polgárok köréből?', kerdes: 'Miért nem nevezhető teljesnek az athéni demokrácia mai értelemben?', valasz: 'Mert csak a szabad férfi polgárok vehettek részt a döntésekben, a lakosság nagy része ki volt zárva.' },
      { cim: 'Szókratész városa', szoveg: 'Németh György írása Athént a filozófia és a vita városaként mutatja be. Szókratész kérdezéssel vizsgálta a fogalmakat, tanítványai közül Platón és Xenophón őrizte meg alakját. A demokrácia és a gondolkodás szabadsága Athénban egyszerre volt erő és feszültség forrása, Szókratész pere ezt jól mutatja.', fogalom: ['filozófia', 'szofista', 'agora', 'polgárjog'], evszam: ['Kr.e. 399, Szókratész pere és halála'], topo: 'Atlaszfeladat: jelöld Athén helyét és az Akropoliszt a térképen, majd keresd meg Delphoit és Olümpiát is.', forras: 'Forráskérdés: miért volt veszélyes a hatalom számára Szókratész kérdező módszere?', kerdes: 'Miben különbözött Szókratész a szofistáktól?', valasz: 'Szókratész az igazság keresését tartotta célnak, a szofisták a meggyőzés és a beszédkészség tanításából éltek.' },
      { cim: 'Róma, köztársaság és császárság', szoveg: 'Róma városállamból birodalommá nőtt. A köztársaságban a szenátus, a konzulok és a népgyűlések osztoztak a hatalmon, a hódítások azonban társadalmi válságot hoztak. Augustus principatusa új rendet teremtett, a császár hatalma erősödött, a birodalom egysége a hadseregen, az adózáson és a jogon alapult.', fogalom: ['köztársaság', 'szenátus', 'principatus', 'provincia'], evszam: ['Kr.e. 753, Róma alapítása a hagyomány szerint', 'Kr.e. 44, Caesar meggyilkolása', 'Kr.u. 476, a Nyugatrómai Birodalom bukása'], topo: 'Atlaszfeladat: keresd meg Rómát, a Rubicon folyót, Galliát és a Földközi-tenger medencéjét, majd kövesd a birodalom terjeszkedését.', forras: 'Forráskérdés: Augustus Res Gestae írásában hogyan mutatja be saját hatalmát köztársasági formában?', kerdes: 'Miért omlott össze a köztársaság rendje?', valasz: 'A hódítások gazdagsága és a hadsereg szerepe felborította az egyensúlyt, a politikai küzdelem polgárháborúkba torkollott.' },
      { cim: 'Vallások az ókorban', szoveg: 'Az ókori vallások a közösség életét rendezték. A görög és római istenvilág mellett a zsidó egyistenhit és a kereszténység új üzenetet hozott. A kereszténység terjedését a városi közösségek, a szeretet parancsa és a túlvilági remény segítette, a birodalom végül államvallássá tette.', fogalom: ['politeizmus', 'monoteizmus', 'kereszténység', 'államvallás'], evszam: ['Kr.u. 313, milánói ediktum', 'Kr.u. 380, a kereszténység államvallás'], topo: 'Atlaszfeladat: keresd meg Jeruzsálemet, Antiókhiát, Rómát és Konstantinápolyt, majd rajzold fel fejben a kereszténység terjedésének irányát.', forras: 'Forráskérdés: egy korai keresztény szövegben milyen közösségi értékek jelennek meg?', kerdes: 'Miért üldözte időnként Róma a keresztényeket?', valasz: 'Mert nem áldoztak a császárnak, és a birodalom vallási egységét veszélyeztetni látszottak.' },
      { cim: 'Ókori térkép és idővonal', szoveg: 'A verseny térben és időben is kérdez. Idővonalon az ókori Kelet, Hellász, a hellenizmus és Róma sorrendje biztos alap. Térképen a folyók, tengerek és városok helye adja a tájékozódást, a vaktérkép gyakorlása ezért minden nap része legyen.', fogalom: ['kronológia', 'hellenizmus', 'vaktérkép', 'idővonal'], evszam: ['Kr.e. 490, marathóni csata', 'Kr.e. 323, Nagy Sándor halála'], topo: 'Atlaszfeladat: helyezd el sorrendben Babilont, Athént, Alexandriát és Rómát, majd írd melléjük a virágkorukat.', forras: 'Forráskérdés: egy térképen milyen jelek mutatják a kereskedelmi utakat és a birodalom határát?', kerdes: 'Melyik sorrend helyes: Hammu-rápi, Szolón, Augustus?', valasz: 'Hammu-rápi Kr.e. 18. század, Szolón Kr.e. 6. század, Augustus Kr.e. 1. század vége.' },
    ],
  },
  '2': {
    cim: 'II. kategória, 10. évfolyam',
    alcim: 'Hellász, Róma, vallások, iszlám, Frank Birodalom, magyar történelem 972-től 1568-ig, kora újkor, Oborni Teréz Szulimán írásával.',
    leckek: [
      { cim: 'Hellász és Róma öröksége', szoveg: 'Hellász a polisz, a demokrácia és a filozófia örökségét adta, Róma a jog, az államszervezet és a birodalmi rend mintáját. A középkor és az újkor mindkettőre hivatkozott, a versenyben az összehasonlítás és a fogalmak pontos használata dönt.', fogalom: ['polisz', 'demokrácia', 'köztársaság', 'jog'], evszam: ['Kr.e. 508, athéni demokrácia kezdete', 'Kr.u. 476, Nyugatróma bukása'], topo: 'Atlaszfeladat: keresd meg Athént, Rómát és a Földközi-tengert, majd mondd el a két központ szerepét.', forras: 'Forráskérdés: egy római jogi szövegben hogyan jelenik meg a polgár joga?', kerdes: 'Mi a különbség a polisz és a birodalom között?', valasz: 'A polisz kis önálló városállam, a birodalom sok népet és területet fog össze egy hatalom alatt.' },
      { cim: 'Vallások és az iszlám', szoveg: 'A világvallások közös kérdésekre adnak választ, a közösség, a törvény és a túlvilág szerepe eltér bennük. Az iszlám a 7. században született Arábiában, Mohamed tanítása és a Korán köré szerveződött, terjedését kereskedelem, hódítás és városi kultúra segítette.', fogalom: ['iszlám', 'Korán', 'kalifa', 'dzsihád'], evszam: ['622, a hidzsra éve', '732, poitiers-i csata'], topo: 'Atlaszfeladat: keresd meg Mekkát, Medinát, Bagdadot és Hispániát, majd kövesd az iszlám terjedését.', forras: 'Forráskérdés: egy útleírásban hogyan látszik az iszlám városok gazdagsága?', kerdes: 'Miért terjedt gyorsan az iszlám?', valasz: 'Egyszerű tanítása, a kereskedelmi utak és a hódítások együtt segítették, a meghódítottak egy része könnyebb adózást kapott.' },
      { cim: 'Frank Birodalom', szoveg: 'A Frank Birodalom a Nyugatróma utáni Európában teremtett rendet. Nagy Károly koronázása a császári gondolat felújítását jelentette, a birodalom igazgatása grófságokra és egyházi szervezetre épült. A verduni szerződés három részre osztotta az örökséget.', fogalom: ['grófság', 'hűbér', 'koronázás', 'missus'], evszam: ['800, Nagy Károly császárrá koronázása', '843, verduni szerződés'], topo: 'Atlaszfeladat: keresd meg Aachent, a Rajnát és Verdunt, majd jelöld a három örökrész irányát.', forras: 'Forráskérdés: egy kapitularéban hogyan szabályozza a király a grófok munkáját?', kerdes: 'Miért bomlott fel a Frank Birodalom?', valasz: 'Az öröklési szokás és a nagy távolságok miatt a királyi hatalom nem tudta egyben tartani.' },
      { cim: 'Árpád-kor és késő középkor', szoveg: 'Géza és István államalapítása a keresztény királyságot teremtette meg. A vármegye, a püspökségek és a törvények az új rend alapjai voltak. A tatárjárás után IV. Béla újjáépítette az országot, az Anjou-korban a királyi hatalom és a városok erősödtek.', fogalom: ['vármegye', 'koronázás', 'Aranybulla', 'honor'], evszam: ['1000, István koronázása', '1222, Aranybulla', '1241, muhi csata'], topo: 'Atlaszfeladat: keresd meg Esztergomot, Székesfehérvárt, Muhit és Visegrádot, majd írd melléjük a szerepüket.', forras: 'Forráskérdés: az Aranybulla melyik pontja védi a nemeseket a királyi hatalommal szemben?', kerdes: 'Miért volt fordulópont István koronázása?', valasz: 'Magyarország keresztény királysággá vált, beilleszkedett Európa rendjébe, intézményei tartósak lettek.' },
      { cim: 'Hunyadiak és Mátyás', szoveg: 'Hunyadi János a török elleni védelem szervezője volt, Nándorfehérvár 1456-os győzelme Európa figyelmét is felkeltette. Mátyás erős királyi hatalmat, zsoldoshadsereget és reneszánsz udvart teremtett, adópolitikája azonban terheket is jelentett.', fogalom: ['végvár', 'zsoldoshadsereg', 'reneszánsz', 'füstadó'], evszam: ['1456, nándorfehérvári diadal', '1458, Mátyás trónra lépése'], topo: 'Atlaszfeladat: keresd meg Nándorfehérvárt, Budát, Bécset és a Duna vonalát, majd mondd el a védelem logikáját.', forras: 'Forráskérdés: egy krónikában hogyan jelenik meg Hunyadi alakja hősként?', kerdes: 'Miben volt Mátyás állama erősebb elődeinél?', valasz: 'Rendszeres adó, állandó zsoldoshadsereg és központi hivatalok erősítették a királyi hatalmat.' },
      { cim: 'Mohács és az ország három része', szoveg: 'Mohács után Magyarország három részre szakadt. A királyi Magyarország a Habsburgokhoz került, Erdély külön fejedelemség lett, a középső rész török hódoltság alá jutott. A végvárrendszer, az adózás és a vallási megosztottság a korszak mindennapjait határozta meg 1568-ig és azon túl.', fogalom: ['hódoltság', 'végvárrendszer', 'kettős királyválasztás', 'Erdélyi Fejedelemség'], evszam: ['1526, mohácsi csata', '1541, Buda török kézre kerül', '1568, drinápolyi béke'], topo: 'Atlaszfeladat: keresd meg Mohácsot, Budát, Egert, Szigetvárt és Gyulafehérvárt, majd jelöld a három országrészt.', forras: 'Forráskérdés: egy végvári jelentésben milyen gondok jelennek meg a katonák ellátásáról?', kerdes: 'Miért nem egyesült újra az ország 1568-ig?', valasz: 'A Habsburg és az oszmán hatalom egyensúlya, valamint Erdély külön érdeke fenntartotta a megosztottságot.' },
      { cim: 'Kora újkor', szoveg: 'A földrajzi felfedezések új kereskedelmi utakat és gyarmatokat hoztak, a reformáció Európa vallási egységét bontotta meg. A könyvnyomtatás az eszmék gyors terjedését segítette, a modern állam és a piacgazdaság alapjai ekkor formálódtak.', fogalom: ['reformáció', 'gyarmat', 'könyvnyomtatás', 'árforradalom'], evszam: ['1492, Amerika elérése', '1517, Luther fellépése'], topo: 'Atlaszfeladat: keresd meg Lisszabont, Sevillát és az Atlanti-óceán útvonalait, majd mondd el a kereskedelem átrendeződését.', forras: 'Forráskérdés: egy utazó beszámolójában hogyan jelenik meg az új világ képe?', kerdes: 'Hogyan hatott a reformáció a magyar területekre?', valasz: 'A protestáns irányzatok gyorsan terjedtek, az iskolák és a könyvnyomtatás erősödött, a vallási megosztottság tartóssá vált.' },
      { cim: 'Oborni Teréz Szulimán írása', szoveg: 'Oborni Teréz írása Szulimán szultán alakját és a török hódítás magyarországi következményeit vizsgálja. A forrásközpontú feldolgozás lényege a nézőpont felismerése, a török és magyar források összevetése, a hódoltság mindennapi rendjének megértése.', fogalom: ['szultán', 'hódoltság', 'defter', 'timár'], evszam: ['1520, Szulimán trónra lépése', '1566, Szigetvár ostroma'], topo: 'Atlaszfeladat: keresd meg Isztambult, Belgrádot, Budát és Szigetvárt, majd kövesd a hadjáratok útját.', forras: 'Forráskérdés: Szulimánról szóló szövegben mi a dicsőítés és mi a tényszerű közlés?', kerdes: 'Miért fontos két nézőpontból olvasni a hódítás történetét?', valasz: 'Mert a győztes és a vesztes forrásai mást emelnek ki, együtt adnak teljesebb képet.' },
    ],
  },
};

const FELADATOK = [
  ['Igaz hamis indoklással', 'Döntsd el az állításról, igaz vagy hamis, majd indokold egy mondatban. Példa: Athénban minden lakos szavazhatott. Megoldás: hamis, csak a szabad férfi polgárok vehettek részt a döntésekben.'],
  ['Kakukktojás', 'Keresd meg a sorba nem illő fogalmat, és indokold. Példa: polisz, agora, népgyűlés, vármegye. Megoldás: vármegye, mert a többi az ókori Hellászhoz tartozik.'],
  ['Közös jellemző', 'Nevezd meg a felsoroltak közös jellemzőjét. Példa: Hammu-rápi, Szolón, Augustus. Megoldás: mindhárman törvényhozó vagy rendteremtő uralkodók, illetve államférfiak.'],
  ['Kronológia', 'Tedd időrendbe az eseményeket. Példa: mohácsi csata, István koronázása, Aranybulla, nándorfehérvári diadal. Megoldás: 1000, 1222, 1456, 1526.'],
  ['Térkép', 'Vaktérképen jelöld a helyeket, és írd melléjük a szerepüket. Gyakorlás: Babilon, Athén, Róma, Buda, Eger, Mohács.'],
  ['Fogalompárosítás', 'Párosítsd a fogalmat a magyarázattal. Példa: honor, hódoltság, polisz, principatus. A megoldásban a fogalom pontos meghatározása és egy példa is szerepeljen.'],
  ['Forráselemzés', 'Olvasd el a forrást, állapítsd meg a szerző nézőpontját, keress benne fogalmat és évszámot, majd vesd össze a tanultakkal.'],
];

const PROBA = [
  'Igaz vagy hamis, indoklással: a kereszténység Kr.u. 380-ban államvallás lett Rómában.',
  'Kakukktojás: kalifa, Korán, hidzsra, Aranybulla. Indokold a választást.',
  'Közös jellemző: Hammu-rápi törvényei, Szolón reformjai, Augustus rendje.',
  'Kronológia: verduni szerződés, Nagy Károly koronázása, poitiers-i csata, hidzsra.',
  'Térkép: jelöld vaktérképen Athént, Rómát, Bagdadot, Budát és Mohácsot.',
  'Fogalompárosítás: polisz, hódoltság, végvár, reformáció, honor.',
  'Forráselemzés: egy törvénycikk és egy krónikarészlet összevetése nézőpont szerint.',
  'Rövid kifejtés: miért szakadt három részre Magyarország Mohács után?',
];

const KULCS = [
  'Igaz, Theodosius császár idején lett államvallás, 2 pont indoklással.',
  'Aranybulla a kakukktojás, mert magyar középkori oklevél, a többi az iszlámhoz tartozik, 2 pont.',
  'Mindhárom rendteremtés és törvényhozás példája, 2 pont.',
  '622 hidzsra, 732 poitiers-i csata, 800 koronázás, 843 verduni szerződés, 4 pont.',
  'Helyes jelölés helyenként 1 pont, összesen 5 pont.',
  'Fogalmonként 1 pont pontos meghatározással, összesen 5 pont.',
  'Nézőpont, fogalom és összevetés együtt 6 pont.',
  'Kettős királyválasztás, török hódítás, Habsburg és Erdély szerepe, összesen 6 pont.',
];

function Lecke({ l }) {
  return (
    <article className="card" style={{ marginBottom: 18, textAlign: 'justify', hyphens: 'auto' }}>
      <h3>{l.cim}</h3>
      <p>{l.szoveg}</p>
      <p><b>Fogalmak:</b> {l.fogalom.map((f) => <b key={f}>{f} </b>)}</p>
      <p><b>Évszámok:</b> {l.evszam.map((e) => <span key={e}><b><i>{e}</i></b> </span>)}</p>
      <p>{l.topo}</p>
      <p>{l.forras}</p>
      <details>
        <summary>Önellenőrzés: {l.kerdes}</summary>
        <p>{l.valasz}</p>
      </details>
    </article>
  );
}

export default function Savaria() {
  const { kat } = useParams();
  const k = KAT[kat];
  return (
    <div className="container page" style={{ textAlign: 'justify', hyphens: 'auto' }}>
      <h1>Savaria felkészülés</h1>
      <p><b>XXVIII. Savaria országos történelemverseny</b>, iskolai forduló <b><i>2027. január 7-én 14:00-kor</i></b>, időtartam 120 perc. A verseny forrásolvasást, szaknyelvet, térbeli és időbeli tájékozódást mér.</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '16px 0' }}>
        <Link className="btn" to="/savaria/1">I. kategória, 9. évfolyam</Link>
        <Link className="btn" to="/savaria/2">II. kategória, 10. évfolyam</Link>
        <Link className="btn" to="/savaria">Mindkét útvonal</Link>
      </div>

      <h2>Felkészülési ütem december 26-tól január 7-ig</h2>
      {UTEM.map(([d, t]) => <p key={d}><b><i>{d}</i></b> {t}</p>)}

      {k ? (
        <>
          <h2>{k.cim}</h2>
          <p>{k.alcim}</p>
          {k.leckek.map((l) => <Lecke key={l.cim} l={l} />)}
        </>
      ) : (
        <>
          <h2>{KAT['1'].cim}</h2>
          <p>{KAT['1'].alcim}</p>
          {KAT['1'].leckek.map((l) => <Lecke key={l.cim} l={l} />)}
          <h2>{KAT['2'].cim}</h2>
          <p>{KAT['2'].alcim}</p>
          {KAT['2'].leckek.map((l) => <Lecke key={l.cim} l={l} />)}
        </>
      )}

      <h2>Gyakorló feladattípusok</h2>
      {FELADATOK.map(([c, t]) => (
        <article className="card" key={c} style={{ marginBottom: 12 }}>
          <h3>{c}</h3>
          <p>{t}</p>
        </article>
      ))}

      <h2>120 perces próbafeladatlap, próba január 5-én</h2>
      <p>Oldd meg időre, egy ülésben. A megoldókulcsot csak a végén nyisd ki, majd írd fel a hibáidat témánként.</p>
      <ol>
        {PROBA.map((p) => <li key={p}>{p}</li>)}
      </ol>
      <details>
        <summary>Megoldókulcs pontozással</summary>
        <ol>
          {KULCS.map((p) => <li key={p}>{p}</li>)}
        </ol>
        <p>Cél a korábbi évek továbbjutási szintjének gyakorlása, legalább 70 százalékos eredmény időre.</p>
      </details>
    </div>
  );
}
