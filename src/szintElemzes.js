// A szintfelmérő részletes elemzése és a rá épülő heti terv (tiszta függvények, a felület a pages/SzintElemzes.jsx).
// Minden kérdés egy követelmény-altémához és egy tankönyvi leckéhez tartozik, ebből lesz a témánkénti elemzés és a javaslat.
// Ha új kérdés kerül a szintfelmérőbe, ide is fel kell venni (a tests/szintelemzes.test.mjs ellenőrzi).

// kérdés → [altéma (temak.json), lecke száma (altemak.js SUB_MAP számozása)]
export const KERDES_TEMA = {
  tortenelem: {
    kozep: {
      'Melyik intézkedés szüntette meg a forrásban leírt kiszolgáltatottságot?': ['T01_1', '1.2.1'],
      'Miért állt egyszerre két consul a római köztársaság élén?': ['T01_1', '1.3.1'],
      'Mit ábrázolnak a térképen a nyilak?': ['T02_4', '3.2.2'],
      'Mi volt a rendelkezés fő célja?': ['T02_5', '3.2.3'],
      'Melyik rendelkezés szerepelt az 1222. évi Aranybullában?': ['T02_5', '3.3.1'],
      'Hogyan készült fel IV. Béla a hadjárat után egy újabb támadásra?': ['T02_5', '3.3.2'],
      'Mi volt a mohácsi csatavesztés legfontosabb következménye?': ['T03_3', '5.1.1'],
      'Melyik város volt az ék alakú terület legfontosabb közigazgatási központja?': ['T03_3', '5.1.1'],
      'Melyik egyházi gyakorlatot bírálja a szerző?': ['T03_2', '4.2.1'],
      'Melyik gazdasági változást okozták a nagy földrajzi felfedezések?': ['T03_1', '4.1.1'],
      'Mit jelentett ez a törvény az úrbéres jobbágyok számára?': ['T04_4', '7.3.2'],
      'Mi döntötte el 1849 nyarán a szabadságharc sorsát?': ['T04_4', '7.4.1'],
      'Mely ügyeket intézte a két államfél közös minisztériumokban?': ['T04_8', '7.5.2'],
      'Melyik kezdeményezés kötődik Széchenyi Istvánhoz?': ['T04_3', '7.1.2'],
      'Melyik következtetés vonható le a térképből?': ['T05_3', '9.1.2'],
      'Milyen politikai rendszer jellemezte Magyarországot a két világháború között?': ['T05_5', '9.2.1'],
      'Melyik folyamat első lépései közé tartozott a rendelet?': ['T05_9', '9.6.2'],
      'Mi történt Budapesten 1956. október 23-án?': ['T06_4', '10.4.1'],
      'Mi jellemezte a Kádár-korszak gazdaságát 1968 után?': ['T06_5', '10.5.1-2'],
      'Melyik évben lett Magyarország az Európai Unió tagja?': ['T07_1', '11.2.1'],
      'Minek az eredményeként jött létre a térképen látható helyzet?': ['T01_2', '1.4.2'],
      'Miért volt fontos Mátyás király számára a fekete sereg?': ['T02_6', '3.5.2'],
      'Melyik folyamat társadalmi következményét mutatja a forrás?': ['T04_2', '6.4.2'],
      'Melyik államra utal a leírás utolsó mondata?': ['T05_1', '8.1.1'],
    },
    emelt: {
      'Melyik tény árnyalja leginkább a forrás állítását?': ['T01_1', '1.2.1'],
      'Melyik társadalmi változás vezetett a római köztársaság válságához?': ['T01_1', '1.3.1'],
      'Mire következtethetünk a forrásból az ispán szerepéről?': ['T02_5', '3.2.3'],
      'Melyik hosszú távú folyamatot segítette elő a térképen látható változás?': ['T02_5', '3.3.2'],
      'Miért tekintik az 1222-es Aranybullát a rendi fejlődés előzményének?': ['T02_5', '3.3.1'],
      'A végvárrendszer melyik problémájára utal a levélíró?': ['T03_3', '5.1.2'],
      'Mi jellemezte ebben a helyzetben a fejedelemség külpolitikáját?': ['T03_4', '5.2.1'],
      'Miért válhatott a reformáció széles társadalmi mozgalommá?': ['T03_2', '4.2.1'],
      'Melyik reformkövetelés mellett érvel a szerző?': ['T04_3', '7.1.1'],
      'Miben különbözött Széchenyi és Kossuth reformprogramja?': ['T04_3', '7.1.2'],
      'Melyik eseményt jelöli a későbbi nyílsorozat?': ['T04_4', '7.4.1'],
      'Mi jellemezte Magyarország fejlődését a kiegyezés után?': ['T04_8', '7.6.1–7.7.1'],
      'A békeszerződés melyik sajátosságát támasztja alá a visszaemlékezés?': ['T05_3', '8.1.2'],
      'Mi vezetett Magyarország háborús részvételéhez Németország oldalán?': ['T05_8', '9.5.1'],
      'Milyen következménnyel járt a térképen látható támadás?': ['T05_8', '9.5.1'],
      'Mely célok kapcsolódtak össze a követelésekben?': ['T06_4', '10.4.1'],
      'Mi volt a lényeges különbség a Rákosi- és a megszilárdult Kádár-rendszer között?': ['T06_5', '10.5.1-2'],
      'Hogyan ment végbe Magyarországon az 1989–90-es rendszerváltás?': ['T06_6', '10.6.1'],
      'Melyik fogalommal nevezzük a leírt kulturális folyamatot?': ['T01_2', '1.4.2'],
      'Miért volt európai jelentőségű a nándorfehérvári diadal 1456-ban?': ['T02_6', '3.5.1'],
      'Mi járult hozzá leginkább a Rákóczi-szabadságharc bukásához?': ['T03_3', '5.3.1-2'],
      'Melyik következmény kapcsolható leginkább ehhez a hálózathoz?': ['T04_8', '7.6.1–7.7.1'],
      'Miért alakította át a társadalmat az 1945-ös földreform és a későbbi államosítás?': ['T06_3', '10.3.1-2'],
      'Mit jelent a térképen jelölt helyzet az uniós utazók számára?': ['T07_1', '11.2.1'],
    },
  },
  foldrajz: {
    kozep: {
      'Mekkora a két templomtorony valódi távolsága?': ['F01_2', '9/1.1'],
      'Mi okozza az évszakok váltakozását a Földön?': ['F02_3', '9/1.4'],
      'Hol pattan ki a legtöbb földrengés?': ['F03_1', '9/2.5'],
      'Melyik lemezmozgás eredménye a leírt felszín?': ['F03_1', '9/2.2'],
      'Miért hidegebb a levegő a hegytetőn, mint a völgyben?': ['F03_2', '9/3.2'],
      'Milyen idő várható Magyarországon?': ['F03_2', '9/3.6'],
      'Mitől sós az óceánok vize?': ['F03_3', '9/4.1'],
      'Melyik állítás igaz a Duna vízgyűjtő területére?': ['F03_3', '9/4.5'],
      'Melyik éghajlatot jelöli a térkép?': ['F04_6', '9/5.4'],
      'Miért kevés a csapadék a térítők mentén, például a Szaharában?': ['F04_6', '9/5.6'],
      'Melyik nagytájat írja le a szöveg?': ['F07_5', '10/3.5–6'],
      'Milyen természeti adottság teszi kedvezővé az Alföldet a szántóföldi művelésre?': ['F07_5', '10/3.5–6'],
      'Hogyan nevezzük a leírt partformát?': ['F08_1', '9/5.1'],
      'Miért enyhébb a tél Nyugat-Európában, mint azonos szélességen Kelet-Európában?': ['F08_1', '9/4.2'],
      'Mit jelent, ha egy országban negatív a természetes szaporodás?': ['F05_1', '9/6.1'],
      'Mi magyarázza a népesség leírt eloszlását?': ['F05_1', '9/6.1'],
      'Melyik gazdasági szektorba tartozik az autógyártás?': ['F06_1', '10/1.1'],
      'Melyik nyersanyagra épült az iparvidék?': ['F08_2', '10/4.1'],
      'Melyik szennyezés okozza elsősorban a savas esőt?': ['F10_1', '9/7.2'],
      'Melyik energiaforrás megújuló?': ['F10_4', '11/I.4–5'],
      'Mit állapíthatunk meg a domb formájáról?': ['F01_2', '9/1.1'],
      'Miért látjuk a Holdnak mindig ugyanazt az oldalát?': ['F02_2', '9/1.5'],
      'Milyen időjárás jellemzi a melegfront átvonulását?': ['F03_2', '9/3.7'],
      'Melyik állítás igaz a Balatonra?': ['F07_2', '9/4.6'],
    },
    emelt: {
      'Hogyan keletkezik magma az alábukási zónákban?': ['F03_1', '9/2.4'],
      'Melyik folyamat zajlik a leírt területen?': ['F03_1', '9/2.2'],
      'Hogyan hat az eltérítő erő az északi félgömbön, és mi következik belőle?': ['F03_2', '9/3.6'],
      'Milyen idő várható a Kárpát-medencében?': ['F03_2', '9/3.6'],
      'Miért alacsony a Balti-tenger sótartalma?': ['F03_3', '9/4.1'],
      'Melyik éghajlat diagramját írja le a szöveg?': ['F04_6', '9/5.4'],
      'Miért esik a legtöbb csapadék nyáron a monszunvidékeken?': ['F04_6', '9/5.5'],
      'Melyik következmény kapcsolódik a leírt beavatkozáshoz?': ['F07_2', '9/4.5'],
      'Miért gazdag Magyarország termálvízben?': ['F07_2', '9/4.4'],
      'Miért települt a 19. századi vaskohászat a szénmedencékbe?': ['F08_2', '10/4.1'],
      'Mi magyarázza leginkább a térség gazdasági súlyát?': ['F08_2', '10/4.1'],
      'Milyen az elöregedő társadalom korfája?': ['F05_1', '9/6.2'],
      'Melyik folyamatot ábrázolja a térkép?': ['F05_2', '9/6.4'],
      'Miért települnek a kutatásigényes ágazatok gyakran egyetemek mellé?': ['F06_1', '10/1.1'],
      'Miért kulcsfontosságúak a térképen jelölt csatornák?': ['F06_3', '11/IV.4'],
      'Hogyan erősíti a szén-dioxid az üvegházhatást?': ['F10_1', '11/V.1'],
      'Mi okozta elsősorban a térképen látható változást?': ['F10_1', '9/7.3'],
      'Melyik állítás igaz a két térképlapra?': ['F01_1', '9/1.1'],
      'Miért hosszabbak nyáron a nappalok a mérsékelt övben?': ['F02_3', '9/1.4'],
      'Mi jellemzi a főnszelet?': ['F03_2', '9/3.4'],
      'Melyik folyóra jellemző a leírt torkolat?': ['F03_3', '9/4.5'],
      'Miben különbözik a mediterrán és az óceáni éghajlat csapadékjárása?': ['F04_6', '9/5.7'],
      'Mit nevezünk dezindusztrializációnak?': ['F06_1', '10/1.1'],
      'Miért nő gyorsan a fejlődő országok városi népessége?': ['F05_2', '9/7.7'],
    },
  },
};

