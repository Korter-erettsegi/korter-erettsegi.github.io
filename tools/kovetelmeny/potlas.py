"""A követelménylista pótlása az OH-összevetés alapján (egyszer fut; az azonosító alapján ismételhető).
Középszint történelem: az OH-követelmény az 5–8. osztályos kerettanterv kötelező elemeit is számon kéri.
A 8. osztályos „Mérlegen a magyar történelem” nevei (pl. Neumann János, Puskás Ferenc) csak javasoltak, ezért nem kerülnek be."""
import json
P = 'public/data/lexika.json'
OK, KK, UK = '1. Az ókor', '2. A középkor', '4. Az újkor'
CIV, VAL, HOD = 'Civilizáció és államszervezet az ókorban', 'Vallások az ókorban', 'Hódító birodalmak'
KE, AR = 'A középkori Európa', 'A magyar nép eredete és az Árpád-kor'
T = [
 ('fogalom', 'emelt', KK, 'A középkor (emelt szintű kiegészítés)', 'honor', 'Az Anjou-kor hivatali javadalma: a királytól kapott tisztség (például ispánság, bánság) a hozzá tartozó várakkal, uradalmakkal és jövedelmekkel együtt. Viselője csak addig élvezte, amíg a király a hivatalban meghagyta, nem örökíthette. A rendszer I. (Anjou) Károly idején az új arisztokráciát a királyhoz kötötte.'),
 ('fogalom', 'kozep', OK, CIV, 'monda', 'Szájhagyományban élő történet, amelyben valós események és személyek keverednek képzeletbeli elemekkel. Ilyen Róma alapításának története Romulusról és Remusról vagy a magyarok csodaszarvas-mondája.'),
 ('fogalom', 'kozep', OK, CIV, 'falanx', 'A görög nehézgyalogság (hopliták) zárt, több sor mély csatarendje, amelyben a harcosok pajzsa egymást is védte. A közös fegyverben szolgáló polgárok politikai súlya is megnőtt a városállamokban.'),
 ('fogalom', 'kozep', OK, CIV, 'háziasítás', 'Vadon élő állatok és növények tartása, nemesítése az ember szükségletei szerint. Az élelemtermelésre való áttérés, az újkőkori forradalom alapja, amely letelepedéssel és népességnövekedéssel járt.'),
 ('fogalom', 'kozep', OK, CIV, 'kínai nagy fal', 'Az ókori Kína északi határán épített védőművek rendszere a nomád támadások ellen. Összekapcsolása az első császár, Csin Si Huang-ti (Kr. e. 3. század) nevéhez fűződik, mai formája főként a Ming-korból való.'),
 ('fogalom', 'kozep', OK, VAL, 'kasztrendszer', 'Az indiai társadalom születésen alapuló, zárt csoportokra tagolt rendje. A hovatartozás meghatározta a foglalkozást, a házasságot és a vallási szerepet, a csoportok között nem volt átjárás.'),
 ('személy', 'kozep', OK, CIV, 'Romulus', 'A monda szerint Róma alapítója és első királya, aki ikertestvérével, Remusszal egy anyafarkas tejét szívta. A hagyomány a városalapítást Kr. e. 753-ra teszi.'),
 ('személy', 'kozep', OK, CIV, 'Hannibál', 'Karthágói hadvezér, aki a második pun háborúban (Kr. e. 218–201) elefántokkal is átkelt az Alpokon, és Cannae-nál (Kr. e. 216) megsemmisítő győzelmet aratott a rómaiakon. Zámánál (Kr. e. 202) vereséget szenvedett.'),
 ('személy', 'kozep', OK, VAL, 'Dávid', 'Izrael királya a Kr. e. 10. század elején, aki a Biblia szerint legyőzte Góliátot, egyesítette a zsidó törzseket, és Jeruzsálemet tette meg fővárosnak.'),
 ('személy', 'kozep', OK, VAL, 'Salamon', 'Dávid fia, Izrael királya a Kr. e. 10. században. A hagyomány bölcs uralkodóként őrzi, nevéhez fűződik az első jeruzsálemi templom felépítése.'),
 ('személy', 'kozep', OK, VAL, 'Mária', 'Jézus anyja, a katolikus és az ortodox egyházban a szentek közül a legnagyobb tisztelet övezi. A hagyomány szerint Szent István neki ajánlotta fel az országot, innen a „Patrona Hungariae” cím.'),
 ('személy', 'kozep', OK, VAL, 'József', 'Az evangéliumok szerint Mária férje, názáreti ács, Jézus nevelőapja.'),
 ('évszám', 'kozep', OK, CIV, 'Kr. e. 490', 'A marathóni csata: az athéniak Miltiadész vezetésével legyőzték a perzsa partraszálló sereget.'),
 ('topográfia', 'kozep', OK, CIV, 'Spárta', 'Városállam a Peloponnészoszi-félszigeten, Lakónia központja. Katonaállam, ahol a teljes jogú polgárok egész életükben harcra készültek, a földet az alávetett helóták művelték.'),
 ('topográfia', 'kozep', OK, CIV, 'Marathón', 'Attikai síkság Athéntól északkeletre, ahol az athéniak Kr. e. 490-ben legyőzték a perzsákat.'),
 ('fogalom', 'kozep', KK, KE, 'nagy pestisjárvány', 'Az 1347-ben Európába behurcolt „fekete halál”, amely néhány év alatt a népesség mintegy harmadát elpusztította. A munkaerőhiány nyugaton javította a jobbágyok és a bérmunkások helyzetét.'),
 ('fogalom', 'kozep', KK, AR, 'pálos rend', 'Az egyetlen magyar alapítású férfi szerzetesrend, amely a 13. században pilisi remeték közösségeiből jött létre. Szervezője Boldog Özséb volt, névadója Remete Szent Pál.'),
 ('személy', 'kozep', KK, AR, 'Szent Erzsébet', 'II. András lánya (1207–1231), türingiai őrgrófné, aki megözvegyülve vagyonát a szegények és betegek gondozására fordította, Marburgban ispotályt alapított. 1235-ben szentté avatták, legismertebb legendája a rózsacsoda.'),
 ('topográfia', 'kozep', '3. A kora újkor', 'A kora újkor', 'Kína', 'Kelet-ázsiai birodalom, amelynek selyme, teája és porcelánja a kora újkori európai kereskedelem keresett áruja volt. Az európaiak tengeri úton a 16. század elejétől jutottak el partjaihoz.'),
 ('fogalom', 'kozep', UK, 'Az új eszmék és az iparosodás kora', 'gyár', 'Gépekkel, központi energiaforrással (először gőzgéppel) és bérmunkásokkal tömegesen termelő üzem. Az ipari forradalom idején váltotta fel a kézi munkára épülő manufaktúrát.'),
 ('fogalom', 'kozep', UK, 'A reformkor', 'országgyűlés', 'Az ország törvényhozó gyűlése. A reformkorban még rendi alapon, alsó- és felsőtáblával Pozsonyban ülésezett, az 1848-as áprilisi törvények népképviseleti alapra helyezték.'),
 ('topográfia', 'kozep', UK, 'A reformkor', 'Pest', 'Város a Duna bal partján, a reformkorban a magyar gazdasági, kulturális és politikai élet központja. 1873-ban egyesült Budával és Óbudával.'),
 ('fogalom', 'kozep', UK, 'A dualizmus kora', 'MÁV', 'Magyar Államvasutak, az 1868-ban létrejött állami vasúttársaság. Baross Gábor idején a zónatarifa olcsóvá tette az utazást, a sugaras vasúthálózat központja Budapest lett.'),
 ('topográfia', 'kozep', '5. A világháborúk kora', 'A két világháború között', 'Szibéria', 'Az Uraltól keletre fekvő, zord éghajlatú orosz terület. A sztálini diktatúra idején a kényszermunkatáborok (GULAG) és a kitelepítések egyik fő helyszíne.'),
 ('fogalom', 'kozep', '5. A világháborúk kora', 'A Horthy-korszak', 'bécsi döntések', 'Német–olasz döntőbíróság ítéletei a magyar területi igényekről: az első (1938. november 2.) a Felvidék déli, többségében magyarlakta sávját, a második (1940. augusztus 30.) Észak-Erdélyt és Székelyföldet csatolta vissza.'),
 ('személy', 'kozep', '6. A hidegháború kora', 'A rendszerváltoztatás folyamata', 'Antall József', 'Történész, az MDF elnöke, az első szabad választás után Magyarország miniszterelnöke 1990-től 1993-ban bekövetkezett haláláig. Kormánya alatt vonultak ki a szovjet csapatok, és indult meg a piacgazdaságra való áttérés.'),
 ('fogalom', 'kozep', '7. A jelenkor', 'A világ a 21. században', 'migráció', 'Népességmozgás, tartós lakóhely-változtatás országon belül vagy országok között. Oka lehet munka, megélhetés, háború, üldözés vagy környezeti változás.'),
]
F = [
 ('fogalom', 'kozep', '1. Tájékozódás a földrajzi térben', '1.2. Tájékozódás a térképen és a térképpel', 'fővilágtájak', 'A négy alapirány: észak, kelet, dél és nyugat. A hagyományos, északi tájolású térképen észak felül, kelet jobbra, dél alul, nyugat balra van.'),
 ('topográfia', 'kozep', '2. Afrika', 'Országok', 'Niger (ország)', 'Tenger nélküli nyugat-afrikai állam a Szahara és a Száhel-öv határán, fővárosa Niamey. A világ legszegényebb és leggyorsabban növekvő népességű országai közé tartozik, fontos nyersanyaga az urán.'),
 ('fogalom', 'kozep', '3. A geoszférák földrajza', '3.2.4. Felhő- és csapadékképződés', 'hulló csapadékfajták', 'A felhőből a felszínre hulló csapadék formái: eső, zápor, hó, havas eső, ónos eső, jégeső. A forma a felhő és az alatta lévő légrétegek hőmérsékletétől függ.'),
 ('fogalom', 'kozep', '3. A geoszférák földrajza', '3.2.4. Felhő- és csapadékképződés', 'talaj menti (felszíni) csapadékfajták', 'A lehűlt felszínen közvetlenül kicsapódó nedvesség formái: harmat (0 °C fölött), dér (0 °C alatt), zúzmara (túlhűlt ködcseppek ráfagyása).'),
 ('fogalom', 'emelt', '3. A geoszférák földrajza', '3.2.3. A levegő mozgása', 'helyi szelek', 'Kis területen, a felszín eltérő felmelegedése vagy a domborzat miatt kialakuló szelek: parti szél, hegy-völgyi szél, városi szél, főn. Az első három irányát napi ritmusban váltja vagy a napszakkal változik.'),
 ('fogalom', 'emelt', '3. A geoszférák földrajza', '3.2.4. Felhő- és csapadékképződés', 'felhőfajták', 'A felhők alak és magasság szerinti típusai: pehely-, fátyol-, réteg-, gomoly- és zivatarfelhő. Fajtájukból a várható időjárásra lehet következtetni.'),
 ('fogalom', 'kozep', '3. A geoszférák földrajza', '3.1.4. A kőzetburok építőkövei, ásványkincsek', 'szénfajták', 'A növényi maradványokból kialakult, szénültségi fokuk szerint sorba rendezett tüzelőanyagok: tőzeg, lignit, barnakőszén, feketekőszén, antracit. A sorban előre haladva nő a széntartalom és a fűtőérték.'),
 ('fogalom', 'kozep', '5. Átalakuló települések, eltérő demográfiai problémák a 21. században', '5.1. A népesség földrajzi jellemzői', 'világvallások', 'Nagy területen elterjedt, sok hívőt számláló vallások: kereszténység, iszlám, hinduizmus, buddhizmus, zsidó vallás. Hatnak a kultúrára, az életmódra, az étkezésre és a gazdaságra is.'),
]
L = json.load(open(P, encoding='utf-8'))
have = {x['id'] for x in L}
for s, pre, n, rows in (('tortenelem', 't', 1235, T), ('foldrajz', 'f', 1965, F)):
    tm = {(x['tk'], x['tm']) for x in L if x['s'] == s}
    for i, (c, l, tk, t2, t, x) in enumerate(rows):
        assert (tk, t2) in tm, (tk, t2)
        if f'{pre}{n + i}' in have: continue
        L.append({'id': f'{pre}{n + i}', 's': s, 'c': c, 'l': l, 'tk': tk, 'tm': t2, 't': t, 'x': x})
for x in L:
    if x['id'] == 't931': x['x'] = 'A tisztséggel (honorral) járó föld- és várbirtok, amelyet a főméltóság, például egy ispán, csak hivatala idejére kapott a királytól. A tisztség elvesztésekor visszaszállt az uralkodóra, ezért nem volt örökíthető. Más írásmóddal: honor birtok.'
raw = open(P, encoding='utf-8').read()
sep = (',', ':') if '","' in raw[:300] and '", "' not in raw[:300] else (', ', ': ')
json.dump(L, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=sep)
print(len(L))
