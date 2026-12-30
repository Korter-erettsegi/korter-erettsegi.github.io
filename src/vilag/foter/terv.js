// Főtér – a település alaprajza és fejlettségi szintjei. Tiszta adat és számítás, böngésző nélkül is tesztelhető.
export const W = 1672, H = 941;                       // a terepkép mérete: minden hely ebben a rendszerben van
export const TER = { x: 830, y: 548, rx: 178, ry: 90 };
export const GY = { x: 815, y: 512, rx: 610, ry: 322 }; // a fal gyűrűje
export const LAP = .53;                                // a talaj rövidülése a ferde rálátás miatt
export const meret = (y) => .8 + .4 * (y - 200) / 620;  // távlat: ami hátrébb van, kisebb
// A 16 építési telek (a ház talpának közepe). A sorszám a szerveré, a hely csak rajz.
export const TELEK = [[560, 345], [735, 322], [1062, 335], [1197, 398], [398, 425], [742, 447], [318, 535], [385, 662], [1300, 482], [1292, 596], [1186, 686], [572, 478], [602, 718], [1042, 728], [1066, 482], [528, 592]];

// Utcák: [alapszélesség, melyik szinttől, pontok]. A vonalak íveltek, a telkek köré hajlanak.
export const UTAK = [
  [46, 1, [[826, 600], [838, 690], [826, 765], [815, 840], [806, 890], [775, 960]]],
  [40, 1, [[868, 480], [902, 405], [918, 330], [900, 255], [912, 186], [1005, 172], [1165, 158]]],
  [32, 1, [[700, 575], [640, 612], [560, 618], [470, 612], [428, 566], [330, 556], [215, 572], [90, 560], [-20, 590]]],
  [28, 2, [[705, 520], [640, 503], [520, 500], [455, 448], [400, 448], [470, 385], [560, 366], [735, 344], [912, 352]]],
  [28, 2, [[765, 612], [706, 690], [604, 742], [490, 706], [385, 684], [400, 640], [470, 612]]],
  [32, 1, [[962, 556], [1066, 512], [1180, 508], [1300, 505], [1342, 548], [1294, 616]]],
  [28, 2, [[915, 352], [1062, 360], [1192, 420], [1235, 470], [1250, 506]]],
  [28, 2, [[902, 612], [946, 700], [1042, 752], [1186, 708], [1250, 660], [1294, 616]]],
  [20, 3, [[806, 890], [960, 915], [1120, 892], [1260, 856], [1400, 760]]],
  [18, 3, [[806, 890], [690, 928], [560, 908]]],
  [18, 3, [[215, 572], [190, 660], [250, 735]]],
];
// Melléképületek helye: a lakóházak szintjével népesülnek be. A „k” a falon kívüli (külváros).
export const UDVAR = [[722, 753], [652, 252], [832, 262], [470, 308], [1166, 302], [1322, 402], [916, 757], [300, 628], [838, 402], [1104, 592], [986, 286], [450, 508], [1188, 586], [662, 396], [1078, 652],
  ...[[560, 908], [150, 655], [1122, 896], [240, 742], [1262, 858], [1185, 205], [455, 212], [985, 918], [1290, 258], [350, 262], [1398, 762], [258, 335], [662, 932], [1075, 176], [178, 432], [102, 590]].map((a) => [...a, 'k'])];
