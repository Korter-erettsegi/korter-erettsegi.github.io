// Várfoglaló: a hadjárat szabályai. Tiszta függvények, felület és véletlen dobás nélkül: a csatát mindig a kérdésre adott válasz dönti el.
// S = { jat: [{nev, jel, szin, tip: 'en'|'ember'|'gep', lv}], t: {terület: [tulajdonos vagy -1, helyőrség]}, var: {terület: kié eredetileg a fővár}, kor, korok }
export const HAZAK = [['Sólymok', '🦅', '#b5382f'], ['Farkasok', '🐺', '#2f62a8'], ['Medvék', '🐻', '#2f7d4f'], ['Oroszlánok', '🦁', '#b87908'], ['Szarvasok', '🦌', '#7a4a9c'], ['Hiúzok', '🐱', '#0f7c86'], ['Vadkanok', '🐗', '#7d5130'], ['Rókák', '🦊', '#b83f74']];
export const KEZDO_VAR = 4; export const ELSOPRO = 0.6;
const idk = (M) => M.tiles.map((x) => x.id); const T = (M) => (M._t ||= Object.fromEntries(M.tiles.map((x) => [x.id, x])));
export const terulet = (M, id) => T(M)[id];
export function tavok(M, id) { const d = { [id]: 0 }; const q = [id]; while (q.length) { const a = q.shift(); for (const b of T(M)[a].nb) if (d[b] == null) { d[b] = d[a] + 1; q.push(b); } } return d; }
// a fővárak egymástól a lehető legmesszebb kerülnek
export function fovarak(M, n, rnd = Math.random) {
  const jo = M.tiles.filter((x) => x.nb.length >= 2).map((x) => x.id); const ki = [jo[Math.floor(rnd() * jo.length)]];
  while (ki.length < n) { const d = ki.map((v) => tavok(M, v)); const l = jo.filter((x) => !ki.includes(x)).map((x) => [Math.min(...d.map((y) => y[x])), rnd(), x]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); ki.push(l[0][2]); }
  return ki;
}
export function ujJatek(M, jat, korok, rnd = Math.random) {
  const v = fovarak(M, jat.length, rnd); const t = Object.fromEntries(idk(M).map((id) => [id, [-1, 1]])); const varak = {};
  v.forEach((id, p) => { t[id] = [p, KEZDO_VAR]; varak[id] = p; }); return { jat, t, var: varak, kor: 1, korok };
}
export const ove = (S, p) => Object.keys(S.t).filter((id) => S.t[id][0] === p);
export const el = (S, p) => ove(S, p).length > 0;
export const regiok = (M, S, p) => Object.entries(M.zones).filter(([z]) => M.tiles.every((x) => x.z !== z || S.t[x.id][0] === p)).map(([z]) => z);
export const utanpotlas = (M, S, p) => (el(S, p) ? 2 + Math.floor(ove(S, p).length / 4) + regiok(M, S, p).reduce((a, z) => a + M.zones[z].bonus, 0) : 0);
export const hatar = (M, S, p) => ove(S, p).filter((id) => T(M)[id].nb.some((n) => S.t[n][0] !== p));
export const pont = (M, S, p) => ove(S, p).length * 10 + regiok(M, S, p).reduce((a, z) => a + M.zones[z].bonus * 10, 0) + Object.entries(S.var).filter(([id, q]) => q !== p && S.t[id][0] === p).length * 20;
export const rangsor = (M, S) => S.jat.map((j, p) => ({ p, ...j, pont: pont(M, S, p), db: ove(S, p).length })).sort((a, b) => b.pont - a.pont || b.db - a.db);
const vele = (S, m) => ({ ...S, t: { ...S.t, ...m } });
export const letesz = (S, id, n = 1) => vele(S, { [id]: [S.t[id][0], S.t[id][1] + n] });
// megtámadható területek: a legerősebb szomszédos helyőrségből indul a sereg, egy őr mindig otthon marad
export function celok(M, S, p) {
  const ki = [];
  for (const x of M.tiles) { if (S.t[x.id][0] === p) continue; const h = x.nb.filter((n) => S.t[n][0] === p && S.t[n][1] > 1).sort((a, b) => S.t[b][1] - S.t[a][1])[0]; if (h) { const A = S.t[h][1] - 1; const D = S.t[x.id][1]; ki.push({ id: x.id, honnan: h, A, D, foglal: A >= D }); } }
  return ki.sort((a, b) => Number(b.foglal) - Number(a.foglal) || a.D - b.D || b.A - a.A);
}
// egy ostrom. Jó válasz: elég sereggel elesik a vár, különben gyengül. Rossz válasz: a támadó elveszti a seregének felét.
export function ostrom(M, S, p, cel, jo) {
  const c = celok(M, S, p).find((x) => x.id === cel); if (!c) return { S, tort: null };
  const [q, D] = S.t[cel]; const h = S.t[c.honnan][1]; const a = { p, q, cel, honnan: c.honnan, A: c.A, D };
  if (!jo) { const v = Math.min(c.A, Math.max(1, Math.ceil(c.A / 2))); return { S: vele(S, { [c.honnan]: [p, h - v] }), tort: { ...a, mi: 'visszavert', veszt: v } }; }
  // játékos utolsó vára nem eshet el, csak megfogy: így senki nem esik ki a menet közepén
  if (c.A >= D && q >= 0 && S.jat[q].tip !== 'gep' && ove(S, q).length === 1) return { S: vele(S, { [cel]: [q, 1], [c.honnan]: [p, Math.max(1, h - 1)] }), tort: { ...a, mi: 'utolso' } };
  if (c.A >= D) { const m = Math.max(1, c.A - Math.floor(D / 2)); return { S: vele(S, { [c.honnan]: [p, 1], [cel]: [p, m] }), tort: { ...a, mi: 'foglalt', marad: m, fovar: S.var[cel] != null && S.var[cel] !== p } }; }
  return { S: vele(S, { [cel]: [q, D - c.A], [c.honnan]: [p, Math.max(1, h - 1)] }), tort: { ...a, mi: 'gyengult', marad: D - c.A } };
}
// a célpont értéke a gépnek és a javaslatnak: régió befejezése, fővár, gyenge és elérhető terület
export function ertek(M, S, p, c) {
  const z = T(M)[c.id].z; const reg = M.tiles.filter((x) => x.z === z); const enyem = reg.filter((x) => S.t[x.id][0] === p).length;
  return (c.foglal ? 10 : 0) + (enyem === reg.length - 1 ? 6 : enyem * 1.5) + (S.var[c.id] != null ? 4 : 0) + (c.A - c.D) + (S.t[c.id][0] >= 0 ? 1.5 : 0);
}
export function legjobb(M, S, p, rnd = Math.random) { return celok(M, S, p).map((c) => [ertek(M, S, p, c) + rnd(), c]).sort((a, b) => b[0] - a[0])[0]?.[1] || null; }
// automatikus elosztás: a sereg oda kerül, ahonnan a legjobb támadás indulhat, a második fele a legveszélyeztetettebb határra
export function eloszt(M, S, p, n, rnd = Math.random) {
  const H = hatar(M, S, p); if (!H.length) return S; let s = S;
  const jo = H.map((id) => { const e = T(M)[id].nb.filter((x) => S.t[x][0] !== p); return [Math.max(...e.map((x) => ertek(M, S, p, { id: x, A: S.t[id][1] + n - 1, D: S.t[x][1], foglal: S.t[id][1] + n - 1 >= S.t[x][1] }))) + S.t[id][1] * 0.6 + rnd() * 0.5, id]; }).sort((a, b) => b[0] - a[0])[0][1];
  const fenyeget = (id) => T(M)[id].nb.reduce((a, x) => a + (S.t[x][0] >= 0 && S.t[x][0] !== p ? S.t[x][1] : 0), 0) - s.t[id][1] * 1.5;
  for (let i = 0; i < n; i++) s = letesz(s, i < Math.ceil(n * 0.6) ? jo : [...H].sort((a, b) => fenyeget(b) - fenyeget(a))[0]);
  return s;
}
export function vege(M, S) {
  const elok = S.jat.map((_, p) => p).filter((p) => el(S, p)); if (elok.length <= 1) return 'egyedul';
  if (elok.some((p) => ove(S, p).length >= Math.ceil(M.tiles.length * ELSOPRO))) return 'elsopro';
  return S.kor > S.korok ? 'korok' : null;
}

