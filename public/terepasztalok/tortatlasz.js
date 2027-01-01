// Digitális történelmi atlasz: területválasztó, idővonal, atlasztémák, államnézet. Az app.js térképmotorján fut (ctx).
import { EV, EVEK, evIndex, evNev, hatarok, megj, nevei, szin, tortAdat } from './idok.js';
import { HELY, TEMAK, FAJTA } from './tortlapok.js';
const u = (cim, adat, tobb) => ({ cim: 'Történelmi atlasz', alcim: cim, ter: cim, adat, fokusz: [], egy: '', szur: {}, orak: [], mut: [], feladat: [], cs: {}, r: {}, atlasz: 1, ...tobb });
export const TORTASZTAL = { karpat: u('Kárpát-medence', 'szomszedok', { nez: [13.4, 43.8, 27.2, 50] }), teuropa: u('Európa', 'teuropa', { nez: [-12, 32, 44, 62] }), tvilag: u('Világ', 'vilag', { vilag: 1 }), tazsia: u('Ázsia', 'tazsia', { nez: [30, -4, 146, 56] }), tkelet: u('Közel-Kelet', 'arab', { nez: [25, 13, 63, 42] }), tafrika: u('Afrika', 'afrika', { nez: [-19, -35, 53, 37] }), tamerika: u('Amerika', 'tamerika', { nez: [-130, -50, -34, 60] }) };
// [kezdet, vég, név, szín]
const KOR = [[-3000, 476, 'Ókor', '#3aa884'], [476, 1492, 'Középkor', '#d59a2c'], [1492, 1789, 'Kora újkor', '#4b87d6'], [1789, 1914, 'Újkor', '#8d6be0'], [1914, 1945, '1914–45', '#d8556c'], [1945, 2020, 'Jelenkor', '#b0506e']];
// az idővonal léptéke: a követelményben sűrűbb korok nagyobb helyet kapnak
const LEP = [[-3000, 0], [-1000, .07], [0, .18], [1000, .33], [1500, .49], [1800, .7], [1900, .82], [1950, .93], [2020, 1]];
const at = (x, a, b) => { let i = 1; while (i < LEP.length - 1 && x > LEP[i][a]) i++; const p = LEP[i - 1], q = LEP[i]; return p[b] + (x - p[a]) / (q[a] - p[a]) * (q[b] - p[b]); };
export const evHely = (y) => at(y, 0, 1), helyEv = (x) => Math.round(at(x, 1, 0));
// a Kárpát-medence pontosabb felosztása ott, ahol a világtérkép határforrása elnagyolt: [mettől, meddig, [[kulcs, rész, név, azonosító]], megjegyzés]
const H = 'Hungary', O = 'Ottoman Empire', T = 'Transylvania';
const erd = ['30a', 'ERD', 'Erdélyi Fejedelemség', T];
export const KARPAT = [
  [1527, 1540, [['28a', 'F', 'Magyar Királyság (I. Ferdinánd)', H], ['28a', 'S', 'Magyar Királyság (Szapolyai János)', T], ['28a', 'O', 'Oszmán Birodalom', O]], 'Két király uralkodott, az országrészek határa csak közelítő.'],
  [1541, 1551, [['1541', 'K', 'Magyar Királyság', H], ['1541', 'E', 'Keleti Magyar Királyság', T], ['1541', 'O', 'Oszmán Birodalom', O]], 'Buda 1541-es eleste után három részre szakadt az ország.'],
  [1552, 1590, [['28b', 'K', 'Magyar Királyság', H], ['28b', 'O', 'Oszmán Birodalom', O], ['28b', 'E', 'Erdély', T]], 'Erdély 1570 után fejedelemség.'],
  [1591, 1604, [['30a', 'K', 'Magyar Királyság', H], ['30a', 'O', 'Oszmán Birodalom', O], erd], 'Az 1590-es állapot. A tizenöt éves háború (1591–1606) alatt a határ többször változott.'],
  [1605, 1606, [['1606', 'K', 'Magyar Királyság', H], ['1606', 'O', 'Oszmán Birodalom', O], ['1606', 'E', 'Erdélyi Fejedelemség (Bocskai István)', T]], 'Bocskai István felkelése idején.'],
  [1607, 1663, [['30a', 'K', 'Magyar Királyság', H], ['30a', 'O', 'Oszmán Birodalom', O], erd], 'Közelítő: Bethlen Gábor és I. Rákóczi György idején hét felső-magyarországi megye is Erdélyhez tartozott, 1660-ban pedig Várad török kézre került.'],
  [1664, 1681, [['36a', 'KT', 'Magyar Királyság', H], ['36a', 'O', 'Oszmán Birodalom', O], ['36a', 'E', 'Erdélyi Fejedelemség', T]], ''],
  [1682, 1685, [['36a', 'K', 'Magyar Királyság', H], ['36a', 'T', 'Thököly Imre fejedelemsége', 'Thokoly'], ['36a', 'O', 'Oszmán Birodalom', O], ['36a', 'E', 'Erdélyi Fejedelemség', T]], ''],
  [1686, 1698, [['36a', 'KT', 'Magyar Királyság', H], ['36a', 'O', 'Oszmán Birodalom (felszabadító háború)', O], ['36a', 'E', 'Erdélyi Fejedelemség', T]], 'Az 1682-es határ látszik. A hódoltságot ezekben az években foglalták vissza.'],
  [1699, 1717, [['1699', 'H', 'Magyar Királyság (Habsburg-uralom)', H], ['1699', 'E', 'Erdélyi Fejedelemség (Habsburg-uralom)', T], ['1699', 'T', 'Oszmán Birodalom', O]], 'A karlócai béke után. A Temesköz 1718-ban szabadult fel.'],
  [1718, 1867, [['1718', 'H', 'Magyar Királyság (Habsburg Birodalom)', H], ['1718', 'E', 'Erdély (Habsburg Birodalom)', T]], 'Erdélyt külön kormányozták, 1848-ban mondták ki az uniót.'],
  [1868, 1918, [['ker', 'k', 'Magyar Királyság (Osztrák–Magyar Monarchia)', H]], 'Horvátország a magyar korona országa volt, belső önkormányzattal.'] ];
