// A 2017–2026 közötti magyar nyelvű történelem érettségi írásbelik feladatai altémánként (40 feladatlap, vizsgaidőszakonként és szintenként egy).
// Forrás: az Oktatási Hivatal feladatlapjai, a Történelemtanárok oldalának gyűjteményéből (tortenelemtanarok.hu). Kiolvasva 2026. december 23-án.
// Soronként a 12 rövid feladat, majd az esszék: [téma, altéma]. Az altémába sorolást a KorTér végezte a követelményrendszer szerint.
// Azonosító: t (tavasz) vagy o (ősz) + év. Esszéknél a sorrend: középszint 2 rövid, 2 hosszú; emelt szint 2 rövid, 2 hosszú, 2 komplex.
const sor = (s) => s.trim().split('\n').map((x) => { const [tema, al] = x.trim().split(' @'); return { tema, al }; });

const KOZEP = {
  t2017: `Julius Caesar @1.1
Középkori város @2.2
Hunyadi Mátyás uralkodása @2.6
Kora újkori gazdaság @3.1
18. századi demográfiai változások @3.5
Emberi és polgári jogok nyilatkozata @4.1
1848-as magyar forradalom @4.4
Sztálini diktatúra @5.4
A két világháború közti Magyarország @5.5
A hidegháború kialakulása @6.1
Határon túli magyarság a második világháború után @7.3
Magyarországi romák @7.3
Ókori görög hitvilág @1.3
A második világháború kirobbanása @5.7
Tatárjárás @2.5
Nehézipar a dualizmus korában @4.8`,
  o2017: `A keresztény vallás @1.3
Középkori uradalom @2.2
Hunyadi Mátyás uralkodása @2.6
Angol alkotmányos monarchia @3.6
Törökellenes küzdelmek @3.3
A 19. század politikai eszméi @4.1
Az 1848-as áprilisi törvények @4.4
A nácizmus története @5.4
A magyar gazdaság az első világháború után @5.5
Környezetszennyezés @7.1
Lakosságcsere @6.3
A háztartások pénzügyei @P
Az első ipari forradalom @4.2
A sztálini terror @5.4
Magyarország népessége a 18. században @3.5
A magyarországi holokauszt @5.9`,
  t2018: `A kereszténység születése @1.3
Az iszlám vallás @2.1
Az Árpád-kor @2.5
A kapitalista gazdaság kibontakozása @3.1
A Rákóczi-szabadságharc okai @3.3
Szövetségi rendszerek az első világháború előtt @4.7
A dualizmus kori magyar gazdaság @4.8
Az első világháború @5.1
Magyarország a két világháború között @5.5
Az ENSZ @6.1
Az 1956-os forradalom utáni események @6.4
A jelenkori Magyarország @7.2
Az első ipari forradalom @4.2
A keleti blokk gazdasága @6.1
Etnikai változások Magyarországon a 18. században @3.5
A magyarországi nyilasuralom @5.8`,
  o2018: `Az ókori görög kultúra emlékei @1.2
Az iszlám vallás @2.1
A magyar államalapítás @2.5
A katolikus megújulás @3.2
Erdély a 16–17. században @3.4
Szövetségi rendszerek az első világháború előtt @4.7
A dualizmus kori Magyarország @4.8
A második világháború előzményei @5.7
Magyarország a második világháborúban @5.8
Jugoszlávia felbomlása @6.2
A magyarországi kommunista diktatúra @6.3
A mai magyar választási rendszer @7.2
Julius Caesar egyeduralma @1.1
A második világháborút követő események @6.1
Reformkor, jobbágykérdés @4.3
Az ellenforradalmi rendszer konszolidációja @5.5`,
  t2019: `Az ókori Athén @1.1
A középkori európai zsidóság @2.2
Az Árpád-kor @2.5
A kapitalista világgazdaság @3.1
Törökellenes küzdelmek a 16. században @3.3
A második ipari forradalom @4.5
A dualizmus kori társadalom @4.8
Az első világháború @5.1
A két világháború közötti magyar társadalom @5.6
A kétpólusú világrend megszűnése @6.2
A határon túli magyarság @7.3
A háztartások pénzügyei @P
A középkori uradalom @2.2
Sztálini propaganda és ideológia @5.4
I. (Szent) István uralkodása @2.5
A trianoni béke következményei @5.3`,
  o2019: `Az ókori Róma @1.1
Középkori építészeti stílusok @2.3
Hunyadi Mátyás uralkodása @2.6
A reformáció @3.2
A 18. századi Magyarország népessége @3.5
A 19–20. századi politikai eszmék @4.1
A dualizmus kori Magyarország @4.8
A második világháború előzményei @5.7
A magyarországi antiszemitizmus @5.6
Az Európai Unió @7.1
A Kádár-korszak @6.5
Az emberi jogok @7.2
Középkori céhek és városi élet @2.2
Az ENSZ működése @6.1
Magyarország a 18. században @3.5
A Rákosi-korszak @6.3`,
  t2020: `Az antikvitás kultúrája @1.2
A középkori céhek @2.2
Hunyadi Mátyás külpolitikája @2.6
A nagy földrajzi felfedezések @3.1
A 18. századi Magyarország népessége @3.5
Az első ipari forradalom @4.2
A dualizmus kori nemzetiségi politika @4.9
A Szovjetunió a két világháború között @5.4
A zsidóság helyzete a két világháború közötti Magyarországon @5.6
A hidegháború keleti és nyugati blokkja @6.1
A Kádár-korszak mindennapjai @6.5
A magyarországi romák @7.3
A kereszténység születése @1.3
A második világháború előzményei @5.7
I. Károly gazdasági reformjai @2.6
Az 1956-os forradalom @6.4`,
  o2020: `Görög hitvilág @1.3
A középkor művészete @2.3
I. Károly gazdasági reformjai @2.6
Angol alkotmányos monarchia @3.6
A magyarországi reformáció kulturális hatásai @3.2
Szövetségi rendszerek az első világháború előtt @4.7
A reformkor @4.3
Németország a két világháború között @5.4
A két világháború közötti magyar társadalom @5.6
Az Európai Unió @7.1
A Rákosi-korszak @6.3
Szociális ellátórendszerek @7.2
Az iszlám vallás születése @2.1
A Szovjetunió felbomlása @6.2
II. József reformjai @3.5
A bethleni konszolidáció @5.5`,
  t2021: `Az athéni demokrácia @1.1
Középkori építészet @2.3
Hunyadi Mátyás uralkodása @2.6
A kora újkori Európa gazdasága @3.1
Magyarország a 18. században @3.5
A szövetségi rendszerek kialakulása @4.7
Az 1848–49-es forradalom és szabadságharc @4.4
A második világháború kirobbanása @5.7
A Horthy-korszak társadalma @5.6
Németország újraegyesülése @6.2
A Kádár-korszak mindennapjai @6.5
A jelenkori Magyarország politikai intézményei @7.2
A hűbériség @2.2
A szovjet rendszer ideológiája @5.4
Török terjeszkedés Buda elfoglalásától 1568-ig @3.3
A dualizmus kori ipar fejlődése @4.8`,
  o2021: `Az ókori Róma @1.1
Az egyházszakadás és a pápaság @2.3
A tatárjárás @2.5
A reformáció és a katolikus megújulás @3.2
A török hódítás Magyarországon @3.3
Az első ipari forradalom @4.2
Nemzetiségi kérdés a dualizmusban @4.9
A hitleri gazdaságpolitika @5.4
Magyarország külpolitikája a két világháború között @5.5
A globális gazdaság @7.1
A Rákosi-korszak társadalma @6.3
A háztartások pénzügyei @P
Az angol alkotmányos monarchia @3.6
A szocialista országok gazdasága @6.1
A Rákóczi-szabadságharc @3.3
Magyarország a második világháborúban @5.8`,
  t2022: `A zsidó vallás @1.3
A reneszánsz kultúra @2.3
Hunyadi Mátyás @2.6
A reformáció @3.2
Magyarország a 16. században @3.3
A 19. századi politikai eszmék @4.1
A reformkori Magyarország @4.3
Szovjet-orosz történelem a két világháború között @5.4
A Horthy-korszak társadalma @5.6
A hidegháború kora @6.1
A Rákosi-korszak @6.3
A magyarországi romák @7.3
Athéni demokrácia @1.1
A második ipari forradalom, autógyártás @4.5
Tatárjárás @2.5
A Kádár-korszak gazdaságpolitikája és életszínvonala @6.5`,
  o2022: `A keresztény vallás születése @1.3
Középkori építészeti stílusok @2.3
A honfoglalás @2.4
A kapitalista gazdaság kialakulása @3.1
A Rákóczi-szabadságharc @3.3
Szövetségi rendszerek az első világháború előtt @4.7
A dualizmus kora @4.8
A náci Németország @5.4
A Horthy-korszak @5.5
A hidegháború kora @6.1
A Kádár-korszak @6.5
A háztartások pénzügyei @P
A reformáció @3.2
Hátország az első világháborúban @5.1
Mária Terézia @3.5
Magyarország a második világháborúban @5.8`,
  t2023: `A kereszténység @1.3
Középkori építészet @2.3
Hunyadi Mátyás uralkodása @2.6
A felvilágosodás @3.6
A Rákóczi-szabadságharc @3.3
Az első ipari forradalom @4.2
Az osztrák–magyar kiegyezés @4.8
A sztálini Szovjetunió @5.4
A trianoni békediktátum @5.3
Az Európai Unió @7.1
Az 1956-os forradalom @6.4
Szociális ellátórendszer @7.2
Julius Caesar egyeduralma @1.1
Az auschwitzi koncentrációs tábor @5.9
Széchenyi István gyakorlati tevékenysége @4.3
A magyarországi rendszerváltozás @6.6`,
  o2023: `Julius Caesar @1.1
A középkori városok @2.2
I. Károly gazdasági reformjai @2.6
Az angol alkotmányos monarchia @3.6
18. századi demográfiai változások @3.5
A második ipari forradalom @4.5
Az 1848–49-es szabadságharc @4.4
Az első világháborút lezáró békék @5.3
A Horthy-korszak @5.5
Az ENSZ @6.1
A határon túli magyarság @7.3
A magyarországi romák @7.3
Az iszlám vallás tanításai @2.1
A keleti blokk gazdasága @6.1
Széchenyi István programja @4.3
Az 1956-os forradalom kirobbanása @6.4`,
  t2024: `A kereszténység elterjedése @1.3
Az iszlám és az arab terjeszkedés @2.1
Hunyadi Mátyás uralkodása @2.6
A barokk stílus @3.2
A Rákóczi-szabadságharc @3.3
Az első ipari forradalom @4.2
A reformkori Magyarország gazdasága @4.3
A Horthy-korszak @5.5
Az első világháború @5.1
Németország újraegyesítése @6.2
A Kádár-korszak @6.5
Magyarország 1945 utáni demográfiája @7.3
Az angol parlament szerepe @3.6
A második világháború kirobbanása @5.7
Az Erdélyi Fejedelemség etnikai és vallási viszonyai @3.4
A gazdasági rendszerváltoztatás @6.6`,
  o2024: `A kereszténység főbb tanításai @1.3
Az iszlám vallás @2.1
A tatárjárás @2.5
Az angol alkotmányos monarchia @3.6
A mohácsi csata @3.3
Az 1848-as forradalom @4.4
A polgári állam jellemzői @4.7
A Horthy-korszak @5.5
A holokauszt @5.9
A hidegháború kora @6.1
A magyarországi rendszerváltoztatás @6.6
A mai magyar állam intézményei @7.2
A liberalizmus @4.1
Az első világháború @5.1
Magyarország újranépesülése @3.5
A Rákosi-korszak gazdaságpolitikája @6.3`,
  t2025: `Görög és római építészet @1.2
Az iszlám vallás @2.1
Hunyadi Mátyás háborúi @2.6
A korai kapitalizmus @3.1
A magyarországi katolikus megújulás @3.2
Az első ipari forradalom @4.2
A zsidó emancipáció @4.8
A második világháború @5.7
A Tanácsköztársaság @5.2
A hidegháború @6.1
A Rákosi-korszak gazdaságpolitikája @6.3
A mai Magyarország nemzetiségei @7.3
A liberalizmus célkitűzései @4.1
Európa népességének változása @7.1
A Rákóczi-szabadságharc @3.3
A bethleni konszolidáció @5.5`,
  o2025: `Az ókori Athén @1.1
Az arab hódítás @2.1
Kalandozások a 10. században @2.4
A felvilágosodás államelméletei @3.6
A mohácsi csata @3.3
Az első ipari forradalom @4.2
A dualizmus nemzetiségei @4.9
Trianon gazdasági következményei @5.3
A második világháború @5.7
A Kádár-korszak @6.5
A gazdasági rendszerváltoztatás @6.6
A jelenkori világ demográfiája @7.1
A korai kapitalizmus társadalmi hatásai @3.1
A nemzetiszocialista fajelmélet @5.4
IV. Béla uralkodása @2.5
A Rákosi-korszak gazdaságpolitikája @6.3`,
  t2026: `Görög és római építészet @1.2
A középkori egyház @2.3
A honfoglalás @2.4
A reformáció @3.2
A várháborúk kora @3.3
A 19. századi eszmék @4.1
A dualizmus etnikai viszonyai @4.9
A Szovjetunió a két világháború között @5.4
A magyarországi holokauszt @5.9
A német kérdés a második világháború után @6.1
A Kádár-korszak kultúrpolitikája @6.5
A jelenkori Magyarország nemzetiségei @7.3
A céhek @2.2
Németország terjeszkedése 1938-ban @5.7
I. Károly uralkodása @2.6
A Rákosi-diktatúra @6.3`,
  o2026: `A kereszténység @1.3
Az iszlám vallás @2.1
I. (Anjou) Károly uralkodása @2.6
A korai kapitalizmus @3.1
A mohácsi csata @3.3
Az Emberi és polgári jogok nyilatkozata @4.1
A kiegyezés @4.8
A nemzetiszocialista Németország gazdasága @5.4
A Horthy-korszak @5.5
A keleti tömb felbomlása @6.2
Magyarország a második világháború után @6.3
A határon túli magyarok @7.3
A jobbágyok jogai és kötelezettségei az uradalomban @2.2
A villamos energia szerepe a második ipari forradalomban @4.5
Kossuth Lajos reformkori programja @4.3
Nagy Imre szerepe 1956-ban @6.4`,
};

