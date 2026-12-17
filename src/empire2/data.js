// Birodalom 2 – világok, korszakok, épületek, termények és kérdések.
// A korszakok egy FIKTÍV település egyszerűsített története, nem minden társadalomra érvényes fejlődési út.
// A három amerikai civilizáció önálló világ, nem az európai út része.

export const G = './assets/korter/jatek/';
export const spr = (p) => `${G}${p}.webp`;

// terep: sprite + tulajdonságok
export const TERRAIN = {
  fu: { name: 'Síkság (füves)', img: 'terep/fu', build: true },
  arter: { name: 'Ártér', img: 'terep/fu', tint: 'rgba(80,150,210,.22)', build: true, flood: true, info: 'Termékeny, de áradáskor víz alá kerülhet.' },
  homok: { name: 'Homokos part', img: 'terep/homok', build: true },
  domb: { name: 'Domb', img: 'terep/domb', build: true, high: true },
  magaspart: { name: 'Magaspart', img: 'terep/domb', build: true, high: true, info: 'Árvízmentes, magasabb partszakasz.' },
  szikla: { name: 'Sziklás terület', img: 'terep/szikla', build: false, rock: true },
  erdo: { name: 'Erdő', img: 'terep/erdo', build: false, forest: true },
  viz: { name: 'Folyó', img: 'terep/fu', water: true, build: false },
  to: { name: 'Tó', img: 'terep/fu', water: true, lake: true, build: false },
  hegy: { name: 'Hegyvidék', img: 'kornyezet/hegy', build: false, rock: true, high: true },
  dzsungel: { name: 'Trópusi erdő', img: 'maja/erdo', build: false, forest: true },
  andok: { name: 'Andoki hegyoldal', img: 'terep/domb', build: true, high: true, slope: true },
};

// elhelyezési feltételek
const LAND = (t) => TERRAIN[t]?.build;
export const RULES = {
  land: { test: (c) => LAND(c.t), text: 'szárazföldi, beépíthető mezőre' },
  dry: { test: (c) => LAND(c.t) && !TERRAIN[c.t].flood, text: 'árvízmentes mezőre (nem ártérre)' },
  river: { test: (c, n) => LAND(c.t) && n.some((x) => TERRAIN[x.t]?.water), text: 'víz mellé (folyó vagy tó szomszédságába)' },
  onwater: { test: (c, n) => c.t === 'viz' && !c.b && n.filter((x) => x && LAND(x.t)).length >= 2, text: 'a folyóra, két part közé' },
  flood: { test: (c) => c.t === 'arter', text: 'ártérre' },
  rock: { test: (c, n) => LAND(c.t) && n.some((x) => TERRAIN[x.t]?.rock), text: 'sziklás terület vagy hegy mellé' },
  high: { test: (c) => TERRAIN[c.t]?.high, text: 'dombra, magaspartra vagy hegyoldalba' },
  lake: { test: (c, n) => LAND(c.t) && n.some((x) => x.t === 'to'), text: 'a tó partjára' },
  inlake: { test: (c) => c.t === 'to' && !c.b, text: 'a sekély tóba' },
};

