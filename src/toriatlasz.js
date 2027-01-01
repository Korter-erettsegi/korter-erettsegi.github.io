// A digitális történelmi atlasz oldala (pages/Toriatlasz.jsx). Maga a térkép a public/terepasztalok alkalmazásban fut.
// a történelmi atlasz területei (public/terepasztalok/tortatlasz.js)
export const ATLASZ = ['karpat', 'teuropa', 'tvilag', 'tazsia', 'tgorog', 'tokor', 'tkelet', 'tafrika', 'tamerika'];
// animációs történelmi térképek: [film, melyik terepasztalon fut] (public/terepasztalok/filmek.js)
export const FILMEK = { tatarjaras: 'szomszedok' };
// cél: 'karpat_1526' (terület és év, Kr. e. 'm323'), 'karpat_l30a' (atlasztéma), 'film-tatarjaras'; ismeretlen célnál a Kárpát-medence nyílik
export function atlaszCel(cel = '') {
  const f = /^film-([a-z]+)$/.exec(cel); if (f && FILMEK[f[1]]) return { film: f[1], src: `./terepasztalok/index.html?t=${FILMEK[f[1]]}&film=${f[1]}` };
  const m = /^([a-z]+)_(?:l(\d{1,2}[a-d]?|kal|kv|gy|v1|v2|m45)|(m?\d{1,4}))$/.exec(cel), t = m && ATLASZ.includes(m[1]) ? m : null;
  return { film: '', src: `./terepasztalok/index.html?t=${t ? t[1] : 'karpat'}${t?.[2] ? `&lap=${t[2]}` : `&ev=${t ? t[3] : 1526}`}` };
}
// [témakör, [[felirat, cél], ...]]
export const TEMASOR = [
  ['Ókor', [['Ókori Kelet', 'tkelet_l5'], ['Perzsa Birodalom', 'tokor_l6a'], ['Hellász', 'tgorog_l6b'], ['Görög–perzsa háborúk', 'tgorog_l7a'], ['Nagy Sándor', 'tokor_l7b'], ['Itália', 'tgorog_l8a'], ['Pun háborúk', 'teuropa_l8b'], ['Róma hódításai', 'teuropa_l8d'], ['Római Birodalom', 'teuropa_l9b'], ['Pannonia, Dacia', 'karpat_l11b'], ['Hunok', 'teuropa_l12'], ['Népvándorlás', 'teuropa_l11a'], ['Kereszténység', 'teuropa_l10c']]],
  ['Magyar középkor', [['Vándorlás', 'teuropa_l14a'], ['Honfoglalás', 'karpat_l14b'], ['Kalandozások', 'teuropa_lkal'], ['Szent István', 'karpat_l16a'], ['Tatárjárás', 'karpat_l18b'], ['Tartományurak', 'karpat_l20a'], ['Nagy Lajos', 'teuropa_l20b'], ['Zsigmond', 'karpat_l20c'], ['Hunyadi János', 'karpat_l22a'], ['Mátyás', 'karpat_l22b']]],
  ['Európai középkor', [['Kereskedelem, városok', 'teuropa_lkv'], ['Az iszlám', 'tvilag_l15a'], ['Nagy Károly', 'teuropa_l13a'], ['9–10. század', 'teuropa_l13b'], ['Keresztes hadjáratok', 'teuropa_l15b'], ['Oszmán hódítás', 'teuropa_l21b']]],
  ['Török kor, Rákóczi', [['1526: Mohács', 'karpat_l26b'], ['Két király', 'karpat_l28a'], ['Várháborúk', 'karpat_l28b'], ['Három részre szakadva', 'karpat_l30a'], ['Vallások', 'karpat_l30b'], ['Erdélyi fejedelmek', 'karpat_l32b'], ['A török kiűzése', 'karpat_l36a'], ['Rákóczi', 'karpat_l36b'], ['Népek, 1787', 'karpat_l38b']]],
  ['Kora újkor, világ', [['Gyarmatbirodalmak, 1530–1999', 'tvilag_lgy'], ['Felfedezések', 'tvilag_l25a'], ['Reformáció', 'teuropa_l29a'], ['Harmincéves háború', 'teuropa_l33a'], ['Amerikai függetlenség', 'tamerika_l39b']]],
  ['Reformkor, szabadságharcok', [['Reformkor', 'karpat_l43a'], ['1848 tavasza', 'karpat_l43b'], ['1848 nyár–ősz', 'karpat_l44a'], ['1848–49 tele', 'karpat_l44b'], ['1849 tavasz', 'karpat_l45a'], ['1849 nyár', 'karpat_l45b']]],
  ['19. század', [['Napóleon', 'teuropa_l41c'], ['Szent Szövetség', 'teuropa_l42a'], ['Ipari forradalom', 'teuropa_l42b'], ['Olasz, német egység', 'teuropa_l46a'], ['Amerikai polgárháború', 'tamerika_l48b'], ['Balkán', 'teuropa_l46c'], ['Afrika gyarmatosítása', 'tafrika_l51c']]],
  ['Világháborúk, Trianon', [['Az I. világháború egyben', 'tvilag_lv1'], ['A II. világháború egyben', 'tvilag_lv2'], ['Szövetségek', 'teuropa_l51b'], ['Népek, 1910', 'karpat_l52a'], ['I. világháború', 'teuropa_l53a'], ['Orosz forradalom', 'teuropa_l53b'], ['1918–19', 'karpat_l54a'], ['Tanácsköztársaság', 'karpat_l54b'], ['Trianon', 'karpat_l57a'], ['Európa a békék után', 'teuropa_l55b'], ['II. világháború, 1939–42', 'teuropa_l61a'], ['II. világháború, 1942–45', 'teuropa_l61b'], ['Csendes-óceáni háború', 'tvilag_l64a'], ['Holokauszt Európában', 'teuropa_l62a'], ['Holokauszt Magyarországon', 'karpat_l62b'], ['Revízió', 'karpat_l63a'], ['Német megszállás', 'karpat_l63b'], ['Hadszíntér, 1944–45', 'karpat_l65a']]],
  ['1945 után', [['Magyarország 1945 után, 1956', 'karpat_lm45'], ['Megosztott Európa', 'teuropa_l66a'], ['Kétpólusú világ', 'tvilag_l68'], ['A Szovjetunió szétesése', 'tvilag_l72b'], ['Délszláv háborúk', 'teuropa_l75a'], ['Európai integráció', 'teuropa_l72a']]],
  ['A világ az időben', [['Ókori Kelet, Kr. e. 1500', 'tkelet_m1500'], ['Mongol Birodalom', 'tazsia_1279'], ['Amerika, 1492', 'tamerika_1492'], ['Gyarmatok, 1914', 'tvilag_1914'], ['Afrika, 1960', 'tafrika_1960']]],
  ['Európa határai', [['100: Római Birodalom', 'teuropa_100'], ['800: Nagy Károly', 'teuropa_800'], ['1650: a vesztfáliai béke után', 'teuropa_1650'], ['1815: bécsi kongresszus', 'teuropa_1815'], ['1914', 'teuropa_1914'], ['1920', 'teuropa_1920'], ['1945', 'teuropa_1945']]],
  ['Animált térképek', [['1241–42: a tatárjárás', 'film-tatarjaras']]],
  ['A Kárpát-medence', [['1000', 'karpat_1000'], ['1492: Mátyás halála után', 'karpat_1492'], ['1880: a Monarchia', 'karpat_1880'], ['1920: Trianon', 'karpat_1920'], ['1938', 'karpat_1938']]],
  ['A világ', [['1492: felfedezések', 'tvilag_1492'], ['1880: gyarmatbirodalmak', 'tvilag_1880'], ['1960: gyarmatok felszabadulása', 'tvilag_1960']]],
];
