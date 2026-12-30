# Grafikai csomag: kiírás (TöriFlow és KorTér)

Ez a leírás a ChatGPT-nek szól. A kész fájlokat egyetlen ZIP-ben kérjük, benne pontosan két mappa: `csarnok/` és `varfoglalo/`.
A fájlnevek kötöttek: kisbetű, ékezet nélkül, kötőjellel. Ami hiányzik, helyette a mostani, kóddal rajzolt változat marad, tehát a csomag részletekben is jöhet.

## Közös szabályok
- Formátum: WebP (sRGB, minőség 85–90). Ahol „átlátszó”, ott valódi alfa-csatorna kell, nem fehér és nem kockás háttér. A PNG is jó, a név akkor `.png` végű.
- A képen ne legyen felirat, betű, szám, évszám, aláírás vagy vízjel. A feliratokat a program írja ki.
- Saját, eredeti rajz legyen, ne egy létező üvegablak, festmény vagy játék másolata. Élő vagy konkrét valós személy ne szerepeljen.
- Egységes sorozat: ugyanaz a vonalvastagság, fény és részletesség minden darabon. A képek kicsiben (130 px széles) is olvashatók legyenek.

## 1. Csarnok (`csarnok/`)

### Ablakok: 13 korszak + 1 semleges
- Méret: **1000 × 1800 képpont, 5:9 arány, átlátszó háttér**. Fájlonként legfeljebb 350 KB.
- Forma: csúcsíves (gótikus) ablak, amely a képet teljes szélességben és magasságban kitölti. Az oldalak alul függőlegesek, az ív válla felülről a magasság 36%-ánál van (y = 653), a csúcs középen fent (x = 500, y = 0). Az íven kívül minden átlátszó. Körben 24 képpont széles, sötét ólomkeret (#1d1a1a).
- Stílus: valódi ólomüveg. Sötét ólomvonalak (10–16 képpont), nagy, tiszta üvegdarabok (ablakonként kb. 90–160), enyhén egyenetlen üveg, apró buborékok, a darabokon belül finom színátmenet. A fény hátulról jön, a közép világosabb. Kőkeret, fal, fénysugár és árnyék nem kell, azt a program adja hozzá.
- Elrendezés: a fő motívum a magasság 30–80%-a között, középen. Körben 45–60 képpontos, kétszínű díszszegély. Fent a csúcsívben és lent csak háttérmozaik.

| Fájl | Korszak | Motívum | Háttér színei (fentről lefelé) | Szegély és kiemelés |
|---|---|---|---|---|
| `ablak-okor.webp` | Ókor: Az antik civilizációk csarnoka | görög templom, mögötte piramis, naplemente | #ffe59a #f9b54a #ee8a34 #d9603a #3f4b9c | #2a5f9e #e3a83a #b8402c |
| `ablak-kozep_egy.webp` | Középkor: Királyságok és katedrálisok | gótikus székesegyház nagy rózsaablakkal | #6f8ff0 #3f62d2 #2a47b4 #8f1f4c #1c2c80 | #a31f3c #24439f #e9b93f |
| `ablak-arpad.webp` | Középkor: A magyar királyok csarnoka | királyi korona, alatta kettős keresztes pajzs | #fff0b8 #f0c65a #4aa07a #2c7d62 #8f2a30 | #8f2029 #2b7a56 #f0c24a |
| `ablak-korauj_egy.webp` | Kora újkor: Felfedezések és reformáció | karavella, szélrózsa, nyitott könyv | #fff0b5 #a9e0dc #62c1c6 #3aa0b4 #1c6484 | #c4622a #1f7f8d #f6d27a |
| `ablak-korauj_magyar.webp` | Kora újkor: Végvárak és fejedelmek | végvár, félhold, keresztbe tett szablyák | #8f77b8 #6a55a2 #a3543e #c07a3a #2f2d62 | #a8642a #4a3f86 #e5b13c |
| `ablak-ujkor_egy.webp` | Újkor: Forradalmak és iparosodás | gőzmozdony, fogaskerék, gyárkémények | #ffd98a #8fb7c4 #4b8198 #9c5a35 #2b526a | #8c4a22 #2f6a74 #f1c869 |
| `ablak-ujkor_magyar.webp` | Újkor: Reformkor, szabadságharc és dualizmus | a Lánchíd, fölötte piros-fehér-zöld zászló | #fff2cf #bfe0ea #63aacb #d9b46a #3a769f | #b3282d #fff3df #2c8a4f |
| `ablak-vilag_egy.webp` | Világháborúk kora: a két világháború | békegalamb, drótakadály, piros pipacsok | #c9d3d8 #94a5ae #5b6c77 #7f6a62 #384650 | #4c5b66 #7d8a90 #a02a30 |
| `ablak-vilag_magyar.webp` | Világháborúk kora: Magyarország Trianontól 1945-ig | égő emlékmécses, mögötte sínpár (visszafogott, méltó) | #f8d487 #a9778a #7d5a76 #4b3d5c #392f4b | #4d3d55 #7f6170 #d99a3f |
| `ablak-hideg_egy.webp` | Hidegháború kora: A kétpólusú világ | fallal kettéosztott földgömb (kék és vörös fél), szputnyik | #b8cfe6 #7fa3cc #5279ae #a03c56 #334f86 | #2f4f92 #a8303f #dfe6ee |
| `ablak-hideg_magyar.webp` | Hidegháború kora: Diktatúráktól a rendszerváltoztatásig | piros-fehér-zöld zászló, közepén szakadt szélű, üres lyuk (1956). A lyukban ne legyen semmilyen jelkép | #ffe3a0 #e7a96a #c07f72 #77527a #43385f | #6b4a68 #a55b4a #f3cf7a |
| `ablak-jelen_egy.webp` | Jelenkor: Globalizáció és Európai Unió | földgömb, körülötte tizenkét arany csillag | #c5f1ff #7fd6f0 #3b8fd8 #8b57c4 #4d43a6 | #2a5fc0 #ffd447 #37b6c4 |
| `ablak-jelen_magyar.webp` | Jelenkor: A modern Magyarország | az Országház a Duna partján, tükröződéssel | #fff3c4 #ffd98c #ffbd84 #b48acb #5a7fc4 | #2f8a5a #f6d57c #c3463f |
| `ablak-racs.webp` | semleges ablak a két üres helyre | világos, rombuszrácsos üveg, motívum nélkül | #b9c8d6 #a5b7c9 #cdd8e0 #93a8bd | #5f7893 #a9b9c8 #d9c48a |

### Az épület felületei
| Fájl | Méret | Leírás |
|---|---|---|
| `fal.webp` | 1024 × 1024, nem átlátszó, minden irányban varratmentesen ismétlődő | faragott mészkő kváderfal, 8 sor magas, 4 kő széles, meleg szürke (#8f8a86 körül), egyenletes megvilágítással |
| `padlo.webp` | 1024 × 1024, nem átlátszó, varratmentes | 2 × 2 darab polírozott kőlap sakktáblában (#68646a és #3e3c46), vékony sötét fugával, felülnézetben. A tükröződést a program adja |
| `boltozat.webp` | 1024 × 1024, nem átlátszó, varratmentes | sima vakolt kő, hűvös szürke (#9a96a2 körül), borda nélkül, mert a bordák térbeliek |
| `rozsaablak.webp` | 1024 × 1024, átlátszó háttér | a csarnok végének kerek ablaka, a kört teljesen kitölti (sugár 512), 16–24 szirom, színek: #f6c945 #d8232f #2f6fd0 #38b8c0 #8b57c4 |

**Nem kell képként:** a fénypászmák, a padlóra vetülő színes fény, a tükröződés, az oszlopok, a bordák és a feliratos táblák. Ezeket a program az ablakok színeiből számolja, így mozgás közben is helyesek.

## 2. Várfoglaló (`varfoglalo/`)

A területek alakját, határait, a szomszédságot és a neveket a `public/map/varfoglalo/*.json` adja. **Kész térképet, országhatárt, megyehatárt, folyót ne rajzoljanak**, mert nem esne egybe a játék területeivel.
A területet a program a csapat színére festi (a sárga keret a választható, a villanás a most elfoglalt terület). A kép erre kerül rá, ezért minden térképen és mindkét oldalon ugyanaz a csomag működik.

| Fájl | Méret | Átlátszó | Leírás |
|---|---|---|---|
| `hatter-magyar.webp` | 2048 × 1284 | nem | a térkép alatti háttér: régi pergamen, halvány iránytűrózsa a jobb alsó sarokban, sötétebb szél. Partvonal és határ nélkül |
| `hatter-europa.webp` | 2000 × 1708 | nem | régi tengeri térkép hullámos vize (#a8c3c9 körül), a bal szélen kis vitorlás, a bal felső sarokban szélrózsa. Szárazföld nélkül |
| `hatter-vilag.webp` | 2400 × 1150 | nem | ugyanaz a tenger, halvány hosszúsági és szélességi vonalakkal, az alsó szélen szélrózsa. Szárazföld nélkül |
| `terulet-textura.webp` | 512 × 512, varratmentes | nem | világos szürkeárnyalatos papír- és domborzatszövet (fehér és #c8c8c8 között). A program rászorozza a csapat színére, ezért színe ne legyen |
| `jel-helyorseg.webp` | 256 × 256 | igen | pajzs alakú fémkeret. A közepe üres, átlátszó: ott a csapat színe és a katonák száma látszik. A keret belső széle: x 48–208, teteje y 43, alsó csúcsa y 213 |
| `jel-fovar.webp` | 256 × 256 | igen | háromormú bástya kőkerete, a közepe szintén üres és átlátszó. Külső széle: x 30–226, y 30–226 |
| `cimer-varfoglalo.webp` | 512 × 576 | igen | a játék jele: vörös pajzs arany szegéllyel (#6d2a22, #d9b25f), benne vár zászlóval |
| `allapot-ostrom.webp` | 256 × 256 | igen | két keresztbe tett kard, mögötte faltörő kos |
| `allapot-vedelem.webp` | 256 × 256 | igen | erős pajzs várfal előtt |
| `allapot-gyozelem.webp` | 512 × 512 | igen | babérkoszorú koronával és lobogóval |
| `allapot-vereseg.webp` | 512 × 512 | igen | leeresztett zászló a várfalon, vér és sebesült nélkül |

| `var-0.webp`, `var-1.webp`, `var-2.webp`, `var-3.webp` | 320 × 320 | igen | a főváros vára, a helyőrséggel nő (4 alatt, 4–6, 7–10, 11 fölött). Zászló és nemzeti jelkép nélkül |
| `jel-ostrom.webp` | 512 × 512 | igen | por és robbanás a megtámadott terület fölött |
| `jel-korona.webp` | 128 × 128 | igen | a vezető csapat koronája |
| `fejlec.webp` | 1600 × 900 | nem | a kezdőlap fejlécének tája |
| `hos.webp` | 401 × 900 | igen | álló alak a fejléc jobb oldalán |

Csapatzászlók (128 × 128, átlátszó, a csapat színével): `zaszlo-solymok.webp`, `zaszlo-farkasok.webp`, `zaszlo-medvek.webp`, `zaszlo-oroszlanok.webp`, `zaszlo-szarvasok.webp`, `zaszlo-hiuzok.webp`, `zaszlo-vadkanok.webp`, `zaszlo-rokak.webp`.

Csapatcímerek: 256 × 256, átlátszó háttér, egyetlen állatfej kerek mezőben, erős sötét körvonallal, a megadott színnel. 24 képpontos méretben is felismerhető legyen.

| Fájl | Csapat | Szín |
|---|---|---|
| `cimer-solymok.webp` | Sólymok | #b5382f |
| `cimer-farkasok.webp` | Farkasok | #2f62a8 |
| `cimer-medvek.webp` | Medvék | #2f7d4f |
| `cimer-oroszlanok.webp` | Oroszlánok | #b87908 |
| `cimer-szarvasok.webp` | Szarvasok | #7a4a9c |
| `cimer-hiuzok.webp` | Hiúzok | #0f7c86 |
| `cimer-vadkanok.webp` | Vadkanok | #7d5130 |
| `cimer-rokak.webp` | Rókák | #b83f74 |

Stílus: régi kéziratos térkép és pecsét, meleg pergamen, arany és sötétbarna vonalak. Fájlonként a hátterek legfeljebb 500 KB, a többi legfeljebb 120 KB.

## 3. Beépítés
1. A `csarnok/` tartalma ide kerül: TöriFlow `src/grafika/csarnok/`. (A KorTérben nincs ólomüveg-csarnok.)
2. A `varfoglalo/` tartalma ide kerül: TöriFlow `src/grafika/varfoglalo/` és KorTér `src/grafika/varfoglalo/`.
3. `node tools/grafika/ellenoriz.mjs` jelzi az elgépelt nevet, a rossz méretet és a hiányzó átlátszóságot.
4. `npm test`, `npx vite build`, kipróbálás, élesítés. Kódot nem kell módosítani.
