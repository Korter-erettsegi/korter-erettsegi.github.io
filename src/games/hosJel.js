// A hős jelzései játék közben: egy kis állapottár, amelyet a játékok (QCard, useMenet, hero.answer) töltenek, és a kilépősávban álló hős mutat.
// Tiszta modul: nincs benne React, ezért tesztelhető.
import { betolt, ma, PONT } from './tudas.js';

const ures = () => ({ hang: 'alap', uz: '', jo: 0, n: 0, jav: 0, sor: 0, rosszSor: 0, arany: 0, el: false, ismetles: false, vege: false, db: 0 });
let a = ures(); let ki = 'vendeg'; let latszik = 0; const hall = new Set();
const set = (p) => { a = { ...a, ...p, db: a.db + 1 }; hall.forEach((f) => f()); };
export const allapot = () => a;
export const figyel = (f) => { hall.add(f); return () => hall.delete(f); };
export const kiJatszik = (x) => { ki = x || 'vendeg'; };
// amíg a hős látszik, ő mondja el azt, ami különben a játéktér fölé ugró buborékban jelenne meg
export const jelen = (be) => { latszik += be ? 1 : -1; };
export const hosLatszik = () => latszik > 0 && !(typeof document !== 'undefined' && document.querySelector('.tj-full'));

const SOROZAT = { 3: 'Három egymás után! 🔥', 5: 'Ötös sorozat! 🔥', 10: 'Tíz egymás után! 🏆' };
const ALAP = 'Rajta! Figyelem, mi megy már.';
export const osszegzes = (x = a) => (x.ismetles ? (x.jo ? `${x.jo} hibát már kijavítottál.` : 'Csak a hibáid jönnek.') : x.n ? `${x.jo} helyes a ${x.n} válaszból.` : ALAP);

export function hosIndul(uz) { a = { ...ures(), db: a.db }; set({ uz: uz || ALAP }); }
export function hosIsmetles(n) { a = { ...ures(), db: a.db }; set({ ismetles: true, uz: `Csak a hibáid jönnek: ${n} kérdés.` }); }
export function hosJavitva(n) { set({ hang: 'jav', uz: n ? 'Mindet kijavítottad! 🌟' : 'Nincs több hiba.', vege: true }); }
export function hosUzen(uz, hang = 'jav') { set({ uz, hang }); }
export function hosArany(c) { set({ arany: a.arany + c }); }

// korábban elrontotta, és ma még nem kapott érte javítópontot
const javitja = (k) => { const r = k && betolt(ki).q[k]; return Boolean(r && !r.r && r.j !== ma()); };

let utolso = 0;
function reagal(ok, javitott) {
  utolso = Date.now();
  if (a.vege) a = { ...ures(), db: a.db }; // új menet kezdődött
  const sor = ok ? a.sor + 1 : 0; const rosszSor = ok ? 0 : a.rosszSor + 1;
  const p = { n: a.n + 1, jo: a.jo + (ok ? 1 : 0), jav: a.jav + (javitott ? 1 : 0), sor, rosszSor, vege: false };
  if (javitott) set({ ...p, hang: 'jav', uz: `Kijavítottad! +${PONT.jo + PONT.javitas} tudáspont` });
  else if (ok) set({ ...p, hang: 'jo', uz: SOROZAT[sor] || (sor > 10 && sor % 5 === 0 ? `${sor} egymás után! 🏆` : `Helyes! +${PONT.jo} tudáspont`) });
  else set({ ...p, hang: 'rossz', uz: a.ismetles ? 'Olvasd el, ez még visszatér.' : rosszSor === 3 ? 'Lassíts, és olvasd el, miért!' : 'Megjegyeztem, a végén gyakoroljuk.' });
}
// a kérdéskártya rögtön a válasznál szól, a napló később (a „Tovább” gombnál) ugyanarról: az utóbbi már nem számít újra
export function hosValasz(ok, k) { reagal(ok, ok && javitja(k)); a = { ...a, el: true }; }
export function hosNaplo(ok, javitott = false) { if (a.el) { a = { ...a, el: false }; hosNyugi(); return; } reagal(ok, javitott); }
// ha a játék a naplózás mellett külön is jutalmaz ugyanazért a válaszért, a hős csak egyszer reagál
export function hosTaps(ok) { if (a.el || Date.now() - utolso > 600) hosNaplo(ok); }
export function hosNyugi() { if (!a.vege) set({ hang: 'alap', uz: osszegzes() }); }

// a menet végi értékelés szövege: mit tudott, javult-e, mi a következő lépés
export function ertekeles({ jo, n, jav = 0, elozo = null, hibak = 0 }) {
  const most = n ? jo / n : 0; const nott = elozo != null && n >= 5 && most - elozo >= 0.1;
  const cim = n && jo === n ? 'Hibátlan menet!' : nott ? 'Fejlődtél!' : most >= 0.8 ? 'Nagyon jól ment!' : most >= 0.5 ? 'Jó úton jársz!' : 'Ez most nehéz volt.';
  const mondat = [`${jo} helyes a ${n} válaszból.`];
  if (nott) mondat.push(`Legutóbb ${Math.round(elozo * 100)}%, most ${Math.round(most * 100)}%.`);
  if (jav) mondat.push(jav === 1 ? 'Egy régi hibádat kijavítottad.' : `${jav} régi hibádat kijavítottad.`);
  if (hibak) mondat.push(hibak === 1 ? 'Egy kérdés maradt, gyakoroljuk be most!' : `${hibak} kérdés maradt, gyakoroljuk be most!`);
  return { cim, mondat: mondat.join(' '), hang: n && jo === n ? 'jo' : nott ? 'jav' : hibak && most < 0.5 ? 'rossz' : 'jo' };
}
export function hosVege(e) { const v = ertekeles(e); set({ hang: v.hang, uz: e.hibak ? 'Gyakoroljuk be a hibáidat!' : v.cim, vege: true }); }
