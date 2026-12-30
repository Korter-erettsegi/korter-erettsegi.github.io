// Súgó, kapcsolat, gyakori kérdések és jogi tájékoztatók egy oldalon.
// Bejelentkezés nélkül is elérhető, a lábléc linkjei ide mutatnak.
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './sugo.css';

const GYIK = [
  ['Hogyan lépek be diákként?', 'Az osztálykódot a tanárodtól kapod. Első belépéskor becenevet és négy számjegyű PIN-t választasz, később ezekkel térsz vissza. A teljes nevedet ne add meg.'],
  ['Elfelejtettem a PIN-emet, mit tegyek?', 'Szólj a tanárodnak, ő vissza tudja állítani a belépésedet az osztály felületén.'],
  ['Ingyenes a KorTér?', 'Igen. A KorTér az iskola diákjainak készült, használata ingyenes, fizetés és előfizetés nincs benne.'],
  ['Milyen tantárgyak vannak benne?', 'Történelem és földrajz, közép és emelt szinten, az érettségi követelményeihez igazodva.'],
  ['Telefonon is működik?', 'Igen, a felület telefonra is készült. A belépőoldalon a Telepítés gombbal a kezdőképernyőre is kiteheted.'],
  ['Ki látja a haladásomat?', 'A tanárod az osztály felületén látja a tanulási időt és az eredményeket, hogy segíteni tudjon. Az osztálytársaid a hősök ranglistáján a becenevedet, a hősöd szintjét, a jó válaszaid számát és a napi sorozatodat látják, a tesztjeid eredményét nem.'],
];

export default function Sugo() {
  // a lábléc linkjei (#adatkezeles, #aszf) a megfelelő részhez görgetnek
  const loc = useLocation();
  useEffect(() => {
    if (loc.hash) document.getElementById(loc.hash.slice(1))?.scrollIntoView();
  }, [loc.hash, loc.key]);
  return (
    <div className="container page sugo">
      <h1>Súgó és kapcsolat</h1>
      <p className="muted">A KorTér ingyenes érettségi felkészítő történelemből és földrajzból, az iskola diákjainak.</p>

      <section aria-labelledby="sugo-gyik">
        <h2 id="sugo-gyik">Gyakori kérdések</h2>
        {GYIK.map(([q, a]) => (
          <details key={q} className="sugo-item">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <section aria-labelledby="sugo-kapcsolat">
        <h2 id="sugo-kapcsolat">Kapcsolat</h2>
        <p>Ha hibát találsz vagy kérdésed van, először a tanárodnak szólj az iskolában, ő tud a leggyorsabban segíteni a belépésben és az osztály ügyeiben.</p>
        <p>Bejelentkezés után a láblécben az Értékelés, javaslat ponton is küldhetsz visszajelzést.</p>
      </section>

      <section id="adatkezeles" aria-labelledby="sugo-adat">
        <h2 id="sugo-adat">Adatkezelési tájékoztató</h2>
        <p>A KorTér a működéséhez a következő adatokat kezeli: osztálykód, becenév, a PIN ellenőrzéséhez szükséges adat, tanulási idő, a megnyitott oldalak naplója, feladat és játék eredmények, a beküldött válaszaid és üzeneteid, valamint a hősöd állása.</p>
        <p>A látogatók megszámolásához a böngésző egy véletlen azonosítót kap, és naponta egyszer rögzítjük, hogy megnyitotta a KorTért. Ezzel együtt mentjük, honnan érkezett: a hivatkozó oldal tartománynevét (például google.com), a linkben szereplő kampánycímkéket (utm_source, utm_medium, utm_campaign) és az elsőként megnyitott oldalt. Ehhez nevet, becenevet, keresőszót és IP-címet nem mentünk, és harmadik fél mérőprogramját nem használjuk.</p>
        <p>Új diákprofilnál egyszer a profilhoz is elmentjük az első érkezés forrását és időpontját. Ezt csak a tanár látja, és a profillal együtt törlődik. A véletlen azonosítót és az első érkezés forrását a böngésző helyi tárhelye őrzi, sütit nem használunk. Ha a böngésződben be van kapcsolva a követés tiltása (Do Not Track vagy Global Privacy Control), a forrást nem mentjük.</p>
        <p>Az adatokat csak a tanulás követésére és a tanári segítséghez használjuk. Hirdetésre nem használjuk, és nem adjuk el. Az adatokat a Supabase felhőszolgáltatás tárolja az Európai Unióban. Az adatbázisról naponta titkosított biztonsági mentés készül, amelyet a GitHub tárol 30 napig. A feltöltött tananyagfájlokat csak belépett diák és tanár nyithatja meg. Ha a Mentort vagy más MI-funkciót használsz, a beírt kérdésedet, válaszodat a Google Gemini szolgáltatás dolgozza fel, ezért ezekbe se írj személyes adatot.</p>
        <p>A teljes nevedet, lakcímedet és más személyes adatodat ne add meg a felületen. Becenévvel is teljes értékűen használható minden funkció.</p>
        <p>Az adataid törlését a tanárodon keresztül kérheted, az osztályból való kilépéskor a tanár törölheti a diákfiókodat.</p>
      </section>

      <section id="aszf" aria-labelledby="sugo-aszf">
        <h2 id="sugo-aszf">Használati feltételek</h2>
        <p>A KorTér használata ingyenes. A felület tanulási célra készült, a tartalmak az érettségi követelményeihez igazodnak.</p>
        <p>A lexikon és az esszék magyarázatai MI segítségével készültek, tanári ellenőrzésük folyamatos. Vizsga előtt a hivatalos követelményeket és feladatsorokat is nézd át.</p>
        <p>Mások fiókját ne használd, a PIN-edet ne add ki. A közösségi felületeken maradj udvarias.</p>
      </section>

      <p><Link to="/">← Vissza a kezdőlapra</Link></p>
    </div>
  );
}