// eredmény a tároláshoz: a kérdésekre adott válaszok jósága (1 jó, 0 rossz, -1 kihagyott)
export const valaszKod = (r) => (r.ok ? 1 : r.answered ? 0 : -1);

const arany = (l) => (l.length ? l.filter((x) => x.ok).length / l.length : 0);
export const allapot = (a) => (a >= 0.8 ? 'erős' : a >= 0.5 ? 'közepes' : 'gyenge');
export const pct = (l) => Math.round(arany(l) * 100);

// valaszok: { kérdés: 1 | 0 | -1 }, temak: a TOPICS lista (graphics.js), bank: az adott szint kérdéssora
export function elemzes({ subject, szint, valaszok, bank, temak }) {
  const hol = KERDES_TEMA[subject]?.[szint] || {};
  const kerdesek = bank.filter((q) => q.kerdes in (valaszok || {}) && hol[q.kerdes]).map((q) => ({
    kerdes: q.kerdes, jo: q.valaszok[q.helyes], magyarazat: q.magyarazat, tipus: q.tipus, forras: q.forras,
    altema: hol[q.kerdes][0], lecke: hol[q.kerdes][1], ok: valaszok[q.kerdes] === 1, kihagyva: valaszok[q.kerdes] === -1,
  }));
  const temankent = temak.map((t) => ({ tema: t, kerdesek: kerdesek.filter((k) => k.altema.startsWith(`${t.key}_`)) }))
    .filter((t) => t.kerdesek.length)
    .map((t) => ({ ...t, jo: t.kerdesek.filter((k) => k.ok).length, db: t.kerdesek.length, pct: pct(t.kerdesek), allapot: allapot(arany(t.kerdesek)) }));
  const tipusonkent = [...new Set(kerdesek.map((k) => k.tipus))].map((tipus) => {
    const l = kerdesek.filter((k) => k.tipus === tipus);
    return { tipus, jo: l.filter((k) => k.ok).length, db: l.length, pct: pct(l) };
  }).sort((a, b) => a.pct - b.pct);
  // gyenge pont: altéma, amelyből volt hiba; elöl a több hiba, egyezésnél a gyengébb témakör
  const gyenge = temankent.flatMap((t) => t.tema.subs.map((sub) => {
    const l = t.kerdesek.filter((k) => k.altema === sub.id);
    return { sub, tema: t.tema, temaPct: t.pct, db: l.length, hibak: l.filter((k) => !k.ok) };
  })).filter((g) => g.hibak.length)
    .sort((a, b) => b.hibak.length - a.hibak.length || a.temaPct - b.temaPct || a.tema.num - b.tema.num);
  return {
    kerdesek, temankent, tipusonkent, gyenge,
    jo: kerdesek.filter((k) => k.ok).length, db: kerdesek.length, pct: pct(kerdesek), kihagyva: kerdesek.filter((k) => k.kihagyva).length,
  };
}

