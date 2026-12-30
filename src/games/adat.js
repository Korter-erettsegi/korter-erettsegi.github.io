// A játékkártyák közös adatai: becsült idő és nehézség, valamint az egy koppintással induló gyors menet.
// Új játéknál ide is kell sor, a tests/gyors.test.mjs ellenőrzi, hogy minden kártyának van.
// gyors: útvonal, gyorsPerc: egy gyors menet hossza, teljes: a teljes játék hossza, nehez: 1 könnyű, 2 közepes, 3 nehéz, mi: mi történik a gyors menetben
export const NEHEZ = { 1: 'Könnyű', 2: 'Közepes', 3: 'Nehéz' };
export const JATEK = {
  '/varfoglalo': { gyors: '/varfoglalo?gyors=1', gyorsPerc: 5, teljes: '5–35 perc', nehez: 2, mi: 'öt körös hadjárat két gép ellen' },
  '/tatar': { gyors: '/tatar?gyors=1', gyorsPerc: 4, teljes: '4 perc', nehez: 2, mi: 'egy csata' },
  '/hos': { gyors: '/gyors/hos', gyorsPerc: 3, teljes: '3–10 perc', nehez: 1, mi: '8 kérdés a hősödért' },
  '/toronyostrom': { gyors: '/toronyostrom?gyors=1', gyorsPerc: 3, teljes: '10–15 perc', nehez: 2, mi: 'az első 5 emelet' },
  '/birodalom': { gyors: '/gyors/birodalom', gyorsPerc: 3, teljes: '10–40 perc', nehez: 3, mi: '8 kérdés aranyért az építkezéshez' },
  '/hosproba': { gyors: '/hosproba?gyors=1', gyorsPerc: 4, teljes: 'több alkalom', nehez: 3, mi: 'egy 10 kérdéses szakasz' },
  '/ki-dont': { gyors: '/ki-dont?gyors=1', gyorsPerc: 3, teljes: '10–20 perc', nehez: 2, mi: 'egy berendezkedés, 3 kérdés' },
  '/arena': { gyors: '/arena?gyors=1', gyorsPerc: 3, teljes: '8–15 perc', nehez: 2, mi: '3 perces meccs a gép ellen' },
  '/porgeto': { gyors: '/porgeto?gyors=1', gyorsPerc: 3, teljes: '5–10 perc', nehez: 1, mi: '8 kérdés' },
  '/idoutazo': { gyors: '/idoutazo?gyors=1', gyorsPerc: 3, teljes: '5–8 perc', nehez: 2, mi: '8 eseménykártya' },
  '/kivagyoken': { gyors: '/kivagyoken?gyors=1', gyorsPerc: 3, teljes: '5–12 perc', nehez: 2, mi: '5 rejtvény' },
  '/vetelkedo': { gyors: '/vetelkedo?gyors=1', gyorsPerc: 4, teljes: '15–20 perc', nehez: 2, mi: 'kis kvízfal a gép ellen' },
  '/tarsas': { gyors: '/tarsas?gyors=1', gyorsPerc: 5, teljes: '10–40 perc', nehez: 1, mi: '5 perces út a gép ellen' },
  '/szabaduloszoba': { gyors: '/szabaduloszoba?gyors=1', gyorsPerc: 5, teljes: '25–35 perc', nehez: 3, mi: 'kis szoba 3 bizonyítékkal' },
  '/nyomozo': { gyors: '/nyomozo?gyors=1', gyorsPerc: 5, teljes: '5–25 perc', nehez: 3, mi: 'egy rövid ügy' },
  '/feltaras': { gyors: '/feltaras?gyors=1', gyorsPerc: 5, teljes: '8–10 perc', nehez: 2, mi: 'egy lelőhely' },
  '/dontes': { gyors: '/dontes?gyors=1', gyorsPerc: 5, teljes: '5–25 perc', nehez: 3, mi: 'egy rövid helyzet' },
};
