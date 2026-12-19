# Birodalom 4.3 – közös, folyamatosan fejlődő világok

Útvonal: `/birodalom/vilagok` (Játék → Trónra fel! → Közös Birodalom). A korábbi kampányok, szcenáriók és a szabad építés változatlanok.

## Bekapcsolás
Egyszer le kell futtatni a `supabase/65_birodalom43.sql` fájlt. Csak új, `bv_` kezdetű táblákat és függvényeket hoz létre. Nélküle a lista érthető üzenetet ad, más nem romlik el.

## Működés
- **Szerveren futó motor.** A kör 20 másodperc (órai tempó) vagy 30 perc (otthoni tempó). Nincs időzítő: a legközelebbi lekérdezés pótolja az eltelt köröket, otthoni tempóban legfeljebb 24 órányit.
- **Módok:** egyjátékos, tanórai verseny, csapatjáték, vegyes, hosszú kampány; 2–32 település. A tanár saját játékosként és vezetőként is részt vehet.
- **Távollét:** 6 kör után a tanács építkezik a játékos helyett (kikapcsolható).
- **Gépek:** ugyanazt a `_bv_do` függvényt hívják, mint az emberek, ezért nincs ingyen készletük. A szintek a döntések gyakoriságában és minőségében térnek el. Kutatási pontot nem kapnak.
- **Tanulás:** a Tudás fül kérdéseit a szerver adja és ellenőrzi. A többi modul jutalma a `hero_ledger` naplóból érkezik. Azonosítóval rendelkező feladat világonként egyszer fizet; azonosító nélküli (például Korpörgető) 10 percenként legfeljebb 12, esszé naponta legfeljebb 3. A megrázó témák (`lex_memorial`) kérdései kimaradnak.
- **Témák:** minden kutatási ághoz saját témakörök tartoznak, a tanár ezt korszakokra szűkítheti.

## Mért egyensúly (gépek egymás ellen, 135 kör)
Kezdő kb. 470, közepes 645, haladó 825, mester 875 pont. Haladó szintű játék + körönként fél helyes válasz: kb. 1010.

## Teszt
`tools/birodalom43`: helyi Postgresen `stub.sql`, `lex.py`, `65_birodalom43.sql`, majd `teszt.sql`.

## Korlátok
- A játékszámok egyensúlyi értékek, nem történeti adatok. A szövegek tanári ellenőrzésre várnak.
- A harc egyszerűsített határvita, mozgó sereg nincs; a központi település nem foglalható el.
- A naplóban nincs tantárgy, ezért a földrajzfeladat is jutalmat ad.