const KSZ = { [H]: '#ecd07a', [T]: '#c3aee6', [O]: '#9fce98', Thokoly: '#d6dbe3', Romania: '#d69fae' }, MAGY = /^(Kingdom of )?(Imperial )?Hungary$|^Magyars$/;
// ugyanaz az állam a forrás különböző évjárataiban más-más néven szerepel
const M_ = 'Austria Hungary', nrm = (e) => (MAGY.test(e) ? H : /^Ottoman/.test(e) ? O : /^Austr.*Hungar/.test(e) ? M_ : e);
// a helylistának azok az elemei, amelyek államok vagy tájak: ezeket a térkép maga mutatja, a listában csak tág korszak tartozik hozzájuk
const NEMHELY = /pannónia|birodalom|királyság|fejedelemség|köztársaság|ország$|császárság|monarchia|állam|országok|tartományok|hálózat|határőrvidék|hódoltság|britannia|anglia|ausztria|románia|szerbia|szlovákia|csehszlovákia|jugoszlávia|szovjetunió|ukrajna|lengyel|japán|kína$|india|kuba|vietnam|korea|sztán$|brazília|dél-afrika|közel-kelet|balkán|szibéria|itália|hispania|gallia|erdély$|partium|felvidék|délvidék|kárpát|burgenland|moldva|havasalföld|bosznia|koszovó|tajvan/i;
const NEPEK = /nép|törzs|kultúr|vadász|gyűjtöget|nomád|pásztor/i;
export const karpatIdo = (y) => KARPAT.find((k) => y >= k[0] && y <= k[1]);
export const ablak = (y) => (y < 500 ? 60 : y < 1500 ? 25 : y < 1800 ? 8 : 4);
export const evBe = (s) => { const t = String(s).trim().toLowerCase(), m = /(\d{1,4})/.exec(t); if (!m) return null; const v = +m[1] * (/^-|e\./.test(t) ? -1 : 1); return v === 0 || v < -3000 || v > 2020 ? null : v; };

