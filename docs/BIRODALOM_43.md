# Birodalom 4.3 – közös világ, automatikus fejlődés, történelmi tudás

Útvonal: `/birodalom/vilagok` (Játék → Trónra fel! → Közös Birodalom). A korábbi kampányok, szcenáriók és a szabad építés változatlanok.

## Bekapcsolás
1. Biztonsági mentés az adatbázisról (Supabase → Database → Backups).
2. A `supabase/65_birodalom43.sql` egyszeri futtatása (SQL Editor). Csak új, `bv_` kezdetű táblákat és függvényeket hoz létre, többször is futtatható. Visszavonás a fájl végén.
3. Új környezeti változó, titok vagy külön szerver nem kell. A megoldás a meglévő Supabase-projektet használja.

Nélküle a játék kiírja, hogy még nincs bekapcsolva; más nem romlik el.

## Tanári útmutató
- **Indítás:** válassz osztályt és módot (egyjátékos, tanórai verseny, csapatjáték, vegyes, hosszú kampány), korszakot, időt, gépi ellenfelet. „Én is játszom”: saját településed lesz. „Csak vezetem”: kivetítőre.
- **Csatlakozás:** a diákok a KorTérbe belépve látják az osztályuk világát. Külön szobakód nincs, idegen osztály nem láthatja.
- **Közben:** szünet, folytatás, határvita ki/be, esszék értékelése, név javítása, hosszú kampánynál órai és otthoni tempó.
- **Végén:** rangsor (stratégia és tudás külön), tanári összegzés, CSV-táblázat, beszélgetési kérdések. A játékpont nem jegy.

## Diák-útmutató
Nevezd el a települést és a birodalmat (✏️), építs, tedd sorba a következő munkákat. A Tudásközpontban (központi tér) szerzett aranyból és kutatási pontból gyorsíthatsz, vehetsz fát és követ, kérhetsz kedvezményt, kutathatsz. A térképen húzással mozogsz, görgővel, két ujjal vagy gombbal nagyítasz; a 🚩 Terjeszkedés mutatja a csatlakoztatható falvakat.

## Szabályok
- **Idő:** az idő mindig magától telik, nincs kézi léptetés. 20, 60 vagy 120 másodpercenként van termelés (ez belül egy kör), a játékos percet és másodpercet lát. Hosszú kampányban két óra között 30 perces kör 7 és 20 óra között, vagy áll az idő. Nincs külön ütemező: a következő lekérdezés pótolja pontosan az eltelt köröket, világonkénti zárral (otthoni tempóban legfeljebb egy napot).
- **Egyenlegek:** a pénz 💰 a gazdaság része. Az arany 🪙 aranybányából és tanulásból, a kutatási pont 🔬 csak tanulásból jön (arany 4 körönként 1 magától is). A lendület ⚡ egy új feladat helyes megoldása, legfeljebb 3 gyűjthető. Nem adható át, nem rabolható, a határvitában nem számít.
- **Gyorsítás:** 8 arany és 1 lendület; egy legalább 4 körös munkát egyszer, legfeljebb negyedével rövidít. Kibányászott arannyal sem lehet feladat nélkül gyorsítani. (Az eredeti megbízás 8 arany + 2 kutatási pontot írt; a tanár kérésére változott.)
- **Tantárgy:** a játék indításakor történelem, földrajz vagy mindkettő. Ha mindkettő, a játékos a Tudásközpontban és a gyorsításnál választ. Földrajzból fogalom, leírás és topográfia van (évszám és kronológia csak történelemből). Téma tárgyanként szűkíthető; téma nélkül a kutatási ág ad témakört.
- **Jutalom:** fogalom, évszám 4/1; feleletválasztós 5/1; kronológia, térkép 7/2; forráselemzés 12/4; elfogadott esszé 18/6. Keret: 40 arany és 15 pont játékonként (hosszú kampányban naponta), tanár állíthatja.
- **Igazolt értékelés:** a Tudásközpont kérdései, forráselemzés (60%-tól), szóbeli (60 ponttól), kiadott kvíz, Hőspróba, Toronyroham, TérHarc. Egy megoldás egy világban, egyszer fizet. **Nem fizet** a Korpörgető, a csarnokok és az esszéműhely „Kész vagyok” gombja, mert ezeket csak a böngésző jelenti be.
- **Pont:** 30% gazdaság, 20% település és igazgatás, 15% bizalom, 15% diplomácia, 20% tudás, a világon belül arányítva.
- **Gépek:** ugyanazokat a parancsokat hívják, mint az ember; legfeljebb 1 (kezdő, közepes) vagy 2 (haladó, mester) parancs egy döntésben, négy játékstílus, megismételhető döntések.

