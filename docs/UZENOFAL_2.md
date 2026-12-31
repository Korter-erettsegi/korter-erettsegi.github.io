# Üzenőfal 2.0

- Felület: `src/pages/Uzenofal.jsx`, `src/pages/uzenofal.css`, szabályok: `src/uzenofal.js`. Ugyanez jelenik meg a lebegő panelben (`src/Dock.jsx`).
- Szerver: `supabase/24_uzenofal.sql` (alap), `supabase/113_uzenofal2.sql` (bővítés). Az új felület közzététele előtt a 113-as fájlt kell lefuttatni. Többször is futtatható, a régi felület is működik vele.

## Ki mit tehet
- **Diák:** ír az osztályfalra, hozzászól a közleményhez (a saját osztálya és a tanár látja), ír a tanárnak (az osztálytársak nem látják), a saját üzenetét törli, a közleményt olvasottnak jelöli.
- **Tanár:** közleményt ír mindenkinek vagy több osztálynak (tárgy, kategória, kiemelés, időzítés, hozzászólás engedélyezése), szerkeszt, archivál, visszaállít, válaszol. A tanárnak írt üzeneteket minden tanári fiók látja.
- Az olvasottság összesített szám, név nem látszik. A tárgy vagy a szöveg módosítása után a közlemény újra olvasatlan.
- Osztályonként kikapcsolható az Osztályok oldalon (`nincs_chat`).

## Visszaállítás
Az előző felület a commit visszavonásával tér vissza. Az új oszlopok és táblák maradhatnak, a régi felületet nem zavarják. A 113-as fájl adatot nem töröl.