// ---------- Európai folyóparti város ----------
const EU_ERAS = [
  { id: 1, name: 'Ókor', tk: '1. Az ókor', sky: '#f2d8a7' },
  { id: 2, name: 'Középkor', tk: '2. A középkor', sky: '#d9e2ea' },
  { id: 3, name: 'Kora újkor', tk: '3. A kora újkor', sky: '#e9e1cf' },
  { id: 4, name: 'Ipari kor', tk: '4. Az újkor', sky: '#c9cfd6' },
  { id: 5, name: 'Jelenkor', tk: '7. A jelenkor', sky: '#d7ecf7' },
];
const B = (id, img, era, cat, cost, rule, props, q) => ({ id, img, era, cat, cost, rule, ...props, q });
const EU_B = [
  B('valyoghaz', 'okor_kozepkor/valyoghaz', 1, 'lakas', { anyag: 8 }, 'land', { name: 'Vályogház', pop: 6 },
    ['Miért építettek a folyóvölgyi kultúrák gyakran vályogból?', ['Mert a folyó menti agyag olcsó, helyben elérhető anyag volt', 'Mert a vályog tűzálló fém', 'Mert a kőfejtés tilos volt'], 0, 'A folyók iszapjából, agyagából vályogtéglát vetettek és szárítottak – kevés fa- és kőkészletű vidéken ez volt a fő építőanyag.']),
  B('magtar', 'okor_kozepkor/magtar', 1, 'gazdasag', { anyag: 10 }, 'dry', { name: 'Magtár', store: 30 },
    ['Miért fontos a magtár egy öntözéses földművelést folytató településen?', ['A termést tárolja a rossz évekre, és elosztható', 'Itt tartották a gyűléseket', 'Ebben őrölték a gabonát lisztté'], 0, 'A felesleget raktározták; a készletek elosztása a korai államok központi feladatai közé tartozott.']),
  B('okori_templom', 'okor_kozepkor/okori_templom', 1, 'kozosseg', { anyag: 16, tudas: 4 }, 'dry', { name: 'Templom', culture: 3 },
    ['Az ókori folyóvölgyi államokban mi volt gyakran a templom gazdasági szerepe is?', ['Raktározás és újraelosztás központja', 'Gyár', 'Vasútállomás'], 0, 'Mezopotámiában a templomgazdaság földeket művelt, termést gyűjtött és osztott el.']),
  B('ontozott_fold', 'okor_kozepkor/ontozott_fold', 1, 'elelem', { anyag: 6 }, 'river', { name: 'Öntözött föld', food: 6, crop: 'buza' },
    ['Mi az öntözéses földművelés lényege?', ['A folyó vizét csatornákkal juttatják a földekre', 'Csak esővízből termelnek', 'Kizárólag halásznak'], 0, 'Az áradások és csatornák szabályozott vize tette lehetővé a bő termést Egyiptomban és Mezopotámiában.']),
  B('gabonafold', 'kornyezet/gabonafold', 1, 'elelem', { anyag: 4 }, 'land', { name: 'Gabonaföld', food: 4, crop: 'buza', farm: true },
    ['Miért terem jól a gabona a folyók árterén?', ['Az áradás termékeny hordalékot (iszapot) hagy maga után', 'Mert ott soha nincs víz', 'Mert ott sziklás a talaj'], 0, 'Az ártéri öntéstalaj tápanyagban gazdag – ezért települtek az első földművesek a folyók mellé.']),
  B('csatorna', 'kornyezet/csatorna', 1, 'infra', { anyag: 8 }, 'flood', { name: 'Csatorna, zsilip', protect: true },
    ['Mire szolgál a csatorna és a zsilip az ártéren?', ['A víz szétvezetésére és az áradás szabályozására', 'Csak díszítésre', 'Vasúti közlekedésre'], 0, 'A csatornák öntöznek és elvezetik a fölös vizet – csökkentik az árvízkockázatot.']),
  B('paraszthaz', 'okor_kozepkor/paraszthaz', 2, 'lakas', { anyag: 10 }, 'land', { name: 'Parasztház', pop: 8 },
    ['Mi jellemezte a középkori falusi parasztság életét?', ['Földművelés, a földesúrnak járó szolgáltatások', 'Gyári munka', 'Városi kereskedelem kizárólag'], 0, 'A jobbágyok saját telkükön gazdálkodtak, és terményben, pénzben, munkában szolgáltak a földesúrnak.']),
  B('kezmuves_muhely', 'okor_kozepkor/kezmuves_muhely', 2, 'gazdasag', { anyag: 12 }, 'land', { name: 'Kézműves műhely', income: 3 },
    ['Mi volt a céh a középkori városban?', ['Az azonos mesterséget űzők érdekvédelmi és szabályozó szervezete', 'Egyházi rend', 'Katonai egység'], 0, 'A céhek szabályozták a termelést, az árakat és a mesterré válást.']),
  B('piacter', 'okor_kozepkor/piacter', 2, 'gazdasag', { anyag: 12 }, 'dry', { name: 'Piactér', income: 4, trade: true },
    ['Hol alakultak ki gyakran a középkori vásárhelyek?', ['Utak, folyóátkelők, révek közelében', 'Elzárt hegycsúcsokon', 'Tengerfenéken'], 0, 'A közlekedési csomópontok – rév, híd, útkereszteződés – vonzották a kereskedőket.']),
  B('vizimalom', 'okor_kozepkor/vizimalom', 2, 'gazdasag', { anyag: 14 }, 'river', { name: 'Vízimalom', income: 3, food: 2 },
    ['Mit hasznosít a vízimalom?', ['A folyó vizének mozgási energiáját', 'A szél energiáját', 'A napfényt'], 0, 'A vízikerék a folyó áramlásával hajtja az őrlőköveket.']),
  B('hid', 'kornyezet/hid', 2, 'infra', { anyag: 18 }, 'onwater', { name: 'Kőhíd', trade: true, bridge: true },
    ['Miért fontos egy állandó híd a folyó két partja között?', ['Összeköti a partokat, megkönnyíti a kereskedelmet és a közlekedést', 'Megállítja a folyót', 'Növeli az árvizet'], 0, 'A hidak és révek mellett gyakran forgalmas piacok és városok alakultak ki.']),
  B('vartorony', 'okor_kozepkor/vartorony', 2, 'vedelem', { anyag: 16 }, 'high', { name: 'Vártorony', defense: 3 },
    ['Miért építettek várakat gyakran dombra, magaslatra?', ['Mert onnan jól belátható és nehezen megközelíthető a környék', 'Mert ott termékenyebb a talaj', 'Mert ott nem fúj a szél'], 0, 'A magaslat védelmi előnyt adott; a középkori várak sokszor természetes akadályokra épültek.']),
  B('kapu_varosfal', 'okor_kozepkor/kapu_varosfal', 2, 'vedelem', { anyag: 20 }, 'dry', { name: 'Városkapu és fal', defense: 4 },
    ['Mit jelentett a középkori városfal a városlakóknak?', ['Védelmet és a városi kiváltságok jelképét', 'A falusiak lakóhelyét', 'Vízvezetéket'], 0, 'A fallal körülvett szabad királyi városok kiváltságokat (pl. vásártartás, önkormányzat) élveztek.']),
  B('kozepkori_templom', 'okor_kozepkor/kozepkori_templom', 2, 'kozosseg', { anyag: 18, tudas: 4 }, 'dry', { name: 'Plébániatemplom', culture: 3 },
    ['Mi volt a középkori plébánia szerepe?', ['A település vallási és közösségi központja volt', 'Csak raktár volt', 'Gyár volt'], 0, 'A templom körül zajlott a közösségi élet; az egyház oktatási és jótékonysági szerepet is betöltött.']),
  B('kastely', 'okor_kozepkor/kastely', 2, 'kozosseg', { anyag: 30, tudas: 6 }, 'dry', { name: 'Kastély', culture: 5 },
    ['Miben különbözik általában a kastély a vártól?', ['A kastély elsősorban kényelmes lakóhely, a vár elsősorban erődítmény', 'A kastély mindig fából épül', 'A vár mindig a folyó medrében áll'], 0, 'A kastély a reprezentáció és a lakás helye; a vár védelmi célú építmény.']),
  B('gyumolcsos', 'kornyezet/gyumolcsos', 2, 'elelem', { anyag: 6 }, 'land', { name: 'Gyümölcsös', food: 4, crop: 'alma', farm: true },
    ['Miért ültettek gyümölcsöst gyakran domboldalra?', ['A lejtőn kevésbé áll meg a hideg levegő, így kisebb a fagykár', 'Mert ott több a víz', 'Mert ott nem nő fű'], 0, 'A hideg levegő a völgyekbe süllyed; a domboldal fagyzugmentesebb.']),
  B('banya', 'kornyezet/banya', 2, 'gazdasag', { anyag: 12 }, 'rock', { name: 'Kőbánya', material: 4 },
    ['Mi határozza meg, hol nyitnak kőbányát?', ['Hogy hol van a felszín közelében hasznosítható kőzet', 'Hogy hol a legtermékenyebb a talaj', 'Hogy hol van a legtöbb lakos'], 0, 'A bányák helyét a földtani adottságok szabják meg.']),
  B('reneszansz_palota', 'ujkor_jelenkor/reneszansz_palota', 3, 'kozosseg', { anyag: 30, tudas: 8 }, 'dry', { name: 'Reneszánsz palota', culture: 5 },
    ['Mi jellemzi a reneszánsz építészetet?', ['Az antik minták, a szimmetria és az arányosság', 'Csúcsíves ablakok és támpillérek', 'Vasbeton és üvegfal'], 0, 'A reneszánsz az ókori görög–római formákat (oszlop, timpanon, szimmetria) újította fel.']),
  B('nyomda', 'ujkor_jelenkor/nyomda', 3, 'tudas', { anyag: 20, tudas: 6 }, 'land', { name: 'Nyomda', knowledge: 3 },
    ['Miért gyorsította fel a könyvnyomtatás a tudás terjedését?', ['Olcsóbban és gyorsabban lehetett sok egyforma példányt készíteni', 'Mert a kéziratokat betiltották', 'Mert a könyvek kisebbek lettek'], 0, 'A mozgatható betűs nyomtatás (Gutenberg, 15. sz.) olcsóbbá tette a könyvet, segítve a reformáció és a tudomány terjedését.']),
  B('csillagvizsgalo', 'ujkor_jelenkor/csillagvizsgalo', 3, 'tudas', { anyag: 22, tudas: 8 }, 'high', { name: 'Csillagvizsgáló', knowledge: 4 },
    ['Miért építenek csillagvizsgálót magaslatra?', ['Ott kisebb a zavaró fény és párás levegő, tágabb a kilátás az égre', 'Mert ott melegebb van', 'Mert ott több a víz'], 0, 'A magasabb, tiszta levegőjű pontokon jobb a megfigyelés.']),
  B('kikotoi_raktar', 'ujkor_jelenkor/kikotoi_raktar', 3, 'gazdasag', { anyag: 24 }, 'river', { name: 'Kikötői raktár', income: 6, trade: true },
    ['Miért fontos a hajózható folyó a kereskedelemben?', ['Nagy tömegű árut olcsón lehet rajta szállítani', 'Mert gyorsabb a repülőnél', 'Mert ott nincs vám'], 0, 'A vízi szállítás évszázadokig a legolcsóbb módja volt a tömegáru mozgatásának.']),
  B('gyar', 'ujkor_jelenkor/gyar', 4, 'gazdasag', { anyag: 30 }, 'river', { name: 'Gyár', income: 8, pollution: 2 },
    ['Miért települtek a korai gyárak folyók mellé?', ['Víz kellett az energiához, a hűtéshez és a szállításhoz', 'Mert ott olcsóbb a föld a hegyekben', 'Mert ott nem éltek emberek'], 0, 'A vízenergia, a vízigény és a vízi szállítás meghatározta az ipar telephelyét.']),
  B('vasutallomas', 'ujkor_jelenkor/vasutallomas', 4, 'infra', { anyag: 30 }, 'dry', { name: 'Vasútállomás', trade: true, income: 4 },
    ['Hogyan változtatta meg a vasút a települések fejlődését?', ['Gyors, olcsó szárazföldi szállítást adott, a vasúti csomópontok gyorsan nőttek', 'Megszüntette a kereskedelmet', 'Csak a hadsereg használta'], 0, 'A 19. századi vasútépítés átrendezte a gazdasági térszerkezetet: a csomópontok felértékelődtek.']),
  B('varosi_lakohaz', 'ujkor_jelenkor/varosi_lakohaz', 4, 'lakas', { anyag: 20 }, 'land', { name: 'Városi bérház', pop: 20 },
    ['Mi az urbanizáció?', ['A városi népesség arányának növekedése, a városias életmód terjedése', 'A falvak elnéptelenedése miatti erdősödés', 'A folyószabályozás'], 0, 'Az iparosodás nyomán tömegek költöztek a városokba munkát keresve.']),
  B('iskola_konyvtar', 'ujkor_jelenkor/iskola_konyvtar', 4, 'tudas', { anyag: 22, tudas: 6 }, 'dry', { name: 'Iskola és könyvtár', knowledge: 3, culture: 2 },
    ['Miért terjedt el a 19. században a kötelező népoktatás?', ['Az iparnak és a modern államnak írni-olvasni tudó polgárokra volt szüksége', 'Mert a gyárak bezártak', 'Mert megszűnt a nyomtatás'], 0, 'Magyarországon az 1868-as népoktatási törvény (Eötvös József) vezette be a tankötelezettséget.']),
  B('egyetem', 'ujkor_jelenkor/egyetem', 5, 'tudas', { anyag: 34, tudas: 10 }, 'dry', { name: 'Egyetem', knowledge: 5 },
    ['Mit jelent a tudásgazdaság?', ['A gazdasági növekedés nagy része a tudásból, kutatásból, innovációból fakad', 'A gazdaság csak mezőgazdaságból áll', 'A könyvek pénzként szolgálnak'], 0, 'A fejlett gazdaságokban az oktatás, a kutatás és a szolgáltatások súlya nagy.']),
  B('modern_lakohaz', 'ujkor_jelenkor/modern_lakohaz', 5, 'lakas', { anyag: 26 }, 'dry', { name: 'Modern lakóház', pop: 24 },
    ['Miért fontos az új lakóépületek energiahatékonysága?', ['Kevesebb energia kell a fűtéshez, hűtéshez, kisebb a kibocsátás', 'Mert így magasabbak lesznek', 'Mert így nem kell víz'], 0, 'A szigetelés és a hatékony gépészet csökkenti az energiafelhasználást és a környezeti terhelést.']),
  B('kutatointezet', 'ujkor_jelenkor/kutatointezet', 5, 'tudas', { anyag: 34, tudas: 10 }, 'land', { name: 'Kutatóintézet', knowledge: 6 },
    ['Mi jellemző a kutatás-fejlesztési központok telephelyére?', ['Egyetemek, képzett munkaerő és jó közlekedés közelsége', 'Nyersanyaglelőhely közelsége kötelező', 'Csak hegycsúcson lehetnek'], 0, 'A tudásigényes ágazatok a képzett munkaerő és az egyetemek közelében koncentrálódnak.']),
  B('napelempark', 'ujkor_jelenkor/napelempark', 5, 'energia', { anyag: 24 }, 'land', { name: 'Napelempark', energy: 6, green: true },
    ['Mi a napelem előnye a szénerőművel szemben?', ['Működése közben nem bocsát ki üvegházhatású gázt', 'Éjjel is ugyanannyit termel', 'Nem foglal területet'], 0, 'Megújuló energiaforrás; hátránya az időjárásfüggő termelés és a területigény.']),
  B('szelturbina', 'kornyezet/szelturbina', 5, 'energia', { anyag: 20 }, 'high', { name: 'Szélturbina', energy: 5, green: true },
    ['Hová érdemes szélturbinát telepíteni?', ['Nyílt, szeles helyre – dombtetőre, síkságra, tengerpartra', 'Szűk völgy aljára', 'Sűrű erdő közepére'], 0, 'A szélenergia hasznosításához tartósan erős, egyenletes szél kell.']),
  B('villamosmegallo', 'kornyezet/villamosmegallo', 5, 'infra', { anyag: 16 }, 'dry', { name: 'Villamosmegálló', trade: true, green: true },
    ['Miért környezetbarátabb a villamos a személyautónál városi közlekedésben?', ['Egy járművel sok embert szállít, helyben nem bocsát ki kipufogógázt', 'Mert gyorsabb a repülőnél', 'Mert nem kell hozzá áram'], 0, 'A tömegközlekedés utasonként kevesebb energiát és helyet igényel.']),
  B('vizes_elohely', 'kornyezet/vizes_elohely', 5, 'infra', { anyag: 12 }, 'flood', { name: 'Ártéri vizes élőhely', protect: true, green: true },
    ['Hogyan csökkenti egy helyreállított ártéri vizes élőhely az árvízkockázatot?', ['Az áradáskor tárolja a vizet, lassítja a lefolyást', 'Felgyorsítja a folyót', 'Növeli a lakóterületet'], 0, 'A természetes ártér „szivacsként” működik – a modern vízgazdálkodás a töltések mellett erre is épít.']),
];