// Növényzet: [x, y, kép, szélesség, első szint, utolsó szint, kell hozzá kövezett tér]
export const FAK = [
  [480, 402, 'fa3', 92, 1, 3], [655, 410, 'fa2', 74, 1, 6], [985, 300, 'fa6', 66, 1, 4], [985, 415, 'fa5', 88, 1, 6], [1130, 415, 'fa2', 66, 1, 6], [250, 490, 'fa4', 92, 1, 6], [440, 545, 'virag2', 66, 1, 5], [690, 655, 'fa1', 72, 1, 6], [945, 655, 'fa6', 70, 1, 6],
  [1110, 598, 'fa4', 104, 1, 2], [1180, 590, 'fa1', 74, 3, 6], [1385, 545, 'fa3', 84, 1, 6], [470, 672, 'virag1', 78, 1, 4], [505, 742, 'fa2', 74, 1, 6], [300, 700, 'fa5', 92, 1, 3], [1120, 770, 'fa5', 92, 1, 2], [1290, 700, 'fa3', 92, 1, 6], [380, 335, 'fa6', 62, 1, 6], [1250, 330, 'fa2', 58, 1, 6], [825, 345, 'virag2', 52, 1, 6],
  [1000, 640, 'ciprus1', 22, 4, 6], [1150, 500, 'ciprus2', 22, 4, 6], [982, 492, 'ciprus1', 20, 4, 6], [655, 470, 'ciprus2', 20, 4, 6], [885, 300, 'ciprus1', 17, 4, 6], [950, 302, 'ciprus2', 17, 4, 6], [780, 745, 'ciprus2', 25, 5, 6], [868, 745, 'ciprus1', 25, 5, 6],
  [740, 478, 'cserep', 25, 4, 6, 1], [915, 478, 'cserep', 25, 4, 6, 1], [700, 615, 'cserep', 29, 5, 6, 1], [962, 618, 'cserep', 29, 5, 6, 1],
  [690, 302, 'ciprus2', 17, 4, 6], [884, 432, 'bokor', 24, 3, 6], [492, 446, 'ciprus1', 19, 4, 6], [352, 462, 'bokor', 26, 3, 6], [1012, 402, 'ciprus2', 18, 4, 6], [1126, 520, 'bokor', 25, 4, 6], [1240, 550, 'ciprus1', 21, 4, 6], [452, 700, 'bokor', 30, 3, 6], [722, 690, 'fa6', 58, 4, 6], [962, 690, 'fa2', 58, 4, 6], [1262, 640, 'fenyo', 26, 4, 6], [614, 372, 'bokor', 22, 3, 6], [1000, 352, 'fa6', 48, 4, 6], [420, 312, 'fenyo2', 30, 3, 6], [1262, 388, 'bokor', 22, 4, 6], [880, 470, 'ciprus2', 18, 5, 6], [560, 640, 'ciprus1', 22, 4, 6], [478, 600, 'bokor', 24, 4, 6],
  // a falon kívül
  [170, 560, 'fa5', 104, 1, 6], [330, 860, 'fa4', 128, 1, 6], [420, 905, 'fa5', 120, 1, 6], [1500, 620, 'fa3', 92, 1, 6], [1330, 905, 'fa5', 118, 1, 6], [1190, 930, 'virag1', 98, 1, 6], [920, 930, 'bokor', 48, 1, 6], [690, 890, 'bokor', 44, 1, 6], [245, 265, 'fa3', 86, 1, 6], [550, 178, 'fa2', 66, 1, 6], [790, 172, 'fa5', 80, 1, 6], [1245, 215, 'fa1', 54, 1, 6], [1440, 300, 'fa2', 62, 1, 6], [1060, 862, 'fenyo2', 46, 1, 6], [1105, 852, 'fenyo', 34, 1, 6], [575, 858, 'fenyo2', 46, 1, 6], [520, 835, 'fenyo', 34, 1, 6], [1235, 806, 'fenyo2', 44, 1, 6], [395, 785, 'fenyo', 32, 1, 6],
  [1345, 862, 'szikla', 132, 1, 6], [300, 800, 'szikla', 84, 1, 6], [60, 720, 'fa3', 110, 1, 6], [960, 866, 'bokor', 38, 1, 6], [660, 862, 'bokor', 36, 1, 6],
];
// Falusi kellékek: a telkek beépülésével és a rang növekedésével eltűnnek. [x, y, kép, szélesség, első, utolsó, telek, amelyik kiszorítja]
export const KELLEK = [[452, 792 - 85, 'karam', 168, 1, 1, 7], [690, 640, 'bogracs', 36, 1, 1], [1195, 560, 'agyas', 132, 1, 2], [1260, 640, 'agyas', 110, 1, 1, 9], [1130, 928, 'tehen', 56, 1, 4], [1235, 915, 'tehen', 54, 1, 2], [225, 845, 'tehen', 52, 1, 5]];
// Árusbódék a tér szélén: [x, y, kép, szélesség]
export const STAND = [[690, 520, 'stand_piros2', 62], [955, 512, 'stand_kek', 72], [735, 498, 'stand_bez2', 52], [990, 560, 'stand_piros', 64], [668, 572, 'stand_bez', 92], [975, 606, 'stand_par', 100], [738, 628, 'stand_kek2', 74], [910, 494, 'stand_bez2', 50]];

