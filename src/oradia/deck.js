// Óradiasor – a diák összeállítása és tördelése. Minden dia egyszerű elemekből áll (téglalap, szöveg, kép, vonal; hüvelykben,
// 13,33 × 7,5-ös lapon), ezért az előnézet és a letöltött PowerPoint pontosan ugyanaz. Böngésző nélkül is futtatható.
import { arckep, pontok, idezet, kiosztas, terkepSor, lexTalalat, idorend, kviz, nyitoKerdes, rovid, rokon, stems, mondatok } from './valogat.js';
import { norm } from '../kovetelmeny.js';

export const STILUS = {
  ejkek: { nev: 'Éjkék–arany', sotet: '10203A', sotet2: '1B3153', arany: 'D8AE52', papir: 'FAF6EC', lap: 'FFFFFF', tinta: '1B2536', halk: '6A7284', vonal: 'DDD3B8', lagy: 'F1E8D0' },
  pergamen: { nev: 'Pergamen–bordó', sotet: '5A1F17', sotet2: '74301F', arany: 'D9B45A', papir: 'F8EDCB', lap: 'FFF9E6', tinta: '2B1B10', halk: '7A6142', vonal: 'D8BF84', lagy: 'F1DFAE' },
  erdo: { nev: 'KorTér zöld–arany', sotet: '17332C', sotet2: '24493F', arany: 'C9A04A', papir: 'F6EFDC', lap: 'FFFDF6', tinta: '1F2A22', halk: '67705F', vonal: 'D9CDA9', lagy: 'EBE1C5' },
};
const CIM = 'Georgia'; const TX = 'Calibri'; const W = 13.333; const H = 7.5;

// becsült szövegmagasság hüvelykben (óvatos, hogy a PowerPointban és a Canvában se lógjon ki)
export const magas = (t, w, pt, font = TX, ls = 1.22) => {
  const n = (w * 72) / (pt * (font === CIM ? 0.6 : 0.515)); // ennyi betű fér egy sorba; szavanként tördelünk, mint a PowerPoint
  let sor = 0; String(t).split('\n').forEach((l) => { let c = 0; sor += 1; l.split(' ').forEach((sz) => { const h = sz.length; if (c && c + 1 + h > n) { sor += 1; c = 0; } if (h > n) sor += Math.ceil(h / n) - 1; c += (c ? 1 : 0) + h; }); });
  return sor * pt * ls / 72;
};
export const meret = (t, w, h, max, min, font) => {
  const szo = Math.max(...String(t).split(/[\s–-]+/).map((x) => x.length)); // a leghosszabb szó is férjen ki egy sorba
  let p = max; while (p > min && (magas(t, w, p, font) > h || szo * p * (font === CIM ? 0.62 : 0.53) > w * 72)) p -= 0.5; return p;
};

// fontos nevek, évszámok, fogalmak kiemelése
export function kiemel(text, terms) {
  const T = (terms || []).filter((t) => t && t.length > 3).sort((a, b) => b.length - a.length).slice(0, 80).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // csak szó elején kezdődhet, és a toldalékkal együtt emeljük ki („regálékból”)
  const re = new RegExp(`(^|[^\\p{L}\\d])((?:${[...T.map((t) => `${t}\\p{L}*`), 'Kr\\. [eu]\\. \\d{1,4}(?:[–-]\\d{1,4})?', '\\d{4}(?:[–-]\\d{2,4})?(?!\\d)'].join('|')}))`, 'giu');
  const out = []; let i = 0; const s = String(text);
  for (const m of s.matchAll(re)) { const a = m.index + m[1].length; if (a > i) out.push({ t: s.slice(i, a), b: false }); out.push({ t: m[2], b: true }); i = a + m[2].length; }
  if (i < s.length) out.push({ t: s.slice(i), b: false });
  return out;
}

export function kepHely(k, x, y, w, h) { const m = Math.min(w / k.w, h / k.h); const iw = k.w * m; const ih = k.h * m; return { x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih }; }