// ---------- Maja (városállam, trópusi karsztos alföld) ----------
const MAJA_B = [
  B('lakohaz', 'maja/lakohaz', 1, 'lakas', { anyag: 6 }, 'land', { name: 'Lakóház', pop: 6 },
    ['Miből készültek a maja földművesek házai jellemzően?', ['Fából, vesszőből, sárból, pálmalevél tetővel', 'Vasbetonból', 'Kizárólag faragott márványból'], 0, 'Az egyszerű lakóházak romlandó anyagból készültek; a kőépületek főként a központokban álltak.']),
  B('kukoricafold', 'maja/kukoricafold', 1, 'elelem', { anyag: 4 }, 'land', { name: 'Milpa (kukoricaföld)', food: 5, crop: 'kukorica', farm: true },
    ['Mi a milpa?', ['Kukorica, bab és tök együttes termesztése', 'Búzaföld öntözőcsatornákkal', 'Szőlőültetvény'], 0, 'A három növény kiegészíti egymást – a bab nitrogént köt, a tök árnyékolja a talajt.']),
  B('viztarozo', 'maja/viztarozo', 1, 'infra', { anyag: 10 }, 'land', { name: 'Víztározó', water: 6 },
    ['Miért építettek a maják víztározókat?', ['A karsztos mészkőtalaj elnyeli az esővizet, a száraz évszakra tárolni kellett', 'Halastónak kizárólag', 'Mert sok folyó volt a vidéken'], 0, 'A Yucatán-félsziget karsztos; kevés a felszíni víz, ezért a csapadékot gyűjtötték.']),
  B('ut', 'maja/ut', 1, 'infra', { anyag: 6 }, 'land', { name: 'Sacbe (töltésút)', trade: true },
    ['Mi volt a sacbe?', ['Kőből épült, kiemelt fehér út a maja városokban és között', 'Folyami hajó', 'Hadsereg-egység'], 0, 'A sacbék (fehér utak) központokat kötöttek össze, rituális és gyakorlati szerepük is volt.']),
  B('templompiramis', 'maja/templompiramis', 1, 'kozosseg', { anyag: 24, tudas: 6 }, 'dry', { name: 'Lépcsős templom', culture: 5 },
    ['Mi volt a maja lépcsős piramisok tetején?', ['Szentély, templomépület', 'Raktár', 'Vízmű'], 0, 'A lépcsős piramisok tetején álló szentély a vallási szertartások helye volt.']),
  B('palota', 'maja/palota', 1, 'kozosseg', { anyag: 20, tudas: 4 }, 'dry', { name: 'Palota', culture: 3 },
    ['Kik irányították a maja városállamokat?', ['Uralkodók (ahau) és az előkelő családok', 'Egyetlen birodalmi központ a teljes maja területen', 'Választott parlament'], 0, 'Sok önálló városállam működött, egymással szövetkezve vagy háborúzva; nem volt egységes maja birodalom.']),
  B('szetele', 'maja/szetele', 1, 'tudas', { anyag: 10, tudas: 4 }, 'land', { name: 'Sztélé', knowledge: 3 },
    ['Mit örökítettek meg a maja sztélék?', ['Uralkodók tetteit, dátumokat, hieroglif feliratokkal', 'Csak díszítő mintákat felirat nélkül', 'Bevásárlólistákat'], 0, 'A sztélék a maja írás és naptár fontos forrásai.']),
  B('labdapalya', 'maja/labdapalya', 1, 'kozosseg', { anyag: 14 }, 'dry', { name: 'Labdapálya', culture: 2 },
    ['Milyen szerepe volt a mezoamerikai labdajátéknak?', ['Szertartási és közösségi esemény volt', 'Csak gyerekjáték', 'Kereskedelmi vásár'], 0, 'A labdajáték vallási, politikai jelentéssel bírt.']),
  B('megfigyelo', 'maja/megfigyelo', 1, 'tudas', { anyag: 18, tudas: 6 }, 'dry', { name: 'Égbolt-megfigyelő épület', knowledge: 4 },
    ['Mire használták a maják a csillagászati megfigyeléseket?', ['Naptárkészítésre, a mezőgazdasági és szertartási idő kijelölésére', 'Hajózásra az óceánon', 'Iránytű gyártására'], 0, 'A maják pontos naptárrendszert dolgoztak ki a Nap, a Hold és a Vénusz mozgása alapján.']),
  B('fazekasmuhely', 'maja/fazekasmuhely', 1, 'gazdasag', { anyag: 10 }, 'land', { name: 'Fazekasműhely', income: 3 },
    ['Miért fontos forrás a régésznek a kerámia?', ['Stílusa korhoz, helyhez köthető, és kevéssé bomlik le', 'Mert aranyból készült', 'Mert mindig írás van rajta'], 0, 'A cserépedények töredékei segítenek a lelőhelyek keltezésében.']),
  B('piac', 'maja/piac', 1, 'gazdasag', { anyag: 12 }, 'dry', { name: 'Piac', income: 4, trade: true },
    ['Mi szolgált a mezoamerikai cserekereskedelemben értékmérőként is?', ['A kakaóbab', 'Az ezüst pénzérme', 'A búza'], 0, 'A kakaóbab értékes áru volt, kereskedelmi értékmérőként is használták.']),
];

