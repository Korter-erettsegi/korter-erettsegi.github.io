// Az animált térképek összeállítása a Történelmi atlasz témáiból: a területek, útvonalak és helyek egy helyen, a tortlapok.js-ben vannak,
// a film lépései csak hivatkoznak rájuk. Egy lépés: { t: téma, ev: a határtérkép és a szakasz éve, d: dátum, c: cím, x: szöveg, ny: [útvonalnevek], p: [helynevek], kam: kivágat }.
// Az útvonal neve után „#2” az azonos nevűek közül a másodikat jelenti, a név magában mindet. Saját elem tömbként adható meg: ny: [oldal, név, 'út'], p: [hely, fajta, dátum, szöveg].
// ter: egy másik téma azonosítója vagy saját lista [[rajz, rész, név, szín]], ha a lépés korábbi vagy későbbi állapotot mutat, mint a téma.
import { HELY, TEMAK, szakasz } from './tortlapok.js';
// a sötét oldalszínek a film sötét hátterén nem látszanának
const VIL = { '#1d2b36': '#4f86e8', '#15181c': '#4f86e8', '#2b2b33': '#d5dbe2' };
export const pontok = (l) => l.split(', ').map((h) => HELY[h] || h.split(' ').map(Number));
const valaszt = (l, nevek, nev, hol) => nevek.flatMap((n) => { if (Array.isArray(n)) return [n]; const [m, i] = n.split('#'), jo = l.filter((x) => nev(x) === m); const ki = i ? jo.slice(i - 1, i) : jo; if (!ki.length) throw Error(`${hol}: nincs ilyen: ${n}`); return ki; });

export function filmbol(F) {
  const oldal = {}; for (const k in F.sajat) oldal[k] = F.sajat[k];
  const lepes = F.lepes.map((s) => {
    const t = { ...TEMAK.find((q) => q.id === s.t) }; if (t.sz) szakasz(t, s.ev); const hol = `${F.cim}, ${s.c}`, old = (k) => { if (F.sajat?.[k]) return k; const o = t.old[k]; if (!o) throw Error(`${hol}: nincs oldal: ${k}`); oldal[`${t.id}.${k}`] ??= [VIL[o[0]] || o[0], o[1]]; return `${t.id}.${k}`; };
    const ny = valaszt(t.nyil, s.ny || [], (x) => x[1], hol), koz = ny.length > 4 ? 1.3 : 1.9, volt = new Set();
    const nyil = ny.map(([o, n, l], i) => { const k = volt.has(n) ? '' : n; volt.add(n); return { o: old(o), n: k, l: pontok(l), a: .4 + i * koz, b: 3.4 + i * koz }; });
    const p0 = valaszt(t.pont, s.p || [], (x) => x[0], hol), veg = nyil.length ? nyil[nyil.length - 1].b : 1 + p0.length * .9;
    const pont = p0.map(([h, f, d, x], i) => {
      const c = HELY[h]; if (!c) throw Error(`${hol}: nincs ilyen hely: ${h}`); let mikor = .6 + (i + 1) * (veg - .6) / (p0.length + 1);
      // ha egy nyíl érinti a helyet, akkor jelenik meg, amikor a nyíl odaér
      for (const n of nyil) { const j = n.l.findIndex((q) => Math.hypot(q[0] - c[0], q[1] - c[1]) < .15); if (j >= 0) { mikor = n.a + (n.b - n.a) * (.15 + .8 * j / (n.l.length - 1)); break; } }
      return [h, c, f === 'ostrom' ? 'csata' : f, x, Math.round(mikor * 10) / 10, d];
    });
    return { d: s.d, c: s.c, x: s.x, kam: s.kam || t.kam, ev: s.ev ?? t.be, all: s.all || t.all || [], kg: (typeof s.ter === 'string' ? TEMAK.find((q) => q.id === s.ter).ter : s.ter || t.ter || []), nyil, pont, jel: [...new Set(nyil.map((n) => n.o))] };
  });
  return { ...F, oldal, lepes, tobb: [] };
}

// a terület belsejében a határtól legtávolabbi pont: ide kerül a neve
const bel = new Map();
export function belso(k, g, benn) {
  if (bel.has(k)) return bel.get(k); const ter = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)), p = g.reduce((a, q) => (ter(q[0]) > ter(a[0]) ? q : a), g[0]), x = p[0].map((q) => q[0]), y = p[0].map((q) => q[1]), a = Math.min(...x), b = Math.max(...x), d = Math.min(...y), e = Math.max(...y); let jo = p[0][0], m0 = -1;
  for (let i = 1; i < 20; i++) for (let j = 1; j < 20; j++) { const q = [a + (b - a) * i / 20, d + (e - d) * j / 20]; if (!benn([p], q)) continue; let m = 1e9; for (const r of p) for (const v of r) m = Math.min(m, ((v[0] - q[0]) * .5) ** 2 + (v[1] - q[1]) ** 2); if (m > m0) { m0 = m; jo = q; } }
  bel.set(k, jo); return jo;
}
