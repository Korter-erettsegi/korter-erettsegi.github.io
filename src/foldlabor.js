// A Földlabor térképei és a tanmenet, a tankönyv és a történelem kapcsolata (Geoflow.jsx).
// Térkép: [azonosító, felirat]. A '' a GeoFlow világtérkép, a többi a public/magyarorszag és a public/terepasztalok alkalmazása.
export const TERKEPEK = [
  ['', 'Világtérkép'], ['magyarorszag', 'Magyarország'], ['termeszet', 'Természetföldrajz'], ['kihivas', 'Globális kihívások'], ['felmelegedes', 'Felmelegedés'], ['vilag', 'Világgazdaság'], ['eu', 'Európai Unió'], ['szomszedok', 'Szomszédaink'],
  ['japan', 'Japán'], ['kina', 'Kína'], ['tigrisek', 'Kistigrisek'], ['usa', 'USA'], ['latin', 'Latin-Amerika'], ['arab', 'Arab térség'], ['afrika', 'Fekete-Afrika'], ['tortenelem', 'Történelmi atlasz'], ['animaciok', 'Történelmi animációk'],
];
// animációs történelmi térképek: [film, melyik terepasztalon fut] (public/terepasztalok/filmek.js)
export const FILMEK = { tatarjaras: 'szomszedok' };
// a történelmi atlasz területei (public/terepasztalok/tortatlasz.js)
export const ATLASZ = ['karpat', 'teuropa', 'tvilag', 'tazsia', 'tgorog', 'tokor', 'tkelet', 'tafrika', 'tamerika'];
const LECKE = /^(ora-\d{1,2}-\d{4}|csillagaszat)$/;
// cél: 'kina', 'kina~r:ovezet' (térkép és réteg), 'eu~o:POL' (országnézet), 'ora-9-1054', 'csillagaszat'; ismeretlen célnál a világtérkép nyílik
export function celBont(cel = '') {
  if (LECKE.test(cel)) return { id: '', src: `./geoflow/index.html#${cel}` };
  const [id, reteg = ''] = cel.split('~'); const jo = /^((r:|e:)?[a-z0-9_]{1,20}|o:[A-Z]{3})$/.test(reteg) ? reteg : '';
  if (!id || !TERKEPEK.some((t) => t[0] === id)) return { id: '', src: './geoflow/index.html' };
  if (id === 'animaciok') { const f = FILMEK[reteg] ? reteg : Object.keys(FILMEK)[0]; return { id, src: `./terepasztalok/index.html?t=${FILMEK[f]}&film=${f}` }; }
  // történelmi atlasz: 'tortenelem~karpat_1526' (terület és év, Kr. e. 'm323'), 'tortenelem~karpat_l30a' (atlasztéma)
  if (id === 'tortenelem') { const m = /^([a-z]+)_(?:l(\d{1,2}[a-d]?|kal|kv|gy|v1|v2|m45)|(m?\d{1,4}))$/.exec(reteg), t = m && ATLASZ.includes(m[1]) ? m : null; return { id, src: `./terepasztalok/index.html?t=${t ? t[1] : 'karpat'}${t?.[2] ? `&lap=${t[2]}` : `&ev=${t ? t[3] : 1526}`}` }; }
  const r = jo ? encodeURIComponent(jo) : '';
  return id === 'magyarorszag' ? { id, src: `./magyarorszag/index.html${r ? `?r=${r}` : ''}` } : { id, src: `./terepasztalok/index.html?t=${id}${r ? `&r=${r}` : ''}` };
}
// [óraszámok, téma, [[felirat, cél], ...]]
export const TANMENET = [
  { evf: '10. évfolyam', sor: [
    ['2–3', 'A világgazdaság folyamatai, jelenségei', [['Centrum és periféria', 'vilag~centrum'], ['Három erőtér', 'vilag~r:eroter'], ['Fejlettség', 'vilag~gdpppp']]],
    ['4–5', 'A nemzetgazdaságtól a globális világgazdaságig', [['Integrációk', 'vilag~integ'], ['BRICS', 'vilag~brics'], ['Pénzügyi központok', 'vilag~r:tozsde']]],
    ['8', 'Az európai gazdasági erőtér', [['Globális városok', 'eu~r:varosok'], ['Iparvidékek', 'eu~r:ipar'], ['Kikötők', 'eu~r:kikoto']]],
    ['9', 'Kék banántól a félperifériák felé', [['Kék banán', 'eu~r:magter'], ['Fejlettség', 'eu~gdpppp']]],
    ['10–13', 'Kulturális és gazdasági szomszédaink Európában', [['Szomszédaink', 'szomszedok'], ['Magyar vonatkozás', 'szomszedok~r:magyar'], ['Turizmus', 'szomszedok~r:turizmus']]],
    ['14', 'Tények az EU-ról', [['Bővülés', 'eu~bovules'], ['Euróövezet', 'eu~euro'], ['Schengen', 'eu~schengen']]],
    ['15', 'Ázsia centrumországa, Japán', [['Japán', 'japan'], ['Tűzhányók, rengések', 'japan~r:veszely'], ['Kistigrisek', 'tigrisek~hullam']]],
    ['16', 'Az új világgazdasági hatalom: Kína', [['Gazdasági övezetek', 'kina~r:ovezet'], ['Népsűrűség', 'kina~e:nep'], ['Új selyemút', 'kina~r:vilag']]],
    ['17–18', 'Amerikai gazdasági erőtér', [['Ipari övezetek', 'usa~r:ipar'], ['Mezőgazdasági övek', 'usa~r:agrar'], ['Latin-Amerika', 'latin']]],
    ['21–22', 'Arab térség, Délnyugat-Ázsia', [['Kőolaj', 'arab~r:olaj'], ['Fejlődési utak', 'arab~ut'], ['Szorosok', 'arab~r:szoros']]],
    ['25–26', 'Fekete-Afrika jelene és jövője', [['Nyersanyagok', 'afrika~r:nyers'], ['Népességnövekedés', 'afrika~popgrowth'], ['Egykori gyarmatok', 'afrika~gyarmat']]],
    ['29–32', 'Helyi problémák, globális kihívások', [['Mért felmelegedés', 'felmelegedes~meleg'], ['Tengerszint', 'felmelegedes~tenger'], ['Következmények', 'felmelegedes~r:hatas']]],
    ['33', 'Fenntarthatóság', [['Forgatókönyvek', 'felmelegedes~gorbe'], ['CO₂ egy főre', 'felmelegedes~co2pc'], ['Megújuló áram', 'felmelegedes~renelec']]] ] },
  { evf: '11. évfolyam', sor: [
    ['2', 'Magyarország földrajzi helyzete', [['Magyarország', 'magyarorszag'], ['Szomszédaink', 'szomszedok']]],
    ['3', 'Magyarország domborzata', [['Nagytájak', 'magyarorszag~nagytaj'], ['Középtájak', 'magyarorszag~kozeptaj'], ['Kőzetek', 'magyarorszag~kozet']]],
    ['4', 'Magyarország vízrajza', [['Folyók, tavak terhelése', 'magyarorszag~vizmin'], ['Vízhiány', 'magyarorszag~vizhiany']]],
    ['5', 'Éghajlati adottságok', [['Éghajlati hatások', 'magyarorszag~hatas'], ['Hőmérséklet', 'magyarorszag~ho'], ['Csapadék', 'magyarorszag~csapadek']]],
    ['8–11', 'Energiai adottságok, bányászat', [['Energia', 'magyarorszag~energia'], ['Ásványkincsek', 'magyarorszag~asvany'], ['Medencealjzat', 'magyarorszag~aljzat']]],
    ['14–16', 'A gazdaság szerkezetének változása', [['Ipar', 'magyarorszag~ipar'], ['Mezőgazdaság', 'magyarorszag~agrar'], ['GDP egy főre', 'magyarorszag~gdp']]],
    ['19–21', 'Az Észak-Alföldi régió gazdasága', [['Régiók', 'magyarorszag~regio'], ['Munkanélküliség', 'magyarorszag~munka'], ['Átlagkereset', 'magyarorszag~ber']]],
    ['24–25', 'Magyarország közlekedésföldrajza', [['Közlekedés', 'magyarorszag~kozl'], ['Megyék', 'magyarorszag~megye']]],
    ['27–30', 'Turisztikai régiók', [['Turizmus', 'magyarorszag~turizmus'], ['Vendégéjszakák', 'magyarorszag~vend']]],
    ['32–34', 'Idegenforgalmi célpontok, látnivalók', [['Világörökség', 'magyarorszag~vo'], ['Nemzeti parkok', 'magyarorszag~np'], ['Borvidékek', 'magyarorszag~bor']]] ] },
  { evf: '9. és 11. évfolyam, OH-tankönyv', sor: [
    ['9.', 'A Föld mint kőzetbolygó', [['Kőzetlemezek', 'termeszet~r:lemez'], ['Tűzhányók', 'termeszet~r:vulkan'], ['Hegységrendszerek', 'termeszet~r:hegyseg'], ['Földtörténet', 'termeszet~foldtort']]],
    ['9.', 'Légkör, vízburok, övezetesség', [['Tengeráramlások', 'termeszet~r:meleg'], ['Állandó szelek', 'termeszet~r:szel'], ['Éghajlati övek', 'termeszet~koppen'], ['Évi csapadék', 'termeszet~csapadek']]],
    ['11.', 'Energia, nyersanyag, élelem', [['Energia', 'kihivas~r:eromu'], ['Nyersanyagok', 'kihivas~r:banya'], ['Éhezés', 'kihivas~r:elelem']]],
    ['11.', 'Népesség, szolgáltatások', [['Vándorlás', 'kihivas~r:vandor'], ['Népességgondok', 'kihivas~r:nepes'], ['Hajóutak', 'kihivas~r:hajo'], ['Turizmus', 'kihivas~r:turizmus']]],
    ['11.', 'Víz, hulladék, katasztrófák', [['Vízhiány', 'kihivas~r:viz'], ['Hulladék', 'kihivas~r:hulladek'], ['Katasztrófák', 'kihivas~r:katasztrofa'], ['Trópusi ciklonok', 'kihivas~r:ciklon']]] ] },
  { evf: 'Történelem', sor: [
    ['', 'Atlasz: ókor', [['Ókori Kelet', 'tortenelem~tkelet_l5'], ['Perzsa Birodalom', 'tortenelem~tokor_l6a'], ['Hellász', 'tortenelem~tgorog_l6b'], ['Görög–perzsa háborúk', 'tortenelem~tgorog_l7a'], ['Nagy Sándor', 'tortenelem~tokor_l7b'], ['Itália', 'tortenelem~tgorog_l8a'], ['Pun háborúk', 'tortenelem~teuropa_l8b'], ['Róma hódításai', 'tortenelem~teuropa_l8d'], ['Római Birodalom', 'tortenelem~teuropa_l9b'], ['Pannonia, Dacia', 'tortenelem~karpat_l11b'], ['Hunok', 'tortenelem~teuropa_l12'], ['Népvándorlás', 'tortenelem~teuropa_l11a']], ['Kereszténység', 'tortenelem~teuropa_l10c']],
    ['', 'Atlasz: magyar középkor', [['Vándorlás', 'tortenelem~teuropa_l14a'], ['Honfoglalás', 'tortenelem~karpat_l14b'], ['Kalandozások', 'tortenelem~teuropa_lkal'], ['Szent István', 'tortenelem~karpat_l16a'], ['Tatárjárás', 'tortenelem~karpat_l18b'], ['Tartományurak', 'tortenelem~karpat_l20a'], ['Nagy Lajos', 'tortenelem~teuropa_l20b'], ['Zsigmond', 'tortenelem~karpat_l20c'], ['Hunyadi János', 'tortenelem~karpat_l22a'], ['Mátyás', 'tortenelem~karpat_l22b']]],
    ['', 'Atlasz: európai középkor', [['Kereskedelem, városok', 'tortenelem~teuropa_lkv'], ['Az iszlám', 'tortenelem~tvilag_l15a'], ['Nagy Károly', 'tortenelem~teuropa_l13a'], ['9–10. század', 'tortenelem~teuropa_l13b'], ['Keresztes hadjáratok', 'tortenelem~teuropa_l15b'], ['Oszmán hódítás', 'tortenelem~teuropa_l21b']]],
    ['', 'Atlasz: török kor', [['1526: Mohács', 'tortenelem~karpat_l26b'], ['Két király', 'tortenelem~karpat_l28a'], ['Várháborúk', 'tortenelem~karpat_l28b'], ['Három részre szakadva', 'tortenelem~karpat_l30a'], ['Vallások', 'tortenelem~karpat_l30b'], ['Erdélyi fejedelmek', 'tortenelem~karpat_l32b'], ['A török kiűzése', 'tortenelem~karpat_l36a']]],
    ['', 'Atlasz: kora újkor, világ', [['Gyarmatbirodalmak, 1530–1999', 'tortenelem~tvilag_lgy'], ['Felfedezések', 'tortenelem~tvilag_l25a'], ['Reformáció', 'tortenelem~teuropa_l29a'], ['Harmincéves háború', 'tortenelem~teuropa_l33a'], ['Amerikai függetlenség', 'tortenelem~tamerika_l39b']]],
    ['', 'Atlasz: reformkor, szabadságharcok', [['Rákóczi', 'tortenelem~karpat_l36b'], ['Népek, 1787', 'tortenelem~karpat_l38b'], ['1848 nyár–ősz', 'tortenelem~karpat_l44a'], ['1848–49 tele', 'tortenelem~karpat_l44b'], ['1849 tavasz', 'tortenelem~karpat_l45a'], ['1849 nyár', 'tortenelem~karpat_l45b']], ['Reformkor', 'tortenelem~karpat_l43a'], ['1848 tavasza', 'tortenelem~karpat_l43b']],
    ['', 'Atlasz: 19. század', [['Napóleon', 'tortenelem~teuropa_l41c'], ['Szent Szövetség', 'tortenelem~teuropa_l42a'], ['Ipari forradalom', 'tortenelem~teuropa_l42b'], ['Olasz, német egység', 'tortenelem~teuropa_l46a'], ['Amerikai polgárháború', 'tortenelem~tamerika_l48b'], ['Balkán', 'tortenelem~teuropa_l46c'], ['Afrika gyarmatosítása', 'tortenelem~tafrika_l51c']]],
    ['', 'Atlasz: világháborúk, Trianon', [['Az I. világháború egyben', 'tortenelem~tvilag_lv1'], ['A II. világháború egyben', 'tortenelem~tvilag_lv2'], ['Szövetségek', 'tortenelem~teuropa_l51b'], ['Népek, 1910', 'tortenelem~karpat_l52a'], ['I. világháború', 'tortenelem~teuropa_l53a'], ['1918–19', 'tortenelem~karpat_l54a'], ['Tanácsköztársaság', 'tortenelem~karpat_l54b'], ['Trianon', 'tortenelem~karpat_l57a'], ['II. világháború, 1939–42', 'tortenelem~teuropa_l61a'], ['II. világháború, 1942–45', 'tortenelem~teuropa_l61b'], ['Revízió', 'tortenelem~karpat_l63a'], ['Német megszállás', 'tortenelem~karpat_l63b'], ['Hadszíntér, 1944–45', 'tortenelem~karpat_l65a']], ['Orosz forradalom', 'tortenelem~teuropa_l53b'], ['Európa a békék után', 'tortenelem~teuropa_l55b'], ['Holokauszt Európában', 'tortenelem~teuropa_l62a'], ['Holokauszt Magyarországon', 'tortenelem~karpat_l62b'], ['Csendes-óceáni háború', 'tortenelem~tvilag_l64a']],
    ['', 'Atlasz: 1945 után', [['Magyarország 1945 után, 1956', 'tortenelem~karpat_lm45'], ['Megosztott Európa', 'tortenelem~teuropa_l66a'], ['Kétpólusú világ', 'tortenelem~tvilag_l68'], ['A Szovjetunió szétesése', 'tortenelem~tvilag_l72b'], ['Délszláv háborúk', 'tortenelem~teuropa_l75a'], ['Európai integráció', 'tortenelem~teuropa_l72a']]],
    ['', 'Atlasz: a világ az időben', [['Ókori Kelet, Kr. e. 1500', 'tortenelem~tkelet_m1500'], ['Mongol Birodalom', 'tortenelem~tazsia_1279'], ['Amerika, 1492', 'tortenelem~tamerika_1492'], ['Gyarmatok, 1914', 'tortenelem~tvilag_1914'], ['Afrika, 1960', 'tortenelem~tafrika_1960']]],
    ['', 'Európa határai', [['100: Római Birodalom', 'eu~tort100'], ['800: Nagy Károly', 'eu~tort800'], ['1650: a vesztfáliai béke után', 'eu~tort1650'], ['1815: bécsi kongresszus', 'eu~tort1815'], ['1914', 'eu~tort1914'], ['1920', 'eu~tort1920'], ['1945', 'eu~tort1945']]],
    ['', 'Animált térképek', [['1241–42: a tatárjárás', 'animaciok~tatarjaras']]],
    ['', 'A Kárpát-medence', [['1000', 'szomszedok~tort1000'], ['1492: Mátyás halála után', 'szomszedok~tort1492'], ['1880: a Monarchia', 'szomszedok~tort1880'], ['1920: Trianon', 'szomszedok~tort1920'], ['1938', 'szomszedok~tort1938']]],
    ['', 'A világ', [['1492: felfedezések', 'vilag~tort1492'], ['1880: gyarmatbirodalmak', 'vilag~tort1880'], ['1960: gyarmatok felszabadulása', 'vilag~tort1960']]] ] },
];