// ---------- Inka (Andok) ----------
const INKA_B = [
  B('kohaz', 'inka/kohaz', 1, 'lakas', { anyag: 8 }, 'land', { name: 'Kőház', pop: 6 },
    ['Miért építettek az inkák habarcs nélkül, pontosan illesztett kövekből?', ['A gondosan illesztett falak jól bírták a földrengéseket', 'Mert nem ismerték a követ', 'Mert gyorsabb volt fából'], 0, 'Az Andok földrengésveszélyes; a pontosan illesztett kőfalak rugalmasan viselték a rengéseket.']),
  B('muvelesi_terasz', 'inka/muvelesi_terasz', 1, 'elelem', { anyag: 8 }, 'high', { name: 'Művelési terasz', food: 5, crop: 'burgonya', farm: true },
    ['Miért építettek az Andokban teraszokat?', ['Megakadályozzák a talajerózióst a meredek lejtőn, és sík termőterületet adnak', 'Díszítésnek', 'Mert a völgyekben nem volt föld'], 0, 'A teraszok csökkentik a talaj lemosódását, megtartják a vizet, és mikroklímát teremtenek.']),
  B('teraszos_epuletegyuttes', 'inka/teraszos_epuletegyuttes', 1, 'kozosseg', { anyag: 22, tudas: 6 }, 'high', { name: 'Teraszos épületegyüttes', culture: 4 },
    ['Mi jellemzi a hegyvidéki településeket?', ['A domborzathoz igazodó, lépcsőzetes elrendezés', 'Szabályos sakktábla-alaprajz sík terepen', 'Csak barlanglakások'], 0, 'A meredek terepen a házakat és teraszokat a szintvonalakhoz igazították.']),
  B('hosszu_koepulet', 'inka/hosszu_koepulet', 1, 'gazdasag', { anyag: 14 }, 'dry', { name: 'Raktárépület (qollqa)', store: 30 },
    ['Mire szolgáltak az inka raktárak (qollqa)?', ['Élelmiszer és termékek tárolására, az állam újraelosztására', 'Templomként', 'Börtönként'], 0, 'Az inka állam nagy raktárhálózattal biztosította a katonák, munkások és rászorulók ellátását.']),
  B('kout', 'inka/kout', 1, 'infra', { anyag: 10 }, 'land', { name: 'Kőút', trade: true },
    ['Mi volt az inka úthálózat (Qhapaq Ñan) szerepe?', ['Összekötötte a birodalom távoli részeit; futárok, katonák, áruk közlekedtek rajta', 'Csak lovaskocsiknak épült', 'Tengeri hajózásra szolgált'], 0, 'Az inkák nem használtak kereket és lovat; gyalogos futárok (chasqui) és lámakaravánok jártak az utakon.']),
  B('fuggohid', 'inka/fuggohid', 1, 'infra', { anyag: 12 }, 'onwater', { name: 'Függőhíd', trade: true, bridge: true },
    ['Miből készültek az inka függőhidak?', ['Fonott növényi kötelekből', 'Acélsodronyból', 'Vasbetonból'], 0, 'A fűből fonott köteleket rendszeresen megújították (mint a ma is megújított Q’eswachaka hídnál).']),
  B('vizcsatorna', 'inka/vizcsatorna', 1, 'infra', { anyag: 10 }, 'land', { name: 'Vízcsatorna', water: 5 },
    ['Mire használták az inkák a kőcsatornákat?', ['A víz elvezetésére a teraszokhoz és a településekbe', 'Hajózásra', 'Halak tenyésztésére kizárólag'], 0, 'A vízvezetés öntözést és ivóvizet biztosított a hegyvidéki településeknek.']),
  B('piac', 'inka/piac', 1, 'gazdasag', { anyag: 12 }, 'dry', { name: 'Csere- és elosztóhely', income: 3, trade: true },
    ['Mi jellemezte az inka gazdaságot?', ['Nagy szerepe volt az állami munkakötelezettségnek és az újraelosztásnak', 'Ezüstpénzzel működő szabadpiac', 'Gyáripar'], 0, 'A mit’a (munkakötelezettség) és a raktárak rendszere állt a gazdaság középpontjában.']),
  B('szovomuhely', 'inka/szovomuhely', 1, 'tudas', { anyag: 10, tudas: 4 }, 'land', { name: 'Szövőműhely', knowledge: 2, income: 2 },
    ['Mi volt a kipu?', ['Csomózott zsinórokból álló nyilvántartási eszköz', 'Szövött gyapjúköpeny', 'Fából készült naptár'], 0, 'A kipu zsinórjain a csomók számokat (pl. adó, termés) rögzítettek. (A képen szövőjelenet látható; a kipu hiteles ábrázolása külön rajzot igényelne.)']),
  B('lamakaravan', 'inka/lamakaravan', 1, 'gazdasag', { anyag: 8 }, 'land', { name: 'Lámakaraván-állomás', trade: true, income: 2 },
    ['Mire használták az Andokban a lámát?', ['Teherhordásra, gyapjúért és húsért', 'Szántásra ekével', 'Lovasharcra'], 0, 'A láma kisebb terheket vitt a hegyi utakon; gyapját és húsát is hasznosították.']),
];

