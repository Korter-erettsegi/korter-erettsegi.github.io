# KorTér – érettségi felkészítő történelemből és földrajzból

Webalkalmazás a történelem- és földrajzérettségire készülő diákoknak.

**Diákoknak (osztálykód + becenév belépéssel):**
- **Tananyagok** – a tanár által feltöltött összefoglalók, PDF-ek, diák (PPTX), Word-dokumentumok, képek
- **Követelmények** – 3198 fogalom, évszám, személy és topográfiai név magyarázattal (közép/emelt)
- **Pörgető** – kvízjáték a követelmények lexikáiból
- **Feladatok és élő játék** – a tanár egy feltöltött tananyagból MI-vel kvízt készít, élő (Kahoot-szerű) játékként indítja, tesztként vagy gyakorlásra kiadja; az eredményeket kérdésenként is látja
- **Mentor** – MI-asszisztens, amely a Követelmények szócikkeire építve magyarázza el a fogalmakat
- **Időutazó földgömb** – forgatható gömb idősávval: a történelmi évszámok helyükön, korabeli (vázlatos) határokkal; földtörténeti mód a földrajz 4.8 témaköréhez
- **Esszéműhely** – 120 esszéfeladat forrásokkal, szószedettel, javítókulccsal, jelölt mintaesszével, időmérővel

**Tanárnak (belépéssel):**
- tananyag létrehozása, szerkesztése, piszkozat / közzététel
- fájlfeltöltés (húzd-és-ejtsd), sorrend, kép beszúrása a szövegbe, törlés

## Felépítés

| Rész | Hol fut | Költség |
|---|---|---|
| Weboldal | GitHub Pages | ingyenes |
| Adatbázis, fájltárhely, tanári belépés | Supabase | ingyenes keret (500 MB adatbázis, 1 GB fájl) |
| Lexikon, esszék | a repóban: `public/data/*.json` | – |

## Beállítás (egyszer kell)

### 1. Supabase
1. **SQL Editor → New query** → másold be a `supabase/schema.sql` tartalmát → **Run**.
2. **Authentication → Sign In / Providers**: kapcsold ki az „Allow new users to sign up” opciót
   (így idegen nem tud fiókot nyitni; a tanárokat te veszed fel).
3. **Authentication → Users → Add user → Create new user**: e-mail + jelszó, „Auto Confirm User” bekapcsolva.
4. **SQL Editor**-ban vedd fel tanárnak (írd át az e-mail-címet):
   ```sql
   insert into public.teachers (user_id, name)
   select id, 'GEra' from auth.users where email = 'IDE@AZ-EMAIL.HU'
   on conflict do nothing;
   ```
5. **Authentication → URL Configuration → Site URL**: a GitHub Pages címe
   (pl. `https://FELHASZNALONEV.github.io/kortar/`) – az elfelejtett jelszó levélhez kell.

### 1b. Osztályok
**SQL Editor**-ban futtasd le a `supabase/02_osztalyok.sql` fájlt. Utána a tanári felületen
létrehozhatod az osztályokat; mindegyik kap egy belépési kódot a diákoknak.

### 1c. Történelmi hősök és diák-PIN
**SQL Editor**-ban futtasd le a `supabase/03_hosok.sql` fájlt. Ettől kezdve a diákok
osztálykód + becenév + 4 jegyű PIN-nel lépnek be, és hőst választhatnak.

### 1d. Mappák a tananyagokhoz
**SQL Editor**-ban futtasd le a `supabase/04_mappak.sql` fájlt. Ezután minden tananyag egy mappába
kerül (alapból: Tananyagok, Magyarázó lapok, Illusztrált tanulólapok, Feladatlapok; új mappa is
felvehető). A régi anyagok a „Tananyagok” mappába kerülnek; a tanári felület táblázatában
soronként áthelyezhetők.

### 1e. Kvízek, élő játék és a Mentor (MI-asszisztens)
1. **SQL Editor**-ban futtasd le a `supabase/05_kviz_ai.sql` fájlt.
2. Kérj egy ingyenes Gemini API-kulcsot: https://aistudio.google.com/apikey → *Create API key*.
3. Supabase → **Edge Functions → Secrets** → új titok: `GEMINI_API_KEY` = a kulcs.
   (Nem kötelező: `GEMINI_MODEL`, alapból `gemini-2.5-flash`.)
4. Supabase → **Edge Functions → Deploy a new function → Via Editor**, a neve legyen `kortar-ai`,
   a kódja a `supabase/functions/kortar-ai/index.ts` fájl tartalma → *Deploy*.
5. A függvény beállításainál kapcsold **ki** a JWT-ellenőrzést (*Verify JWT* / *Enforce JWT verification*):
   a diákok nem Supabase-felhasználók, a függvény maga ellenőrzi, ki hívja. Napi keret: diák 60, tanár 300 MI-kérés.