// A részletes elemzés előtti, régi eredményből csak a gyenge témakörök neve ismert: ezek altémái adják a tervet.
export function regiGyenge({ subject, szint, weak, bank, temak }) {
  const hol = KERDES_TEMA[subject]?.[szint] || {};
  const ids = [...new Set((weak || []).flatMap((nev) => {
    const t = temak.find((x) => x.fullTitle === nev);
    if (t) return t.subs.slice(0, 1).map((s) => s.id);
    return bank.filter((q) => q.tk === nev && hol[q.kerdes]).slice(0, 1).map((q) => hol[q.kerdes][0]);
  }))];
  return ids.map((id) => { const tema = temak.find((t) => id.startsWith(`${t.key}_`)); return { sub: tema?.subs.find((s) => s.id === id), tema, hibak: [] }; }).filter((g) => g.sub);
}

const tovek = (s) => new Set((String(s || '').toLowerCase().match(/[\p{L}\d]{4,}/gu) || []).map((w) => w.slice(0, 6)));
// a hibázott kérdésekhez tartalmilag legközelebb álló elemek elöl
export function kozelseg(lista, szoveg, mit, n) {
  const w = tovek(szoveg);
  return lista.map((x, i) => ({ x, i, p: [...tovek(mit(x))].filter((t) => w.has(t)).length }))
    .sort((a, b) => b.p - a.p || a.i - b.i).slice(0, n).map((y) => y.x);
}

