# GeoFlow Földlabor a KorTérben

- `public/geoflow/`: az önálló GeoFlow alkalmazás lefordított változata (a saját `dist` mappája) és az `ikon.webp`. Kézzel ne szerkeszd, egy kivétellel: az `index.html` `<body class="gl">` osztálya és a `../foldlabor/` két hivatkozása (arculat, tanári mód) a KorTér kiegészítése, frissítés után vissza kell tenni. Teszt ellenőrzi.
- `src/pages/Geoflow.jsx` és `src/foldlabor.js`: a `/geoflow` oldal, a térképek füleivel és a Tanmenet panellel. Cél: `/geoflow/<térkép>~<réteg>`, például `/geoflow/kina~r:ovezet`. Lecke is megadható: `/geoflow/ora-<évfolyam>-<lecke>`, csillagászat: `/geoflow/csillagaszat`.
- Belépési pont: a felső menü és a Profil menü (`src/App.jsx`, annak látszik, akinek a földrajz engedélyezett), valamint Tanulok → Földrajz (kártya és gombsor, `src/pages/Learn.jsx`).

Frissítés: a GeoFlow projektben `npm run build`, majd a `dist` tartalma kerüljön a `public/geoflow/` mappába (az `ikon.webp` maradjon meg, a régi `assets/index-*` fájlok törlendők).

Kivétel: a fenti fájlok és a két útvonal és a menüpontok (`src/App.jsx`), valamint a két hivatkozás (`src/pages/Learn.jsx`) törlése. A KorTér adataihoz nem nyúl; a böngészőben csak a `geoflow.scenes` kulcsot használja.

## Terepasztalok (országok, térségek, felmelegedés)

- `public/terepasztalok/`: saját motor (`app.js`), tartalom (`asztalok.js`), adatok (`data/`). A three.js és a betűk a `public/magyarorszag/` mappából, a tananyagszöveg a `public/geoflow/data/lessons/` jegyzeteiből jön.
- Új térség: egy bejegyzés az `asztalok.js`-ben és a `tools/terepasztalok/epit.py` `A` listájában, majd `python tools/terepasztalok/epit.py <nyers-mappa>` (a letöltendő fájlok a szkript elején).
- `public/foldlabor/`: a GeoLab Pro arculat (`geolab.css`) és a GeoClass tanári mód feladatai (`tanora.js`) a világtérképhez és a Magyarország terepasztalhoz.
- Források: NOAA ETOPO5 domborzat (kb. 9 km), Natural Earth (közkincs), Világbank, UNDP, ENSZ, Our World in Data (CC BY), NASA GISTEMP v4, NOAA Mauna Loa, Global Carbon Budget 2026, kínai, amerikai és japán népszámlálás (2020).
- Szerkesztői besorolás (nem hivatalos adat): centrum–periféria, fejlődési utak, a rajzolt övezetek határai.

### Tananyag, követelmény és országnézet a térképen
- `public/terepasztalok/tananyag.js`: a leckejegyzetek szövegében felismeri az országokat, helyeket (`nevek`, `keres`), és kulcsszavakból réteget választ (`retegHozza`). A leckék módosítása után nem kell külön térképet rajzolni hozzá.
- A követelmények a `public/data/lexika.json` földrajzi elemeiből jönnek (`l`: K közép-, E emelt szint, `data/fogalmak.json`). Ha a lista változik, az `epit.py` újra futtatandó, a teszt jelzi az eltérést.
- Országnézet: `/geoflow/eu~o:POL`. A tananyagot a 9–11. évfolyam összes leckéjéből gyűjti.
- `public/foldlabor/lebego.js`: lebegő irányítógombok érintőképernyőre, mindhárom térképmotorhoz.

## Atlasz, ábrák, történelem, földtörténet

- `tools/terepasztalok/atlasz-epit.mjs` a KorTér meglévő anyagaiból készíti: `public/foldlabor/abrak.json` (tankönyvi ábrák és atlaszlapok leckénként), `public/terepasztalok/data/tortenelem.json`, `foldtort.json`, `hely2.json`. Ha a lexika, a `diakepek.json` vagy a `src/globe` adatai változnak, újra kell futtatni.
- `public/foldlabor/abrak.js` a képnéző. A képek a védett tárhelyről jönnek, a belépéskor kapott `korter-fajljegy` jeggyel. Jegy nélkül szöveges tájékoztató látszik.
- `public/terepasztalok/idok.js`: határtérképek, földtörténeti képek, éghajlati övek, csapadék, lemezhatárok, tűzhányók, hajóutak.
- `public/terepasztalok/vilagasztalok.js`: a Természetföldrajz (9.) és a Globális kihívások (11.) térkép tartalma.
- Történelmi cél megadása: `eu~tort1914`, `szomszedok~tort1000`, Kr. e. évnél `eu~tortm323`. A `MEGJ` lista jelzi, hol pontatlan a határforrás a Kárpát-medencében.

## Telefon

