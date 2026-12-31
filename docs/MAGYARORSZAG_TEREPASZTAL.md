# Magyarország terepasztal a KorTérben

- `public/magyarorszag/`: önálló alkalmazás. `index.html` + `app.js` a program, `data/` az adatok, `lib/` a three.js 0.147 (MIT), `font/` a Sofia Sans betűkészlet (OFL). Fordítani nem kell, külső könyvtárat nem tölt be.
- `src/pages/Magyarorszag.jsx`: a `/magyarorszag` oldal, keretben nyitja meg.
- Belépési pont: Tanulok → Földrajz (kártya és gombsor, `src/pages/Learn.jsx`).
- Az élő időkép az Open-Meteo ingyenes szolgáltatását hívja, csak akkor, ha a felhasználó megnyitja azt a réteget.

## Adatok frissítése

A megyei KSH-adatok a `data/tananyag.json` fájlban vannak. A 2026 végi állapot: népesség és keresetek 2026, GDP és vendégéjszakák 2025, munkanélküliség a 2025. IV. – 2026. III. negyedév átlaga.

## Közelítő rétegek

A borvidékek és a turisztikai térségek a jogszabályban felsorolt települések közelítő területe. A nemzeti parkok, a Pannon-tenger partvonala, valamint a vízhiány, az elsivatagosodás és a folyók szennyezettségének besorolása egyszerűsített szemléltetés, nem hivatalos lehatárolás.

Kivétel: a fenti fájlok, az útvonal (`src/App.jsx`) és a két hivatkozás (`src/pages/Learn.jsx`) törlése. A KorTér adataihoz nem nyúl, a böngészőben semmit nem tárol.
