// Aranyszínű vonalrajzok a Cornell-jegyzet összefoglalójának jobb alsó sarkába.
// Előbb a lecke címe alapján (kulcsszavak), ha nincs találat, a lecke korszaka (évszámai) alapján választunk.

export const ART = {
  '01': 'Ókori Egyiptom – gízai piramisok',
  '02': 'Görög építészet – Parthenón',
  '03': 'Római építészet – Colosseum',
  '04': 'Kereszténység – bazilika',
  '05': 'Az iszlám világa – mecset',
  '06': 'A középkori uradalom – vár',
  '07': 'Honfoglalás – jurta és ló',
  '08': 'Magyar királyság – Szent Korona',
  '09': 'Várépítés a tatárjárás után – Visegrád',
  '10': 'Földrajzi felfedezések – vitorlás',
  '11': 'Reformáció – Biblia és lúdtoll',
  '12': 'Végvári küzdelmek',
  '13': 'Erdély – erődtemplom',
  '14': 'Magyarország a Habsburg Birodalomban – kastély',
  '15': 'Amerikai államszervezet – Capitolium',
  '16': 'Ipari forradalom – gőzmozdony',
  '17': 'Reformkor – Széchenyi Lánchíd',
  '18': 'Márciusi forradalom – nyomdagép',
  '19': 'Második ipari forradalom – gyár',
  '20': 'Dualizmus – Országház',
  '21': 'Első világháború – lövészárok',
  '22': 'Trianoni béke – Nagy Trianon-palota',
  '23': 'Klebelsberg iskolaprogramja – népiskola',
  '24': 'Második világháború – romváros',
  '25': 'Holokauszt – Cipők a Duna-parton',
  '26': 'Hidegháború – berlini fal',
  '27': 'Német újraegyesítés – Brandenburgi kapu',
  '28': 'Rákosi-korszak – nehézipar',
  '29': '1956 – lyukas zászló',
  '30': 'Kádár-korszak – lakótelep',
  '31': 'Rendszerváltoztatás – a vasfüggöny lebontása',
  '32': 'Európai Unió – Európai Parlament',
  '33': 'Középkori uradalom',
  '34': 'Jobbágyok munka közben',
  '35': 'Budai Nagy Antal – parasztfelkelés',
  '36': 'Nándorfehérvár',
  '37': 'Egri vár',
  '38': 'Boldogkő vára',
  '39': 'Sopron – Tűztorony',
  '40': 'Teleki Pál – Carte Rouge',
};

