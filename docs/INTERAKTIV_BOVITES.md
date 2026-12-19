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
| Küldetésszerkesztő | nem volt (csak kvíz) | beépítve, kiadással és haladással (5. szakasz) |
| Párbeszéd | nincs ilyen önálló játék | későbbi szakasz |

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

## 5. szakasz – Küldetésszerkesztő
- `/tanar/kuldetesek`: feladatsor nyolc feladattípusból, típusonkénti űrlappal; kész feladatok a fogalomtárból és a játékokból; kipróbálás, másolás, JSON-import és -export séma- és méretellenőrzéssel.
- Kiadás osztálynak, határidővel; haladás diákonként és feladatonként. A diák a Feladatok oldalon találja, `/kuldetes/:id` alatt oldja meg.
- **Adatbázis: `supabase/64_kuldetesek.sql`** (három új tábla, három új függvény, meglévőhöz nem nyúl). Amíg nem fut le, a szerkesztő ezt jelzi, a diákok nem látnak változást.
- Az ellenőrzés a diák böngészőjében történik, ezért gyakorlásra való, osztályozásra nem. Minden tanár minden küldetést lát, ahogy a kvízeknél is.
- Teszt: 6 új szabályteszt; az SQL kétszer lefuttatva és jogosultságra tesztelve helyi PostgreSQL 16-on; teljes tanár–diák folyamat böngészőben, ugyanazzal a helyi adatbázissal, hálózati hibával is.

## 7. szakasz – Nagy ügyek, bővített szimulátor, Fogalomfejtő, Nagy ívek
- **Nyomozó**: három nagy ügy valódi, vitatott kérdéssel (II. Lajos halála, Zrínyi halála, Kassa 1941). Nyolc forrásból hat kérhető ki; a diák megítéli a forrás közelségét és hatását három feltevésre, ellentmondást old fel, majd ítéletet hoz a bizonyosság fokával. A régi három ügy „rövid ügy” néven megmaradt. Kassa ügyéért nem jár jutalom. Tartalom: `src/nyomozas/deep.js`.
- **Döntési szimulátor**: hat bővített helyzet (Aranybulla, Károly Róbert, kiegyezés, vasút és kapitalizmus, nemzetiségek, mai polgármester). Minden válasznak külön politikai, gazdasági és társadalmi magyarázata van; tanácsadók, jóslat, négy csoport hangulata, visszaható döntések, fogalmi kérdés, záró feladatok. Tartalom: `src/dontes/deep.js`.
- **Leckékhez kötés**: minden történelemleckén új fül, „Döntések, fogalmak”. Szimuláció most 12 leckéhez van a 118-ból (a két korábbi helyzettel együtt); a többi lecke ezt jelzi, és a saját fogalmait meg a korszak áttekintését mutatja. Új helyzet a `lessons` mezővel köthető leckéhez (`tananyag első 8 jele:lecke sorszáma`).
- **Fogalomfejtő** (`/fogalomfejto`): 66 fogalom hat csoportban, ismérvekkel, keverhető párral és két helyzettel. Tartalom: `src/fogalmak/data.js`.
- **Nagy ívek** (`/folyamatok`): tíz korszak, hat szál (államforma, hatalmi ágak, vezető, társadalom, gazdaság, mindennapi élet), egymás alatt egyetemes és magyar sáv, a változás hajtóerőivel és gyakorlással. Tartalom: `src/folyamatok/data.js`.
  - Korszakválasztó (`src/pages/KorszakValto.jsx`): egy korszak, két párhuzamos sáv, összevetés másik korszakkal, felidézés. A három hatalmi ág szövege: `src/folyamatok/agak.js` (tanári ellenőrzésre vár).
- Teszt: 7 új szabálypróba (minden döntési út kiszámolva, nincs minden területen gyengébb válasz). Böngészőben mind a hat helyzet és mindhárom ügy végigjátszva 1366 px-en, egy helyzet és mindhárom ügy 360 px-en; utánzott szerverrel.
- **Tanári ellenőrzésre vár** minden új szöveg, különösen a nemzetiségi helyzet, a kassai ügy és a mai jogszabályokra utaló mondatok.

## Mentések
Új, külön névtér a böngészőben: `korter.interactive.v1:…` (szoba, szoba-jutalom, csarnok, nyomozas), diákazonosítónként. A meglévő mentések és az adatbázis nem változtak, migráció nem kellett.

## Tesztek
- `npm test`: 27 szabályteszt, mind sikeres.
- Böngészőteszt (Chrome, 1366 és 390 px, utánzott szerverrel): a szoba végigjátszva újratöltéssel és újrajátszással; mind a 86 teremképpont kattintva; 20 meglévő oldal megnyílik JavaScript-hiba nélkül.

## Hiányosságok
- Az új haladás eszközhöz kötött, más gépen nem látszik, és a tanári haladásnézetben sincs benne.
- A szobajutalom egyszerisége a böngészőben dől el; a böngészőadatok törlése után újra jár. Szerveroldali védelemhez SQL-módosítás kell.
- Nem készült teszt az éles adatbázissal, valódi telefonon, képernyőolvasóval, illetve a többi játék teljes végigjátszásával.
