// A földrajzi fogalmak és topográfiai nevek altémája a hivatalos jegyzék számozása szerint (public/data/besorolas.json),
// és a darabszámok a felkészítőbe (src/felkeszito/kovetelmeny-foldrajz.js). Futtatás: node tools/felkeszito/foldrajz.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const BES = 'public/data/besorolas.json'; const KOV = 'src/felkeszito/kovetelmeny-foldrajz.js';
const nyers = readFileSync(BES, 'utf8'); const bes = JSON.parse(nyers); const lex = JSON.parse(readFileSync('public/data/lexika.json', 'utf8')).filter((x) => x.s === 'foldrajz');
const ids = bes.temak.filter((t) => t[3] === 'f').map((t) => t[0]);
const TOPO = [[/^1\./, /Óceán|áramlás/, 'F03_3'], [/^1\./, /lemez|szerkezeti/, 'F03_1'], [/^1\./, /Földrészek/, 'F09_1'], [/^1\./, /./, 'F01_1'], [/^2\./, /./, 'F09_5'], [/^3\./, /./, 'F09_6'], [/^4\./, /./, 'F09_3'], [/^5\./, /./, 'F09_2'],
  [/^6\./, /Tájak|Vízrajz|részei/, 'F08_1'], [/^6\./, /./, 'F08_4'], [/^7\./, /Vízrajz/, 'F07_2'], [/^7\./, /Nemzeti parkok/, 'F07_7'], [/^7\./, /Megyék|régiók/, 'F07_6'], [/^7\./, /./, 'F07_5']];
const EGYEDI = { 1: 'F01_1', 2: 'F02_1', 4: 'F04_8', 5: 'F05_2', 6: 'F06_2', 10: 'F10_1' };
export function altema(x, mostani = []) {
  if (x.c === 'topográfia') return TOPO.find(([t, m]) => t.test(x.tk) && m.test(x.tm))[2];
  const m = /(\d+)\.(\d+)/.exec(x.tm); if (m) return `F${m[1].padStart(2, '0')}_${m[2]}`;
  const e = /^Az? (\d+)\. tém/.exec(x.tm); if (e) return EGYEDI[e[1]];
  return mostani.find((a) => a.startsWith('F10')) || 'F10_4';
}
const db = Object.fromEntries(ids.map((i) => [i, [0, 0]])); let valt = 0;
for (const x of lex) {
  const e = bes.elemek[x.id]; const uj = altema(x, e[0]); if (!ids.includes(uj)) throw new Error(`${x.id} ${uj}`);
  const l = x.c === 'topográfia' ? [uj] : [uj, ...e[0].filter((a) => a !== uj)]; if (l.join() !== e[0].join()) valt += 1; e[0] = l; db[uj][x.l === 'emelt' ? 1 : 0] += 1;
}
writeFileSync(BES, JSON.stringify(bes) + (nyers.endsWith('\n') ? '\n' : ''));
writeFileSync(KOV, readFileSync(KOV, 'utf8').replace(/LEXIKA_DB_F = .*;/, `LEXIKA_DB_F = ${JSON.stringify(db)};`));
console.log(valt, 'elem altémája változott', JSON.stringify(db));
