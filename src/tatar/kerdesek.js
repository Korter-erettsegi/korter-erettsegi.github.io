// Kőfejtő: gyors igaz–hamis állítások a tatárjárásról és az Árpád-korról. [állítás, igaz?, magyarázat egy mondatban]
export const ALLITASOK = [
  ['A muhi csatát 1241-ben vívták.', true, '1241. április 11-én, a Sajónál.'], ['A muhi csatát IV. Béla serege nyerte meg.', false, 'A mongolok éjszaka átkeltek a Sajón, és bekerítették a magyar tábort.'],
  ['IV. Bélát „második honalapítónak” is nevezik.', true, 'A tatárjárás után ő szervezte meg az ország újjáépítését.'], ['A mongolok a Duna befagyása után jutottak át a Dunántúlra.', true, '1242 elején a jégen keltek át.'],
  ['A legtöbb kővárat a mongolok könnyen elfoglalták.', false, 'A jól védett kővárak többsége, például Fehérvár vagy Pannonhalma, megmaradt.'], ['Julianus barát előre hírt hozott a közelgő támadásról.', true, 'Keleten járt, és hazatérve figyelmeztette a királyt.'],
  ['IV. Béla a tatárjárás elől Lengyelországig menekült.', false, 'A dalmát tengerpartig menekült, Trau várába és szigetére.'], ['A tatárjárás után a király maga is adott birtokot várépítésért.', true, 'Korábban visszavette az adományokat, a pusztítás után viszont kővárakat kért cserébe.'],
  ['A kunok a mongolok szövetségeseiként jöttek Magyarországra.', false, 'Éppen a mongolok elől menekültek, IV. Béla fogadta be őket.'], ['Kötöny a kunok vezetője volt.', true, 'Pesten ölték meg, ezután a kunok elhagyták az országot.'],
  ['A mongolok 1242-ben kivonultak Magyarországról.', true, 'Az okáról ma is vitatkoznak: a nagykán halála, a legelők hiánya és a várak ellenállása is szóba kerül.'], ['A „tatár” és a „mongol” támadás két külön esemény volt 1241-ben.', false, 'Ugyanaz a hadjárat: a magyar hagyomány tatárjárásnak nevezi.'],
  ['A falvak lakói gyakran mocsarakba és erdőkbe menekültek.', true, 'A nehezen járható helyeken nagyobb esélyük volt a túlélésre.'], ['A visegrádi fellegvár a tatárjárás után épült.', true, 'IV. Béla és Laszkarisz Mária idején, az 1250-es években.'],
  ['A hospesek külföldi telepesek voltak.', true, 'Kiváltságokat kaptak, hogy benépesítsék az elpusztult vidékeket.'], ['Buda várát a tatárjárás előtt már kőfalak vették körül.', false, 'A várhegyi várost IV. Béla a tatárjárás után alapította.'],
  ['Rogerius mester megírta, mit élt át a tatárjárás idején.', true, 'Siralmas ének című műve az egyik legfontosabb forrásunk.'], ['Az Aranybullát IV. Béla adta ki.', false, 'Apja, II. András adta ki 1222-ben.'],
  ['Az 1241-es mongol sereget Batu kán vezette.', true, 'Batu Dzsingisz kán unokája volt.'], ['A mongol lovasok gyakran megfutamodást színleltek.', true, 'Így csalták csapdába az üldözőiket.'],
  ['A tatárjárás után a király kevesebb városnak adott kiváltságot.', false, 'Több település is ekkor kapott városi jogokat, hogy fejlődjön.'], ['Szent Margit IV. Béla lánya volt.', true, 'Szülei az ország megmeneküléséért ajánlották fel Istennek.'],
  ['A mongolok többsége gyalogosan harcolt.', false, 'Könnyűlovas íjászok voltak, több lóval.'], ['Az ország lakosságának vesztesége ma is vitatott.', true, 'A becslések nagyon eltérnek, gyakran 15 és 50 százalék közöttiek.'],
  ['A magyar sereg Muhinál szekerekkel vette körül a táborát.', true, 'A szűk szekértábor végül csapdának bizonyult.'], ['Kálmán herceg, a király öccse belehalt a muhi csatában szerzett sebeibe.', true, 'Hősiesen harcolt, majd nem sokkal később meghalt.'],
  ['IV. Béla tatárok elleni várépítő programjában csak a király építhetett várat.', false, 'Épp arra biztatta a főurakat és főpapokat, hogy ők is építsenek.'], ['A mongolok Lengyelország felé is küldtek sereget.', true, 'Legnicánál 1241 áprilisában győztek, hogy ne jöhessen segítség.'],
  ['II. Frigyes osztrák herceg önzetlenül segítette a menekülő IV. Bélát.', false, 'Kifosztotta, és három nyugati megyét követelt tőle.'], ['A tatárjárás a 12. században történt.', false, '1241–1242, vagyis a 13. század közepe.'],
];

// igaz–hamis állítás a lexikonból: fogalom, személy, évszám vagy helyszín a saját vagy egy másik, azonos fajtájú tétel leírásával
export function lexAllitas(L) {
  const v = (l) => l[Math.floor(Math.random() * l.length)];
  const cs = ['fogalom', 'személy', 'évszám', 'topográfia'].filter((c) => L.filter((i) => i.c === c).length > 2); if (!cs.length) return null;
  const c = v(cs); const K = L.filter((i) => i.c === c && (c !== 'évszám' || i.e)); if (K.length < 3) return null;
  const x = v(K); const igaz = Math.random() < 0.5; const m = igaz ? x : v(K.filter((i) => i.id !== x.id && i.t !== x.t));
  const rejt = (s, t) => String(s).split(t).join('…');
  return c === 'évszám' ? [`${x.e}: ${m.t}.`, igaz, `${x.e}: ${x.t}. ${x.x}`] : [`${x.t}: ${rejt(m.x, m.t)}`, igaz, `${x.t}: ${x.x}`];
}
