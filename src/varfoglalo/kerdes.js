// A Várfoglaló kérdései a KorTér lexikonjából, a térképhez illő témákból. Egy hadjáratban minden elem legfeljebb egyszer szerepel.
import { shuffle } from '../data.js';
import { makeQuestion } from '../games/pool.js';
import { sorsol } from '../games/tudas.js';

const MAGYAR = ['A magyar nép eredete és az Árpád-kor', 'A középkori Magyar Királyság fénykora', 'A török hódoltság kora Magyarország', 'Magyarország a 18. században', 'A reformkor', 'A forradalom és a szabadságharc', 'A dualizmus kora', 'A Horthy-korszak', 'Háborútól forradalomig', 'Az 1956-os forradalom és szabadságharc', 'A kádári diktatúra', 'A rendszerváltoztatás folyamata', 'Magyarország a 21. században', 'A magyarság és a magyarországi nemzetiségek a 20-21. században'];
const EUROPA = ['A középkori Európa', 'A kora újkor', 'A felvilágosodás kora', 'Az új eszmék és az iparosodás kora', 'A nemzetállamok születése és a szocialista eszmék megjelenése', 'A nagy háború', 'A két világháború között', 'A második világháború', 'A két világrendszer szembenállása', 'A kétpólusú világ és felbomlása'];
const VILAG = ['Civilizáció és államszervezet az ókorban', 'Vallások az ókorban', 'Hódító birodalmak', 'A kora újkor', 'A nagy háború', 'A második világháború', 'A két világrendszer szembenállása', 'A kétpólusú világ és felbomlása', 'A világ a 21. században'];
const TEMA = { magyar: MAGYAR, europa: EUROPA, vilag: VILAG }; export const KEVES = 40;
const magyaros = (i) => /magyar/i.test(`${i.t} ${i.x} ${i.e || ''}`);
// lex: a lexikon, szint: 'kozep' vagy 'kozos' (emelt), tk: választott korszak vagy üres (a térképhez illő témák)
// szuro: ha van, csak a választott lecke, érettségi vagy emelt szóbeli témakör elemei
export function keszlet(lex, terkep, szint = 'kozep', tk = '', szuro = null) {
  const tort = lex.filter((i) => i.s === 'tortenelem' && i.l !== 'alt' && (szint === 'kozos' || i.l === 'kozep'));
  if (szuro) return tort.filter(szuro);
  if (tk) { const l = tort.filter((i) => i.tk === tk); if (l.length >= KEVES) return l; }
  // az emelt szintű kiegészítés témakörei nem térkép szerint tagolódnak: a magyar vonatkozású elemek a magyar térképhez tartoznak
  return tort.filter((i) => (i.l === 'emelt' ? magyaros(i) === (terkep === 'magyar') : TEMA[terkep].includes(i.tm)));
}
// kérdéspakli: legfeljebb két korábbi hiba kerül előre, a többi új. Ha elfogy, a felület a hadjárat végét jelzi (n bőven több, mint amennyi kellhet)
export function pakli(elemek, pool, naplo, n = 90) {
  const elol = sorsol(elemek, Math.min(8, elemek.length), naplo, shuffle); const van = new Set(elol.map((i) => i.id));
  const sor = [...elol, ...shuffle(elemek.filter((i) => !van.has(i.id)))].slice(0, n); let k = 0;
  return { kov() { while (k < sor.length) { const q = makeQuestion(sor[k++], pool, sor[k - 1].c === 'évszám' ? undefined : true); if (q) return q; } return null; }, get marad() { return sor.length - k; } };
}
