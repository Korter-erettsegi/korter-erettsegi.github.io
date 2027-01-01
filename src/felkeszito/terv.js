// Az érettségi felkészítő beosztása: a mai naptól (vagy a kezdőnaptól) a történelem írásbeliig hetekre, azon belül napokra osztja a témaköröket.
// Tiszta függvények, felület nélkül tesztelhetők. A KorTérben történelem és földrajz is van, a TöriFlow változata csak történelem.
import { TEMAKOROK } from './temak.js';
import { KOVETELMENY, LEXIKA_DB } from './kovetelmeny.js';
import { TEMAKOROK_F } from './temak-foldrajz.js';
import { KOVETELMENY_F, LEXIKA_DB_F } from './kovetelmeny-foldrajz.js';

// a 2026/2027-es tanév rendje szerint
export const VIZSGA = { irasbeli: '2027-05-05', ora: '9.00', szobeli: { emelt: ['2027-06-02', '2027-06-09'], kozep: ['2027-06-14', '2027-06-30'] } };
export const ALAPKEZDET = '2027-01-04';
export const PERC = { kozep: 180, emelt: 240 };
export const VIZSGA_F = { ...VIZSGA, irasbeli: '2027-05-13', ora: '14.00' };
export const PERC_F = { kozep: 120, emelt: 240 };

// dátumok „ÉÉÉÉ-HH-NN” alakban, időzónától függetlenül
const d = (s) => new Date(`${s}T12:00:00Z`);
export const iso = (x) => x.toISOString().slice(0, 10);
export const plusz = (s, n) => iso(new Date(d(s).getTime() + n * 86400000));
export const kulonbseg = (a, b) => Math.round((d(b) - d(a)) / 86400000);
export const hetfo = (s) => plusz(s, -((d(s).getUTCDay() + 6) % 7));
export const helyiNap = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const HO = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
export const nap = (s) => `${HO[Number(s.slice(5, 7)) - 1]} ${Number(s.slice(8))}.`;
export const tol = (a, b) => (a === b ? nap(a) : a.slice(0, 7) === b.slice(0, 7) ? `${HO[Number(a.slice(5, 7)) - 1]} ${Number(a.slice(8))}–${Number(b.slice(8))}.` : `${nap(a).slice(0, -1)}. – ${nap(b)}`);
export const NAPNEV = ['hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat', 'vasárnap'];

// melyik napokon tanul: a hétfőtől számolt eltolás
export const RITMUS = { 2: { nev: 'hétvégén', napok: [5, 6] }, 3: { nev: '3 nap', napok: [0, 2, 4] }, 5: { nev: '5 nap', napok: [0, 1, 2, 3, 4] } };

// egy témakör lépései
export const LEPESEK = [
  ['lecke', 'Tananyag', 'Olvasd el a leckéket, és írj belőlük fél oldal vázlatot.'],
  ['lexika', 'Fogalmak, nevek, évszámok', 'Takard le a magyarázatot, és mondd el a saját szavaiddal.'],
  ['terkep', 'Térkép', 'Keresd meg a helyszíneket, és meséld el, mi történt ott.'],
  ['esszek', 'Követelmények és esszé', 'Minden követelményhez tudj öt mondatot, egyből írj esszét.'],
  ['proba', 'Önellenőrzés', 'Válaszolj a kérdésekre jegyzet nélkül, utána jöhet a kvíz.'],
];
const LEPESEK_F = [
  ['lecke', 'Tankönyv', 'Olvasd el a tankönyvi leckéket, és írj belőlük fél oldal vázlatot.'],
  ['lexika', 'Fogalmak és topográfia', 'Takard le a magyarázatot, a helyeket pedig mutasd meg a térképen.'],
  ['terkep', 'Atlasz és Földlabor', 'Keresd meg a témakör térképeit, és mondd el, mit olvasol le róluk.'],
  ['esszek', 'Követelmények és feladatok', 'Minden követelményre mondj egy példát, és oldj meg egy ábrás vagy számolós feladatot.'],
  ['proba', 'Önellenőrzés', 'Válaszolj a kérdésekre jegyzet nélkül, utána jöhet a kvíz.'],
];
const MIND = [...TEMAKOROK, ...TEMAKOROK_F]; const KOV = [...KOVETELMENY, ...KOVETELMENY_F]; const LEX = { ...LEXIKA_DB, ...LEXIKA_DB_F };
export const temakor = (id) => MIND.find((t) => t.id === id) || null;
export const kovetelmenyek = (t, szint) => KOV.filter(([, a, s]) => t.alt.includes(a) && (szint === 'emelt' || s === 'kozep'));
export const lexikaDb = (t, szint) => t.alt.reduce((n, a) => n + LEX[a][0] + (szint === 'emelt' ? LEX[a][1] : 0), 0);
// a témakör súlya: a követelmények és a lexika mennyisége együtt
export const suly = (t, szint) => 2 + kovetelmenyek(t, szint).length * (t.alt[0][0] === 'F' ? 0.3 : 2) + lexikaDb(t, szint) / (t.alt[0][0] === 'F' ? 25 : 12);

