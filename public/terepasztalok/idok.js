// Történelmi határok, földtörténet, éghajlati és csapadékkép, adatfájlból rajzolt rétegek a terepasztalokhoz.
export const EVEK = ['bc3000', 'bc2000', 'bc1500', 'bc1000', 'bc700', 'bc500', 'bc400', 'bc323', 'bc200', 'bc100', 'bc1', '100', '200', '300', '400', '500', '600', '700', '800', '900', '1000', '1100', '1200', '1279', '1300', '1400', '1492', '1500', '1530', '1600', '1650', '1700', '1715', '1783', '1800', '1815', '1880', '1900', '1914', '1920', '1930', '1938', '1945', '1960', '1994', '2010'];
export const EV = EVEK.map((k) => (k.startsWith('bc') ? -k.slice(2) : +k));
export const evNev = (y) => (y < 0 ? `Kr. e. ${-y}` : `${y}`);
export const evIndex = (y) => { let i = 0; while (i < EV.length - 1 && EV[i + 1] <= y) i++; return i; };
// az adott határtérkép korszakába eső tételek: a térkép évétől a következő térkép évéig
export const korban = (i, a, z) => a < (EV[i + 1] ?? 2100) && z >= EV[i];

// ahol a határforrás a Kárpát-medencét tévesen vagy hiányosan rajzolja, ott ezt a térkép mellett jelezzük
const MEGJ = [[900, 900, 'A forrás itt még nem jelöli a honfoglalást: 895-től a magyarok szállták meg a Kárpát-medencét.'], [1100, 1500, 'Horvátország 1102-től perszonálunióban volt a Magyar Királysággal, a forrás ezt nem jelöli.'], [1530, 1530, 'A forrás leegyszerűsít: 1526 után két királya volt az országnak, Budát 1541-ben foglalta el a török.'], [1600, 1650, 'A forrás leegyszerűsít: az ország ekkor három részre szakadt, a Magyar Királyságra, a török hódoltságra és az Erdélyi Fejedelemségre. A pontos határokat a történelmi atlasz lenti térképei mutatják.'], [1700, 1700, 'A karlócai béke (1699) után a Temesköz még az Oszmán Birodalomé maradt.'], [1783, 1800, 'A forrás tévesen az Oszmán Birodalomhoz színezi Erdélyt: ekkor a Habsburg Birodalom része volt.']];
export const megj = (y) => MEGJ.find((m) => y >= m[0] && y <= m[1])?.[2] || '';

