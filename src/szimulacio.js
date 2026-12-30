// Érettségi szimuláció: feladatsor összeállítása (tiszta függvények, a felület a pages/ErettsegiSzimulacio.jsx).
// Szerkezet a hatályos vizsgaleírás és a 2025-ös hivatalos útmutatók szerint:
//  történelem közép  180 perc, I. rész 50 pont, II. rész rövid (17) és hosszú (33) esszé
//  történelem emelt  I. rész 100 perc, 50 pont, II. rész 140 perc, rövid (10), hosszú (18) és komplex (22) esszé
//  földrajz közép    I. topográfia 20 perc, 20 pont, II. rész 100 perc, 70 pont
//  földrajz emelt    egyetlen feladatsor, 240 perc, 100 pont, atlasz nélkül
// Feladatok: az érettségi lexika szint szerint jelölt elemei, saját forráselemző és számítási feladatok, az Esszéműhely esszéi.
import { FOLD_TOPO, FOLD_VEGYES, NEM_EGYUTT, TORI_FORRAS } from './szimulacioFeladattar.js';

// Szintszabály: középszinten csak középszintű lexika, fogalom és esszékérdés szerepelhet, emelt szinten minden.
// lexika és esszé: l / level = 'kozep' | 'emelt', saját feladat: szint = 'mind' | 'emelt'
export const szintOk = (x, szint) => {
  const jel = x.szint || x.level || x.l;
  return szint === 'emelt' ? jel !== 'alt' : jel === 'kozep' || jel === 'mind';
};

export const VIZSGA = {
  tortenelem: {
    kozep: { max: 100, reszek: [{ cim: 'I. és II. rész', perc: 180 }], esszek: { rovid: { pont: 17, szo: [100, 130] }, hosszu: { pont: 33, szo: [210, 260] } } },
    emelt: { max: 100, reszek: [{ cim: 'I. rész', perc: 100 }, { cim: 'II. rész', perc: 140 }], esszek: { rovid: { pont: 10, szo: [110, 130] }, hosszu: { pont: 18, szo: [240, 290] }, komplex: { pont: 22, szo: [290, 340] } } },
  },
  foldrajz: {
    kozep: { max: 90, reszek: [{ cim: 'I. feladatlap, topográfia', perc: 20 }, { cim: 'II. feladatlap', perc: 100 }] },
    emelt: { max: 100, reszek: [{ cim: 'Feladatsor', perc: 240 }] },
  },
};
export const ESSZE_NEV = { rovid: 'Rövid esszé', hosszu: 'Hosszú esszé', komplex: 'Komplex esszé' };

export function jegy(pct, szint) {
  const hatar = szint === 'emelt' ? [60, 47, 33, 25] : [80, 60, 40, 25];
  const i = hatar.findIndex((h) => pct >= h);
  return i < 0 ? 1 : 5 - i;
}

// A választható rövid és hosszú esszé közül az egyik 1849-ig, a másik 1849 utáni korszakra vonatkozzon.
export function esszeTiltott(esszek, valasztott, fajta, essze) {
  const masik = { rovid: 'hosszu', hosszu: 'rovid' }[fajta];
  if (!masik || !valasztott[masik]) return false;
  return esszek[masik].find((e) => e.id === valasztott[masik])?.period === essze.period;
}

const norm = (s) => String(s || '').toLowerCase();
// Elárulja-e a leírás a keresett nevet (közös szótő vagy szám)?
export function elarulja(t, x) {
  const szoveg = norm(x);
  return (norm(t).match(/[\p{L}\d]+/gu) || []).some((w) => (/\d/.test(w) ? szoveg.includes(w) : w.length > 3 && szoveg.includes(w.slice(0, Math.max(4, w.length - 2)))));
}
// a leírás első mondata, ha az elég tartalmas, különben az egész
export function rovidLeiras(x) {
  const s = String(x || '').trim();
  const m = s.match(/^.{70,}?[.!?](?=\s+\p{Lu})/u);
  return m ? m[0] : s;
}

// A helynév fajtája a leírás első mondatából: városhoz város, folyóhoz folyó legyen a rossz válasz.
const FAJTAK = [/nemzeti park/, /megye|régió|tartomány/, /(szoros|hágó|csatorna)/, /félsziget/, /sziget/, /tenger|óceán|öböl/, /hegység|hegyvidék|hegylánc/, /síkság|medence|alföld|fennsík|dombság/, /csúcs|vulkán|tűzhányó/, /folyó|mellékfoly/, /\btó\b|tava|állóv/, /ország|állam|köztársaság|királyság/, /város|főváros|község|kikötő|székhely/];
export function fajta(i) {
  const nev = norm(i.t); const l = norm(rovidLeiras(i.x)).split(/[,.]/)[0];
  const a = FAJTAK.findIndex((f) => f.test(nev));
  return a >= 0 ? a : FAJTAK.findIndex((f) => f.test(l));
}