// a sorrendet megtartva n csoportba oszt úgy, hogy a legnagyobb csoport a lehető legkisebb legyen
export function csoportokra(elemek, n, ertek) {
  const m = elemek.length; const k = Math.min(n, m); if (!k) return [];
  const elo = [0]; elemek.forEach((e, i) => elo.push(elo[i] + ertek(e)));
  const cel = elo[m] / k; const C = Array.from({ length: k + 1 }, () => Array(m + 1).fill(Infinity)); const V = C.map((s) => s.map(() => 0)); C[0][0] = 0;
  for (let g = 1; g <= k; g += 1) for (let j = g; j <= m; j += 1) for (let i = g - 1; i < j; i += 1) {
    const c = C[g - 1][i] + (elo[j] - elo[i] - cel) ** 2; if (c < C[g][j]) { C[g][j] = c; V[g][j] = i; }
  }
  const ki = []; for (let g = k, j = m; g > 0; g -= 1) { const i = V[g][j]; ki.unshift(elemek.slice(i, j)); j = i; }
  return ki;
}

// ismétlő hetek a végén: [cím, mettől, meddig témakör, teendő]
const ismetlok = (n) => (n >= 12 ? 3 : n >= 7 ? 2 : n >= 2 ? 1 : 0);
const ISM = {
  3: [['Ismétlés: az ókortól 1711-ig', 0, 11], ['Ismétlés: a 18. századtól 1914-ig', 11, 16], ['Ismétlés: 1914-től napjainkig', 16, 25]],
  2: [['Ismétlés: az ókortól a dualizmusig', 0, 16], ['Ismétlés: 1914-től napjainkig', 16, 25]],
  1: [['Nagy ismétlés: a teljes anyag', 0, 25]],
};

const ISM_F = {
  3: [['Ismétlés: természetföldrajz', 0, 9], ['Ismétlés: társadalom, gazdaság, Magyarország', 9, 16], ['Ismétlés: Európa, kontinensek, globális problémák', 16, 25]],
  2: [['Ismétlés: természetföldrajz és társadalom', 0, 12], ['Ismétlés: Magyarország és a világ tájai', 12, 25]],
  1: ISM[1],
};
// a két tantárgy adatai egy helyen. ism: az ismétlő hetek felosztása, ismL: az ismétlő hét teendői
export const TARGYAK = {
  tortenelem: { nev: 'Történelem', temak: TEMAKOROK, vizsga: VIZSGA, perc: PERC, lepesek: LEPESEK, ism: ISM, ismL: ['ismetles', 'terkepismetles', 'esszeiras', 'hibak', 'probavizsga'], vizsgaL: ['atnezes', 'pihenes', 'iras'] },
  foldrajz: { nev: 'Földrajz', temak: TEMAKOROK_F, vizsga: VIZSGA_F, perc: PERC_F, lepesek: LEPESEK_F, ism: ISM_F, ismL: ['ismetles', 'laborismetles', 'szamolas', 'hibak', 'probavizsga'], vizsgaL: ['atnezes', 'pihenesf', 'irasf'] },
};
// a hét teendői sorrendben, egyenletesen a tanulási napokra osztva
function napokra(teendok, hetKezd, ritmus, tolNap, vizsga) {
  const napok = RITMUS[ritmus].napok.map((n) => plusz(hetKezd, n)).filter((n) => n >= tolNap && n < vizsga); const ki = napok.map((n) => ({ nap: n, teendok: [] }));
  if (ki.length) teendok.forEach((t, i) => ki[Math.min(ki.length - 1, Math.floor((i * ki.length) / teendok.length))].teendok.push(t));
  return ki.filter((n) => n.teendok.length);
}