// Sorrend számít: a konkrétabb szabály előrébb áll.
const RULES = [
  [/teleki|carte rouge|külpolitik/, '40'],
  [/holo[ck]au[sc]|deportál|nyilas|német megszállás/, '25'],
  [/trianon|békefeltétel|békediktátum|párizs környéki/, '22'],
  [/első világháború|lövészárok/, '21'],
  [/1956|megtorlás/, '29'],
  [/újraegyesít|brandenburgi/, '27'],
  [/rendszerváltoz|rendszerváltás|szocialista rendszerek bukása|kétpólusú világ megszűn|vasfüggöny/, '31'],
  [/második világháború|világháború idején|háborúban|háború borzalmai|háború földön|felszabadítás és megszállás/, '24'],
  [/(^|[^a-záéíóöőúüű])náci|nemzetiszocial|fasizmus|tekintélyuralm/, '24'],
  [/hidegháború|kétpólusú|megosztott világ|kettéválás|szovjet blokk/, '26'],
  [/rákosi|kommunista diktatúra|szovjetizál|kollektiviz|sztálin|szovjet gazdaság|marxista/, '28'],
  [/kádár/, '30'],
  [/európai (unió|integráció)|közép-európai régió|globális|harmadik világ|fogyasztói társadalom/, '32'],
  [/állampolgár|parlamenti demokrácia|választ|önkormányzat|alaptörvény|demokratikus állam|modern magyar állam/, '20'],
  [/klebelsberg|horthy|bethlen|művelődési viszonyok|társadalmi rétegződés|1920|1930-as|húszas/, '23'],
  [/gazdasági válság|1929/, '19'],
  [/dualizmus|kiegyezés|millenni|világvárossá|monarchia/, '20'],
  [/második ipari|technikai (felfedezés|fejlődés)|modern életforma|modernizál/, '19'],
  [/ipari forradalom/, '16'],
  [/rákóczi|mária terézia|ii\. józsef|kalapos|habsburg|török kiűzés|barokk|abszolutizmus|felvilágosodás|alkotmányos (monarchia|királyság)|uralkodói udvar|örökösödési|betelepít|népesség növekedése|demográfiai változások, a nemzetiségi|népmozgás|etnikai viszonyok/, '14'],
  [/amerikai|usa\b|egyesült államok|1776/, '15'],
  [/1848|márciusi|pesti forradalom|áprilisi törvény|szabadságharc|függetlenségi nyilatkozat/, '18'],
  [/reformkor|reformmozgalom|széchenyi|kossuth|polgárosodás/, '17'],
  [/erdély|bocskai|bethlen gábor/, '13'],
  [/\beger|dobó/, '37'],
  [/hunyadi jános|nándorfehérvár|törökverő/, '36'],
  [/végvár|mohács|három részre|hódoltság|oszmán|török|zrínyi|jagelló/, '12'],
  [/reformáció|luther|kálvin|katolikus megújulás|hitvit/, '11'],
  [/felfedezés|gyarmatosít|világkereskedelem|indián/, '10'],
  [/mátyás|hunyadiak|visegrád/, '09'],
  [/dózsa|budai nagy|parasztfelkel/, '35'],
  [/tatárjárás|iv\. béla|várépít|újjáépítés/, '09'],
  [/károly róbert|i\. károly|nagy lajos|anjou|zsigmond|kiskirály|tartományúr|oligarch/, '38'],
  [/jézus|kereszténység (kialakul|születés|terjed|főbb tanítás|korai)|pál apostol|tanítvány|ószövetség|zsidó/, '04'],
  [/pannónia|róma|római|caesar|augustus|pun háború|itália|dacia|császárkor|népvándorlás|hunok|frank|germán/, '03'],
  [/görög|athén|hellász|polisz|periklész|kleiszthenész|olümpia|nagy sándor|makedón|hellenisz|perzsa|kréta|mükéné|antik/, '02'],
  [/egyiptom|nílus|mezopotámia|sumer|babilon|ókori kelet|őskor|közel-kelet|ember kialakulása/, '01'],
  [/jobbágy|mezőgazdasági technika|falvak|agrártársadalm/, '34'],
  [/város|céh|kereskedelem/, '39'],
  [/uradalom|feudális/, '33'],
  [/lovag|élet a várban|keresztes|kolostor|romanika|gótika|egyház/, '06'],
  [/iszlám|arab|mohamed|világvallás/, '05'],
  [/honfoglal|őstörténet|kalandozás|magyarok eredet|magyar nép vándorlás/, '07'],
  [/szent istván|államalapít|államszervez|aranybulla|árpád|koronázási|szent lászló|kálmán|géza|vármegy|egyházszervez/, '08'],
];

function byYear(from, to, scope) {
  const a = Number(from); const b = Number(to);
  if (!Number.isFinite(a) && !Number.isFinite(b)) return null;
  const y = Number.isFinite(a) && Number.isFinite(b) ? (a + b) / 2 : (Number.isFinite(a) ? a : b);
  const hu = scope === 'magyar';
  if (y < -800) return '01';
  if (y < -150) return '02';
  if (y < 476) return '03';
  if (y < 1000) return hu ? '07' : '06';
  if (y < 1301) return hu ? '08' : '06';
  if (y < 1526) return hu ? '38' : '39';
  if (y < 1700) return hu ? '12' : '10';
  if (y < 1790) return '14';
  if (y < 1848) return hu ? '17' : '16';
  if (y < 1867) return hu ? '18' : '16';
  if (y < 1914) return hu ? '20' : '19';
  if (y < 1920) return '21';
  if (y < 1939) return hu ? '23' : '19';
  if (y < 1945) return '24';
  if (y < 1956) return hu ? '28' : '26';
  if (y < 1989) return hu ? '30' : '26';
  return '32';
}

export function artFor({ title = '', ch, meta, subject } = {}) {
  if (subject === 'foldrajz') return null;
  const text = [title, meta?.title, ch?.title].filter(Boolean).join(' ').toLowerCase();
  const hit = RULES.find(([re]) => re.test(text));
  const id = hit ? hit[1] : byYear(meta?.from, meta?.to, meta?.scope);
  return id ? { id, src: `./vonalrajz/${id}.webp`, alt: ART[id] } : null;
}
