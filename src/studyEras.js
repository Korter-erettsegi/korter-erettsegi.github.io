// Korszakhatárok a tanulási idővonalhoz: egyetemes és magyar történelem, két párhuzamos sávban.
// Minden korszaknál a kezdő és a záró évszám a határt jelző eseménnyel.

export const UNIVERSAL = [
  { name: 'Ókor', from: -3000, to: 476, color: '#e8c9a0',
    start: 'Kr. e. 3000 körül – az írásbeliség és az első államok kialakulása', end: '476 – a Nyugatrómai Birodalom bukása' },
  { name: 'Középkor', from: 476, to: 1492, color: '#cfd8b8',
    start: '476 – a Nyugatrómai Birodalom bukása', end: '1492 – Amerika felfedezése' },
  { name: 'Kora újkor', from: 1492, to: 1789, color: '#c8d6e8',
    start: '1492 – Amerika felfedezése', end: '1789 – a francia forradalom kezdete' },
  { name: 'Újkor („hosszú 19. század”)', from: 1789, to: 1914, color: '#e6cfe0',
    start: '1789 – a francia forradalom kezdete', end: '1914 – az első világháború kitörése' },
  { name: 'A világháborúk kora', from: 1914, to: 1945, color: '#efc4b8',
    start: '1914 – az első világháború kitörése', end: '1945 – a második világháború vége' },
  { name: 'Hidegháború', from: 1945, to: 1991, color: '#c9dccd',
    start: '1945 – a második világháború vége', end: '1991 – a Szovjetunió felbomlása' },
  { name: 'Jelenkor', from: 1991, to: 2026, color: '#d9d4ea',
    start: '1991 – a Szovjetunió felbomlása', end: 'napjainkig' },
];

export const HUNGARIAN = [
  { name: 'Őstörténet', from: -1000, to: 895, color: '#ead9b8',
    start: 'Kr. e. 1. évezred – a magyar nép kialakulása', end: '895 – a honfoglalás kezdete' },
  { name: 'Honfoglalás és fejedelemség', from: 895, to: 1000, color: '#e3cfa4',
    start: '895 – a honfoglalás kezdete', end: '1000/1001 – István királlyá koronázása' },
  { name: 'Árpád-kor', from: 1000, to: 1301, color: '#d8c79a',
    start: '1000/1001 – az államalapítás', end: '1301 – III. András halála, az Árpád-ház kihalása' },
  { name: 'Vegyesházi királyok', from: 1301, to: 1526, color: '#cdd4a6',
    start: '1301 – az Árpád-ház kihalása', end: '1526 – a mohácsi csata' },
  { name: 'Török kor', from: 1526, to: 1686, color: '#e8c0ae',
    start: '1526 – a mohácsi csata', end: '1686 – Buda visszafoglalása', marks: [[1541, 'Buda eleste – három részre szakad az ország']] },
  { name: 'Habsburg uralom', from: 1686, to: 1825, color: '#c9d3e6',
    start: '1686 – Buda visszafoglalása', end: '1825 – a reformországgyűlés', marks: [[1703, 'Rákóczi-szabadságharc (1703–1711)']] },
  { name: 'Reformkor, forradalom és szabadságharc', from: 1825, to: 1849, color: '#e7cfe1',
    start: '1825 – a reformországgyűlés', end: '1849 – a világosi fegyverletétel', marks: [[1848, 'március 15. – a forradalom']] },
  { name: 'Neoabszolutizmus és dualizmus', from: 1849, to: 1918, color: '#d6cfe8',
    start: '1849 – a szabadságharc leverése', end: '1918 – a Monarchia felbomlása', marks: [[1867, 'a kiegyezés']] },
  { name: 'Forradalmak', from: 1918, to: 1920, color: '#efbfb5',
    start: '1918 – az őszirózsás forradalom', end: '1920 – a trianoni békeszerződés' },
  { name: 'Horthy-korszak', from: 1920, to: 1944, color: '#e6cdb4',
    start: '1920 – Horthy Miklós kormányzó, Trianon', end: '1944 – a német megszállás', marks: [[1938, 'első bécsi döntés'], [1941, 'hadba lépés']] },
  { name: 'Koalíciós évek', from: 1944, to: 1949, color: '#e9d7c0',
    start: '1944–45 – a háború vége Magyarországon', end: '1949 – a kommunista diktatúra kiépülése' },
  { name: 'Rákosi-korszak', from: 1949, to: 1956, color: '#e5b9b6',
    start: '1949 – a kommunista hatalomátvétel', end: '1956 – a forradalom és szabadságharc' },
  { name: 'Kádár-korszak', from: 1956, to: 1989, color: '#d9c6cf',
    start: '1956 – a forradalom leverése', end: '1989 – a rendszerváltás' },
  { name: 'A demokratikus Magyarország', from: 1989, to: 2026, color: '#cfdccb',
    start: '1989–1990 – a rendszerváltás', end: 'napjainkig', marks: [[2004, 'EU-csatlakozás']] },
];

// Darabonként lineáris időskála: az ókor összenyomva, az újkor és a 20. század széthúzva
const SEG = [[-3000, 0], [-500, 0.12], [500, 0.24], [1000, 0.31], [1500, 0.43], [1800, 0.58], [1900, 0.70], [1950, 0.83], [2026, 1]];
export function tpos(year) {
  const y = Math.max(SEG[0][0], Math.min(SEG[SEG.length - 1][0], year));
  for (let i = 1; i < SEG.length; i += 1) {
    const [y0, p0] = SEG[i - 1], [y1, p1] = SEG[i];
    if (y <= y1) return p0 + ((y - y0) / (y1 - y0)) * (p1 - p0);
  }
  return 1;
}
export const TICKS = [-3000, -2000, -500, 0, 500, 1000, 1200, 1400, 1500, 1600, 1700, 1800, 1850, 1900, 1925, 1950, 1975, 2000];
export const yearLabel = (y) => (y < 0 ? `Kr. e. ${-y}` : `${y}`);
