// A tananyag és a követelmények térképre fordítása: melyik szövegrész melyik országot, helyet, réteget jelenti.
export const kod = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // ékezet nélkül, azonos hosszban
const rx = (s) => kod(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// melléknévi vagy rövidített alakok; a „lett”, „mali” és hasonló köznévvel egybeeső alakokat szándékosan kihagyjuk
const MAS = { USA: ['USA', 'Egyesült Államok'], GBR: ['Egyesült Királyság', 'Nagy-Britannia', 'Anglia', 'brit', 'angol'], DEU: ['német'], TUR: ['török'], RUS: ['orosz(?!lan)'], POL: ['lengyel'], FIN: ['finn'], CZE: ['cseh'], GRC: ['görög'], ESP: ['spanyol'], FRA: ['francia'], ITA: ['olasz'], HRV: ['horvát'], NLD: ['holland'], CHE: ['svájci'], AUT: ['osztrák'], ZAF: ['Dél-afrikai Köztársaság'], ARE: ['Egyesült Arab Emírségek', 'Emírségek'], KOR: ['Dél-Korea', 'dél-koreai'], TWN: ['Tajvan'], COD: ['Kongói Demokratikus Köztársaság'], PSX: ['Palesztina', 'palesztin'], SAU: ['Szaúd-Arábia', 'szaúdi'] };
const VEG = '[a-z]{0,8}(?![A-Za-z])(?!-(?:ocean|tenger|oceani|lemez|csatorna|osfold))';
export function nevek(D, A) {
  const l = [], uj = (nev, ref, orsz) => {
    const f = [nev.replace(/\s*\([^)]*\)/g, ''), ...(nev.match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1))].map((x) => x.trim()).filter((x) => x.length > 1 && /^[A-ZÁÉÍÓÖŐÚÜŰ]/.test(x));
    const a = f.map((x) => rx(x) + (x.length < 4 ? '(?:-[a-z]+)?(?![A-Za-z])' : VEG));
    if (orsz) { for (const x of f) if (x.length > 4 && !/ország|-/.test(x)) a.push(`${rx(x.toLowerCase())}(?:i|iak|iai)?(?![A-Za-z])`); for (const x of MAS[ref.o.a] || []) a.push(x.includes('(?!') ? `${x}[a-z]{0,6}(?![A-Za-z])` : rx(x) + (x.length < 4 ? '(?:-[a-z]+)?(?![A-Za-z])' : VEG)); }
    if (a.length) l.push({ ref, h: Math.max(...f.map((x) => x.length), 0), re: new RegExp(`(?<![A-Za-z0-9-])(?:${a.join('|')})`, 'g') });
  };
  for (const o of D.orszag) uj(o.n, { t: 'o', o, n: o.n }, 1);
  for (const [k, r] of Object.entries(A.r)) { for (const p of r.p || []) uj(p[0], { t: 'p', k, p, n: p[0], c: p[1] }); for (const z of r.z || []) uj(z.n, { t: 'z', k, z, n: z.n, c: z.g[0] }); }
  for (const h of D.hely) if (h.k !== 'ország') uj(h.n, { t: 'h', h, n: h.n, c: h.p });
  return l.sort((a, b) => b.h - a.h);
}
// [{i, v, ref}] szövegsorrendben, átfedés nélkül, a hosszabb név nyer
export function keres(lista, szoveg) {
  const s = kod(szoveg), ki = []; if (s.length !== szoveg.length) return ki;
  for (const x of lista) for (const m of s.matchAll(x.re)) { const i = m.index, v = i + m[0].length; if (!ki.some((q) => i < q.v && v > q.i)) ki.push({ i, v, ref: x.ref }); }
  return ki.sort((a, b) => a.i - b.i);
}
// kulcsszó -> a jelentését mutató réteg, a térképen először megtalált jelölt nyer
const KULCS = [
  [/oskontinens|foldtortenet|osido|oido|kozepido|ujido|harmadido|negyedido/, 'foldtort'], [/hidegtengeraramlas|tengeraramlas|aramlasok|^az aramlas/, 'r:meleg'], [/passzat|legkorzes|nyugatias szel|sarki szel|monszun/, 'r:szel', 'koppen'], [/fokhalozat|felgomb|foldresz/, 'r:halo', 'r:foldresz'], [/forropont|forro pont/, 'r:forropont'], [/vulkan|tuzhanyo|kitores/, 'r:vulkan', 'r:veszely', 'r:katasztrofa'],
  [/hegysegrendszer/, 'r:hegyseg'], [/osfold|nagyszerkezet/, 'r:osfold'], [/lemez|foldreng|cunami|szokoar|hegysegkepzod|arok/, 'r:lemez', 'r:veszely', 'r:katasztrofa'], [/tropusi ciklon|hurrikan|tajfun|tornado/, 'r:ciklon', 'koppen'], [/ovezet|eghajlat|ovek|csapadek|\btajga|tundra|mediterran|szavanna|esoerdo|sivatag/, 'koppen'],
  [/katasztrofa|tomegmozgas|lavina|gleccserto|loszfal|arviz|talajeroz|erdotuz|aszaly|belviz|idojarasi jelens/, 'r:katasztrofa'], [/hulladek|szemet|lerakas|lerako/, 'r:hulladek'], [/vandorl|menekult|bevandor|elvandor/, 'r:vandor', 'migration'], [/vizhiany|vizstressz|vitatott|vitak a foly|vizkeszlet|tigris es|vizellatas|gleccser/, 'r:viz', 'waterres'], [/vizigeny|vizfelhasznal|vizlabnyom|vizfogyaszt/, 'agriwater', 'waterres'],
  [/tulnepesed|nepessegrobban|orszagpeld|nyomornegyed|nepesedespolit/, 'r:nepes', 'popgrowth'], [/oregedes|oregedo|nyugdij|idosek|fiatalodo/, 'old', 'medage'], [/termekenyseg|gyermekvallal|csaladtamog/, 'fertility'], [/halalozas|demografiai mutato|nepesedesi atmenet/, 'youth', 'popgrowth'], [/atomenergia|atomeromu/, 'nucelec', 'r:eromu'], [/geotermik|vizenergia|vizeromu|szelenergia|napenergia|biomassza/, 'r:eromu', 'renelec'], [/energiafogyaszt|villamosenergia|energiahiany|energiahatek/, 'energypc'], [/fosszilis|energiamix|energiavalsag/, 'fossil'],
  [/szenbanya|szenfele|olajhomok|ritkafold|koltan|bauxit|\bercek|vaserc|rez\b/, 'r:banya', 'r:nyers', 'r:energia', 'r:termek', 'r:ipar'], [/ehezes|elelmezes|ehseg|bosegara|elelmiszer|gmo|tulfogyaszt|fajtagazdag/, 'r:elelem', 'cereal'], [/internet|digitalis|outsourcing|kiszervez/, 'internet'], [/hajoz|legi kozleked|repuloter|csatornak/, 'r:hajo', 'r:kikoto', 'r:szoros'], [/tulturist|okoturi|luxusturiz|vedett terulet|nemzetkozi vedelem|nemzeti park/, 'r:turizmus'],
  [/schengen/, 'schengen'], [/euroovezet|\beurot?\b|monetaris|kozponti bank/, 'euro'], [/bovul|alapito|tagallam|europai unio/, 'bovules', 'eutag'], [/visegradi|benelux|balti allam|euroregio/, 'v4'],
  [/kek banan/, 'r:magter'], [/uveghaz/, 'folyamat'], [/tengerszint/, 'tenger'], [/parizsi egyezmeny|kiotoi|rioi/, 'jovo', 'gorbe'], [/szen-dioxid|co₂|kibocsat|legszennyez/, 'co2', 'co2pc'], [/megujulo/, 'renelec'], [/felmelegedes|eghajlatvaltoz/, 'meleg'],
  [/brics/, 'brics'], [/opec|koolaj-export/, 'opec'], [/asean/, 'asean', 'integ'], [/hullam|kistigris|ujonnan iparosod/, 'hullam'], [/triad|eroter/, 'r:eroter', 'r:magter'], [/integracio|mercosur|usmca|kereskedelmi ovezet|vamunio|kozos piac/, 'integ', 'bovules'], [/centrum|periferia|egyenlotlenseg/, 'centrum', 'ut', 'gdpppp'],
  [/kulonleges gazdasagi|gazdasagi ovezet/, 'r:ovezet'], [/selyemut/, 'r:vilag'], [/gyarmat/, 'gyarmat'], [/szahel|elsivatag/, 'r:gazd', 'r:viz', 'r:kornyezet'], [/vulkan|tuzhanyo|foldreng|szokoar/, 'r:veszely'], [/sinkanszen|boswash|varosovezet|tokaido/, 'r:kozl', 'r:ipar'],
  [/rozsdaovezet|napfenyovezet|ipari ovezet|iparvidek|nehezipar|autogyart|feldolgozoipar/, 'r:ipar', 'r:kozpont', 'r:magter'], [/kikoto|vizi ut|tengerhajoz/, 'r:kikoto', 'r:hajo'], [/szoros/, 'r:szoros', 'r:hajo'], [/koolaj|foldgaz/, 'r:olaj', 'r:energia', 'r:nyers'], [/nyersanyag|banyasz|gyemant|vaserc|lelohely/, 'r:nyers', 'r:energia', 'r:termek', 'r:ipar'],
  [/tozsde|reszveny|ertekpapir|valuta|imf|vilagbank/, 'r:tozsde'], [/transznacionalis|multinacionalis|tnc|csebol/, 'r:kozpont', 'r:tozsde'], [/ontozes|edesviz|vizhiany/, 'r:viz', 'waterres'], [/turizmus|idegenforgal/, 'r:turizmus', 'tourism'], [/vallas|iszlam/, 'r:varos', 'nep'],
  [/rizs|buza|kukorica|farm|ultetveny|legelte|mezogazdasag|agrar/, 'r:agrar', 'r:termeles', 'r:gazd', 'r:termek', 'agriwork'], [/varosodas|urbaniz|nagyvaros|agglomer/, 'urban'], [/oreged|korfa|elettartam/, 'medage'], [/nepessegrobban|szaporod|nepessegnoveked|nepesedesi/, 'popgrowth'], [/nepsuruseg|tomorul|nepessegtomor|suru[n]? lak/, 'e:nep', 'suruseg'],
  [/szegenyseg|ehez/, 'poverty', 'hdi'], [/hdi|emberi fejlettseg/, 'hdi'], [/export|kivitel|kereskedelm/, 'exports'], [/szolgaltat/, 'servgdp'], [/gdp|gni|nemzeti jovedelem|fejlettseg/, 'gdpppp'],
];
export function retegHozza(szoveg, van) { const s = kod(szoveg).toLowerCase(); for (const [r, ...k] of KULCS) if (r.test(s)) { const j = k.find(van); if (j) return j; } return ''; }
// melyik fogalomtémák tartoznak az asztalhoz (a követelmény alcímének eleje)
export const FOGALOM = { eu: ['6.2', 'A 6.'], szomszedok: ['6.2'], kina: ['6.1', '6.3'], japan: ['6.1', '6.3'], tigrisek: ['6.1', '6.3'], usa: ['6.1', '6.3', 'Az 5.'], latin: ['6.1', '5.2'], arab: ['6.1', '5.1'], afrika: ['5.1', '6.1'], termeszet: ['3.1.2', '3.1.3', '3.1.5', '3.2.3', '3.2.5', '3.3. ', '3.3.2', '4.5', '4.6', '4.8', 'A 3.2', 'A 4.'], kihivas: ['3.1.4', '3.2.6', '3.3.4', '5.1', 'Globális', 'A 10.'], vilag: ['6.1', '6.2', '6.3', '6.4', 'A 6.'], felmelegedes: ['3.2.2', '3.2.6', 'Globális', 'A 10.'] };
export const CSOPORT = [['Országok', ['ország']], ['Kőzetlemezek, ősföldek', ['kőzetlemez', 'ősföld', 'hegységrendszer']], ['Tengeráramlások', ['tengeráramlás']], ['Fokhálózat, földrészek, térségek', ['fokhálózat', 'földrész', 'térség']], ['Tájak, hegységek', ['táj', 'hegység', 'hegycsúcs', 'vulkán', 'sziget, félsziget', 'nemzeti park']], ['Vizek', ['folyó', 'tó', 'tenger', 'szoros, csatorna']], ['Városok', ['város', 'település']]];
