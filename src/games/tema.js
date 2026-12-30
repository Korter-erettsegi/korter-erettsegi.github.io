// Melyik lexikontéma tartozik egy játék korszakához (évszám vagy század a szövegben) – a Tudáspróba ebből kérdez
import { parseYear } from './ev.js';

const SAVOK = [
  [-9999, 475, ['Civilizáció és államszervezet az ókorban', 'Vallások az ókorban']],
  [476, 1300, ['A magyar nép eredete és az Árpád-kor', 'A középkori Európa']],
  [1301, 1525, ['A középkori Magyar Királyság fénykora']],
  [1526, 1710, ['A török hódoltság kora Magyarország', 'A kora újkor']],
  [1711, 1799, ['Magyarország a 18. században', 'A felvilágosodás kora']],
  [1800, 1847, ['A reformkor', 'A forradalom és a szabadságharc']],
  [1848, 1849, ['A forradalom és a szabadságharc', 'A reformkor']],
  [1850, 1913, ['A dualizmus kora', 'A nemzetállamok születése és a szocialista eszmék megjelenése']],
  [1914, 1922, ['A nagy háború', 'Az átalakulás évei']],
  [1923, 1938, ['A Horthy-korszak', 'A két világháború között']],
  [1939, 1945, ['A második világháború']],
  [1946, 1955, ['Háborútól forradalomig', 'A két világrendszer szembenállása']],
  [1956, 1988, ['Az 1956-os forradalom és szabadságharc', 'A kádári diktatúra']],
  [1989, 9999, ['A rendszerváltoztatás folyamata', 'Magyarország a 21. században']],
];
export function temaKorbol(szoveg) {
  const s = String(szoveg || '');
  if (/római kor|ókor/i.test(s)) return SAVOK[0][2];
  const ev = parseYear(s.replace(/^\D*?(\d{1,2})[–-](\d{1,2})\. század/, '$1. század'));
  if (ev == null) return SAVOK[SAVOK.length - 1][2];
  return (SAVOK.find(([a, b]) => ev >= a && ev < b + 1) || SAVOK[SAVOK.length - 1])[2];
}
// öt kérdés: két fogalom, egy személy, egy évszám, egy helyszín. Ha a témában nincs ilyen, a korszakból pótolja.
export function otElem(lex, temak, kever) {
  const L = lex.filter((i) => i.s === 'tortenelem' && i.l === 'kozep' && i.x);
  const bent = L.filter((i) => temak.includes(i.tm) || temak.includes(i.tk)); const tk = new Set(bent.map((i) => i.tk)); const kor = L.filter((i) => tk.has(i.tk));
  const ki = [];
  for (const c of ['fogalom', 'évszám', 'topográfia', 'személy', 'fogalom']) {
    const v = (l) => kever(l.filter((i) => i.c === c && !ki.includes(i) && (c !== 'évszám' || i.e)))[0];
    const x = v(bent) || v(kor) || v(L); if (x) ki.push(x);
  }
  return { elemek: ki, kor: L };
}
