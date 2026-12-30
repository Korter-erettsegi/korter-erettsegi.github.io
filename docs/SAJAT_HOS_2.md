# Saját hős 2.0
- Számítás: `src/gameworld/fejlodes.js` (200 szint, 10 rang, felszerelés, jelvények), adatok: `hosAdat.json`, karakterlap: `Hos.jsx`, `hos.css`. XP-forrás: `model.js`, új és helyes tudáselemenként 10 XP, ugyanaz az elem csak egyszer számít.
- Tárolás: böngésző (`…-jatekvilag-v1:`), adatbázis-módosítás nincs. A fiókhős szerveres szintje (`hero.jsx`) külön rendszer, változatlan.
- Átállás: az első betöltéskor a régi (50 XP-s) szint bekerül a `floor` mezőbe (`v: 2`), a szint ennél sosem kevesebb. Az XP, az osztály, a korszak és a tárgyak változatlanok.
- Visszaállítás: a korábbi kód a mentést olvasni tudja, a `gear`, `floor` és `v` mezőt figyelmen kívül hagyja.
- Képek: `public/assets/gameworld/hos2/`, GEra ChatGPT-vel készült látványtervéből (öt hősosztály).
- Hiányzik: forgatható 3D alak, arc- és frizuraválasztás, a felszerelés megjelenése a figurán (ezekhez jogtiszta modellek kellenek), lecke-, gyakorló- és érettségi jelvények mérése, szerveroldali XP és eszközök közötti szinkron (ehhez adatbázis-módosítás és jóváhagyás kell).