export function diak(A, opt = {}, csere = {}) {
  const c = STILUS[opt.stilus] || STILUS.ejkek; const { meta, ch } = A;
  const o = { level: 'emelt', nyito: true, ido: true, terkep: 2, szoveg: 2, kepelemzes: 2, ok: true, szemely: true, fogalom: true, hely: true, terkep2: true, kviz: 5, ...opt };
  const D = []; const hasznalt = [];
  const terms = [...(ch.people || []).map((x) => x.n), ...(ch.concepts || []).map((x) => x.t), ...(ch.places || []).map((x) => x.n)];
  const szoveg = A.reszek.map((r) => `${r.cue} ${r.notes.join(' ')}`).join(' ');
  const R = (x, y, w, h, fill, e = {}) => ({ k: 'rect', x, y, w, h, fill, ...e });
  const T = (text, x, y, w, h, size, e = {}) => ({ k: 'text', text, x, y, w, h, size, color: c.tinta, font: TX, ...e });
  const I = (kep, x, y, w, h, e = {}) => { if (!hasznalt.includes(kep)) hasznalt.push(kep); return { k: 'img', kep, x, y, w, h, fit: 'contain', ...e }; };
  const uj = (id, cim, p, e = {}) => { D.push({ id, cim, bg: c.papir, p, ...e }); };
  const fej = (cim, kis) => [R(0, 0, 0.28, H, c.sotet), R(0.28, 0, 0.05, H, c.arany), ...(kis ? [T(rovid(kis, 80).toUpperCase(), 0.75, 0.34, 9, 0.3, 12, { color: c.halk, bold: true, sp: 2 })] : []),
    T(cim, 0.75, kis ? 0.6 : 0.42, 11.8, 0.75, meret(cim, 11.8, 0.7, 32, 22, CIM), { font: CIM, bold: true, color: c.sotet, valign: 'middle' })];
  const lehet = (slide, kep) => (Object.prototype.hasOwnProperty.call(csere, slide) ? (csere[slide] ? [...A.kepek, ...A.terkepek, ...forrasKep, ...A.lex.map((l) => l.kep)].find((k) => k?.id === csere[slide]) || null : null) : kep);

  // ---- képek előkészítése ----
  const forrasKep = A.forrasok.filter((f) => f.kep?.w).map((f) => ({ ...f.kep, kulcs: f.kulcs }));
  const terk = terkepSor(A.terkepek, meta, szoveg);
  const tiltott = new Set(opt.kihagy || []);
  const kepek = [...A.kepek.filter((k) => k.w * k.h > 45000), ...forrasKep].filter((k) => !tiltott.has(k.id));
  const { par, maradek } = kiosztas(A.reszek, kepek);
  const volt = new Set(par.filter(Boolean).map((k) => k.id));
  // ahol nincs jó tankönyvi kép: a részben említett fogalom vagy személy lexikon-illusztrációja
  const resz = A.reszek.map((r, i) => {
    if (par[i]) return par[i];
    const t = ` ${norm(`${r.cue} ${r.notes.join(' ')}`)} `; const cu = norm(r.cue);
    const l = A.lex.filter((x) => x.kep && (x.c !== 'topográfia' || A.mat.subject === 'foldrajz') && !volt.has(x.kep.id) && norm(x.t).length > 3 && t.includes(` ${norm(x.t)}`)).sort((a, b) => cu.includes(norm(b.t)) - cu.includes(norm(a.t)) || b.t.length - a.t.length)[0];
    if (l) volt.add(l.kep.id); return l?.kep || null;
  });
  const S = stems(`${A.cim} ${A.cim} ${szoveg}`); const tema = stems(A.cim);
  const rang = (k) => rokon(k.cim, tema) * 3 + rokon(k.cim, S) + (k.fajta === 'kep' ? 0.6 : 0) + Math.min(1, (k.w * k.h) / 200000);
  const szabad = maradek.map((k) => ({ k, p: rang(k) })).sort((a, b) => b.p - a.p);

  // ---- 1. borító ----
  const borito = (k) => rang(k) + (k.szines ? 2.5 : 0) - (volt.has(k.id) ? 1.5 : 0) - (k.w / k.h > 2 ? 2 : 0);
  const fotok = [...kepek].filter((k) => k.fajta === 'kep').sort((a, b) => borito(b) - borito(a));
  const bk = lehet('borito', fotok[0] || resz.find((k) => k?.fajta === 'illusztracio' && !k.terkepes) || null);
  const ev = meta.from != null ? (meta.from < 0 ? `Kr. e. ${-meta.from}${meta.to != null && meta.to !== meta.from ? (meta.to < 0 ? `–${-meta.to}` : ` – Kr. u. ${meta.to}`) : ''}` : `${meta.from}${meta.to && meta.to !== meta.from ? `–${meta.to}` : ''}`) : '';
  const bw = bk ? 7.0 : 11.8; const bp = meret(A.cim, bw, 2.5, 46, 28, CIM);
  uj('borito', A.cim, [...(bk ? [I(bk, 8.1, 0, W - 8.1, H, { fit: 'cover' }), R(8.0, 0, 0.1, H, c.arany)] : [R(W - 0.5, 0, 0.5, H, c.arany)]),
    T((A.mat.title || '').replace(/^T\d{2}( és T\d{2})? · /, '').replace(/^\d+\.\s*/, '').replace(/\s*\(OH-[^)]*\)/, '').toUpperCase(), 0.75, 0.8, bw, 0.6, 13, { color: c.arany, bold: true, sp: 2, valign: 'top' }),
    T(A.cim, 0.75, 1.7, bw, 2.8, bp, { font: CIM, bold: true, color: 'FFFFFF', valign: 'bottom' }), R(0.75, 4.75, 1.6, 0.06, c.arany),
    ...(ev ? [T(ev, 0.75, 4.95, bw, 0.6, 24, { color: c.arany, font: CIM })] : []),
    ...(bk ? [T(`Kép: ${rovid(bk.cim, 120)}`, 0.75, 6.65, bw, 0.4, 11, { color: 'B9C2D2' })] : [])],
  { bg: c.sotet, kepes: 'borito', jegyzet: `${A.osszegzes || ''}\n\nÓramenet (45 perc): 5 perc ráhangolás a nyitókérdéssel · 20–25 perc új anyag · 10 perc kép- és forráselemzés · 5 perc ellenőrző kérdések.`.trim() });

  // ---- 2. nyitókérdés ----
  const nyk = nyitoKerdes(A.reszek, A.cim);
  if (o.nyito && nyk) {
    const p = meret(nyk, 10.6, 2.6, 44, 26, CIM);
    uj('nyito', 'Gondolkodj el rajta!', [T('?', 9.6, -0.4, 3.8, 7.6, 430, { font: CIM, bold: true, color: c.sotet2, align: 'center', valign: 'middle' }), T('GONDOLKODJ EL RAJTA!', 1.1, 1.5, 9, 0.4, 14, { color: c.arany, bold: true, sp: 3 }),
      T(nyk, 1.1, 2.1, 10.6, 2.8, p, { font: CIM, color: 'FFFFFF', bold: true, valign: 'middle' }), T('Írd le a sejtésedet egy mondatban! Az óra végén visszatérünk rá.', 1.1, 5.4, 10.5, 0.6, 20, { color: 'D5DBE6' })],
    { bg: c.sotet, jegyzet: 'Rövid páros megbeszélés (2 perc). A válaszokat hagyd nyitva, az összefoglalásnál térjetek vissza rájuk.' });
  }

  // ---- 3. az óra útvonala ----
  if (A.reszek.length > 1) {
    const n = Math.min(8, A.reszek.length); const oszl = n <= 4 ? n : Math.ceil(n / 2); const sor = n <= 4 ? 1 : 2; const g = 0.25; const cw = (11.85 - g * (oszl - 1)) / oszl; const chh = sor === 1 ? 4.3 : 2.45;
    uj('utvonal', 'Az óra útvonala', [...fej('Az óra útvonala', A.cim), ...A.reszek.slice(0, n).flatMap((r, i) => {
      const x = 0.75 + (i % oszl) * (cw + g); const y = 1.75 + Math.floor(i / oszl) * (chh + g);
      const q = r.q[0] || ''; const hp = meret(r.cue, cw - 0.4, 0.85, 20, 14, CIM);
      return [R(x, y, cw, chh, c.lap, { line: c.vonal, r: 0.06 }), R(x, y, cw, 0.08, c.arany), T(String(i + 1), x + 0.2, y + 0.2, 0.9, 0.55, 28, { font: CIM, bold: true, color: c.arany }),
        T(r.cue, x + 0.2, y + 0.78, cw - 0.4, 0.85, hp, { font: CIM, bold: true, color: c.sotet, valign: 'top' }), ...(q ? [T(q, x + 0.2, y + 1.66, cw - 0.4, chh - 1.76, meret(q, cw - 0.4, chh - 1.8, 15, 11), { color: c.halk, valign: 'top' })] : [])];
    })]);
  }

  // ---- 4. idővonal ----
  const id = idorend(ch.dates, 7);
  if (o.ido && id.length >= 3) {
    const n = id.length; const L = 0.75; const full = 11.85; const st = full / n; const cw = Math.min(3.1, n > 2 ? (st * 2.5 - 0.15) / 1.5 : 3.1, st * 2 - 0.2); const ax = 4.2;
    uj('idovonal', 'Idővonal', [...fej('Idővonal', A.cim), R(L, ax - 0.04, full, 0.08, c.sotet), ...id.flatMap((d, i) => {
      const mx = L + st * (i + 0.5); const x = Math.max(L, Math.min(L + full - cw, mx - cw / 2)); const fel = i % 2 === 0; const y = fel ? 1.65 : 4.75; const t = rovid(d.e, 105);
      return [R(mx - 0.015, fel ? 3.65 : ax, 0.03, fel ? ax - 3.65 : 0.55, c.arany), { k: 'oval', x: mx - 0.13, y: ax - 0.13, w: 0.26, h: 0.26, fill: c.arany, line: c.sotet },
        R(x, y, cw, 2.0, c.lap, { line: c.vonal, r: 0.05 }), T(String(d.when), x + 0.12, y + 0.08, cw - 0.24, 0.42, meret(String(d.when), cw - 0.24, 0.42, 20, 12, CIM), { font: CIM, bold: true, color: c.sotet, valign: 'middle' }),
        T(t, x + 0.12, y + 0.52, cw - 0.24, 1.42, meret(t, cw - 0.24, 1.38, 15, 10.5), { valign: 'top' })];
    })], { jegyzet: (ch.dates || []).map((d) => `${d.when}: ${d.e}`).join('\n') });
  }

  // ---- 5. térképek ----
  const terkepDia = (k, i) => {
    const sid = `terkep${i}`; const kk = lehet(sid, k); if (!kk) return;
    const lw = 8.9; const r = kepHely(kk, 0.35, 0.3, lw, 6.9); const x = 9.5; const hely = (ch.places || []).slice(0, 6);
    uj(sid, kk.cim, [R(0, 0, 9.25, H, 'FFFFFF'), I(kk, r.x, r.y, r.w, r.h), R(9.25, 0, 0.06, H, c.arany), T('OLVASD A TÉRKÉPET!', x + 0.1, 0.5, 3.4, 0.35, 12, { color: c.arany, bold: true, sp: 2 }),
      T(kk.cim, x + 0.1, 0.9, 3.45, 1.5, meret(kk.cim, 3.45, 1.45, 23, 15, CIM), { font: CIM, bold: true, color: 'FFFFFF', valign: 'top' }),
      ...(hely.length && i === 0 ? [T('Keresd meg!', x + 0.1, 2.6, 3.45, 0.35, 15, { color: c.arany, bold: true }), T(hely.map((h) => `•  ${h.n}`).join('\n'), x + 0.1, 2.98, 3.45, 2.0, 17, { color: 'FFFFFF', valign: 'top' })] : []),
      T(i === 0 ? 'Milyen összefüggést látsz a térkép és az óra témája között? A válaszodat a jelmagyarázattal igazold!' : 'Mi változott meg az előző térképhez képest, vagy mivel egészíti ki azt?', x + 0.1, 5.15, 3.45, 1.5, 16, { color: 'E6EAF1', valign: 'top' }),
      T(kk.hol, x + 0.1, 6.95, 3.5, 0.3, 9.5, { color: 'AEB8C9' })],
    { bg: c.sotet, kepes: sid, jegyzet: (ch.places || []).map((h) => `${h.n}: ${h.x || ''}`).join('\n') });
  };
  const tk = terk.filter((k) => !tiltott.has(k.id)).slice(0, o.terkep); if (tk[0]) terkepDia(tk[0], 0);

  // ---- 6. a lecke részei, mindegyik a hozzá illő képpel ----
  A.reszek.forEach((r, i) => {
    const sid = `resz${i}`; const kep = lehet(sid, resz[i]); const P = pontok(r.notes, { level: o.level, max: kep ? 4 : 5 }); if (!P.length) return;
    const kerdes = r.q[0] || ''; const e = []; const kis = `${i + 1}. rész`;
    const lista = (x, y, w, h) => {
      let pt = kep ? 22 : 26; const sum = (p) => P.reduce((s, q) => s + magas(q.t, w - 0.35, p) + 0.15, 0); while (pt > 13 && sum(pt) > h) pt -= 0.5;
      let yy = y; const res = Math.min(0.28, Math.max(0, (h - sum(pt)) / P.length));
      P.forEach((q) => { const hh = magas(q.t, w - 0.35, pt) + 0.06; e.push(R(x, yy + pt / 72 * 0.42, 0.13, 0.13, c.arany), T(kiemel(q.t, terms), x + 0.35, yy, w - 0.35, hh, pt, { valign: 'top' })); yy += hh + 0.09 + res; });
    };
    const alairas = (k, x, y, w) => [T(`${rovid(k.cim, Math.round(w * 22))}${k.fajta === 'illusztracio' ? ' (mai illusztráció)' : ''}`, x, y, w, 0.5, 12, { italic: true, color: c.halk, valign: 'top' })];
    const kdoboz = (x, y, w, h = 0.75) => (kerdes ? [R(x, y, w, h, c.sotet, { r: 0.06 }), T([{ t: 'Kérdés:  ', b: true, color: c.arany }, { t: kerdes }], x + 0.2, y, w - 0.4, h, meret(`Kérdés:  ${kerdes}`, w - 0.4, h - 0.1, 17, 11), { color: 'FFFFFF', valign: 'middle' })] : []);
    if (!kep) { lista(0.75, 1.75, 11.8, kerdes ? 4.4 : 5.2); e.push(...kdoboz(0.75, 6.4, 11.8)); } else {
      const ar = kep.w / kep.h;
      if (ar > 2.7) { // széles kép: felül
        const b = kepHely(kep, 0.75, 1.55, 11.8, 2.55); e.push(I(kep, b.x, b.y, b.w, b.h), ...alairas(kep, 0.75, 4.12, 11.8)); lista(0.75, 4.55, 11.8, kerdes ? 1.85 : 2.6); e.push(...kdoboz(0.75, 6.6, 11.8, 0.6));
      } else {
        const kw = ar < 0.85 ? 4.1 : ar > 1.9 ? 6.1 : 5.5; const jobb = i % 2 === 0; const kx = jobb ? W - 0.6 - kw : 0.75; const tx = jobb ? 0.75 : 0.75 + kw + 0.45; const tw = 11.95 - kw - 0.45;
        const b = kepHely(kep, kx, 1.6, kw, 4.95); const y0 = Math.max(1.6, b.y - 0.2); e.push(R(b.x - 0.06, y0 - 0.06, b.w + 0.12, b.h + 0.12, c.lap, { line: c.vonal }), I(kep, b.x, y0, b.w, b.h), ...alairas(kep, kx, y0 + b.h + 0.12, kw));
        lista(tx, 1.65, tw, kerdes ? 4.45 : 5.3); e.push(...kdoboz(tx, 6.4, tw));
      }
    }
    uj(sid, r.cue, [...fej(r.cue, kis), ...e], { kepes: sid, jegyzet: [...r.notes, ...(r.q.length ? ['', 'Kérdések:', ...r.q.map((q) => `– ${q}`)] : []), ...(kep?.kerdes ? ['', `A kép kérdése (tankönyv): ${kep.kerdes}`] : []), ...(kep ? ['', `Kép: ${kep.cim} – ${kep.hol}`] : [])].join('\n') });
  });
  if (tk[1]) terkepDia(tk[1], 1);

  // ---- 7. képelemzés ----
  const bid = bk?.id; let ke = szabad.filter(({ k }) => k.kerdes && k.id !== bid).map((x) => x.k);
  if (ke.length < o.kepelemzes) ke = [...ke, ...szabad.map((x) => x.k).filter((k) => !ke.includes(k) && k.id !== bid)];
  ke.slice(0, o.kepelemzes).forEach((k0, i) => {
    const sid = `kep${i}`; const k = lehet(sid, k0); if (!k) return; const q = k.kerdes || 'Milyen tényeket tudsz rögzíteni a képről? Mire következtetsz belőlük a korszakra?';
    const b = kepHely(k, 0.75, 1.6, 7.3, 5.0); const x = 8.45; const w = 4.3; const qp = meret(q, w - 0.5, 2.5, 19, 12);
    uj(sid, `Képelemzés: ${k.cim}`, [...fej('Képelemzés', k.fajta === 'abra' ? 'Ábra, diagram, térképvázlat' : 'Képi forrás'), R(b.x - 0.06, b.y - 0.06, b.w + 0.12, b.h + 0.12, c.lap, { line: c.vonal }), I(k, b.x, b.y, b.w, b.h), T(`${rovid(k.cim, 170)}  (${k.hol})`, 0.75, 6.75, 7.3, 0.5, 12, { italic: true, color: c.halk, valign: 'top' }),
      R(x, 1.6, w, 3.0, c.sotet, { r: 0.05 }), T('FELADAT', x + 0.25, 1.75, 3, 0.3, 12, { color: c.arany, bold: true, sp: 2 }), T(q, x + 0.25, 2.07, w - 0.5, 2.45, qp, { color: 'FFFFFF', valign: 'top' }),
      R(x, 4.8, w, 0.92, c.lap, { line: c.vonal, r: 0.05 }), T([{ t: 'Mit látsz?  ', b: true }, { t: 'Írj le két konkrét részletet!' }], x + 0.25, 4.8, w - 0.5, 0.92, 15, { valign: 'middle' }), R(x, 5.85, w, 0.92, c.lap, { line: c.vonal, r: 0.05 }), T([{ t: 'Mit jelent?  ', b: true }, { t: 'Mire következtetsz belőlük?' }], x + 0.25, 5.85, w - 0.5, 0.92, 15, { valign: 'middle' })],
    { kepes: sid, jegyzet: [k.kerdes && `Tankönyvi kérdés: ${k.kerdes}`, k.kulcs && `Tényrögzítés: ${k.kulcs[0]}\nMegállapítás: ${k.kulcs[1]}`, `Forrás: ${k.hol}`].filter(Boolean).join('\n\n') });
  });

  // ---- 8. szöveges források ----
  const latott = new Set(); const sz = A.forrasok.filter((f) => { if (f.kep || !f.body || tiltott.has(f.id)) return false; const k = norm(idezet(f.body).text).slice(0, 70); if (latott.has(k)) return false; latott.add(k); return true; });
  sz.slice(0, o.szoveg).forEach((f, i) => {
    const q = idezet(f.body); const p = meret(q.text, 7.35, 4.35, 21, 12.5, CIM);
    uj(`forras${i}`, `Forrás: ${f.cim}`, [...fej(f.cim, 'Szöveges forrás'), R(0.75, 1.6, 7.95, 5.4, c.lap, { line: c.vonal, r: 0.03 }), R(0.75, 1.6, 0.1, 5.4, c.arany), T(q.text, 1.1, 1.75, 7.35, 4.5, p, { font: CIM, valign: 'middle' }), T(q.cite, 1.1, 6.35, 7.35, 0.55, meret(q.cite, 7.35, 0.5, 13, 9), { italic: true, color: c.halk, align: 'right', valign: 'middle' }),
      ...[['1', 'Tényrögzítés', 'Emelj ki a szövegből egy konkrét tényt: ki, mit, mikor, hol?'], ['2', 'Megállapítás', 'Mire következtetsz belőle? Kapcsold a tanultakhoz!'], ['3', 'Forráskritika', 'Ki írta, mikor, milyen céllal? Mennyire lehet elfogulatlan?']].flatMap(([n, h, t], j) => { const y = 1.6 + j * 1.85; return [R(9.0, y, 3.75, 1.7, j === 1 ? c.sotet2 : c.sotet, { r: 0.05 }), T(n, 9.15, y + 0.12, 0.5, 0.5, 26, { font: CIM, bold: true, color: c.arany }), T(h, 9.7, y + 0.14, 2.95, 0.45, 18, { bold: true, color: 'FFFFFF', valign: 'middle' }), T(t, 9.7, y + 0.6, 2.95, 1.05, 14, { color: 'E6EAF1', valign: 'top' })]; })],
    { forras: f.id, jegyzet: [f.kulcs && `Megoldás\nTényrögzítés: ${f.kulcs[0]}\nMegállapítás: ${f.kulcs[1]}`, q.vagott && `A teljes szöveg:\n${q.full}`, q.cite].filter(Boolean).join('\n\n') });
  });

  // ---- 9. ok és következmény ----
  const ok = (ch.causes || []).filter((x) => x.cause && x.effect).slice(0, 4);
  if (o.ok && ok.length >= 2) {
    const h = (5.35 - (ok.length - 1) * 0.2) / ok.length;
    uj('ok', 'Ok és következmény', [...fej('Ok és következmény', A.cim), ...ok.flatMap((x, i) => { const y = 1.65 + i * (h + 0.2); const a = rovid(x.cause, 170); const b = rovid(x.effect, 170); const p = Math.min(meret(a, 4.95, h - 0.16, 18, 11), meret(b, 4.95, h - 0.16, 18, 11));
      return [R(0.75, y, 5.3, h, c.lap, { line: c.vonal, r: 0.05 }), R(0.75, y, 0.09, h, c.arany), T(a, 1.0, y, 4.95, h, p, { valign: 'middle' }), { k: 'nyil', x: 6.2, y: y + h / 2 - 0.25, w: 0.85, h: 0.5, fill: c.arany }, R(7.2, y, 5.4, h, c.sotet, { r: 0.05 }), T(b, 7.4, y, 5.0, h, p, { color: 'FFFFFF', valign: 'middle' })]; })], { jegyzet: 'Tipp: takard le a jobb oldalt, és a tanulók mondják ki a következményt.' });
  }

  // ---- 10. szereplők ----
  const db = (n) => { const k = norm(n).split(' ').pop(); return norm(szoveg).split(k).length - 1; };
  const sze = (ch.people || []).map((p) => ({ ...p, kep: arckep(p.n, A.kepek) || lexTalalat(p.n, A.lex.filter((l) => l.c === 'személy'))?.kep || null, d: db(p.n) })).sort((a, b) => (b.d + (b.kep ? 3 : 0)) - (a.d + (a.kep ? 3 : 0))).slice(0, 8);
  if (o.szemely && sze.length) for (let s = 0; s < sze.length; s += 4) {
    const cs = sze.slice(s, s + 4); if (s && cs.length < 2) break; const cw = cs.length > 2 ? (11.85 - 0.25 * (cs.length - 1)) / cs.length : 5.8; const vane = cs.some((x) => x.kep); const illu = cs.some((x) => x.kep?.fajta === 'illusztracio'); const km = vane ? 5.1 : 3.9;
    uj(`szemely${s / 4}`, 'A téma szereplői', [...fej(s ? 'A téma szereplői (folytatás)' : 'A téma szereplői', A.cim), ...cs.flatMap((x, i) => { const X = 0.75 + i * (cw + 0.25); const ih = vane ? 2.75 : 1.5; const t = rovid(x.x, 170);
      return [R(X, 1.65, cw, km, c.lap, { line: c.vonal, r: 0.03 }), ...(x.kep ? [I(x.kep, X, 1.65, cw, ih, { fit: 'cover' })] : [R(X, 1.65, cw, ih, c.sotet), T(x.n.replace(/\([^)]*\)/g, '').split(/\s+/).filter((w) => /^[A-ZÁÉÍÓÖŐÚÜŰ]/.test(w) && !/^[IVX]+\.$/.test(w)).map((w) => w[0]).slice(0, 2).join(''), X, 1.65, cw, ih, 54, { font: CIM, bold: true, color: c.arany, align: 'center', valign: 'middle' })]), R(X, 1.65 + ih, cw, 0.06, c.arany),
        T(x.n, X + 0.15, 1.75 + ih, cw - 0.3, 0.62, meret(x.n, cw - 0.3, 0.6, 19, 12, CIM), { font: CIM, bold: true, color: c.sotet, valign: 'middle' }), T(t, X + 0.15, 2.4 + ih, cw - 0.3, km - 0.85 - ih, meret(t, cw - 0.3, km - 0.9 - ih, 15, 10.5), { valign: 'top' })]; }),
      ...(illu ? [T('Az arcképek egy része mai illusztrációk (KorTér Képes lexikon), nem korabeli ábrázolások.', 0.75, 6.88, 11.8, 0.3, 10, { italic: true, color: c.halk })] : [])], { jegyzet: cs.map((x) => `${x.n}: ${x.x || ''}`).join('\n') });
  }

  // ---- 11. fogalmak ----
  const kartyak = (kulcs, cimke, lista, c0) => {
  const fo = lista.filter((x) => x.x).map((x) => ({ ...x, kep: lexTalalat(x.t, A.lex.filter((l) => l.c === c0))?.kep || null })).sort((a, b) => !!b.kep - !!a.kep).slice(0, 12);
  for (let s = 0; s < fo.length; s += 6) {
    const cs = fo.slice(s, s + 6); if (s && cs.length < 2) break; const oszl = cs.length < 3 ? cs.length : cs.length === 4 ? 2 : 3; const sor = Math.ceil(cs.length / oszl); const cw = (11.85 - 0.25 * (oszl - 1)) / oszl; const hh = sor === 1 ? 3.6 : 2.6;
    uj(`${kulcs}${s / 6}`, cimke, [...fej(s ? `${cimke} (folytatás)` : cimke, A.cim), ...cs.flatMap((x, i) => { const X = 0.75 + (i % oszl) * (cw + 0.25); const Y = 1.6 + Math.floor(i / oszl) * (hh + 0.2); const iw = x.kep ? 1.35 : 0; const t = rovid(x.x, 190); const tw = cw - 0.35 - (iw ? iw + 0.1 : 0);
      return [R(X, Y, cw, hh, c.lap, { line: c.vonal, r: 0.03 }), R(X, Y, cw, 0.55, c.sotet), T(x.t, X + 0.15, Y, cw - 0.3, 0.55, meret(x.t, cw - 0.3, 0.5, 18, 12, CIM), { font: CIM, bold: true, color: 'FFFFFF', valign: 'middle' }), ...(x.kep ? [I(x.kep, X + cw - iw - 0.1, Y + 0.68, iw, 1.3, { fit: 'cover' })] : []), T(t, X + 0.15, Y + 0.65, tw, hh - 0.75, meret(t, tw, hh - 0.8, 15, 10.5), { valign: 'top' })]; })], { jegyzet: cs.map((x) => `${x.t}: ${x.x}`).join('\n') });
  }
  };
  if (o.fogalom) kartyak('fogalom', 'Fogalmak', ch.concepts || [], 'fogalom');
  if (o.hely && A.mat.subject === 'foldrajz') kartyak('hely', 'Földrajzi nevek', (ch.places || []).map((x) => ({ t: x.n, x: x.x })), 'topográfia');

  // ---- 12. összefoglaló gondolattérkép ----
  if (o.terkep2 && A.reszek.length >= 3) {
    const ag = A.reszek.slice(0, 8); const bal = Math.ceil(ag.length / 2); const e = []; const kx = 4.95; const kw = 3.45; const ky = 3.45; const kh = 1.55;
    ag.forEach((r, i) => { const b = i < bal; const n = b ? bal : ag.length - bal; const j = b ? i : i - bal; const hh = Math.min(1.5, (5.4 - 0.2 * (n - 1)) / n); const yy = 1.55 + (5.4 - n * hh - (n - 1) * 0.2) / 2 + j * (hh + 0.2); const x = b ? 0.75 : 8.75; const w = 3.85; const t = norm(`${r.cue} ${r.notes.join(' ')}`);
      const kul = terms.filter((k) => k.length > 3 && t.includes(norm(k)) && !norm(r.cue).includes(norm(k))).slice(0, 4).join(' · ') || rovid(mondatok(r.notes[0])[0] || '', 60);
      e.push({ k: 'vonal', x1: b ? x + w : kx + kw, y1: b ? yy + hh / 2 : ky + kh / 2, x2: b ? kx : x, y2: b ? ky + kh / 2 : yy + hh / 2, color: c.arany }, R(x, yy, w, hh, c.lap, { line: c.vonal, r: 0.06 }), R(b ? x + w - 0.08 : x, yy, 0.08, hh, c.arany), T(r.cue, x + 0.18, yy + 0.06, w - 0.36, hh * 0.42, meret(r.cue, w - 0.36, hh * 0.4, 16, 10.5, CIM), { font: CIM, bold: true, color: c.sotet, valign: 'middle' }), T(kul, x + 0.18, yy + hh * 0.47, w - 0.36, hh * 0.5, meret(kul, w - 0.36, hh * 0.46, 13, 9.5), { color: c.halk, valign: 'top' })); });
    e.push(R(kx, ky, kw, kh, c.sotet, { r: 0.12, line: c.arany }), T(A.cim, kx + 0.15, ky + 0.05, kw - 0.3, kh - 0.1, meret(A.cim, kw - 0.3, kh - 0.2, 20, 11, CIM), { font: CIM, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' }));
    uj('osszefoglalo', 'Összefoglaló gondolattérkép', [...fej('Összefoglaló gondolattérkép'), ...e], { jegyzet: `${A.osszegzes || ''}${nyk ? `\n\nTérjetek vissza a nyitókérdéshez: ${nyk}` : ''}`.trim() });
  }

  // ---- 13. ellenőrző kérdések ----
  const kv = o.kviz ? kviz(ch.quiz, o.kviz) : [];
  kv.forEach((q, i) => {
    const hosszu = q.o.some((x) => x.length > 60);
    uj(`kviz${i}`, `${i + 1}. kérdés`, [T(`ELLENŐRZŐ KÉRDÉS  ${i + 1} / ${kv.length}`, 0.9, 0.6, 9, 0.35, 13, { color: c.arany, bold: true, sp: 3 }), T(q.q, 0.9, 1.05, 11.5, 1.75, meret(q.q, 11.5, 1.6, 32, 20, CIM), { font: CIM, bold: true, color: 'FFFFFF', valign: 'middle' }),
      ...q.o.slice(0, 4).flatMap((x, j) => { const X = 0.9 + (j % 2) * 5.9; const Y = 3.2 + Math.floor(j / 2) * 1.85; return [R(X, Y, 5.65, 1.6, c.sotet2, { r: 0.06, line: c.arany }), T('ABCD'[j], X + 0.15, Y, 0.65, 1.6, 30, { font: CIM, bold: true, color: c.arany, align: 'center', valign: 'middle' }), T(x, X + 0.9, Y + 0.05, 4.6, 1.5, meret(x, 4.6, 1.4, hosszu ? 19 : 22, 13), { color: 'FFFFFF', valign: 'middle' })]; })],
    { bg: c.sotet, jegyzet: `Helyes válasz: ${'ABCD'[q.c]}) ${q.o[q.c]}${q.e ? `\n${q.e}` : ''}` });
  });
  if (kv.length) {
    const h = 5.3 / kv.length;
    uj('megoldas', 'Megoldások', [...fej('Megoldások', 'Ellenőrző kérdések'), ...kv.flatMap((q, i) => { const y = 1.6 + i * h; const t = `${q.o[q.c]}${q.e && norm(q.e) !== norm(q.o[q.c]) ? ` – ${q.e}` : ''}`; return [R(0.75, y, 11.85, h - 0.14, c.lap, { line: c.vonal, r: 0.04 }), T(`${i + 1}. ${'ABCD'[q.c]}`, 0.95, y, 0.95, h - 0.14, 22, { font: CIM, bold: true, color: c.sotet, valign: 'middle' }), T(rovid(t, 230), 2.0, y, 10.4, h - 0.14, meret(rovid(t, 230), 10.4, h - 0.2, 17, 11), { valign: 'middle' })]; })]);
  } else if (o.kviz) {
    const q = A.reszek.flatMap((r) => r.q.slice(0, 2)).filter((x) => x !== nyk).slice(0, 5);
    if (q.length) uj('kerdesek', 'Ellenőrző kérdések', [...fej('Ellenőrző kérdések', A.cim), ...q.flatMap((x, i) => { const y = 1.6 + i * 1.07; return [R(0.75, y, 11.85, 0.93, c.lap, { line: c.vonal, r: 0.05 }), T(String(i + 1), 0.95, y, 0.6, 0.93, 26, { font: CIM, bold: true, color: c.arany, valign: 'middle' }), T(x, 1.65, y, 10.8, 0.93, meret(x, 10.8, 0.85, 22, 14), { valign: 'middle' })]; })]);
  }

  // ---- 14. képek és források jegyzéke ----
  const ki = new Set(opt.ki || []); const latszik = D.filter((d) => !ki.has(d.id));
  const K = []; latszik.forEach((d) => d.p.forEach((p) => { if (p.k === 'img' && p.kep.fajta !== 'illusztracio' && !K.includes(p.kep)) K.push(p.kep); }));
  const jegy = [...K.map((k) => `${rovid(k.cim, 85)} – ${k.hol}`), ...latszik.filter((d) => d.forras).map((d) => { const f = A.forrasok.find((x) => x.id === d.forras); return `${rovid(f.cim, 60)} ${rovid(idezet(f.body).cite, 80)} – Forrásgyűjtemény`; })];
  if (jegy.length) { const f = Math.ceil(jegy.length / 2); const p = jegy.length > 16 ? 9.5 : 11.5; uj('jegyzek', 'Képek és források jegyzéke', [...fej('Képek és források jegyzéke'), T(jegy.slice(0, f).join('\n'), 0.75, 1.6, 5.75, 5.2, p, { valign: 'top', ps: 4 }), T(jegy.slice(f).join('\n'), 6.85, 1.6, 5.75, 5.2, p, { valign: 'top', ps: 4 }), T('Tanórai használatra. Tankönyv és atlasz: Oktatási Hivatal.', 0.75, 6.9, 11.8, 0.3, 10, { italic: true, color: c.halk })]); }

  latszik.length = 0; D.filter((d) => !ki.has(d.id)).forEach((d, i) => { d.sorsz = i + 1; const s = d.bg === c.sotet; if (i && !d.id.startsWith('terkep')) d.p.push(T(`KorTér  ·  ${i + 1}`, 10.6, 7.2, 2.1, 0.22, 9.5, { color: s ? '8FA0BC' : c.halk, align: 'right' })); });
  return D;
}

// ---- PowerPoint ----
export async function pptxKeszit(D, kepAdat, fileName) {
  const { default: P } = await import('pptxgenjs');
  const x = new P(); x.layout = 'LAYOUT_WIDE'; x.title = D[0]?.cim || 'KorTér'; x.company = 'KorTér';
  let hiany = 0;
  for (const d of D) {
    const s = x.addSlide(); s.background = { color: d.bg }; if (d.jegyzet) s.addNotes(d.jegyzet);
    for (const e of d.p) {
      const b = { x: e.x, y: e.y, w: e.w, h: e.h };
      if (e.k === 'rect' || e.k === 'oval' || e.k === 'nyil') s.addShape(e.k === 'oval' ? 'ellipse' : e.k === 'nyil' ? 'rightArrow' : e.r ? 'roundRect' : 'rect', { ...b, fill: { color: e.fill }, line: e.line ? { color: e.line, width: 1 } : { color: e.fill, width: 0 }, ...(e.r ? { rectRadius: e.r } : {}) });
      else if (e.k === 'vonal') s.addShape('line', { x: Math.min(e.x1, e.x2), y: Math.min(e.y1, e.y2), w: Math.abs(e.x2 - e.x1), h: Math.abs(e.y2 - e.y1), flipV: (e.x2 - e.x1) * (e.y2 - e.y1) < 0, line: { color: e.color, width: 2 } });
      else if (e.k === 'img') { const k = await kepAdat(e.kep, e.fit === 'cover' ? e.w / e.h : 0); if (!k) { hiany += 1; continue; } s.addImage({ ...b, data: k.data, altText: e.kep.cim }); }
      else if (e.k === 'text') {
        const o = { ...b, margin: 0, fontFace: e.font, fontSize: e.size, color: e.color, bold: !!e.bold, italic: !!e.italic, align: e.align || 'left', valign: e.valign || 'top', ...(e.sp ? { charSpacing: e.sp } : {}), ...(e.ps ? { paraSpaceAfter: e.ps } : {}) };
        s.addText(Array.isArray(e.text) ? e.text.map((r) => ({ text: r.t, options: { bold: !!r.b, ...(r.color ? { color: r.color } : {}) } })) : e.text, o);
      }
    }
  }
  await x.writeFile({ fileName });
  return hiany;
}
