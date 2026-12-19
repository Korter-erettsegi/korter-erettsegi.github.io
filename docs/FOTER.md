# Fejlődő főtér (Közös Birodalom → Település)

A települést nem háttérkép adja, hanem a játék állapotából rétegenként épül fel: terep → utak és tér → árnyékok → hátsó fal → épületek, növények, árusok, lakók mélység szerint → elülső fal → fények.

| Fájl | Mi van benne |
|---|---|
| `src/vilag/foter/terv.js` | alaprajz (16 telek, utcák, fal gyűrűje, növények), a hat fok feltételei, melyik épülethez melyik kép tartozik |
| `src/vilag/foter/motor.js` | rajzolás, lakók mozgása, kamera, képpontpontos kattintás |
| `src/vilag/foter/Foter.jsx` | kapcsolat a játékkal, feliratok, billentyűzetes épületlista |
| `public/assets/korter/foter/` | képek (4,9 MB, csak az éppen kellő töltődik le) |
| `tools/foter/` | a képek előállítása, önálló kipróbálható HTML |

## A hat fok
Nincs külön „szintlépés” gomb és nincs adatbázis-változás: a fok a meglévő adatokból (épületek, fal, tér, lakosság, csatolt falvak) adódik, és egymásra épül. A feltételek a `terv.js` `SZINT` listájában írhatók át.

1. Falu
2. Nagyközség: 5 épület, kerítés vagy fal
3. Mezőváros: 2. szintű udvar, közösségi tér, piac
4. Város: 3. szintű tanácsház, kőfal, városi főtér
5. Királyi város: 2. szintű templom, 100 lakó, összesen 24 épületszint
6. Birodalmi központ: 4. szintű udvar, 3. szintű templom, 150 lakó, 2 csatolt falu

Ez játékbeli rangsor, nem jogtörténeti: a „nagyközség” 19. századi közigazgatási fogalom, a mezőváros pedig többnyire fal nélküli, földesúri település volt.

## Mi mitől változik
- **Melléképületek, külváros:** a lakóházak szintjével szaporodnak; rájuk kattintva a hozzájuk tartozó lakóház nyílik meg.
- **Árusok:** a piac szintjével. **Járókelők:** a lakossággal, a munkások a megépült munkahelyek szerint.
- **Utak:** föld → kavics → kő. A tér burkolata és a fal a munka haladásával terjed.

## Képek forrása
Épületek, figurák, kerítés, palánk: a projekt meglévő csomagjai. A palota, a katedrális, a kápolna, a kapuk, tornyok, fák, kutak és standok a tanár látványtervéből vannak kivágva. A kőburkolat és az út számított textúra.

## Próba
`npm test` · `node tools/foter/demo.mjs demo.html` (szerver nélküli, egyetlen HTML)