## Építkezés, fal, karakterek (Karakter–Építkezés–Várfal v1 csomag)
- **Fázisok:** 0–24% alapozás, 25–59% szerkezet, 60–99% falazás, tetőzés. A kész kép és a haszon csak a befejezéskor jön, a szerver számolja.
- **Saját fáziskép** a lakóháznak, a malomnak és az őrtoronynak van; a többi új épület építés közben általános alapot és gerendavázat mutat, kész képet nem.
- **Fal:** vesszőkerítés (+6 biztonság) → fapalánk (+18) → kőfal (+35). A régi fal védelme a befejezésig él. Egyszerűsített játékbeli sorrend, nem minden település járta végig.
- **Karakterek:** a munkahelyükön dolgoznak (kapálás, kalapálás, faragás), majd lépkedve elmennek a raktárhoz, a térre vagy az építkezéshez, és vissza. Az őrség a fal előtt járőrözik. A mozgóképeket a `mozgas.py` készíti az álló rajzokból (külön forgatott láb és kar). Csökkentett mozgás beállításnál állnak.
- **Aranybánya:** 2. szintű udvartól, településenként egy; 3 körönként szintenként 1 arany.
- **Nem vettük át** a csomag saját idő- és mentéskezelését (böngészőben számolt): közös világban a szerver a hiteles. Egy épülethez nem rendelhető 1–3 építő; helyette az udvar szintje adja a párhuzamos építőcsoportokat.

## Eltérések a megbízástól
- Alapból 20 másodperces a kör (a javasolt 60–120 helyett), mert így követhető a fejlődés; 60 és 120 is választható.
- A gyorsítás a munka negyede (1–2 kör), nem mindig 1 kör: a 4.3 építési ideje hosszabb a 4.2-esnél.
- Szobakód helyett osztálytagság véd.
- Csapatonkénti közös beruházás nincs, csak szövetség, kereskedelem és csapatpont.
- A közös térkép 48–304 helyes, generált; az öttelepüléses 4.2-es pálya az offline csomagban maradt meg, a KorTérbe nem került be.

## Átvételi jegyzőkönyv (2026-12-19)
| Kör | Állapot |
|---|---|
| R01 | A 4.2-es csomag saját tesztjei külön lefutottak; az a kód nem része az alkalmazásnak |
| R02 | Nem értelmezhető: a KorTérben nem volt v42 mentés, a korábbi mentésekhez a 4.3 nem nyúl |
| R03 | Fal, tér, 16 telek, államformák megvannak |
| W01, W02, W03 | Jó: külön böngészők, 31 egyidejű csatlakozás, idegen osztály tiltva; mindenki csak a saját települését érheti el |
| W04 | Jó: indítás csak vezetőnek |
| T01–T04, T06–T09 | Jó |
| T05 | Az állapot adatbázisban van; szerver-újraindítást külön nem próbáltunk |
| A01–A03 | Jó; A04: kezdő és közepes gép nem indít határvitát |
| L01–L09, L11 | Jó, helyi adatbázison, mintaadatokkal |
| L10 | A Tudásközpont a KorTér-hősnek is fizet, feladatonként egyszer; éles hőssel nem próbált |
| P01–P03, G01 | Jó |
| G02 | Részben: közös csapatkincstár nincs |
| U01 | Jó: 360, 390, 768, 1280 és 1440 px, világos és sötét, hibás kép nincs; billentyűzet a térképen |
| U02 | Jó: megszakított kapcsolatnál üzenet, visszatéréskor folytatás |
| U03, U05 | Jó |
| U04 | 32 játékos és 8 gép: a teljes osztály egyidejű kiszolgálása kb. 0,5 mp (2 magos gép) |

**Blokkolt:** minden, amihez az éles adatbázis kell. Éles diákbelépéssel, valódi osztállyal még nem futott.

## Tesztek futtatása
- `npm test`
- Helyi Postgres 16: `tools/birodalom43/stub.sql`, `lex.py`, `supabase/65_birodalom43.sql`, majd `teszt.sql`, `parhuzamos.py`, `egyensuly.sql`.
- Grafika: `taj.py` (mezők a tájképből), `telepulesek.py`, `lakok.py`, majd `epitkezes.py <assets/tiles>` (ez írja a végleges épületeket, falakat, karaktereket).

Gépi egyensúly (135 kör, négy mérés átlaga): kezdő kb. 450, közepes 580, haladó 725, mester 765 pont; haladó játék teljes tudáskerettel 930.

A játékszámok egyensúlyi értékek, nem történeti adatok. A szövegek tanári ellenőrzésre várnak.
