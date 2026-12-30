// Történelmi nyomozó és Régészeti feltárás – tartalom. Rekonstruált oktatási anyag: a „bizonyítékok” összefoglalók, a lelőhelyek kitaláltak.
// Nyomozó: hat nyomból pontosan három támasztja alá közvetlenül az állítást; a why mindegyiknél megmondja, miért igen vagy miért nem.
export const CASES = [
  {
    id: 'nyomda-1848', title: 'A nyomda ügye', era: 'Pest, 1848',
    claim: '1848. március 15-én Pesten, még a Nemzeti Múzeum előtti gyűlés előtt, cenzori engedély nélkül nyomtatták ki a 12 pontot.',
    task: 'Keresd meg azt a három nyomot, amely együtt igazolja a helyszínt, a sorrendet és az engedély hiányát!',
    clues: [
      { icon: '🏠', t: 'A nyomda címe', x: 'Landerer és Heckenast nyomdája Pest belvárosában, a Hatvani utcában működött.', ok: true, why: 'A helyszínt igazolja: a nyomda Pesten volt.' },
      { icon: '📓', t: 'Egy résztvevő visszaemlékezése', x: 'Délelőtt a tömeg a nyomdához vonult. Dél körül készültek el az első lapok, a Múzeum elé délután háromra hívták az embereket.', ok: true, why: 'A sorrendet igazolja. Egy visszaemlékezés tévedhet, ezért érdemes más forrással is összevetni.' },
      { icon: '🖨️', t: 'A sajtógép lefoglalása', x: 'A szöveget nem vitték el a cenzorhoz. Irinyi József a nép nevében lefoglalta a sajtót, és a nyomdászok szedni kezdték a szöveget.', ok: true, why: 'Azt igazolja, hogy engedély nélkül nyomtattak.' },
      { icon: '📜', t: 'A 12 pont első pontja', x: '„Kívánjuk a sajtó szabadságát, censura eltörlését.”', ok: false, why: 'Ez követelés. Megmutatja, mit akartak, de azt nem bizonyítja, hogy a nyomtatás engedély nélkül történt.' },
      { icon: '🔓', t: 'Táncsics kiszabadítása', x: 'A tömeg még aznap átvonult Budára, és kiszabadította Táncsics Mihályt.', ok: false, why: 'Aznap történt, de a nyomtatás után, és a nyomtatás körülményeiről nem árul el semmit.' },
      { icon: '⚖️', t: 'Az 1848. évi sajtótörvény', x: 'Az április 11-én szentesített törvények között a sajtóról szóló törvény is szerepelt.', ok: false, why: 'Későbbi esemény: a törvényi szabályozást mutatja, nem azt, ami március 15-én történt.' },
    ],
    end: 'Egy összetett állítás minden eleméhez külön bizonyíték kell: hol, mikor és hogyan. Egy követelés vagy egy későbbi törvény nem pótolja ezeket.',
  },
  {
    id: 'korona', title: 'A korona rejtélye', era: 'Magyar Királyság, 11. század',
    claim: 'A ma ismert Szent Korona jelenlegi formájában nem lehetett az a korona, amellyel Szent Istvánt megkoronázták.',
    task: 'Keresd meg azt a három nyomot, amelyekből együtt, időrendi alapon következik az állítás!',
    clues: [
      { icon: '🖼️', t: 'Zománckép az alsó részen', x: 'A korona alsó, görög részén felirattal jelölt kép ábrázolja Dukász Mihály bizánci császárt és I. Géza magyar királyt.', ok: true, why: 'Ez köti össze a tárgyat két azonosítható uralkodóval.' },
      { icon: '📅', t: 'A két uralkodó évszámai', x: 'VII. Dukász Mihály 1071 és 1078 között, I. Géza 1074 és 1077 között uralkodott.', ok: true, why: 'Ebből tudjuk, hogy a képek az 1070-es években készültek.' },
      { icon: '⚰️', t: 'István halálának éve', x: 'Szent István 1038-ban halt meg.', ok: true, why: 'A képek több mint három évtizeddel István halála után készültek, vagyis a koronázásakor nem lehettek a koronán.' },
      { icon: '📖', t: 'A Hartvik-legenda', x: 'A 12. század eleji legenda szerint István a pápától kért és kapott koronát.', ok: false, why: 'A koronaküldés hagyományáról szól. Nem írja le a tárgyat, így a mai korona koráról sem ad adatot.' },
      { icon: '🧥', t: 'A koronázási palást felirata', x: 'A palástot felirata szerint 1031-ben István és Gizella készíttette.', ok: false, why: 'Egy másik koronázási jelvény korát adja meg. A korona ettől még lehet régebbi vagy fiatalabb.' },
      { icon: '✈️', t: 'A korona hazatérése', x: 'A koronázási jelvények 1978-ban tértek vissza az Egyesült Államokból Magyarországra.', ok: false, why: 'A tárgy 20. századi történetéhez tartozik, a készítéséről nem mond semmit.' },
    ],
    end: 'Egy tárgy nem lehet régebbi a rajta lévő, hozzá tartozó ábrázolásnál, hacsak azt nem később tették rá. A kutatók ezért vizsgálják külön a korona alsó és felső részét; az összeállítás pontos idejéről ma is vita folyik.',
  },
  {
    id: 'harangszo', title: 'A déli harangszó', era: 'Nándorfehérvár, 1456',
    claim: 'A harangozást III. Callixtus pápa eredetileg nem a nándorfehérvári győzelem emlékére rendelte el.',
    task: 'Keresd meg azt a három nyomot, amelyekből együtt következik az állítás!',
    clues: [
      { icon: '📜', t: 'A pápai bulla kelte', x: 'A harangozásról és imádságról rendelkező bullát 1456. június 29-én adták ki.', ok: true, why: 'Ez adja meg a rendelkezés időpontját.' },
      { icon: '⚔️', t: 'A döntő ütközet napja', x: 'A várat ostromló oszmán sereg fölött 1456. július 22-én arattak győzelmet Hunyadi János és Kapisztrán János csapatai.', ok: true, why: 'A győzelem több mint három héttel a bulla után történt.' },
      { icon: '🙏', t: 'A bulla célja', x: 'A szöveg szerint a harangszó imára hívja a híveket, hogy a keresztények segítséget kapjanak az oszmánok ellen.', ok: true, why: 'A bulla jövőbeli segítségért kér imát, nem egy megtörtént győzelemért ad hálát.' },
      { icon: '🕯️', t: 'Hunyadi halála', x: 'Hunyadi János 1456. augusztus 11-én járványban meghalt.', ok: false, why: 'Fontos esemény, de a bulla keltéről és céljáról nem tájékoztat.' },
      { icon: '⛪', t: 'Az Úr színeváltozásának ünnepe', x: 'A pápa 1457-ben az egész egyházban elrendelte ezt az ünnepet, a győzelem hírére emlékezve.', ok: false, why: 'Ez valóban a győzelemhez kötődik, de egy másik, későbbi rendelkezés.' },
      { icon: '🔔', t: 'A mai hagyomány', x: 'Magyarországon a déli harangszót ma a nándorfehérvári diadal emlékeként tartják számon.', ok: false, why: 'A későbbi emlékezetet mutatja. Attól, hogy ma így értelmezzük, az eredeti cél még más lehetett.' },
    ],
    end: 'A hagyomány nem alaptalan: a bulla több helyre a győzelem hírével egy időben jutott el, ezért a kettő összekapcsolódott. Az eredeti szándékot azonban a forrás kelte és szövege mutatja meg.',
  },
];

