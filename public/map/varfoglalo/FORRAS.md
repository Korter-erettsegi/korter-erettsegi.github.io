# A Várfoglaló térképeinek forrása

- **magyar.json**: a mai megyék az Aréna `ma.json` térképéből (© OpenStreetMap közreműködők, ODbL), a hét statisztikai régió szerint csoportosítva.
- **europa.json, vilag.json**: Natural Earth 1:50m országhatárok (közkincs, a world-atlas csomagból), országcsoportokba vonva és egyszerűsítve.
  A csoportok játékcélú egyszerűsítések, nem politikai állásfoglalások. A Krím Ukrajna részeként szerepel.
- Újraépítés: `node tools/varfoglalo/orszagok.mjs /tmp/o.json && python3 tools/varfoglalo/terkep.py /tmp/o.json`