// ---------- Azték (mexica, Mexikói-medence, tavi város) ----------
const AZTEK_B = [
  B('haz', 'aztek/haz', 1, 'lakas', { anyag: 8 }, 'land', { name: 'Lakóház', pop: 6 },
    ['Hol épült Tenochtitlan, az azték (mexica) főváros?', ['A Texcoco-tó szigetén', 'Egy sivatag közepén', 'A Csendes-óceán partján'], 0, 'A város a tavon épült, töltésutak kötötték a parthoz.']),
  B('chinampa', 'aztek/chinampa', 1, 'elelem', { anyag: 6 }, 'inlake', { name: 'Chinampa', food: 7, crop: 'kukorica', farm: true },
    ['Mi a chinampa?', ['Sekély tómederben iszapból, növényzetből épített, csatornák közti magasított termőföld', 'A vízen szabadon lebegő tutaj', 'Hegyi terasz'], 0, 'A chinampák rögzített, magasított földsávok; a csatornák iszapja folyamatosan táplálta őket (FAO).']),
  B('termofold', 'aztek/termofold', 1, 'elelem', { anyag: 4 }, 'land', { name: 'Termőföld', food: 4, crop: 'bab', farm: true },
    ['Mely növények adták a mezoamerikai étrend alapját?', ['Kukorica, bab, tök', 'Búza, árpa, rozs', 'Rizs és szója'], 0, 'A kukorica, a bab és a tök együtt fehérjében és energiában gazdag étrendet adott.']),
  B('csatorna', 'aztek/csatorna', 1, 'infra', { anyag: 8 }, 'lake', { name: 'Csatorna', trade: true },
    ['Hogyan szállították az árut Tenochtitlanban?', ['Kenukkal a csatornákon és a tavon', 'Lovaskocsival', 'Vasúton'], 0, 'A csatornák a város fő közlekedési útvonalai voltak.']),
  B('toltesut', 'aztek/toltesut', 1, 'infra', { anyag: 14 }, 'inlake', { name: 'Töltésút', trade: true, bridge: true },
    ['Mire szolgáltak a tavon átvezető töltésutak?', ['A szigetváros és a part összekötésére, egyben vízszabályozásra', 'Halászatra kizárólag', 'Díszítésre'], 0, 'A töltésutak a szárazföldi kapcsolatot biztosították; zsilipjeik a víz szabályozását is segítették.']),
  B('vizvezetek', 'aztek/vizvezetek', 1, 'infra', { anyag: 16 }, 'land', { name: 'Vízvezeték', water: 6 },
    ['Miért kellett vízvezeték a tavi városba?', ['A tó vize részben sós volt, édesvizet forrásokból kellett bevezetni', 'Mert nem esett eső', 'A szökőkutak miatt kizárólag'], 0, 'A Chapultepec forrásaiból vízvezeték hozta az ivóvizet. (A rajz íves formája stilizált.)']),
  B('kettos_piramis', 'aztek/kettos_piramis', 1, 'kozosseg', { anyag: 26, tudas: 6 }, 'dry', { name: 'Kettős szentélyű templom', culture: 5 },
    ['Mi volt Tenochtitlan Nagy Templomának (Templo Mayor) jellegzetessége?', ['Két szentély a tetején, két istenségnek', 'Egyetlen kupola', 'Csúcsíves gótikus torony'], 0, 'A kettős szentély Huitzilopochtlinak és Tlaloknak (eső istene) épült.']),
  B('palota', 'aztek/palota', 1, 'kozosseg', { anyag: 20, tudas: 4 }, 'dry', { name: 'Palota', culture: 3 },
    ['Mi volt a Hármas Szövetség?', ['Tenochtitlan, Texcoco és Tlacopan szövetsége', 'Három maja városállam háborúja', 'Spanyol–portugál–francia egyezmény'], 0, 'Az azték (mexica) hatalom a három város szövetségén alapult, adót szedett a meghódított területektől.']),
  B('ter', 'aztek/ter', 1, 'kozosseg', { anyag: 12 }, 'dry', { name: 'Szertartási tér', culture: 2 },
    ['Mit jelentett a városközponti tér a mezoamerikai városokban?', ['A vallási és politikai élet központja volt', 'Csak parkoló', 'Börtönudvar'], 0, 'A központi tér körül álltak a templomok és a paloták.']),
  B('piac', 'aztek/piac', 1, 'gazdasag', { anyag: 12 }, 'dry', { name: 'Piac (Tlatelolco mintájára)', income: 5, trade: true },
    ['Mivel kereskedtek a nagy mezoamerikai piacokon?', ['Élelmiszerrel, textíliával, kerámiával, kakaóval – sokszor cserében', 'Csak aranyérmékkel', 'Csak rabszolgákkal'], 0, 'A spanyol beszámolók a tlatelolcói piac hatalmas forgalmáról írtak.']),
  B('muhely', 'aztek/muhely', 1, 'gazdasag', { anyag: 10 }, 'land', { name: 'Műhely', income: 3 },
    ['Milyen kézműves mesterségek voltak jelentősek az aztékoknál?', ['Tollmunka, fazekasság, szövés, obszidiánmegmunkálás', 'Acélöntés', 'Üveggyártás'], 0, 'Az obszidiánból éles eszközöket készítettek; a tollmunka nagy becsben állt.']),
  B('kikotohely', 'aztek/kikotohely', 1, 'gazdasag', { anyag: 10 }, 'lake', { name: 'Kenukikötő', trade: true, income: 3 },
    ['Miért volt fontos a kenukikötő a tavi városban?', ['A csatornákon és a tavon zajló szállítás ki- és berakodóhelye volt', 'Óceáni hajók horgonyoztak ott', 'Csak halászok használták'], 0, 'A tavi közlekedés kötötte össze a várost a parti településekkel.']),
];

