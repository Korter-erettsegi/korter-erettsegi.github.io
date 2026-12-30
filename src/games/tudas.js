// Tudáspont és hibanapló: mit tudott és mit rontott el a játékos. Tiszta függvények + helyi tárhely.
// A pont a helyes tudásért, a kijavított hibáért, a pontosságért és a javulásért jár. A gyorsaság és a szerencse nem számít.
export const PONT = { jo: 10, javitas: 10, pontos: 20, javulas: 10 };
export const PONTOS_ARANY = 0.8; export const PONTOS_MIN = 5;
const KULCS = (ki) => `tf-tudas-v1:${ki || 'vendeg'}`;
const ures = () => ({ q: {}, menet: {}, pont: 0 });
export const ma = () => new Date().toLocaleDateString('sv-SE');

export function betolt(ki) { try { const s = JSON.parse(localStorage.getItem(KULCS(ki)) || 'null'); return s?.q ? { ...ures(), ...s } : ures(); } catch { return ures(); } }
export function ment(ki, s) {
  // a tárhely nem nőhet a végtelenségig: a legfrissebb 100 hiba és 900 jó válasz marad meg
  const l = Object.entries(s.q).sort((a, b) => b[1].d - a[1].d);
  const q = Object.fromEntries([...l.filter(([, x]) => !x.r).slice(0, 100), ...l.filter(([, x]) => x.r).slice(0, 900)]);
  try { localStorage.setItem(KULCS(ki), JSON.stringify({ ...s, q })); } catch { /* nincs tárhely */ }
}

// ugyanaz a fogalom a leckéből és a lexikonból egy kérdésnek számít
export const elemKulcs = (i) => `${i.c}:${String(i.t).toLowerCase()}${i.c === 'évszám' ? `:${String(i.e || i.x || '').slice(0, 24).toLowerCase()}` : ''}`;
const elem = (i) => ({ id: i.id, c: i.c, t: i.t, x: i.x, ...(i.e ? { e: i.e } : {}), ...(i.tk ? { tk: i.tk } : {}), ...(i.tm ? { tm: i.tm } : {}), ...(i.s ? { s: i.s } : {}), ...(i.l ? { l: i.l } : {}) });
export const leiras = (i) => `${i.t}${i.e ? ` – ${i.e}` : ''}: ${i.x}`;

// naplóbejegyzés egy feleletválasztós kérdésből (makeQuestion) vagy egy elemből
export const kerdesBej = (q, adott) => ({ k: elemKulcs(q.item), ask: q.ask, kerdes: q.prompt, jo: q.correct, adott, opts: q.options, miert: leiras(q.item), item: elem(q.item) });
export const elemBej = (item, ask, kerdes, adott) => ({ k: elemKulcs(item), ask, kerdes, jo: item.t, adott, miert: leiras(item), item: elem(item) });
export const szovegBej = (jatek, kerdes, opts, jo, adott, miert) => ({ k: `${jatek}:${kerdes}`.slice(0, 160), kerdes, opts, jo, adott, miert });
export const feladatBej = (jatek, task, miert, cim) => ({ k: `${jatek}:${task.prompt}`.slice(0, 160), kerdes: task.prompt, ask: cim, task, miert });
export const gyakorolhato = (b) => Boolean(b && (b.item || (b.opts?.length > 1 && b.opts.includes(b.jo)) || b.task));

// Egy válasz a naplóba. javitott: korábban elrontotta, most tudja (egy kérdésért naponta egyszer jár, így szándékos hibázással nem gyűjthető)
export function jegyez(s, ok, bej, nap = ma(), most = Date.now()) {
  const regi = s.q[bej.k]; const javitott = Boolean(ok && regi && !regi.r && regi.j !== nap);
  const uj = { r: ok ? 1 : 0, n: (regi?.n || 0) + 1, d: most, ...(javitott ? { j: nap } : regi?.j ? { j: regi.j } : {}) };
  if (!ok) uj.b = { ...bej, k: undefined };
  return { s: { ...s, q: { ...s.q, [bej.k]: uj } }, javitott };
}
export const hibak = (s) => Object.entries(s.q).filter(([, x]) => !x.r && x.b).sort((a, b) => b[1].d - a[1].d).map(([k, x]) => ({ ...x.b, k }));

// A menet elszámolása soronként, hogy látszódjon, miért jár a pont. elozo: az előző menet pontossága ebben a játékban (0–1)
export function elszamol(log, elozo = null) {
  const jo = log.filter((x) => x.ok).length; const jav = log.filter((x) => x.javitott).length; const n = log.length; const arany = n ? jo / n : 0;
  const sorok = [];
  if (jo) sorok.push({ cim: 'Helyes válasz', db: jo, pont: jo * PONT.jo, miert: `${jo} × ${PONT.jo} pont` });
  if (jav) sorok.push({ cim: 'Kijavított hiba', db: jav, pont: jav * PONT.javitas, miert: 'korábban elrontottad, most tudtad' });
  if (n >= PONTOS_MIN && arany >= PONTOS_ARANY) sorok.push({ cim: 'Pontos menet', db: 1, pont: PONT.pontos, miert: `${Math.round(arany * 100)}% helyes, legalább 80% kell hozzá` });
  if (elozo != null && n >= PONTOS_MIN && arany - elozo >= 0.1) sorok.push({ cim: 'Javulás', db: 1, pont: PONT.javulas, miert: `legutóbb ${Math.round(elozo * 100)}%, most ${Math.round(arany * 100)}%` });
  return { sorok, pont: sorok.reduce((a, x) => a + x.pont, 0), jo, n, arany };
}
export function lezar(s, jatek, log) {
  const elozo = s.menet[jatek]?.a ?? null; const e = elszamol(log, elozo);
  return { e: { ...e, elozo, osszes: s.pont + e.pont }, s: { ...s, pont: s.pont + e.pont, menet: { ...s.menet, [jatek]: e.n >= PONTOS_MIN ? { a: e.arany, n: (s.menet[jatek]?.n || 0) + 1 } : s.menet[jatek] || undefined } } };
}

// A menet utáni célzott ismétlés pontja: a tudáspont nő, a játék pontossági mutatója nem változik (az a rendes menetből számít)
export function jovair(s, log) {
  const jo = log.filter((x) => x.ok).length; const jav = log.filter((x) => x.javitott).length; const pont = jo * PONT.jo + jav * PONT.javitas;
  return { s: { ...s, pont: s.pont + pont }, pont };
}
// névelő szám elé: a 4, az 5, az 51
export const nevelo = (n) => (/^(5|1$|1\d{3}$)/.test(String(n)) ? 'az' : 'a');

// Gyors menet kérdései: legfeljebb két korábban elrontott, utána új, végül már tudott elem. A sorrend kevert.
export function sorsol(items, n, s, kever) {
  const all = kever(items); const st = (i) => s.q[elemKulcs(i)];
  const rossz = all.filter((i) => st(i) && !st(i).r).slice(0, 2);
  const uj = all.filter((i) => !st(i)); const tud = all.filter((i) => st(i)?.r); const tobbi = all.filter((i) => st(i) && !st(i).r).slice(2);
  // kategóriánként felváltva, hogy a menet vegyes legyen
  const sor = []; const cs = new Map(); for (const i of uj) cs.set(i.c, [...(cs.get(i.c) || []), i]);
  while ([...cs.values()].some((l) => l.length)) for (const l of cs.values()) if (l.length) sor.push(l.shift());
  return kever([...rossz, ...sor, ...tobbi, ...tud].slice(0, n));
}