const EMELT = {
  t2017: `Görög–római hitvilág @1.3
A középkori városok társadalma @2.2
A középkori Magyarország társadalma @2.6
A 16. századi európai gazdaság @3.1
Erdély a 16. században @3.4
Az ipari forradalmak kora @4.2
A reformkori Magyarország @4.3
Sztálini gazdaságpolitika @5.4
Magyar oktatáspolitika @5.6
A globális világ jelenségei @7.1
Magyarország gazdasága a rendszerváltás után @6.6
A munkaszerződés @P
A középkori jobbágyság @2.2
Az Európai Unió gazdasága @7.1
Tatárjárás és újjáépítés @2.5
A mai magyar demokrácia @7.2
Magyar–török küzdelmek @3.3
Kommunista és nemzetiszocialista ideológia @5.4`,
  o2017: `Ókori görög kultúra @1.2
Az Oszmán Birodalom @2.1
A magyarországi Anjou-kor @2.6
Francia abszolutizmus @3.6
Bethlen Gábor uralkodása @3.4
Az egységes Németország születése @4.7
A reformkori Magyarország @4.3
A fasiszta Olaszország @5.4
A Horthy-korszak gazdaságtörténete @5.5
Az ENSZ felépítése és működése @6.1
A Rákosi-korszak @6.3
A mai Magyarország nemzetiségei @7.3
Nemesfém beáramlása Európába @3.1
Az amerikai–vietnámi háború @6.1
A Rákóczi-szabadságharc @3.3
Budapest világvárossá válása @4.8
Magyarország külpolitikája @5.5
A kereszténység és az iszlám fő tanai @2.1`,
  t2018: `A zsidó vallás @1.3
Középkori építészeti stílusok @2.3
A 14. századi magyar társadalom @2.6
Az Amerikai Egyesült Államok születése @3.6
A magyarországi reformáció @3.2
Az első ipari forradalom társadalmi hatásai @4.2
A reformkori rendi országgyűlés @4.3
A világgazdasági válság @5.4
Magyarország az első világháborúban @5.1
Az Európai Unió @7.1
Magyarország a második világháború után @6.3
A pénzpiac @P
XIV. Lajos uralkodása @3.6
Mussolini külpolitikája @5.4
A török–magyar együttélés @3.3
A dualizmus kori polgári állam @4.8
20. századi földtulajdonviszonyok @5.5
Nagy Károly és Szent István állama @2.5`,
  o2018: `Görög hitvilág @1.3
A középkori angol állam @2.2
Luxemburgi Zsigmond külpolitikája @2.6
18. századi nagyhatalmi konfliktusok @3.6
Az újkori Magyarország népessége @3.5
Az első ipari forradalom @4.2
A dualizmus kori Magyarország @4.8
Az első világháborút lezáró békerendszer @5.3
A világválság magyarországi hatásai @5.5
India 20. századi története @6.1
A Kádár-rendszer válsága @6.5
Az állam gazdasági szerepvállalása @P
A spanyol gyarmatosítás @3.1
Az európai integráció története @7.1
I. (Szent) László @2.5
Magyarország demográfiája @7.3
A Szovjetunió külpolitikája @6.1
Abszolutizmus és felvilágosult abszolutizmus @3.6`,
  t2019: `A zsidó vallás @1.3
A kereszténység középkori története @2.3
Könyves Kálmán uralkodása @2.5
Anglia a 17–18. században @3.6
Török berendezkedés Magyarországon @3.3
A második ipari forradalom kora @4.5
Az 1848–49-es szabadságharc @4.4
A Szovjetunió gazdasága a két világháború között @5.4
Magyarország 1918–1919-ben @5.2
A hidegháború @6.1
Magyarország 1945 utáni demográfiája @7.3
A háztartások pénzügyei @P
A merkantilizmus @3.6
A nemzetiszocialista ideológia @5.4
Hunyadi Mátyás @2.6
A Kádár-rendszer válsága @6.5
A távol-keleti gyarmatosítás @4.7
A Rákóczi-szabadságharc és az amerikai függetlenségi háború @3.3`,
  o2019: `Az ókori zsidóság @1.3
A középkori Európa gazdasága @2.2
Hunyadi János törökellenes harcai @2.6
Az Amerikai Egyesült Államok születése @3.6
Magyarország népessége a 17–18. században @3.5
A 19. századi politikai eszmék @4.1
A reformkori Magyarország @4.3
A sztálini gazdaságpolitika @5.4
A Horthy-korszak társadalma @5.6
A hidegháború @6.1
A Kádár-kori eladósodás @6.5
A pénzpiac működése @P
A keleti kereszténység @2.3
Hátország az első világháborúban @5.1
Az Anjou-kor társadalma @2.6
Az erdélyi magyarság @7.3
Magyarország 20. századi közjogi helyzete @5.5
Széchenyi és Kossuth reformprogramja @4.3`,
  t2020: `Az ókori Kelet kultúrája @1.2
Az Oszmán Birodalom @2.1
Az Aranybulla @2.5
A kora újkori gyarmatosítás @3.1
Felekezeti viszonyok és a türelmi rendelet @3.5
A 19. század politikai eszméi @4.1
A reformkori Magyarország @4.3
A második világháború @5.7
Magyarország gazdasága a két világháború között @5.5
A második világháború utáni egyetemes történelem @6.1
A Rákosi-korszak mindennapjai @6.3
Az állam gazdasági szerepvállalása @P
Az Amerikai Egyesült Államok megalakulása @3.6
A jelenkori világgazdaság ellentmondásai @7.1
I. László és Kálmán uralkodása @2.5
Az egypárti diktatúra kiépítése @6.3
Az uralkodó és a rendek viszonya a 15–16. században @2.6
A trianoni és a párizsi béke @5.3`,
  o2020: `A kereszténység @1.3
A középkori művelődés @2.3
A középkori magyar történelem @2.5
A felvilágosodás eszméi @3.6
Bethlen Gábor fejedelemsége @3.4
A 19. század eszméi @4.1
Magyarország a dualizmusban @4.8
Az első világháború @5.1
Magyarország a két világháború között @5.5
A hidegháború @6.1
A határon túli magyarság @7.3
Gazdasági ismeretek @P
A francia rendi állam @2.2
A nagy gazdasági világválság @5.4
Mária Terézia reformjai @3.5
A magyarországi rendszerváltozás @6.6
A magyar zsidóság története @5.6
A gyarmatosítás története @3.1`,
  t2021: `Az ókori Róma @1.1
A Frank Birodalom @2.2
A középkori Magyarország @2.5
Az Amerikai Egyesült Államok létrejötte @3.6
A Rákóczi-szabadságharc @3.3
Az ipari forradalom @4.2
Magyarország a dualizmusban @4.8
Az első világháború @5.1
Magyarország 1918 és 1945 között @5.5
A hidegháború @6.1
A magyar rendszerváltozás @6.6
A mai magyar állam működése @7.2
A középkori egyetemek @2.3
A szovjet ipar fejlődése @5.4
A 18. századi népességnövekedés @3.5
Az állam újraelosztó szerepe @P
A magyar haderő története 1848–1920 @4.4
A nyugati és a keleti egyház @2.3`,
  o2021: `Ókori keleti kultúra @1.2
Középkori kultúra @2.3
Az Árpád-kori társadalom @2.5
Kora újkori gazdaságtörténet @3.1
Mária Terézia gazdaságpolitikája @3.5
A szocializmus irányzatai @4.6
A reformkori társadalom @4.3
A gazdasági világválság @5.4
Magyarország 1918–1920 @5.2
A gyarmati rendszer felbomlása @6.1
A Kádár-korszak gazdaságpolitikája @6.5
A mai Magyarország társadalma @7.3
Az angol rendiség @2.2
A második ipari forradalom @4.5
Hunyadi János törökellenes harcai @2.6
Nemzetiségi kérdés a dualizmusban @4.9
Magyar külpolitika 1944-től az ezredfordulóig @6.6
A harmincéves és a spanyol örökösödési háború @3.6`,
  t2022: `Ókori görög filozófia @1.2
A reneszánsz kultúra @2.3
Az Aranybulla @2.5
A katolikus megújulás @3.2
A Rákóczi-szabadságharc @3.3
A második ipari forradalom @4.5
A reformkori Magyarország @4.3
Az első világháborút lezáró békerendszer @5.3
A Horthy-korszak @5.5
A hidegháború @6.1
Az 1956-os forradalom @6.4
A háztartás pénzügyei @P
Amerika gyarmatosítása @3.1
A hitleri Németország @5.4
Mária Terézia és II. József intézkedései @3.5
A Rákosi-korszak gazdaságpolitikája @6.3
Az Oszmán Birodalom feltartóztatása @2.6
Németország a világháborúk kitörésekor @5.7`,
  o2022: `Az ókori görög kultúra @1.2
A középkori kereszténység @2.3
I. Lajos törvényei @2.6
A 18. századi nagyhatalmi konfliktusok @3.6
A török hódoltság @3.3
Az imperializmus kora @4.7
Az 1848–49-es szabadságharc @4.4
A második világháború @5.7
Magyarország a két világháború között @5.5
Az Európai Unió @7.1
Határon túli magyarok @7.3
A vállalkozások @P
Augustus uralma @1.1
Az első világháborút lezáró békerendszer @5.3
Hunyadi Mátyás reformjai @2.6
A magyar gazdaság szovjetizálása @6.3
Választási rendszer és választójog @7.2
A középkori és a felvilágosult világkép @3.6`,
  t2023: `Az antikvitás kultúrája @1.2
A középkori egyház @2.3
A középkori Magyarország gazdasága @2.6
A földrajzi felfedezések következményei @3.1
Magyarország a 18. században @3.5
Az ipari forradalmak társadalmi hatásai @4.2
Az áprilisi törvények @4.4
A Szovjetunió gazdasága a két világháború között @5.4
A trianoni béke hatásai @5.3
A globális világgazdaság @7.1
Magyarország szovjetizálása @6.3
Az állam gazdasági szerepe @P
A reformáció @3.2
A két világháború közötti világgazdaság @5.4
I. (Szent) László uralkodása @2.5
A bethleni konszolidáció @5.5
Németország területi változásai @4.7
A muhi és a mohácsi csata @3.3`,
  o2023: `A kereszténység születése @1.3
A középkori társadalom @2.2
Az Anjou-kori társadalom @2.6
Az Egyesült Államok létrejötte @3.6
A 18. századi magyar történelem @3.5
Az első ipari forradalom társadalmi hatásai @4.2
A dualizmus kori társadalom @4.8
A második világháború @5.7
Klebelsberg Kunó kultúrpolitikája @5.6
A keleti és a nyugati blokk gazdasága @6.1
Magyarország 1945 utáni demográfiája @7.3
A szociális ellátórendszer @7.2
A katolikus megújulás @3.2
A 19. századi brit gyarmatosítás @4.7
A honfoglalás @2.4
A világválság hatásai Magyarországon @5.5
A magyar ipar 1867–1953 @4.8
Caesar és Augustus uralma @1.1`,
  t2024: `Augustus uralkodása @1.1
A középkori szerzetesrendek @2.3
Hunyadi János török elleni küzdelmei @2.6
A kora újkori gazdaság @3.1
A török kiűzése @3.3
A 19. századi nyugat-európai társadalmak @4.2
Az 1848-as magyar forradalom @4.4
Az 1929-es világgazdasági válság @5.4
Magyarország az első világháború után @5.2
A kétpólusú világrend megszűnése @6.2
Magyarország a második világháború után @6.3
Választási rendszer @7.2
A hűbéri rendszer @2.2
Az első világháború @5.1
A reformkori Magyarország @4.3
A trianoni békediktátum @5.3
A nyugati keresztény egyház kialakulása @2.3
I. Károly és Hunyadi Mátyás @2.6`,
  o2024: `A római jog elvei @1.2
A lovagi kultúra @2.3
A középkori magyar társadalom @2.6
Kora újkori gazdasági változások @3.1
A Bocskai-felkelés @3.3
A reformkor fő kérdései @4.3
19. századi munkásmozgalmak @4.6
Olaszország a két világháború között @5.4
Magyarország a második világháborúban @5.8
A hidegháború @6.1
A Kádár-korszak @6.5
Határon túli magyarok @7.3
A hűbériség @2.2
A második ipari forradalom @4.5
A török kiűzése @3.3
Az egypárti diktatúra kiépítése @6.3
A Magyar Királyság középkori külpolitikája @2.6
Az áprilisi törvények és a kiegyezés @4.8`,
  t2025: `Az ókori Róma @1.1
A középkori egyház @2.3
Az Anjou-kor @2.6
A kora újkori Magyarország gazdasága @3.3
A francia forradalom kora @4.1
Az első ipari forradalom @4.2
A dualizmus kori társadalom @4.8
Az első világháború @5.1
A magyarországi holokauszt @5.9
A hidegháború @6.1
A piacgazdaságra való áttérés @6.6
Az európai integráció állomásai @7.1
A felvilágosodás világképe @3.6
A világgazdasági válság @5.4
Szent István egyházszervezése @2.5
Magyarország népessége 1945–1980 @7.3
Magyarország területi változásai a 20. században @5.3
A brit és az amerikai államszervezet @3.6`,
  o2025: `A Hun Birodalom @2.4
A középkori szerzetesség @2.3
I. (Nagy) Lajos külpolitikája @2.6
16–17. századi világkereskedelem @3.1
Magyarország a 17. században @3.3
Az Amerikai Egyesült Államok @4.7
A gazdasági kiegyezés @4.8
Németország a két világháború között @5.4
Magyarország az első világháború után @5.2
A német kérdés a hidegháborúban @6.1
A Kádár-korszak gazdaságpolitikája @6.5
Romániai magyarság @7.3
A pénz megjelenése @1.2
Francia gyarmatosítás @4.7
Mária Terézia és II. József intézkedései @3.5
A területi revízió lépései @5.8
A magyar kormányzati eszmék 1867–1945 @5.5
A Bocskai-felkelés és a Rákóczi-szabadságharc @3.3`,
  t2026: `A zsidó vallás @1.3
A középkori rendi monarchia @2.2
I. Károly uralkodása @2.6
A reformáció tanai @3.2
A Bocskai-felkelés @3.3
Az első ipari forradalom @4.2
A dualizmus gazdaságpolitikája @4.8
Olaszország a két világháború között @5.4
Magyarország a második világháborúban @5.8
Hidegháborús konfliktusok @6.1
Magyarország gazdasága 1945 után @6.3
Magyarország demográfiája @7.3
Az amerikai elnöki tisztség @3.6
A bolsevik hatalomátvétel @5.2
Mária Terézia rendeletei @3.5
Az 1956-os forradalom nemzetközi háttere @6.4
A kapitalizmus története @4.2
A reformkor és a dualizmus népessége @4.8`,
  o2026: `Augustus uralkodása @1.1
Az iszlám vallás @2.1
Hunyadi Mátyás @2.6
Magyarország gazdasága a 16–17. században @3.3
A felvilágosodás kora @3.6
A munkásmozgalom és a szocialista eszme @4.6
A reformkori Magyarország @4.3
Az első világháború @5.1
A Horthy-korszak társadalma @5.6
Németország újraegyesítése @6.2
Az 1956-os forradalom @6.4
A hazai nemzetiségek @7.3
Ókori írások @1.2
A második ipari forradalom társadalmi hatásai @4.5
A középkori magyar egyház @2.5
A Kádár-korszak gazdasága @6.5
A trónutódlás kérdése Magyarországon @2.6
Magyarország a két világháború után @5.3`,
};

const TIPUS = { kozep: ['rovid', 'rovid', 'hosszu', 'hosszu'], emelt: ['rovid', 'rovid', 'hosszu', 'hosszu', 'komplex', 'komplex'] };
// minden feladat egy rekord: { szint, ev, idoszak: 'tavasz'|'osz', sor, resz: 'feladat'|'rovid'|'hosszu'|'komplex', tema, al }
export const VIZSGAFELADATOK = Object.entries({ kozep: KOZEP, emelt: EMELT }).flatMap(([szint, lapok]) => Object.entries(lapok).flatMap(([k, s]) => sor(s).map((x, i) => ({
  szint, ev: Number(k.slice(1)), idoszak: k[0] === 't' ? 'tavasz' : 'osz', sor: i + 1, resz: i < 12 ? 'feladat' : TIPUS[szint][i - 12], ...x,
}))));
export const FORRAS_URL = 'https://www.tortenelemtanarok.hu/erettsegi-feladatok/';