// Feltárás: leletenként három következtetés; csak az elsőt támasztja alá a lelet (a játék összekeveri), a többinél [szöveg, miért nem].
const T = 'Csak tárgyi forrás'; const F = 'Feliratos tárgy: tárgyi és írott forrás is'; const I = 'Írott forrás';
export const SITES = [
  {
    id: 'villa', title: 'Villa Pannoniában', era: 'Római kor, 1–4. század', icon: '🏛️',
    intro: 'Egy dunántúli szántóföldön római épület falai kerültek elő. Tisztítsd meg a szelvényeket, és döntsd el, mit árulnak el a leletek!',
    finds: [
      { icon: '🧱', t: 'Bélyeges tégla', g: 1, x: 'A téglába égetés előtt a LEG I AD bélyeget nyomták: az I. Adiutrix légió jele.', ok: 'A tégla a légió téglavetőjéből származik.', no: [['A légió ezen a helyen állomásozott.', 'A téglát el is szállíthatták. Ehhez tábor nyomai kellenének.'], ['A villa a légió parancsnokának háza volt.', 'A bélyeg a készítőt jelöli, nem az épület tulajdonosát.']] },
      { icon: '🍽️', t: 'Terra sigillata tál', g: 0, x: 'Fényes vörös bevonatú, díszes asztali edény töredéke. Ilyeneket itáliai, galliai és Rajna-vidéki műhelyekben készítettek nagy számban.', ok: 'Az itt élőkhöz távolabbi műhelyek árui is eljutottak.', no: [['Az edényt a villa saját fazekasműhelye készítette.', 'A lelőhely nem azonos a készítés helyével. Műhelyre kemence vagy selejt utalna.'], ['A villában Itáliából betelepült család élt.', 'Egy edény gazdát cserélhet: a használó származását nem mutatja meg.']] },
      { icon: '🪙', t: 'Érme a padló alatt', g: 1, x: 'I. Constantinus császár érméje a padló alapozásából, a sértetlen felület alól került elő.', ok: 'A padló nem készülhetett az érme verése előtt.', no: [['A padló az érme verésének évében készült.', 'Az érme évekig foroghatott, mielőtt a földbe került. Csak a legkorábbi időpontot adja meg.'], ['A villa legrégebbi falai is Constantinus korából valók.', 'Az érme ezt az egy padlót keltezi. A falak lehetnek korábbiak.']] },
      { icon: '🔥', t: 'Téglaoszlopok a padló alatt', g: 0, x: 'Alacsony téglaoszlopok sora tartotta a padlót, közöttük korom: a meleg levegő a padló alatt áramlott.', ok: 'Az épületben volt padlófűtéses helyiség.', no: [['A villa minden helyiségét padlóról fűtötték.', 'Egy helyiségből nem következtethetünk az egész épületre.'], ['Az épület nyilvános fürdőként működött.', 'Padlófűtés magánházakban is volt. A fürdőhöz medence, vízvezeték nyoma kellene.']] },
      { icon: '🦴', t: 'Állatcsontok vágásnyomokkal', g: 0, x: 'Szarvasmarha, sertés és baromfi csontjai egy hulladékgödörből, éles eszköz nyomaival.', ok: 'A lakók ezeknek az állatoknak a húsát feldolgozták.', no: [['Az itt élők étrendjének nagyobb része hús volt.', 'A csont jobban megmarad, mint a növényi étel, ezért az arányokra nem következtethetünk belőle.'], ['Itt rendszeresen állatáldozatot mutattak be.', 'A hulladékgödör konyhai maradékra utal. Áldozathoz oltár vagy szentély nyoma kellene.']] },
      { icon: '🌑', t: 'Égett réteg tetőcserepekkel', g: null, x: 'A padlón hamu és faszén, fölötte lezuhant, átégett tetőcserepek.', ok: 'Az épület feltárt részén tűz pusztított.', no: [['A villát ellenséges támadás gyújtotta fel.', 'A tűz oka a hamuból nem derül ki. Támadásra fegyverek vagy több egykorú égésnyom utalna.'], ['A tűz után soha többé nem laktak a környéken.', 'A réteg csak erről az épületről szól, a környékről nem.']] },
    ],
    layers: ['Érintetlen altalaj', 'Padló és alapozás, benne Constantinus érméje', 'Égett réteg lezuhant tetőcserepekkel', 'Feltöltődés középkori cserepekkel', 'Mai szántott talaj'],
    groups: [T, F],
    end: 'Amit tudunk: a padló Constantinus idejében vagy később készült, az épület leégett, a lakók távoli műhelyek áruit is használták. Amit nem tudunk: ki lakott itt, és mi okozta a tüzet.',
  },
  {
    id: 'falu', title: 'Elpusztult falu', era: 'Árpád-kor, 13. század', icon: '🛖',
    intro: 'Egy alföldi dombon középkori falu nyomai látszanak. Tárd fel a házakat, és vizsgáld meg, mi történhetett a közösséggel!',
    finds: [
      { icon: '🛖', t: 'Földbe mélyített ház', g: 0, x: 'Téglalap alakú, félig földbe mélyített lakóház padlója, az egyik sarkában agyagból készült kemencével.', ok: 'A házban állandó tűzhely szolgált főzésre vagy fűtésre.', no: [['A falu minden háza így épült.', 'Egy ház nem képviseli az egész falut. Ehhez több házat kell feltárni.'], ['A lakók vándorló életmódot folytattak.', 'A beépített kemence éppen tartós megtelepedésre utal.']] },
      { icon: '⛪', t: 'Templom alapja sírokkal', g: 0, x: 'Kis, félköríves szentélyű kőtemplom alapfalai, körülötte kelet–nyugati tájolású sírok.', ok: 'A közösségnek keresztény temploma és temetője volt.', no: [['A templomot Szent István rendeletére építették.', 'A rendelet ismert, de az alapfal nem mondja meg, mikor és kinek a parancsára épült.'], ['A falu püspöki székhely volt.', 'Egy kis falusi templom erre nem utal. A püspökségeket írott források is említik.']] },
      { icon: '🪙', t: 'Érme az égett padlón', g: 1, x: 'IV. Béla ezüstdenárja a ház padlóján feküdt, a ráomlott égett tető alatt.', ok: 'A ház az érme verése után pusztult el.', no: [['A ház az érme verésének évében pusztult el.', 'Az érme évekig foroghatott. Csak a legkorábbi lehetséges időpontot adja meg.'], ['A házat IV. Béla uralkodása alatt építették.', 'Az érme a ház használatáról és pusztulásáról szól. Az építés korábbi is lehet.']] },
      { icon: '⛏️', t: 'Vaseszközök egy veremben', g: 0, x: 'Ekevas, sarló és kasza egymásra rakva, egy letakart veremben.', ok: 'A tulajdonosok földműveléshez használt eszközöket tettek el.', no: [['Az eszközöket a falu kovácsa itt készítette.', 'Műhelyre salak, üllő vagy félkész darab utalna.'], ['Az eszközöket a tatárok elől rejtették el.', 'Lehetséges, de a veremből ez nem derül ki. Egyszerű tárolás is lehetett.']] },
      { icon: '📜', t: 'Oklevél a faluról', g: 2, x: 'Egy 1260 körüli oklevél összefoglalása: a király a „lakóitól megfosztott földet” új birtokosnak adja.', ok: 'Az oklevél kiadásakor a földet lakatlannak tekintették.', no: [['Az oklevél megnevezi, ki pusztította el a falut.', 'A szöveg csak az állapotot említi, az okát nem.'], ['A falut az adományozás után azonnal újranépesítették.', 'Az adományozás szándékot mutat. A betelepülésre más forrás kellene.']] },
      { icon: '🌾', t: 'Elszenesedett gabonaszemek', g: 0, x: 'Búza és köles szemei egy tárolóverem alján. Az égés őrizte meg őket.', ok: 'A falu lakói búzát és kölest is tároltak.', no: [['A lakók kizárólag ezt a két gabonát termesztették.', 'Más növények maradványai elpusztulhattak vagy máshol lehetnek.'], ['A gabonát távoli vásárokról szerezték be.', 'A szemekből ez nem látszik. Az ekevas és a sarló inkább helyi termesztésre utal.']] },
    ],
    layers: ['Érintetlen altalaj', 'A ház padlója és kemencéje', 'Égett omladék, alatta IV. Béla érméje', 'Lassan felhalmozódott, lelet nélküli talaj', 'Mai szántott talaj'],
    groups: [T, F, I],
    end: 'Az égett ház, IV. Béla érméje és az oklevél együtt összeegyeztethető az 1241–42-es tatárjárással. Ez valószínű magyarázat, de egyik lelet sem bizonyítja önmagában: a régész több, egymástól független nyomból következtet.',
  },
];
