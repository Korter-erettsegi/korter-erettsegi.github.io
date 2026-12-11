# KorTér – érettségi felkészítő történelemből és földrajzból

Webalkalmazás a történelem- és földrajzérettségire készülő diákoknak.

**Diákoknak (osztálykód + becenév belépéssel):**
- **Tananyagok** – a tanár által feltöltött összefoglalók, PDF-ek, diák (PPTX), Word-dokumentumok, képek
- **Követelmények** – 3198 fogalom, évszám, személy és topográfiai név magyarázattal (közép/emelt)
- **Pörgető** – kvízjáték a követelmények lexikáiból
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