const jsn = (u) => fetch(u).then((r) => { if (!r.ok) throw Error(u); return r.json(); });
const mem = new Map(), egyszer = (k, f) => { if (!mem.has(k)) mem.set(k, f().catch((e) => { mem.delete(k); throw e; })); return mem.get(k); };
const SZ = ['#e3a587', '#b7cc85', '#e8d083', '#94c2c0', '#d69fae', '#b6a8d6', '#a3c6a2', '#e2b56a', '#9fb6dc', '#cfa98a', '#c7d6a0', '#d78f7e'];
export const szin = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return SZ[h % SZ.length]; };
// TopoJSON -> [{n, en, g, sz, c, t}] csak a térképre eső területek
export function topo(t, box, nevek) {
  const { scale: [kx, ky], translate: [tx, ty] } = t.transform, iv = t.arcs.map((a) => { let x = 0, y = 0; return a.map((p) => [(x += p[0]) * kx + tx, (y += p[1]) * ky + ty]); });
  const gy = (l) => { const o = []; for (const i of l) { const a = i < 0 ? [...iv[~i]].reverse() : iv[i]; o.push(...(o.length ? a.slice(1) : a)); } return o; }, [W, S, E, N] = box, m = new Map();
  for (const g of Object.values(t.objects)[0].geometries) {
    if (!g.arcs) continue; const pol = (g.type === 'Polygon' ? [g.arcs] : g.arcs).map((p) => p.map(gy)).filter(([k]) => k.some(([x, y]) => x > W && x < E && y > S && y < N) || (Math.min(...k.map((q) => q[0])) < W && Math.max(...k.map((q) => q[0])) > E)); if (!pol.length) continue;
    const en = (g.properties?.NAME || '').trim(), n = nevek[en] || '', k = en || Math.random(); const o = m.get(k) || { en, n, g: [], sz: en ? szin((g.properties.SUBJECTO || en).trim()) : '#aab2ae' }; o.g.push(...pol); m.set(k, o);
  }
  // felirat helye: a legnagyobb darab térképre eső részének súlypontja
  for (const o of m.values()) { let t0 = 0; for (const [k] of o.g) { const v = vag(k, box); if (v.length < 3) continue; let a = 0, x = 0, y = 0; v.forEach((p, i) => { const q = v[(i + 1) % v.length], f = p[0] * q[1] - q[0] * p[1]; a += f; x += (p[0] + q[0]) * f; y += (p[1] + q[1]) * f; }); if (Math.abs(a) > t0) { t0 = Math.abs(a); o.c = [x / 3 / a, y / 3 / a]; } } o.t = t0; }
  return [...m.values()].filter((o) => o.c);
}
function vag(g, [W, S, E, N]) { let l = g; for (const [k, h, j] of [[0, W, 1], [0, E, -1], [1, S, 1], [1, N, -1]]) { const o = []; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], x = (a[k] - h) * j >= 0, y = (b[k] - h) * j >= 0; if (x) o.push(a); if (x !== y) { const t = (h - a[k]) / (b[k] - a[k]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } l = o; } return l; }
export const tortAdat = () => egyszer('tort', () => jsn('data/tortenelem.json'));
export const hatarok = (i, box) => egyszer(`h${i}`, async () => topo(await jsn(`../data/hatarok/b_${EVEK[i]}.json`), box, (await tortAdat()).nevek));
// egy határtérkép államainak neve, a területek felépítése nélkül (gyors keresés több időpontban)
export const nevei = (i) => egyszer(`n${i}`, async () => new Set(Object.values((await jsn(`../data/hatarok/b_${EVEK[i]}.json`)).objects)[0].geometries.filter((g) => g.arcs).map((g) => (g.properties?.NAME || '').trim())));
export const foldAdat = () => egyszer('fold', () => jsn('data/foldtort.json'));
const kepBe = (u) => new Promise((ok, er) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => er(Error(u)); i.src = u; });
export const foldKep = (k) => egyszer(`f${k}`, () => kepBe(`../foldtortenet/tex/${k === 'd000' ? 'd000hi' : k}.webp`));
export const foldHu = (k) => egyszer(`u${k}`, () => jsn(`../foldtortenet/ov/${k}.json`).then((o) => o.hu || null, () => null));

/* ---- éghajlat: Köppen-típusok a tankönyv öveihez rendelve ---- */
export const OVEK = [
  ['Egyenlítői öv', '#1f7a4d', [1, 2], 'Egész évben meleg és csapadékos (trópusi esőerdő), a monszunos peremeken rövid száraz évszakkal.'], ['Átmeneti öv, szavanna', '#9ccb5a', [3, 4], 'Nyáron esős, télen száraz.'],
  ['Térítői öv: forró sivatag', '#f2c14e', [7], 'Leszálló, száraz levegő, nagy napi hőingás.'], ['Félsivatag, forró sztyepp', '#f7dd98', [5], 'Kevés, szeszélyes csapadék, a sivatagok peremén.'],
  ['Mediterrán terület', '#e58b4a', [12, 13, 14], 'Száraz, forró nyár, enyhe, esős tél.'], ['Meleg mérsékelt, nedves', '#c9705e', [9, 15, 16, 17], 'A kontinensek keleti oldalán, sok nyári esővel, monszunhatással.'],
  ['Óceáni terület', '#4fa7a0', [10, 11], 'Hűvös nyár, enyhe tél, egyenletes csapadék. A Köppen-féle beosztásban Magyarország egy része is ide kerül.'], ['Száraz mérsékelt: füves puszta, sivatag', '#d8b27c', [6, 8], 'A tengerektől távol, forró nyár, hideg tél.'],
  ['Szárazföldi terület', '#7fb2dd', [18, 19, 22, 23, 26, 27], 'Meleg nyár, hideg tél.'], ['Hideg mérsékelt öv: tajga', '#3f6fae', [20, 21, 24, 25, 28, 29], 'Rövid, hűvös nyár, hosszú, zord tél, fenyőerdők.'], ['Sarkköri öv: tundra, magashegység', '#b9aed0', [31], 'A legmelegebb hónap is 10 °C alatt marad. Magashegységekben is megjelenik.'], ['Sarkvidéki öv: állandó fagy', '#f3f7fb', [30], 'Minden hónap fagypont alatti.']];