// kezdet: az első nap, szint: kozep | emelt, ritmus: 2 | 3 | 5, keszek: már elvégzett témakörök (újratervezéskor csak ismétlésben szerepelnek)
export function beosztas({ kezdet = ALAPKEZDET, szint = 'kozep', ritmus = 5, keszek = [], targy = 'tortenelem' } = {}) {
  const T = TARGYAK[targy]; const vizsga = T.vizsga.irasbeli; const vizsgaHet = hetfo(vizsga);
  // hét közben indulva akkor számít az első hét, ha legalább két tanulási nap maradt belőle
  let elso = hetfo(kezdet); if (RITMUS[ritmus].napok.filter((n) => plusz(elso, n) >= kezdet).length < 2) elso = plusz(elso, 7);
  const hetekSzama = Math.max(0, kulonbseg(elso, vizsgaHet) / 7); const marad = T.temak.filter((t) => !keszek.includes(t.id));
  const ism = marad.length ? ismetlok(hetekSzama) : Math.min(3, hetekSzama); const tanulo = hetekSzama - ism;
  const csop = csoportokra(marad, tanulo, (t) => suly(t, szint)); const hetek = []; let kezd = elso;
  const uj = (h) => { hetek.push({ sorszam: hetek.length + 1, kezd, veg: plusz(kezd, 6), ...h }); kezd = plusz(kezd, 7); };
  csop.forEach((temak, i) => {
    const teendok = temak.flatMap((t) => LEPESEK.map(([l]) => ({ kulcs: `${t.id}.${l}`, tema: t.id, lepes: l })));
    teendok.push((i + 1) % 4 === 0 ? { kulcs: `het${kezd}.probavizsga`, lepes: 'probavizsga' } : { kulcs: `het${kezd}.ismetles`, lepes: 'ismetles' });
    uj({ tipus: 'tanulas', cim: temak.map((t) => t.cim).join(' · '), temak: temak.map((t) => t.id), napok: napokra(teendok, kezd, ritmus, kezdet, vizsga) });
  });
  // ha több a hét, mint a témakör, a maradék is ismétlés
  const ismHet = Math.min(3, Math.max(ism, hetekSzama - csop.length)); while (hetekSzama - hetek.length > ismHet) uj({ tipus: 'ismetles', cim: 'Szabad ismétlés', temak: [], napok: napokra([{ kulcs: `het${kezd}.ismetles`, lepes: 'ismetles' }, { kulcs: `het${kezd}.probavizsga`, lepes: 'probavizsga' }], kezd, ritmus, kezdet, vizsga) });
  for (const [cim, a, b] of T.ism[ismHet] || []) {
    const t = T.temak.slice(a, b).map((x) => x.id);
    uj({ tipus: 'ismetles', cim, temak: t, napok: napokra([...T.ismL.map((l) => ({ kulcs: `het${kezd}.${l}`, lepes: l }))], kezd, ritmus, kezdet, vizsga) });
  }
  uj({ tipus: 'vizsga', cim: `Vizsgahét: ${T.nev.toLowerCase()} írásbeli`, veg: vizsga, temak: [], napok: [{ nap: plusz(vizsga, -2), teendok: [{ kulcs: 'vizsga.atnezes', lepes: T.vizsgaL[0] }] }, { nap: plusz(vizsga, -1), teendok: [{ kulcs: 'vizsga.pihenes', lepes: T.vizsgaL[1] }] }, { nap: vizsga, teendok: [{ kulcs: 'vizsga.iras', lepes: T.vizsgaL[2] }] }] });
  // ha a vizsgáig már nincs elég teljes hét, minden témakör kimaradna: ezt jelezni kell
  return { hetek, hetekSzama, kimarad: tanulo > 0 ? [] : marad.map((t) => t.id) };
}
// a vizsga menete a 2024-től érvényes hivatalos vizsgaleírás szerint
export const VIZSGAMENET = {
  kozep: [['Írásbeli', '180 perc, 100 pont. Az időt te osztod be.'], ['Rövid választ igénylő rész', '12 feladat, 50 pont. Az ókorból és a jelenkorból egy-egy, a többi korszakból két-két feladat. Legalább a fele magyar történelem.'],
    ['Esszék', 'Négy feladatból kettőt választasz, 50 pont. Egy rövidet az egyetemes történelemből (100–130 szó) és egy hosszút a magyar történelemből (210–260 szó).'],
    ['Választási szabály', 'Az egyik esszé az 1849-ig tartó, a másik az 1849 utáni korszakból való legyen. A választásodat jelöld a feladatlapon.'],
    ['Atlasz', 'A teljes írásbelin használhatod a saját középiskolai történelmi atlaszodat. Évszámtáblázat nem lehet benne.'], ['Szóbeli', '15 perc, 50 pont. Egy tétel kifejtése 3–6 forrással, az atlaszt az iskola adja.']],
  emelt: [['Írásbeli', '240 perc, 100 pont. Az I. feladatlapot 100 perc után beszedik, a II. részre 140 perced van.'], ['Rövid választ igénylő rész', '12 feladat, 50 pont. Az ókorból és a jelenkorból egy-egy, a többi korszakból két-két feladat. Legalább a fele magyar történelem.'],
    ['Esszék', 'Hat feladatból hármat választasz, 50 pont. Egy rövidet az egyetemes (110–130 szó), egy hosszút a magyar történelemből (240–290 szó) és egy komplexet (290–340 szó).'],
    ['Választási szabály', 'A rövid és a hosszú esszé közül az egyik az 1849-ig tartó, a másik az 1849 utáni korszakból való legyen. A választásodat jelöld a feladatlapon.'],
    ['Atlasz', 'Csak a II. részben használhatod a saját középiskolai történelmi atlaszodat. Évszámtáblázat nem lehet benne.'], ['Szóbeli', '20 perc, 50 pont. Egy problémaközpontú tétel kifejtése forrásokkal, az atlaszt a helyszínen kapod.']],
};
export const VIZSGAMENET_F = {
  kozep: [['Írásbeli', '120 perc, 90 pont, két feladatlap. Az I. feladatlapot 20 perc után beszedik.'], ['I. feladatlap: topográfia', '20 perc, 20 pont. Semmilyen segédeszköz nem használható.'], ['II. feladatlap', '100 perc, 70 pont. Ismeretek, ábrák, számítások és forráselemzés.'],
    ['Segédeszköz', 'A II. feladatlaphoz a saját középiskolai földrajzi atlaszod, vonalzó és szöveges adatot nem tároló zsebszámológép. Ezeket neked kell vinned.'], ['Arányok', 'Kb. 40% ismeret, 20% topográfia, 40% gyakorlati feladat. A természet- és a társadalomföldrajz közel egyforma súlyú.'],
    ['Szóbeli', '15 perc, 60 pont. Egy természetföldrajzi és egy társadalomföldrajzi feladat, az atlaszt az iskola adja. Nappali tanuló projektmunkát is választhat, ezt a jelentkezéskor kell jelezni.']],
  emelt: [['Írásbeli', '240 perc, egyetlen feladatsor. A 200 pontos dolgozat eredményét kettővel osztják, így legfeljebb 100 pont jár.'], ['Segédeszköz', 'Vonalzó és szöveges adatot nem tároló zsebszámológép. Atlasz és térkép nem használható.'], ['Arányok', 'Kb. 50% ismeret, esszé és rajz is lehet benne, 20% topográfia, 30% gyakorlati feladat.'],
    ['Szóbeli', '20 perc, 50 pont. Egy természetföldrajzi és egy társadalomföldrajzi feladat kifejtése, az atlaszt a helyszínen kapod.']],
};
// az általános teendők: [cím, mit csinálj, hová visz]
export const ALTALANOS = {
  ismetles: ['Heti ismétlés', 'Tíz perc fogalomkártya az eddigi anyagból.', 'fogalmak'],
  probavizsga: ['Próbavizsga', 'Írj meg egy feladatsort időre, és nézd át a hibáidat.', 'szimulacio'],
  terkepismetles: ['Térképes ismétlés', 'Nézd végig a korszak animált térképeit, és mondd el hozzájuk az eseményeket.', 'atlasz'],
  esszeiras: ['Két esszé időre', 'Írj egy rövid és egy hosszú esszét, utána ellenőrizd a szempontokkal.', 'esszek'],
  hibak: ['Bizonytalan részek', 'Nyisd meg a be nem pipált lépéseket, és pótold a legfontosabbakat.', 'temak'],
  atnezes: ['Gyors átnézés', 'Évszámok, nevek, helyszínek. Új anyagba már ne kezdj.', 'fogalmak'],
  pihenes: ['Készülődés és pihenés', 'Készítsd ki a személyidet, a tollakat és a középiskolai történelmi atlaszt. Az atlaszt neked kell vinned, évszámtáblázat nélküli kiadás kell. Feküdj le időben.', null],
  laborismetles: ['Térképes ismétlés', 'Nyisd meg a Földlaborban az ismétlendő témakörök rétegeit, és olvass le mindegyikről három tényt.', 'labor'],
  szamolas: ['Számolás és topográfia', 'Oldj meg öt számolós feladatot: távolság, idő, hőingás, vízhozam, valuta. Utána tíz helynév vaktérképen.', 'topografia'],
  pihenesf: ['Készülődés és pihenés', 'Készítsd ki a személyidet, tollat, vonalzót és szöveget nem tároló számológépet. Középszinten a földrajzi atlaszodat is vidd, emelt szinten atlasz nem használható.', null],
  irasf: ['Földrajz írásbeli, 14.00', 'Középszinten először a topográfia jön, atlasz nélkül, 20 perc alatt. A számolásnál írd le a lépéseket is.', null],
  iras: ['Történelem írásbeli, 9.00', 'Először azt a feladatot oldd meg, amelyikben biztos vagy. Hagyj időt az esszék átolvasására.', null],
};

