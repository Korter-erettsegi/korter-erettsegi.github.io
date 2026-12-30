// A world-atlas (Natural Earth 1:50m, közkincs) országhatárai GeoJSON-ban a terkep.py számára
import { feature } from 'topojson-client'; import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const c = createRequire(import.meta.url)('world-atlas/countries-50m.json');
writeFileSync(process.argv[2], JSON.stringify(feature(c, c.objects.countries).features.map((x) => ({ n: x.properties.name, g: x.geometry }))));
