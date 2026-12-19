# Szabad építés (Saját birodalmam, `/birodalom/szabad`)

Az ókorból induló „Folyóparti város”, valamint a maja, inka és azték világ. A játékszabályok, a rács, a kérdések és a mentés (`empire2_save`) változatlanok; a régi mentések az új képpel nyílnak meg.

| Fájl | Mi van benne |
|---|---|
| `src/empire2/data.js` | világok, korszakok, épületek, kérdések |
| `src/empire2/engine.js` | térkép előállítása, vetítés, lerakási szabályok |
| `src/empire2/taj.js` | a teljes rajz: összefüggő táj, utak, épületek, növényzet, lakók, fények |
| `public/assets/korter/telep/` | a tájba illesztett épületképek, járó lakók (2,6 MB) |
| `tools/foter/kepek/telep.py` | a képek előállítása a meglévő csempés rajzokból |

- **Terep:** a mezőkből sima átmenetű táj készül; a víz, a part, az ártér, a domb és a szikla nem kockás.
- **Utak:** ókor: föld, a középületek körül kő; középkor: kavics; kora újkortól kő; jelenkor: aszfalt. A közeli épületek között ösvény tapos ki magától (csak látvány).
- **Híd:** nem kép, hanem a folyóra merőlegesen, partvonaltól partvonalig kirajzolt kő-, illetve az inkáknál kötélhíd (`hidHelye`).
- **Építkezés:** 9 másodpercig látszik az alap, a falak, az állvány; a haszon azonnal megvan, mint eddig.
- **Lakóházak:** ha szomszédjaik vannak, kisebb porták nőnek köréjük (csak látvány, nem foglalnak mezőt).
