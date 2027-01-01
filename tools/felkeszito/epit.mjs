// A felkészítő követelménylistája (src/felkeszito/kovetelmeny.js) az esszék hivatalos követelményszövegéből és a lexika besorolásából.
// Futtatás az alkalmazás gyökeréből: node tools/felkeszito/epit.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const J = (f) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'));
const bes = J('besorolas');
const tiszta = (s) => s.replace('16-17.században', '16–17. században').replace('16- 17. század', '16–17. század').replace('1944 márciusig', '1944 márciusáig')
  .replace('római építészet öröksége', 'római építészet').replace('vármegyeszervezet', 'megyeszervezet').replaceAll(';', ',').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
const R = J('esszek').filter((e) => e.id.startsWith('e')).map((e) => [e.id, bes.esszek[e.id][0][0], e.level, tiszta(e.req)]);
const db = Object.fromEntries(bes.temak.filter((t) => t[3] === 't').map(([id]) => [id, [0, 0]]));
for (const x of J('lexika')) if (x.s === 'tortenelem') db[bes.elemek[x.id][0][0]][x.l === 'emelt' ? 1 : 0] += 1;
writeFileSync('src/felkeszito/kovetelmeny.js', `// A történelem érettségi hivatalos követelményei (részletes követelményrendszer), altémánként. Készíti: tools/felkeszito/epit.mjs
// KOVETELMENY: [az esszé azonosítója, altéma, szint, követelmény]
export const KOVETELMENY = [
${R.map((r) => `  ${JSON.stringify(r)},\n`).join('')}];
// altémánként a kötelező lexika (fogalom, személy, évszám, hely) darabszáma: [közép, emelt szintű többlet]
export const LEXIKA_DB = ${JSON.stringify(db)};
`);
console.log(`${R.length} követelmény, ${Object.keys(db).length} altéma`);