// a szóbeliig tartó szakasz. Emelt: a 30 hivatalos témakör, közép: a 25 témakör, mert a tételsort az iskola állítja össze.
export const SZOBELI_HETEK = {
  emelt: [['2027-05-06', '2027-05-09'], ['2027-05-10', '2027-05-16'], ['2027-05-17', '2027-05-23'], ['2027-05-24', '2027-05-30'], ['2027-05-31', '2027-06-01']],
  kozep: [['2027-05-10', '2027-05-16'], ['2027-05-17', '2027-05-23'], ['2027-05-24', '2027-05-30'], ['2027-05-31', '2027-06-06'], ['2027-06-07', '2027-06-13']],
};
// emelt: [[1, 'cím', 'egység', …], …] a besorolásból. Az utolsó két nap ismétlés marad.
const SZOBELI_F = { emelt: [['2027-05-14', '2027-05-16'], ['2027-05-17', '2027-05-23'], ['2027-05-24', '2027-05-30'], ['2027-05-31', '2027-06-01']], kozep: SZOBELI_HETEK.kozep.slice(1) };
export function szobeliTerv(szint, emelt = [], targy = 'tortenelem') {
  const h = (targy === 'foldrajz' ? SZOBELI_F : SZOBELI_HETEK)[szint];
  if (targy === 'foldrajz' && szint === 'emelt') { const cs = csoportokra(TEMAKOROK_F, h.length - 1, (t) => suly(t, szint)); return h.map(([a, b], n) => ({ kezd: a, veg: b, temak: (cs[n] || []).map((t) => t.id), ismetles: n === h.length - 1 })); }
  if (szint === 'emelt') { const nap5 = [3, 9, 9, 9]; let i = 0; return h.map(([a, b], n) => { const db = nap5[n] || 0; const l = emelt.slice(i, i + db); i += db; return { kezd: a, veg: b, temak: l, ismetles: !db }; }); }
  const cs = csoportokra(TARGYAK[targy].temak, h.length, (t) => suly(t, szint)); return h.map(([a, b], n) => ({ kezd: a, veg: b, temak: cs[n].map((t) => t.id) }));
}
// az emelt szóbeli témakörök, amelyek teljesen vagy részben ehhez a témakörhöz tartoznak
export const emeltTetelek = (t, emelt = []) => emelt.filter((x) => x[4].some((a) => t.alt.includes(a)));