const LIVING = {
  1: ['okori_gazdalkodo_no', 'ontozo_munkas'], 2: ['kozepkori_kereskedo_no', 'kezmuves_ferfi', 'kozepkori_tudos_no', 'gazdalkodo_ferfi'],
  3: ['koraujkori_polgar_no', 'kereskedo_ferfi'], 4: ['ipari_munkas_no', 'vasuti_dolgozo'], 5: ['modern_kutato_no', 'varostervezo'],
};

// termények és idő-/kultúrakorlát
export const FOODS = {
  buza: { name: 'Búza, gabona', worlds: { europa: 1 } }, kenyer: { name: 'Kenyér', worlds: { europa: 1 } },
  alma: { name: 'Alma', worlds: { europa: 1 } }, hal: { name: 'Hal', worlds: { europa: 1, maja: 1, inka: 1, aztek: 1 } },
  sajt: { name: 'Sajt', worlds: { europa: 1 } }, oliva: { name: 'Olíva, olívaolaj', worlds: { europa: 1 }, note: 'Mediterrán termék – a folyóparti városba kereskedelemmel juthat el.' },
  szaritott_hus: { name: 'Szárított hús', worlds: { europa: 1, inka: 1 }, note: 'Az Andokban a szárított lámahús (charqui) ismert volt.' },
  viz: { name: 'Víz', worlds: { europa: 1, maja: 1, inka: 1, aztek: 1 } },
  kukorica: { name: 'Kukorica', worlds: { europa: 3, maja: 1, inka: 1, aztek: 1 }, note: 'Amerikai növény: Európába csak a földrajzi felfedezések után került (kora újkortól).' },
  bab: { name: 'Bab (amerikai)', worlds: { europa: 3, maja: 1, inka: 1, aztek: 1 }, note: 'A közönséges bab amerikai eredetű; Európában a kora újkortól terjedt.' },
  tok: { name: 'Tök', worlds: { europa: 3, maja: 1, inka: 1, aztek: 1 }, note: 'A sütőtök amerikai eredetű.' },
  burgonya: { name: 'Burgonya', worlds: { europa: 3, inka: 1 }, note: 'Az Andokból származik; Európában a kora újkortól, széles körben a 18. századtól terjedt.' },
  quinoa: { name: 'Quinoa', worlds: { inka: 1 } },
  kakao: { name: 'Kakaó', worlds: { europa: 3, maja: 1, aztek: 1 }, note: 'Mezoamerikai növény; Európába a 16. században került, de ott nem termeszthető – csak kereskedelemmel.' },
  chili: { name: 'Chili', worlds: { europa: 3, maja: 1, inka: 1, aztek: 1 } },
  paradicsom: { name: 'Paradicsom', worlds: { europa: 3, maja: 1, aztek: 1 }, note: 'Mezoamerikában háziasították; Európában a kora újkortól ismert.' },
};
// mely növényt termeszthet a mezőgazdasági épület
export const CROPS = { farm: ['buza', 'kukorica', 'bab', 'tok', 'burgonya', 'quinoa', 'chili', 'paradicsom'], orchard: ['alma'] };
export const foodAllowed = (food, world, era) => { const w = FOODS[food]?.worlds?.[world]; return !!w && era >= w; };