// a feladat szövegébe írt terjedelem (pl. „100–130 szó”) kimarad, mert a szinttől függ, és a felület kiírja
const SZO = '\\d+\\s*–\\s*\\d+\\s*(?:szóban|szóból|szó(?: terjedelemben)?)';
export const terjedelemNelkul = (t) => t
  .replace(new RegExp(`\\s*(?:Fogalmazását|Válaszát|Írását|Gondolatait|Esszéje|Fejtse ki gondolatait) ${SZO}[^.!?]*[.!?]`, 'gu'), '')
  .replace(new RegExp(`, esszéjét ${SZO} megírva`, 'gu'), '')
  .replace(new RegExp(`\\s*\\(${SZO}\\)`, 'gu'), '')
  .replace(new RegExp(`,? ${SZO}`, 'gu'), '')
  .trim();

export function osszeallit(subject, szint, lexika, esszek = [], rnd = Math.random) {
  const kever = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const egyik = (a) => a[Math.floor(rnd() * a.length)];
  const egesz = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const volt = new Set();
  const alap = lexika.filter((i) => i.s === subject && i.x && i.t && szintOk(i, szint));
  const toriForras = TORI_FORRAS.filter((x) => szintOk(x, szint));
  const foldVegyes = FOLD_VEGYES.filter((x) => szintOk(x, szint));
  const foldTopo = FOLD_TOPO.filter((x) => szintOk(x, szint));
  const esszeTar = esszek.filter((e) => szintOk(e, szint));
  const kerdes = (szoveg, jo, rossz, extra) => ({ kerdes: szoveg, jo, opts: kever([jo, ...rossz]), ...extra });

  // n alkérdés egy témakör és kategória elemeiből, ismétlés nélkül
  function lexFeladat(tk, kat, n, cim) {
    const kor = alap.filter((i) => i.tk === tk && (Array.isArray(kat) ? kat.includes(i.c) : i.c === kat));
    const jelolt = kever(kor.filter((i) => !volt.has(i.id) && !elarulja(i.t, rovidLeiras(i.x))));
    // emelt szinten az emelt követelmények nagyobb eséllyel kerülnek be, de középszintű elem is jöhet
if (szint === 'emelt') {
      const suly = new Map(jelolt.map((x) => [x.id, rnd() * (x.l === 'emelt' ? 0.6 : 1)]));
      jelolt.sort((a, b) => suly.get(a.id) - suly.get(b.id));
    }
    const al = [];
    for (const item of jelolt) {
      if (al.length >= n) break;
      const t = norm(item.t);
      const rossz = [];
      const rokon = (r) => (item.c === 'topográfia' ? (fajta(r) === fajta(item) ? 0 : 1) : (r.tm && r.tm === item.tm ? 0 : 1));
      for (const r of kever(kor).sort((a, b) => rokon(a) - rokon(b))) {
        if (rossz.length === 3) break;
        const rt = norm(r.t);
        if (r.id === item.id || r.c !== item.c || rt.includes(t) || t.includes(rt) || rossz.some((q) => norm(q.t) === rt)) continue;
        rossz.push(r);
      }
      if (rossz.length < 3) continue;
      volt.add(item.id);
      // minden harmadik kérdés fordított: a névhez kell a leírást megtalálni
      const ford = item.c !== 'évszám' && al.length % 3 === 2 && rossz.every((r) => !elarulja(r.t, rovidLeiras(r.x)));
      al.push(ford
        ? kerdes(`Melyik leírás illik hozzá? ${item.t}`, rovidLeiras(item.x), rossz.map((r) => rovidLeiras(r.x)), { lexId: item.id })
        : kerdes(rovidLeiras(item.x), item.t, rossz.map((r) => r.t), { lexId: item.id }));
    }
    return { cim, tema: tk, al };
  }

  const vege = (tasks) => tasks.map((t, i) => ({ ...t, id: `f${i}`, al: t.al.map((a, k) => ({ ...a, id: `f${i}-${k}` })) }));

  if (subject === 'tortenelem') {
    const tks = [...new Set(alap.map((i) => i.tk))].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    const tilos = (a, b) => NEM_EGYUTT.some((p) => p.includes(a) && p.includes(b));
    const forrasos = (korszak) => {
      const f = egyik(toriForras.filter((x) => x.korszak === korszak));
      const rossz = (mezo) => {
        const ki = [];
        for (const r of kever(toriForras.filter((x) => x.tema !== f.tema && !tilos(x.tema, f.tema))).sort((a, b) => Math.max(1, Math.abs(a.korszak - korszak)) - Math.max(1, Math.abs(b.korszak - korszak)))) {
          if (ki.length < 3 && r[mezo] !== f[mezo] && !ki.includes(r[mezo])) ki.push(r[mezo]);
        }
        return ki;
      };
      return {
        cim: 'Forráselemzés', tema: tks[korszak - 1] || '', forras: f.forras,
        al: [kerdes('Melyik témához kapcsolódik a leírás?', f.tema, rossz('tema')), kerdes('Melyik időpont vagy időszak kapcsolódik hozzá a legszorosabban?', f.ido, rossz('ido')),
          kerdes('Melyik személy vagy fogalom kapcsolódik hozzá?', f.kihez, rossz('kihez')), kerdes('Mi volt az egyik fontos következménye?', f.hatas, rossz('hatas'))],
      };
    };
    // 12 feladat, 50 pont, minden korszakból. Középszinten 7, emelt szinten 4 forráselemző, a többi a lexikából.
    const forrasKor = szint === 'emelt' ? kever([1, 2, 3, 4, 5, 6, 7]).slice(0, 4) : [1, 2, 3, 4, 5, 6, 7];
    const lexKor = szint === 'emelt' ? [1, 2, 3, 4, 5, 6, 7, egyik([2, 3, 4, 5, 6])] : [1, 2, 3, 4, 5].map((k, i) => (i === 0 ? egyik([1, 6]) : k));
    const db = kever(szint === 'emelt' ? [5, 5, 4, 4, 4, 4, 4, 4] : [5, 5, 4, 4, 4]);
    const katok = kever([['fogalom', 'Fogalmak'], ['személy', 'Személyek'], ['évszám', 'Események és évszámok'], ['topográfia', 'Helyszínek és térképismeret']]);
    const tasks = [
      ...forrasKor.map((k) => ({ k, t: forrasos(k) })),
      ...lexKor.map((k, i) => {
        // ha egy kategóriában kevés az elem, a következő kategória jön
        for (let p = 0; p < 4; p++) { const [kat, cim] = katok[(i + p) % 4]; const t = lexFeladat(tks[k - 1], kat, db[i], cim); if (t.al.length === db[i]) return { k, t }; }
        return { k, t: lexFeladat(tks[k - 1], ['fogalom', 'személy', 'évszám', 'topográfia'], db[i], 'Vegyes ismeretek') };
      }),
    ].sort((a, b) => a.k - b.k).map((x) => x.t);
    const val = (fajta, period) => egyik(esszeTar.filter((e) => e.kind === fajta && e.period === period));
    const kell = (e) => ({ id: e.id, title: e.title, task: terjedelemNelkul(e.task), period: e.period, T: e.T, E: e.E });
    const essz = { rovid: [val('rovid', '1849-ig'), val('rovid', '1849 után')], hosszu: [val('hosszu', '1849-ig'), val('hosszu', '1849 után')] };
    if (szint === 'emelt') essz.komplex = kever(esszeTar.filter((e) => e.kind === 'komplex')).slice(0, 2);
    return { subject, szint, topo: [], tasks: vege(tasks), esszek: Object.fromEntries(Object.entries(essz).map(([k, l]) => [k, l.filter(Boolean).map(kell)])) };
  }

  // ---------- földrajz ----------
  const topoTk = [...new Set(alap.filter((i) => i.c === 'topográfia').map((i) => i.tk))];
  const fogTk = [...new Set(alap.filter((i) => i.c === 'fogalom').map((i) => i.tk))];
  // topográfia, 20 pont: földrészenként körbejárva, két alapkérdéssel
  const sajat = kever(foldTopo).slice(0, 2).map((q) => kerdes(q.kerdes, q.valaszok[0], q.valaszok.slice(1)));
  const topoAl = [];
  const sor = kever(topoTk);
  for (let i = 0; topoAl.length < 18 && i < 200; i++) topoAl.push(...lexFeladat(sor[i % sor.length], 'topográfia', 1, '').al);
  const topo = kever([...sajat, ...topoAl]).map((a, i) => ({ ...a, id: `t${i}` }));

  const vesszo = (n) => String(Math.round(n * 100) / 100).replace('.', ',').replace('-', '−');
  const szamos = (szoveg, jo, rossz, egyseg) => {
    const f = (n) => `${vesszo(n)}${egyseg}`;
    const ki = [];
    for (const r of [...rossz, jo + 1, jo + 2, jo + 3, jo + 4]) if (ki.length < 3 && f(r) !== f(jo) && !ki.includes(f(r))) ki.push(f(r));
    return kerdes(szoveg, f(jo), ki);
  };
  const SZAMITAS = [
    () => { const m = egyik([25, 50, 150, 200, 500]); const d = egesz(2, 9); const km = (d * m) / 100; return szamos(`Egy 1:${m} 000 méretarányú térképen két pont távolsága ${d} cm. Mekkora a valódi távolság?`, km, [km * 10, km / 10, km * 2], ' km'); },
    () => { const t = egesz(16, 28); const h = egesz(2, 5) * 500; const e = t - (0.6 * h) / 100; return szamos(`Egy völgyben ${t} °C van. Hány fok van a nála ${h} méterrel magasabb csúcson, ha a hőmérséklet 100 méterenként 0,6 °C-kal csökken?`, e, [t - h / 100, t - (0.3 * h) / 100, t + (0.6 * h) / 100], ' °C'); },
    () => { const a = egesz(1, 5); const k = egyik([-4, -3, -2, 2, 3, 4, 5]); const b = a + k; const hely = b < 0 ? `nyugati hosszúság ${-b * 15}. fokán` : b === 0 ? 'kezdő délkörön' : `keleti hosszúság ${b * 15}. fokán`; return szamos(`A keleti hosszúság ${a * 15}. fokán a helyi idő 12 óra. Hány óra van ekkor a ${hely}?`, 12 + k, [12 - k, 12 + k + 1, 12 + k - 1], ' óra'); },
    () => { const s = egesz(8, 34); let h = egesz(6, 15); if (h === s) h += 1; return szamos(`Egy országban ezer lakosra ${s} születés és ${h} halálozás jut egy évben. Mekkora a természetes szaporodás?`, s - h, [h - s, s + h, s - h + 2], ' ezrelék'); },
    () => { const s = egyik([40, 80, 110, 150, 230]); const t = egyik([50, 90, 120, 300]); return szamos(`Egy ország területe ${t} ezer km², népessége ${vesszo((s * t) / 1000)} millió fő. Mekkora a népsűrűsége?`, s, [s * 10, s / 10, s * 2], ' fő/km²'); },
    () => { const m = egyik([10, 20, 25]); const p = egyik([20, 40, 60, 80]); return szamos(`Egy köbméter levegő az adott hőmérsékleten legfeljebb ${m} gramm vízgőzt tud befogadni, de csak ${vesszo((m * p) / 100)} gramm van benne. Mekkora a relatív páratartalom?`, p, [100 - p, p + 10, p / 2], '%'); },
    () => { const f = egesz(12, 64); return szamos(`Milyen magasan delel a Nap március 21-én az északi szélesség ${f}. fokán?`, 90 - f, [f, 90 - f + 23.5, 90 - f - 23.5], '°'); },
  ];
  const szamitas = () => ({ cim: 'Számítási feladat', tema: 'Térképi, csillagászati és társadalmi adatok', al: kever(SZAMITAS).slice(0, 5).map((f) => f()) });
  const vegyes = () => ({ cim: 'Vegyes földrajzi kérdések', tema: 'Több témakör', al: kever(foldVegyes).slice(0, 5).map((q) => kerdes(q.kerdes, q.valaszok[0], q.valaszok.slice(1))) });
  const regio = (tk) => lexFeladat(tk, 'topográfia', 5, 'Regionális földrajz');
  const fogalmi = (tk) => lexFeladat(tk, 'fogalom', 5, 'Fogalmak és folyamatok');
  const regiok = () => { const m = topoTk.filter((t) => /Európa|Magyarország/.test(t)); return [...m, egyik(topoTk.filter((t) => !m.includes(t)))].map(regio); };
  const fogTkk = szint === 'emelt' ? [...fogTk, ...kever(fogTk).slice(0, 3)] : [...fogTk, ...kever(fogTk).slice(0, 2)];
  const tasks = [...fogTkk.map(fogalmi), ...regiok(), szamitas(), ...(szint === 'emelt' ? [szamitas()] : []), vegyes()].filter((t) => t.al.length === 5);
  const cel = szint === 'emelt' ? 16 : 14; // 80, illetve 70 pont
  for (let i = 0; tasks.length < cel && i < 60; i++) { const t = fogalmi(egyik(fogTk)); if (t.al.length === 5) tasks.push(t); }
  return { subject, szint, topo, tasks: vege(tasks.slice(0, cel)), esszek: {} };
}

// pontozás: minden helyes részválasz 1 pont, az esszékre a diák ad pontot a javítókulcs alapján
export function pontoz(sor, valaszok, onpont = {}) {
  const jo = (l) => l.filter((a) => valaszok[a.id] === a.jo).length;
  const topo = jo(sor.topo);
  const rovid = jo(sor.tasks.flatMap((t) => t.al));
  const v = VIZSGA[sor.subject][sor.szint];
  const essze = Object.entries(v.esszek || {}).reduce((s, [k, e]) => s + Math.min(e.pont, Math.max(0, Number(onpont[k]) || 0)), 0);
  const ossz = topo + rovid + essze;
  return { topo, rovid, essze, ossz, max: v.max, pct: Math.round((ossz / v.max) * 100) };
}