const lv = (b, id) => b.reduce((n, x) => (x.b === id ? Math.max(n, x.l) : n), 0);
const ossz = (b) => b.reduce((n, x) => n + x.l, 0);
// Hat fejlettségi fok, egymásra épülve; a feltételek a játék meglévő adataiból (épület, fal, tér, népesség, falvak) jönnek.
// A fokok neve korszakonként más: a középkorban a kőfal a „civitas” jele, a mezőváros fal nélkül is mezőváros; a reformkorban már nem a fal, hanem a jogállás számít.
const ep = (id, l) => (m) => lv(m.b, id) >= l; const VEG = [['4. szintű tartományi központ', ep('hall', 4)], ['3. szintű templom és iskola', ep('culture', 3)], ['150 lakó', (m) => m.pop >= 150], ['2 csatolt falu', (m) => (m.vill || 0) >= 2]];
const FALU = { n: 'Falu', d: 'Földutak, kút és néhány gazdaság.', f: [] };
const EGYH = { n: 'Egyházas falu', d: 'Népesebb falu, saját templommal: a környék ide jár misére.', f: [['5 épület', (m) => m.b.length >= 5], ['templom', ep('culture', 1)]] };
const MEZO = { n: 'Mezőváros', d: 'Földesúri város heti vásárral és iparosokkal. Kőfala többnyire nincs.', f: [['piac', ep('market', 1)], ['közösségi tér', (m) => m.square >= 2], ['50 lakó', (m) => m.pop >= 50]] };
const VAROS = { n: 'Fallal kerített város', d: 'Saját bírája és tanácsa van, kőfal védi.', f: [['3. szintű tanácsház', ep('hall', 3)], ['kőfal', (m) => m.fort >= 3], ['városi főtér', (m) => m.square >= 3]] };
const KIRV = { n: 'Királyi város', d: 'A király földjén áll, kiváltságlevele védi a polgárait.', f: [['2. szintű templom', ep('culture', 2)], ['100 lakó', (m) => m.pop >= 100], ['összesen 24 épületszint', (m) => ossz(m.b) >= 24]] };
const KOZP = { n: 'Birodalmi központ', d: 'Díszes tartományi központ, messze nyúló külvárosok.', f: VEG };
const SOR = {
  kozep: [null, FALU, EGYH, MEZO, VAROS, KIRV, KOZP],
  hunyadi: [null, FALU, EGYH, MEZO, VAROS, { ...KIRV, n: 'Szabad királyi város', d: 'Csak a királynak adózik, polgárai maguk választják bírájukat.' }, KOZP],
  reform: [null, FALU, EGYH, { ...MEZO, d: 'Vásáros hely, de lakói még a földesúrnak tartoznak szolgáltatással.' },
    { n: 'Megváltakozott mezőváros', d: 'Örökváltsággal megszabadult a földesúri terhektől, maga intézi az ügyeit.', f: [['3. szintű tanácsház', ep('hall', 3)], ['városi főtér', (m) => m.square >= 3], ['2. szintű piac', ep('market', 2)]] },
    { n: 'Szabad királyi város', d: 'Gyáripar és polgári lakóházak; követet küld az országgyűlésbe.', f: [['manufaktúra (3. szintű műhely)', ep('workshop', 3)], ['2. szintű templom', ep('culture', 2)], ['100 lakó', (m) => m.pop >= 100]] },
    { ...KOZP, d: 'Vasút, iskolák, közigazgatás: az ország egyik szellemi és gazdasági központja.' }],
};
export const szintek = (camp) => SOR[camp] || SOR.kozep;
export const felt = (m, sz, camp) => (szintek(camp)[sz]?.f || []).map(([n, f]) => [n, !!f(m)]);
export const szintOf = (m, camp) => { let s = 1; while (s < 6 && felt(m, s + 1, camp).every((x) => x[1])) s++; return s; };
// A reformkorban a „fal” már nem erődítés: kerítés, vámsorompó, vámház. A szerver szabálya (biztonság, ár, idő) ugyanaz.
const RFAL = [null, 'Vesszőkerítés', 'Deszkakerítés sorompóval', 'Téglakerítés vámházzal'];
const CSERE = [[/Vesszőkerítés/g, RFAL[1]], [/Fapalánk/g, RFAL[2]], [/Kőfal/g, RFAL[3]]]; export const korSzoveg = (t, camp) => (camp === 'reform' && t ? CSERE.reduce((a, [b, c]) => a.replace(b, c), t) : t);   // a szerver írta krónika is a korszak nevét mutassa
export const korSzabaly = (R, camp) => (camp !== 'reform' || !R ? R : { ...R, wall: R.wall.map((w, i) => w && { ...w, n: RFAL[i] }) });

