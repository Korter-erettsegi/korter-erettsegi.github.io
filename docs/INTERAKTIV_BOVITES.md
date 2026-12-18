# Interaktív bővítés – leltár, változások, tesztjelentés (2026-12-18)

A „KorTér interaktív játékfejlesztő csomag 1.0” az éles forráskód ismerete nélkül készült. Az éles alkalmazás az igazodási pont: ami ott már megvan, azt a csomag egyszerűbb változata nem írja felül.

## Leltár
| Csomag | Éles KorTér | Döntés |
|---|---|---|
| Időzár (7 pont, láda, kulcs, táska) | Szabadulószoba, tanári szerkesztővel, 7 tárggyal | hiányzó részek beépítve (1. szakasz) |
| Korszakok csarnokai | 13 terem + állampolgári, alapozó, emlékezeti szárny, ismétlési naptár | 116 tárgykártya, tárgykereső, kurátori feladat beépítve (2. szakasz) |
| A nagy hőspróba | szerveroldali, hét kapu, 80/90/100%, kilenc feladatforma, tanári verseny | megmarad; párosítás, csoportosítás és térkép később, szerveroldali módosítással |
| Idővándor | 36 mező, elágazások, gépi ellenfél, osztálymód | megmarad; 48 mező nincs |
| Nyomozás, régészeti feltárás | nem volt ilyen önálló játék | beépítve, bővített tartalommal (3. szakasz) |
| Döntési szimulátor | nem volt ilyen önálló játék | beépítve, bővített tartalommal (4. szakasz) |
| Párbeszéd, küldetésszerkesztő | nincs ilyen önálló játék | későbbi szakasz |

## 1. szakasz – Szabadulószoba
- Automatikus mentés és folytatás; távollét alatt az óra áll. Ha a tanár közben átírta a szobát, a régi mentés nem töltődik be.
- Tárgytáska: a ládából kulcs kerül elő, az ajtó csak ezzel nyílik. Nyomnapló a magyarázatokkal.
- Két új feladattípus a játékban és a szerkesztőben: csoportosítás, széttépett irat. A „száradó levonatok” feladat ugyanazzal a nyolc állítással csoportosító lett.
- Egy tárgyért diákonként egyszer jár jutalom. A szerkesztőben a segítség kikapcsolható.
- Billentyűzet: Esc, fókusz az ablakban, csökkentett animáció. Javítva: mobilon a párosító legördülői kilógtak az ablakból.

## 2. szakasz – Korszakok csarnokai
- Tárgyra kattintva a kép alatt a tárgy kártyái nyílnak meg; a korábbi gyűjtemény onnan egy gombbal elérhető.
- Tárgykereső és kurátori feladat, saját katalógus. A `vilag_egy`, `vilag_magyar` és `hideg_magyar` teremben csak tárgyilagos vizsgálat van, játék nélkül.
- A csomag háromválaszos kérdései nem kerültek be, mert rossz válaszaik túl könnyen kizárhatók.
- A kártyák szövege tanári ellenőrzésre vár: `public/data/csarnokok/targykartyak.json`.

## 3. szakasz – Történelmi nyomozó és Régészeti feltárás
- `/nyomozo`: három ügy (A nyomda ügye, A korona rejtélye, A déli harangszó). Hat nyomból három támasztja alá közvetlenül az állítást; minden nyomhoz indoklás tartozik.
- `/feltaras`: két kitalált lelőhely (Villa Pannoniában, Elpusztult falu), hat-hat lelettel, rétegsorrenddel és forrástípus-válogatással.
- Automatikus mentés, befejezésért diákonként és pályánként egyszeri jutalom. Tartalom: `src/nyomozas/data.js`.
- Teszt: 3 új szabályteszt; mindhárom ügy és mindkét lelőhely végigjátszva böngészőben, rossz válasszal és újratöltéssel; 390 px szélességen nincs túllógás.

## 4. szakasz – Döntési szimulátor
- `/dontes`: Reformkori követ (1830–1848) és Mezőváros bírája (15. század). Öt-öt döntés, három mutató, késleltetett hatások; minden lépés után az is látszik, mi történt valójában.
- Nincs győztes út: nincs olyan válasz, amely minden mutatóban legalább olyan jó, mint egy másik. Jutalom a záró párosításért és igaz–hamis feladatért jár, pályánként egyszer.
- A mutatók oktatási modell értékei, nem történeti statisztikák. Tartalom: `src/dontes/data.js`.
- Teszt: 3 új szabályteszt, mind a 486 döntési út kiszámolva; mindkét helyzet végigjátszva böngészőben, újratöltéssel.

## Mentések
Új, külön névtér a böngészőben: `korter.interactive.v1:…` (szoba, szoba-jutalom, csarnok, nyomozas), diákazonosítónként. A meglévő mentések és az adatbázis nem változtak, migráció nem kellett.

## Tesztek
- `npm test`: 14 szabályteszt, mind sikeres.
- Böngészőteszt (Chrome, 1366 és 390 px, utánzott szerverrel): a szoba végigjátszva újratöltéssel és újrajátszással; mind a 86 teremképpont kattintva; 20 meglévő oldal megnyílik JavaScript-hiba nélkül.

## Hiányosságok
- Az új haladás eszközhöz kötött, más gépen nem látszik, és a tanári haladásnézetben sincs benne.
- A szobajutalom egyszerisége a böngészőben dől el; a böngészőadatok törlése után újra jár. Szerveroldali védelemhez SQL-módosítás kell.
- Nem készült teszt az éles adatbázissal, valódi telefonon, képernyőolvasóval, illetve a többi játék teljes végigjátszásával.
