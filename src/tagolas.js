// A tananyag nyers (markdown) szövegének tagolása: alcímek, rövid bekezdések, felsorolások, táblázatok.
// Tiszta függvények, böngésző nélkül is tesztelhetők. Szöveg nem veszhet el közben.

const ROVIDITES = /(?:^|[\s(„"])(?:Kr|e|u|pl|kb|sz|szd|ill|stb|ún|dr|Dr|ifj|id|özv|Szt|St|vö|ld|uo|ti|km|m|cca|kk|old|évf|márc|jan|febr|ápr|jún|júl|aug|szept|okt|nov|dec|\p{Lu}|[IVXLCDM]+|\d+)\.$/u;
const nyitott = (s) => ((s.match(/\*\*/g) || []).length % 2) || ((s.replace(/\*\*/g, '').match(/\*/g) || []).length % 2);

// mondatok: rövidítés (Kr. e.), sorszám (II. Rákóczi, 1848. március) és félbevágott kiemelés után nem vág
export function mondatok(szoveg) {
  const t = String(szoveg || '').replace(/\s+/g, ' ').trim();
  const out = [];
  let kezd = 0;
  const re = /[.!?…]+["”»)*]*(?=\s)/g;
  let m;
  while ((m = re.exec(t))) {
    const veg = m.index + m[0].length;
    const eddig = t.slice(kezd, veg);
    if (!/^\s["„»(*[–-]*[\p{Lu}\d]/u.test(t.slice(veg))) continue;
    if (/^\.["”»)]*$/.test(m[0]) && ROVIDITES.test(t.slice(kezd, m.index + 1))) continue;
    if (nyitott(eddig)) continue;
    out.push(eddig.trim());
    kezd = veg;
  }
  if (t.slice(kezd).trim()) out.push(t.slice(kezd).trim());
  return out;
}

// hosszú bekezdésből legfeljebb három mondatos rövid bekezdések
export function rovidBekezdesek(szoveg) {
  const out = [];
  let cur = [];
  for (const s of mondatok(szoveg)) {
    if (cur.length && (cur.length >= 3 || cur.join(' ').length > 340)) { out.push(cur); cur = []; }
    cur.push(s);
  }
  if (cur.length) out.push(cur);
  return out; // bekezdésenként a mondatok tömbje
}

const UL = /^\s*[-*•]\s+(.+)$/;
const OL = /^\s*(\d{1,3})[.)]\s+(?!(?:ábra|dia|kép|táblázat|tétel|pont|évfolyam|osztály)(?![\p{L}]))(.+)$/u;
const FEJ = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*$/;
const SOR = (l) => /\S\s*\|\s*\S/.test(l) || /^\s*\|.*\|\s*$/.test(l);
const cellak = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((x) => x.trim());

// szakaszok: { szint, cim, blokkok: [{ t: 'p', mondatok } | { t: 'ul'|'ol'|'sorok', elemek } | { t: 'tabla', fej, sorok } | { t: 'idezet', szoveg }] }
export function szakaszok(body) {
  // a PowerPoint nyíl jele (Wingdings) a böngészőben üres négyzet volna
  const lines = String(body || '').replace(/\r/g, '').replace(/\uF0E0/g, '→').split('\n');
  const secs = [];
  let cur = { szint: 0, cim: null, blokkok: [] };
  let buf = [];
  const zar = () => { if (cur.cim || cur.blokkok.length) secs.push(cur); };
  const flush = () => {
    const sorok = buf; buf = [];
    // egymás alatti rövid sorok (diavázlat) külön sorban maradnak, nem folynak össze
    let rovid = [];
    const rovidZar = () => {
      if (rovid.length > 1) cur.blokkok.push({ t: 'sorok', elemek: rovid });
      else if (rovid.length) cur.blokkok.push({ t: 'p', mondatok: mondatok(rovid[0]) });
      rovid = [];
    };
    for (const s of sorok) {
      if (s.length <= 170) { rovid.push(s); continue; }
      rovidZar();
      for (const m of rovidBekezdesek(s)) cur.blokkok.push({ t: 'p', mondatok: m });
    }
    rovidZar();
  };
  for (let i = 0; i < lines.length; i += 1) {
    const l = lines[i];
    if (!l.trim()) { flush(); continue; }
    const f = l.match(FEJ);
    if (f) { flush(); zar(); cur = { szint: f[1].length, cim: f[2].trim(), blokkok: [] }; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { flush(); continue; }
    if (SOR(l) && i + 1 < lines.length && SOR(lines[i + 1])) {
      const t = [];
      while (i < lines.length && SOR(lines[i])) { t.push(lines[i]); i += 1; }
      i -= 1;
      if (/^\[Táblázat\]$/.test(buf[buf.length - 1] || '')) buf.pop(); // a diaimport jelölése, a táblázat maga látszik
      flush();
      const rows = t.filter((x) => !/^[\s|:-]+$/.test(x)).map(cellak);
      cur.blokkok.push({ t: 'tabla', fej: rows[0], sorok: rows.slice(1) });
      continue;
    }
    if (/^\s*>\s*\S/.test(l)) { flush(); cur.blokkok.push({ t: 'idezet', szoveg: l.replace(/^\s*>\s*/, '').trim() }); continue; }
    const u = l.match(UL); const o = l.match(OL);
    if (u || o) {
      flush();
      const t = u ? 'ul' : 'ol';
      let b = cur.blokkok[cur.blokkok.length - 1];
      if (b?.t !== t || (o && Number(o[1]) === 1)) { b = { t, elemek: [], ...(o ? { szamok: [] } : {}) }; cur.blokkok.push(b); }
      b.elemek.push((u ? u[1] : o[2]).trim());
      if (o) b.szamok.push(Number(o[1]));
      continue;
    }
    // behúzott sor a listaelem folytatása
    const b = cur.blokkok[cur.blokkok.length - 1];
    if (/^\s{2,}\S/.test(l) && !buf.length && (b?.t === 'ul' || b?.t === 'ol')) { b.elemek[b.elemek.length - 1] += ` ${l.trim()}`; continue; }
    buf.push(l.replace(/\s+/g, ' ').trim());
  }
  flush(); zar();
  return secs;
}

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// soron belüli jelölés: vastag, dőlt, hivatkozás. A vastag <b>, hogy a kiemelő a belsejében is színezhessen.
export function soron(s) {
  const link = (url, szo) => `<a href="${url}" target="_blank" rel="noreferrer">${szo}</a>`;
  return esc(s)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<)]+)/g, (m, szo, url, nyers) => (url ? link(url, szo) : link(nyers, nyers)))
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
}

// egy bekezdés: az első mondat a kulcsmondat. Egymondatos bekezdésben nincs mit kiemelni, különben minden vastag lenne.
export function bekezdesHtml(mond, jelol = soron) {
  if (mond.length < 2) return jelol(mond[0]);
  return `<b class="tt-key">${jelol(mond[0])}</b> ${jelol(mond.slice(1).join(' '))}`;
}

// a leírás csak technikai adat (diaszám, fájl), nem tartalmi összefoglaló
export const technikaiLeiras = (s) => /^(PowerPoint-diasor|Szóbeli érettségi tétel)/.test(String(s || '').trim());

// a PDF-ből kinyert lecke (structure() szakaszai) ugyanabba a szerkezetbe; jelol(szoveg, bekezdes) írja vissza a tankönyv félkövér/dőlt szavait.
// nezet: 'tagolt' (rövid bekezdések kulcsmondattal) | 'pontok' (mondatonként egy pont)
export function pdfSzakaszok(secs, jelol, nezet = 'tagolt') {
  return (secs || []).map((s) => {
    const blokkok = [];
    const pont = (html) => {
      const b = blokkok[blokkok.length - 1];
      if (b?.t === 'ul') b.html.push(html); else blokkok.push({ t: 'ul', html: [html] });
    };
    for (const p of s.paras || []) {
      const j = (x) => jelol(x, p);
      if (p.bullet) pont(j(p.t));
      else if (nezet === 'pontok') mondatok(p.t).forEach((m) => pont(j(m)));
      else rovidBekezdesek(p.t).forEach((m) => blokkok.push({ t: 'p', html: bekezdesHtml(m, j) }));
    }
    return { szint: s.level === 1 ? 2 : 3, cim: s.h || null, blokkok };
  });
}
