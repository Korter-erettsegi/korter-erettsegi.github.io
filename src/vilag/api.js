// Birodalom 4.3: hívások és közös szabály-segédek (a döntést mindig a szerver hozza meg)
import { supabase } from '../supabase.js';
import { getStudent } from '../student.js';
import { teacherToken } from '../pages/Arena.jsx';

const KEY = 'kortar-vilag-tanar';   // melyik világban játszik a tanár saját játékosként: { világ: token }
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
export const remember = (id, tok) => { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), [id]: tok })); } catch { /* nincs tárhely */ } };
export const tokenFor = (id) => getStudent()?.token ?? read()[id] ?? null;
export { teacherToken };

export async function rpc(fn, tok, args = {}) {
  if (!supabase) throw new Error('A tárhely nincs beállítva.');
  const { data, error } = await supabase.rpc(fn, { p_token: tok ?? null, ...args });
  if (error) {
    const m = error.message || '';
    if (/could not find the function|does not exist|schema cache/i.test(m)) { const e = new Error('A közös Birodalom még nincs bekapcsolva. A tanárnak egyszer le kell futtatnia a 65_birodalom43.sql fájlt.'); e.off = true; throw e; }
    if (/failed to fetch|network|load failed/i.test(m)) { const e = new Error('Nincs kapcsolat. A településed a szerveren közben is fejlődik.'); e.net = true; throw e; }
    throw new Error(m);
  }
  return data;
}

