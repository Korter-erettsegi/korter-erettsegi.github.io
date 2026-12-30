# Jönnek a tatárok! (2026-12-19)

Valós idejű, háromperces játék. A diák IV. Béla: városról városra vágtat, adót szed, és ott adhat parancsot, ahol éppen van.

| Útvonal | Tartalom |
|---|---|
| `/tatar` | egyjátékos mód, szintekkel |
| `/tatar/kiralysag` | saját királyság: 16 város, városonként 3 fejlesztés kőből; napi 10 igaz–hamis állítás |
| `/tatar/verseny` | tanári kivetítő: kód, QR, élő állás, végeredmény |
| `/tatar/verseny/:kod` | csatlakozás telefonról, becenévvel |

## A szabályokban lévő történelem
- A seregek a Vereckei-hágó, a Radnai-hágó, az Ojtozi-szoros és Morvaország felől törnek be.
- A Duna a befagyásáig megállítja őket.
- A fapalánk leég, a kővár kitart; a végén a diák a saját váraiból látja, miért kért IV. Béla kővárakat.
- Pont a megmentett emberekért és a túlélésért jár, ellenség legyőzéséért nem.
- Egyszerűsítés: az arany, az idő, a városok száma és lakossága játékérték; néhány város helye a koppinthatóság miatt kicsit eltolt.

## Felépítés
- `src/tatar/engine.js`: szabályok felület nélkül; azonos maggal mindenkinek ugyanaz a játék. `Game.jsx`: vászon, kamera, hang. `save.js`: mentés `korter.tatar.v1:<diák>` kulccsal, csak az eszközön.
- Verseny: Supabase Realtime broadcast, adatbázistábla nélkül. Semmi sem marad meg belőle. A telefon becenevet, százalékot, életet és pontot küld.
- Jutalom: `hero_earn('birodalom', 'tatar:szint:N')` szintenként egyszer, versenyért naponta egyszer.

## Ellenőrzés
- `npm test`: 44 szabályteszt, ebből 8 ehhez. Robotjátékosokkal mérve: a tétlen király mindig elbukik, a palánkozó túléli, de 0 csillagot kap, a menekítő 1–2, a kővárépítő 2–3 csillagig jut.
- Böngészőben: teljes játék telefonméretben, verseny három telefonnal és két körrel, mindkét küldési móddal. Utánzott szerverrel.
- **Nem ellenőrzött:** valódi telefon, éles Realtime-kapcsolat, egész osztály egyszerre.