### 1f. A Mentor keresése a tananyagban (nem kötelező, de ajánlott)
1. **SQL Editor**-ban futtasd le a `supabase/27_mentor_kereses.sql` fájlt (bekapcsolja a pgvector bővítményt).
2. Tanári felület → **🔎 Mentor: keresés a tananyagban** → *Keresés felépítése*. A feldolgozott tankönyvi
   fejezetekből keresődarabok készülnek; a Mentor ezekből válaszol, és a válasz alatt linkkel jelzi, melyik fejezetből vette.
   Új fejezetek után nyomd meg újra a *Frissítés* gombot (csak a változásokat dolgozza fel).
   (Nem kötelező titok: `GEMINI_EMBED_MODEL`, alapból `gemini-embedding-001`.)

### 1g. Hibakövetés – Sentry (nem kötelező)
1. https://sentry.io → ingyenes fiók → új projekt, platform: **React** → másold ki a **DSN**-t.
2. GitHub-repó → **Settings → Secrets and variables → Actions → Variables** → új változó: `SENTRY_DSN` = a DSN.
3. A következő közzététel után a diákoknál és tanároknál előforduló hibák megjelennek a Sentryben.
   Nevet, becenevet, belépési tokent, IP-címet nem küld; DSN nélkül ki van kapcsolva.

### 1h. Érettségi fogalmak – a „tudom” jelzések mentése
**SQL Editor**-ban futtasd le a `supabase/67_fogalom_memoria.sql` fájlt. Ettől kezdve az Érettségi fogalmak
oldalon a diákok jelölései minden eszközükön megmaradnak, és a tanár osztályonként látja őket.
Amíg nem futtatod le, a jelölések csak a diák saját böngészőjében mentődnek.

### 2. Kulcsok
A `src/config.js` fájlban: `SUPABASE_URL` és `SUPABASE_ANON_KEY` (Project Settings → API Keys,
*publishable / anon* kulcs). Ezek nyilvánosak. A *secret / service_role* kulcs soha ne kerüljön ide.

### 3. GitHub Pages
Repó → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Ezután minden `main` ágra küldött változás után kb. 1 perc múlva frissül az oldal.

## Újabb tanár felvétele
Ugyanaz, mint az 1/3–4. lépés, a másik tanár e-mail-címével.

## Helyi futtatás (fejlesztőknek)
```bash
npm install
npm run dev
```

## Tervezett következő szakaszok
- érettségi típusú feladatok a tananyagokhoz, tanári jóváhagyással
- élő osztályverseny kivetítővel
- szabadulószobák
- esszébeadás és tanári értékelés
- pontok és kuponok

## Játékvilág (2026. december)

A TöriFlow játékújításai a KorTér saját felületén, adataival és osztálykódos belépésével futnak. Menetnapló, tudáspont és hibaismétlés: `src/games/Menet.jsx`, `tudas.js`. Játékvilág és hősosztályok: `src/gameworld/`. Villámküldetés korszak- és témakörválasztással: `/jatek/villam`. Várfoglaló: `/varfoglalo`, osztálymódja `/varfoglalo/osztaly`. 40 perces óra: `/osztalymod`. A Várfoglaló képei a `src/grafika/varfoglalo/` mappában cserélhetők (`src/grafika/KIIRAS.md`). Az osztálymódok a Supabase Realtime üzeneteivel működnek, adatbázis-módosítás nem kellett hozzájuk.

## Kérdések szűkítése négyféleképpen (2026. december)
Közös vezérlő: `src/KorValaszto.jsx`, logika: `src/kerdesKor.js`, besorolás: `public/data/besorolas.json` (a TöriFlow repó `tools/besorolas/build.mjs` eszköze készíti, lásd ott a TORIFLOW.md-t). Előre beállító link: `?kor=lecke|…`, `?kor=erettsegi|T04_3`, `?kor=emelt|16`. A TérHarc kérdéseit a szerver sorsolja korszak szerint, ott a finomabb szűréshez adatbázis-módosítás kellene.


## Látogatói forrás és regisztráltak (2026. december)
- Tanári felület, Látogatottság (`/tanar/latogatottsag`): források időszak szerint, megjelölt linkek, linkkészítő, minden regisztrált egy listában (`src/pages/Regisztraltak.jsx`).
- Kiolvasás: `src/forras.js` (hivatkozó tartomány, UTM, első oldal, süti és külső mérőprogram nélkül), küldés: `src/latogato.js`. Automata böngésző és a tanár nem számít.
- Adatbázis: `supabase/69_latogatoi_forras.sql`. A táblákat csak szerveroldali függvény éri el, az összesítőt és a névsort csak tanár kérheti le.
- A mérés előtti látogatók és regisztrálók forrása „Nem ismert”, utólag nem állapítható meg.