// mit tanuljon a diák egy gyenge ponthoz: leckék, Cornell-jegyzet, érettségi feladat, esszé, feladatgyűjtemény
// kínálat: { leckek, feladatok, esszek, oh } – ami nem érhető el, az kimarad, a témakör oldala mindig megvan
export function ajanlas(g, szint, kinalat = {}) {
  const szamok = [...new Set(g.hibak.map((h) => h.lecke))];
  const szoveg = g.hibak.map((h) => `${h.kerdes} ${h.jo} ${h.magyarazat}`).join(' ') || g.sub.title;
  const sajat = (kinalat.leckek || []).filter((l) => l.subject === g.tema.subject);
  const pontos = szamok.map((n) => sajat.find((l) => l.num === n)).filter(Boolean);
  const leckek = pontos.length ? pontos : sajat.filter((l) => l.subs.includes(g.sub.id)).slice(0, 1);
  const tori = g.tema.subject === 'tortenelem';
  return {
    leckek,
    temaTo: `/temakor/${g.tema.key}/${g.sub.id}`,
    feladatok: tori ? kozelseg((kinalat.feladatok || []).filter((t) => !t.essay && t.sec === g.sub.num), szoveg, (t) => `${t.head} ${t.topic}`, 2) : [],
    // középszinten csak középszintű esszé
    essze: tori ? kozelseg((kinalat.esszek || []).filter((e) => e.code === g.sub.num && (szint === 'emelt' || e.level === 'kozep')), szoveg, (e) => `${e.title} ${e.req}`, 1)[0] || null : null,
    oh: tori ? [] : (kinalat.oh?.[g.tema.key] || []),
  };
}