// A fal alaprajza: enyhén szabálytalan ovális. t = 0 a déli kapu, óramutató járása szerint.
export const gyuru = (t) => { const a = Math.PI / 2 + t * 2 * Math.PI; const r = 1 + .012 * Math.sin(3 * a + 1) + .008 * Math.sin(5 * a); return [GY.x + GY.rx * r * Math.cos(a), GY.y + GY.ry * r * Math.sin(a)]; };
export const belul = (x, y) => ((x - GY.x) / GY.rx) ** 2 + ((y - GY.y) / GY.ry) ** 2 < 1;
export const KAPU = { del: 0, eszak: .523 };

// A lakóházakhoz tartozó melléképületek: minden hely a legközelebbi, még bővíthető lakóházhoz kerül.
export function udvarok(b, sz) {
  const hz = b.filter((x) => x.b === 'house' && x.l > 1).map((x) => ({ ...x, n: (x.l - 1) * 2 + (sz >= 5 ? 1 : 0) + (sz >= 6 ? 1 : 0) })); const ki = [];
  for (const [x, y, k] of UDVAR) {
    if (k && sz < 3) continue; let best = null, d = 1e9;
    for (const h of hz) if (h.n > 0) { const q = Math.hypot(x - TELEK[h.p][0], (y - TELEK[h.p][1]) / LAP); if (q < d) { d = q; best = h; } }
    if (!best) break; best.n--; ki.push({ x, y, p: best.p, l: k ? Math.min(best.l, sz >= 5 ? 3 : 2) : Math.min(best.l, 3), k: !!k });
  }
  return ki;
}
// Catmull–Rom: a töréspontokból hajló utca
export function hajlit(p, lep = 12) {
  const o = []; const q = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; const n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / lep));
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map((e) => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); }
  }
  o.push(p[p.length - 1]); return o;
}
// Gyalogos úthálózat: az utcák pontjai és a tér köre, közel eső pontok összekötve
export function halozat(sz = 6) {
  const P = [], E = []; const add = (p) => { P.push(p); E.push([]); return P.length - 1; }; const kot = (a, b) => { if (a === b || E[a].includes(b)) return; E[a].push(b); E[b].push(a); };
  const k = Array.from({ length: 16 }, (_, i) => add([TER.x + TER.rx * .62 * Math.cos(i * Math.PI / 8), TER.y + 6 + TER.ry * .66 * Math.sin(i * Math.PI / 8)])); k.forEach((v, i) => kot(v, k[(i + 1) % 16]));
  for (const [, m, p] of UTAK) { if (m > sz) continue; const ut = hajlit(p, 26).map(add); ut.forEach((v, i) => i && kot(ut[i - 1], v)); for (const v of [ut[0], ut[ut.length - 1]]) { let b = -1, d = 70; for (let i = 0; i < ut[0]; i++) { const q = Math.hypot(P[i][0] - P[v][0], P[i][1] - P[v][1]); if (q < d) { d = q; b = i; } } if (b >= 0) kot(v, b); } }
  return { P, E };
}
export const kozel = (G, [x, y]) => { let b = 0, d = 1e9; G.P.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; b = i; } }); return b; };
export function utvonal(G, a, b) {
  const d = Array(G.P.length).fill(1e9), e = [], s = new Set([a]); d[a] = 0;
  while (s.size) { let u = -1; for (const v of s) if (u < 0 || d[v] < d[u]) u = v; s.delete(u); if (u === b) break; for (const v of G.E[u]) { const q = d[u] + Math.hypot(G.P[u][0] - G.P[v][0], G.P[u][1] - G.P[v][1]); if (q < d[v]) { d[v] = q; e[v] = u; s.add(v); } } }
  if (d[b] > 1e8) return [G.P[a]]; const o = []; for (let v = b; v != null; v = e[v]) { o.unshift(G.P[v]); if (v === a) break; } return o;
}