const CSAP = [[0, '#f6e3b4', '100 mm alatt'], [100, '#ecd08c', '100–250'], [250, '#c9d98c', '250–500'], [500, '#8cc98f', '500–1000'], [1000, '#4aa9b0', '1000–2000'], [2000, '#2c6fb0', '2000–3000'], [3000, '#3c3b8f', '3000 mm fölött']];
export const csapJel = CSAP.map(([, s, n]) => [s, n]);
const RGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
async function racs(u, f) { const im = await kepBe(u), c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { const s = f(d.data, i); d.data[i] = s[0]; d.data[i + 1] = s[1]; d.data[i + 2] = s[2]; d.data[i + 3] = s[3] ?? 255; } g.putImageData(d, 0, 0); return c; }
export const koppenKep = () => egyszer('koppen', () => { const t = []; for (const [, s, k] of OVEK) for (const i of k) t[i] = RGB(s); return racs('../geoflow/data/fields/koppen.png', (d, i) => t[d[i]] || [0, 0, 0, 0]); });
export const csapKep = () => egyszer('csap', async () => { const m = (await jsn('../geoflow/data/manifest.json')).datasets.gpcp.year, k = (m.max - m.min) / 65535, sz = CSAP.map((x) => [x[0], RGB(x[1])]); return racs(`../geoflow/data/${m.file}`, (d, i) => { const v = m.min + (d[i] * 256 + d[i + 1]) * k; let j = sz.length - 1; while (j && v < sz[j][0]) j--; return sz[j][1]; }); });

/* ---- adatfájlból rajzolt rétegek ---- */
const FAJL = { lemez: 'plates', vulkan: 'volcanoes', hajo: 'lanes_main' };
export const kulso = (f) => egyszer(`k${f}`, () => jsn(`../geoflow/data/vector/${FAJL[f]}.json`));
const LSZ = { OSR: '#ff5a4a', CRB: '#ff5a4a', OTF: '#ffd65c', CTF: '#ffd65c', SUB: '#5ab4ff', OCB: '#5ab4ff', CCB: '#5ab4ff' };
export function kulsoRajz(f, d, c, px, py, e) {
  if (f === 'lemez') for (const [w, sz] of [[6.5, '#0c1d26'], [3.4, 0]]) for (const t of [...new Set(Object.values(LSZ))]) { c.beginPath(); for (const s of d) if (LSZ[s[0]] === t && Math.abs(s[1] - s[3]) < 90) { c.moveTo(px(s[1]), py(s[2])); c.lineTo(px(s[3]), py(s[4])); } c.lineWidth = w * e; c.strokeStyle = sz || t; c.stroke(); }
  else if (f === 'vulkan') { c.beginPath(); for (const v of d) { const x = px(v[1]), y = py(v[2]), r = 4.6 * e; c.moveTo(x, y - r); c.lineTo(x + r, y + r * .8); c.lineTo(x - r, y + r * .8); c.closePath(); } c.fillStyle = '#e2483d'; c.fill(); c.lineWidth = .9 * e; c.strokeStyle = '#2a0a08'; c.stroke(); }
  else for (const [k, l] of d) { c.beginPath(); let u = null; for (let i = 0; i < l.length; i += 2) { u !== null && Math.abs(l[i] - u) < 90 ? c.lineTo(px(l[i]), py(l[i + 1])) : c.moveTo(px(l[i]), py(l[i + 1])); u = l[i]; } c.lineWidth = Math.max(1, Math.min(6, k / 7)) * e; c.strokeStyle = 'rgba(79,192,216,.85)'; c.stroke(); }
}