export const HETI_MAX = 5; // ennyi gyenge pont fér egy hétbe

// Heti terv: 1–3. nap új anyag felidézéssel, 4. nap érettségi feladatok, 5–6. nap további gyenge pont vagy gyakorlás,
// 7. nap lezárás. Feladat: { id, perc, szoveg, to } vagy { …, akcio } (az oldalon belül indul).
export function hetiTerv({ gyenge, szint, subject, kinalat, vanHiba }) {
  const W = gyenge.slice(0, HETI_MAX);
  const aj = W.map((g) => ajanlas(g, szint, kinalat));
  const nev = (i) => W[i].sub.title;
  const tanul = (i) => {
    const l = aj[i].leckek;
    const out = l.length
      ? l.slice(0, 2).map((x, k) => ({ id: `lecke-${W[i].sub.id}-${k}`, perc: 20, szoveg: `Olvasd el a leckét: ${x.label}`, to: x.to }))
      : [{ id: `lecke-${W[i].sub.id}-0`, perc: 20, szoveg: `Olvasd el az altéma leckéjét: ${nev(i)}`, to: aj[i].temaTo }];
    if (l.length) out.push({ id: `cornell-${W[i].sub.id}`, perc: 10, szoveg: 'Takard le a Cornell-jegyzet jobb oldalát, és válaszolj a kérdésekre', to: `${l[0].to}&ful=cornell` });
    return out;
  };
  const kviz = (i, felidez) => ({ id: `kviz-${W[i].sub.id}${felidez ? '-f' : ''}`, perc: 5, szoveg: `${felidez ? 'Felidézés, ' : ''}fogalomkvíz: ${W[i].tema.title}`.replace(/^f/, 'F'), akcio: `kviz:${W[i].tema.key}` });
  const gyakorol = (i) => {
    const out = aj[i].feladatok.slice(0, 2).map((t) => ({ id: `feladat-${t.id}`, perc: 10, szoveg: `Érettségi feladat: ${t.topic || t.head}`, to: `/erettsegi-feladatok/${t.id}` }));
    if (!out.length && aj[i].oh.length) out.push({ id: `oh-${W[i].sub.id}`, perc: 20, szoveg: `Két feladat az OH feladatgyűjteményéből: ${aj[i].oh[0][1]}`, to: `/tananyagok/${aj[i].oh[0][0]}` });
    if (!out.length) out.push({ id: `gyak-${W[i].sub.id}`, perc: 15, szoveg: `Ismételd át vázlatból: ${nev(i)}`, to: aj[i].temaTo });
    return out;
  };
  const essze = (i) => (aj[i].essze ? { id: `essze-${aj[i].essze.id}`, perc: 30, szoveg: `Írj esszét: ${aj[i].essze.title}`, to: `/esszemuhely/${aj[i].essze.id}` }
    : { id: `ossz-${W[i].sub.id}`, perc: 15, szoveg: `Foglald össze fejből, öt mondatban: ${nev(i)}`, to: aj[i].temaTo });
  const topo = { id: 'topo', perc: 15, szoveg: 'Topográfiai gyakorlás térképen', to: '/topografia' };
  const napi = { id: 'napi', perc: 5, szoveg: 'Napi kvíz', akcio: 'napi' };
  const ujra = { id: 'ujra', perc: 10, szoveg: 'A szintfelmérő hibás kérdései újra', akcio: 'hibas-kerdesek' };
  const szim = { id: 'szim', perc: null, szoveg: `Érettségi szimuláció, valódi időkerettel`, akcio: 'szimulacio' };
  const nap = (cim, feladatok) => ({ cim, feladatok });
  if (!W.length) {
    return [
      nap('Szinten tartás', [napi, subject === 'foldrajz' ? topo : { id: 'esszem', perc: 30, szoveg: 'Esszé az Esszéműhelyből', to: '/esszemuhely' }]),
      nap('Fogalmak', [napi, { id: 'fogalmak', perc: 15, szoveg: 'Érettségi fogalmak átnézése', to: '/erettsegi-fogalmak' }]),
      nap('Érettségi feladatok', [napi, subject === 'foldrajz' ? { id: 'fold', perc: 20, szoveg: 'Egy lecke a leggyengébbnek érzett témából', to: '/tanulok' } : { id: 'fgy', perc: 20, szoveg: 'Két feladat a feladatgyűjteményből', to: '/erettsegi-feladatok' }]),
      nap('Új anyag', [napi, { id: 'konyv', perc: 20, szoveg: 'Egy fejezet a KorTér könyvből', to: '/konyv' }]),
      nap('Források és ábrák', [napi, { id: 'forras', perc: 20, szoveg: 'Egy forráselemző feladat', to: '/forrasok' }]),
      nap('Próbaérettségi', [szim]),
      nap('Lezárás', [napi, { id: 'uj', perc: 25, szoveg: szint === 'emelt' ? 'Új szintfelmérés' : 'Új szintfelmérés, vagy próbáld ki az emelt szintet', akcio: 'felmeres' }]),
    ];
  }
  const n = W.length;
  const napok = [];
  for (let d = 0; d < 3; d += 1) {
    if (d < n) napok.push(nap(nev(d), [...(d ? [kviz(d - 1, true)] : []), ...tanul(d), ...(d ? [] : [kviz(d)])]));
    else napok.push(nap(`Elmélyítés: ${nev(d - n < n ? d - n : 0)}`, [kviz((d - n) % n, true), essze((d - n) % n)]));
  }
  napok.push(nap('Érettségi feladatok', [...gyakorol(0), ...(n > 1 ? gyakorol(1).slice(0, 1) : []), kviz(Math.min(n, 3) - 1, true)]));
  napok.push(n > 3 ? nap(nev(3), [...tanul(3), kviz(3)]) : nap('Gyakorlás', [subject === 'foldrajz' ? topo : essze(n > 2 ? 2 : 0), ...(n > 2 ? gyakorol(2).slice(0, 1) : [napi])]));
  napok.push(n > 4 ? nap(nev(4), [...tanul(4), kviz(4), ...(n > 3 ? gyakorol(3).slice(0, 1) : [])]) : nap('Vegyes gyakorlás', [...(n > 3 ? gyakorol(3).slice(0, 1) : []), n > 2 && subject !== 'foldrajz' ? essze(0) : { id: 'lex', perc: 15, szoveg: 'Érettségi fogalmak átnézése', to: '/erettsegi-fogalmak' }, napi]));
  napok.push(nap('Lezárás és ellenőrzés', [...(vanHiba ? [ujra] : []), { id: 'uj', perc: 25, szoveg: 'Új szintfelmérés, nézd meg, mennyit fejlődtél', akcio: 'felmeres' }]));
  // ugyanaz a feladat egy napon belül csak egyszer
  return napok.map((x) => ({ ...x, feladatok: x.feladatok.filter((f, i, l) => l.findIndex((y) => y.id === f.id) === i) }));
}

// helyi dátum ÉÉÉÉ-HH-NN alakban
export const helyiNap = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function napPlusz(nap, n) { const [e, h, d] = nap.split('-').map(Number); return new Date(e, h - 1, d + n, 12); }
// hányadik napnál tart a terv (0–6), a hét letelte után 7
export function tervNapja(kezdet, ma = helyiNap()) {
  const k = Math.round((napPlusz(ma, 0) - napPlusz(kezdet, 0)) / 86400000);
  return Math.min(7, Math.max(0, k));
}
