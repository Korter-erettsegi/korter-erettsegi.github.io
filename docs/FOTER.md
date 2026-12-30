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

| Fok | Középkor | Reformkor | Feltétel |
|---|---|---|---|
| 1 | Falu | Falu | – |
| 2 | Egyházas falu | Egyházas falu | 5 épület, templom |
| 3 | Mezőváros | Mezőváros | piac, közösségi tér, 50 lakó (fal nem kell) |
| 4 | Fallal kerített város | Megváltakozott mezőváros | 3. szintű tanácsház, városi főtér; középkorban kőfal, reformkorban 2. szintű piac |
| 5 | Királyi város (a Hunyadiak korában: Szabad királyi város) | Szabad királyi város | 2. szintű templom, 100 lakó; középkorban 24 épületszint, reformkorban manufaktúra |
| 6 | Birodalmi központ | Birodalmi központ | 4. szintű udvar, 3. szintű templom, 150 lakó, 2 csatolt falu |

Játékbeli rangsor: a valóságban a jogállás nem épületszámtól függött, és a fokok nem feltétlenül követték egymást. A „Birodalmi központ” játékfogalom.

## Reformkor
Nincs városfal és torony. Ami a szerveren „palánk” és „kőfal”, itt deszkakerítés sorompóval, illetve téglakerítés vámházzal; ára, ideje, biztonsága ugyanaz. A szerver által írt Krónikában az eredeti név marad. Klasszicista házak, gyár, fasor, lámpák, az 5. foktól vasútállomás. A rajzok mintái valódi épületek (pozsonyi országgyűlés, Debreceni Református Kollégium és Nagytemplom, nagycenki kastély, pesti nyomda, váci vasút), de itt névtelen városi épületként állnak. Előállítás: `tools/foter/kepek/reform.py`.

## Mi mitől változik
- **Melléképületek, külváros:** a lakóházak szintjével szaporodnak; rájuk kattintva a hozzájuk tartozó lakóház nyílik meg.
- **Árusok:** a piac szintjével. **Járókelők:** a lakossággal, a munkások a megépült munkahelyek szerint.
- **Utak:** föld → kavics → kő. A tér burkolata és a fal a munka haladásával terjed.

## Képek forrása
Épületek, figurák, kerítés, palánk: a projekt meglévő csomagjai. A palota, a katedrális, a kápolna, a kapuk, tornyok, fák, kutak és standok a tanár látványtervéből vannak kivágva. A kőburkolat és az út számított textúra.

## Próba
`npm test` · `node tools/foter/demo.mjs demo.html` (szerver nélküli, egyetlen HTML)
