// „Ábrák, atlasz” gomb a GeoFlow világtérképen és a Magyarország terepasztalon: a KorTér atlaszlapjai és tankönyvi ábrái leckénként.
import { adat, LAPOK, lapT, lecke, valogato } from './abrak.js';
const HAZA = ['10-1100', '10-1101', '10-1102', '10-1103', '10-1104', '10-1105', '9-1252', '11-1103', '11-1203', '11-1250', '11-1351', '11-1353'];
async function nyit() {
  const HU = !!window.TEREP, d = await adat(), I = await fetch(new URL('../geoflow/data/lessons/index.json', import.meta.url)).then((r) => r.json()), cim = new Map(I.flatMap((f) => f.l).map((l) => [l.id, l.t]));
  // a GeoFlow megnyitott leckéje kerül előre, utána a 9., majd a 11. évfolyam
  const most = location.hash.match(/ora-(\d{1,2}-\d{4})/)?.[1], ids = HU ? HAZA : [...new Set([most, ...cim.keys()].filter((x) => d.leckek[x] && (x === most || !x.startsWith('10-'))))].sort((a, b) => (b === most) - (a === most) || a.split('-')[0] - b.split('-')[0] || a.split('-')[1] - b.split('-')[1]);
  const l = await Promise.all(ids.map(async (id) => [`${id.split('-')[0]}. évf.: ${cim.get(id)}`, (await lecke(id)).filter((x) => !x.lap)])), lapok = HU ? LAPOK.magyarorszag : [2, 69, 70, 72, 73, 74, 76, 79, 80, 82, 86, 87, 89, 90];
  valogato(HU ? 'Magyarország: ábrák és atlaszlapok' : 'Ábrák és atlaszlapok', [...(most && !HU ? [l.shift()] : []), ['Földrajzi atlasz', lapok.map((p) => lapT(d, p))], ...l]);
}
window.ABRAK = () => nyit().catch((e) => { console.error(e); alert('Az ábrák listája nem töltődött be. Ellenőrizd az internetkapcsolatot.'); });
const var_ = setInterval(() => { const HU = !!window.TEREP; if (!HU && !(window.__gf && !document.querySelector('#boot') && document.querySelector('#b-less'))) return; clearInterval(var_); const g = Object.assign(document.createElement('button'), { type: 'button', className: HU ? 'b' : 'btn desk', id: 'abrak-gomb' }); g.innerHTML = '<span class="txt">Ábrák, atlasz</span>'; g.onclick = window.ABRAK; const t = document.querySelector(HU ? '.top' : '#top'), tn = document.querySelector('#gyak, #b-less'); if (HU && tn?.parentElement === t) tn.after(g); else t.append(g); }, 140);
