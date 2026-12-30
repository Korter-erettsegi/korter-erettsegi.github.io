// A 40 perces osztálymód menetrendje. Tiszta adat és függvények, a tests/gyors.test.mjs ellenőrzi, hogy az idő 40 perc.
// fajta: lobbi, menet (egyéni gyors menet a telefonon), kozos (kivetített hibamegbeszélés), javito (mindenki a saját hibáit), zaras
import { elemKulcs } from './tudas.js';

export const FAZISOK = [
  { id: 'rahang', fajta: 'kozos0', perc: 3, cim: 'Ráhangolás', mit: 'Beszéljétek meg a témát, és nézzétek át a szabályokat.' },
  { id: 'felmero', fajta: 'menet', szett: 'elso', jatek: 'porgeto', perc: 5, cim: '1. menet: Korpörgető', mit: '8 kérdés egyénileg. Nem a gyorsaság számít!' },
  { id: 'kozos1', fajta: 'kozos', honnan: ['felmero'], perc: 4, cim: 'Közös hibák', mit: 'A legtöbbször elrontott kérdések közösen.' },
  { id: 'ido', fajta: 'menet', szett: 'ido', jatek: 'idoutazo', perc: 6, cim: '2. menet: Időzavar', mit: 'Rakj időrendbe 8 eseményt!' },
  { id: 'javito', fajta: 'javito', perc: 5, cim: 'Javító kör', mit: 'Mindenki a saját hibáit gyakorolja.' },
  { id: 'alarc', fajta: 'menet', szett: 'alarc', jatek: 'kivagyoken', perc: 6, cim: '3. menet: Álarc mögött', mit: '5 rejtvény, minél kevesebb nyomból.' },
  { id: 'kozos2', fajta: 'kozos', honnan: ['ido', 'alarc'], perc: 4, cim: 'Közös hibák', mit: 'A 2. és a 3. menet nehéz kérdései.' },
  { id: 'zaro', fajta: 'menet', szett: 'elso', jatek: 'porgeto', perc: 5, cim: 'Záró menet', mit: 'Az első menet elemei újra. Mennyit fejlődtetek?' },
  { id: 'zaras', fajta: 'zaras', perc: 2, cim: 'Eredmény', mit: 'Az osztály fejlődése és a kilépőkérdés.' },
];
export const OSSZPERC = FAZISOK.reduce((a, f) => a + f.perc, 0);
export const fazisIdx = (id) => FAZISOK.findIndex((f) => f.id === id);

// A tanár által választott körből a három kérdéskészlet azonosítói. Ha nincs elég évszám, a második menet is Korpörgető.
export function osszeallit(items, kever, evOk) {
  const volt = new Set(); const vesz = (l, n) => { const ki = []; for (const i of kever(l)) { const k = elemKulcs(i); if (ki.length < n && !volt.has(k)) { volt.add(k); ki.push(i); } } return ki; };
  const ev = items.filter((i) => i.c === 'évszám' && evOk(i)); const nem = items.filter((i) => i.c !== 'évszám' && String(i.x || '').length > 40);
  const cs = ['fogalom', 'személy', 'topográfia'].map((c) => nem.filter((i) => i.c === c)).filter((l) => l.length);
  const elso = []; for (let k = 0; elso.length < 6 && k < 12; k++) elso.push(...vesz(cs[k % cs.length] || [], 1)); elso.push(...vesz(ev, 2)); elso.push(...vesz(nem, 8 - elso.length));
  const idoEv = vesz(ev, 9); const ido = idoEv.length >= 6 ? idoEv : vesz(items.filter((i) => i.c !== 'évszám'), 8); const alarc = vesz(nem, 5);
  return { szettek: { elso, ido, alarc }, idoJatek: idoEv.length >= 6 ? 'idoutazo' : 'porgeto', jo: elso.length >= 6 && ido.length >= 6 && alarc.length >= 4 };
}
export const jatekA = (f, beall) => (f.id === 'ido' ? beall.idoJatek : f.jatek);
export const cimA = (f, beall) => (f.id === 'ido' && beall.idoJatek !== 'idoutazo' ? '2. menet: Korpörgető' : f.cim);
// osztályátlag egy szakaszra (0–1), és a fejlődés az első és a záró menet között csak azokkal, akik mindkettőt beküldték
export function atlag(menetek, f, csak = null) { const l = menetek.filter((m) => m.f === f && m.ossz && (!csak || csak.has(m.d))); return l.length ? l.reduce((a, m) => a + m.jo / m.ossz, 0) / l.length : null; }
export function fejlodes(menetek) {
  const a = fazisIdx('felmero'); const b = fazisIdx('zaro'); const A = new Map(menetek.filter((m) => m.f === a && m.ossz).map((m) => [m.d, m.jo / m.ossz])); const B = new Map(menetek.filter((m) => m.f === b && m.ossz).map((m) => [m.d, m.jo / m.ossz]));
  const mind = new Set([...A.keys()].filter((d) => B.has(d)));
  return { n: mind.size, elotte: atlag(menetek, a, mind), utana: atlag(menetek, b, mind), javult: [...mind].filter((d) => B.get(d) > A.get(d)).length, l: [...mind].map((d) => ({ d, k: B.get(d) - A.get(d) })).sort((x, y) => y.k - x.k) };
}
