// Évszámok felismerése magyar szövegben: 1848, 1848–49, 1848/49, 1526–1541, 1848. március 15., Kr. e. 753,
// Kr. e. 264–146, Kr. e. 27 – Kr. u. 14, Kr. e. 5. század. Mennyiség (3000 m, 1200 fő) és tagolt szám (350 000) nem évszám.

const HO = '(?:január|február|március|április|május|június|július|augusztus|szeptember|október|november|december)\\p{L}*';
const KOT = '\\s?[–—-]\\s?';
const ERA = '(?:Kr|Kr\\.\\s?sz|K)\\.\\s?[eu]\\.|i\\.\\s?(?:e|sz)\\.|Krisztus (?:előtt|után)';
const SZ = '(?:\\d{1,3}(?:[  .]\\d{3})+|\\d{1,5})(?!\\d)';
const EGYSEG = '(?:\\.?\\s?(?:sz\\.(?!\\s?u)|század|évezred|évtized)\\p{L}*)';
const ERAS = `(?:${ERA})\\s?(?:${SZ}|[IVX]+)(?:${KOT}(?:(?:${ERA})\\s?)?(?:${SZ}|[IVX]+(?=\\.)))?${EGYSEG}?`;
const DATUM = `(?:\\.\\s?${HO}(?:(?:\\s\\d{1,2}(?!\\d))?${KOT}(?:\\d{4}\\.\\s?)?${HO})?(?:\\s\\d{1,2}(?!\\d)(?:${KOT}\\d{1,2}(?!\\d))?)?)?`;
const EV = `(?:\\d{3,4}|\\d{2}(?=[–—-]\\d{3}\\)))(?!\\d)(?:/\\d{2,4}(?!\\d))?(?:${KOT}\\d{2,4}(?!\\d)(?:/\\d{2,4}(?!\\d))?){0,2}${DATUM}`;

// az évszám után álló mértékegység vagy számolt dolog: akkor mennyiség
const MERTEK = /^(?:[-–]?(?:es|as|os|ös)?\s?(?:m|km|cm|mm|dm|t|kg|g|l|ha|K|W|kW|MW|GW|kcal|0?C|kWh|MWh|TWh|hPa|Ft|USD|EUR|db|dl|ml)(?:²|³|2|3)?(?![\p{L}\d])|\s?[%‰°€$£×]|\s?(?:méter|kilométer|centiméter|milliméter|négyzet|köb|tonna|kilogramm|liter|hektár|hold|fok|százalék|ezrelék|darab|ezer|millió|milliárd|fő(?!\p{L})|fős|főt|főre|főn|ember|lakos|katon|gyalogos|lovas|harcos|hajó|tank|repülő|ágyú|család|jobbágy|falu|telepes|település|telek|lélek|lelk|áldozat|halott|zsidó[tk]?(?!\p{L})|magyar\s(?:katon|zsidó)|munkás|diák|tanuló|forint|dollár|euró|korona|arany|dénár|frank|font|pengő|márka|rubel|éves?(?!\p{L})|évvel|éven|évnyi|évente|évig|óra|órá|perc|másodperc|nap(?!\p{L}|óleon)|napos|napig|oldal|szó(?!\p{L})|szav|példány|képviselő|mandátum|küldött|sziget|vulkán|tó(?!\p{L})|faj(?!\p{L})|fajta|féle|rizs|cikk|robot|apró|nemes(?!\p{L})|főnemes|kisebb|nagyobb|további|különböző|körüli\s(?:lakos|fő|ember)))/u;
const BECSLES = /(?:Natura|mintegy|kevesebb mint|közel|több mint|több,? mint|csaknem|majdnem|legalább|legfeljebb|összesen|további|alig|közel\p{L}*|átlagosan|\+)\s*$/iu;
const RAG = /^(?:-(?:ban|ben|t[óő]l|ig|r[ae]|b[óő]l|i|[ae]s|os|ös)(?!\p{L})(?!\s(?:tanács|BMI|fős|létszám))|\.?\s(?:évben|évtől|évek|körül|óta|után|előtt|táján|elején|végén|nyarán|őszén|tavaszán|telén|között|és\s\d{3,4}\sközött)(?!\p{L}))/u;

// szigoru: földrajzi szövegben háromjegyű szám csak Kr. e. / Kr. u. mellett évszám (ott jellemzően adat)
export function evszamKereso({ szigoru = false, ismert = [] } = {}) {
  const ERARE = new RegExp(`(?<![\\p{L}\\d])(?:${ERAS})`, 'gu');
  const EVRE = new RegExp(`(?<![\\p{L}\\d]|\\d[.,:/–-]|[-/§#])${EV}`, 'gu');
  const tudott = new Set(ismert.flatMap((t) => String(t).match(/\d{3}(?!\d)/g) || []));
  const jo = (t, m) => {
    const elott = t.slice(Math.max(0, m.index - 24), m.index);
    const utan = t.slice(m.index + m[0].length);
    if (/^\d/.test(utan) || /^[.,:  ]\d{3}(?!\d)/.test(utan) || /^,\d/.test(utan)) return false;
    const [a, b] = (m[0].match(/^(\d+)(?:\/\d+)?(?:\s?[–—-]\s?(\d+))?/) || []).slice(1);
    if (a.length === 3 && /\d[ \u00a0.]$/.test(elott)) return false; // a 350 000 vége
    const n = Number(a); const van = m[0].length > (a + (b ? ` ${b}` : '')).length + 2; // dátummal együtt
    if (n > 2100) return false;
    if (n < 100) return !szigoru && /\($/.test(elott); // Traianus (98–117)
    if (b) { const v = b.length < a.length ? Number(a.slice(0, a.length - b.length) + b) : Number(b); if (v > 2100 || v < n) return false; }
    if (van) return true;
    if (MERTEK.test(utan)) return false;
    if (BECSLES.test(elott) && !/^-(?:ban|ben|t[óő]l|ig)/.test(utan)) return false;
    if (a.length === 4) return true;
    const zarojel = /\($/.test(elott) && /^[),;]/.test(utan);
    if (szigoru) return Boolean(b && b.length === 4 && zarojel);
    return tudott.has(a) || RAG.test(utan) || Boolean(b && b.length >= 3) || zarojel
      || /^:\s/.test(utan) || (/[,>]\s$/.test(elott) && /^\s*(?:$|[\t)])/.test(utan)) || (/\d{3} és $/.test(elott) && /^[).,;]/.test(utan));
  };
  const kov = (re, t, tol, ok) => { re.lastIndex = tol; let m; while ((m = re.exec(t))) { if (ok(t, m)) return m; re.lastIndex = m.index + m[0].match(/^\d+|^./u)[0].length; } return null; };
  return {
    lastIndex: 0,
    // a RegExp.exec mintájára: a lastIndex utáni első évszám
    exec(t) {
      const e = kov(ERARE, t, this.lastIndex, () => true);
      const y = kov(EVRE, t, this.lastIndex, jo);
      return !y || (e && e.index <= y.index) ? e : y;
    },
  };
}

export function evszamok(t, opts) {
  const k = evszamKereso(opts); const out = []; let m;
  while ((m = k.exec(t))) { out.push(m[0]); k.lastIndex = m.index + m[0].length; }
  return out;
}