export const RES = [['Élelem', '🌾'], ['Fa', '🪵'], ['Kő', '🪨'], ['Fém', '⛏️'], ['Pénz', '💰']];
export const BR = { gaz: ['Gazdaság', '⚒️'], ved: ['Védelem', '🛡️'], all: ['Államszervezés', '🏛️'], kul: ['Kultúra', '📚'], alt: ['Általános', '⭐'] };
export const KIND = { fogalom: 'Fogalom, személy', leiras: 'Melyik leírás illik rá?', evszam: 'Évszám', krono: 'Kronológia', terkep: 'Topográfia' };
export const TARGY = { tortenelem: ['📜', 'Történelem'], foldrajz: ['🌍', 'Földrajz'] };
export const tipusok = (targy) => Object.keys(KIND).filter((k) => targy !== 'foldrajz' || !['evszam', 'krono'].includes(k));
// Melyik tárgyból jöjjön a feladat: ha a játék rögzíti, az az irányadó; különben a diák választ, és ezt a böngésző megjegyzi
const TK_KEY = 'kortar-vilag-targy';
export const targyOf = (s) => { if (TARGY[s.targy]) return s.targy; try { const t = localStorage.getItem(TK_KEY); return TARGY[t] ? t : 'tortenelem'; } catch { return 'tortenelem'; } };
export const setTargy = (t) => { try { localStorage.setItem(TK_KEY, t); } catch { /* nincs tárhely */ } };
export const kerd = (tok, id, br, k, targy) => rpc('bv_ask', tok, { p_world: id, p_branch: br, p_kind: `${k}:${targy}` }).catch((e) => {
  if (e.message !== 'Ismeretlen feladat.') throw e;   // a szerver még a tárgyválasztás előtti változat
  if (targy === 'foldrajz' || k === 'leiras') throw new Error('Ez a feladattípus még nincs bekapcsolva: a tanárnak frissítenie kell az adatbázist.');
  return rpc('bv_ask', tok, { p_world: id, p_branch: br, p_kind: k });
});
export const STY = { gazdasag: 'gazdálkodó', keresk: 'kereskedő', vedelem: 'védekező', tartomany: 'tartományépítő' };
// településfokozat a nyilvános adatokból: 1 falu, 2 mezőváros, 3 erődített város, 4 vár, 5 főváros
export const TIER = ['', 'Falu', 'Mezőváros', 'Erődített város', 'Vár', 'Főváros'];
export const tierOf = (t, vill) => (t.fort === 3 && vill >= 3 ? 5 : t.fort === 3 ? 4 : t.fort === 2 ? 3 : t.pop >= 65 ? 2 : 1);
export const MUT = [['g', 'Gazdaság', 30], ['i', 'Település, igazgatás', 20], ['b', 'Bizalom, ellátás', 15], ['d', 'Diplomácia, befolyás', 15], ['k', 'Igazolt tudás', 20]];
export const LVL = [null, ['Kezdő', 'Békés, lassan fejlődik, főleg gazdálkodik.'], ['Közepes', 'Kereskedik, falat épít, szövetséget köt.'], ['Haladó', 'Tudatosan bővíti a területét és a gazdaságát.'], ['Mester', 'A hiányokhoz és az ellenfelekhez igazítja a terveit.']];
export const TK = ['1. Az ókor', '2. A középkor', '3. A kora újkor', '4. Az újkor', '5. A világháborúk kora', '6. A hidegháború kora', '7. A jelenkor'];
export const TKF = [['1. Tájékozódás a földrajzi térben', 'Térkép, tájékozódás'], ['2. Tájékozódás a kozmikus térben és az időben', 'A Világegyetem és a Föld'], ['3. A geoszférák földrajza', 'Kőzet-, levegő- és vízburok'], ['4. A geoszférák kölcsönhatásai, a földrajzi övezetesség', 'Felszínformálás, övezetesség'], ['5. Átalakuló települések, eltérő demográfiai problémák a 21. században', 'Népesség, települések'], ['6. A nemzetgazdaságtól a globális világgazdaságig', 'Világgazdaság, pénzügyek'], ['10. Helyi problémák, globális kihívások, a fenntartható jövő dilemmái', 'Globális problémák'], ['7. Magyarország', 'Topográfia: Magyarország'], ['6. Európa', 'Topográfia: Európa'], ['5. Ázsia', 'Topográfia: Ázsia'], ['2. Afrika', 'Topográfia: Afrika'], ['3. Amerika', 'Topográfia: Amerika'], ['4. Ausztrália és Óceánia', 'Topográfia: Ausztrália, Óceánia'], ['1. Föld', 'Topográfia: a Föld egésze']];
export const TERR = { mezo: '🌾', erdo: '🌲', hegy: '⛰️', erc: '⛏️', rev: '⚓', folyo: '💧' };
// ugyanaz a képlet, mint a szerver _bv_price függvényében (numeric round: a fél felfelé kerekül)
export const price = (c, lvf, l = 1, f = 1) => c.map((v) => Math.round(+(v * lvf[l - 1] * f).toFixed(6)));
export const lv = (b, id) => b.reduce((n, x) => (x.b === id ? Math.max(n, x.l) : n), 0);
export const fits = (d, camp) => !(d.only && !d.only.includes(camp)) && !(d.not && d.not.includes(camp));
export const colorOf = (n) => `hsl(${Math.round(n * 137.5) % 360} ${n % 2 ? 58 : 72}% ${[46, 38, 54][n % 3]}%)`;
export const TEAM = ['', '🔴 Piros', '🔵 Kék', '🟢 Zöld', '🟡 Sárga', '🟣 Lila', '🟠 Narancs', '⚪ Fehér', '🟤 Barna'];
const ART = { hall: ['guild', 'e_hall', 'e_hall', 'castle'], house: ['e_house4'], farm: ['farm', 'farm', 'orchard', 'orchard'], wood: ['e_wood'], stone: ['e_stone'], metal: ['mountain'], storage: ['e_storage'], market: ['e_market'], workshop: ['e_workshop'], mill: ['e_mill4'], watch: ['e_watch4'], goldmine: ['e_gold'], culture: ['e_culture', 'e_culture', 'e_culture2'] };
const REF = { house: ['e_house4', 'e_house4', 'apartment', 'apartment'], workshop: ['e_workshop', 'e_workshop', 'factory', 'factory'], hall: ['guild', 'guild', 'guild', 'guild'] };
export const IMG = './assets/korter/birodalom43/';
export const art = (id, l, camp) => { const a = (camp === 'reform' && REF[id]) || ART[id] || ['hut']; return `${IMG}${a[Math.min(l, a.length) - 1]}.webp`; };
// A szerver termelési ütemekben számol, a játékos valódi időt lát
let UT = 20; export const setUtem = (len) => { UT = len || 20; };
export const ora = (mp) => { const s = Math.max(1, Math.round(mp)); return s < 3600 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 3600)} ó ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')} p`; };
export const ido = (n) => { const s = n * UT; return s < 60 ? `${s} mp` : s < 3600 ? `${Math.floor(s / 60)} perc${s % 60 ? ` ${s % 60} mp` : ''}` : `${Math.floor(s / 3600)} óra${s % 3600 ? ` ${Math.round((s % 3600) / 60)} perc` : ''}`; };
export const mente = (n = 1) => { const s = n * UT; return s === 1800 ? 'félóránként' : s === 3600 ? 'óránként' : s === 60 ? 'percenként' : s % 60 ? `${s} másodpercenként` : `${s / 60} percenként`; };
// Építési fázis a hátralévő időből: 0–24% alapozás, 25–59% szerkezet, 60–99% falazás, tetőzés. A kész kép csak a befejezéskor jelenik meg.
export const FAZ = ['', 'Alapozás', 'Szerkezetépítés', 'Falazás, tetőzés'];
export const halad = (q, kor = 0) => Math.min(.99, Math.max(0, (q.t - q.left + kor) / q.t));
export const fazis = (h) => (h < .25 ? 1 : h < .6 ? 2 : 3);
// Saját fázisképe a lakóháznak, a malomnak és az őrtoronynak van; a többinél általános alap és gerendaváz látszik.
const FK = { house: 'e_house', mill: 'e_mill', watch: 'e_watch' };
export const epul = (id, f) => `${IMG}${FK[id] ? FK[id] + f : `e_house${Math.min(f, 2)}`}.webp`;
export const name = (R, id, l) => R.b[id]?.lv?.[l - 1] || R.b[id]?.n || R[id]?.[l]?.n || id;
