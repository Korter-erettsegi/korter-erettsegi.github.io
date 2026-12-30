// Óradiasor – tiszta válogató logika (böngésző és hálózat nélkül tesztelhető):
// melyik kép, térkép, forrás melyik leckerészhez illik, és hogyan lesz a jegyzetből rövid diaszöveg.
import { norm } from '../kovetelmeny.js';

const STOP = new Set('magyar magyarország ország század között szerint alapján során miatt ellen korabeli készült ábrázolás részlet melyik milyen hogyan miért mutasd nevezd határozd keress jellemezd vesd össze forrás térkép ábra segítségével emelt szint volt voltak lett lettek azonban valamint illetve évek között után előtt király királyi nagy első második legfontosabb történelmi tankönyv térbeli elhelyezkedése főre jutó szerepe változása aránya megoszlása kialakulása leegyszerűsített néhány különböző legnagyobb kapcsolat összefüggés részesedés területén országok országai világ jelentős közötti számának alakulása'.split(' ').map((w) => w.slice(0, 6)));
// szótövek (a ragok levágásával): 6 betűs szóeleje
export const stems = (t) => new Set((norm(t).match(/[a-záéíóöőúüű]{4,}|\d{3,4}/g) || []).map((w) => w.slice(0, 6)).filter((w) => !STOP.has(w)));
export function rokon(a, b) {
  const A = a instanceof Set ? a : stems(a); const B = b instanceof Set ? b : stems(b);
  let n = 0; A.forEach((w) => { if (B.has(w)) n += /\d/.test(w) ? 1.5 : 1; });
  return n;
}