// ---------- osztálymód: minden csapat egyszerre támad ----------
// valaszt: {csapat: célpont}, arany: {csapat: a helyes válaszok aránya, null ha senki nem válaszolt}. A jobban teljesítő csapat támad előbb.
// Az ostrom akkor sikerül, ha a csapat legalább fele tudta a választ, és játékos által védett várnál jobb az arány, mint a védőké.
export function kozosKor(M, S, valaszt, arany, rnd = Math.random) {
  let s = S; const hirek = []; const r = (p) => arany[p] ?? 0;
  const sor = S.jat.map((_, p) => p).filter((p) => el(S, p)).sort((a, b) => r(b) - r(a) || ove(S, a).length - ove(S, b).length);
  for (const p of sor) {
    const l = celok(M, s, p); if (!l.length) continue; const c = l.find((x) => x.id === valaszt[p]) || (valaszt[p] == null ? legjobb(M, s, p, rnd) : null);
    if (!c) { hirek.push({ p, cel: valaszt[p], mi: 'elmaradt' }); continue; } // amit megcéloztak, azt közben más foglalta el, vagy már a sajátjuk
    const q = s.t[c.id][0]; const jo = r(p) >= 0.5 && (q < 0 || r(p) > r(q)); const o = ostrom(M, s, p, c.id, jo); s = o.S; hirek.push({ ...o.tort, r: r(p), rq: q < 0 ? null : r(q), vedett: !jo && r(p) >= 0.5 });
  }
  for (const p of sor) if (el(s, p)) s = eloszt(M, s, p, utanpotlas(M, s, p), rnd);
  return { S: { ...s, kor: s.kor + 1 }, hirek };
}
