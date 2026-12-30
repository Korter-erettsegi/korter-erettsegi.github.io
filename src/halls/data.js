// Korszakok csarnokai – adapter a meglévő lexikonhoz.
// Az egyetlen hiteles tartalmi forrás a KorTér lexikonja (public/data/lexika.json + lexika-alt.json, ugyanazok az ID-k,
// mint a Supabase „lexikon” táblájában). A csarnokfájlok csak azonosító → terem/téma/kategória hozzárendelést adnak;
// a kézi javítások az overlay.json-ba kerülnek, az eredeti fájlok érintetlenek.
import { loadLexika, loadLexikaAlt } from '../data.js';

const BASE = './data/csarnokok/';
export const IMG = './assets/korter/csarnokok/';
const j = (f) => fetch(new URL(BASE + f, document.baseURI)).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); });
export const imgOf = (p) => (p ? IMG + p.replace(/^grafika\//, '') : null);

export const CAT_NAME = { fogalom: 'Fogalmak', szemely: 'Személyek', evszam: 'Évszámok', topografia: 'Topográfia', esemeny: 'Események', forras: 'Források', egyeb: 'Egyéb' };
export const CAT_ONE = { fogalom: 'fogalom', szemely: 'személy', evszam: 'évszám', topografia: 'helyszín', esemeny: 'esemény', forras: 'forrás', egyeb: 'egyéb' };
export const LEVEL_NAME = { kozep: 'Középszint', emelt: 'Emelt szint', alapozas: 'Alapozó (5–8.)' };
const LEX_CAT = { 'fogalom': 'fogalom', 'személy': 'szemely', 'évszám': 'evszam', 'topográfia': 'topografia' };

let cache = null;
export function loadHalls() {
  if (!cache) {
    cache = Promise.all([j('teremkatalogus.json'), j('tortenelem_kapcsolatok.json'), j('foldrajz_kapcsolatok.json'), j('emlekezeti_szarny.json'),
      j('civic_mintafeladatok.json'), j('overlay.json').catch(() => ({ bindings: {} })), loadLexika(), loadLexikaAlt().catch(() => [])])
      .then(([cat, hist, geo, mem, civic, overlay, lex, alt]) => build({ cat, hist, geo, mem, civic, overlay, lex, alt }))
      .catch((e) => { cache = null; throw e; });
  }
  return cache;
}

function build({ cat, hist, geo, mem, civic, overlay, lex, alt }) {
  const byId = new Map();
  for (const x of lex) byId.set(x.id, { ...x, src: 'lexika.json' });
  for (const x of alt) byId.set(x.id, { ...x, src: 'lexika-alt.json' });
  const ov = overlay?.bindings || {};
  const apply = (b) => (ov[b.sourceId] ? { ...b, ...ov[b.sourceId], overlay: true } : b);
  const hb = hist.bindings.map(apply);
  const gb = geo.bindings.map(apply);
  const memIds = new Set(mem.rooms.flatMap((r) => r.sourceIds));

  // ---------- ellenőrzés: minden ID megvan-e az éles lexikonban? (nem nyeljük el a hiányt) ----------
  const check = (name, list, key = 'sourceId') => {
    const ids = list.map((b) => b[key]).filter(Boolean);
    const seen = new Set(); const dup = new Set();
    for (const i of ids) { if (seen.has(i)) dup.add(i); seen.add(i); }
    const missing = ids.filter((i) => !byId.has(i));
    const empty = ids.filter((i) => byId.has(i) && !String(byId.get(i).x || '').trim());
    return { name, total: ids.length, unique: seen.size, missing, dup: [...dup], empty };
  };
  const report = [
    check('Történelem (tortenelem_kapcsolatok.json)', hb),
    check('Földrajz (foldrajz_kapcsolatok.json)', gb),
    check('Emlékezeti szárny – másodlagos hivatkozások', mem.rooms.flatMap((r) => r.sourceIds.map((s) => ({ sourceId: s })))),
    check('Állampolgári mintafeladatok', civic.filter((q) => q.sourceId)),
  ];
  const histNotGeo = hb.filter((b) => byId.get(b.sourceId) && byId.get(b.sourceId).s !== 'tortenelem').map((b) => b.sourceId);
  const geoNotGeo = gb.filter((b) => byId.get(b.sourceId) && byId.get(b.sourceId).s !== 'foldrajz').map((b) => b.sourceId);
  const roomIds = new Set(cat.rooms.map((r) => r.id));
  const topicKeys = new Set(cat.rooms.flatMap((r) => r.topics.map((t) => `${r.id}/${t.id}`)));
  const badRoom = hb.filter((b) => !roomIds.has(b.roomId) || !topicKeys.has(`${b.roomId}/${b.topicId}`)).map((b) => b.sourceId);
  const unreviewed = hb.filter((b) => !b.reviewed).length + gb.filter((b) => !b.reviewed).length;

  const item = (b) => {
    const x = byId.get(b.sourceId);
    return x ? { id: x.id, t: x.t, x: x.x || '', e: x.e || '', s: x.s, lexCat: LEX_CAT[x.c] || 'egyeb', tk: x.tk, tm: x.tm, g: x.g,
      level: b.level, category: b.category, roomId: b.roomId, topicId: b.topicId, sectionId: b.sectionId, sourceTopic: b.sourceTopic, memorial: memIds.has(x.id), reviewed: !!b.reviewed } : null;
  };
  const histItems = hb.map(item).filter(Boolean);
  const geoItems = gb.map(item).filter(Boolean);
  const memItems = Object.fromEntries(mem.rooms.map((r) => [r.id, r.sourceIds.map((id) => byId.get(id) && { ...byId.get(id), memorial: true, lexCat: LEX_CAT[byId.get(id).c] || 'egyeb' }).filter(Boolean)]));
  // egy rekord minden előfordulása (ugyanaz az ID, ugyanaz a tanulási állapot)
  const places = new Map();
  for (const b of hb) { const r = cat.rooms.find((q) => q.id === b.roomId); const t = r?.topics.find((q) => q.id === b.topicId); (places.get(b.sourceId) || places.set(b.sourceId, []).get(b.sourceId)).push({ kind: 'terem', roomId: b.roomId, topicId: b.topicId, label: `${r?.title || b.roomId} › ${t?.title || b.topicId}` }); }
  for (const r of mem.rooms) for (const id of r.sourceIds) (places.get(id) || places.set(id, []).get(id)).push({ kind: 'emlek', roomId: r.id, label: `Emlékezeti szárny › ${r.title}` });

  return { cat, mem, civic, histItems, geoItems, memItems, memIds, byId, places, geoSections: [...new Set(gb.map((b) => b.sectionId))],
    report: { sources: report, histNotGeo, geoNotGeo, badRoom, unreviewed, overlayCount: Object.keys(ov).length, totalExpected: 4037, total: hb.length + gb.length } };
}

// a teremhotspot neve alapján javasolt kategóriaszűrő (csak szűrő, nem tárgy-azonosítás)
export function hotspotFilter(h) {
  const n = (h.name || '').toLowerCase();
  if (h.category) return h.category;
  if (/időfal|időszalag|évszám|kronológ/.test(n)) return 'evszam';
  if (/térkép|földgömb|atlasz/.test(n)) return 'topografia';
  if (/arckép|portré|személy|szobor|mellszobor|uralkod|király/.test(n)) return 'szemely';
  return null;
}