// Épületképek szintenként, szélességgel (a terepkép egységeiben, a közép magasságában)
export const EP = {
  house: [['house_1', 124], ['house_2', 142], ['house_3', 140], ['house_4', 186]], hall: [['hall_1', 144], ['hall_2', 172], ['hall_3', 168], ['palota', 252]],
  culture: [['kapolna', 168], ['templom', 182], ['apatsag', 200], ['katedralis', 172]], market: [['market_1', 112], ['market_2', 160], ['market_3', 192], ['market_4', 204]],
  storage: [['storage_1', 102], ['storage_2', 134], ['storage_3', 142], ['storage_4', 184]], workshop: [['workshop_1', 118], ['workshop_2', 140], ['workshop_3', 150], ['workshop_4', 188]],
  metal: [['metal_1', 138], ['metal_2', 158], ['metal_3', 168], ['metal_4', 188]], watch: [['watch_1', 72], ['watch_2', 86], ['watch_3', 104], ['watch_4', 158]],
  farm: [['farm_1', 168], ['farm_2', 178], ['farm_3', 190], ['farm_4', 200]], wood: [['wood', 140], ['wood', 154], ['wood', 168], ['wood', 180]], stone: [['stone', 138], ['stone', 152], ['stone', 166], ['stone', 178]],
  goldmine: [['gold', 138], ['gold', 152], ['gold', 166], ['gold', 178]], mill: [['mill_1', 138], ['mill_1', 148], ['mill_3', 158], ['mill_3', 170]],
};
export const REF = {
  house: [['house_1', 124], ['r_kishaz', 106], ['r_haz', 152], ['r_berpalota', 178]], hall: [['r_kishaz', 124], ['r_kuria', 214], ['r_kollegium', 226], ['r_palota', 226]], culture: [['kapolna', 168], ['templom', 182], ['r_barokk', 206], ['r_nagytemplom', 214]],
  market: [['market_1', 112], ['market_2', 160], ['r_piac_3', 194], ['r_piac_4', 214]], workshop: [['workshop_1', 118], ['workshop_3', 146], ['gyar', 158], ['gyar', 184]], storage: [['storage_1', 102], ['storage_2', 134], ['storage_3', 142], ['storage_3', 162]], watch: [['watch_1', 72], ['watch_2', 86], ['watch_3', 100], ['watch_3', 118]],
};
export const epKep = (b, l, camp) => (camp === 'reform' && REF[b]?.[l - 1]) || (EP[b] || EP.house)[Math.min(4, Math.max(1, l)) - 1];
// Reformkori kellékek: fasor az utcák mentén, lámpák a tér körül, vasútállomás a városon kívül
export const FASOR = [[778, 668, 4], [892, 668, 4], [768, 728, 4], [880, 728, 4], [758, 792, 4], [872, 792, 4], [862, 392, 5], [946, 392, 5], [880, 300, 5], [958, 300, 5], [1120, 530, 5], [1200, 528, 5]];
export const LAMPA = [[700, 548], [760, 486], [900, 486], [962, 548], [920, 618], [742, 618], [800, 700], [868, 700], [880, 350], [1040, 525], [600, 628]];
export const ALLOMAS = [1150, 922, 268];
