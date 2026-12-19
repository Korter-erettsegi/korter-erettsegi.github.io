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

export const RES = [['Élelem', '🌾'], ['Fa', '🪵'], ['Kő', '🪨'], ['Fém', '⛏️'], ['Arany', '🪙']];
export const BR = { gaz: ['Gazdaság', '💰'], ved: ['Védelem', '🛡️'], all: ['Államszervezés', '🏛️'], kul: ['Kultúra', '📚'], alt: ['Általános', '⭐'] };
export const KIND = { fogalom: 'Fogalom, személy', evszam: 'Évszám', krono: 'Kronológia', terkep: 'Topográfia' };
export const LVL = [null, ['Kezdő', 'Békés, lassan fejlődik, főleg gazdálkodik.'], ['Közepes', 'Kereskedik, falat épít, szövetséget köt.'], ['Haladó', 'Tudatosan bővíti a területét és a gazdaságát.'], ['Mester', 'A hiányokhoz és az ellenfelekhez igazítja a terveit.']];
export const TK = ['1. Az ókor', '2. A középkor', '3. A kora újkor', '4. Az újkor', '5. A világháborúk kora', '6. A hidegháború kora', '7. A jelenkor'];
export const TERR = { mezo: '🌾', erdo: '🌲', hegy: '⛰️', erc: '⛏️', rev: '⚓', folyo: '💧' };
// ugyanaz a képlet, mint a szerver _bv_price függvényében (numeric round: a fél felfelé kerekül)
export const price = (c, lvf, l = 1, f = 1) => c.map((v) => Math.round(+(v * lvf[l - 1] * f).toFixed(6)));
export const lv = (b, id) => b.reduce((n, x) => (x.b === id ? Math.max(n, x.l) : n), 0);
export const fits = (d, camp) => !(d.only && !d.only.includes(camp)) && !(d.not && d.not.includes(camp));
export const colorOf = (n) => `hsl(${Math.round(n * 137.5) % 360} ${n % 2 ? 58 : 72}% ${[46, 38, 54][n % 3]}%)`;
export const TEAM = ['', '🔴 Piros', '🔵 Kék', '🟢 Zöld', '🟡 Sárga'];
const ART = { hall: ['hut', 'guild', 'guild', 'castle'], house: ['hut', 'hut', 'hut', 'hut'], farm: ['farm', 'farm', 'orchard', 'orchard'], wood: ['forest'], stone: ['mountain'], metal: ['mountain'], storage: ['granary'], market: ['market'], workshop: ['workshop'], mill: ['mill'], watch: ['tower'], culture: ['church'] };
const REF = { house: ['hut', 'hut', 'apartment', 'apartment'], workshop: ['workshop', 'workshop', 'factory', 'factory'], hall: ['guild', 'guild', 'guild', 'guild'] };
export const IMG = './assets/korter/birodalom43/';
export const art = (id, l, camp) => { const a = (camp === 'reform' && REF[id]) || ART[id] || ['hut']; return `${IMG}${a[Math.min(l, a.length) - 1]}.webp`; };
export const name = (R, id, l) => R.b[id]?.lv?.[l - 1] || R.b[id]?.n || R[id]?.[l]?.n || id;