const EMELT = /^\s*Emelt szint(?:en)?\s*[:–-]\s*/i;
// mondatokra bontás; a rövidítések („Kr. e.”), sorszámok („I. Lajos”, „1456. július”) pontja nem mondatvég
const NEMVEG = /(?:^|[\s(„–-])(?:Kr|[Kk]b|[Pp]l|ún|Szt|stb|[Dd]r|ill|sz|old|u|e|i|id|ifj|[IVXLC]+|\d{1,4})\.$/;
export function mondatok(t) {
  const w = String(t || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const out = []; let cur = '';
  w.forEach((x, i) => {
    cur = cur ? `${cur} ${x}` : x;
    const nx = w[i + 1];
    if (!nx || (/[.!?][”"»)]?$/.test(x) && !NEMVEG.test(cur) && /^[A-ZÁÉÍÓÖŐÚÜŰ„"(\d[]/.test(nx))) { out.push(cur); cur = ''; }
  });
  return out;
}

// vágás szóhatáron, tagmondat végén, ha lehet
export function rovid(t, n) {
  const s = String(t || '').replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const r = s.slice(0, n); const k = Math.max(r.lastIndexOf(', '), r.lastIndexOf('; '), r.lastIndexOf(' – '));
  return k > n * 0.6 ? `${r.slice(0, k)}…` : `${r.slice(0, r.lastIndexOf(' '))}…`;
}

// egy jegyzetsorból diapontok: pontonként egy teljes mondat, legfeljebb 4 pont; a teljes szöveg az előadói jegyzetbe kerül
export function pontok(notes, { level = 'emelt', max = 4, hossz = 160 } = {}) {
  return (notes || []).map((n) => ({ e: EMELT.test(n), t: String(n).replace(EMELT, '') }))
    .filter((x) => level !== 'kozep' || !x.e)
    .sort((a, b) => a.e - b.e).slice(0, max)
    .map((x) => { const m = mondatok(x.t); let t = m[0] || ''; if (m[1] && !EMELT.test(m[1]) && t.length + m[1].length < hossz - 25) t = `${t} ${m[1]}`; t = rovid(t, hossz); return { t: t.charAt(0).toUpperCase() + t.slice(1), e: x.e }; });
}

// szöveges forrás: idézet + forrásmegjelölés; hosszú szövegből egész mondatok, […] jelöléssel
export function idezet(body, n = 620) {
  const lines = String(body || '').split('\n').map((l) => l.trim()).filter(Boolean);
  // több egymás utáni idézetnél az elsőt vesszük, a SAJÁT forrásmegjelölésével; a teljes szöveg a jegyzetbe kerül
  const vege = lines.findIndex((l, i) => i && /^\(.*\)$/.test(l));
  let cite = vege > 0 ? lines[vege] : ''; let full = (vege > 0 ? lines.slice(0, vege) : lines).join('\n');
  const minden = vege > 0 && vege < lines.length - 1 ? lines.join('\n') : '';
  const veg = !cite && full.match(/^([\s\S]+?[”"».!?])\s*(\([^()]{4,160}\))$/); if (veg) { [, full, cite] = veg; }
  if (full.length <= n) return { text: full, cite, full: minden || full, vagott: !!minden };
  let text = '';
  for (const m of mondatok(full)) { if (text && text.length + m.length > n) break; text = text ? `${text} ${m}` : m; }
  if (text.length > n * 1.25) text = rovid(text, n).replace(/…$/, '');
  const nyit = (text.match(/„/g) || []).length > (text.match(/”/g) || []).length;
  return { text: /”$/.test(text) ? text.replace(/”$/, ' […]”') : `${text} […]${nyit ? '”' : ''}`, cite, full: minden || full, vagott: true };
}

// a képek szétosztása a leckerészek között: mindig a legjobban egyező pár kerül össze; egy kép csak egyszer szerepel
export function kiosztas(reszek, kepek, min = 1.15) {
  const R = reszek.map((r) => stems(`${r.cue} ${r.cue} ${(r.notes || []).join(' ')}`)); const C = reszek.map((r) => stems(r.cue));
  // a minden részben előforduló szavak (pl. az ország neve) alig számítanak
  const df = new Map(); R.forEach((r) => r.forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const suly = (a, b) => { let n = 0; a.forEach((w) => { if (b.has(w)) n += (/\d/.test(w) ? 0.8 : 1) / df.get(w) ** 0.8; }); return n; };
  const par = [];
  kepek.forEach((k, ki) => {
    const s = stems(k.cim); const q = stems(k.kerdes);
    R.forEach((r, ri) => { const p = suly(s, r) * 2 + rokon(s, C[ri]) * 2 + suly(q, r) * 0.4 + (k.fajta === 'kep' ? 0.2 : 0); if (p >= min) par.push({ p, ki, ri }); });
  });
  par.sort((a, b) => b.p - a.p);
  const out = reszek.map(() => null); const van = new Set();
  par.forEach(({ ki, ri }) => { if (!out[ri] && !van.has(ki)) { out[ri] = kepek[ki]; van.add(ki); } });
  return { par: out, maradek: kepek.filter((_, i) => !van.has(i)) };
}

// a lecke térképei közül a témához legközelebbiek
export function terkepSor(maps, meta, szoveg) {
  const T = stems(meta.title); const S = stems(szoveg);
  const ev = (t) => (String(t).match(/\d{3,4}/g) || []).map(Number).map((y) => (/Kr\. e\./.test(t) ? -y : y));
  return maps.map((m, i) => {
    const y = ev(m.cim); let p = rokon(m.cim, T) * 2 + rokon(m.cim, S) - i * 0.4;
    if (y.length && meta.from != null) { const a = Math.min(...y); const b = Math.max(...y); const v = meta.to ?? meta.from; const k = (a + b) / 2; p += k >= meta.from && k <= v ? 3 : b >= meta.from && a <= v ? 0.5 : -1.5; }
    return { ...m, p };
  }).sort((a, b) => b.p - a.p);
}

// név ↔ lexikon: „I. (Jagelló) Ulászló” = „I. Ulászló”, „Károly Róbert” = „I. (Anjou) Károly (Róbert)”
export const nevKulcs = (n) => norm(String(n).replace(/\([^)]*\)/g, ' ')).replace(/\s+/g, ' ');
export function lexTalalat(nev, lista) {
  const k = nevKulcs(nev); const full = norm(nev);
  return lista.find((x) => nevKulcs(x.t) === k || norm(x.t) === full) || null;
}

// időrend: legfeljebb n esemény úgy, hogy a lecke eleje és vége is benne legyen; a középszintű elemek előnyben
export function idorend(dates, n = 7) {
  const d = [...(dates || [])].filter((x) => x.when && x.e).sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
  if (d.length <= n) return d;
  const ev = new Map(); const ism = d.map((x) => { const k = ev.get(x.year) || 0; ev.set(x.year, k + 1); return k; });
  const fontos = d.map((x, i) => ({ i, p: (x.p || 0) * 0.2 - ism[i] * 1.5 + (x.lvl === 'kozep' ? 2 : x.lvl ? 1 : 0) + (i === 0 || i === d.length - 1 ? 1.5 : 0) })).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, n);
  return fontos.map((x) => x.i).sort((a, b) => a - b).map((i) => d[i]);
}

// öt ellenőrző kérdés: lehetőleg különböző fajtájúak
export function kviz(q, n = 5) {
  const jo = (q || []).filter((x) => x.q && x.o?.length >= 3 && x.o.length <= 4 && x.o[x.c] != null);
  const out = []; const cats = new Set();
  jo.forEach((x) => { if (out.length < n && !cats.has(x.cat)) { out.push(x); cats.add(x.cat); } });
  jo.forEach((x) => { if (out.length < n && !out.includes(x)) out.push(x); });
  return out;
}

// gondolatébresztő nyitókérdés: „miért / hogyan” kérdés a jegyzetből
export function nyitoKerdes(reszek, cim = '') {
  const all = (reszek || []).flatMap((r) => r.q || []); const T = stems(cim);
  const p = (q) => rokon(q, T) * 2 + (/^Miért/.test(q) ? 1.6 : /^(Hogyan|Mi tette|Mivel)/.test(q) ? 1 : 0) + Math.min(60, q.length) / 60;
  return all.map((q, i) => ({ q, p: p(q) - i * 0.01 })).sort((a, b) => b.p - a.p)[0]?.q || '';
}

// a követelménylistából a szövegegyezés alapján pótolt elemek közül a túl általánosak és a csak melléknévvel egyezők kiesnek
const ALTALANOS = new Set('király szent fejedelem herceg nemes nemesség pápa püspök háború béke állam város falu törvény adó kereskedelem ipar mezőgazdaság társadalom gazdaság politika vallás egyház kultúra birodalom császár hadsereg jobbágy földesúr paraszt polgár párt választás kormány parlament tenger óceán sziget félsziget vidék övezet kőzet talaj forrás termelés terület csapadék folyó hegység síkság alföld nemzet népesség szállítás nyersanyag energia levegő hőmérséklet település főváros munkanélküli szél víz'.split(' '));
export function szures(ch, raw, szoveg, lex) {
  const t = ` ${nevKulcs(szoveg)} `; const eredeti = (l, k) => new Set((l || []).map((x) => norm(x[k])));
  const P = eredeti(raw?.people, 'n'); const C = eredeti(raw?.concepts, 't'); const E = eredeti(raw?.places, 'n');
  const teljes = (x, nev, c) => { const l = (lex || []).find((y) => y.c === c && norm(y.t) === norm(nev)); const m = l ? mondatok(l.x) : []; return l && (!x.x || l.x.startsWith(String(x.x).slice(0, 40))) ? (m[0].length < 70 && m[1] ? `${m[0]} ${m[1]}` : m[0]) : x.x; };
  const cimek = norm((ch.outline || []).map((o) => o.h).join(' | '));
  // önálló szóként (legfeljebb raggal) szerepeljen: a „Szovjetunió” szóból ne legyen „szovjet” fogalom
  const szoban = (n) => { const k = norm(n); if (k.includes(' ') || k.includes('(')) return true; let i = t.indexOf(` ${k}`); while (i >= 0) { const v = t.slice(i + 1 + k.length).match(/^[^ ]*/)[0]; if (v.length <= 4 && !v.startsWith('uni')) return true; i = t.indexOf(` ${k}`, i + 1); } return false; };
  const people = ch.people.filter((x) => P.has(norm(x.n)) || (!/^az? /i.test(x.n) && t.includes(` ${nevKulcs(x.n)}`))).map((x) => ({ ...x, x: teljes(x, x.n, 'személy') }));
  const concepts = ch.concepts.filter((x) => C.has(norm(x.t)) || (norm(x.t).length > 4 && szoban(x.t) && (!ALTALANOS.has(norm(x.t)) || cimek.includes(norm(x.t))))).map((x) => ({ ...x, x: teljes(x, x.t, 'fogalom') }));
  // a lecke leginkább saját elemei előre: szerepel-e részcímben, és hányszor említi a jegyzet
  const fontos = (n) => { const k = norm(n).slice(0, Math.max(5, norm(n).length - 2)); return (cimek.includes(k) ? 4 : 0) + Math.min(5, t.split(k).length - 1) + Math.min(2, k.length / 12); };
  concepts.sort((a, b) => C.has(norm(b.t)) - C.has(norm(a.t)) || fontos(b.t) - fontos(a.t));
  const places = ch.places.filter((x) => E.has(norm(x.n)) || t.includes(` ${norm(x.n)}`)).map((x) => ({ ...x, x: teljes(x, x.n, 'topográfia') })).sort((a, b) => E.has(norm(b.n)) - E.has(norm(a.n)) || fontos(b.n) - fontos(a.n));
  const ED = eredeti(raw?.dates, 'when'); const EY = new Set((raw?.dates || []).map((x) => x.year)); const mon = mondatok(szoveg);
  const dates = ch.dates.map((d) => ({ ...d, p: Math.max(0, ...mon.filter((m) => m.includes(String(Math.abs(d.year)))).map((m) => rokon(m, d.e))) })).filter((d) => ED.has(norm(d.when)) || EY.has(d.year) || d.p >= 2.5).map((d) => { const l = (lex || []).find((y) => y.c === 'évszám' && norm(y.t) === norm(d.when)); return l && l.x.startsWith(String(d.e).slice(0, 30)) ? { ...d, e: mondatok(l.x)[0] } : d; });
  // ha a követelménylista szűkre szabta, a fejezet saját feldolgozott adataiból egészítjük ki
  (raw?.dates || []).forEach((d) => { if (dates.length < 7 && d.when && d.e && !dates.some((x) => x.year === d.year)) dates.push(d); });
  (raw?.people || []).forEach((x) => { if (people.length < 6 && x.x && !people.some((y) => nevKulcs(y.n) === nevKulcs(x.n))) people.push(x); });
  const egy = people.filter((x, i) => people.findIndex((y) => nevKulcs(y.n) === nevKulcs(x.n)) === i);
  return { ...ch, people: egy, concepts, places, dates };
}

// arckép a tankönyvből: álló kép, amelynek aláírása a személy nevével kezdődik
export function arckep(nev, kepek) {
  const k = nevKulcs(nev); if (k.length < 5) return null;
  return (kepek || []).find((x) => x.fajta === 'kep' && x.h > x.w * 1.05 && (nevKulcs(x.cim).startsWith(k) || nevKulcs(x.cim.split(/[:(]/)[1] || '').startsWith(k) || (nevKulcs(x.cim).includes(k) && /portr|arckép/i.test(x.cim)))) || null;
}

// ---- Ha egy leckéhez nincs külön kérdéssor vagy ok–következmény lista, a kész jegyzetből és az érettségi lexikonból készül ----
const mag = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const nagybetu = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ok–következmény párok a jegyzet saját mondataiból („X, ezért Y.”, illetve „X. Ezért Y.”)
export function okPar(reszek, n = 4) {
  const out = [];
  reszek.forEach((r, ri) => (r.notes || []).forEach((x) => {
    const M = mondatok(String(x).replace(EMELT, ''));
    M.forEach((m, i) => {
      let a; let b; const g = m.match(/^(.{25,150}), (?:ezért|emiatt|így|ennek következtében) (.{20,150})\.$/);
      if (g) { [, a, b] = g; } else { const k = M[i + 1]?.match(/^(?:Ezért|Emiatt|Ennek következtében) (.{20,150})\.$/); if (k && m.length >= 25 && m.length <= 160) { a = m.replace(/\.$/, ''); [, b] = k; } }
      // önmagukban is érthető mondatok kellenek: névmással kezdődő ok vagy következmény nem jó
      if (!a || /^(Ez|Ezt|Ezek|Az ilyen|Ilyen|Itt|Ott|Ők|Ő|Azok|Aki|Ami|De|És|Majd|Innen|Emiatt|Ezért|Így|Ekkor|Erre|Ehhez)\b/.test(a) || /^(ez|ezt|ezek|azok|azt|ő|ők|ide|oda|itt|ott|jött)\b/.test(b) || (a.match(/[„(]/g) || []).length !== (a.match(/[”)]/g) || []).length) return;
      if (!out.some((o) => o.cause === a)) out.push({ cause: nagybetu(a), effect: nagybetu(b), ri });
    });
  }));
  // lehetőleg minden leckerészből egy
  const sor = []; const volt = new Set(); out.forEach((o) => { if (!volt.has(o.ri)) { volt.add(o.ri); sor.push(o); } }); out.forEach((o) => { if (!sor.includes(o)) sor.push(o); });
  return sor.slice(0, n).sort((a, b) => a.ri - b.ri).map(({ cause, effect }) => ({ cause, effect }));
}

// feleletválasztós kérdések az érettségi lexikonból: a helyes válasz a lecke eleme, a többi ugyanannak a témakörnek más, valós eleme
const ERZEKENY = /népirt|holok|zsid|gettó|nyilas|deport|haláltábor|koncentrációs|endlösung/i; // ezek nem lehetnek „rossz válaszként” kitöltők
export function potKviz(ch, lex, n = 8) {
  const Q = []; const valaszt = (jo, jelolt, kulcs) => jelolt.map((x) => ({ x, r: mag(kulcs + x) })).sort((a, b) => a.r - b.r).map((x) => x.x).filter((x, i, a) => a.indexOf(x) === i && x !== jo).slice(0, 3);
  const kever = (jo, rossz, kulcs) => { const o = [jo, ...rossz].map((x) => ({ x, r: mag(x + kulcs) })).sort((a, b) => a.r - b.r).map((x) => x.x); return { o, c: o.indexOf(jo) }; };
  const nevek = (lista, nev, c, kerdes, cat) => (lista || []).map((it) => {
    const l = lex.find((y) => y.c === c && norm(y.t) === norm(it[nev])); const le = mondatok(it.x || l?.x || '')[0] || ''; if (!l || le.length < 35 || le.length > 210) return null;
    const S = stems(l.t); if (rokon(le, S) > 0 || norm(le).includes(norm(l.t).slice(0, 6))) return null; // a leírás ne árulja el a választ
    const tars = lex.filter((y) => y.c === c && !ERZEKENY.test(y.t) && y.id !== l.id && (y.tm === l.tm || y.tk === l.tk) && !rokon(y.t, S) && !norm(le).includes(norm(y.t)));
    const kozel = tars.filter((y) => y.tm === l.tm); const r = valaszt(l.t, (kozel.length >= 6 ? kozel : tars).map((y) => y.t), l.id); if (r.length < 3) return null;
    return { q: kerdes(le.replace(/[.]$/, '')), ...kever(l.t, r, l.id), e: '', cat, lvl: l.l };
  }).filter(Boolean);
  const evek = (ch.dates || []).filter((d) => d.year != null && d.e && !d.e.includes(String(Math.abs(d.year)))).map((d) => {
    const mas = lex.filter((y) => y.c === 'évszám' && y.t !== d.when && /^(Kr\. e\. )?\d{1,4}$/.test(y.t)).map((y) => ({ t: y.t, v: (/^Kr/.test(y.t) ? -1 : 1) * Number(y.t.match(/\d+$/)[0]) })).filter((y) => y.v !== d.year).sort((a, b) => Math.abs(a.v - d.year) - Math.abs(b.v - d.year)).slice(0, 9).map((y) => y.t);
    if (!/^(Kr\. e\. )?\d{1,4}$/.test(String(d.when))) return null; const r = valaszt(String(d.when), mas, d.e); if (r.length < 3) return null;
    const v = (t) => (/^Kr/.test(t) ? -1 : 1) * Number(t.match(/\d+$/)[0]); const o = [String(d.when), ...r].sort((a, b) => v(a) - v(b));
    return { q: `Melyik évhez kapcsolódik? ${d.e}`, o, c: o.indexOf(String(d.when)), e: '', cat: 'evszam' };
  }).filter(Boolean);
  const L = [nevek(ch.concepts, 't', 'fogalom', (x) => `Melyik fogalom leírása ez? „${x}”`, 'fogalom'), evek, nevek(ch.people, 'n', 'személy', (x) => `Kiről szól ez a leírás? „${x}”`, 'szemely'), nevek(ch.places, 'n', 'topográfia', (x) => `Melyik földrajzi név leírása ez? „${x}”`, 'topografia')];
  for (let i = 0; Q.length < n && L.some((l) => l[i]); i += 1) L.forEach((l) => { if (l[i] && Q.length < n) Q.push(l[i]); });
  return Q.length >= 3 ? Q : []; // kevés találatnál a jegyzet nyitott kérdései kerülnek a diára
}