export function haladas(pipak, temak = TEMAKOROK) { const ossz = temak.length * LEPESEK.length; const kesz = temak.reduce((n, t) => n + LEPESEK.filter(([l]) => pipak[`${t.id}.${l}`]).length, 0); return { kesz, ossz, pct: ossz ? Math.round((kesz / ossz) * 100) : 0 }; }
export const temaKesz = (pipak, t) => LEPESEK.every(([l]) => pipak[`${t.id}.${l}`]);

// naptárfájl: hetenként egy egésznapos bejegyzés és a vizsganapok
export function naptar(terv, szint, oldal, targy = 'tortenelem') {
  const T = TARGYAK[targy]; const VIZSGA = T.vizsga; const jel = targy === 'foldrajz' ? 'f-' : '';
  const sz = (s) => String(s).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');
  const tord = (s) => { const ki = []; let sor = ''; let hossz = 0; for (const c of s) { const n = new TextEncoder().encode(c).length; if (hossz + n > 73) { ki.push(sor); sor = ' '; hossz = 1; } sor += c; hossz += n; } return [...ki, sor].join('\r\n'); };
  const e = (id, a, b, cim, leiras) => ['BEGIN:VEVENT', `UID:${id}@tori-felkeszito`, 'DTSTAMP:20270101T000000Z', `DTSTART;VALUE=DATE:${a.replaceAll('-', '')}`, `DTEND;VALUE=DATE:${plusz(b, 1).replaceAll('-', '')}`, `SUMMARY:${sz(cim)}`, `DESCRIPTION:${sz(leiras)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT'];
  const [a, b] = VIZSGA.szobeli[szint]; const nev = szint === 'emelt' ? 'emelt szint' : 'középszint';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tori felkeszito//HU', 'CALSCALE:GREGORIAN',
    ...terv.hetek.filter((h) => h.tipus !== 'vizsga').flatMap((h) => e(`${jel}${szint}-${h.kezd}`, h.kezd, h.veg, `${targy === 'foldrajz' ? 'Földrajz' : 'Töri'} ${h.sorszam}. hét: ${h.cim}`, oldal)),
    ...e(`${jel}${szint}-irasbeli`, VIZSGA.irasbeli, VIZSGA.irasbeli, `${T.nev} érettségi, írásbeli, ${nev}, ${VIZSGA.ora}`, oldal),
    ...e(`${jel}${szint}-szobeli`, a, b, `${T.nev}, szóbeli érettségi időszak, ${nev}`, 'A pontos napot az iskola vagy a kormányhivatal közli.'),
    'END:VCALENDAR'].map(tord).join('\r\n') + '\r\n';
}