export function atlasz(c) {
  const { A, ID, D, st, $, esc, ut, von, sima, sulypont, nyil, benn, jobb, TEL, num } = c, s = { y: 1590, t: null, kov: null, be: { esem: 1, hely: c.A.vilag ? 0 : 1, nev: 1, kit: 1 }, fut: 0, ora: 0, al: null, jegy: 0 }; let KG, TA, AB = null, alap = [], lista = [], jelkulcs = '';
  const [W, S, E, N] = D.box, bent = (p) => p[0] > W && p[0] < E && p[1] > S && p[1] < N, ker = () => KG.ker.k, tema = () => s.t, karp = ID === 'karpat';
  const pol = (o) => { let a = 0; for (const p of o.g) { const r = p[0], R = 6371; let q = 0; for (let i = 0; i < r.length; i++) { const x = r[i], z = r[(i + 1) % r.length]; q += (z[0] - x[0]) * Math.PI / 180 * (2 + Math.sin(x[1] * Math.PI / 180) + Math.sin(z[1] * Math.PI / 180)); } a += Math.abs(q * R * R / 2); } return a; };
  // a világtérképen a részletes felosztás nem látszana, az 1868 utáni Európa-térképen pedig a Monarchia egyben marad
  const kpIdo = () => { const k = !A.vilag && bent([19, 47]) ? karpatIdo(s.y) : null; return k && k[0] === 1868 && !karp ? null : k; };
  // az év államai: a világtérkép határai, rajtuk a Kárpát-medence pontosabb darabjai
  function allamok() {
    const k = kpIdo(), fel = new Map(); if (k) for (const [f, r, n, en] of k[2]) { const o = fel.get(n) || { n, en, g: [], sz: KSZ[en] || szin(en), kp: 1 }; o.g.push(...KG[f][r]); fel.set(n, o); }
    const l = [...fel.values()]; for (const o of l) { const nagy = o.g.reduce((a, p) => (ter(p[0]) > ter(a[0]) ? p : a), o.g[0]); o.c = belso(`${s.y < 1868 ? k[0] : 0}${o.n}`, nagy); o.t = ter(nagy[0]); }
    const sz = alap.map((o) => { const en = nrm(o.en); return en === o.en ? o : { ...o, en, sz: szin(en) }; }).filter((o) => !(l.length && (o.en === H || o.en === T)) && !(s.y < -1050 && o.n.startsWith('Dávid és Salamon'))).map((o) => (KSZ[o.en] ? { ...o, sz: KSZ[o.en] } : o)); lista = l.length ? [...sz.map((o) => ({ ...o, nn: benn(ker(), o.c) })), ...l] : sz; s.kp = k;
  }
  // a terület belsejében a határtól legtávolabbi pont: ide kerül a neve
  const bel = new Map(), belso = (k, p) => { if (bel.has(k)) return bel.get(k); const r = p[0], x = r.map((q) => q[0]), y = r.map((q) => q[1]), a = Math.min(...x), b = Math.max(...x), d = Math.min(...y), e = Math.max(...y); let jo = null, t = -1; for (let i = 1; i < 26; i++) for (let j = 1; j < 26; j++) { const q = [a + (b - a) * i / 26, d + (e - d) * j / 26]; if (!benn([p], q)) continue; let m = 1e9; for (const g of p) for (const v of g) { const w = ((v[0] - q[0]) * .5) ** 2 + (v[1] - q[1]) ** 2; if (w < m) m = w; } if (m > t) { t = m; jo = q; } } bel.set(k, jo || sulypont(r)); return bel.get(k); };
  const ter = (r) => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(a / 2); };
  const itt = (p) => [...lista].reverse().filter((o) => benn(o.g, p)).sort((a, b) => (b.kp || 0) - (a.kp || 0) || a.t - b.t)[0];
  const esem = () => TA.esem.map((x, i) => [x, i]).filter(([x]) => x[6] - ablak(s.y) <= s.y && x[7] + ablak(s.y) >= s.y && (x[7] - x[6] < 320) && (x[4] === null ? 0 : bent([x[4], x[5]]))).sort((a, b) => a[0][6] - b[0][6]);
  const helyek = () => TA.hely.filter((h) => !NEMHELY.test(h[0]) && bent([h[3], h[4]]) && h[5] <= s.y && h[6] >= s.y);
  const koros = () => TEMAK.filter((t) => s.y >= t.ev[0] && s.y <= t.ev[1]), eredeti = () => (AB ? AB.tort.filter((t) => s.y >= t[8] && s.y <= t[9]) : []);
  const utvonal = (l) => l.split(', ').map((h) => HELY[h]);
  /* ---- betöltés, évváltás ---- */
  let sor = 0; async function evre(y, o = {}) {
    y = Math.max(-3000, Math.min(2020, Math.round(y) || 1)); const ti = evIndex(y); s.y = y; st.ti = ti; if (o.tema !== undefined) s.t = o.tema; else if (s.t && (y < s.t.ev[0] || y > s.t.ev[1])) s.t = null; if (!o.kov) s.kov = null; ki(); const n = ++sor; await new Promise((r) => setTimeout(r, o.most ? 0 : 90)); if (n !== sor) return;
    try { const l = await hatarok(ti, D.box); if (n !== sor) return; alap = l; } catch { s.fut = 0; ki(); return c.uzen('A térkép nem töltődött be. Ellenőrizd az internetkapcsolatot.'); }
    allamok(); if (st.cel) c.kiemel(false); if (s.al) { const q = lista.find((x) => x.en === s.al.en && !x.nn) || null; s.al = q; st.kiv = q ? { g: q.g, tip: 'a', n: q.n } : null; }
    rajz(); if (o.lap !== 0) (s.al && (s.kov || o.allam) ? allamLap(0) : lap(o.el ?? 0)); bal(); ki();
  }
  const rajz = () => { const k = [st.ti, s.kp?.[0], s.t?.id, s.be.kit, s.al?.n, s.al ? s.y : 0].join('|'); if (k !== jelkulcs) { jelkulcs = k; c.rajzol(); } c.feliratok(); };
  const tovabb = (d) => { const p = [...new Set([...EV, ...(bent([19, 47]) ? KARPAT.map((k) => k[0]) : []), ...TEMAK.map((t) => t.be)])].sort((a, b) => a - b); return d > 0 ? p.find((v) => v > s.y) : p.reverse().find((v) => v < s.y); };
  /* ---- rajz: hívja az app.js rajzol() ---- */
  function terulet(g, e) { // a szárazföldre maszkolt rész
    g.fillStyle = '#cfd1c4'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.lineJoin = 'round'; const halv = s.t ? .5 : 1, fest = s.be.kit ? 1 : 0;
    for (const o of lista) { ut(g, o.g); g.globalAlpha = 1; if (o.kp) { g.fillStyle = '#cfd1c4'; g.fill('evenodd'); } g.globalAlpha = fest * (s.t ? halv : 1); g.fillStyle = o.sz; g.fill('evenodd'); g.globalAlpha = 1; g.strokeStyle = s.t ? 'rgba(40,20,24,.4)' : 'rgba(40,20,24,.85)'; g.lineWidth = (A.vilag ? 1 : 2) * e; g.stroke(); }
    if (s.t) for (const [f, r, , sz] of s.t.ter) { ut(g, KG[f][r]); g.fillStyle = sz; g.globalAlpha = 1; g.fill('evenodd'); g.strokeStyle = 'rgba(50,30,30,.75)'; g.lineWidth = 1.5 * e; g.stroke(); }
  }
  function vonal(k, e) { // a domborzat és a folyók fölé
    if (s.t) { ut(k, ker()); k.strokeStyle = 'rgba(20,14,18,.9)'; k.lineWidth = 4.6 * e; k.stroke(); k.strokeStyle = '#fff3d2'; k.lineWidth = 2 * e; k.stroke(); for (const [o, , l] of s.t.nyil) { const p = utvonal(l), sz = s.t.old[o][0]; von(k, [sima(p, 1)]); k.strokeStyle = '#fffaf0'; k.lineWidth = 9 * e; k.stroke(); k.strokeStyle = sz; k.lineWidth = 5.4 * e; k.stroke(); nyil(k, p, sz, 1.5 * e); } }
  }
  function cimke(uj) {
    if (s.t) { const volt = new Set(); for (const p of s.t.pont) { const sz = s.t.old[p[4]]?.[0] || '#f6e3b4'; volt.add(p[0]); const ev = /\b1\d{3}\b/.exec(p[2])?.[0]; uj(`a${p[1]}`, ev && s.t.ev[1] - s.t.ev[0] > 1 ? `${p[0]}, ${ev}` : p[0], HELY[p[0]], ['csata', 'ostrom', 'beke'].includes(p[1]) ? 0 : .6, { k: sz, f: () => pont(p) }); }
      for (const [o, n, l] of s.t.nyil) { const p = utvonal(l), i = Math.max(1, p.length >> 1), a = p[i - 1], b = p[i]; uj('anyil', n, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], .5, { k: s.t.old[o][0], f: () => c.uzen(n) }).style.setProperty('--k', s.t.old[o][0]); }
      const v = new Set(); for (const [f, r, n] of s.t.ter) { if (!n || v.has(n)) continue; v.add(n); const g = KG[f][r].reduce((a, p) => (ter(p[0]) > ter(a[0]) ? p : a)); if (ter(g[0]) > .25) uj('ater', n.split(',')[0], belso(`${f}${r}`, g), .3); } return; }
    if (s.be.esem) for (const [x, i] of esem()) uj(x[3] === 'E' ? 'em' : 'ko', `${x[0]}: ${x[1]}`, [x[4], x[5]], .5 + Math.min(.4, Math.abs(x[6] - s.y) / 200), { k: x[3] === 'E' ? '#f2a53c' : '#38c9a4', f: () => esemLap(i) });
    if (s.be.nev) for (const o of lista) if (o.n && !o.nn && o.t > (E - W) * (N - S) / (o.kp ? 9000 : 2500)) uj('o', o.n, o.c, o.kp || o.en === H ? .3 : 1.5 - Math.min(.9, o.t / 900));
    if (s.be.hely) for (const h of helyek()) if (!lista.some((o) => o.n === h[0])) uj('', h[0], [h[3], h[4]], 2.5, { k: '#ffffff', f: () => { jobb(`<p class="sz">Történelmi topográfia, ${h[2] === 'E' ? 'emelt szint' : 'középszint'}</p><h2>${esc(h[0])}</h2><p>${esc(h[1])}</p>${vissza}`); c.ide([h[3], h[4]]); } });
  }
  /* ---- panelek ---- */
  const vissza = '<div class="gombok"><button class="cs fo" data-at="lap">Vissza</button></div>', korNev = () => KOR.find((k) => s.y >= k[0] && s.y < k[1])?.[2] || 'Jelenkor';
  const jel = (sz, n) => `<span><i style="--k:${sz}"></i>${esc(n)}</span>`, temaG = (t) => `<button class="at-t" data-tm="${t.id}" aria-pressed="${s.t === t}"><b>${esc(t.c)}</b><small>${t.ev[0] === t.ev[1] ? t.ev[0] : `${t.ev[0]}–${t.ev[1]}`}</small></button>`;
  const eredetiL = (l) => (l.length ? `<details><summary>Eredeti atlaszlapok ebből a korból <small>(${l.length})</small></summary><div class="gombok">${l.map((t) => `<button class="cs" data-el="${esc(t[1])}">${esc(t[7])}</button>`).join('')}</div><p class="sz">A lapok belépés után nyílnak meg.</p></details>` : '');
  function lap(el) {
    if (s.t) return temaLap(el); const l = esem(), k = koros(), v = lista.filter((o) => o.n && !o.nn).sort((a, b) => (b.kp || 0) - (a.kp || 0) || NEPEK.test(a.n) - NEPEK.test(b.n) || b.t - a.t).slice(0, 18), mg = bent([19, 47.5]) ? (s.kp ? s.kp[3] : megj(EV[st.ti])) : '';
    jobb(`<p class="sz">${esc(korNev())}, ${esc(A.ter)}</p><h2 class="at-ev">${evNev(s.y)}</h2>${EV[st.ti] === s.y || s.kp ? '' : `<p class="sz">A határok a legközelebbi korábbi térképről valók: ${evNev(EV[st.ti])}.</p>`}${mg ? `<p class="seg"><b>Kárpát-medence:</b> ${esc(mg)}</p>` : ''}${k.length ? `<h3>Atlasztémák</h3><div class="at-tl">${k.map(temaG).join('')}</div>` : ''}${l.length ? `<h3>Események ${evNev(s.y)} körül</h3>${l.map(([x, i]) => `<button class="fog ${x[3]}" data-es="${i}"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></button>`).join('')}` : ''}${v.length ? `<h3>Államok, népek</h3><div class="at-al">${v.map((o) => `<button data-or="${esc(o.n)}"><i style="--k:${o.sz}"></i>${esc(o.n)}</button>`).join('')}</div>` : '<p>Ebből a korból ezen a területen nincs jelölt állam.</p>'}${eredetiL(eredeti())}`, el);
  }
  function temaLap(el) {
    const t = s.t, r = AB?.tort.find((x) => x[1] === t.id), tr = t.ter.filter((z, i, a) => z[2] && a.findIndex((q) => q[2] === z[2]) === i), i = TEMAK.indexOf(t);
    jobb(`<p class="sz">${esc(t.al)}</p><h2>${esc(t.c)}</h2><p class="at-dat">${t.ev[0] === t.ev[1] ? t.ev[0] : `${t.ev[0]}–${t.ev[1]}`}</p><p>${esc(t.x)}</p><h3>Jelmagyarázat</h3><dl class="at-jel">${tr.map((z) => `<div><dt><i style="--k:${z[3]}"></i>${esc(z[2])}</dt>${z[4] ? `<dd>${esc(z[4])}</dd>` : ''}</div>`).join('')}${Object.entries(t.old).map(([q, [sz, n]]) => `<div><dt><i class="${t.nyil.some((x) => x[0] === q) ? 'vo' : 'pt'}" style="--k:${sz}"></i>${esc(n)}</dt></div>`).join('')}</dl><h3>Helyek, események</h3>${t.pont.map((p, j) => `<button class="fog" data-pt="${j}"><b>${esc(p[0])}</b><span>${esc(p[2] || FAJTA[p[1]])}</span></button>`).join('')}<div class="gombok at-lep"><button class="cs" data-tl="${i - 1}" ${i ? '' : 'disabled'}>‹ Előző téma</button><button class="cs" data-tl="${i + 1}" ${i < TEMAK.length - 1 ? '' : 'disabled'}>Következő téma ›</button></div><div class="gombok">${r ? `<button class="cs" data-el="${esc(t.id)}">Eredeti atlaszlap (${esc(t.id)})</button>` : ''}<button class="cs" data-at="nincs">Téma bezárása</button></div><p class="sz">${esc(t.megj || 'Vázlatos térkép: az útvonalak a fő irányt, a területek közelítő határt mutatnak.')} Készült az OH Történelmi atlasza (${esc(t.id)}) alapján, saját rajzolatban.</p>`, el);
  }
  function pont(p) { jobb(`<p class="sz">${esc(s.t ? s.t.c : '')}</p><h2>${esc(p[0])}</h2>${p[2] ? `<p class="kerd">${esc(p[2])}</p>` : ''}<p>${esc(p[3])}</p>${vissza}`); c.ide(HELY[p[0]]); }
  function esemLap(i) { s.fut = 0; ki(); const x = TA.esem[i]; jobb(`<p class="sz">${x[3] === 'E' ? 'Emelt szint' : 'Középszint'}</p><h2>${esc(x[0])}</h2><p class="kerd">${esc(x[1])}</p><p>${esc(x[2])}</p>${vissza}`); if (x[4] !== null) c.ide([x[4], x[5]]); }
  function allamLap(el) {
    const o = s.al; if (!o) return lap(el); const l = esem().filter(([x]) => benn(o.g, [x[4], x[5]])), h = helyek().filter((q) => benn(o.g, [q[3], q[4]])), km = pol(o), teljes = !o.g.some((p) => p[0].some(([x, y]) => x < W || x > E || y < S || y > N));
    jobb(`<p class="sz">${evNev(s.y)}</p><h2>${esc(o.n || o.en)}</h2>${o.n ? '' : '<p class="sz">A név a forrás angol megnevezése.</p>'}${teljes ? `<p>Területe a térkép szerint kb. ${num(km > 1e6 ? Math.round(km / 1e5) / 10 : Math.round(km / 1e4) * 10, 1)} ${km > 1e6 ? 'millió' : 'ezer'} km².</p>` : ''}<div class="gombok"><button class="cs fo" data-at="kov" aria-pressed="${!!s.kov}">${s.kov && s.fut ? 'Megállítás' : 'Határai az időben'}</button><button class="cs" data-at="ki">Kiemelés</button></div>${s.kov ? '<p class="sz">A térkép végigmegy azokon az időpontokon, ahol ez az állam szerepel.</p>' : ''}${l.length ? `<h3>Események itt</h3>${l.map(([x, i]) => `<button class="fog ${x[3]}" data-es="${i}"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></button>`).join('')}` : ''}${h.length ? `<h3>Helyek</h3><p>${h.map((q) => esc(q[0])).join(', ')}</p>` : ''}${vissza}`, el);
  }
  function allam(o, koz = 1) { if (!o || !(o.n || o.en)) return c.uzen('Itt ezen a térképen nincs állam jelölve.'); s.kov = null; s.al = o; st.kiv = { g: o.g, tip: 'a', n: o.n }; c.kijelol(); if (koz) c.kozelit(o.g); allamLap(); }
  function temara(id, y) { const t = TEMAK.find((x) => x.id === id); if (!t) return; if (!karp) return megy('karpat', t.be, t.id); s.fut = 0; s.al = null; st.kiv = null; st.cel && c.kiemel(false); evre(y ?? t.be, { tema: t, most: 1, el: 1 }); c.keret(t.kam); }
  const megy = (id, y = s.y, t = '') => { location.href = `?t=${id}&ev=${y}${t ? `&lap=${t}` : ''}`; };
  function bal() {
    const r = TEMAK.map((t) => temaG(t)).join(''), fo = lista.filter((o) => o.n && !o.nn).map((o) => o.n).filter((n, i, a) => a.indexOf(n) === i).sort((a, b) => a.localeCompare(b, 'hu'));
    $('bal').innerHTML = `<h2>Terület</h2><div class="at-ter">${Object.entries(TORTASZTAL).map(([k, a]) => `<button data-tr="${k}" aria-pressed="${k === ID}">${esc(a.ter)}</button>`).join('')}</div><label class="at-val"><span>Ország, állam ${evNev(s.y)}</span><select id="at-o"><option value="">Válassz</option>${fo.map((n) => `<option ${s.al?.n === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><h3>Atlasztémák, 1490–1849</h3><div class="at-tl">${r}</div><h3>Mi látszik?</h3>${[['nev', 'Államok neve'], ['kit', 'Államok színezése'], ['esem', 'Események'], ['hely', 'Történelmi helyek']].map(([k, n]) => `<label class="re"><span>${n}</span><input type="checkbox" data-kp="${k}" ${s.be[k] ? 'checked' : ''}></label>`).join('')}<p class="sz">Határok: historical-basemaps (A. Ourednik, GPL-3.0), egyszerűsítve. A Kárpát-medence 1527–1918: saját szerkesztés. A partvonal mai, a régi határok közelítők.</p>`;
  }
  /* ---- idővonal ---- */
  function sav() {
    const i = $('ido'); if (i.dataset.k === 'atlasz') return; i.dataset.k = 'atlasz'; i.hidden = false;
    i.innerHTML = `<input id="at-ev" inputmode="text" autocomplete="off" aria-label="Évszám, beírható" title="Írd be az évszámot"><button class="cs" id="at-e" aria-label="Előző időpont">‹</button><button class="cs" id="at-j">Lejátszás</button><button class="cs" id="at-u" aria-label="Következő időpont">›</button><div class="at-v"><div class="at-k">${KOR.map(([a, b, n, sz]) => `<button data-ky="${a}" style="left:${evHely(a) * 100}%;width:${(evHely(b) - evHely(a)) * 100}%;--k:${sz}">${n}</button>`).join('')}</div><input type="range" id="at-r" min="0" max="2000" aria-label="Idővonal"><div class="at-p">${TEMAK.map((t) => `<i style="left:${evHely(t.be) * 100}%" title="${esc(t.c)}"></i>`).join('')}</div><div class="at-sz">${[-3000, 1, 500, 1000, 1500, 1600, 1700, 1800, 1900, 1950, 2000].map((y) => `<span style="left:${evHely(y) * 100}%">${y < 0 ? `Kr. e. ${-y}` : y}</span>`).join('')}</div></div>`;
    $('at-r').oninput = (e) => { s.fut = 0; evre(helyEv(e.target.value / 2000)); }; $('at-e').onclick = () => { s.fut = 0; const v = tovabb(-1); v !== undefined && evre(v); }; $('at-u').onclick = () => { s.fut = 0; const v = tovabb(1); v !== undefined && evre(v); };
    $('at-j').onclick = () => { s.fut = s.kov ? 1 : !s.fut; s.kov = null; s.ora = 0; if (s.fut && tovabb(1) === undefined) evre(-3000); ki(); c.ebred(); }; i.onclick = (e) => { const k = e.target.dataset.ky; if (k) { s.fut = 0; evre(k === '-3000' ? -3000 : +k); } };
    const be = () => { const v = evBe($('at-ev').value); if (v === null) { c.uzen('Írj be egy évszámot, például: 1526 vagy Kr. e. 490.'); ki(1); } else if (v !== s.y) { s.fut = 0; evre(v); } else ki(1); }; $('at-ev').onchange = be; $('at-ev').onkeydown = (e) => { if (e.key === 'Enter') e.target.blur(); }; $('at-ev').onfocus = (e) => e.target.select(); ki();
  }
  function ki(ero) { const e = $('at-ev'); if (!e) return; if (ero || document.activeElement !== e) e.value = evNev(s.y); e.classList.toggle('ke', s.y < 0); const r = $('at-r'); if (document.activeElement !== r || s.fut) r.value = evHely(s.y) * 2000; r.setAttribute('aria-valuetext', evNev(s.y)); $('at-j').textContent = s.fut && !s.kov ? 'Megállítás' : 'Lejátszás'; }
  function tick(dt) { if (!s.fut) return; s.ora += dt; if (s.ora < (s.kov ? 1.7 : 2)) return; s.ora = 0; if (s.kov) { const k = s.kov; if (++k.i < k.l.length) evre(k.l[k.i], { kov: 1, most: 1 }); else { s.fut = 0; k.i = -1; allamLap(0); } } else { const v = tovabb(1); v === undefined ? (s.fut = 0, ki()) : evre(v, { most: 1 }); } }
  async function kovet() { const o = s.al; if (!o) return; if (s.kov) { s.fut = !s.fut; if (s.fut && s.kov.i < 0) s.kov.i = -1; allamLap(0); return c.ebred(); } c.uzen('Megkeresem, mikor szerepel ez az állam', 0); const sajat = o.en === T || o.en === 'Thokoly', van = (sajat ? [] : await Promise.all(EV.map((y, i) => nevei(i).then((n) => ([...n].some((e) => nrm(e) === o.en) ? y : null), () => null)))).filter((y) => y !== null); if (!A.vilag && bent([19, 47])) for (const k of KARPAT) if ((karp || k[0] !== 1868) && k[2].some((q) => q[3] === o.en)) van.push(k[0]); c.uzen(''); const l = [...new Set(van)].sort((a, b) => a - b); if (l.length < 2) return c.uzen('Ez az állam csak ezen az egy térképen szerepel.'); st.cel && c.kiemel(false); s.kov = { en: o.en, l, i: 0 }; s.fut = 1; s.ora = 0; A.nez && c.keret(A.nez); evre(l[0], { kov: 1, most: 1 }); c.ebred(); }
  /* ---- események ---- */
  const nyom = (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tr && d.tr !== ID) megy(d.tr); if (d.tm) { if (s.t?.id === d.tm) evre(s.y, { tema: null, most: 1 }); else temara(d.tm); } if (d.tl) temara(TEMAK[+d.tl].id); if (d.es) esemLap(+d.es); if (d.pt) pont(s.t.pont[+d.pt]); if (d.or) allam(lista.find((o) => o.n === d.or && !o.nn));
    if (d.el) { const x = AB?.tort.find((q) => q[1] === d.el); x ? c.nezo([c.tortT(x)]) : c.uzen('Az atlaszlap nem töltődött be.'); }
    if (d.at === 'lap') { if (s.al) { s.al = null; s.kov = null; s.fut = 0; st.kiv = null; c.kiemel(false); c.kijelol(); } lap(); } if (d.at === 'nincs') evre(s.y, { tema: null, most: 1 }); if (d.at === 'kov') kovet(); if (d.at === 'ki') c.kiemel(!st.cel, [{ g: s.al.g }]); };
  $('bal').addEventListener('click', nyom); $('jobb').addEventListener('click', nyom);
  $('bal').addEventListener('change', (e) => { if (e.target.id === 'at-o') { const o = lista.find((x) => x.n === e.target.value && !x.nn); if (o) allam(o); } const k = e.target.dataset.kp; if (k) { s.be[k] = e.target.checked ? 1 : 0; jelkulcs = ''; rajz(); } });
  async function indul(y, id) { [KG, TA] = await Promise.all([fetch('data/karpat.json').then((r) => { if (!r.ok) throw Error('karpat'); return r.json(); }), tortAdat()]); c.abrak().then((d) => { AB = d; if (!s.al) lap(0); }, () => {}); sav(); const t = karp && TEMAK.find((x) => x.id === id); await evre(t ? t.be : y, { tema: t || null, most: 1 }); t ? c.keret(t.kam, 1) : A.nez && c.keret(A.nez, 1); }
  // keresés: atlasztéma, állam, esemény, hely
  const keres = (f, norm) => [...TEMAK.map((t) => [t.c, 'atlasztéma', () => temara(t.id)]), ...lista.filter((o) => o.n && !o.nn).map((o) => [o.n, 'állam', () => allam(o)]), ...TA.esem.map((x, i) => [`${x[1]}`, x[0], () => { s.al = null; st.kiv = null; evre(Math.round(x[6]) || 1, { tema: null, most: 1, lap: 0 }).then(() => esemLap(i)); }]), ...TA.hely.filter((h) => bent([h[3], h[4]])).map((h) => [h[0], 'hely', () => { const v = s.y >= h[5] && s.y <= h[6] ? s.y : Math.round(h[5]); s.al = null; st.kiv = null; evre(v, { tema: null, most: 1, lap: 0 }).then(() => { jobb(`<p class="sz">Történelmi topográfia</p><h2>${esc(h[0])}</h2><p>${esc(h[1])}</p>${vissza}`); c.ide([h[3], h[4]]); }); }])].filter((x) => norm(x[0]).includes(f));
  return { s, alapkep: () => c.keret(s.t ? s.t.kam : A.nez), evre, terulet, vonal, cimke, lap, bal, sav, tick, indul, keres, temara, kovet, allam, katt: (p) => allam(itt(p)), lista: () => lista, itt };
}
