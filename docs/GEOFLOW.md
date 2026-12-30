# GeoFlow Földlabor a KorTérben

- `public/geoflow/`: az önálló GeoFlow alkalmazás lefordított változata (a saját `dist` mappája) és az `ikon.webp`. Kézzel ne szerkeszd.
- `src/pages/Geoflow.jsx`: a `/geoflow` oldal, keretben nyitja meg. Lecke is megadható: `/geoflow/ora-<évfolyam>-<lecke>`, csillagászat: `/geoflow/csillagaszat`.
- Belépési pont: a felső menü és a Profil menü (`src/App.jsx`, annak látszik, akinek a földrajz engedélyezett), valamint Tanulok → Földrajz (kártya és gombsor, `src/pages/Learn.jsx`).

Frissítés: a GeoFlow projektben `npm run build`, majd a `dist` tartalma kerüljön a `public/geoflow/` mappába (az `ikon.webp` maradjon meg, a régi `assets/index-*` fájlok törlendők).

Kivétel: a fenti fájlok és a két útvonal és a menüpontok (`src/App.jsx`), valamint a két hivatkozás (`src/pages/Learn.jsx`) törlése. A KorTér adataihoz nem nyúl; a böngészőben csak a `geoflow.scenes` kulcsot használja.