export const WORLDS = {
  europa: { name: 'Folyóparti város', tag: 'Európa · fiktív település', eras: EU_ERAS, buildings: EU_B, living: LIVING, gen: 'river',
    intro: 'Egy kitalált folyóparti település története öt korszakon át. A korszakok egyszerűsített, fiktív modellt mutatnak – nem minden társadalom fejlődött így.' },
  maja: { name: 'Maja városállam', tag: 'Trópusi karsztos alföld', eras: [{ id: 1, name: 'Klasszikus kor (kb. 250–900)', tk: '1. Az ókor', sky: '#f4e2b8' }], buildings: MAJA_B, gen: 'maja',
    living: { 1: ['okori_gazdalkodo_no', 'ontozo_munkas'] }, intro: 'Önálló városállam a karsztos alföldön: kevés a felszíni víz, a víztározók és a milpa tartják el a lakosságot. Sok városállam létezett – nem egységes birodalom.' },
  inka: { name: 'Inka hegyvidéki település', tag: 'Andok', eras: [{ id: 1, name: 'Inka állam (15–16. sz.)', tk: '3. A kora újkor', sky: '#dbe8f2' }], buildings: INKA_B, gen: 'andok',
    living: { 1: ['okori_gazdalkodo_no', 'ontozo_munkas'] }, intro: 'Meredek hegyoldalak, eltérő magassági övek: teraszok, raktárak és kőutak teszik lakhatóvá a tájat. Saját intézményrendszer, nem európai rendi monarchia.' },
  aztek: { name: 'Azték (mexica) tavi város', tag: 'Mexikói-medence', eras: [{ id: 1, name: 'Hármas Szövetség (15–16. sz.)', tk: '3. A kora újkor', sky: '#e6edd9' }], buildings: AZTEK_B, gen: 'to',
    living: { 1: ['okori_gazdalkodo_no', 'ontozo_munkas'] }, intro: 'Sziget a tóban: chinampák, csatornák, töltésutak és vízvezeték biztosítják a nagyváros ellátását.' },
};
// a civilizációs világokhoz nincs saját lakóatlasz, ezért a lakókat nem jelenítjük meg ott (hiányzó asset)
WORLDS.maja.living = null; WORLDS.inka.living = null; WORLDS.aztek.living = null;

export const CATS = { lakas: 'Lakás', elelem: 'Élelem', gazdasag: 'Gazdaság', infra: 'Közlekedés, víz', kozosseg: 'Közösség', tudas: 'Tudás', vedelem: 'Védelem', energia: 'Energia' };