`public/foldlabor/telefon.css` és a `lebego.js` közösen adják a telefonos elrendezést. `body.allo`: álló (panel alul, gombok sorban), `body.fek`: fekvő (panel jobb oldalt, menü a fejlécben), `body.szeles`: tábla, táblagép. A térképmotorok a `window.SZABAD()` hívással kérdezik le a panelek és sávok közti szabad területet.

Tanári módban a feladat csak a témasáv „Feladat” gombjára (`data-fe`) nyílik. A `tn-le` osztály jelzi, hogy csukva van, ilyenkor a térképé a teljes szélesség.

## Animációs történelmi térképek

`public/terepasztalok/filmek.js` a tartalom (lépések, útvonalak, helyek, kérdések), `film.js` a lejátszó. Új téma: új bejegyzés a `filmek.js` `FILMEK` listájában, és ugyanaz a kulcs a `src/toriatlasz.js` `FILMEK` listájában, majd egy gomb a `TEMASOR` „Animált térképek” sorában. Cím: `/tori-atlasz/film-tatarjaras`. A térképszövegek a KorTér kidolgozott tételeit követik.

## Digitális történelmi atlasz

- Saját oldala van: `/tori-atlasz` (`src/pages/Toriatlasz.jsx`, `src/toriatlasz.js`), nem a Földlabor része. A felső menüben annak látszik, akinek a történelem engedélyezett, diáknak is. A régi `/geoflow/tortenelem~…` és `/geoflow/animaciok~…` hivatkozás átirányít.
- `public/terepasztalok/kiadas.js`: a kiadás beállításai (név, eredeti atlaszlap gomb, alap térképmód). A TöriFlow ugyanezt a motort használja, saját `kiadas.js` fájllal és saját területekkel.
- Arculat: sötétzöld és sárgaréz (`body.muz` az `app.css`-ben), a címek Cinzel betűvel (`public/terepasztalok/font`, OFL).
- Három térképmód: Atlasz, Antik és Műhold (`mod()` a `tortatlasz.js`-ben, a választást a böngésző megjegyzi). A műholdkép: NASA Blue Marble Next Generation, 2004. július (közkincs), `data/muhold.webp`, 5400×2700.
- 80 atlasztéma. Szakaszos témák (`sz`: [év, cím, szöveg, államcsoportok, nyilak, helyek, kivágat?]): `gy` gyarmatok, `v1`, `v2` világháborúk, `m45` Magyarország 1945 után. Önálló témák még: `kal`, `kv` (`sajat: 2`: nincs mögöttük atlaszlap).
- Érettségi topográfia témánként: `torttopo.js` (`TOPOTEMA`). A teszt megköveteli, hogy a követelmény mind a 202 helye legalább egy témában szerepeljen.
- A `sajat: 1` jelű témák (21b, 33a, 64a, 72a, 72b, 75a) és a 10c nem az eredeti lapról készültek, hanem általános történeti ismeretek alapján. Az 51c lapnak nincs külön képe az `abrak.json`-ban.
- `public/terepasztalok/tortatlasz.js`: területválasztó, idővonal, államnézet, a Kárpát-medence felosztása 1527 és 1944 között (`KARPAT`), a témák korszakai (`TKOR`). `tortlapok.js`: az atlasztémák tartalma (területek, útvonalak, helyek) és a helynevek koordinátái (`HELY`). Új téma: új elem a `TEMAK` tömbben, a területei a `data/karpat.json` fájlban. Mezők: `asztal` (melyik térképen, alapból karpat), `all` (a határforrás államai csoportonként színezve), `von` (nyíl nélküli vonal, például front), `nk` (ne rajzolja a történelmi országhatárt), `src` (ha az eredeti lap jele eltér). Az útvonalban helynév és koordináta is állhat.
- Cél: `/tori-atlasz/karpat_1526` (terület és év), `/tori-atlasz/teuropa_m323` (Kr. e.), `/tori-atlasz/karpat_l30a` (atlasztéma). Területek: karpat, teuropa, tvilag, tazsia, tgorog, tokor, tkelet, tafrika, tamerika.
- `data/karpat.json`: leegyszerűsített, saját rajzolatú területek. Forrásuk az OH Történelmi atlasza (5, 6a, 6b, 8a, 8b, 8d, 9b, 11b, 12, 14a, 14b, 16a, 18b, 20a, 20c, 22b, 28b, 30a, 30b, 36a, 36b, 38b, 44b, 45a, 45b, 54a, 54b, 57a, 61a, 63a térkép). Az ország külső határa a mai határokhoz és a Kárpátok gerincéhez igazítva (Natural Earth), az 1606-os, 1848-as, 1910-es és 1921-es határ pedig a Cambridge Modern History Atlas (1912, közkincs) saját georeferálása. Az útvonalak valódi helykoordinátákra rajzolt, vázlatos főirányok.
- A `teuropa`, `tazsia`, `tamerika` térkép adatai: `python tools/terepasztalok/epit.py <nyers-mappa> teuropa,tazsia,tamerika,tokor,tgorog`.
